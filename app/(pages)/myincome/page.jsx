"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import {
  TrendingUp, Users, Trophy,
  RefreshCw, Zap, Loader2,
  Clock, CircleDollarSign, CheckCircle, AlertCircle, Info, X,
} from "lucide-react";

/* ─────────────────────────────────────────────
   CONSTANTS
───────────────────────────────────────────── */
const BASE = process.env.NEXT_PUBLIC_API_URL || "https://anant.cryptodiary.us/api";

const TYPE_MAP = {
  1: { label: "DIRECT INCOME",  typeKey: "direct",  icon: Users },
  2: { label: "LEVEL INCOME",   typeKey: "level",   icon: TrendingUp },
  3: { label: "WINNING INCOME", typeKey: "winning", icon: Trophy },
};

const STATUS_MAP = {
  0: { label: "ACTIVE",   statusKey: "active" },
  1: { label: "CLOSED",   statusKey: "closed" },
  2: { label: "FINISHED", statusKey: "finished" },
};

/* ─────────────────────────────────────────────
   TOAST SYSTEM
───────────────────────────────────────────── */
let _toastId = 0;
let _setToasts = null;

function toast(message, type = "info", duration = 3500) {
  if (!_setToasts) return;
  const id = ++_toastId;
  _setToasts(prev => [...prev, { id, message, type }]);
  setTimeout(() => {
    _setToasts(prev => prev.filter(t => t.id !== id));
  }, duration);
}
toast.success = (msg, dur) => toast(msg, "success", dur);
toast.error   = (msg, dur) => toast(msg, "error",   dur);
toast.info    = (msg, dur) => toast(msg, "info",    dur);
toast.warning = (msg, dur) => toast(msg, "warning", dur);

function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  _setToasts = setToasts;
  const remove = (id) => setToasts(prev => prev.filter(t => t.id !== id));
  const iconMap = {
    success: <CheckCircle size={14} strokeWidth={2} />,
    error:   <AlertCircle size={14} strokeWidth={2} />,
    info:    <Info        size={14} strokeWidth={2} />,
    warning: <AlertCircle size={14} strokeWidth={2} />,
  };
  return (
    <div style={{
      position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)",
      zIndex: 9999, display: "flex", flexDirection: "column", gap: 8,
      width: "min(360px, 90vw)", pointerEvents: "none",
    }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          pointerEvents: "all",
          background: t.type === "error"   ? "rgba(30,8,8,0.97)"  :
                      t.type === "success" ? "rgba(4,22,16,0.97)" :
                      t.type === "warning" ? "rgba(28,18,4,0.97)" :
                                             "rgba(4,9,30,0.97)",
          border: `1px solid ${
            t.type === "error"   ? "rgba(255,77,109,0.35)"  :
            t.type === "success" ? "rgba(0,255,178,0.35)"   :
            t.type === "warning" ? "rgba(255,200,0,0.35)"   :
                                   "rgba(0,212,255,0.35)"
          }`,
          borderRadius: 14, padding: "10px 14px",
          display: "flex", alignItems: "center", gap: 10,
          animation: "toastIn 0.25s ease",
          backdropFilter: "blur(12px)",
          boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
        }}>
          <span style={{
            color: t.type === "error"   ? "#FF4D6D" :
                   t.type === "success" ? "#00FFB2" :
                   t.type === "warning" ? "#FFD700" : "#00D4FF",
            flexShrink: 0,
          }}>{iconMap[t.type]}</span>
          <span style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: 13, fontWeight: 600,
            color: "rgba(220,235,255,0.9)", flex: 1, lineHeight: 1.4,
          }}>{t.message}</span>
          <button onClick={() => remove(t.id)} style={{
            background: "none", border: "none", cursor: "pointer",
            color: "rgba(160,200,255,0.4)", padding: 2, flexShrink: 0,
            display: "flex", alignItems: "center",
          }}><X size={12} /></button>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   CSS
───────────────────────────────────────────── */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');

@keyframes toastIn   { from { opacity:0; transform:translateY(-8px) scale(.97); } to { opacity:1; transform:none; } }
@keyframes bgMove    { to { transform:translateY(48px); } }
@keyframes drift1    { 0%,100%{ transform:translate(0,0); } 50%{ transform:translate(30px,-30px); } }
@keyframes drift2    { 0%,100%{ transform:translate(0,0); } 50%{ transform:translate(-20px,20px); } }
@keyframes shimmer   { 0%,100%{ opacity:.5; } 50%{ opacity:1; } }
@keyframes spin      { to { transform:rotate(360deg); } }
@keyframes skShimmer { 0%{ background-position:200% 0; } 100%{ background-position:-200% 0; } }
@keyframes fadeInUp  { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }
@keyframes pulse     { 0%,100%{ opacity:.6; } 50%{ opacity:1; } }

