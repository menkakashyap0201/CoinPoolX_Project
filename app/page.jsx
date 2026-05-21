"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

/* ══════════════════════════════════════════════
   DATA
══════════════════════════════════════════════ */

const TICKER_ITEMS = [
  { name: "BTC/USDT", price: "67,432.50", change: "+2.34%", up: true },
  { name: "ETH/USDT", price: "3,521.80", change: "+1.87%", up: true },
  { name: "BNB/USDT", price: "412.30", change: "-0.54%", up: false },
  { name: "SOL/USDT", price: "178.90", change: "+4.12%", up: true },
  { name: "ADA/USDT", price: "0.4821", change: "-1.23%", up: false },
  { name: "XRP/USDT", price: "0.6103", change: "+0.78%", up: true },
  { name: "DOGE/USDT", price: "0.1634", change: "+3.21%", up: true },
  { name: "MATIC/USDT", price: "0.8920", change: "-0.91%", up: false },
];

const WINNERS = [
  { emoji: "🏆", name: "CryptoKing_88", amt: "+$1,240" },
  { emoji: "💎", name: "BullTrader_X", amt: "+$890" },
  { emoji: "🥇", name: "PredictPro_7", amt: "+$3,450" },
  { emoji: "⚡", name: "ElitePool_99", amt: "+$560" },
  { emoji: "🔥", name: "SatoshiWolf", amt: "+$2,100" },
  { emoji: "💰", name: "BlockchainAce", amt: "+$780" },
  { emoji: "🚀", name: "MoonTrader_Z", amt: "+$4,200" },
  { emoji: "👑", name: "GoldPredictor", amt: "+$1,680" },
];

const HOW_STEPS = [
  {
    num: "01",
    icon: "💳",
    title: "DEPOSIT & JOIN",
    desc: "Connect your wallet and deposit USDT (TRC20/BEP20). Choose your pool — Standard at 5 USDT or Premium at 25 USDT per slot.",
    color: "#FFD700",
  },
  {
    num: "02",
    icon: "🎯",
    title: "MAKE PREDICTIONS",
    desc: "Predict BTC price movements — Exact digit (0-9), High/Low, Odd/Even, or Rise/Fall from previous slot closing.",
    color: "#00D4FF",
  },
  {
    num: "03",
    icon: "🏆",
    title: "WIN REWARDS",
    desc: "Results are auto-calculated after each slot closes. Winners receive instant rewards directly to their wallet. 80% of pool goes to winners.",
    color: "#00FFB2",
  },
];

const PRED_TYPES = [
  {
    icon: "🔢",
    title: "EXACT NUMBER",
    desc: "Predict the exact last digit of BTC price. Highest precision, highest reward multiplier.",
    examples: ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"],
    color: "#FFD700",
  },
  {
    icon: "📊",
    title: "HIGH / LOW",
    desc: "Predict whether BTC closes High (5-9) or Low (0-4). Simpler prediction, consistent rewards.",
    examples: ["HIGH (5-9)", "LOW (0-4)"],
    color: "#00D4FF",
  },
  {
    icon: "⚖️",
    title: "ODD / EVEN",
    desc: "Predict if the closing digit is Odd or Even. Strategic play for steady accumulation.",
    examples: ["ODD", "EVEN"],
    color: "#00FFB2",
  },
  {
    icon: "📈",
    title: "RISE / FALL",
    desc: "Predict if BTC price will Rise or Fall from the previous slot's closing price.",
    examples: ["RISE ↑", "FALL ↓"],
    color: "#A855F7",
  },
];

const LEADERBOARD = [
  { rank: 1, emoji: "🦁", name: "CryptoKing_88", streak: "🔥 42 correct streak", vip: "DIAMOND", score: "9,842", earnings: "+$24,580" },
  { rank: 2, emoji: "🐺", name: "SatoshiWolf", streak: "⚡ 38 correct streak", vip: "PLATINUM", score: "8,631", earnings: "+$18,920" },
  { rank: 3, emoji: "🦅", name: "MoonTrader_Z", streak: "💎 35 correct streak", vip: "GOLD", score: "7,910", earnings: "+$15,340" },
  { rank: 4, emoji: "🔮", name: "PredictPro_7", streak: "28 correct streak", vip: "SILVER", score: "6,450", earnings: "+$11,200" },
  { rank: 5, emoji: "🌙", name: "ElitePool_99", streak: "22 correct streak", vip: "BRONZE", score: "5,820", earnings: "+$8,760" },
];

const VIP_TIERS = [
  { icon: "🥉", name: "BRONZE", color: "#CD7F32", req: "10+ correct predictions" },
  { icon: "🥈", name: "SILVER", color: "#C0C0C0", req: "50+ correct predictions" },
  { icon: "🥇", name: "GOLD", color: "#FFD700", req: "200+ correct predictions" },
  { icon: "💎", name: "PLATINUM", color: "#00D4FF", req: "500+ correct predictions" },
  { icon: "👑", name: "DIAMOND", color: "#A855F7", req: "1000+ correct predictions" },
  { icon: "🌟", name: "LEGEND", color: "#FF8C00", req: "5000+ correct predictions" },
  { icon: "⚡", name: "ELITE", color: "#00FFB2", req: "Special Invite Only" },
  { icon: "🏆", name: "CHAMPION", color: "#FF4D6D", req: "Top 10 All-Time" },
];

