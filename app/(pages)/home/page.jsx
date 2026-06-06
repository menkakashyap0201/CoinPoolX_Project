"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import "./home.css";
import SparkChart from "../components/TradingView/SparkChart";
import TickerTape from "../components/TradingView/TickerTape";
import Link from "next/link";
import { FaCircleDollarToSlot } from "react-icons/fa6";

const BTC_IMAGE_URL = "/image.png";

const getToken = () => {
  if (typeof window === "undefined") return "";
  const type = localStorage.getItem("cpx_token_type") || "Bearer";
  const token = localStorage.getItem("cpx_token") || "";
  return `${type} ${token}`;
};
const BASE =
  process.env.NEXT_PUBLIC_API_URL || "https://anant.cryptodiary.us/api";

function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = useCallback((message, type = "error") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      4000,
    );
  }, []);
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  return { toasts, addToast, removeToast };
}

function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null;
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span className="toast-icon">
            {t.type === "error" ? "⚠" : t.type === "success" ? "✓" : "ℹ"}
          </span>
          <span className="toast-msg">{t.message}</span>
          <button className="toast-close" onClick={() => onRemove(t.id)}>
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

const WINNER_ICONS = ["🏆", "🥈", "🎯", "⭐", "🔥", "💎"];
const RANK_ICONS = ["🥇", "🥈", "🥉"];
const POLL_INTERVAL = 5000; // Poll every 5s so we catch round start quickly

