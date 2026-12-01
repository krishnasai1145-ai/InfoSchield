"""
AI analysis service using Google Gemini.
Falls back to rule-based analysis when no API key is configured.
"""
import json
import logging
from typing import Optional
from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()


SYSTEM_PROMPT = """You are InfoShield AI, an expert cybersecurity analyst embedded in an enterprise 
security platform. Analyze the provided security data and return structured JSON responses.
Always be precise, actionable, and prioritize critical threats."""


async def analyze_threat(scan_type: str, target: str, raw_results: dict) -> dict:
    """
    Analyze scan results using Gemini AI.
    Returns: { analysis: str, recommendations: list[str], risk_level: str, risk_score: float }
    """
    if settings.gemini_api_key:
        return await _gemini_analysis(scan_type, target, raw_results)
    return _rule_based_analysis(scan_type, target, raw_results)


async def _gemini_analysis(scan_type: str, target: str, raw_results: dict) -> dict:
    try:
        import google.generativeai as genai

        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        prompt = f"""Analyze this cybersecurity scan and return ONLY valid JSON (no markdown):

Scan Type: {scan_type}
Target: {target}
Raw Scan Results: {json.dumps(raw_results, indent=2)[:3000]}

Return exactly this JSON structure:
{{
  "risk_level": "critical|high|medium|low|clean",
  "risk_score": <0.0-100.0>,
  "analysis": "<2-3 sentences summarizing the security posture>",
  "recommendations": [
    "<specific actionable step 1>",
    "<specific actionable step 2>",
    "<specific actionable step 3>"
  ],
  "threat_indicators": ["<indicator1>", "<indicator2>"],
  "attack_vectors": ["<vector1>"]
}}"""

        response = model.generate_content(prompt)
        text = response.text.strip()
        # Strip markdown code blocks if present
        if text.startswith("```"):
            text = text.split("```")[1]
            if text.startswith("json"):
                text = text[4:]
        return json.loads(text)
    except Exception as e:
        logger.error(f"Gemini analysis failed: {e}")
        return _rule_based_analysis(scan_type, target, raw_results)


def _rule_based_analysis(scan_type: str, target: str, raw_results: dict) -> dict:
    """Heuristic fallback when no AI key is configured."""
    malicious = raw_results.get("malicious", 0)
    suspicious = raw_results.get("suspicious", 0)
    total_engines = raw_results.get("total_engines", 1)
    reputation = raw_results.get("reputation_score", 100)

    # Calculate risk score
    if total_engines > 0:
        detection_ratio = (malicious + suspicious * 0.5) / max(total_engines, 1)
        risk_score = min(100.0, detection_ratio * 100 + (100 - reputation) * 0.2)
    else:
        risk_score = max(0.0, 100 - reputation)

    # Determine level
    if risk_score >= 75 or malicious >= 5:
        risk_level = "critical"
    elif risk_score >= 50 or malicious >= 2:
        risk_level = "high"
    elif risk_score >= 25 or malicious >= 1 or suspicious >= 3:
        risk_level = "medium"
    elif risk_score > 5:
        risk_level = "low"
    else:
        risk_level = "clean"

    recommendations = {
        "critical": [
            f"Immediately block {target} at all network boundaries",
            "Quarantine any systems that have communicated with this target",
            "Initiate incident response protocol and notify security team",
            "Collect forensic evidence before any remediation",
        ],
        "high": [
            f"Block {target} on firewall and proxy rules",
            "Review logs for prior communications with this target",
            "Run endpoint scans on affected systems",
            "Update threat intelligence feeds with this indicator",
        ],
        "medium": [
            f"Add {target} to monitoring watchlist",
            "Increase logging verbosity for related traffic",
            "Review access controls for affected services",
        ],
        "low": [
            "Monitor for further suspicious activity",
            "Keep threat intelligence databases updated",
        ],
        "clean": [
            "No immediate action required",
            "Continue routine security monitoring",
        ],
    }

    analysis_texts = {
        "critical": f"The {scan_type} target '{target}' shows critical threat indicators with {malicious} malicious detections across {total_engines} security engines. Immediate response is required.",
        "high": f"The {scan_type} target '{target}' has {malicious} malicious and {suspicious} suspicious detections. This poses a significant security risk.",
        "medium": f"The {scan_type} target '{target}' shows moderate risk indicators. Monitoring and investigation are recommended.",
        "low": f"The {scan_type} target '{target}' shows minor anomalies. Standard monitoring procedures apply.",
        "clean": f"The {scan_type} target '{target}' passed all security checks with no significant threats detected.",
    }

    return {
        "risk_level": risk_level,
        "risk_score": round(risk_score, 1),
        "analysis": analysis_texts[risk_level],
        "recommendations": recommendations[risk_level],
        "threat_indicators": [f"{malicious} malicious detections"] if malicious > 0 else [],
        "attack_vectors": [],
    }


async def generate_security_insight(context: str, analysis_type: str = "general") -> str:
    """Generate a free-form AI security insight."""
    if not settings.gemini_api_key:
        return _fallback_insight(analysis_type)

    try:
        import google.generativeai as genai

        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel("gemini-1.5-flash")

        type_prompts = {
            "general": "Provide a comprehensive security analysis",
            "threat": "Analyze the threat indicators and attack patterns",
            "vulnerability": "Assess the vulnerability severity and exploitability",
            "incident": "Provide incident response guidance and containment steps",
        }

        instruction = type_prompts.get(analysis_type, type_prompts["general"])
        prompt = f"{SYSTEM_PROMPT}\n\n{instruction} for the following context:\n\n{context}\n\nProvide a clear, concise security assessment with specific recommendations."

        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        logger.error(f"Gemini insight generation failed: {e}")
        return _fallback_insight(analysis_type)


def _fallback_insight(analysis_type: str) -> str:
    fallbacks = {
        "general": "Security analysis requires API key configuration. Please add your Gemini API key to the .env file to enable AI-powered insights.",
        "threat": "Threat analysis is currently in rule-based mode. Configure the Gemini API key for advanced AI threat intelligence.",
        "vulnerability": "Vulnerability assessment running in basic mode. Enable Gemini AI for detailed CVE correlation and exploit path analysis.",
        "incident": "Incident response guidance: 1) Isolate affected systems, 2) Preserve evidence, 3) Identify attack vector, 4) Remediate, 5) Document and report.",
    }
    return fallbacks.get(analysis_type, fallbacks["general"])