:root {
  --blue-deep:#04091E; --blue-card:#061230; --blue-mid:#1A3A7A;
  --blue-img:#4A90D9; --cyan:#00D4FF; --gold:#FFD700; --gold3:#FF8C00;
  --green:#00FFB2; --red:#FF4D6D;
  --text:#E8F4FF; --text-muted:rgba(160,200,255,.5); --text-soft:rgba(200,225,255,.75);
  --border:rgba(74,144,217,.15); --border-gold:rgba(255,215,0,.25);
  --font-d:'Orbitron',monospace; --font-b:'Rajdhani',sans-serif; --font-m:'Share Tech Mono',monospace;
}

*,*::before,*::after{margin:0;padding:0;box-sizing:border-box;}
html{scroll-behavior:smooth;}
body{background:var(--blue-deep);color:var(--text);font-family:var(--font-b);-webkit-font-smoothing:antialiased;overflow-x:hidden;}
::-webkit-scrollbar{width:4px;}
::-webkit-scrollbar-track{background:transparent;}
::-webkit-scrollbar-thumb{background:linear-gradient(var(--gold),var(--blue-img));border-radius:2px;}

.bg-grid{position:fixed;inset:0;pointer-events:none;z-index:0;
  background-image:linear-gradient(rgba(74,144,217,.04)1px,transparent 1px),linear-gradient(90deg,rgba(74,144,217,.04)1px,transparent 1px);
  background-size:48px 48px;animation:bgMove 25s linear infinite;}
.bg-orb-1{position:fixed;top:-200px;left:-150px;width:600px;height:600px;pointer-events:none;z-index:0;
  background:radial-gradient(circle,rgba(74,144,217,.13)0%,transparent 65%);animation:drift1 12s ease-in-out infinite;}
.bg-orb-2{position:fixed;bottom:-150px;right:-100px;width:500px;height:500px;pointer-events:none;z-index:0;
  background:radial-gradient(circle,rgba(255,215,0,.07)0%,transparent 65%);animation:drift2 15s ease-in-out infinite;}

.outer{position:relative;z-index:1;min-height:100vh;display:flex;align-items:center;justify-content:center;}
.phone{position:relative;width:420px;max-height:100dvh;
  background:linear-gradient(175deg,#050F2A 0%,#030819 100%);
  border-radius:44px;border:1px solid rgba(74,144,217,.18);overflow:hidden;
  display:flex;flex-direction:column;
  box-shadow:0 0 0 1px rgba(255,215,0,.05),0 0 80px rgba(74,144,217,.1),0 40px 120px rgba(0,0,0,.85),inset 0 1px 0 rgba(255,255,255,.04);}
@media(max-width:440px){.phone{width:100vw;border-radius:0;max-height:100dvh;}.outer{align-items:flex-start;}}

.topbar{display:flex;align-items:center;gap:12px;padding:18px 20px 14px;
  background:linear-gradient(180deg,rgba(74,144,217,.06)0%,transparent 100%);
  border-bottom:1px solid var(--border);flex-shrink:0;}
.topbar-title{display:flex;flex-direction:column;}
.topbar-main{font-family:var(--font-d);font-size:13px;font-weight:700;color:var(--gold);letter-spacing:2px;text-shadow:0 0 12px rgba(255,215,0,.4);}
.topbar-sub{font-family:var(--font-d);font-size:8px;color:var(--text-muted);letter-spacing:1px;margin-top:2px;}
.refresh-btn{margin-left:auto;width:36px;height:36px;background:rgba(0,212,255,.08);border:1px solid rgba(0,212,255,.2);
  border-radius:12px;display:flex;align-items:center;justify-content:center;
  cursor:pointer;color:var(--cyan);transition:all .2s;flex-shrink:0;}
.refresh-btn:hover{background:rgba(0,212,255,.18);}
.refresh-btn.spinning svg{animation:spin .8s linear infinite;}

.main{flex:1;overflow-y:auto;padding:16px 14px 20px;scroll-behavior:smooth;}
.main::-webkit-scrollbar{width:3px;}
.main::-webkit-scrollbar-thumb{background:rgba(255,215,0,.3);border-radius:2px;}

.section-label{display:flex;align-items:center;gap:10px;margin-bottom:10px;}
.section-line{flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--border),transparent);}
.section-text{font-family:var(--font-d);font-size:9px;font-weight:700;color:var(--gold);letter-spacing:2px;white-space:nowrap;text-shadow:0 0 10px rgba(255,215,0,.35);}

