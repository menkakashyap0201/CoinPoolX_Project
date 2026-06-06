"use client";
import { useState } from "react";
import "./howitworks.css";
import Link from "next/link";

const STEPS = [
  {
    id: "01",
    icon: "💳",
    color: "#FFD700",
    colorRgb: "255,215,0",
    title: "DEPOSIT USDT",
    subtitle: "Fund Your Account",
    desc: "Deposit USDT via TRC20 or BEP20 network. Minimum deposit applies. Funds reflect instantly after confirmation.",
    tags: ["TRC20", "BEP20", "USDT"],
    detail: "Secure, blockchain-verified deposits. Your funds are protected and available immediately after network confirmation.",
  },
  {
    id: "02",
    icon: "🔮",
    color: "#A855F7",
    colorRgb: "168,85,247",
    title: "MAKE PREDICTIONS",
    subtitle: "4 Questions Per Round",
    desc: "Answer all 4 prediction questions before the round closes. Every correct answer increases your share of the prize pool.",
    tags: ["Exact Digit", "High / Low", "Odd / Even", "Rise / Fall"],
    detail: "Predictions are based on the last digit of BTC's closing price for that round. Strategy + market knowledge = more wins.",
  },
  {
    id: "03",
    icon: "⏱️",
    color: "#00FFB2",
    colorRgb: "0,255,178",
    title: "ROUND CLOSES",
    subtitle: "BTC Price Locked",
    desc: "When the timer hits zero, the BTC closing price is recorded. The last digit determines all 4 prediction outcomes simultaneously.",
    tags: ["Auto-locked", "Tamper-proof", "Live BTC"],
    detail: "Powered by real-time Binance price feeds. The exact closing price is recorded on-chain — no manual intervention possible.",
  },
  {
    id: "04",
    icon: "🏆",
    color: "#FFD700",
    colorRgb: "255,215,0",
    title: "WIN REWARDS",
    subtitle: "Skill-Based Distribution",
    desc: "80% of the prize pool is shared among correct predictors. More right answers = bigger slice. All 4 correct = maximum reward.",
    tags: ["80% Winners", "15% Platform", "5% Referral"],
    detail: "Rewards are automatically calculated and credited to your wallet. No manual claims — instant, transparent distribution.",
  },
];

const PREDICTIONS = [
  {
    num: "1",
    title: "EXACT LAST DIGIT",
    desc: "Pick the exact last digit (0–9) of BTC's closing price",
    example: "BTC closes at $62,973 → digit is 3",
    color: "#FFD700",
    grad: "linear-gradient(135deg,#FFD700,#FF8C00)",
    options: ["0","1","2","3","4","5","6","7","8","9"],
    type: "grid",
  },
  {
    num: "2",
    title: "HIGH / LOW",
    desc: "Last digit 5–9 = High · Last digit 0–4 = Low",
    example: "Digit 3 → LOW",
    color: "#4A90D9",
    grad: "linear-gradient(135deg,#4A90D9,#0062FF)",
    options: ["HIGH 📈  (5–9)", "LOW 📉  (0–4)"],
    type: "toggle",
  },
  {
    num: "3",
    title: "ODD / EVEN",
    desc: "Is the last digit an odd or even number?",
    example: "Digit 3 → ODD",
    color: "#00D4FF",
    grad: "linear-gradient(135deg,#00D4FF,#0062FF)",
    options: ["ODD 🎯", "EVEN 🎰"],
    type: "toggle",
  },
  {
    num: "4",
    title: "RISE / FALL",
    desc: "Will BTC close higher or lower than the previous slot?",
    example: "Prev: $62,800 → Now: $62,973 → RISE",
    color: "#00FFB2",
    grad: "linear-gradient(135deg,#00FFB2,#00A060)",
    options: ["🚀 RISE", "💥 FALL"],
    type: "toggle",
  },
];

