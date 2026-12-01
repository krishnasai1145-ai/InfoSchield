import { protectionPlans } from '../data/consumerData'
import { CheckCircle, XCircle } from 'lucide-react'
import clsx from 'clsx'

export default function Plans() {
  const { free, premium, enterprise } = protectionPlans

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="text-center">
        <h1 className="text-3xl font-black text-white mb-2">💎 Protection Plans</h1>
        <p className="text-slate-400 text-sm max-w-xl mx-auto leading-relaxed">
          Choose the right level of protection for you. Our free plan is powerful on its own — it guides you on exactly what to do to stay safe. Premium adds automatic software protection so you don't have to do anything manually.
        </p>
      </div>

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { plan: free,       highlight: false },
          { plan: premium,    highlight: true  },
          { plan: enterprise, highlight: false },
        ].map(({ plan, highlight }) => (
          <div
            key={plan.name}
            className={clsx('glass flex flex-col relative overflow-hidden transition-all duration-300', highlight && 'ring-1 ring-cyan-400/40 shadow-neon-cyan')}
          >
            {/* Popular badge */}
            {'badge' in plan && (plan as typeof premium).badge && (
              <div className="absolute top-4 right-4 text-[10px] font-black px-2.5 py-1 rounded-full text-white"
                   style={{ background: 'linear-gradient(135deg, #00d4ff, #4f7cff)' }}>
                {(plan as typeof premium).badge}
              </div>
            )}

            {/* Top accent line */}
            <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, ${plan.color}, transparent)` }} />

            <div className="p-6 flex flex-col flex-1">
              {/* Header */}
              <div className="mb-5">
                <p className="text-xs font-bold uppercase tracking-widest mb-1" style={{ color: plan.color }}>{plan.name}</p>
                <div className="flex items-end gap-1 mb-2">
                  <span className="text-4xl font-black text-white">{plan.price}</span>
                  <span className="text-slate-500 text-sm mb-1.5">/{plan.period}</span>
                </div>
                <p className="text-sm text-slate-400">{plan.tagline}</p>
              </div>

              {/* Features */}
              <div className="flex-1 space-y-2.5 mb-6">
                {plan.features.map((f, i) => (
                  <div key={i} className="flex items-start gap-2.5">
                    {f.included
                      ? <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      : <XCircle    className="w-4 h-4 text-slate-700 flex-shrink-0 mt-0.5" />}
                    <span className={clsx('text-sm leading-snug', f.included ? 'text-slate-300' : 'text-slate-600')}>
                      {f.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <div className="space-y-2">
                <button
                  className="w-full py-3 rounded-xl font-bold text-sm transition-all"
                  style={
                    highlight
                      ? { background: `linear-gradient(135deg, ${plan.color}, #4f7cff)`, color: '#fff', boxShadow: `0 0 20px ${plan.color}40` }
                      : { background: 'rgba(255,255,255,0.05)', color: '#e2e8f0', border: `1px solid rgba(255,255,255,0.08)` }
                  }
                >
                  {plan.cta}
                </button>
                <p className="text-[10px] text-slate-600 text-center leading-relaxed">{plan.note}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Comparison table */}
      <div className="glass p-5 overflow-x-auto">
        <h2 className="text-base font-bold text-white mb-4">📊 Full Feature Comparison</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              <th className="text-left py-3 px-4 text-slate-500 font-semibold text-xs uppercase tracking-wider">Feature</th>
              {[free, premium, enterprise].map(p => (
                <th key={p.name} className="text-center py-3 px-4 font-bold text-sm" style={{ color: p.color }}>{p.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              { feature: 'AI security scan',              vals: [true, true, true] },
              { feature: 'Phishing detection',            vals: [true, true, true] },
              { feature: 'Security score',                vals: [true, true, true] },
              { feature: 'Threat predictor',              vals: [true, true, true] },
              { feature: 'AI plain-language advisor',     vals: [true, true, true] },
              { feature: 'Real-time antivirus',           vals: [false, true, true] },
              { feature: 'VPN protection',                vals: [false, true, true] },
              { feature: 'Safe browsing',                 vals: [false, true, true] },
              { feature: 'Dark web monitoring',           vals: [false, true, true] },
              { feature: 'Family plan (5 devices)',       vals: [false, true, false] },
              { feature: 'Organization management',       vals: [false, false, true] },
              { feature: 'Dedicated security analyst',    vals: [false, false, true] },
              { feature: '24/7 support',                  vals: [false, true, true] },
            ].map((row, i) => (
              <tr key={i} className="border-b border-white/[0.04] hover:bg-white/[0.02]">
                <td className="py-3 px-4 text-slate-300">{row.feature}</td>
                {row.vals.map((v, j) => (
                  <td key={j} className="py-3 px-4 text-center">
                    {v
                      ? <CheckCircle className="w-4 h-4 text-emerald-400 mx-auto" />
                      : <XCircle    className="w-4 h-4 text-slate-700 mx-auto" />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* FAQ */}
      <div className="glass p-5">
        <h2 className="text-base font-bold text-white mb-4">❓ Frequently Asked Questions</h2>
        <div className="space-y-3">
          {[
            { q: 'Is the free plan really free?', a: 'Yes, completely free forever. No credit card, no hidden fees. The free plan gives you AI-powered guidance — we tell you exactly what to do, and you do it yourself.' },
            { q: 'What is the difference between Free and Premium?', a: 'The free plan is like a personal security advisor — it tells you what\'s wrong and how to fix it. Premium includes actual antivirus software, a VPN, and safe browsing that protect you automatically without you having to do anything.' },
            { q: 'Is Premium worth it?', a: 'If you do online banking, shopping, or have sensitive photos/documents on your phone, Premium is worth it. At ₹149/month it costs less than a coffee and protects up to 5 family devices.' },
            { q: 'Who is Enterprise for?', a: 'Enterprise is for businesses, schools, clinics, and organisations that want to protect all their employees\' devices from one dashboard. Contact us for pricing.' },
          ].map((faq, i) => (
            <div key={i} className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
              <p className="text-sm font-bold text-white mb-1.5">Q: {faq.q}</p>
              <p className="text-sm text-slate-400 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
