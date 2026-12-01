"""
Security scan service — integrates VirusTotal, AbuseIPDB, and Shodan.
All external calls fail gracefully; demo data is returned when keys are missing.
"""
import hashlib
import logging
from datetime import datetime, timezone
from typing import Optional

import httpx

from app.config import get_settings
from app.services.ai_service import analyze_threat

logger = logging.getLogger(__name__)
settings = get_settings()

VT_BASE = "https://www.virustotal.com/api/v3"
ABUSEIPDB_BASE = "https://api.abuseipdb.com/api/v2"


async def run_scan(scan_type: str, target: str) -> dict:
    """
    Dispatch scan based on type, enrich with AI analysis, and return full result.
    """
    raw = {}

    try:
        if scan_type == "url":
            raw = await _scan_url(target)
        elif scan_type == "ip":
            raw = await _scan_ip(target)
        elif scan_type == "domain":
            raw = await _scan_domain(target)
        elif scan_type == "file_hash":
            raw = await _scan_file_hash(target)
        else:
            raw = {"error": f"Unsupported scan type: {scan_type}"}
    except Exception as exc:
        logger.error(f"Scan failed for {scan_type}:{target} — {exc}")
        raw = _demo_result(scan_type, target)

    if "error" in raw and not settings.virustotal_api_key:
        raw = _demo_result(scan_type, target)

    ai_result = await analyze_threat(scan_type, target, raw)

    return {
        "raw": raw,
        "risk_level": ai_result["risk_level"],
        "risk_score": ai_result["risk_score"],
        "analysis": ai_result["analysis"],
        "recommendations": ai_result["recommendations"],
        "threat_indicators": ai_result.get("threat_indicators", []),
        "attack_vectors": ai_result.get("attack_vectors", []),
        "scanned_at": datetime.now(timezone.utc).isoformat(),
    }


# ── VirusTotal helpers ────────────────────────────────────────────────────────

async def _vt_get(path: str) -> dict:
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.get(
            f"{VT_BASE}{path}",
            headers={"x-apikey": settings.virustotal_api_key},
        )
        resp.raise_for_status()
        return resp.json()


async def _scan_url(url: str) -> dict:
    if not settings.virustotal_api_key:
        return _demo_result("url", url)

    # Submit URL for analysis
    async with httpx.AsyncClient(timeout=30) as client:
        resp = await client.post(
            f"{VT_BASE}/urls",
            headers={"x-apikey": settings.virustotal_api_key},
            data={"url": url},
        )
        resp.raise_for_status()
        analysis_id = resp.json()["data"]["id"]

    # Fetch results
    data = await _vt_get(f"/analyses/{analysis_id}")
    stats = data.get("data", {}).get("attributes", {}).get("stats", {})

    return {
        "malicious": stats.get("malicious", 0),
        "suspicious": stats.get("suspicious", 0),
        "harmless": stats.get("harmless", 0),
        "undetected": stats.get("undetected", 0),
        "total_engines": sum(stats.values()),
        "source": "VirusTotal",
        "url": url,
    }


