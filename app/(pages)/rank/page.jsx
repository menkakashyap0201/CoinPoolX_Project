"use client";
import { useState, useEffect } from "react";
import { FiHome, FiBell, FiPlus, FiUser } from "react-icons/fi";
import { FaChartBar, FaTrophy, FaWallet, FaBitcoin } from "react-icons/fa";
import "./rank.css";
import BottomNav from "../components/BottomNav";
const LEADERBOARD = [
  { rank: 1, emoji: "🦁", name: "CryptoKing99", streak: "12 win streak", amt: "+1,840 USDT", vip: "DIAMOND", acc: 92 },
  { rank: 2, emoji: "🐯", name: "PredictorX",   streak: "8 win streak",  amt: "+920 USDT",  vip: "GOLD",    acc: 84 },
  { rank: 3, emoji: "🦊", name: "BullRunner",   streak: "5 win streak",  amt: "+640 USDT",  vip: "SILVER",  acc: 76 },
  { rank: 4, emoji: "🐺", name: "MarketWizard", streak: "3 win streak",  amt: "+380 USDT",  vip: null,      acc: 68 },
  { rank: 5, emoji: "🦅", name: "SatoshiPro",   streak: "2 win streak",  amt: "+210 USDT",  vip: null,      acc: 61 },
  { rank: 6, emoji: "🐉", name: "ChainMaster",  streak: "1 win streak",  amt: "+140 USDT",  vip: null,      acc: 55 },
];

const VIP_TIERS = [
  { icon: "💎", name: "DIAMOND", req: "50+ consecutive wins", color: "#00D4FF", badge: "EXCLUSIVE" },
  { icon: "🥇", name: "GOLD",    req: "25+ consecutive wins", color: "#FFD700", badge: "PREMIUM"   },
  { icon: "🥈", name: "SILVER",  req: "10+ consecutive wins", color: "#C0C0C0", badge: "ADVANCED"  },
  { icon: "🥉", name: "BRONZE",  req: "5+ consecutive wins",  color: "#CD7F32", badge: "STARTER"   },
];

const PODIUM_ORDER = [LEADERBOARD[1], LEADERBOARD[0], LEADERBOARD[2]];

// const NAV_ITEMS = [
//   { id: "home",        label: "HOME",    Icon: FiHome     },
//   { id: "predict",     label: "PREDICT", Icon: FaChartBar },
//   { id: "leaderboard", label: "RANK",    Icon: FaTrophy   },
//   { id: "wallet",      label: "WALLET",  Icon: FaWallet   },
//   { id: "profile",     label: "PROFILE", Icon: FiUser     },
// ];

function Skel({ w = "100%", h = 14, r = 8, mt = 0 }) {
  return <div className="lb-skel" style={{ width: w, height: h, borderRadius: r, marginTop: mt }} />;
}