export default function Home() {
  const { toasts, addToast, removeToast } = useToast();

  const [selectedRoom, setRoom] = useState("standard");
  const [exactNum, setExactNum] = useState(null);
  const [bigSmall, setBigSmall] = useState(null);
  const [oddEven, setOddEven] = useState(null);
  const [riseFall, setRiseFall] = useState(null);

  const [baseAmount, setBaseAmount] = useState(null);
  const [amount, setAmount] = useState(null);

  const [change, setChange] = useState({ val: 110.65, pct: 0.21, up: true });
  const [betSuccess, setBetSuccess] = useState(false);
  const [roundClosed, setRoundClosed] = useState(false);
  const [timerStarted, setTimerStarted] = useState(false);
  const [currentRoundId, setCurrentRoundId] = useState(null);
  const [roundEndTime, setRoundEndTime] = useState(null);
  const [poolTotal, setPoolTotal] = useState("0.00");
  const [liveBtcPrice, setLiveBtcPrice] = useState(103284.0);
  const [myBets, setMyBets] = useState([]);
  const [myBetsTotal, setMyBetsTotal] = useState(0);
  const [roundBets, setRoundBets] = useState([]);
  const [roundBetsPool, setRoundBetsPool] = useState("0.00");
  const [betsLoading, setBetsLoading] = useState(false);
  const [betLoading, setBetLoading] = useState(false);
  const [betPlaced, setBetPlaced] = useState(false);

  // ── Upcoming round state ─────────────────────────────────────
  const [isUpcoming, setIsUpcoming] = useState(false);
  const [upcomingRoundId, setUpcomingRoundId] = useState(null);
  const [upcomingStartsIn, setUpcomingStartsIn] = useState(0);

  const [popupDismissed, setPopupDismissed] = useState(false);
  const [popupDismissing, setPopupDismissing] = useState(false);

  // ── Winning number (BTC price captured at round end_time) ────
  const [winningNumber, setWinningNumber] = useState(null);
  const [showWinningNumber, setShowWinningNumber] = useState(false);
  
  const [checkResultLoading, setCheckResultLoading] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  // Real winners state — fetched from API
  const [winners, setWinners] = useState([]);

  const timerRef = useRef(null);
  const upcomingTimerRef = useRef(null);
  const minsRef = useRef(null);
  const secsRef = useRef(null);
  const timerRowRef = useRef(null);
  const timeLeftRef = useRef(0);
  const currentRoundIdRef = useRef(null);
  const liveBtcPriceRef = useRef(103284.0); // Always holds latest BTC price for capture
  const endTimeCapturedRef = useRef(null); // Tracks which round end_time we already captured

  // Keep liveBtcPriceRef in sync
  const handlePriceUpdate = useCallback((p) => {
    setLiveBtcPrice(p);
    liveBtcPriceRef.current = p;
  }, []);

  // ── Fetch BTC price from Binance API ─────────────────────────
  const fetchBinancePrice = useCallback(async () => {
    try {
      const res = await fetch(
        "https://api.binance.com/api/v3/ticker/price?symbol=BTCUSDT"
      );
      const data = await res.json();
      if (data.price) {
        handlePriceUpdate(parseFloat(data.price));
      }
    } catch (err) {
      console.error("Binance price fetch error:", err);
    }
  }, [handlePriceUpdate]);

  // ── Capture BTC price at end_time ────────────────────────────
  // Schedule a setTimeout to fire exactly at end_time and capture live price
  const endTimerRef = useRef(null);
  const scheduleEndTimeCapture = useCallback((endTimeStr, roundId) => {
    if (!endTimeStr || !roundId) return;
    const key = `${roundId}_${endTimeStr}`;
    if (endTimeCapturedRef.current === key) return; // already scheduled

    endTimeCapturedRef.current = key;

    const endMs = new Date(endTimeStr).getTime();
    const nowMs = Date.now();
    const delay = endMs - nowMs;

    if (endTimerRef.current) clearTimeout(endTimerRef.current);

    if (delay > 0) {
      endTimerRef.current = setTimeout(() => {
        const captured = liveBtcPriceRef.current;
        setWinningNumber(captured);
        setShowWinningNumber(true);
        // Hide after 30s
        setTimeout(() => setShowWinningNumber(false), 30000);
      }, delay);
    } else if (delay > -10000) {
      // end_time just passed (within 10s), capture immediately
      setWinningNumber(liveBtcPriceRef.current);
      setShowWinningNumber(true);
      setTimeout(() => setShowWinningNumber(false), 30000);
    }
  }, []);

  // ── Fetch Winners from round-bets API ───────────────────────
  const fetchWinners = useCallback(async (roundId) => {
    if (!roundId) return;
    try {
      const res = await fetch(`${BASE}/round-bets/${roundId}`, {
        headers: { Accept: "application/json", Authorization: getToken() },
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json.status && json.round?.bets) {
        const list = json.round.bets
          .filter((b) => parseFloat(b.win_amount) > 0)
          .sort((a, b) => parseFloat(b.win_amount) - parseFloat(a.win_amount))
          .map((b, i) => ({
            name: b.user?.name || "Anonymous",
            amt: `+${parseFloat(b.win_amount).toFixed(2)} USDT`,
            icon: WINNER_ICONS[i % WINNER_ICONS.length],
          }));
        if (list.length > 0) setWinners(list);
      }
    } catch (err) {
      console.error("Winners fetch error:", err);
    }
  }, []);

  // ── Round Bets ──────────────────────────────────────────────
  const handleRoundBets = useCallback(async (roundId) => {
    if (!roundId) return;
    setBetsLoading(true);
    try {
      const res = await fetch(`${BASE}/round-bets/${roundId}`, {
        headers: { Accept: "application/json", Authorization: getToken() },
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json.status && json.round) {
        setRoundBets(json.round.bets || []);
        setRoundBetsPool(json.round.total_pool_amount || "0.00");
        const list = (json.round.bets || [])
          .filter((b) => parseFloat(b.win_amount) > 0)
          .sort((a, b) => parseFloat(b.win_amount) - parseFloat(a.win_amount))
          .map((b, i) => ({
            name: b.user?.name || "Anonymous",
            amt: `+${parseFloat(b.win_amount).toFixed(2)} USDT`,
            icon: WINNER_ICONS[i % WINNER_ICONS.length],
          }));
        if (list.length > 0) setWinners(list);
      }
    } catch (err) {
      console.error("Round bets error:", err);
    } finally {
      setBetsLoading(false);
    }
  }, []);

  // ── 1. My Bets ─────────────────────────────────────────────────
  const handleMyBets = useCallback(async () => {
    try {
      const res = await fetch(`${BASE}/my-bets`, {
        headers: { Accept: "application/json", Authorization: getToken() },
      });
      if (!res.ok) return;
      const json = await res.json();
      if (json.status) {
        setMyBets(json.bets || []);
        setMyBetsTotal(json.total_bets || 0);
      }
    } catch (err) {
      console.error("My bets error:", err);
    }
  }, []);

 // ── 2. Dashboard ─────────────────────────────────────────────────
    const fetchDashboard = useCallback(async () => {
  try {
    const res = await fetch(`${BASE}/dashboard`, {
      headers: { Accept: "application/json", Authorization: getToken() },
    });
    if (!res.ok) return;
    const json = await res.json();
    if (json.success) setDashboardData(json.data);
  } catch (err) {
    console.error("Dashboard fetch error:", err);
  }
}, []);

  // ──3.  Start / Reset Timer ──────────────────────────────────────
  const startTimer = useCallback((secs) => {
    if (timerRef.current) clearInterval(timerRef.current);

    timeLeftRef.current = secs;

    if (minsRef.current)
      minsRef.current.textContent = String(Math.floor(secs / 60)).padStart(
        2,
        "0",
      );
    if (secsRef.current)
      secsRef.current.textContent = String(secs % 60).padStart(2, "0");

    if (secs <= 0) {
      setRoundClosed(true);
      return;
    }

    setRoundClosed(false);
    setTimerStarted(true);
  }, []);

  // ──4.  Upcoming countdown timer ─────────────────────────────────
  const startUpcomingTimer = useCallback((secs) => {
    if (upcomingTimerRef.current) clearInterval(upcomingTimerRef.current);
    let left = Math.max(0, Math.floor(secs));
    setUpcomingStartsIn(left);
    if (left <= 0) return;

    upcomingTimerRef.current = setInterval(() => {
      left -= 1;
      setUpcomingStartsIn(left);
      if (left <= 0) {
        clearInterval(upcomingTimerRef.current);
        // Immediately poll for active round
        handleCurrentRoundRef.current?.();
      }
    }, 1000);
  }, []);

  // We'll store handleCurrentRound in a ref so startUpcomingTimer can call it
  const handleCurrentRoundRef = useRef(null);

  // ──5. Fetch Current Round ──────────────────────────────────────
  const handleCurrentRound = useCallback(async () => {
    try {
      const res = await fetch(`${BASE}/current-round`, {
        headers: { Accept: "application/json", Authorization: getToken() },
      });
      if (!res.ok) return;
      const json = await res.json();

      // ── Case 1: No active round → show upcoming ──────────────
      if (!json.status && json.upcoming) {
        setPopupDismissed(false); // show popup fresh for each upcoming round
        const upcoming = json.upcoming;
        setIsUpcoming(true);
        setUpcomingRoundId(upcoming.id);
        setCurrentRoundId(upcoming.id); // Show the round number
        startUpcomingTimer(upcoming.starts_in_seconds || 0);

        // Stop active round timer
        if (timerRef.current) clearInterval(timerRef.current);
        setTimerStarted(false);
        setRoundClosed(false);
        if (minsRef.current) minsRef.current.textContent = "00";
        if (secsRef.current) secsRef.current.textContent = "00";
        return;
      }

      // ── Case 2: Active round ─────────────────────────────────
      if (json.status && json.data) {
        setIsUpcoming(false);
        if (upcomingTimerRef.current) clearInterval(upcomingTimerRef.current);

        const newRoundId = json.data.id;
        const isNewRound = currentRoundIdRef.current !== newRoundId;
        currentRoundIdRef.current = newRoundId;

        setCurrentRoundId(newRoundId);
        setPoolTotal(json.data.amount || "0.00");

        const parsed = parseFloat(json.data.amount || "5");
        const serverAmt = Number.isInteger(parsed)
          ? parsed
          : Math.round(parsed);
        const base = Math.max(1, serverAmt);

        setBaseAmount((prev) => {
          if (prev === null || isNewRound) return base;
          return prev;
        });
        setAmount((prev) => {
          if (prev === null || isNewRound) return base;
          if (prev % base !== 0) return base;
          return prev;
        });

        const secs = Math.max(0, Math.floor(json.data.remaining_seconds || 0));
        if (json.data.end_time) {
          setRoundEndTime(json.data.end_time);
          // Schedule BTC price capture at exact end_time
          scheduleEndTimeCapture(json.data.end_time, newRoundId);
        }

        if (isNewRound) {
          // New round started — reset winning number display
          setShowWinningNumber(false);
          setWinningNumber(null);
          startTimer(secs);
          handleRoundBets(newRoundId);
          fetchWinners(newRoundId);
          // Reset bet state for new round
          setExactNum(null);
          setBigSmall(null);
          setOddEven(null);
          setRiseFall(null);
          setBetPlaced(false);
        } else {
          const currentLeft = timeLeftRef.current;
          if (Math.abs(currentLeft - secs) > 3) {
            startTimer(secs);
          }
        }
      }
    } catch (err) {
      console.error("Fetch error:", err);
    }
  }, [
    handleRoundBets,
    fetchWinners,
    startTimer,
    startUpcomingTimer,
    scheduleEndTimeCapture,
  ]);

  // ──6. Dismiss Popup ─────────────────────────────────────────────
  const handleDismissPopup = useCallback(() => {
    setPopupDismissing(true);
    setTimeout(() => {
      setPopupDismissed(true);
      setPopupDismissing(false);
    }, 300);
  }, []);

  // Keep ref in sync
  useEffect(() => {
    handleCurrentRoundRef.current = handleCurrentRound;
  }, [handleCurrentRound]);

  // ── Initial load + Polling ───────────────────────────────────
  useEffect(() => {
  handleCurrentRound();
  handleMyBets();
  fetchBinancePrice();
  fetchDashboard(); // ← add this

  const pollInterval = setInterval(() => {
    handleCurrentRound();
    handleMyBets();
    fetchDashboard(); // ← add this
  }, POLL_INTERVAL);

  const priceInterval = setInterval(fetchBinancePrice, 5000);

  return () => {
    clearInterval(pollInterval);
    clearInterval(priceInterval);
    if (upcomingTimerRef.current) clearInterval(upcomingTimerRef.current);
    if (endTimerRef.current) clearTimeout(endTimerRef.current);
  };
}, [handleCurrentRound, handleMyBets, fetchBinancePrice, fetchDashboard]);

  // ── Fetch winners whenever currentRoundId changes ───────────
  useEffect(() => {
    if (currentRoundId) fetchWinners(currentRoundId);
  }, [currentRoundId, fetchWinners]);

  // ── Timer tick ───────────────────────────────────────────────
  useEffect(() => {
    if (!timerStarted) return;

    const tick = () => {
      const t = timeLeftRef.current;
      if (t <= 1) {
        timeLeftRef.current = 0;
        if (minsRef.current) minsRef.current.textContent = "00";
        if (secsRef.current) secsRef.current.textContent = "00";
        setRoundClosed(true);
        setTimerStarted(false);
        clearInterval(timerRef.current);
        return;
      }
      timeLeftRef.current = t - 1;
      const m = String(Math.floor(timeLeftRef.current / 60)).padStart(2, "0");
      const s = String(timeLeftRef.current % 60).padStart(2, "0");
      if (minsRef.current) minsRef.current.textContent = m;
      if (secsRef.current) secsRef.current.textContent = s;
      if (timerRowRef.current) {
        timerRowRef.current.classList.add("timer-pulse");
        setTimeout(
          () => timerRowRef.current?.classList.remove("timer-pulse"),
          300,
        );
      }
    };

    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, [timerStarted]);

  // ── Round closed → auto fetch new round after 5s ────────────
  useEffect(() => {
    if (!roundClosed) return;

    const t = setTimeout(() => {
      setBetPlaced(false);
      if (currentRoundId) fetchWinners(currentRoundId);
      handleCurrentRound();
      handleMyBets();
    }, 5000);

    return () => clearTimeout(t);
  }, [
    roundClosed,
    currentRoundId,
    fetchWinners,
    handleCurrentRound,
    handleMyBets,
  ]);

  const allSelected = exactNum !== null && bigSmall && oddEven && riseFall;
  const amountLoaded = baseAmount !== null && amount !== null;
  const betDisabled =
    !allSelected ||
    betLoading ||
    roundClosed ||
    !amountLoaded ||
    betPlaced ||
    isUpcoming;

  // ── Format BTC price ─────────────────────────────────────────
  const formatBtcPrice = (price) =>
    Number(price).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  // ── Place Bet ────────────────────────────────────────────────
  const handlePlaceBet = useCallback(async () => {
    if (!allSelected || !currentRoundId || amount === null) return;

    setBetLoading(true);
    setBetSuccess(false);

    try {
      const body = {
        round_id: currentRoundId,
        amount: amount,
        question_1_ans: exactNum,
        question_2_ans: bigSmall === "big" ? 0 : 1,
        question_3_ans: oddEven === "odd" ? 0 : 1,
        question_4_ans: riseFall === "rise" ? 0 : 1,
      };

      const res = await fetch(`${BASE}/place-bet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: getToken(),
        },
        body: JSON.stringify(body),
      });

      const json = await res.json();

      if (json.status) {
        setBetSuccess(true);
        setBetPlaced(true);
        addToast("Bet placed successfully!", "success");
        handleMyBets();
        handleRoundBets(currentRoundId);
        setTimeout(() => {
          setBetSuccess(false);
          setExactNum(null);
          setBigSmall(null);
          setOddEven(null);
          setRiseFall(null);
          setAmount(baseAmount ?? 5);
        }, 3000);
      } else {
        addToast(json.message || "Bet failed. Please try again.", "error");
      }
    } catch (err) {
      console.error("Place bet error:", err);
      addToast("Network error. Please try again.", "error");
    } finally {
      setBetLoading(false);
    }
  }, [
    allSelected,
    currentRoundId,
    amount,
    exactNum,
    bigSmall,
    oddEven,
    riseFall,
    baseAmount,
    addToast,
    handleMyBets,
    handleRoundBets,
  ]);

  // ── Winners display list (fallback to placeholder if empty) ──
  const winnersDisplay =
    winners.length > 0
      ? [...winners, ...winners]
      : [
          { name: "Be the first winner!", amt: "", icon: "🏆" },
          { name: "Place your prediction", amt: "", icon: "⚡" },
          { name: "Win big rewards", amt: "", icon: "💎" },
          { name: "Be the first winner!", amt: "", icon: "🏆" },
          { name: "Place your prediction", amt: "", icon: "⚡" },
          { name: "Win big rewards", amt: "", icon: "💎" },
        ];

  // ── Upcoming timer display ───────────────────────────────────
  const upcomingMins = String(Math.floor(upcomingStartsIn / 60)).padStart(
    2,
    "0",
  );
  const upcomingSecs = String(upcomingStartsIn % 60).padStart(2, "0");



//  result check after round end - in case auto-declare missed or delayed, admin can trigger manual check to declare result
  const handleCheckResult = useCallback(async () => {
  if (!currentRoundId) return;
  setCheckResultLoading(true);
  try {
    const res = await fetch(`${BASE}/auto-declare-result`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: getToken(),
      },
      body: JSON.stringify({ round_id: currentRoundId }),
    });
    const json = await res.json();
    if (json.already_declared) {
      addToast("Result already declared for this round.", "info");
    } else if (json.success) {
      addToast(
        `✅ Result declared! Winning price: $${Number(json.winning_number).toLocaleString("en-US", { minimumFractionDigits: 2 })} · Digit: ${json.winning_digit}`,
        "success"
      );
      handleRoundBets(currentRoundId);
      fetchWinners(currentRoundId);
      handleMyBets();
    } else {
      addToast(json.message || "Failed to declare result.", "error");
    }
  } catch (err) {
    addToast("Network error. Please try again.", "error");
  } finally {
    setCheckResultLoading(false);
  }
}, [currentRoundId, addToast, handleRoundBets, fetchWinners, handleMyBets]);




  return (
    <div className="outer">
      <ToastContainer toasts={toasts} onRemove={removeToast} />

      <div className="bg-grid" />
      <div className="bg-orb-1" />
      <div className="bg-orb-2" />
      <div className="bg-orb-3" />

      <div className="phone">
        <main className="main">
          {/* ── LIVE TICKER BAR ── */}
          <div className="live-ticker-bar">
            <div className="ltb-live-pill">
              <span className="ltb-live-dot" />
              <span className="ltb-live-text">LIVE</span>
            </div>
            <div className="ltb-btc-block">
              <span className="ltb-btc-symbol">₿</span>
              <div className="ltb-btc-info">
                <span className="ltb-btc-price">
                  ${formatBtcPrice(liveBtcPrice)}
                </span>
              </div>
            </div>
            <div className="ltb-divider" />
            <div className="ltb-tape-wrap">
              <TickerTape />
            </div>
          </div>

          {/* ── ROUND CARD ── */}
          <div className="round-card" style={{ marginBottom: 14 }}>
            <div className="round-inner">
              <div className="round-left">
                <div className="round-num-row">
                  <span className="round-lbl">ROUND</span>
                  <span className="round-num">
                    {currentRoundId
                      ? "#" + String(currentRoundId).padStart(5, "0")
                      : "000000"}
                  </span>
                  <button className="copy-btn">⧉</button>
                </div>

                {/* ── UPCOMING STATE ── */}
                {isUpcoming ? (
                  <>
                    <div
                      className="closes-label"
                      style={{ color: "var(--gold)" }}
                    >
                      NEXT ROUND STARTS IN
                    </div>
                    <div className="timer-row" style={{ opacity: 0.85 }}>
                      <div className="timer-block">
                        <span
                          className="timer-digit"
                          style={{ color: "var(--gold)", fontSize: 32 }}
                        >
                          {upcomingMins}
                        </span>
                        <span className="timer-unit">MIN</span>
                      </div>
                      <span className="timer-colon" style={{ fontSize: 26 }}>
                        :
                      </span>
                      <div className="timer-block">
                        <span
                          className="timer-digit"
                          style={{ color: "var(--gold)", fontSize: 32 }}
                        >
                          {upcomingSecs}
                        </span>
                        <span className="timer-unit">SEC</span>
                      </div>
                    </div>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        background: "rgba(255,215,0,0.08)",
                        border: "1px solid rgba(255,215,0,0.25)",
                        borderRadius: 20,
                        padding: "5px 12px",
                        marginTop: 4,
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background: "var(--gold)",
                          display: "inline-block",
                          animation: "liveDotPulse 1.4s ease-in-out infinite",
                        }}
                      />
                      <span
                        style={{
                          fontFamily: "var(--font-d)",
                          fontSize: 9,
                          color: "var(--gold)",
                          letterSpacing: 1,
                        }}
                      >
                        WAITING FOR ROUND TO START
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="closes-label">ROUND CLOSES IN</div>
                    <div className="timer-row" ref={timerRowRef}>
                      <div className="timer-block">
                        <span className="timer-digit" ref={minsRef}>
                          00
                        </span>
                        <span className="timer-unit">MIN</span>
                      </div>
                      <span className="timer-colon">:</span>
                      <div className="timer-block">
                        <span className="timer-digit" ref={secsRef}>
                          00
                        </span>
                        <span className="timer-unit">SEC</span>
                      </div>
                    </div>
                  </>
                )}

                <div className="price-section">
                  <div className="price-lbl">BTC LIVE PRICE</div>
                  <div className="price-val">
                    {formatBtcPrice(liveBtcPrice)}
                    <span className="price-cur"> USDT</span>
                  </div>
                  <div className="change-row">
                    <span className="change-lbl">24H</span>
                    <span className={change.up ? "change-up" : "change-dn"}>
                      {change.up ? "+" : "-"}
                      {change.val} ({change.pct}%) {change.up ? "▲" : "▼"}
                    </span>
                  </div>
                </div>

                <div style={{ marginTop: 10 }}>
                  <div className="price-lbl">POOL TOTAL</div>
                  <div
                    style={{
                      fontFamily: "var(--font-m)",
                      fontSize: 13,
                      color: "var(--gold)",
                      fontWeight: 700,
                    }}
                  >
                    ${parseFloat(poolTotal).toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="round-right">
                <Link href="/how-it-works" className="how-btn">
                  ▶ How it works?
                </Link>
                <div className="hero-img-wrap"> 
                  <div className="hero-ring-1" /> 
                  <div className="hero-ring-2" /> 
                  <div className="hero-ring-3" /> 
                  <div className="hero-glow-blob" /> 
                  <span className="pdot pdot-1" /> 
                  <span className="pdot pdot-2" /> 
                  <span className="pdot pdot-3" /> 
                  <span className="pdot pdot-4" /> 
                  <img src={BTC_IMAGE_URL} alt="CoinPool X" className="hero-img" draggable={false} /> 
                  </div>
                <div className="btc-price-badge">
                  <span className="btc-badge-val">
                    ${formatBtcPrice(liveBtcPrice)}
                  </span>
                  <span className="btc-badge-cur">USDT</span>
                </div>
               <SparkChart onPriceUpdate={handlePriceUpdate} />
              </div>
            </div>
          </div>

                    {/* ── CHECK RESULT BUTTON ── */}
          {/* ── CHECK RESULT BUTTON — only shows when round is closed ── */}
          {roundClosed && !isUpcoming && (
            <button
              className="check-result-btn"
              onClick={handleCheckResult}
              disabled={checkResultLoading || !currentRoundId}
            >
              <div className="confirm-btn-glow" />
              <span style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 10 }}>
                {checkResultLoading ? "CHECKING..." : "🎯 CHECK RESULT"}
              </span>
            </button>
          )}

          {/* ── STATS ROW ── */}
          <div className="stats-row">
            <div className="stat-card" style={{ "--stat-color": "#FFD700" }}>
              <span className="stat-icon">💰</span>
              <span className="stat-val">
                {/* ${parseFloat(roundBetsPool).toFixed(2)} */}
                 ${parseFloat(dashboardData?.latest_round_pool_amount ?? roundBetsPool).toFixed(2)}
              </span>
              <span className="stat-lbl">PRIZE POOL</span>
            </div>
            <div className="stat-card" style={{ "--stat-color": "#00D4FF" }}>
              <span className="stat-icon">👥</span>
              <span className="stat-val"> {dashboardData?.total_active_users ?? "—"}</span>
              <span className="stat-lbl">ACTIVE PLAYERS</span>
            </div>
            <div className="stat-card" style={{ "--stat-color": "#00FFB2" }}>
              <span className="stat-icon">🏆</span>
              <span className="stat-val">80%</span>
              <span className="stat-lbl">POOL SHARE</span>
            </div>
          </div>

          {/* ── WINNING NUMBER FLASH BANNER ── */}
          {showWinningNumber && winningNumber && (
            <div className="winning-number-banner">
              <div className="wnb-inner">
                <div className="wnb-label">🎯 ROUND CLOSED — WINNING PRICE</div>
                <div className="wnb-price">
                  <span className="wnb-val">
                    ${formatBtcPrice(winningNumber)}
                  </span>
                  <span className="wnb-cur">USDT</span>
                </div>
                <div className="wnb-sub">
                  Last digit:{" "}
                  <span className="wnb-digit">
                    {Math.floor(winningNumber) % 10}
                  </span>
                  &nbsp;·&nbsp;
                  {Math.floor(winningNumber) % 10 >= 5 ? (
                    <span className="wnb-tag-high">HIGH</span>
                  ) : (
                    <span className="wnb-tag-low">LOW</span>
                  )}
                  &nbsp;·&nbsp;
                  {Math.floor(winningNumber) % 2 === 0 ? (
                    <span className="wnb-tag-even">EVEN</span>
                  ) : (
                    <span className="wnb-tag-odd">ODD</span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ── BET AMOUNT CARD ── */}
          <div className="section-label" style={{ marginTop: 6 }}>
            <div className="section-line" />
            <span className="section-text">BET AMOUNT</span>
            <div className="section-line" />
          </div>

          <div className="amount-card">
            <div className="amount-header">
              <span className="amount-label">BET AMOUNT</span>
              <span
                style={{
                  fontFamily: "var(--font-m)",
                  fontSize: 10,
                  color: "var(--text-muted)",
                }}
              >
                FIXED PER ROUND
              </span>
            </div>
            <div className="amount-fixed-display">
              <div className="amount-fixed-left">
                <span className="amount-fixed-icon">$</span>
                <span className="amount-fixed-val">
                  {amountLoaded ? amount : "—"}
                </span>
                <span className="amount-fixed-cur">USDT</span>
              </div>
              <div className="amount-fixed-badge">
                {amountLoaded ? "SET BY ROUND" : "ROUND"}
              </div>
            </div>
            <div className="amount-fixed-note">
              ⚡ This round's bet amount is fixed at{" "}
              <strong style={{ color: "var(--gold)" }}>
                ${amountLoaded ? amount : "—"} USDT
              </strong>{" "}
              per prediction
            </div>
          </div>

          {/* ── MAKE YOUR PREDICTION ── */}
          <div className="section-label">
            <div className="section-line" />
            <span className="section-text">MAKE YOUR PREDICTION</span>
            <div className="section-line" />
          </div>

          {/* PRED 1 */}
          <div className="pred-card" style={{ "--pc": "#FFD700" }}>
            <div className="pred-card-glow" />
            <div className="pred-header">
              <div
                className="pred-num"
                style={{
                  background: "linear-gradient(135deg,#FFD700,#FF8C00)",
                }}
              >
                1
              </div>
              <div className="pred-info">
                <span className="pred-title">EXACT LAST DIGIT</span>
                <span className="pred-sub">
                  Pick the last digit of BTC closing price (0–9)
                </span>
              </div>
            </div>
            <div className="num-grid">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <button
                  key={n}
                  className={`num-btn ${exactNum === n ? "num-btn-active" : ""}`}
                  onClick={() => setExactNum(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          {/* PRED 2 */}
          <div className="pred-card" style={{ "--pc": "#4A90D9" }}>
            <div className="pred-card-glow" />
            <div className="pred-header">
              <div
                className="pred-num"
                style={{
                  background: "linear-gradient(135deg,#4A90D9,#0062FF)",
                }}
              >
                2
              </div>
              <div className="pred-info">
                <span className="pred-title">HIGH / LOW</span>
                <span className="pred-sub">
                  Last digit 5–9 = High · 1–4 = Low
                </span>
              </div>
            </div>
            <div className="toggle-row">
              {[
                { id: "big", label: "HIGH 📈", tc: "rgba(74,144,217,0.75)" },
                { id: "small", label: "LOW  📉", tc: "rgba(255,77,109,0.75)" },
              ].map((o) => (
                <button
                  key={o.id}
                  className={`toggle-btn ${bigSmall === o.id ? "toggle-btn-active" : ""}`}
                  style={{ "--tc": o.tc }}
                  onClick={() => setBigSmall(o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* PRED 3 */}
          <div className="pred-card" style={{ "--pc": "#00D4FF" }}>
            <div className="pred-card-glow" />
            <div className="pred-header">
              <div
                className="pred-num"
                style={{
                  background: "linear-gradient(135deg,#00D4FF,#0062FF)",
                }}
              >
                3
              </div>
              <div className="pred-info">
                <span className="pred-title">ODD / EVEN</span>
                <span className="pred-sub">Last digit — odd or even?</span>
              </div>
            </div>
            <div className="toggle-row">
              {[
                { id: "odd", label: "ODD 🎯", tc: "rgba(0,212,255,0.75)" },
                { id: "even", label: "EVEN 🎰", tc: "rgba(255,215,0,0.75)" },
              ].map((o) => (
                <button
                  key={o.id}
                  className={`toggle-btn ${oddEven === o.id ? "toggle-btn-active" : ""}`}
                  style={{ "--tc": o.tc }}
                  onClick={() => setOddEven(o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* PRED 4 */}
          <div className="pred-card" style={{ "--pc": "#00FFB2" }}>
            <div className="pred-card-glow" />
            <div className="pred-header">
              <div
                className="pred-num"
                style={{
                  background: "linear-gradient(135deg,#00FFB2,#00A060)",
                }}
              >
                4
              </div>
              <div className="pred-info">
                <span className="pred-title">RISE / FALL</span>
                <span className="pred-sub">
                  Will BTC close higher or lower than prev slot?
                </span>
              </div>
            </div>
            <div className="toggle-row">
              {[
                { id: "rise", label: "🚀 RISE", tc: "rgba(0,255,178,0.75)" },
                { id: "fall", label: "💥 FALL", tc: "rgba(255,77,109,0.75)" },
              ].map((o) => (
                <button
                  key={o.id}
                  className={`toggle-btn ${riseFall === o.id ? "toggle-btn-active" : ""}`}
                  style={{ "--tc": o.tc }}
                  onClick={() => setRiseFall(o.id)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* Round closed banner */}
          {roundClosed && !isUpcoming && (
            <div
              style={{
                background: "rgba(255,77,109,0.1)",
                border: "1px solid rgba(255,77,109,0.3)",
                borderRadius: 60,
                padding: "12px 16px",
                textAlign: "center",
                fontSize: 13,
                color: "#FF4D6D",
                fontWeight: 700,
                letterSpacing: 0.5,
                marginBottom: 10,
              }}
            >
              🔒 ROUND CLOSED — New round loading in 5 seconds...
            </div>
          )}

          {/* Upcoming / waiting banner */}
          {isUpcoming && (
            <div
              style={{
                background: "rgba(255,215,0,0.07)",
                border: "1px solid rgba(255,215,0,0.25)",
                borderRadius: 60,
                padding: "12px 16px",
                textAlign: "center",
                fontSize: 13,
                color: "var(--gold)",
                fontWeight: 700,
                letterSpacing: 0.5,
                marginBottom: 10,
              }}
            >
              ⏳ ROUND STARTS IN {upcomingMins}:{upcomingSecs} — Get ready!
            </div>
          )}

          {/* ── CONFIRM BUTTON ── */}
          <button
            onClick={handlePlaceBet}
            className={`confirm-btn ${betDisabled ? "confirm-disabled" : ""} ${betPlaced && !betLoading ? "confirm-bet-placed" : ""}`}
            disabled={betDisabled}
          >
            <div className="confirm-btn-glow" />
            <span style={{ position: "relative", zIndex: 1 }}>
              {betLoading
                ? "PLACING BET..."
                : betSuccess
                  ? "✓ BET PLACED SUCCESSFULLY!"
                  : betPlaced
                    ? "🔒 BET LOCKED — WAITING FOR NEXT ROUND"
                    : isUpcoming
                      ? `⏳ OPENS IN ${upcomingMins}:${upcomingSecs}`
                      : `CONFIRM PREDICTION · $${amountLoaded ? amount : "—"}`}
            </span>
            {!betSuccess && !betLoading && !betPlaced && !isUpcoming && (
              <span
                style={{
                  position: "relative",
                  zIndex: 1,
                  fontSize: 18,
                  fontWeight: 900,
                }}
              >
                →
              </span>
            )}
          </button>



          {/* ── PRIZE DISTRIBUTION ── */}
          <div className="section-label" style={{ marginTop: 6 }}>
            <div className="section-line" />
            <span className="section-text">PRIZE DISTRIBUTION</span>
            <div className="section-line" />
          </div>

          <div className="prize-card">
            <div className="pred-header" style={{ marginBottom: 4 }}>
              <div
                className="pred-num"
                style={{
                  background: "linear-gradient(135deg,#FFD700,#FF8C00)",
                }}
              >
                💰
              </div>
              <div className="pred-info">
                <span className="pred-title">HOW WINNINGS ARE SPLIT</span>
                <span className="pred-sub">
                  Automated after result confirmation
                </span>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "rgba(255,215,0,0.04)",
                border: "1px solid rgba(255,215,0,0.1)",
                borderRadius: 10,
                padding: "8px 14px",
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                  fontWeight: 600,
                }}
              >
                TOTAL POOL
              </span>
              <span
                style={{
                  fontFamily: "var(--font-d)",
                  fontSize: 14,
                  color: "var(--gold)",
                  fontWeight: 700,
                }}
              >
                ${parseFloat(poolTotal).toFixed(2)}
              </span>
            </div>
            <div className="prize-row">
              <div className="prize-item">
                <div className="prize-pct">80%</div>
                <div className="prize-lbl">WINNERS</div>
                <div
                  style={{
                    fontSize: 9,
                    color: "var(--text-muted)",
                    marginTop: 4,
                    letterSpacing: 0.3,
                  }}
                >
                  Shared by correct predictors
                </div>
              </div>
              <div className="prize-item">
                <div
                  className="prize-pct"
                  style={{
                    color: "var(--cyan)",
                    textShadow: "0 0 12px rgba(0,212,255,0.4)",
                  }}
                >
                  15%
                </div>
                <div className="prize-lbl">PLATFORM</div>
                <div
                  style={{
                    fontSize: 9,
                    color: "var(--text-muted)",
                    marginTop: 4,
                    letterSpacing: 0.3,
                  }}
                >
                  Maintenance & ops
                </div>
              </div>
              <div className="prize-item">
                <div
                  className="prize-pct"
                  style={{
                    color: "var(--green)",
                    textShadow: "0 0 12px rgba(0,255,178,0.4)",
                  }}
                >
                  5%
                </div>
                <div className="prize-lbl">REFERRAL</div>
                <div
                  style={{
                    fontSize: 9,
                    color: "var(--text-muted)",
                    marginTop: 4,
                    letterSpacing: 0.3,
                  }}
                >
                  Referrer bonus
                </div>
              </div>
            </div>
            <div
              style={{
                marginTop: 12,
                background: "rgba(0,255,178,0.04)",
                border: "1px solid rgba(0,255,178,0.12)",
                borderRadius: 10,
                padding: "10px 14px",
                display: "flex",
                gap: 10,
                alignItems: "flex-start",
              }}
            >
              <span style={{ fontSize: 16 }}>💡</span>
              <span
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                  lineHeight: 1.6,
                }}
              >
                The more predictions you get right, the higher your share of the
                80% prize pool. All 4 correct = maximum reward!
              </span>
            </div>
          </div>

          {/* ── MY BETS ── */}
          <div className="section-label" style={{ marginTop: 6 }}>
            <div className="section-line" />
            <span className="section-text">MY BETS</span>
            <div className="section-line" />
          </div>

          <div className="lb-card" style={{ marginBottom: 14 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-d)",
                  fontSize: 10,
                  color: "var(--cyan)",
                  letterSpacing: 1,
                }}
              >
                YOUR HISTORY
              </span>
              <span
                style={{
                  fontFamily: "var(--font-m)",
                  fontSize: 11,
                  color: "var(--gold)",
                }}
              >
                {myBetsTotal} TOTAL
              </span>
            </div>
            {myBets.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "20px 0",
                  color: "var(--text-muted)",
                  fontSize: 12,
                }}
              >
                No bets placed yet
              </div>
            )}
            {myBets.map((bet) => {
              const isWin = parseFloat(bet.win_amount) > 0;
              const isLoss = parseFloat(bet.loss_amount) > 0;
              const isPending = !isWin && !isLoss;
              return (
                <div key={bet.id} className="lb-row">
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                      minWidth: 36,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--font-d)",
                        fontSize: 8,
                        color: "var(--text-muted)",
                        letterSpacing: 0.5,
                      }}
                    >
                      RND
                    </span>
                    <span
                      style={{
                        fontFamily: "var(--font-m)",
                        fontSize: 12,
                        color: "var(--cyan)",
                        fontWeight: 700,
                      }}
                    >
                      #{bet.round_id}
                    </span>
                  </div>
                  <div className="lb-info">
                    <div className="lb-streak">
                      Digit: {bet.question_1_ans} &middot;{" "}
                      {bet.question_2_ans === 0 ? "HIGH" : "LOW"} &middot;{" "}
                      {bet.question_3_ans === 0 ? "ODD" : "EVEN"} &middot;{" "}
                      {bet.question_4_ans === 0 ? "RISE" : "FALL"}
                    </div>
                    <div
                      style={{
                        fontSize: 9,
                        color: "var(--text-muted)",
                        marginTop: 2,
                      }}
                    >
                      {new Date(bet.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontFamily: "var(--font-m)",
                        fontSize: 12,
                        color: "var(--gold)",
                      }}
                    >
                      ${parseFloat(bet.amount).toFixed(2)}
                    </div>
                    {isWin && (
                      <div
                        style={{
                          fontFamily: "var(--font-m)",
                          fontSize: 11,
                          color: "var(--green)",
                          fontWeight: 700,
                        }}
                      >
                        +${parseFloat(bet.win_amount).toFixed(2)}
                      </div>
                    )}
                    {isLoss && !isWin && (
                      <div
                        style={{
                          fontFamily: "var(--font-m)",
                          fontSize: 11,
                          color: "var(--red)",
                        }}
                      >
                        -${parseFloat(bet.loss_amount).toFixed(2)}
                      </div>
                    )}
                    {isPending && (
                      <div
                        style={{
                          fontSize: 9,
                          color: "var(--text-muted)",
                          marginTop: 2,
                        }}
                      >
                        PENDING
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* ── ROUND PARTICIPANTS ── */}
          <div className="section-label" style={{ marginTop: 6 }}>
            <div className="section-line" />
            <span className="section-text">ROUND PARTICIPANTS</span>
            <div className="section-line" />
          </div>

          <div className="lb-card" style={{ marginBottom: 14 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-d)",
                  fontSize: 10,
                  color: "var(--cyan)",
                  letterSpacing: 1,
                }}
              >
                {currentRoundId
                  ? "ROUND " + String(currentRoundId).padStart(6, "0")
                  : "ROUND 000000"}
              </span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span
                  style={{
                    fontFamily: "var(--font-m)",
                    fontSize: 11,
                    color: "var(--gold)",
                  }}
                >
                  {roundBets.length} BETS
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-m)",
                    fontSize: 10,
                    color: "var(--green)",
                    background: "rgba(0,255,178,0.07)",
                    border: "1px solid rgba(0,255,178,0.15)",
                    borderRadius: 6,
                    padding: "2px 8px",
                  }}
                >
                  Pool ${parseFloat(roundBetsPool).toFixed(2)}
                </span>
              </div>
            </div>
            {betsLoading && (
              <div
                style={{
                  textAlign: "center",
                  padding: "20px 0",
                  color: "var(--text-muted)",
                  fontSize: 12,
                }}
              >
                Loading...
              </div>
            )}
            {!betsLoading && roundBets.length === 0 && (
              <div
                style={{
                  textAlign: "center",
                  padding: "20px 0",
                  color: "var(--text-muted)",
                  fontSize: 12,
                }}
              >
                No participants yet
              </div>
            )}
            {!betsLoading &&
              roundBets.map((bet, i) => (
                <div key={bet.id} className="lb-row">
                  <span
                    className={`lb-rank ${i < 3 ? `rank-${i + 1}` : "rank-n"}`}
                  >
                    {i < 3 ? RANK_ICONS[i] : `#${i + 1}`}
                  </span>
                  <div className="lb-avatar">
                    {bet.user?.name
                      ? bet.user.name.charAt(0).toUpperCase()
                      : "?"}
                  </div>
                  <div className="lb-info">
                    <div className="lb-name">
                      {bet.user?.name || "Anonymous"}
                    </div>
                    <div className="lb-streak">
                      Digit: {bet.question_1_ans} &middot;{" "}
                      {bet.question_2_ans === 0 ? "HIGH" : "LOW"} &middot;{" "}
                      {bet.question_3_ans === 0 ? "ODD" : "EVEN"} &middot;{" "}
                      {bet.question_4_ans === 0 ? "RISE" : "FALL"}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div
                      style={{
                        fontFamily: "var(--font-m)",
                        fontSize: 12,
                        color: "var(--gold)",
                      }}
                    >
                      ${parseFloat(bet.amount).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
          </div>

          <div className="warning-row">
            <span className="warning-icon">⚠</span>
            <span className="warning-text">
              Complete all 4 predictions before confirming
            </span>
          </div>

          <div style={{ height: 8 }} />
        </main>
      </div>
    </div>
  );
}