// const POOLS = [
//   {
//     id: "standard",
//     icon: "👥",
//     label: "STANDARD POOL",
//     entry: "5 USDT",
//     players: "Unlimited",
//     freq: "Every Round",
//     color: "#4A90D9",
//     colorRgb: "74,144,217",
//     badge: null,
//     perks: ["Low risk entry", "Unlimited players", "Continuous rounds", "Perfect for beginners"],
//   },
//   {
//     id: "premium",
//     icon: "👑",
//     label: "PREMIUM POOL",
//     entry: "25 USDT",
//     players: "Unlimited",
//     freq: "Every 3 Hours",
//     color: "#FFD700",
//     colorRgb: "255,215,0",
//     badge: "EVERY 3H FROM NOON",
//     perks: ["Bigger prize pools", "Every 3 hrs from 12PM", "Higher skill ceiling", "VIP rewards"],
//   },
// ];

const FAQS = [
  {
    q: "Is this gambling?",
    a: "No. CoinPool X is a skill-based prediction platform. Outcomes are determined by your knowledge of BTC price movements and market analysis — not random chance.",
  },
  {
    q: "What if multiple users get all 4 correct?",
    a: "The 80% prize pool is split equally among all users with the highest number of correct answers. The more right you are, the bigger your share.",
  },
  {
    q: "When are rewards credited?",
    a: "Rewards are automatically calculated and credited to your CoinPool X wallet immediately after the round result is confirmed — no manual claim needed.",
  },
  {
    q: "Can I participate from any country?",
    a: "CoinPool X is restricted in certain jurisdictions. Users from restricted regions will be blocked during registration. Check the eligibility page for details.",
  },
  {
    q: "How does the referral system work?",
    a: "You earn 5% of the entry fee from every person you refer — but only for rounds you also participate in. Self-referrals are strictly prohibited.",
  },
  {
    q: "What is the withdrawal process?",
    a: "Withdrawals are processed in BEP20 USDT only. KYC may be required. Large withdrawals undergo a security review for your protection.",
  },
];

