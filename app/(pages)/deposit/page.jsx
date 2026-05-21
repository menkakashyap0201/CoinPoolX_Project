'use client';

import { useState } from 'react';
import './deposit.css';

// ── Coin data ──────────────────────────────────────────────
const COINS = [
  { id: 'usdt', ticker: 'USDT', name: 'Tether', icon: '₮', balance: '5,250.50', iconClass: 'usdt', color: '#26a15e' },
];

// ── Single BEP-20 address for all coins ───────────────────
const BEP20_ADDRESS = '0xE8798E4eaDC2EedBfBC3A1F8DEAd1C3f8e5FbBa2';
const NETWORK = { name: 'BEP-20', chain: 'BNB Smart Chain', fee: 'Fee: Low', time: '~1 min' };

const QUICK_AMOUNTS = ['50', '100', '500', '1000'];

const HISTORY = [
  { type: 'USDT Deposit', date: 'Today, 14:32',  amount: '+500 USDT',  status: 'confirmed',  icon: '✓', iconClass: 'confirmed'  },
  { type: 'BTC Deposit',  date: 'Yesterday',     amount: '+0.012 BTC', status: 'confirmed',  icon: '✓', iconClass: 'confirmed'  },
  { type: 'USDT Deposit', date: 'May 18, 09:15', amount: '+250 USDT',  status: 'pending',    icon: '◎', iconClass: 'pending'    },
  { type: 'ETH Deposit',  date: 'May 16, 22:04', amount: '+0.5 ETH',   status: 'processing', icon: '⟳', iconClass: 'processing' },
];

// ── Decorative QR pattern ─────────────────────────────────
const QR_PATTERN = [
  1,1,1,1,1,1,1,0,1,1,
  1,0,0,0,0,0,1,0,0,1,
  1,0,1,1,1,0,1,0,1,0,
  1,0,1,1,1,0,1,0,0,1,
  1,0,1,1,1,0,1,0,1,1,
  1,0,0,0,0,0,1,0,0,0,
  1,1,1,1,1,1,1,0,1,0,
  0,0,0,0,0,0,0,0,0,1,
  1,0,1,0,1,1,1,0,1,0,
  1,1,0,1,0,0,0,0,0,1,
];

