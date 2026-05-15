import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { getStreakMultiplier } from '../utils/pointsEngine';

function initials(n){ return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(); }

export default function EmployeeDashboard({ user, employees, tasks, salaries, gracePts }) {
  const navigate = useNavigate();
  const me       = employees.find(e=>e._id===user._id) || employees[0];
  const mySal    = salaries[me._id] || { baseSalary:0, bonus:0, deductions:0, payPeriod:'N/A' };
  const myGrace  = (gracePts[me._id]||[]).reduce((a,g)=>a+g.amount,0);
  const myTasks  = tasks.filter(t=>t.assigneeId===me.id);
  const myReviewed = myTasks.filter(t=>t.status==='Reviewed');
  const net = mySal.baseSalary + mySal.bonus - mySal.deductions;
  
  const emps = employees.filter(e=>e.role==='employee');
  const rank = [...emps].sort((a,b)=>b.points-a.points).findIndex(e=>e._id===me._id)+1;
  const avgPts = emps.length ? Math.round(emps.reduce((a,e)=>a+e.points,0)/emps.length) : 0;
  const avgAtt = emps.length ? Math.round(emps.reduce((a,e)=>a+e.attendance,0)/emps.length) : 0;
  const { mult, label:streakLabel } = getStreakMultiplier(me.streak);

  const radarData = [
    { subject:'Points',    A: Math.min(me.points, 120), B: Math.min(avgPts, 120), fullMark:120 },
    { subject:'Attend.',   A: me.attendance, B: avgAtt, fullMark:100 },
    { subject:'Speed',     A: myReviewed.filter(t=>t.pointsBreakdown?.earlyCompletion).length > 0 ? 88 : 55, B:70, fullMark:100 },
    { subject:'Quality',   A: myReviewed.length ? Math.round(myReviewed.reduce((a,t)=>a+(t.reviewRating||3),0)/myReviewed.length)*20 : 60, B:70, fullMark:100 },
    { subject:'Streak',    A: Math.min(me.streak*10,100), B:30, fullMark:100 },
  ];

  const stats = [
    { label:'Total Points',   value:me.points,              icon:'⭐', color:'var(--primary)' },
    { label:'Current Streak', value:`${me.streak}×`,        icon:'🔥', color:'var(--amber)' },
    { label:'Team Rank',      value:`#${rank}`,             icon:'🏆', color:'var(--cyan)' },
    { label:'Grace Points',   value:`+${myGrace}`,          icon:'🎁', color:'var(--pink)' },
  ];

  const formatINR = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:24 }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:18 }}>
        <div style={{ width:62, height:62, borderRadius:18, background:me.avatarColor, color:'#fff', fontSize:22, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, boxShadow:`0 0 0 4px var(--surface), 0 0 0 6px ${me.avatarColor}44` }}>
          {initials(me.name)}
        </div>
        <div>
          <h1 className="page-title" style={{ marginBottom:4 }}>Hey, {me.name} 👋</h1>
          <div style={{ display:'flex', gap:12, alignItems:'center', flexWrap:'wrap' }}>
            <span style={{ color:'var(--muted)', fontSize:13 }}>{me.department} · Rank #{rank} of {emps.length}</span>
            {streakLabel && <div className="streak-badge">{streakLabel}</div>}
          </div>
        </div>
      </div>

      {/* Streak progress */}
      {me.streak > 0 && (
        <div className="card-glow" style={{ padding:'14px 20px', display:'flex', alignItems:'center', gap:20 }}>
          <div style={{ fontSize:28 }}>🔥</div>
          <div style={{ flex:1 }}>
            <div style={{ fontWeight:700, color:'var(--amber)', fontSize:14, marginBottom:4 }}>
              {me.streak}-Task Streak! {me.streak < 3 ? `${3-me.streak} more for +20% bonus` : me.streak < 5 ? `${5-me.streak} more for +35% bonus` : me.streak < 10 ? `${10-me.streak} more for +50% bonus` : '🏆 Maximum Streak Multiplier!'}
            </div>
            <div className="bar-track">
              <div className="bar-fill" style={{ width:`${Math.min(100,(me.streak/10)*100)}%`, background:'linear-gradient(90deg, var(--amber), var(--rose))' }} />
            </div>
          </div>
          <div style={{ fontWeight:900, color:'var(--amber)', fontSize:20 }}>×{mult.toFixed(2)}</div>
        </div>
      )}

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))', gap:14 }}>
        {stats.map(s=>(
          <div key={s.label} className="stat-card">
            <div style={{ width:40, height:40, borderRadius:10, background:`${s.color}18`, color:s.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, marginBottom:14 }}>{s.icon}</div>
            <div style={{ fontSize:30, fontWeight:900, color:s.color, letterSpacing:-1, marginBottom:3 }}>{s.value}</div>
            <div style={{ fontSize:12, color:'var(--muted)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
        {/* Radar */}
        <div className="card" style={{ padding:22 }}>
          <div className="section-title" style={{ marginBottom:4 }}>📡 Peer Comparison</div>
          <div style={{ fontSize:12, color:'var(--muted)', marginBottom:12 }}>You vs. team average</div>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill:'var(--muted)', fontSize:11 }} />
              <PolarRadiusAxis angle={30} domain={[0,120]} tick={false} axisLine={false} />
              <Radar name="You" dataKey="A" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} strokeWidth={2} />
              <Radar name="Average" dataKey="B" stroke="var(--muted)" fill="var(--faint)" fillOpacity={0.15} strokeWidth={1.5} />
              <Legend wrapperStyle={{ color:'var(--txt2)', fontSize:12 }} />
              <Tooltip contentStyle={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, color:'var(--txt)' }} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Salary breakdown */}
        <div className="card" style={{ padding:22 }}>
          <div className="section-title" style={{ marginBottom:18 }}>💰 Salary — {mySal.payPeriod}</div>
          {[
            { label:'Base Salary', value:mySal.baseSalary,  color:'var(--primary)', sign:'+' },
            { label:'Bonus',       value:mySal.bonus,        color:'var(--emerald)', sign:'+' },
            { label:'Deductions',  value:mySal.deductions,   color:'var(--rose)', sign:'-' },
          ].map(item=>(
            <div key={item.label} style={{ marginBottom:14 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:13, color:'var(--muted)' }}>{item.label}</span>
                <span style={{ fontSize:13, fontWeight:700, color:item.color }}>{item.sign}{formatINR(item.value)}</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width:`${Math.min(100,(item.value/100000)*100)}%`, background:item.color }} />
              </div>
            </div>
          ))}
          <div style={{ borderTop:'1px solid var(--border)', paddingTop:16, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ fontWeight:700, color:'var(--txt)' }}>Net Pay</span>
            <span style={{ fontSize:26, fontWeight:900, color:'var(--emerald)' }}>{formatINR(net)}</span>
          </div>
        </div>
      </div>

      {/* Tasks + recent reviews */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
        <div className="card" style={{ padding:22 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div className="section-title">✅ My Tasks</div>
            <button className="btn btn-ghost btn-sm" onClick={()=>navigate('/tasks')}>View all</button>
          </div>
          {myTasks.length === 0
            ? <div style={{ textAlign:'center', color:'var(--muted)', padding:'24px 0', fontSize:13 }}>No tasks yet.</div>
            : myTasks.slice(0,4).map(t=>(
              <div key={t.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:'var(--txt)', marginBottom:3 }}>{t.title}</div>
                  <span className="badge" style={{ background: t.difficulty==='Critical'?'rgba(244,63,94,0.1)':t.difficulty==='Hard'?'rgba(249,115,22,0.1)':t.difficulty==='Medium'?'rgba(245,158,11,0.1)':'rgba(16,185,129,0.1)', color:t.difficulty==='Critical'?'var(--rose)':t.difficulty==='Hard'?'var(--orange)':t.difficulty==='Medium'?'var(--amber)':'var(--emerald)' }}>{t.difficulty}</span>
                </div>
                <span className="badge" style={{ background: t.status==='Reviewed'?'rgba(16,185,129,0.1)':t.status==='AwaitingHRApproval'?'rgba(79,70,229,0.1)':t.status==='AwaitingLeadReview'?'rgba(236,72,153,0.1)':'rgba(245,158,11,0.1)', color:t.status==='Reviewed'?'var(--emerald)':t.status==='AwaitingHRApproval'?'var(--primary)':t.status==='AwaitingLeadReview'?'var(--pink)':'var(--amber)' }}>
                  {t.status}
                </span>
              </div>
            ))
          }
        </div>
        <div className="card" style={{ padding:22 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
            <div className="section-title">⭐ Latest Reviews</div>
            <button className="btn btn-ghost btn-sm" onClick={()=>navigate('/reviews')}>View all</button>
          </div>
          {myReviewed.length === 0
            ? <div style={{ textAlign:'center', color:'var(--muted)', padding:'24px 0', fontSize:13 }}>No reviews yet.</div>
            : myReviewed.slice(0,3).map(t=>(
              <div key={t.id} style={{ marginBottom:12, padding:'12px 14px', background:'var(--bg)', borderRadius:10, borderLeft:'3px solid var(--primary)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--txt2)' }}>{t.title}</span>
                  <span style={{ fontWeight:900, color:'var(--primary)', fontSize:15 }}>+{t.pointsAwarded} pts</span>
                </div>
                <div style={{ display:'flex', gap:2, marginBottom:4 }}>
                  {[1,2,3,4,5].map(s=><span key={s} style={{ fontSize:13, color:'var(--amber)', opacity:s<=t.reviewRating?1:0.2 }}>★</span>)}
                </div>
                {t.teamLeadReview && <p style={{ fontSize:12, color:'var(--muted)', fontStyle:'italic' }}>"{t.teamLeadReview.slice(0,80)}..."</p>}
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
}

