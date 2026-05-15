import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, AreaChart, Area, CartesianGrid } from 'recharts';
import { getStreakMultiplier } from '../utils/pointsEngine';

function initials(n){ return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(); }

const TT = ({ active, payload, label }) => active && payload?.length ? (
  <div style={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, padding:'10px 16px', boxShadow:'var(--shadow-md)' }}>
    <p style={{ color:'var(--muted)', fontSize:12, marginBottom:4 }}>{label}</p>
    <p style={{ color:'var(--txt)', fontWeight:700 }}>{payload[0].value}</p>
  </div>
) : null;

export default function AdminDashboard({ user, employees, tasks, attendance, queries, gracePts }) {
  const navigate = useNavigate();
  const isHR = user.role === 'hr';
  
  const totalPending  = tasks.filter(t=>t.status==='Pending'||t.status==='InProgress').length;
  const awaitingLead = tasks.filter(t=>t.status==='AwaitingLeadReview').length;
  const awaitingHR   = tasks.filter(t=>t.status==='AwaitingHRApproval').length;
  const openQueries   = queries.filter(q=>q.status==='Pending').length;
  const emps = employees.filter(e=>e.role==='employee');
  const avgAtt  = emps.length ? Math.round(emps.reduce((a,e)=>a+e.attendance,0)/emps.length) : 0;
  const topEmp  = [...emps].sort((a,b)=>b.points-a.points)[0] || emps[0];
  const COLORS  = ['var(--primary)','var(--pink)','var(--cyan)','var(--emerald)','var(--amber)'];

  const stats = [
    { label:'Total Employees', value:emps.length,         icon:'👥', color:'var(--primary)', delta:'+2 this month' },
    { label:'Tasks Pending',   value:totalPending,        icon:'⏳', color:'var(--orange)',  delta:`${totalPending} active` },
    { label:'Avg. Attendance', value:`${avgAtt}%`,        icon:'📅', color:'var(--cyan)',    delta:'This month'    },
    { label: isHR ? 'Pending HR Approval' : 'Awaiting Your Review', value: isHR ? awaitingHR : awaitingLead, icon:'👀', color:'var(--pink)', delta:'Needs action', onClick: () => navigate(isHR ? '/reviews' : '/tasks') },
  ];

  return (
    <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:24 }}>
      <div>
        <h1 className="page-title" style={{ marginBottom:6 }}>Welcome back, {user.name} 👋</h1>
        <p style={{ color:'var(--muted)', fontSize:14 }}>Here's your {isHR ? 'HR' : 'Team'} overview for today.</p>
      </div>

      {/* Stats */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(196px,1fr))', gap:14 }}>
        {stats.map(s=>(
          <div key={s.label} className="stat-card" style={s.onClick ? { cursor:'pointer', transition: 'transform 0.2s' } : {}} onClick={s.onClick} onMouseEnter={s.onClick ? e => e.currentTarget.style.transform = 'translateY(-2px)' : undefined} onMouseLeave={s.onClick ? e => e.currentTarget.style.transform = 'translateY(0)' : undefined}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
              <div style={{ width:42, height:42, borderRadius:11, background:`${s.color}18`, color:s.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:21 }}>{s.icon}</div>
              <span style={{ fontSize:10, color:'var(--muted)', background:'var(--bg)', border:'1px solid var(--border)', padding:'3px 9px', borderRadius:99 }}>{s.delta}</span>
            </div>
            <div style={{ fontSize:34, fontWeight:900, color:s.color, letterSpacing:-1, marginBottom:3 }}>{s.value}</div>
            <div style={{ fontSize:12.5, color:'var(--muted)', fontWeight:600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
        <div className="card" style={{ padding:22 }}>
          <div className="section-title" style={{ marginBottom:18 }}>🏅 Team Points</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={emps.map(e=>({ name:e.name.split(' ')[0], pts:e.points }))} barSize={28}>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fill:'var(--muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill:'var(--muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} cursor={{ fill:'rgba(0,0,0,0.03)' }} />
              <Bar dataKey="pts" radius={[6,6,0,0]}>
                {emps.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card" style={{ padding:22 }}>
          <div className="section-title" style={{ marginBottom:18 }}>📅 Attendance %</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={emps.map(e=>({ name:e.name.split(' ')[0], pct:e.attendance }))}>
              <defs>
                <linearGradient id="ag" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fill:'var(--muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <YAxis domain={[60,105]} tick={{ fill:'var(--muted)', fontSize:11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<TT />} />
              <Area type="monotone" dataKey="pct" stroke="var(--primary)" fill="url(#ag)" strokeWidth={2.5} dot={{ fill:'var(--primary)', r:4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Table + top performer */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:18 }}>
        <div className="card" style={{ padding:22 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
            <div className="section-title">👥 Team Overview</div>
            <button className="btn btn-ghost btn-sm" onClick={()=>navigate('/leaderboard')}>Leaderboard →</button>
          </div>
          <table className="tbl">
            <thead><tr><th>Employee</th><th>Dept</th><th>Streak</th><th>Points</th><th>Att.</th></tr></thead>
            <tbody>
              {emps.map(emp=>{
                return (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:9 }}>
                        <div className="avatar" style={{ width:32, height:32, background:emp.avatarColor, color:'#fff', fontSize:11 }}>{initials(emp.name)}</div>
                        <span style={{ fontWeight:600, color:'var(--txt)', fontSize:13 }}>{emp.name}</span>
                      </div>
                    </td>
                    <td><span className="badge" style={{ background:'rgba(79,70,229,0.1)', color:'var(--primary-dark)' }}>{emp.department}</span></td>
                    <td>
                      {emp.streak > 0
                        ? <span className="streak-badge" style={{ padding:'2px 9px', fontSize:11 }}>🔥 {emp.streak}</span>
                        : <span style={{ color:'var(--muted)', fontSize:12 }}>—</span>
                      }
                    </td>
                    <td><span style={{ fontWeight:800, color:'var(--primary)' }}>{emp.points}</span></td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:7 }}>
                        <div className="bar-track" style={{ width:48 }}>
                          <div className="bar-fill" style={{ width:`${emp.attendance}%`, background: emp.attendance>=95?'var(--emerald)':emp.attendance>=80?'var(--amber)':'var(--rose)' }} />
                        </div>
                        <span style={{ fontSize:11, color:'var(--txt2)' }}>{emp.attendance}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Top performer + quick actions */}
        {topEmp && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div className="card" style={{ padding:22, textAlign:'center' }}>
              <div style={{ fontSize:13, color:'var(--muted)', fontWeight:700, marginBottom:16, textTransform:'uppercase', letterSpacing:'0.05em' }}>🏆 Top Performer</div>
              <div style={{ width:64, height:64, borderRadius:'50%', background:topEmp.avatarColor, color:'#fff', fontSize:24, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px', boxShadow:`0 0 0 4px var(--surface), 0 0 0 6px ${topEmp.avatarColor}44` }}>
                {initials(topEmp.name)}
              </div>
              <div style={{ fontWeight:800, fontSize:16, color:'var(--txt)', marginBottom:2 }}>{topEmp.name}</div>
              <div style={{ fontSize:12, color:'var(--muted)', marginBottom:14 }}>{topEmp.department}</div>
              {topEmp.streak >= 3 && <div className="streak-badge" style={{ display:'inline-flex', marginBottom:12 }}>🔥 {topEmp.streak} streak</div>}
              <div style={{ fontSize:40, fontWeight:900, color:'var(--primary)', letterSpacing:-2, marginBottom:4 }}>{topEmp.points}</div>
              <div style={{ fontSize:12, color:'var(--muted)' }}>total points</div>
            </div>
            <button className="btn btn-primary" onClick={()=>navigate('/tasks')} style={{ width:'100%' }}>✅ Manage Tasks</button>
            <button className="btn btn-ghost" onClick={()=>navigate('/reviews')} style={{ width:'100%', fontSize:13 }}>📊 Generate Reports</button>
            {isHR && openQueries > 0 && <button className="btn btn-ghost" onClick={()=>navigate('/queries')} style={{ width:'100%', fontSize:13, color:'var(--pink)', borderColor:'rgba(236,72,153,0.3)' }}>💬 {openQueries} open queries</button>}
          </div>
        )}
      </div>
    </div>
  );
}