const TESTIMONIALS = [
  {
    emoji: "🦁",
    name: "Arjun Mehta",
    role: "Day Trader · Mumbai",
    vip: "DIAMOND",
    stars: 5,
    quote: "CoinPool X is unlike any crypto platform I've used. The prediction mechanics are sharp, and I've been profitable for 3 months straight. The Premium Arena is where the real action is.",
  },
  {
    emoji: "🐯",
    name: "Sarah Chen",
    role: "Crypto Analyst · Singapore",
    vip: "PLATINUM",
    stars: 5,
    quote: "Finally a platform that rewards actual market knowledge. My BTC analysis skills translate directly to winnings here. The referral commissions are a great bonus too.",
  },
  {
    emoji: "🦅",
    name: "Dmitri Volkov",
    role: "Algorithmic Trader · Moscow",
    vip: "GOLD",
    stars: 5,
    quote: "The precision of the prediction system is impressive. I use technical analysis for Rise/Fall predictions and my win rate is consistently above 65%. Withdrawals are fast and reliable.",
  },
  {
    emoji: "🔮",
    name: "Carlos Rivera",
    role: "Crypto Enthusiast · Mexico City",
    vip: "SILVER",
    stars: 4,
    quote: "Started with Standard pools to learn the system, now I dominate the Premium Arena. The leaderboard and VIP system keep me motivated to sharpen my prediction skills.",
  },
  {
    emoji: "💎",
    name: "Priya Nair",
    role: "Finance Professional · Dubai",
    vip: "PLATINUM",
    stars: 5,
    quote: "The UI is absolutely stunning. But beyond looks, the platform is genuinely fair and the automatic prize distribution is instant. I refer all my crypto friends here.",
  },
  {
    emoji: "🌙",
    name: "James Okoye",
    role: "Blockchain Developer · Lagos",
    vip: "GOLD",
    stars: 5,
    quote: "As a developer I appreciate the integrity of the system. The anti-fraud measures are solid, the wallet integration is seamless. This is the gold standard for prediction platforms.",
  },
];

const FAQS = [
  {
    q: "How is CoinPool X different from gambling?",
    a: "CoinPool X is a skill-based prediction platform. Winners are determined by the accuracy of their market predictions — knowledge of BTC price movements, technical analysis, and market patterns gives skilled participants a consistent edge. This is strategy and skill, not chance.",
  },
  {
    q: "What cryptocurrencies can I use to deposit?",
    a: "We support USDT on both TRC20 (Tron) and BEP20 (Binance Smart Chain) networks. Withdrawals are processed exclusively on BEP20. Please ensure you use the correct network to avoid fund loss.",
  },
  {
    q: "How is the prize pool distributed?",
    a: "80% of every pool goes to winners, 15% is a platform service fee that covers operations and development, and 5% is allocated to referral bonuses for the referrer. All distributions are automated and processed immediately after results are confirmed.",
  },
  {
    q: "When are Premium Pool slots available?",
    a: "Premium Pools open every 3 hours starting from noon (12:00 PM). This gives you scheduled high-stakes opportunities throughout the day. Standard Pools run continuously with no waiting.",
  },
  {
    q: "How does the referral system work?",
    a: "You earn 5% on every deposit your referred user makes in each slot — but only if you are also participating in that same slot. This ensures the referral system rewards active, engaged participants rather than passive link-sharing.",
  },
  {
    q: "Is KYC required for withdrawals?",
    a: "Basic verification may be required for withdrawals, particularly for larger amounts as part of our security review process. This protects all users and ensures platform integrity. Standard withdrawals are processed within the specified timeframe.",
  },
  {
    q: "What happens if I create multiple accounts?",
    a: "Multiple accounts result in immediate suspension of all associated accounts and permanent forfeiture of all funds. Our one-account policy is strictly enforced through device fingerprinting and identity verification.",
  },
  {
    q: "Which regions are restricted from participating?",
    a: "CoinPool X is not available in certain restricted jurisdictions based on local regulations. The platform automatically blocks access from restricted regions. Users attempting to circumvent regional restrictions risk permanent account suspension.",
  },
];

const SECURITY_ITEMS = [
  { icon: "🛡️", title: "Anti-Bot Protection", desc: "Advanced detection systems prevent automated tools and bots from gaining unfair advantages. All predictions are verified as human-submitted." },
  { icon: "🔐", title: "Wallet Security", desc: "Multi-layer wallet verification and suspicious activity monitoring. Large withdrawals undergo security review for your protection." },
  { icon: "⚖️", title: "Fair Play Enforcement", desc: "Any coordinated cheating, insider manipulation, or exploit abuse results in permanent bans and immediate fund freeze." },
  { icon: "🔍", title: "Identity Verification", desc: "KYC verification ensures one account per user and prevents fake identities. Your security and fair competition are our priorities." },
  { icon: "🌐", title: "IP & Device Monitoring", desc: "Suspicious IPs and devices are flagged and reviewed. Multiple account detection via device fingerprinting is always active." },
  { icon: "⚡", title: "Instant Auto-Distribution", desc: "Prize distribution is fully automated — no manual processing means no delays and no human error in reward allocation." },
];

/* ══════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════ */

