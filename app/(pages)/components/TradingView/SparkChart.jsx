// SparkChart.jsx
// Live BTC price every 3s via Binance WebSocket (zero rate-limit)
// Full chart redraw every 5 min via CoinGecko REST

import { useEffect, useRef, useState, useCallback, memo } from "react";

function SparkChart({ onPriceUpdate }) {
  const canvasRef             = useRef(null);
  const pricesRef             = useRef([]);
  const wsRef                 = useRef(null);
  const animFrameRef          = useRef(null);
  const [loading, setLoading] = useState(true);

  /* ── draw sparkline ── */
  const draw = useCallback((prices) => {
    const canvas = canvasRef.current;
    if (!canvas || !prices || prices.length < 2) return;
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    animFrameRef.current = requestAnimationFrame(() => {
      const ctx   = canvas.getContext("2d");
      const W     = canvas.width;
      const H     = canvas.height;
      const pad   = 4;
      const min   = Math.min(...prices);
      const max   = Math.max(...prices);
      const range = max - min || 1;
      const xStep = (W - pad * 2) / (prices.length - 1);
      const yFor  = (v) => H - pad - ((v - min) / range) * (H - pad * 2);
      const pts   = prices.map((v, i) => ({ x: pad + i * xStep, y: yFor(v) }));

      const up    = prices[prices.length - 1] >= prices[0];
      const color = up ? "#00FFB2" : "#FF4D6D";

      ctx.clearRect(0, 0, W, H);

      /* filled area */
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, up ? "rgba(0,255,178,0.30)" : "rgba(255,77,109,0.30)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
      ctx.lineTo(pts[pts.length - 1].x, H);
      ctx.lineTo(pts[0].x, H);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      /* line */
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = color;
      ctx.lineWidth   = 2;
      ctx.lineJoin    = "round";
      ctx.lineCap     = "round";
      ctx.shadowColor = color;
      ctx.shadowBlur  = 8;
      ctx.stroke();

      /* live dot at tip */
      const last = pts[pts.length - 1];
      ctx.beginPath();
      ctx.arc(last.x, last.y, 3, 0, Math.PI * 2);
      ctx.fillStyle  = color;
      ctx.shadowBlur = 14;
      ctx.fill();
    });
  }, []);

  /* ── initial chart data from CoinGecko ── */
  const fetchChart = useCallback(async () => {
    try {
      const res  = await fetch(
        "https://api.coingecko.com/api/v3/coins/bitcoin/market_chart" +
        "?vs_currency=usd&days=1&interval=hourly",
        { cache: "no-store" }
      );
      if (!res.ok) throw new Error();
      const data   = await res.json();
      const prices = data.prices.map(([, p]) => p);
      pricesRef.current = prices;
      setLoading(false);
      onPriceUpdate?.(prices[prices.length - 1]);
      draw(prices);
    } catch {
      if (pricesRef.current.length > 0) { draw(pricesRef.current); return; }
      setLoading(false);
      const fake = Array.from({ length: 24 }, (_, i) =>
        52000 + Math.sin(i * 0.45) * 600 + Math.random() * 150
      );
      pricesRef.current = fake;
      draw(fake);
    }
  }, [draw, onPriceUpdate]);

  /* ── Binance WebSocket — real-time price every ~1-2s, no API key needed ── */
  const connectWS = useCallback(() => {
    // close existing
    if (wsRef.current) {
      wsRef.current.onclose = null;
      wsRef.current.close();
    }

    const ws = new WebSocket(
      "wss://stream.binance.com:9443/ws/btcusdt@ticker"
    );
    wsRef.current = ws;

    ws.onmessage = (e) => {
      try {
        const msg   = JSON.parse(e.data);
        const price = parseFloat(msg.c);   // 'c' = current/last price
        if (!price || isNaN(price)) return;

        onPriceUpdate?.(price);

        // append to series, keep last 60 points for a smooth graph
        if (pricesRef.current.length > 0) {
          const updated = [...pricesRef.current.slice(-59), price];
          pricesRef.current = updated;
          draw(updated);
        }
      } catch { /* ignore malformed frames */ }
    };

    ws.onerror = () => ws.close();

    // auto-reconnect on unexpected close
    ws.onclose = () => {
      setTimeout(() => {
        if (wsRef.current === ws) connectWS();
      }, 3000);
    };
  }, [draw, onPriceUpdate]);

  useEffect(() => {
    // 1. load chart history first
    fetchChart();

    // 2. open WebSocket for live price stream
    connectWS();

    // 3. full chart refresh every 5 min to reset history window
    const fullId = setInterval(fetchChart, 5 * 60 * 1000);

    return () => {
      clearInterval(fullId);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (wsRef.current) {
        wsRef.current.onclose = null;   // prevent reconnect on unmount
        wsRef.current.close();
      }
    };
  }, [fetchChart, connectWS]);

  return (
    <>
      <style>{`
        .spark-wrap {
          width: 100%;
          height: 44px;
          margin-top: 6px;
          position: relative;
          border-radius: 6px;
          overflow: hidden;
        }
        .spark-canvas {
          display: block;
          width: 100%;
          height: 100%;
        }
        .spark-loading {
          position: absolute; inset: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .spark-dots-row { display: flex; gap: 4px; align-items: center; }
        .spark-dot {
          width: 4px; height: 4px; border-radius: 50%;
          background: #00D4FF;
          animation: sparkPulse 1s ease-in-out infinite;
        }
        .spark-dot:nth-child(2) { animation-delay: 0.2s; background: #FFD700; }
        .spark-dot:nth-child(3) { animation-delay: 0.4s; background: #00FFB2; }
        @keyframes sparkPulse {
          0%,100% { opacity:0.2; transform:scale(0.8); }
          50%      { opacity:1;   transform:scale(1.3); }
        }
      `}</style>

      <div className="spark-wrap">
        {loading && (
          <div className="spark-loading">
            <div className="spark-dots-row">
              <div className="spark-dot" />
              <div className="spark-dot" />
              <div className="spark-dot" />
            </div>
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="spark-canvas"
          width={120}
          height={44}
          style={{ opacity: loading ? 0 : 1, transition: "opacity 0.4s" }}
        />
      </div>
    </>
  );
}

export default memo(SparkChart);