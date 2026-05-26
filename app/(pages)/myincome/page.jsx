"use client";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  TrendingUp, Users, Trophy, ArrowLeft,
  RefreshCw, Zap, ChevronRight,
  Clock, CircleDollarSign,
} from "lucide-react";
import "./myincome.css";

const BASE = process.env.NEXT_PUBLIC_API_URL || "https://anant.cryptodiary.us/api";

// Income type config  (typeKey used as CSS modifier class)
const TYPE_MAP = {
  1: { label: "DIRECT INCOME",  typeKey: "direct",  icon: Users },
  2: { label: "LEVEL INCOME",   typeKey: "level",   icon: TrendingUp },
  3: { label: "WINNING INCOME", typeKey: "winning", icon: Trophy },
};

// Round status config  (statusKey used as CSS modifier class)
const STATUS_MAP = {
  0: { label: "ACTIVE",   statusKey: "active" },
  1: { label: "CLOSED",   statusKey: "closed" },
  2: { label: "FINISHED", statusKey: "finished" },
};

export default function IncomePage() {
  const router = useRouter();

  const [summary, setSummary] = useState(null);
  const [income,  setIncome]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [page,    setPage]    = useState(1);
  const [meta,    setMeta]    = useState(null);

  const getToken = () => {
    if (typeof window === "undefined") return "";
    const type  = localStorage.getItem("cpx_token_type") || "Bearer";
    const token = localStorage.getItem("cpx_token") || "";
    return `${type} ${token}`;
  };

  const handleMyIncome = useCallback(async (pageNum = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE}/my-income?page=${pageNum}`, {
        headers: {
          Accept: "application/json",
          Authorization: getToken(),
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success) {
        setSummary(json.summary);
        setIncome(json.data?.data || []);
        setMeta(json.data);
        setPage(pageNum);
      } else {
        throw new Error("Failed to load income data");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { handleMyIncome(1); }, [handleMyIncome]);

  const fmtDate = (d) =>
    new Date(d).toLocaleString("en-IN", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });

  return (
    <>
      <div className="bg-grid" />
      <div className="bg-orb-1" />
      <div className="bg-orb-2" />

      <div className="outer">
        <div className="phone">

          {/* ── TOPBAR ── */}
          <div className="topbar">
            {/* <button className="back-btn" onClick={() => router.back()} aria-label="Go back">
              <ArrowLeft size={16} strokeWidth={2} />
            </button> */}
            <div className="topbar-title">
              <span className="topbar-main">MY INCOME</span>
              <span className="topbar-sub">EARNINGS & REWARDS</span>
            </div>
            <button
              className={`refresh-btn${loading ? " spinning" : ""}`}
              onClick={() => handleMyIncome(page)}
              disabled={loading}
              aria-label="Refresh"
            >
              <RefreshCw size={16} strokeWidth={2} />
            </button>
          </div>

          {/* ── MAIN SCROLL ── */}
          <div className="main">

            {/* ERROR */}
            {error && (
              <div className="error-box">
                <Zap size={14} strokeWidth={2} />
                {error}
              </div>
            )}

            {/* SUMMARY SECTION */}
            <div className="section-label">
              <div className="section-line" />
              <span className="section-text">SUMMARY</span>
              <div className="section-line" />
            </div>

            {/* Summary skeleton */}
            {loading && !summary && (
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

            {/* Summary data */}
            {!loading && summary && (
              <div className="summary-card">
                <div className="summary-total-label">TOTAL INCOME</div>
                <div className="summary-total-val">
                  ${parseFloat(summary.total_income).toFixed(2)}
                  <span>USDT</span>
                </div>
                <div className="summary-grid">
                  {/* Direct */}
                  <div className="summary-item">
                    <div className="summary-item-header">
                      <Users size={13} color="#00D4FF" strokeWidth={2} />
                      <span className="summary-item-label">DIRECT</span>
                    </div>
                    <div className="summary-item-val cyan">
                      ${parseFloat(summary.direct_income).toFixed(2)}
                    </div>
                  </div>
                  {/* Winning */}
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

            {/* TRANSACTIONS SECTION */}
            <div className="section-label">
              <div className="section-line" />
              <span className="section-text">TRANSACTIONS</span>
              <div className="section-line" />
            </div>

            <div className="income-card">

              {/* Loading skeletons */}
              {loading && [1, 2, 3].map(i => (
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
              {!loading && income.length === 0 && !error && (
                <div className="empty-state">
                  <div className="empty-icon">
                    <CircleDollarSign size={24} strokeWidth={1.5} />
                  </div>
                  <span className="empty-text">NO INCOME YET</span>
                </div>
              )}

              {/* Income rows */}
              {!loading && income.map((item) => {
                const typeInfo   = TYPE_MAP[item.type]          || { label: "INCOME", typeKey: "default", icon: CircleDollarSign };
                const TypeIcon   = typeInfo.icon;
                const roundStatus = STATUS_MAP[item.round?.status] || STATUS_MAP[0];

                return (
                  <div key={item.id} className="income-row">

                    {/* Icon bubble */}
                    <div className={`income-icon-wrap type-${typeInfo.typeKey}`}>
                      <TypeIcon size={18} strokeWidth={1.8}
                        color={
                          typeInfo.typeKey === "direct"  ? "#00D4FF" :
                          typeInfo.typeKey === "winning" ? "#00FFB2" : "#FFD700"
                        }
                      />
                    </div>

                    {/* Info */}
                    <div className="income-info">
                      <div className={`income-type type-${typeInfo.typeKey}`}>
                        {typeInfo.label}
                      </div>
                      <div className="income-from">
                        {item.from_user ? item.from_user.name : "—"}
                      </div>
                      <div className="income-meta">
                        {item.round_id && (
                          <span className="income-round">RND #{item.round_id}</span>
                        )}
                        <span className="income-time">
                          <Clock size={9} strokeWidth={2} />
                          {fmtDate(item.created_at)}
                        </span>
                      </div>

                      {/* Round mini panel */}
                      {item.round && (
                        <div className="round-mini">
                          <div className="round-mini-item">
                            <span className="round-mini-label">POOL</span>
                            <span className="round-mini-val">
                              ${parseFloat(item.round.total_pool_amount).toFixed(2)}
                            </span>
                          </div>
                          <div className="round-mini-item">
                            <span className="round-mini-label">STATUS</span>
                            <span className={`round-mini-val val-${roundStatus.statusKey}`}>
                              {roundStatus.label}
                            </span>
                          </div>
                          {item.round.winning_digit !== null && (
                            <div className="round-mini-item">
                              <span className="round-mini-label">WIN DIGIT</span>
                              <span className="round-mini-val val-green">
                                {item.round.winning_digit}
                              </span>
                            </div>
                          )}
                          {item.round.winning_number && (
                            <div className="round-mini-item">
                              <span className="round-mini-label">WIN NUM</span>
                              <span className="round-mini-val val-gold">
                                {parseFloat(item.round.winning_number).toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Amount + status */}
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
            </div>

            {/* PAGINATION */}
            {meta && meta.last_page > 1 && (
              <div className="pagination">
                <button
                  className="page-btn"
                  disabled={page <= 1 || loading}
                  onClick={() => handleMyIncome(page - 1)}
                >
                  <ChevronRight size={12} strokeWidth={2.5} style={{ transform: "rotate(180deg)" }} />
                  PREV
                </button>
                <span className="page-info">{page} / {meta.last_page}</span>
                <button
                  className="page-btn"
                  disabled={page >= meta.last_page || loading}
                  onClick={() => handleMyIncome(page + 1)}
                >
                  NEXT
                  <ChevronRight size={12} strokeWidth={2.5} />
                </button>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}