export default function LandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [btcChange, setBtcChange] = useState("+2.34%");
  const [activePlayers, setActivePlayers] = useState(2847);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Simulate live price fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      const base = 67432.5;
      const fluctuation = (Math.random() - 0.5) * 200;
      const change = ((fluctuation / base) * 100).toFixed(2);
      setBtcChange((fluctuation >= 0 ? "+" : "") + change + "%");
      setActivePlayers((prev) => prev + Math.floor((Math.random() - 0.3) * 5));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const toggleFaq = (i) => setOpenFaq(openFaq === i ? null : i);

  const rankClass = (rank) => {
    if (rank === 1) return "cpx-lp-rank-gold";
    if (rank === 2) return "cpx-lp-rank-silver";
    if (rank === 3) return "cpx-lp-rank-bronze";
    return "cpx-lp-rank-other";
  };

  const rankEmoji = (rank) => {
    if (rank === 1) return "🥇";
    if (rank === 2) return "🥈";
    if (rank === 3) return "🥉";
    return rank;
  };

  return (
    <div className="cpx-lp-wrap">
      {/* ─── BG ─── */}
      <div className="cpx-lp-bg-grid" />
      <div className="cpx-lp-bg-orb1" />
      <div className="cpx-lp-bg-orb2" />
      <div className="cpx-lp-bg-orb3" />

      {/* ─── NAVBAR ─── */}
      <nav className={`cpx-lp-nav${scrolled ? " cpx-lp-scrolled" : ""}`}>
        <Link href="/" className="cpx-lp-logo">
          <div className="cpx-lp-logo-icon">
            <img src="/logo3.png" alt="Logo" className="cpx-lp-logo-img" />
          </div>
          <div className="cpx-lp-logo-text">
            <span className="cpx-lp-logo-main">COINPOOL X</span>
            <span className="cpx-lp-logo-sub">PREDICTION ARENA</span>
          </div>
        </Link>

        <ul className="cpx-lp-nav-links">
          <li><a href="#how">How It Works</a></li>
          <li><a href="#pools">Pools</a></li>
          <li><a href="#leaderboard">Leaderboard</a></li>
          <li><a href="#referral">Referral</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ul>

        <div className="cpx-lp-nav-btns">
          <button className="cpx-lp-btn-nav-outline" onClick={() => window.location.href = "/login"}>LOGIN</button>
          <button className="cpx-lp-btn-nav-gold" onClick={() => window.location.href = "/register"}>JOIN NOW</button>
        </div>

        <button className="cpx-lp-hamburger" onClick={() => setMobileOpen(true)} aria-label="Open menu">
          <span /><span /><span />
        </button>
      </nav>

      {/* ─── MOBILE MENU ─── */}
      <div className={`cpx-lp-mobile-menu${mobileOpen ? " cpx-lp-menu-open" : ""}`}>
        <button className="cpx-lp-menu-close" onClick={() => setMobileOpen(false)}>×</button>
        <a href="#how" onClick={() => setMobileOpen(false)}>How It Works</a>
        <a href="#pools" onClick={() => setMobileOpen(false)}>Pools</a>
        <a href="#leaderboard" onClick={() => setMobileOpen(false)}>Leaderboard</a>
        <a href="#referral" onClick={() => setMobileOpen(false)}>Referral</a>
        <a href="#faq" onClick={() => setMobileOpen(false)}>FAQ</a>
        <button
          className="cpx-lp-btn-nav-gold"
          onClick={() => window.location.href = "/register"}
          style={{ marginTop: 16, fontSize: 14, padding: "14px 36px" }}
        >
          JOIN NOW
        </button>
      </div>

      {/* ─── HERO ─── */}
      <section className="cpx-lp-hero">
        <div className="cpx-lp-hero-inner">
          {/* LEFT */}
          <div>
            <div className="cpx-lp-hero-eyebrow cpx-lp-anim-fade-up cpx-lp-anim-d1">
              <div className="cpx-lp-hero-eyebrow-dot" />
              <span>LIVE · {activePlayers.toLocaleString()} PLAYERS ACTIVE NOW</span>
            </div>

            <h1 className="cpx-lp-hero-h1 cpx-lp-anim-fade-up cpx-lp-anim-d2">
              <span className="cpx-lp-h1-line1">WHERE STRATEGY</span>
              <span className="cpx-lp-h1-line2">MEETS OPPORTUNITY</span>
              <span className="cpx-lp-h1-line3">IN CRYPTO</span>
            </h1>

            <p className="cpx-lp-hero-p cpx-lp-anim-fade-up cpx-lp-anim-d3">
              Join elite crypto prediction pools and compete for real rewards.
              Predict BTC price movements with skill and strategy — 80% of every
              pool goes straight to winners.
            </p>

            <div className="cpx-lp-hero-btns cpx-lp-anim-fade-up cpx-lp-anim-d4">
              <button className="cpx-lp-btn-primary" onClick={() => window.location.href = "/register"}>
                ⚡ JOIN POOL NOW
              </button>
              <button className="cpx-lp-btn-secondary" onClick={() => window.location.href = "/register"}>
                💎 ENTER PREMIUM ARENA
              </button>
            </div>
          </div>

          {/* RIGHT */}
          <div className="cpx-lp-hero-right">
            <div className="cpx-lp-hero-img-wrap">
              {/* Floating cards */}
              <div className="cpx-lp-float-card cpx-lp-fc-1">
                <div className="cpx-lp-fc-icon"><i className="ti ti-trending-up" /></div>
                <div>
                  <div className="cpx-lp-fc-label">POOL PRIZE</div>
                  <div className="cpx-lp-fc-val">+$4,200</div>
                </div>
              </div>

              <div className="cpx-lp-float-card cpx-lp-fc-2">
                <div className="cpx-lp-fc-icon"><i className="ti ti-bolt" /></div>
                <div>
                  <div className="cpx-lp-fc-label">24H CHANGE</div>
                  <div className="cpx-lp-fc-val">{btcChange}</div>
                </div>
              </div>

              <div className="cpx-lp-float-card cpx-lp-fc-3">
                <div className="cpx-lp-fc-icon"><i className="ti ti-users" /></div>
                <div>
                  <div className="cpx-lp-fc-label">PLAYERS</div>
                  <div className="cpx-lp-fc-val">{activePlayers.toLocaleString()}</div>
                </div>
              </div>

              <div className="cpx-lp-float-card cpx-lp-fc-4">
                <div className="cpx-lp-fc-icon"><i className="ti ti-calendar" /></div>
                <div>
                  <div className="cpx-lp-fc-label">SLOTS/DAY</div>
                  <div className="cpx-lp-fc-val">8 / DAY</div>
                </div>
              </div>

              {/* Main image */}
              <img
                src="/image.png"
                alt="CoinPool X Trading Dashboard"
                className="cpx-lp-hero-main-img"
              />
              <div className="cpx-lp-img-overlay" />
            </div>
          </div>
        </div>
      </section>

      {/* ─── LIVE PRICE TICKER ─── */}
      <div className="cpx-lp-ticker">
        <div className="cpx-lp-ticker-track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <div key={i} className="cpx-lp-ticker-item">
              <span className="cpx-lp-ticker-name">{item.name}</span>
              <span className="cpx-lp-ticker-price">${item.price}</span>
              <span className={item.up ? "cpx-lp-ticker-up" : "cpx-lp-ticker-dn"}>{item.change}</span>
              <span className="cpx-lp-ticker-sep">|</span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── STATS ROW ─── */}
      <div className="cpx-lp-section" style={{ paddingTop: 64, paddingBottom: 64 }}>
        <div className="cpx-lp-stats-row">
          <div className="cpx-lp-stat-item" style={{ "--cpx-si-color": "#FFD700" }}>
            <div className="cpx-lp-stat-val">$2.4M+</div>
            <div className="cpx-lp-stat-lbl">TOTAL PAID OUT</div>
          </div>
          <div className="cpx-lp-stat-item" style={{ "--cpx-si-color": "#00D4FF" }}>
            <div className="cpx-lp-stat-val">84K+</div>
            <div className="cpx-lp-stat-lbl">ACTIVE PLAYERS</div>
          </div>
          <div className="cpx-lp-stat-item" style={{ "--cpx-si-color": "#00FFB2" }}>
            <div className="cpx-lp-stat-val">280K+</div>
            <div className="cpx-lp-stat-lbl">PREDICTIONS MADE</div>
          </div>
          <div className="cpx-lp-stat-item" style={{ "--cpx-si-color": "#A855F7" }}>
            <div className="cpx-lp-stat-val">99.9%</div>
            <div className="cpx-lp-stat-lbl">UPTIME</div>
          </div>
        </div>
      </div>

      {/* ─── WINNERS TICKER ─── */}
      <div className="cpx-lp-winners-ticker">
        <div className="cpx-lp-winners-track">
          {[...WINNERS, ...WINNERS].map((w, i) => (
            <div key={i} className="cpx-lp-winner-item">
              <span className="cpx-lp-winner-emoji">{w.emoji}</span>
              <span className="cpx-lp-winner-name">{w.name}</span>
              <span className="cpx-lp-winner-amt">{w.amt}</span>
              <span className="cpx-lp-winner-sep">●</span>
            </div>
          ))}
        </div>
      </div>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how">
        <div className="cpx-lp-section">
          <div className="cpx-lp-section-tag">
            <div className="cpx-lp-section-tag-dot" />
            <span>HOW IT WORKS</span>
          </div>
          <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)" }}>
            THREE STEPS TO <span className="cpx-lp-gold-grad">WINNING</span>
          </h2>
          <p className="cpx-lp-section-sub">Simple process. Powerful rewards. Your skills determine your earnings.</p>

          <div className="cpx-lp-how-grid">
            {HOW_STEPS.map((step, i) => (
              <div key={i} className="cpx-lp-how-card" style={{ "--cpx-hc-color": step.color }}>
                <div className="cpx-lp-how-card-glow" />
                <div className="cpx-lp-how-num">{step.num}</div>
                <div className="cpx-lp-how-icon">{step.icon}</div>
                <div className="cpx-lp-how-title">{step.title}</div>
                <div className="cpx-lp-how-desc">{step.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="cpx-lp-gold-divider" />

      {/* ─── POOLS ─── */}
      <section id="pools">
        <div className="cpx-lp-section">
          <div className="cpx-lp-section-tag">
            <div className="cpx-lp-section-tag-dot" />
            <span>PREDICTION POOLS</span>
          </div>
          <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)" }}>
            CHOOSE YOUR <span className="cpx-lp-cyan-grad">ARENA</span>
          </h2>
          <p className="cpx-lp-section-sub">Two distinct pools catering to every level of crypto trader.</p>

          <div className="cpx-lp-pools-grid">
            {/* Standard Pool */}
            <div className="cpx-lp-pool-card cpx-lp-pool-card-std">
              <div className="cpx-lp-pool-badge cpx-lp-pool-badge-std">⚡ STANDARD POOL</div>
              <div className="cpx-lp-pool-title">STANDARD</div>
              <div className="cpx-lp-pool-desc">Perfect entry point. Lower stakes, consistent action, unlimited participants. Run continuously — never wait for a slot.</div>

              <div className="cpx-lp-pool-features">
                {["Continuous availability", "Unlimited participants", "4 prediction types", "Instant auto-distribution", "5% referral bonus eligible"].map((f, i) => (
                  <div key={i} className="cpx-lp-pool-feature">
                    <div className="cpx-lp-pool-feature-dot cpx-lp-pool-feature-dot-std" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>

              <div className="cpx-lp-pool-details">
                <div className="cpx-lp-pool-detail-row">
                  <span className="cpx-lp-pool-detail-label">ENTRY FEE</span>
                  <span className="cpx-lp-pool-detail-val cpx-lp-pool-detail-val-std">5 USDT</span>
                </div>
                <div className="cpx-lp-pool-detail-row">
                  <span className="cpx-lp-pool-detail-label">PLATFORM FEE</span>
                  <span className="cpx-lp-pool-detail-val cpx-lp-pool-detail-val-std">15%</span>
                </div>
                <div className="cpx-lp-pool-detail-row">
                  <span className="cpx-lp-pool-detail-label">PRIZE POOL</span>
                  <span className="cpx-lp-pool-detail-val cpx-lp-pool-detail-val-std">80% of Entries</span>
                </div>
                <div className="cpx-lp-pool-detail-row">
                  <span className="cpx-lp-pool-detail-label">AVAILABILITY</span>
                  <span className="cpx-lp-pool-detail-val cpx-lp-pool-detail-val-std">24/7 Continuous</span>
                </div>
              </div>

              <button className="cpx-lp-btn-pool-std">ENTER STANDARD POOL →</button>
            </div>

            {/* Premium Pool */}
            <div className="cpx-lp-pool-card cpx-lp-pool-card-prem">
              <div className="cpx-lp-pool-badge cpx-lp-pool-badge-prem">👑 PREMIUM ARENA</div>
              <div className="cpx-lp-pool-title">PREMIUM</div>
              <div className="cpx-lp-pool-desc">For elite traders. Higher stakes, bigger rewards, scheduled slots every 3 hours from noon. Where champions compete.</div>

              <div className="cpx-lp-pool-features">
                {["Every 3 hours from 12:00 PM", "Unlimited participants", "All 4 prediction types", "Bigger prize multipliers", "Priority VIP progression", "5% referral bonus eligible"].map((f, i) => (
                  <div key={i} className="cpx-lp-pool-feature">
                    <div className="cpx-lp-pool-feature-dot cpx-lp-pool-feature-dot-prem" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>

              <div className="cpx-lp-pool-details">
                <div className="cpx-lp-pool-detail-row">
                  <span className="cpx-lp-pool-detail-label">ENTRY FEE</span>
                  <span className="cpx-lp-pool-detail-val cpx-lp-pool-detail-val-prem">25 USDT</span>
                </div>
                <div className="cpx-lp-pool-detail-row">
                  <span className="cpx-lp-pool-detail-label">PLATFORM FEE</span>
                  <span className="cpx-lp-pool-detail-val cpx-lp-pool-detail-val-prem">15%</span>
                </div>
                <div className="cpx-lp-pool-detail-row">
                  <span className="cpx-lp-pool-detail-label">PRIZE POOL</span>
                  <span className="cpx-lp-pool-detail-val cpx-lp-pool-detail-val-prem">80% of Entries</span>
                </div>
                <div className="cpx-lp-pool-detail-row">
                  <span className="cpx-lp-pool-detail-label">SCHEDULE</span>
                  <span className="cpx-lp-pool-detail-val cpx-lp-pool-detail-val-prem">Every 3 Hours</span>
                </div>
              </div>

              <button className="cpx-lp-btn-pool-prem">ENTER PREMIUM ARENA →</button>
            </div>
          </div>
        </div>
      </section>

      {/* ─── PREDICTION TYPES ─── */}
      <div style={{ background: "rgba(6,18,48,0.5)" }}>
        <div className="cpx-lp-section">
          <div className="cpx-lp-section-tag">
            <div className="cpx-lp-section-tag-dot" />
            <span>PREDICTION MECHANICS</span>
          </div>
          <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)" }}>
            4 WAYS TO <span className="cpx-lp-gold-grad">PREDICT & WIN</span>
          </h2>
          <p className="cpx-lp-section-sub">Every prediction type rewards different skills. Master them all to maximize your edge.</p>

          <div className="cpx-lp-pred-types-grid">
            {PRED_TYPES.map((p, i) => (
              <div key={i} className="cpx-lp-pred-type-card" style={{ "--cpx-ptc-color": p.color }}>
                <div className="cpx-lp-pred-icon">{p.icon}</div>
                <div className="cpx-lp-pred-title">{p.title}</div>
                <div className="cpx-lp-pred-desc">{p.desc}</div>
                <div className="cpx-lp-pred-example">
                  {p.examples.slice(0, 6).map((ex, j) => (
                    <span key={j} className="cpx-lp-pred-ex-btn">{ex}</span>
                  ))}
                  {p.examples.length > 6 && <span className="cpx-lp-pred-ex-btn">...</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── PRIZE DISTRIBUTION ─── */}
      <div className="cpx-lp-section">
        <div className="cpx-lp-section-tag">
          <div className="cpx-lp-section-tag-dot" />
          <span>PRIZE DISTRIBUTION</span>
        </div>
        <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)" }}>
          TRANSPARENT <span className="cpx-lp-cyan-grad">FAIR REWARDS</span>
        </h2>
        <p className="cpx-lp-section-sub">Every USDT in the pool is accounted for. 80% to winners, automatically, every time.</p>

        <div className="cpx-lp-prize-section-inner">
          <div className="cpx-lp-prize-layout">
            {/* Donut */}
            <div>
              <div className="cpx-lp-prize-donut-wrap">
                <svg className="cpx-lp-prize-donut-svg" viewBox="0 0 200 200">
                  <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="28" />
                  <circle cx="100" cy="100" r="80" fill="none" stroke="#FFD700" strokeWidth="28"
                    strokeDasharray={`${2 * Math.PI * 80 * 0.80} ${2 * Math.PI * 80}`}
                    strokeLinecap="round"
                    transform="rotate(-90 100 100)"
                    style={{ filter: "drop-shadow(0 0 8px rgba(255,215,0,0.5))" }}
                  />
                  <circle cx="100" cy="100" r="80" fill="none" stroke="#00D4FF" strokeWidth="28"
                    strokeDasharray={`${2 * Math.PI * 80 * 0.15} ${2 * Math.PI * 80}`}
                    strokeLinecap="round"
                    transform={`rotate(${-90 + 0.80 * 360} 100 100)`}
                    style={{ filter: "drop-shadow(0 0 6px rgba(0,212,255,0.4))" }}
                  />
                  <circle cx="100" cy="100" r="80" fill="none" stroke="#00FFB2" strokeWidth="28"
                    strokeDasharray={`${2 * Math.PI * 80 * 0.05} ${2 * Math.PI * 80}`}
                    strokeLinecap="round"
                    transform={`rotate(${-90 + 0.95 * 360} 100 100)`}
                    style={{ filter: "drop-shadow(0 0 5px rgba(0,255,178,0.4))" }}
                  />
                </svg>
                <div className="cpx-lp-prize-donut-center">
                  <div className="cpx-lp-prize-donut-center-val">100%</div>
                  <div className="cpx-lp-prize-donut-center-lbl">POOL</div>
                </div>
              </div>
            </div>

            {/* Prize breakdown */}
            <div>
              <h3 style={{ fontFamily: "var(--lp-font-d)", fontSize: 22, fontWeight: 900, color: "var(--lp-text)", marginBottom: 8 }}>
                POOL ALLOCATION
              </h3>
              <p style={{ fontSize: 14, color: "var(--lp-text-muted)", lineHeight: 1.7, marginBottom: 24 }}>
                Every pool entry is distributed with full transparency. Winners receive instant automatic payouts — no manual processing, no delays.
              </p>
              <div className="cpx-lp-prize-items">
                <div className="cpx-lp-prize-item">
                  <div className="cpx-lp-prize-item-color" style={{ background: "#FFD700", boxShadow: "0 0 10px rgba(255,215,0,0.5)" }} />
                  <div className="cpx-lp-prize-item-info">
                    <div className="cpx-lp-prize-item-label">Prize Pool</div>
                    <div className="cpx-lp-prize-item-desc">Distributed to correct predictors</div>
                  </div>
                  <div className="cpx-lp-prize-item-pct" style={{ color: "#FFD700" }}>80%</div>
                </div>
                <div className="cpx-lp-prize-item">
                  <div className="cpx-lp-prize-item-color" style={{ background: "#00D4FF", boxShadow: "0 0 10px rgba(0,212,255,0.4)" }} />
                  <div className="cpx-lp-prize-item-info">
                    <div className="cpx-lp-prize-item-label">Platform Fee</div>
                    <div className="cpx-lp-prize-item-desc">Operations, dev & maintenance</div>
                  </div>
                  <div className="cpx-lp-prize-item-pct" style={{ color: "#00D4FF" }}>15%</div>
                </div>
                <div className="cpx-lp-prize-item">
                  <div className="cpx-lp-prize-item-color" style={{ background: "#00FFB2", boxShadow: "0 0 10px rgba(0,255,178,0.4)" }} />
                  <div className="cpx-lp-prize-item-info">
                    <div className="cpx-lp-prize-item-label">Referral Bonus</div>
                    <div className="cpx-lp-prize-item-desc">To referring active participants</div>
                  </div>
                  <div className="cpx-lp-prize-item-pct" style={{ color: "#00FFB2" }}>5%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="cpx-lp-gold-divider" />

      {/* ─── LEADERBOARD ─── */}
      <section id="leaderboard">
        <div className="cpx-lp-section">
          <div className="cpx-lp-section-tag">
            <div className="cpx-lp-section-tag-dot" />
            <span>LEADERBOARD & VIP</span>
          </div>
          <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)" }}>
            TOP <span className="cpx-lp-gold-grad">PREDICTORS</span>
          </h2>
          <p className="cpx-lp-section-sub">The best rise to the top. Climb the leaderboard and unlock exclusive VIP status and benefits.</p>

          <div className="cpx-lp-lb-section-inner">
            <div className="cpx-lp-lb-table">
              <div className="cpx-lp-lb-table-head">
                <span className="cpx-lp-lb-th">#</span>
                <span className="cpx-lp-lb-th">PLAYER</span>
                <span className="cpx-lp-lb-th">SCORE</span>
                <span className="cpx-lp-lb-th">EARNINGS</span>
              </div>
              {LEADERBOARD.map((p, i) => (
                <div key={i} className="cpx-lp-lb-row-item">
                  <div className={`cpx-lp-lb-rank-cell ${rankClass(p.rank)}`}>{rankEmoji(p.rank)}</div>
                  <div className="cpx-lp-lb-user">
                    <div className="cpx-lp-lb-avatar">{p.emoji}</div>
                    <div className="cpx-lp-lb-user-info">
                      <div className="cpx-lp-lb-name">{p.name}</div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 2 }}>
                        <span className="cpx-lp-lb-streak">{p.streak}</span>
                        <span className="cpx-lp-lb-vip">{p.vip}</span>
                      </div>
                    </div>
                  </div>
                  <div className="cpx-lp-lb-score">{p.score} pts</div>
                  <div className="cpx-lp-lb-earnings">{p.earnings}</div>
                </div>
              ))}
            </div>

            {/* VIP Tiers */}
            <div style={{ marginTop: 40 }}>
              <h3 style={{ fontFamily: "var(--lp-font-d)", fontSize: 16, fontWeight: 700, color: "var(--lp-text-muted)", letterSpacing: 3, marginBottom: 6, textTransform: "uppercase" }}>
                VIP TIER SYSTEM
              </h3>
              <p style={{ fontSize: 13, color: "var(--lp-text-muted)", marginBottom: 20 }}>
                Earn VIP status through consistent correct predictions. Higher tiers unlock exclusive badges, priority support, and special pool access.
              </p>
              <div className="cpx-lp-vip-grid">
                {VIP_TIERS.map((tier, i) => (
                  <div key={i} className="cpx-lp-vip-card" style={{ borderColor: `${tier.color}25` }}>
                    <div className="cpx-lp-vip-icon">{tier.icon}</div>
                    <div className="cpx-lp-vip-tier-name" style={{ color: tier.color }}>{tier.name}</div>
                    <div className="cpx-lp-vip-tier-req">{tier.req}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="cpx-lp-gold-divider" />

      {/* ─── REFERRAL ─── */}
      <section id="referral">
        <div className="cpx-lp-section">
          <div className="cpx-lp-section-tag">
            <div className="cpx-lp-section-tag-dot" />
            <span>REFERRAL SYSTEM</span>
          </div>
          <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)" }}>
            EARN WHILE <span className="cpx-lp-gold-grad">THEY PLAY</span>
          </h2>

          <div className="cpx-lp-ref-section-inner">
            <div className="cpx-lp-ref-layout">
              <div>
                <div className="cpx-lp-ref-pct">5%</div>
                <div className="cpx-lp-ref-pct-label">PER DEPOSIT · EVERY SLOT</div>
                <p className="cpx-lp-ref-desc">
                  Invite your network and earn 5% on every deposit your referred users make — but only when you&apos;re also actively participating in the same slot. Active referrers earn more.
                </p>
                <button className="cpx-lp-btn-primary" onClick={() => window.location.href = "/register"}>
                  GET YOUR REFERRAL LINK
                </button>
              </div>

              <div className="cpx-lp-ref-steps">
                {[
                  { num: "01", title: "Share Your Code", desc: "Get your unique referral link from your profile dashboard." },
                  { num: "02", title: "Friend Joins & Deposits", desc: "Your referred user joins a pool and makes their deposit." },
                  { num: "03", title: "You Participate Too", desc: "You must be in the same slot to earn the referral bonus." },
                  { num: "04", title: "Earn 5% Instantly", desc: "5% of their deposit is automatically credited to your balance." },
                ].map((s, i) => (
                  <div key={i} className="cpx-lp-ref-step">
                    <div className="cpx-lp-ref-step-num">{s.num}</div>
                    <div>
                      <div className="cpx-lp-ref-step-title">{s.title}</div>
                      <div className="cpx-lp-ref-step-desc">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ─── */}
      <div style={{ background: "rgba(6,18,48,0.4)" }}>
        <div className="cpx-lp-section">
          <div className="cpx-lp-section-header-center">
            <div className="cpx-lp-section-tag" style={{ margin: "0 auto 18px" }}>
              <div className="cpx-lp-section-tag-dot" />
              <span>PLAYER TESTIMONIALS</span>
            </div>
            <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)", textAlign: "center" }}>
              WHAT <span className="cpx-lp-gold-grad">CHAMPIONS</span> SAY
            </h2>
            <p className="cpx-lp-section-sub" style={{ textAlign: "center", margin: "0 auto" }}>
              Real players. Real winnings. Real strategy.
            </p>
          </div>

          <div className="cpx-lp-testi-grid">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="cpx-lp-testi-card">
                <div className="cpx-lp-testi-stars">
                  {Array.from({ length: t.stars }).map((_, j) => (
                    <span key={j} className="cpx-lp-testi-star">★</span>
                  ))}
                </div>
                <div className="cpx-lp-testi-quote">{t.quote}</div>
                <div className="cpx-lp-testi-author">
                  <div className="cpx-lp-testi-avatar">{t.emoji}</div>
                  <div>
                    <div className="cpx-lp-testi-name">{t.name}</div>
                    <div className="cpx-lp-testi-role">{t.role}</div>
                  </div>
                  <div className="cpx-lp-testi-badge">{t.vip}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="cpx-lp-gold-divider" />

      {/* ─── WALLET / DEPOSITS ─── */}
      <div className="cpx-lp-section">
        <div className="cpx-lp-section-tag">
          <div className="cpx-lp-section-tag-dot" />
          <span>WALLET & DEPOSITS</span>
        </div>
        <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)" }}>
          FAST <span className="cpx-lp-cyan-grad">SECURE TRANSACTIONS</span>
        </h2>
        <p className="cpx-lp-section-sub">Deposit in USDT, withdraw in USDT. Simple, fast, and secure on the most reliable blockchain networks.</p>

        <div className="cpx-lp-wallet-grid">
          <div className="cpx-lp-wallet-card">
            <div className="cpx-lp-wallet-icon">💰</div>
            <div className="cpx-lp-wallet-name">USDT TRC20</div>
            <div className="cpx-lp-wallet-desc">Deposit using Tron network. Low fees, fast transactions for quick pool entry.</div>
            <div className="cpx-lp-wallet-supported">DEPOSIT ✓</div>
          </div>
          <div className="cpx-lp-wallet-card">
            <div className="cpx-lp-wallet-icon">🔷</div>
            <div className="cpx-lp-wallet-name">USDT BEP20</div>
            <div className="cpx-lp-wallet-desc">Deposit and withdraw using Binance Smart Chain. All withdrawals processed here.</div>
            <div className="cpx-lp-wallet-supported">DEPOSIT + WITHDRAW ✓</div>
          </div>
          <div className="cpx-lp-wallet-card">
            <div className="cpx-lp-wallet-icon">⚡</div>
            <div className="cpx-lp-wallet-name">INSTANT PAYOUTS</div>
            <div className="cpx-lp-wallet-desc">Prize distribution is fully automated. Winners receive funds immediately after result confirmation.</div>
            <div className="cpx-lp-wallet-supported">AUTO-DISTRIBUTION ✓</div>
          </div>
        </div>
      </div>

      {/* ─── SECURITY ─── */}
      <div style={{ background: "rgba(6,18,48,0.5)" }}>
        <div className="cpx-lp-section">
          <div className="cpx-lp-section-header-center">
            <div className="cpx-lp-section-tag" style={{ margin: "0 auto 18px" }}>
              <div className="cpx-lp-section-tag-dot" />
              <span>SECURITY & FAIR PLAY</span>
            </div>
            <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)", textAlign: "center" }}>
              BUILT ON <span className="cpx-lp-gold-grad">TRUST & INTEGRITY</span>
            </h2>
            <p className="cpx-lp-section-sub" style={{ textAlign: "center", margin: "0 auto" }}>
              Every layer of CoinPool X is designed to protect players and ensure fair competition.
            </p>
          </div>

          <div className="cpx-lp-security-grid">
            {SECURITY_ITEMS.map((s, i) => (
              <div key={i} className="cpx-lp-security-card">
                <div className="cpx-lp-security-icon">{s.icon}</div>
                <div className="cpx-lp-security-title">{s.title}</div>
                <div className="cpx-lp-security-desc">{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="cpx-lp-gold-divider" />

      {/* ─── FAQ ─── */}
      <section id="faq">
        <div className="cpx-lp-section">
          <div className="cpx-lp-section-header-center">
            <div className="cpx-lp-section-tag" style={{ margin: "0 auto 18px" }}>
              <div className="cpx-lp-section-tag-dot" />
              <span>FAQ</span>
            </div>
            <h2 className="cpx-lp-section-title" style={{ fontSize: "clamp(24px, 3vw, 40px)", textAlign: "center" }}>
              FREQUENTLY ASKED <span className="cpx-lp-gold-grad">QUESTIONS</span>
            </h2>
            <p className="cpx-lp-section-sub" style={{ textAlign: "center", margin: "0 auto" }}>
              Everything you need to know about CoinPool X.
            </p>
          </div>

          <div className="cpx-lp-faq-list">
            {FAQS.map((faq, i) => (
              <div key={i} className={`cpx-lp-faq-item${openFaq === i ? " cpx-lp-faq-open" : ""}`}>
                <button className="cpx-lp-faq-question" onClick={() => toggleFaq(i)}>
                  <span className="cpx-lp-faq-q-text">{faq.q}</span>
                  <div className="cpx-lp-faq-icon">+</div>
                </button>
                <div className="cpx-lp-faq-answer">
                  <p>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <div className="cpx-lp-cta">
        <div className="cpx-lp-cta-inner">
          <div className="cpx-lp-cta-glow" />
          <h2 className="cpx-lp-cta-h2">
            READY TO{" "}
            <span style={{ background: "linear-gradient(135deg, #FFD700, #FF8C00)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>
              DOMINATE
            </span>{" "}
            THE POOL?
          </h2>
          <p className="cpx-lp-cta-p">Join 84,000+ players already competing. Make your first prediction in under 2 minutes.</p>
          <div className="cpx-lp-cta-btns">
            <button className="cpx-lp-btn-primary" onClick={() => window.location.href = "/register"}>⚡ START WINNING NOW</button>
            <button className="cpx-lp-btn-secondary" onClick={() => window.location.href = "/register"}>💎 ENTER PREMIUM ARENA</button>
          </div>
          <div className="cpx-lp-cta-trust">
            <div className="cpx-lp-cta-trust-item"><span>🛡️</span><span>Secured Platform</span></div>
            <div className="cpx-lp-cta-trust-item"><span>⚡</span><span>Instant Payouts</span></div>
            <div className="cpx-lp-cta-trust-item"><span>🔐</span><span>KYC Protected</span></div>
            <div className="cpx-lp-cta-trust-item"><span>💎</span><span>Transparent Fees</span></div>
          </div>
        </div>
      </div>

      {/* ─── FOOTER ─── */}
      <footer className="cpx-lp-footer">
        <div className="cpx-lp-footer-inner">
          <div className="cpx-lp-footer-top">
            <div>
              <Link href="/" className="cpx-lp-logo" style={{ marginBottom: 4 }}>
                <div className="cpx-lp-logo-icon">C</div>
                <div className="cpx-lp-logo-text">
                  <span className="cpx-lp-logo-main">COINPOOL X</span>
                  <span className="cpx-lp-logo-sub">PREDICTION ARENA</span>
                </div>
              </Link>
              <p className="cpx-lp-footer-brand-desc">
                Where strategy meets opportunity. The premier skill-based crypto prediction platform. Compete, predict, and win.
              </p>
              <div className="cpx-lp-footer-socials">
                <a href="#" className="cpx-lp-footer-social">𝕏</a>
                <a href="#" className="cpx-lp-footer-social">📱</a>
                <a href="#" className="cpx-lp-footer-social">💬</a>
                <a href="#" className="cpx-lp-footer-social">📢</a>
              </div>
            </div>

            <div>
              <div className="cpx-lp-footer-col-title">PLATFORM</div>
              <div className="cpx-lp-footer-links">
                <a href="#how">How It Works</a>
                <a href="#pools">Standard Pool</a>
                <a href="#pools">Premium Arena</a>
                <a href="#leaderboard">Leaderboard</a>
                <a href="#referral">Referral Program</a>
              </div>
            </div>

            <div>
              <div className="cpx-lp-footer-col-title">SUPPORT</div>
              <div className="cpx-lp-footer-links">
                <a href="#faq">FAQ</a>
                <a href="#">Contact Us</a>
                <a href="#">Telegram Support</a>
                <a href="#">Responsible Play</a>
                <a href="#">Report an Issue</a>
              </div>
            </div>

            <div>
              <div className="cpx-lp-footer-col-title">LEGAL</div>
              <div className="cpx-lp-footer-links">
                <a href="#">Terms of Service</a>
                <a href="#">Privacy Policy</a>
                <a href="#">Fair Play Policy</a>
                <a href="#">Restricted Regions</a>
                <a href="#">KYC Policy</a>
              </div>
            </div>
          </div>

          <div className="cpx-lp-footer-bottom">
            <p className="cpx-lp-footer-copy">
              © {new Date().getFullYear()} CoinPool X. All rights reserved. Skill-based prediction platform. Play responsibly.
            </p>
            <div className="cpx-lp-footer-legal">
              <a href="#">Terms</a>
              <a href="#">Privacy</a>
              <a href="#">Cookies</a>
              <a href="#">Fair Play</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}