.summary-card{background:linear-gradient(135deg,rgba(26,58,122,.7)0%,rgba(6,18,48,.95)100%);
  border:1px solid var(--border-gold);border-radius:22px;padding:20px 18px;
  margin-bottom:14px;position:relative;overflow:hidden;animation:fadeInUp .4s ease;}
.summary-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;
  background:linear-gradient(90deg,transparent,var(--gold),var(--cyan),var(--gold),transparent);animation:shimmer 3s ease-in-out infinite;}
.summary-total-label{font-family:var(--font-d);font-size:9px;color:var(--text-muted);letter-spacing:2px;margin-bottom:4px;}
.summary-total-val{font-family:var(--font-d);font-size:34px;font-weight:900;color:var(--gold);text-shadow:0 0 30px rgba(255,215,0,.5);line-height:1;margin-bottom:16px;}
.summary-total-val span{font-size:16px;color:var(--text-muted);margin-left:4px;}
.summary-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;}
.summary-item{background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;}
.summary-item-header{display:flex;align-items:center;gap:6px;}
.summary-item-label{font-family:var(--font-d);font-size:8px;color:var(--text-muted);letter-spacing:1px;font-weight:700;}
.summary-item-val{font-family:var(--font-d);font-size:18px;font-weight:700;line-height:1;}
.summary-item-val.cyan{color:#00D4FF;text-shadow:0 0 12px rgba(0,212,255,.4);}
.summary-item-val.green{color:#00FFB2;text-shadow:0 0 12px rgba(0,255,178,.4);}

.income-card{background:var(--blue-card);border:1px solid var(--border);border-radius:20px;padding:16px;margin-bottom:14px;}
.income-row{display:flex;align-items:flex-start;gap:12px;padding:12px 0;
  border-bottom:1px solid rgba(255,255,255,.04);border-radius:10px;transition:background .2s;animation:fadeInUp .35s ease;}
.income-row:last-child{border-bottom:none;padding-bottom:0;}
.income-row:hover{background:rgba(255,255,255,.02);}
.income-icon-wrap{width:38px;height:38px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.income-icon-wrap.type-direct{background:rgba(0,212,255,.09);border:1px solid rgba(0,212,255,.22);}
.income-icon-wrap.type-level{background:rgba(255,215,0,.09);border:1px solid rgba(255,215,0,.22);}
.income-icon-wrap.type-winning{background:rgba(0,255,178,.09);border:1px solid rgba(0,255,178,.22);}
.income-icon-wrap.type-default{background:rgba(255,215,0,.09);border:1px solid rgba(255,215,0,.22);}
.income-info{flex:1;min-width:0;}
.income-type{font-family:var(--font-d);font-size:9px;font-weight:700;letter-spacing:1px;margin-bottom:3px;}
.income-type.type-direct{color:#00D4FF;}
.income-type.type-level{color:#FFD700;}
.income-type.type-winning{color:#00FFB2;}
.income-type.type-default{color:#FFD700;}
.income-from{font-size:11px;color:var(--text-soft);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.income-meta{display:flex;align-items:center;gap:6px;margin-top:4px;flex-wrap:wrap;}
.income-round{font-family:var(--font-m);font-size:9px;color:var(--text-muted);background:rgba(74,144,217,.08);border:1px solid rgba(74,144,217,.15);border-radius:5px;padding:2px 6px;}
.income-time{font-size:9px;color:var(--text-muted);display:flex;align-items:center;gap:3px;}
.income-right{text-align:right;flex-shrink:0;}
.income-amount{font-family:var(--font-d);font-size:15px;font-weight:700;line-height:1;margin-bottom:4px;}
.income-amount.type-direct{color:#00D4FF;text-shadow:0 0 12px rgba(0,212,255,.4);}
.income-amount.type-level{color:#FFD700;text-shadow:0 0 12px rgba(255,215,0,.4);}
.income-amount.type-winning{color:#00FFB2;text-shadow:0 0 12px rgba(0,255,178,.4);}
.income-amount.type-default{color:#FFD700;text-shadow:0 0 12px rgba(255,215,0,.4);}
.income-status-pill{display:inline-flex;align-items:center;font-family:var(--font-d);font-size:7px;font-weight:700;letter-spacing:.5px;padding:2px 7px;border-radius:5px;border:1px solid;}
.income-status-pill.status-active{color:#00D4FF;border-color:rgba(0,212,255,.3);background:rgba(0,212,255,.08);}
.income-status-pill.status-closed{color:rgba(160,200,255,.5);border-color:rgba(160,200,255,.15);background:rgba(160,200,255,.04);}
.income-status-pill.status-finished{color:#00FFB2;border-color:rgba(0,255,178,.3);background:rgba(0,255,178,.08);}

.round-mini{margin-top:8px;background:rgba(74,144,217,.04);border:1px solid rgba(74,144,217,.1);border-radius:10px;padding:8px 10px;display:grid;grid-template-columns:1fr 1fr;gap:6px;}
.round-mini-item{display:flex;flex-direction:column;gap:2px;}
.round-mini-label{font-family:var(--font-d);font-size:8px;color:var(--text-muted);letter-spacing:.5px;text-transform:uppercase;}
.round-mini-val{font-family:var(--font-m);font-size:11px;color:var(--text-soft);}
.round-mini-val.val-active{color:#00D4FF;}
.round-mini-val.val-closed{color:rgba(160,200,255,.5);}
.round-mini-val.val-finished{color:#00FFB2;}
.round-mini-val.val-green{color:#00FFB2;}
.round-mini-val.val-gold{color:#FFD700;}

/* ── INFINITE SCROLL LOADER ── */
.scroll-loader{display:flex;align-items:center;justify-content:center;gap:8px;
  padding:16px 0;font-family:var(--font-d);font-size:9px;color:var(--text-muted);letter-spacing:1px;}
.scroll-loader svg{animation:spin .9s linear infinite;color:var(--cyan);}
.scroll-end{display:flex;align-items:center;justify-content:center;gap:10px;
  padding:16px 0;font-family:var(--font-d);font-size:9px;color:var(--text-muted);letter-spacing:2px;}
.scroll-end-line{flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(74,144,217,.2),transparent);}

.empty-state{text-align:center;padding:40px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;}
.empty-icon{width:56px;height:56px;border-radius:18px;background:rgba(74,144,217,.08);border:1px solid rgba(74,144,217,.15);display:flex;align-items:center;justify-content:center;color:var(--text-muted);}
.empty-text{font-family:var(--font-d);font-size:10px;color:var(--text-muted);letter-spacing:1px;}

.error-box{background:rgba(255,77,109,.08);border:1px solid rgba(255,77,109,.2);border-radius:14px;padding:14px 16px;display:flex;align-items:center;gap:10px;font-family:var(--font-d);font-size:10px;color:#FF4D6D;letter-spacing:.5px;margin-bottom:14px;}

.skeleton{background:linear-gradient(90deg,rgba(255,255,255,.04)25%,rgba(255,255,255,.08)50%,rgba(255,255,255,.04)75%);background-size:200% 100%;animation:skShimmer 1.4s infinite;border-radius:8px;}
.skeleton-row{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid rgba(255,255,255,.04);}
.skeleton-row:last-child{border-bottom:none;}
.sk-icon{width:38px;height:38px;border-radius:12px;flex-shrink:0;}
.sk-line-l{height:10px;width:60%;margin-bottom:6px;}
.sk-line-s{height:8px;width:40%;}
.sk-amt{height:16px;width:60px;margin-bottom:6px;margin-left:auto;}
.sk-pill{height:8px;width:40px;margin-left:auto;}
`;

/* ─────────────────────────────────────────────
   MAIN PAGE
───────────────────────────────────────────── */
export default function IncomePage() {
  const cssInjected = useRef(false);
  if (!cssInjected.current && typeof document !== "undefined") {
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.appendChild(style);
    cssInjected.current = true;
  }

  const [summary,      setSummary]      = useState(null);
  const [income,       setIncome]       = useState([]);
  const [loadingInit,  setLoadingInit]  = useState(true);
  const [loadingMore,  setLoadingMore]  = useState(false);
  const [error,        setError]        = useState(null);
  const [currentPage,  setCurrentPage]  = useState(1);
  const [lastPage,     setLastPage]     = useState(1);
  const [hasMore,      setHasMore]      = useState(true);

  // sentinel ref for IntersectionObserver
  const sentinelRef = useRef(null);
  const mainRef     = useRef(null);

  const getToken = () => {
    if (typeof window === "undefined") return "";
    const type  = localStorage.getItem("cpx_token_type") || "Bearer";
    const token = localStorage.getItem("cpx_token") || "";
    return `${type} ${token}`;
  };

  // Fetch a single page and APPEND results
  const fetchPage = useCallback(async (pageNum, append = false) => {
    if (append) setLoadingMore(true);
    else setLoadingInit(true);
    setError(null);
    try {
      const res = await fetch(`${BASE}/my-income?page=${pageNum}`, {
        headers: { Accept: "application/json", Authorization: getToken() },
      });
      if (!res.ok) throw new Error(`Server error: HTTP ${res.status}`);
      const json = await res.json();
      if (json.success) {
        if (!append) setSummary(json.summary);
        const newRows = json.data?.data || [];
        setIncome(prev => append ? [...prev, ...newRows] : newRows);
        const lp = json.data?.last_page || 1;
        setLastPage(lp);
        setCurrentPage(pageNum);
        setHasMore(pageNum < lp);
        if (append && newRows.length > 0)
          toast.success(`${newRows.length} more transactions loaded`);
      } else {
        throw new Error("Failed to load income data. Please try again.");
      }
    } catch (err) {
      setError(err.message);
      toast.error(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoadingInit(false);
      setLoadingMore(false);
    }
  }, []);

  // Initial load
  useEffect(() => { fetchPage(1, false); }, [fetchPage]);

  // IntersectionObserver — triggers next page when sentinel is visible
  useEffect(() => {
    if (!sentinelRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loadingMore && !loadingInit) {
          fetchPage(currentPage + 1, true);
        }
      },
      { root: mainRef.current, threshold: 0.1 }
    );
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loadingInit, currentPage, fetchPage]);

  const handleRefresh = () => {
    toast.info("Refreshing income data...");
    setIncome([]);
    setCurrentPage(1);
    setHasMore(true);
    fetchPage(1, false).then(() => toast.success("Income data refreshed successfully!"));
  };

  const fmtDate = (d) =>
    new Date(d).toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

  return (
    <>
      <ToastContainer />
      <div className="bg-grid" />
      <div className="bg-orb-1" />
      <div className="bg-orb-2" />

      <div className="outer">
        <div className="phone">

          {/* ── TOPBAR ── */}
          <div className="topbar">
            <div className="topbar-title">
              <span className="topbar-main">MY INCOME</span>
              <span className="topbar-sub">EARNINGS & REWARDS</span>
            </div>
            <button
              className={`refresh-btn${loadingInit ? " spinning" : ""}`}
              onClick={handleRefresh}
              disabled={loadingInit || loadingMore}
              aria-label="Refresh income data"
            >
              <RefreshCw size={16} strokeWidth={2} />
            </button>
          </div>

          {/* ── MAIN SCROLL ── */}
          <div className="main" ref={mainRef}>

            {/* ERROR */}
            {error && (
              <div className="error-box">
                <Zap size={14} strokeWidth={2} />
                {error}
              </div>
            )}

            {/* ── SUMMARY ── */}
            <div className="section-label">
              <div className="section-line" />
              <span className="section-text">SUMMARY</span>
              <div className="section-line" />
            </div>

            {loadingInit && !summary && (
              <div className="summary-card">
                <div className="skeleton sk-line-s" style={{ width: "40%", height: 14, marginBottom: 8 }} />
                <div className="skeleton" style={{ height: 40, width: "60%", marginBottom: 16 }} />
                <div className="summary-grid">
                  {[1, 2].map(i => (
                    <div key={i} className="summary-item">
                      <div className="skeleton" style={{ height: 10, width: "70%", marginBottom: 6 }} />
                      <div className="skeleton" style={{ height: 24, width: "50%" }} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {summary && (
              <div className="summary-card">
                <div className="summary-total-label">TOTAL INCOME</div>
                <div className="summary-total-val">
                  ${parseFloat(summary.total_income).toFixed(2)}
                  <span>USDT</span>
                </div>
                <div className="summary-grid">
                  <div className="summary-item">
                    <div className="summary-item-header">
                      <Users size={13} color="#00D4FF" strokeWidth={2} />
                      <span className="summary-item-label">DIRECT</span>
                    </div>
                    <div className="summary-item-val cyan">
                      ${parseFloat(summary.direct_income).toFixed(2)}
                    </div>
                  </div>
                  <div className="summary-item">
                    <div className="summary-item-header">
                      <Trophy size={13} color="#00FFB2" strokeWidth={2} />
                      <span className="summary-item-label">WINNING</span>
                    </div>
                    <div className="summary-item-val green">
                      ${parseFloat(summary.winning_income).toFixed(2)}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── TRANSACTIONS ── */}
            <div className="section-label">
              <div className="section-line" />
              <span className="section-text">
                TRANSACTIONS {income.length > 0 ? `(${income.length})` : ""}
              </span>
              <div className="section-line" />
            </div>

            <div className="income-card">

              {/* Initial skeleton */}
              {loadingInit && [1, 2, 3].map(i => (
                <div key={i} className="skeleton-row">
                  <div className="skeleton sk-icon" />
                  <div style={{ flex: 1 }}>
                    <div className="skeleton sk-line-l" />
                    <div className="skeleton sk-line-s" />
                  </div>
                  <div>
                    <div className="skeleton sk-amt" />
                    <div className="skeleton sk-pill" />
                  </div>
                </div>
              ))}

              {/* Empty state */}
              {!loadingInit && income.length === 0 && !error && (
                <div className="empty-state">
                  <div className="empty-icon">
                    <CircleDollarSign size={24} strokeWidth={1.5} />
                  </div>
                  <span className="empty-text">NO INCOME YET</span>
                </div>
              )}

              {/* Income rows */}
              {income.map((item) => {
                const typeInfo    = TYPE_MAP[item.type] || { label: "INCOME", typeKey: "default", icon: CircleDollarSign };
                const TypeIcon    = typeInfo.icon;
                const roundStatus = STATUS_MAP[item.round?.status] || STATUS_MAP[0];
                return (
                  <div key={item.id} className="income-row">
                    <div className={`income-icon-wrap type-${typeInfo.typeKey}`}>
                      <TypeIcon size={18} strokeWidth={1.8}
                        color={
                          typeInfo.typeKey === "direct"  ? "#00D4FF" :
                          typeInfo.typeKey === "winning" ? "#00FFB2" : "#FFD700"
                        }
                      />
                    </div>
                    <div className="income-info">
                      <div className={`income-type type-${typeInfo.typeKey}`}>{typeInfo.label}</div>
                      <div className="income-from">{item.from_user ? item.from_user.name : "—"}</div>
                      <div className="income-meta">
                        {item.round_id && <span className="income-round">RND #{item.round_id}</span>}
                        <span className="income-time">
                          <Clock size={9} strokeWidth={2} />
                          {fmtDate(item.created_at)}
                        </span>
                      </div>
                      {item.round && (
                        <div className="round-mini">
                          <div className="round-mini-item">
                            <span className="round-mini-label">POOL</span>
                            <span className="round-mini-val">${parseFloat(item.round.total_pool_amount).toFixed(2)}</span>
                          </div>
                          <div className="round-mini-item">
                            <span className="round-mini-label">STATUS</span>
                            <span className={`round-mini-val val-${roundStatus.statusKey}`}>{roundStatus.label}</span>
                          </div>
                          {item.round.winning_digit !== null && (
                            <div className="round-mini-item">
                              <span className="round-mini-label">WIN DIGIT</span>
                              <span className="round-mini-val val-green">{item.round.winning_digit}</span>
                            </div>
                          )}
                          {item.round.winning_number && (
                            <div className="round-mini-item">
                              <span className="round-mini-label">WIN NUMBER</span>
                              <span className="round-mini-val val-gold">{parseFloat(item.round.winning_number).toLocaleString()}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="income-right">
                      <div className={`income-amount type-${typeInfo.typeKey}`}>
                        +${parseFloat(item.amount).toFixed(2)}
                      </div>
                      <div className={`income-status-pill status-${roundStatus.statusKey}`}>
                        {roundStatus.label}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Loading more spinner (shown while fetching next page) */}
              {loadingMore && (
                <div className="scroll-loader">
                  <Loader2 size={14} />
                  LOADING MORE...
                </div>
              )}

              {/* End-of-list indicator */}
              {!hasMore && income.length > 0 && !loadingInit && (
                <div className="scroll-end">
                  <div className="scroll-end-line" />
                  <span>ALL TRANSACTIONS LOADED</span>
                  <div className="scroll-end-line" />
                </div>
              )}

              {/* Invisible sentinel — IntersectionObserver watches this */}
              <div ref={sentinelRef} style={{ height: 1 }} />
            </div>

          </div>
        </div>
      </div>
    </>
  );
}