async def _scan_ip(ip: str) -> dict:
    results = {}

    # VirusTotal IP lookup
    if settings.virustotal_api_key:
        try:
            data = await _vt_get(f"/ip_addresses/{ip}")
            attrs = data.get("data", {}).get("attributes", {})
            last_analysis = attrs.get("last_analysis_stats", {})
            results["vt"] = {
                "malicious": last_analysis.get("malicious", 0),
                "suspicious": last_analysis.get("suspicious", 0),
                "harmless": last_analysis.get("harmless", 0),
                "total_engines": sum(last_analysis.values()),
                "reputation": attrs.get("reputation", 0),
                "country": attrs.get("country", ""),
                "as_owner": attrs.get("as_owner", ""),
            }
        except Exception as e:
            logger.warning(f"VT IP scan failed: {e}")

    # AbuseIPDB lookup
    if settings.abuseipdb_api_key:
        try:
            async with httpx.AsyncClient(timeout=30) as client:
                resp = await client.get(
                    f"{ABUSEIPDB_BASE}/check",
                    headers={
                        "Key": settings.abuseipdb_api_key,
                        "Accept": "application/json",
                    },
                    params={"ipAddress": ip, "maxAgeInDays": 90, "verbose": True},
                )
                resp.raise_for_status()
                abuse_data = resp.json().get("data", {})
                results["abuseipdb"] = {
                    "abuse_confidence_score": abuse_data.get("abuseConfidenceScore", 0),
                    "total_reports": abuse_data.get("totalReports", 0),
                    "country_code": abuse_data.get("countryCode", ""),
                    "isp": abuse_data.get("isp", ""),
                    "usage_type": abuse_data.get("usageType", ""),
                    "is_tor": abuse_data.get("isTor", False),
                }
        except Exception as e:
            logger.warning(f"AbuseIPDB scan failed: {e}")

    if not results:
        return _demo_result("ip", ip)

    # Normalize for risk scoring
    malicious = results.get("vt", {}).get("malicious", 0)
    suspicious = results.get("vt", {}).get("suspicious", 0)
    abuse_score = results.get("abuseipdb", {}).get("abuse_confidence_score", 0)
    reputation_score = max(0, 100 - abuse_score)

    return {
        **results,
        "malicious": malicious,
        "suspicious": suspicious,
        "reputation_score": reputation_score,
        "total_engines": results.get("vt", {}).get("total_engines", 0),
        "source": "VirusTotal + AbuseIPDB",
        "ip": ip,
    }


async def _scan_domain(domain: str) -> dict:
    if not settings.virustotal_api_key:
        return _demo_result("domain", domain)

    data = await _vt_get(f"/domains/{domain}")
    attrs = data.get("data", {}).get("attributes", {})
    last_analysis = attrs.get("last_analysis_stats", {})

    return {
        "malicious": last_analysis.get("malicious", 0),
        "suspicious": last_analysis.get("suspicious", 0),
        "harmless": last_analysis.get("harmless", 0),
        "undetected": last_analysis.get("undetected", 0),
        "total_engines": sum(last_analysis.values()),
        "reputation": attrs.get("reputation", 0),
        "categories": attrs.get("categories", {}),
        "creation_date": attrs.get("creation_date"),
        "source": "VirusTotal",
        "domain": domain,
    }


async def _scan_file_hash(file_hash: str) -> dict:
    if not settings.virustotal_api_key:
        return _demo_result("file_hash", file_hash)

    data = await _vt_get(f"/files/{file_hash}")
    attrs = data.get("data", {}).get("attributes", {})
    last_analysis = attrs.get("last_analysis_stats", {})

    return {
        "malicious": last_analysis.get("malicious", 0),
        "suspicious": last_analysis.get("suspicious", 0),
        "harmless": last_analysis.get("harmless", 0),
        "undetected": last_analysis.get("undetected", 0),
        "total_engines": sum(last_analysis.values()),
        "file_name": attrs.get("meaningful_name", ""),
        "file_type": attrs.get("type_description", ""),
        "file_size": attrs.get("size", 0),
        "source": "VirusTotal",
        "hash": file_hash,
    }


def _demo_result(scan_type: str, target: str) -> dict:
    """
    Return realistic demo data when API keys are not configured.
    Uses hash of target for deterministic but varied results.
    """
    seed = int(hashlib.md5(target.encode()).hexdigest()[:6], 16)
    malicious = seed % 4
    suspicious = (seed // 4) % 5
    total = 72

    base = {
        "malicious": malicious,
        "suspicious": suspicious,
        "harmless": total - malicious - suspicious,
        "undetected": 10,
        "total_engines": total,
        "reputation_score": max(0, 100 - malicious * 20 - suspicious * 10),
        "source": "Demo Mode (configure API keys for live scanning)",
        scan_type: target,
    }

    if scan_type == "ip":
        base.update({
            "abuseipdb": {
                "abuse_confidence_score": malicious * 20,
                "total_reports": malicious * 5,
                "country_code": "US",
                "isp": "Demo ISP",
                "is_tor": False,
            }
        })
    elif scan_type == "domain":
        base.update({"categories": {"demo": "Demo category"}, "reputation": 0})
    elif scan_type == "file_hash":
        base.update({"file_name": "unknown", "file_type": "PE32", "file_size": 102400})

    return base