export default function LeaderboardPage() {
  const [loading, setLoading] = useState(true);
  const [tab, setTab]         = useState("leaderboard");

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1800);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="lb-outer">
      <div className="lb-bg-grid" />
      <div className="lb-bg-orb lb-orb1" />
      <div className="lb-bg-orb lb-orb2" />

      <div className="lb-phone">

        

        {/* ─── MAIN SCROLL ─── */}
        <main className="lb-main">

          {/* Stats */}
          <div className="lb-stats-row">
            {loading ? [0,1,2].map(i => (
              <div key={i} className="lb-stat-card">
                <Skel w={28} h={28} r={6} />
                <Skel w="60%" h={16} r={6} mt={6} />
                <Skel w="80%" h={9}  r={4} mt={4} />
              </div>
            )) : (
              <>
                <div className="lb-stat-card" style={{"--sc":"#FFD700"}}>
                  <span className="lb-stat-icon">🏆</span>
                  <span className="lb-stat-val">$1.8K</span>
                  <span className="lb-stat-lbl">TOP WINNER</span>
                </div>
                <div className="lb-stat-card" style={{"--sc":"#00D4FF"}}>
                  <span className="lb-stat-icon">🎯</span>
                  <span className="lb-stat-val">68%</span>
                  <span className="lb-stat-lbl">AVG ACCURACY</span>
                </div>
                <div className="lb-stat-card" style={{"--sc":"#00FFB2"}}>
                  <span className="lb-stat-icon">⚡</span>
                  <span className="lb-stat-val">12</span>
                  <span className="lb-stat-lbl">BEST STREAK</span>
                </div>
              </>
            )}
          </div>

          {/* My Rank */}
          {loading ? (
            <div className="lb-my-rank">
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                <Skel w={54} h={26} r={8} /><Skel w={46} h={9} r={4} />
              </div>
              <div style={{flex:1}}>
                <Skel w="70%" h={12} r={5} />
                <Skel w="90%" h={9}  r={4} mt={6} />
                <Skel w="100%" h={5} r={3} mt={10} />
              </div>
            </div>
          ) : (
            <div className="lb-my-rank">
              <div className="lb-my-badge">
                <span className="lb-my-num">#42</span>
                <span className="lb-my-lbl">YOUR RANK</span>
              </div>
              <div className="lb-my-info">
                <div className="lb-my-title">YOU · YourName</div>
                <div className="lb-my-sub">3 wins · BRONZE tier · +$60 today</div>
                <div className="lb-my-progress">
                  <div className="lb-my-prog-labels">
                    <span>SILVER in 7 wins</span><span>3 / 10</span>
                  </div>
                  <div className="lb-bar-outer">
                    <div className="lb-bar-inner" style={{width:"30%"}} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section: Top 3 Podium */}
          <div className="lb-sec-label">
            <div className="lb-sec-line"/><span className="lb-sec-txt">TOP 3 PODIUM</span><div className="lb-sec-line"/>
          </div>

          <div className="lb-podium-wrap">
            {loading ? (
              <>
                {[{w:98,h:86},{w:98,h:108},{w:98,h:68}].map((s,i)=>(
                  <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6}}>
                    <Skel w={50} h={50} r={999}/><Skel w={s.w} h={s.h} r={14}/>
                  </div>
                ))}
              </>
            ) : PODIUM_ORDER.map(p => {
              const col = {1:"#FFD700",2:"#C0C0C0",3:"#CD7F32"}[p.rank];
              return (
                <div key={p.rank} className={`lb-podium-item lb-podium-${p.rank}`}>
                  <div className="lb-podium-avatar" style={{"--av-glow":`${col}55`,"--av-border":`${col}55`}}>
                    {p.rank===1 && <span className="lb-crown">👑</span>}
                    {p.emoji}
                  </div>
                  <div className="lb-podium-block" style={{"--pb-line":col,"--pb-color":col}}>
                    <span className="lb-pod-num">{p.rank}</span>
                    <span className="lb-pod-name">{p.name}</span>
                    <span className="lb-pod-streak">{p.streak}</span>
                    <span className="lb-pod-amt">{p.amt}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Section: Full Rankings */}
          <div className="lb-sec-label">
            <div className="lb-sec-line"/><span className="lb-sec-txt">FULL RANKINGS</span><div className="lb-sec-line"/>
          </div>

          <div className="lb-table-card">
            {loading ? [0,1,2,3,4,5].map(i=>(
              <div key={i} className="lb-table-row">
                <Skel w={26} h={26} r={6}/>
                <Skel w={32} h={32} r={999}/>
                <div style={{flex:1}}><Skel w="55%" h={12} r={5}/><Skel w="40%" h={9} r={4} mt={5}/></div>
                <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:4}}>
                  <Skel w={76} h={12} r={5}/><Skel w={50} h={4} r={2}/>
                </div>
              </div>
            )) : LEADERBOARD.map(p=>(
              <div key={p.rank} className="lb-table-row">
                <span className={`lb-trank rank-${p.rank<=3?p.rank:"n"}`}>
                  {p.rank===1?"🥇":p.rank===2?"🥈":p.rank===3?"🥉":`#${p.rank}`}
                </span>
                <div className="lb-tavatar">{p.emoji}</div>
                <div className="lb-tinfo">
                  <div className="lb-tname-row">
                    <span className="lb-tname">{p.name}</span>
                    {p.vip==="DIAMOND"&&<span className="lb-tvip lb-tvip--cyan">💎 {p.vip}</span>}
                    {p.vip==="GOLD"   &&<span className="lb-tvip lb-tvip--gold">⭐ {p.vip}</span>}
                    {p.vip==="SILVER" &&<span className="lb-tvip lb-tvip--silver">🥈 {p.vip}</span>}
                  </div>
                  <span className="lb-tstreak">{p.streak}</span>
                </div>
                <div className="lb-tacc-wrap">
                  <span className="lb-tamt">{p.amt}</span>
                  <div className="lb-tacc-outer"><div className="lb-tacc-inner" style={{width:`${p.acc}%`}}/></div>
                </div>
              </div>
            ))}
          </div>

          {/* Section: VIP Tiers */}
          <div className="lb-sec-label">
            <div className="lb-sec-line"/><span className="lb-sec-txt">VIP TIERS</span><div className="lb-sec-line"/>
          </div>

          <div className="lb-vip-card">
            {loading ? [0,1,2,3].map(i=>(
              <div key={i} className="lb-vip-row">
                <Skel w={36} h={36} r={10}/>
                <div style={{flex:1}}><Skel w="50%" h={11} r={5}/><Skel w="75%" h={9} r={4} mt={5}/></div>
                <Skel w={62} h={26} r={6}/>
              </div>
            )) : VIP_TIERS.map((v,i)=>(
              <div key={i} className="lb-vip-row">
                <div className="lb-vip-icon" style={{borderColor:`${v.color}30`,background:`${v.color}08`}}>{v.icon}</div>
                <div className="lb-vip-info">
                  <div className="lb-vip-name" style={{color:v.color,textShadow:`0 0 10px ${v.color}50`}}>{v.name}</div>
                  <div className="lb-vip-req">{v.req}</div>
                </div>
                <div className="lb-vip-badge" style={{color:v.color,background:`${v.color}15`,border:`1px solid ${v.color}30`}}>{v.badge}</div>
              </div>
            ))}
          </div>

          <div style={{height:8}}/>
        </main>

        {/* ─── BOTTOM NAV ─── */}
        {/* <nav className="lb-bottom-nav">
          {NAV_ITEMS.map(({id,label,Icon})=>(
            <button key={id} className={`lb-nav-item ${tab===id?"lb-nav-active":""}`} onClick={()=>setTab(id)}>
              <Icon size={20} color={tab===id?"var(--lb-gold)":"var(--lb-text-muted)"}/>
              <span className="lb-nav-label">{label}</span>
              {tab===id&&<div className="lb-nav-dot"/>}
            </button>
          ))}
        </nav> */}
       
      </div>
    </div>
  );
}