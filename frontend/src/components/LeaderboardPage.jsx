import React, { useState } from 'react';

const medals = ['🥇','🥈','🥉'];
const rankStyle = [
  { border:'rgba(245,158,11,0.3)', bg:'rgba(245,158,11,0.06)', col:'var(--amber)', grad:'linear-gradient(135deg,#FBBF24,#D97706)' },
  { border:'rgba(148,163,184,0.3)', bg:'rgba(148,163,184,0.06)', col:'var(--faint)', grad:'linear-gradient(135deg,#94A3B8,#64748B)' },
  { border:'rgba(249,115,22,0.3)', bg:'rgba(249,115,22,0.06)', col:'var(--orange)', grad:'linear-gradient(135deg,#FB923C,#C2410C)' },
];

function initials(n){ return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(); }

export default function LeaderboardPage({ employees, user }) {
  const emps = employees.filter(e=>e.role==='employee');
  const sorted = [...emps].sort((a,b)=>b.points-a.points);
  const maxPts = sorted[0]?.points || 1;
  const top3 = sorted.slice(0,3);

  const [modalEmp, setModalEmp] = useState(null);

  return (
    <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:24, position: 'relative' }}>
      <div>
        <h1 className="page-title">🏆 Department Leaderboard</h1>
        <p style={{ color:'var(--muted)', marginTop:5, fontSize:13.5 }}>Rankings update in real-time. Click any employee to view their quick stats.</p>
      </div>

      {/* Podium */}
      {top3.length > 0 && (
        <div className="card" style={{ padding:28 }}>
          <div style={{ display:'flex', gap:12, justifyContent:'center', alignItems:'flex-end', padding:'8px 0 0' }}>
            {[top3[1], top3[0], top3[2]].map((emp, podIdx) => {
              if (!emp) return null;
              const actualRank = podIdx===0?1:podIdx===1?0:2;
              const rs = rankStyle[actualRank];
              const heights = [148, 190, 126];
              return (
                <div key={emp.id} onClick={() => setModalEmp(emp)} style={{ display:'flex', flexDirection:'column', alignItems:'center', flex:1, cursor:'pointer', transition:'transform 0.2s' }} onMouseEnter={e=>e.currentTarget.style.transform='translateY(-4px)'} onMouseLeave={e=>e.currentTarget.style.transform='none'}>
                  <div style={{ fontSize:28, marginBottom:8 }}>{medals[actualRank]}</div>
                  <div style={{ width:52, height:52, borderRadius:'50%', background:emp.avatarColor, color:'#fff', fontSize:18, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:8, boxShadow:`0 0 0 4px var(--surface), 0 0 0 6px ${emp.avatarColor}44` }}>
                    {initials(emp.name)}
                  </div>
                  <div style={{ fontWeight:800, color:'var(--txt)', fontSize:13, textAlign:'center', marginBottom:2 }}>{emp.name}</div>
                  <div style={{ fontSize:11, color:'var(--muted)', marginBottom:10 }}>{emp.department}</div>
                  {emp.streak >= 3 && <div style={{ fontSize:11, color:'var(--amber)', fontWeight:700, marginBottom:8 }}>🔥 {emp.streak} streak</div>}
                  <div style={{ width:'100%', height:heights[podIdx], background:`linear-gradient(to top, ${emp.avatarColor}15, ${emp.avatarColor}03)`, border:`1px solid ${emp.avatarColor}22`, borderRadius:'10px 10px 0 0', display:'flex', alignItems:'center', justifyContent:'center', flexDirection:'column', gap:4 }}>
                    <div style={{ fontSize:28, fontWeight:900, color:rs.col }}>{emp.points}</div>
                    <div style={{ fontSize:11, color:'var(--muted)' }}>pts</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full list */}
      <div className="card" style={{ padding:22 }}>
        <div className="section-title" style={{ marginBottom:16 }}>All Rankings</div>
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {sorted.map((emp, idx) => {
            const isMe = emp._id === user._id;
            const rs = idx < 3 ? rankStyle[idx] : null;
            return (
              <div key={emp.id} onClick={() => setModalEmp(emp)} style={{
                padding:'13px 16px', borderRadius:12, cursor:'pointer',
                border:`1px solid ${rs ? rs.border : isMe ? 'var(--primary)' : 'var(--border)'}`,
                background: rs ? rs.bg : isMe ? 'rgba(79,70,229,0.06)' : 'var(--bg)',
                display:'flex', alignItems:'center', gap:14, transition:'all 0.18s',
              }} onMouseEnter={e=>e.currentTarget.style.borderColor='var(--border-h)'} onMouseLeave={e=>e.currentTarget.style.borderColor=rs ? rs.border : isMe ? 'var(--primary)' : 'var(--border)'}>
                <div style={{ width:38, height:38, borderRadius:10, flexShrink:0, background: idx<3 ? rs.grad : isMe ? 'var(--primary)' : 'var(--bg)', border: idx>=3 && !isMe ? '1px solid var(--border)' : 'none', display:'flex', alignItems:'center', justifyContent:'center', fontSize:idx<3?18:13, fontWeight:800, color:idx>=3 && !isMe ? 'var(--muted)' : '#fff' }}>
                  {idx < 3 ? medals[idx] : `#${idx+1}`}
                </div>
                <div style={{ width:38, height:38, borderRadius:'50%', background:emp.avatarColor, color:'#fff', fontSize:13, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{initials(emp.name)}</div>
                <div style={{ flex:1 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ fontWeight:700, color:'var(--txt)', fontSize:13.5 }}>{emp.name}</span>
                    {isMe && <span className="badge" style={{ background:'rgba(79,70,229,0.1)', color:'var(--primary-dark)', fontSize:9 }}>YOU</span>}
                    {emp.streak >= 3 && <span style={{ fontSize:13 }}>🔥</span>}
                  </div>
                  <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{emp.department}</div>
                </div>
                <div style={{ flex:1, }}>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width:`${(emp.points/maxPts)*100}%`, background: idx<3 ? rs.grad : isMe ? 'var(--primary)' : 'var(--primary-light)' }} />
                  </div>
                </div>
                <div style={{ textAlign:'right', minWidth:65 }}>
                  <div style={{ fontWeight:900, fontSize:22, color: idx<3?rs.col:isMe?'var(--primary)':'var(--txt)', letterSpacing:-0.5 }}>{emp.points}</div>
                  <div style={{ fontSize:10, color:'var(--muted)' }}>pts</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Stats Modal Overlay */}
      {modalEmp && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.4)', backdropFilter:'blur(4px)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center' }} onClick={() => setModalEmp(null)}>
          <div className="card anim-in" style={{ width:'100%', padding:32, textAlign:'center', position:'relative' }} onClick={e=>e.stopPropagation()}>
            <button onClick={() => setModalEmp(null)} style={{ position:'absolute', top:16, right:16, background:'none', border:'none', cursor:'pointer', fontSize:16, color:'var(--muted)' }}>✕</button>
            
            <div style={{ width:80, height:80, borderRadius:'50%', background:modalEmp.avatarColor, color:'#fff', fontSize:28, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px', boxShadow:`0 0 0 6px var(--bg), 0 0 0 9px ${modalEmp.avatarColor}44` }}>
              {initials(modalEmp.name)}
            </div>
            
            <h2 style={{ fontSize:22, fontWeight:800, color:'var(--txt)', marginBottom:4 }}>{modalEmp.name}</h2>
            <div style={{ fontSize:13, color:'var(--primary)', fontWeight:600, marginBottom:24 }}>{modalEmp.department}</div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, textAlign:'left' }}>
              <div style={{ background:'var(--bg)', padding:'12px 16px', borderRadius:12, border:'1px solid var(--border)' }}>
                <div style={{ fontSize:11, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', marginBottom:4 }}>⭐ Total Points</div>
                <div style={{ fontSize:20, fontWeight:900, color:'var(--txt)' }}>{modalEmp.points}</div>
              </div>
              <div style={{ background:'var(--bg)', padding:'12px 16px', borderRadius:12, border:'1px solid var(--border)' }}>
                <div style={{ fontSize:11, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', marginBottom:4 }}>🔥 Streak</div>
                <div style={{ fontSize:20, fontWeight:900, color:'var(--amber)' }}>{modalEmp.streak}</div>
              </div>
              <div style={{ background:'var(--bg)', padding:'12px 16px', borderRadius:12, border:'1px solid var(--border)' }}>
                <div style={{ fontSize:11, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', marginBottom:4 }}>📅 Attendance</div>
                <div style={{ fontSize:20, fontWeight:900, color:'var(--emerald)' }}>{modalEmp.attendance}%</div>
              </div>
              <div style={{ background:'var(--bg)', padding:'12px 16px', borderRadius:12, border:'1px solid var(--border)' }}>
                <div style={{ fontSize:11, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', marginBottom:4 }}>✅ Tasks Done</div>
                <div style={{ fontSize:20, fontWeight:900, color:'var(--cyan)' }}>{modalEmp.tasksCompleted || 0}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