export default function DepositPage() {
  const [amount, setAmount]   = useState('');
  const [quickAmt, setQuickAmt] = useState('');
  const [copied, setCopied]   = useState(false);
  const [toast, setToast]     = useState({ show: false, msg: '' });

  const coin = COINS[0]; // always USDT
  const usdVal = amount ? parseFloat(amount).toLocaleString('en-US', { maximumFractionDigits: 2 }) : null;

  function showToast(msg) {
    setToast({ show: true, msg });
    setTimeout(() => setToast({ show: false, msg: '' }), 2200);
  }

  function handleCopy() {
    if (!navigator?.clipboard) {
      showToast('📋 Address copied!');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      return;
    }
    navigator.clipboard.writeText(BEP20_ADDRESS).then(() => {
      setCopied(true);
      showToast('📋 Address copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function handleQuickAmt(val) {
    setQuickAmt(val);
    setAmount(val);
  }

  function handleDeposit() {
    if (!amount || parseFloat(amount) <= 0) {
      showToast('⚠️ Enter a valid amount first');
      return;
    }
    showToast(`✅ Deposit of ${amount} ${coin.ticker} initiated!`);
  }

  return (
    <div className="deposit-page">

      {/* ── Toast ── */}
      <div className={`toast${toast.show ? ' show' : ''}`}>{toast.msg}</div>

      {/* ── Header ── */}
      <header className="deposit-header">
        <button className="header-back-btn" aria-label="Go back">‹</button>
        <h1 className="header-title">Deposit</h1>
        <button className="header-info-btn" aria-label="Help">?</button>
      </header>

      {/* ── Main Content ── */}
      <main className="deposit-content">

        {/* Balance Card */}
        <div className="balance-card">
          <div className="balance-label">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M6 4v3M6 8.5v.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            Total Balance
          </div>
          <div className="balance-row">
            <div>
              <div className="balance-amount"><span>$</span>9,850.50</div>
              <div className="balance-btc">≈ 0.09342 BTC</div>
            </div>
            <div className="balance-coin-icon">₿</div>
          </div>
        </div>

        {/* USDT Only — no coin selector needed */}
        <div className="usdt-only-card">
          <div className={`coin-icon-wrap usdt`}>₮</div>
          <div className="usdt-only-info">
            <div className="usdt-only-ticker">USDT <span>Tether</span></div>
            <div className="usdt-only-balance">Balance: 5,250.50 USDT</div>
          </div>
          <div className="usdt-only-badge">SELECTED ✓</div>
        </div>

        {/* Network Badge — fixed BEP-20 */}
        <div className="network-badge-row">
          <div className="section-title" style={{ marginBottom: 0 }}>Network</div>
          <div className="network-fixed-badge">
            <span className="network-badge-dot" />
            <span className="network-badge-name">BEP-20</span>
            <span className="network-badge-chain">BNB Smart Chain</span>
            <span className="network-badge-fee">⚡ ~1 min · Low Fee</span>
          </div>
        </div>

        {/* Amount Input */}
        <div className="amount-section">
          <div className="section-title">Enter Amount</div>
          <div className="amount-input-wrap">
            <div className="amount-input-header">
              <span className="amount-input-label">Amount to Deposit</span>
              <span
                className="amount-available"
                onClick={() => handleQuickAmt(coin.balance.replace(',', ''))}
              >
                MAX: {coin.balance}
              </span>
            </div>
            <div className="amount-input-row">
              <div
                className="amount-currency-tag"
                style={{ '--coin-color': coin.color }}
              >
                <div
                  className="currency-icon"
                  style={{ background: `linear-gradient(135deg, ${coin.color}88, ${coin.color}44)` }}
                >
                  {coin.icon}
                </div>
                {coin.ticker}
              </div>
              <input
                type="number"
                inputMode="decimal"
                className="amount-input-field"
                placeholder="0.00"
                value={amount}
                onChange={e => { setAmount(e.target.value); setQuickAmt(''); }}
                min="0"
              />
            </div>
            {usdVal && (
              <div className="amount-usd-equiv">
                ≈<strong>$ {usdVal} USD</strong>
              </div>
            )}
          </div>

          <div className="quick-amounts">
            {QUICK_AMOUNTS.map(q => (
              <div
                key={q}
                className={`quick-chip${quickAmt === q ? ' active' : ''}`}
                onClick={() => handleQuickAmt(q)}
              >
                {q}
              </div>
            ))}
          </div>
        </div>

        {/* Deposit Address */}
        <div className="address-section">
          <div className="section-title">Deposit Address</div>
          <div className="address-card">
            <div className="address-qr-area">
              <div className="qr-frame">
                <div className="qr-inner">
                  {QR_PATTERN.map((cell, i) => (
                    <div key={i} className={`qr-cell${cell === 0 ? ' white' : ''}`} />
                  ))}
                </div>
                <div className="qr-corner-tl" />
                <div className="qr-corner-tr" />
                <div className="qr-corner-bl" />
                <div className="qr-logo-overlay">{coin.icon}</div>
              </div>
              <div className="qr-label">
                Scan to deposit {coin.ticker} · BEP-20 (BNB Smart Chain)
              </div>
            </div>

            <div className="address-input-area">
              <div className="address-label">{coin.ticker} · BEP-20 Address</div>
              <div className="address-field">
                <span className="address-text" title={BEP20_ADDRESS}>
                  {BEP20_ADDRESS}
                </span>
                <button
                  className={`copy-btn${copied ? ' copied' : ''}`}
                  onClick={handleCopy}
                >
                  {copied ? '✓ Copied' : '⎘ Copy'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Deposit Flow Steps */}
        <div className="processing-steps">
          <div className="section-title" style={{ marginBottom: 4 }}>Deposit Flow</div>
          {[
            { label: 'Send funds to the BEP-20 address above', status: 'active'  },
            { label: 'BNB Chain confirmation (1–3 blocks)',     status: 'pending' },
            { label: 'Credited to your CoinPool X wallet',      status: 'pending' },
          ].map((s, i) => (
            <div key={i}>
              {i > 0 && <div className="step-line" />}
              <div className="step-item">
                <div className={`step-dot ${s.status}`}>{s.status === 'done' ? '✓' : i + 1}</div>
                <div className={`step-text ${s.status}`}>{s.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Warning Notice */}
        <div className="notice-card">
          <span className="notice-icon">⚠️</span>
          <div className="notice-text">
            Only send <strong>{coin.ticker}</strong> via <strong>BEP-20 (BNB Smart Chain)</strong> to this address.
            Sending via any other network will result in <strong>permanent loss of funds</strong>.
          </div>
        </div>

        {/* Recent Deposits */}
        <div className="history-section">
          <div className="section-title">Recent Deposits</div>
          <div className="history-list">
            {HISTORY.map((h, i) => (
              <div className="history-item" key={i}>
                <div className={`history-icon ${h.iconClass}`}>{h.icon}</div>
                <div className="history-info">
                  <div className="history-type">{h.type}</div>
                  <div className="history-date">{h.date}</div>
                </div>
                <div className="history-right">
                  <div className="history-amount">{h.amount}</div>
                  <span className={`history-status ${h.status}`}>{h.status.toUpperCase()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </main>

      {/* ── Bottom CTA ── */}
      <div className="bottom-action-bar">
        <button className="deposit-btn" onClick={handleDeposit}>
          <span className="btn-icon">⬇</span>
          Confirm Deposit
          {amount && parseFloat(amount) > 0
            ? ` · ${parseFloat(amount).toLocaleString()} ${coin.ticker}`
            : ''}
        </button>
      </div>

    </div>
  );
}