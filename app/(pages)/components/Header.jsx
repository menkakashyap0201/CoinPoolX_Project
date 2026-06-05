"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { FiBell } from "react-icons/fi";
import "./Header.css";
import { GiCash } from "react-icons/gi";
import { FaSackDollar } from "react-icons/fa6";

const API           = process.env.NEXT_PUBLIC_API_URL;
const TOKEN_KEY     = "cpx_token";
const TOKEN_TYPE_KEY = "cpx_token_type";
const POLL_MS       = 30000; // har 30s pe auto-refresh

export default function Header({ tab, setTab, logo }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [timeLeft,  setTimeLeft]  = useState(42);
  const [balance,   setBalance]   = useState("—");
  const [deposit,   setDeposit]   = useState("—");
  const [finLoaded, setFinLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const pollRef = useRef(null);

  /* ── Countdown timer ── */
  useEffect(() => {
    const id = setInterval(() => {
      setTimeLeft(t => (t <= 1 ? 180 : t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  /* ── Fetch financial data ── */
  const fetchFinancials = useCallback(async (showSpinner = false) => {
    try {
      const token     = localStorage.getItem(TOKEN_KEY);
      const tokenType = localStorage.getItem(TOKEN_TYPE_KEY) || "Bearer";
      if (!token || !API) return;

      if (showSpinner) setRefreshing(true);

      const res = await fetch(`${API}/profile`, {
        method: "GET",
        headers: {
          Authorization: `${tokenType} ${token}`,
          Accept:        "application/json",
        },
      });

      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      if (!data?.status || !data?.data?.financial) return;

      const fin = data.data.financial;
      const fmt = (v) =>
        Number(v || 0).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });

      setBalance(fmt(fin.total_wallet_balance));
      setDeposit(fmt(fin.total_deposit));
      setFinLoaded(true);
    } catch (_) {
      // silently fail
    } finally {
      setRefreshing(false);
    }
  }, []);

  /* ── 1. Initial fetch on mount ── */
  useEffect(() => {
    fetchFinancials();
  }, [fetchFinancials]);

  /* ── 2. Refetch when tab/window becomes visible again ── */
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        fetchFinancials();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [fetchFinancials]);

  /* ── 3. Poll every 30s silently ── */
  useEffect(() => {
    pollRef.current = setInterval(() => fetchFinancials(), POLL_MS);
    return () => clearInterval(pollRef.current);
  }, [fetchFinancials]);

  /* ── 4. Refetch when `tab` prop changes (user switched tabs in app) ── */
  useEffect(() => {
    fetchFinancials();
  }, [tab, fetchFinancials]);

  const mins = String(Math.floor(timeLeft / 60)).padStart(2, "0");
  const secs = String(timeLeft % 60).padStart(2, "0");

  return (
    <header style={{ flexShrink: 0 }}>

      {/* ── Main Topbar ── */}
      <div className="topbar">

        {/* ── Logo ── */}
        <div className="logo">
          <div className="logo-icon">
            <img src="/logo3.png" alt="Logo" className="logo-img" height={47} width={47} />
          </div>
          <div className="logo-text">
            <span className="logo-main">COINPOOL X</span>
            <span className="logo-sub">PREDICT · PLAY · WIN</span>
          </div>
        </div>

        {/* ── Right Cluster ── */}
        <div className="top-right">
          <div
            style={{
              display:       "flex",
              flexDirection: "column",
              gap:           "3px",
              background:    "rgba(74,144,217,0.08)",
              border:        "1px solid rgba(74,144,217,0.22)",
              borderRadius:  "14px",
              padding:       "5px 10px",
              cursor:        "pointer",
              transition:    "opacity 0.2s",
              opacity:       refreshing ? 0.6 : 1,
            }}
            onClick={() => fetchFinancials(true)}
            title="Tap to refresh balance"
          >
            {/* Total Deposit row */}
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <span style={{ color: "var(--gold)", fontSize: "9px", fontWeight: 700 }}>
                <GiCash />
              </span>
              <span className="bal-amt" style={{ color: "var(--gold)", fontSize: "10px" }}>
                {finLoaded ? deposit : "—"}
              </span>
              <span className="bal-cur" style={{ color: "var(--gold)", opacity: 0.7, fontSize: "8px" }}>
                DEPOSIT
              </span>
            </div>

            {/* Divider */}
            <div style={{ height: "1px", background: "rgba(74,144,217,0.2)" }} />

            {/* Wallet Balance row */}
            <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
              <span className="t-icon" style={{ fontSize: "11px" }}>
                <FaSackDollar />
              </span>
              <span className="bal-amt" style={{ fontSize: "10px" }}>
                {finLoaded ? balance : "—"}
              </span>
              <span className="bal-cur hide-xs" style={{ fontSize: "8px" }}>
                INCOME
              </span>
            </div>
          </div>
        </div>

      </div>
    </header>
  );
}