export default function HowItWorks() {
  const [activeStep, setActiveStep] = useState(null);
  const [activeFaq, setActiveFaq]   = useState(null);

  return (
    <div className="how-outer">
      <div className="how-bg-grid" />
      <div className="how-orb-1" />
      <div className="how-orb-2" />
      <div className="how-orb-3" />

      <div className="how-phone">
        <main className="how-main">

          {/* ── HEADER ── */}
          <div className="how-header">
            {/* <Link href="/" className="how-back-btn">
              <span className="how-back-arrow">←</span>
            </Link> */}
            <div className="how-header-center">
              <div className="how-header-tag">
                <span className="how-header-dot" />
                <span>HOW IT WORKS</span>
              </div>
              <h1 className="how-hero-title">
                <span className="how-title-line1">MASTER THE</span>
                <span className="how-title-line2">PREDICTION GAME</span>
              </h1>
              <p className="how-hero-sub">
                Strategy meets crypto. Predict BTC price movements across 4 dimensions and compete for real rewards.
              </p>
            </div>
          </div>

          {/* ── QUICK STATS ── */}
          <div className="how-quick-stats">
            {[
              { val: "4",    lbl: "PREDICTIONS", icon: "🎯", c: "#FFD700" },
              { val: "80%",  lbl: " WINNERS",  icon: "🏆", c: "#00FFB2" },
              { val: "LIVE", lbl: "BTC PRICE",   icon: "₿",  c: "#00D4FF" },
            ].map((s) => (
              <div key={s.lbl} className="how-qs-card" style={{ "--qsc": s.c }}>
                <span className="how-qs-icon">{s.icon}</span>
                <span className="how-qs-val">{s.val}</span>
                <span className="how-qs-lbl">{s.lbl}</span>
              </div>
            ))}
          </div>

          {/* ── SECTION: STEPS ── */}
          <div className="how-section-label">
            <div className="how-sl-line" />
            <span className="how-sl-text">THE JOURNEY</span>
            <div className="how-sl-line" />
          </div>

          <div className="how-steps">
            {STEPS.map((step, i) => (
              <div
                key={step.id}
                className={`how-step-card ${activeStep === i ? "how-step-open" : ""}`}
                style={{ "--sc": step.color, "--scr": step.colorRgb }}
                onClick={() => setActiveStep(activeStep === i ? null : i)}
              >
                {/* Connector line */}
                {i < STEPS.length - 1 && <div className="how-connector" />}

                <div className="how-step-top">
                  <div className="how-step-left">
                    <div className="how-step-num-wrap">
                      <div className="how-step-num">{step.id}</div>
                      <div className="how-step-ring" />
                    </div>
                    <div className="how-step-text">
                      <div className="how-step-sub">{step.subtitle}</div>
                      <div className="how-step-title">{step.title}</div>
                    </div>
                  </div>
                  <div className="how-step-icon-wrap">
                    <span className="how-step-icon">{step.icon}</span>
                    <div className="how-step-icon-glow" />
                  </div>
                  <div className="how-step-chevron">{activeStep === i ? "▲" : "▼"}</div>
                </div>

                <div className="how-step-desc">{step.desc}</div>

                <div className="how-step-tags">
                  {step.tags.map((t) => (
                    <span key={t} className="how-step-tag">{t}</span>
                  ))}
                </div>

                {/* Expanded detail */}
                <div className="how-step-detail">
                  <div className="how-step-detail-inner">
                    <span className="how-detail-icon">💡</span>
                    <span className="how-detail-text">{step.detail}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── SECTION: PREDICTIONS EXPLAINED ── */}
          <div className="how-section-label" style={{ marginTop: 6 }}>
            <div className="how-sl-line" />
            <span className="how-sl-text">4 PREDICTIONS</span>
            <div className="how-sl-line" />
          </div>

          <div className="how-pred-intro">
            <span className="how-pred-intro-icon">🔮</span>
            <p>Every round, you answer <strong>4 questions</strong> about the BTC closing price. The last digit is the key to everything.</p>
          </div>

          {PREDICTIONS.map((p) => (
            <div key={p.num} className="how-pred-card" style={{ "--pc": p.color, "--pcg": p.grad }}>
              <div className="how-pred-card-glow" />
              <div className="how-pred-top">
                <div className="how-pred-num" style={{ background: p.grad }}>{p.num}</div>
                <div className="how-pred-info">
                  <span className="how-pred-title">{p.title}</span>
                  <span className="how-pred-desc">{p.desc}</span>
                </div>
              </div>

              {p.type === "grid" ? (
                <div className="how-pred-num-grid">
                  {p.options.map((n) => (
                    <div key={n} className="how-pred-num-btn">{n}</div>
                  ))}
                </div>
              ) : (
                <div className="how-pred-toggle-row">
                  {p.options.map((o) => (
                    <div key={o} className="how-pred-toggle-btn">{o}</div>
                  ))}
                </div>
              )}

              <div className="how-pred-example">
                <span className="how-pred-ex-label">EXAMPLE</span>
                <span className="how-pred-ex-text">{p.example}</span>
              </div>
            </div>
          ))}

          {/* ── SECTION: BTC LAST DIGIT EXPLAINER ── */}
          <div className="how-digit-explainer">
            <div className="how-digit-header">
              <span className="how-digit-icon">₿</span>
              <div>
                <div className="how-digit-title">LAST DIGIT EXPLAINED</div>
                <div className="how-digit-sub">The single number that determines all 4 outcomes</div>
              </div>
            </div>
            <div className="how-digit-example">
              <div className="how-digit-price">
                <span className="how-digit-price-label">BTC CLOSE PRICE</span>
                <span className="how-digit-price-val">$62,973.0<span className="how-digit-highlight">1</span></span>
              </div>
              <div className="how-digit-arrow">→</div>
              <div className="how-digit-results">
                <div className="how-digit-result"><span className="how-dr-q">Exact</span><span className="how-dr-a" style={{color:"#FFD700"}}>3</span></div>
                <div className="how-digit-result"><span className="how-dr-q">High/Low</span><span className="how-dr-a" style={{color:"#FF4D6D"}}>LOW</span></div>
                <div className="how-digit-result"><span className="how-dr-q">Odd/Even</span><span className="how-dr-a" style={{color:"#00D4FF"}}>ODD</span></div>
                <div className="how-digit-result"><span className="how-dr-q">Rise/Fall</span><span className="how-dr-a" style={{color:"#00FFB2"}}>—</span></div>
              </div>
            </div>
            <p className="how-digit-note">* Rise/Fall is compared to the previous round's closing price, not the exact digit.</p>
          </div>

          {/* ── SECTION: POOL TYPES ── */}
          {/* <div className="how-section-label" style={{ marginTop: 6 }}>
            <div className="how-sl-line" />
            <span className="how-sl-text">POOL TYPES</span>
            <div className="how-sl-line" />
          </div>

          <div className="how-pools-row">
            {POOLS.map((pool) => (
              <div key={pool.id} className="how-pool-card" style={{ "--poolc": pool.color, "--poolcr": pool.colorRgb }}>
                <div className="how-pool-glow" />
                {pool.badge && <div className="how-pool-badge">{pool.badge}</div>}
                <div className="how-pool-top">
                  <span className="how-pool-icon">{pool.icon}</span>
                  <span className="how-pool-label">{pool.label}</span>
                </div>
                <div className="how-pool-entry">
                  <span className="how-pool-entry-val">{pool.entry}</span>
                  <span className="how-pool-entry-lbl">ENTRY FEE</span>
                </div>
                <div className="how-pool-meta">
                  <div className="how-pool-meta-row">
                    <span className="how-pmr-label">Players</span>
                    <span className="how-pmr-val">{pool.players}</span>
                  </div>
                  <div className="how-pool-meta-row">
                    <span className="how-pmr-label">Frequency</span>
                    <span className="how-pmr-val">{pool.freq}</span>
                  </div>
                </div>
                <div className="how-pool-perks">
                  {pool.perks.map((perk) => (
                    <div key={perk} className="how-pool-perk">
                      <span className="how-perk-dot" />
                      <span>{perk}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div> */}

          {/* ── SECTION: PRIZE SPLIT ── */}
          <div className="how-section-label" style={{ marginTop: 6 }}>
            <div className="how-sl-line" />
            <span className="how-sl-text">PRIZE SPLIT</span>
            <div className="how-sl-line" />
          </div>

          <div className="how-prize-card">
            <div className="how-prize-bar-wrap">
              <div className="how-prize-bar">
                <div className="how-pb-segment" style={{ width:"80%", background:"linear-gradient(90deg,#FFD700,#FF8C00)" }}>
                  <span>80%</span>
                </div>
                <div className="how-pb-segment" style={{ width:"15%", background:"linear-gradient(90deg,#00D4FF,#0062FF)" }}>
                  <span>15%</span>
                </div>
                <div className="how-pb-segment" style={{ width:"5%", background:"linear-gradient(90deg,#00FFB2,#00A060)" }}>
                  <span></span>
                </div>
              </div>
            </div>
            <div className="how-prize-legend">
              {[
                { pct:"80%", lbl:"Winners Pool",  sub:"Shared by correct predictors", c:"#FFD700" },
                { pct:"15%", lbl:"Platform Fee",  sub:"Maintenance & operations",     c:"#00D4FF" },
                { pct:"5%",  lbl:"Referral Bonus",sub:"For your referrer (if active)", c:"#00FFB2" },
              ].map((item) => (
                <div key={item.pct} className="how-prize-legend-row">
                  <div className="how-plr-dot" style={{ background: item.c, boxShadow: `0 0 8px ${item.c}` }} />
                  <div className="how-plr-info">
                    <span className="how-plr-pct" style={{ color: item.c }}>{item.pct}</span>
                    <span className="how-plr-lbl">{item.lbl}</span>
                    <span className="how-plr-sub">{item.sub}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="how-prize-note">
              <span>💡</span>
              <span>All rewards are auto-credited to your wallet immediately after result confirmation. No manual claim needed.</span>
            </div>
          </div>

          {/* ── SECTION: REFERRAL ── */}
          <div className="how-section-label" style={{ marginTop: 6 }}>
            <div className="how-sl-line" />
            <span className="how-sl-text">REFERRAL SYSTEM</span>
            <div className="how-sl-line" />
          </div>

          <div className="how-referral-card">
            <div className="how-ref-top">
              <span className="how-ref-pct">5%</span>
              <div className="how-ref-info">
                <div className="how-ref-title">EARN ON EVERY REFERRAL</div>
                <div className="how-ref-sub">Per slot your referred user joins</div>
              </div>
            </div>
            <div className="how-ref-rules">
              {[
                { icon:"✅", text:"You earn 5% of entry fee from each referred user" },
                { icon:"✅", text:"You must also participate in the same round" },
                { icon:"✅", text:"Credited automatically after round closes" },
                { icon:"❌", text:"Self-referrals strictly prohibited" },
                { icon:"❌", text:"Fake accounts lead to permanent ban" },
              ].map((r, i) => (
                <div key={i} className="how-ref-rule">
                  <span className="how-ref-rule-icon">{r.icon}</span>
                  <span className="how-ref-rule-text">{r.text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── SECTION: VIP ── */}
          <div className="how-section-label" style={{ marginTop: 6 }}>
            <div className="how-sl-line" />
            <span className="how-sl-text">VIP & BADGES</span>
            <div className="how-sl-line" />
          </div>

          <div className="how-vip-card">
            <div className="how-vip-header">
              <span className="how-vip-crown">👑</span>
              <div>
                <div className="how-vip-title">SKILL-BASED VIP TIERS</div>
                <div className="how-vip-sub">Earn premium badges through consistent performance</div>
              </div>
            </div>
            <div className="how-vip-tiers">
              {[
                { tier:"BRONZE",   icon:"🥉", req:"10+ rounds",  color:"#CD7F32", colorRgb:"205,127,50" },
                { tier:"SILVER",   icon:"🥈", req:"50+ rounds",  color:"#C0C0C0", colorRgb:"192,192,192" },
                { tier:"GOLD",     icon:"🥇", req:"100+ rounds", color:"#FFD700", colorRgb:"255,215,0"   },
                { tier:"PLATINUM", icon:"💎", req:"VIP streak",  color:"#00D4FF", colorRgb:"0,212,255"   },
              ].map((v) => (
                <div key={v.tier} className="how-vip-tier" style={{ "--vc": v.color, "--vcr": v.colorRgb }}>
                  <span className="how-vip-tier-icon">{v.icon}</span>
                  <span className="how-vip-tier-name">{v.tier}</span>
                  <span className="how-vip-tier-req">{v.req}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── SECTION: FAIR PLAY ── */}
          <div className="how-fairplay-card">
            <div className="how-fp-header">
              <span className="how-fp-icon">⚖️</span>
              <div>
                <div className="how-fp-title">FAIR PLAY POLICY</div>
                <div className="how-fp-sub">Violations result in permanent ban & wallet freeze</div>
              </div>
            </div>
            <div className="how-fp-grid">
              {[
                { icon:"🤖", label:"No Bots" },
                { icon:"🔧", label:"No Exploits" },
                { icon:"👤", label:"One Account" },
                { icon:"🕵️", label:"No Manipulation" },
              ].map((fp) => (
                <div key={fp.label} className="how-fp-item">
                  <span className="how-fp-item-icon">{fp.icon}</span>
                  <span className="how-fp-item-label">{fp.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── SECTION: FAQ ── */}
          <div className="how-section-label" style={{ marginTop: 6 }}>
            <div className="how-sl-line" />
            <span className="how-sl-text">FAQ</span>
            <div className="how-sl-line" />
          </div>

          <div className="how-faq-list">
            {FAQS.map((faq, i) => (
              <div
                key={i}
                className={`how-faq-item ${activeFaq === i ? "how-faq-open" : ""}`}
                onClick={() => setActiveFaq(activeFaq === i ? null : i)}
              >
                <div className="how-faq-top">
                  <span className="how-faq-q">{faq.q}</span>
                  <span className="how-faq-chevron">{activeFaq === i ? "▲" : "▼"}</span>
                </div>
                <div className="how-faq-answer">
                  <p className="how-faq-a">{faq.a}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── CTA ── */}
          <div className="how-cta-card">
            <div className="how-cta-glow" />
            <div className="how-cta-rings">
              <div className="how-cta-ring how-cta-ring-1" />
              <div className="how-cta-ring how-cta-ring-2" />
            </div>
            <span className="how-cta-trophy">🏆</span>
            <h2 className="how-cta-title">READY TO COMPETE?</h2>
            <p className="how-cta-sub">Join thousands of skilled predictors and win real USDT rewards.</p>
            <div className="how-cta-btns">
              <Link href="/deposit" className="how-cta-btn-primary">
                💳 DEPOSIT NOW
              </Link>
              <Link href="/home" className="how-cta-btn-secondary">
                ← BACK TO HOME
              </Link>
            </div>
          </div>

          <div style={{ height: 16 }} />
        </main>
      </div>
    </div>
  );
}