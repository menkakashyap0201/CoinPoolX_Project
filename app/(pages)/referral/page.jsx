"use client";

import { useState } from "react";
import "./referral.css";

const REFERRED_USERS = [
  { name: "Rohan S.", joined: "2 days ago",  earned: "+$18", status: "active",   emoji: "🦁" },
  { name: "Priya K.", joined: "4 days ago",  earned: "+$12", status: "active",   emoji: "🐯" },
  { name: "Arjun V.", joined: "1 week ago",  earned: "+$9",  status: "inactive", emoji: "🦊" },
  { name: "Sneha M.", joined: "1 week ago",  earned: "+$24", status: "active",   emoji: "🐺" },
  { name: "Dev R.",   joined: "2 weeks ago", earned: "+$6",  status: "inactive", emoji: "🦅" },
];

const HOW_IT_WORKS = [
  { step: "01", title: "SHARE CODE",   desc: "Share your unique referral code with friends via any platform.",   icon: "📤", color: "#FFD700" },
  { step: "02", title: "THEY JOIN",    desc: "Your friend signs up using your referral code and makes a deposit.", icon: "👥", color: "#00D4FF" },
  { step: "03", title: "PLAY TOGETHER",desc: "You both must participate in the same prediction slot.",            icon: "🎮", color: "#00FFB2" },
  { step: "04", title: "EARN 5%",      desc: "You receive 5% of their deposit automatically, every slot!",        icon: "💰", color: "#FF8C00" },
];

export default function ReferralPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  return (
    <div className="ref-root">

      {/* ── HERO REFERRAL CARD ── */}
      <div className="ref-hero">
        <div className="ref-hero-bg-orb" />
        <div className="ref-hero-bg-orb2" />

        <div className="ref-hero-top">
          <div className="ref-hero-badge">
            <span className="ref-hero-badge-icon">🎁</span>
            <span className="ref-hero-badge-text">REFERRAL PROGRAM</span>
          </div>
          <div className="ref-pct-wrap">
            <span className="ref-pct-num">5</span>
            <div className="ref-pct-right">
              <span className="ref-pct-sym">%</span>
              <span className="ref-pct-per">PER SLOT</span>
            </div>
          </div>
          <p className="ref-hero-desc">
            Earn <strong className="gold">5%</strong> on every deposit of your referred players —
            per slot, only when you also play that slot!
          </p>
        </div>

        {/* CODE ROW */}
        <div className="ref-code-section">
          <p className="ref-code-label">YOUR REFERRAL CODE</p>
          <div className="ref-code-row">
            <div className="ref-code-box">
              <span className="ref-code-prefix">CPOOLX-</span>
              <span className="ref-code-val">9K2M</span>
            </div>
            <button className={`ref-copy-btn ${copied ? "ref-copy-done" : ""}`} onClick={handleCopy}>
              {copied ? "✓ COPIED!" : "📋 COPY"}
            </button>
          </div>
          <div className="ref-share-row">
            <button className="ref-share-btn">📲 WhatsApp</button>
            <button className="ref-share-btn">📱 Telegram</button>
            <button className="ref-share-btn">🔗 Link</button>
          </div>
        </div>
      </div>

      {/* ── EARNINGS STATS ── */}
      <div className="ref-stats-grid">
        <div className="ref-stat-card" style={{ "--rsc": "#FFD700" }}>
          <div className="rsc-glow" />
          <span className="rsc-icon">👥</span>
          <span className="rsc-val">14</span>
          <span className="rsc-lbl">REFERRED</span>
        </div>
        <div className="ref-stat-card" style={{ "--rsc": "#00FFB2" }}>
          <div className="rsc-glow" />
          <span className="rsc-icon">💸</span>
          <span className="rsc-val">$84</span>
          <span className="rsc-lbl">TOTAL EARNED</span>
        </div>
        <div className="ref-stat-card" style={{ "--rsc": "#00D4FF" }}>
          <div className="rsc-glow" />
          <span className="rsc-icon">📅</span>
          <span className="rsc-val">$12</span>
          <span className="rsc-lbl">THIS WEEK</span>
        </div>
      </div>

      {/* ── HOW IT WORKS ── */}
      <div className="ref-section-head">
        <div className="ref-section-line" />
        <span className="ref-section-text">HOW IT WORKS</span>
        <div className="ref-section-line" />
      </div>

      <div className="ref-steps">
        {HOW_IT_WORKS.map((s, i) => (
          <div key={i} className="ref-step-card" style={{ "--sc": s.color }}>
            <div className="ref-step-glow" />
            <div className="ref-step-left">
              <span className="ref-step-icon">{s.icon}</span>
              <span className="ref-step-num" style={{ color: s.color }}>{s.step}</span>
            </div>
            <div className="ref-step-info">
              <span className="ref-step-title" style={{ color: s.color }}>{s.title}</span>
              <span className="ref-step-desc">{s.desc}</span>
            </div>
            {i < HOW_IT_WORKS.length - 1 && (
              <div className="ref-step-arrow" style={{ color: s.color }}>↓</div>
            )}
          </div>
        ))}
      </div>

      {/* ── REFERRED USERS LIST ── */}
      <div className="ref-section-head" style={{ marginTop: 18 }}>
        <div className="ref-section-line" />
        <span className="ref-section-text">YOUR REFERRALS</span>
        <div className="ref-section-line" />
      </div>

      <div className="ref-users-list">
        {REFERRED_USERS.map((u, i) => (
          <div key={i} className="ref-user-row">
            <div className="ref-user-avatar">{u.emoji}</div>
            <div className="ref-user-info">
              <span className="ref-user-name">{u.name}</span>
              <span className="ref-user-joined">Joined {u.joined}</span>
            </div>
            <div className="ref-user-right">
              <span className="ref-user-earned">{u.earned}</span>
              <span className={`ref-user-status ref-status-${u.status}`}>
                {u.status === "active" ? "● ACTIVE" : "○ INACTIVE"}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ── EARNINGS BREAKDOWN ── */}
      <div className="ref-section-head" style={{ marginTop: 18 }}>
        <div className="ref-section-line" />
        <span className="ref-section-text">EARNINGS BREAKDOWN</span>
        <div className="ref-section-line" />
      </div>

      <div className="ref-breakdown-card">
        <div className="ref-breakdown-card-glow" />
        <div className="ref-breakdown-row">
          <span className="ref-bk-label">Active Referrals (3)</span>
          <span className="ref-bk-val gold">3 users</span>
        </div>
        <div className="ref-breakdown-divider" />
        <div className="ref-breakdown-row">
          <span className="ref-bk-label">Avg. per Referral</span>
          <span className="ref-bk-val cyan">$6.00</span>
        </div>
        <div className="ref-breakdown-divider" />
        <div className="ref-breakdown-row">
          <span className="ref-bk-label">Potential (14 active)</span>
          <span className="ref-bk-val green">$84+/slot</span>
        </div>
        <div className="ref-breakdown-divider" />
        <div className="ref-breakdown-row">
          <span className="ref-bk-label">Next Payout</span>
          <span className="ref-bk-val" style={{ color: "#FF8C00" }}>After next slot</span>
        </div>
      </div>

      {/* ── FAIR PLAY NOTICE ── */}
      <div className="ref-fair-play">
        <span className="ref-fp-icon">🚫</span>
        <div>
          <strong style={{ color: "#FF4D6D" }}>Prohibited:</strong> Self-referrals, fake accounts,
          and bot usage. Violations result in permanent bans and wallet freezes.
        </div>
      </div>

      <div style={{ height: 8 }} />
    </div>
  );
}