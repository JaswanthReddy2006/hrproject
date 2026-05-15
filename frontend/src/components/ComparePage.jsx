import React, { useState } from 'react';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip, Legend } from 'recharts';

function initials(n){ return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(); }

export default function ComparePage({ user, employees, tasks }) {
  const emps = employees.filter(e => e.role === 'employee');
  const [emp1Id, setEmp1Id] = useState(emps.find(e => e._id === user._id)?.id || emps[0]?.id);
  const [emp2Id, setEmp2Id] = useState(emps.filter(e => e.id !== emp1Id)[0]?.id || emps[1]?.id);

  const me = emps.find(e => e.id === Number(emp1Id));
  const target = emps.find(e => e.id === Number(emp2Id));

  if (!me || !target) {
    return (
      <div className="anim-up" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
        Not enough employees to perform a comparison.
      </div>
    );
  }

  const getStats = (emp) => {
    const empTasks = tasks.filter(t => t.assigneeId === emp.id && t.status === 'Reviewed');
    const avgQuality = empTasks.length ? Math.round(empTasks.reduce((a,t)=>a+(t.reviewRating||3),0)/empTasks.length*20) : 60;
    const speed = empTasks.filter(t => t.pointsBreakdown?.earlyCompletion).length > 0 ? 88 : 55;
    return {
      points: Math.min(emp.points, 150),
      attendance: emp.attendance,
      speed,
      quality: avgQuality,
      streak: Math.min(emp.streak*10, 100),
      tasksCount: emp.tasksCompleted || 0,
      onTimeCount: emp.tasksOnTime || 0,
      raw: emp
    };
  };

  const myStats = getStats(me);
  const targetStats = getStats(target);

  const radarData = [
    { subject:'Total Points', Me: myStats.points,     Colleague: targetStats.points,     fullMark:150 },
    { subject:'Attendance',   Me: myStats.attendance, Colleague: targetStats.attendance, fullMark:100 },
    { subject:'Speed',        Me: myStats.speed,      Colleague: targetStats.speed,      fullMark:100 },
    { subject:'Quality',      Me: myStats.quality,    Colleague: targetStats.quality,    fullMark:100 },
    { subject:'Streak',       Me: myStats.streak,     Colleague: targetStats.streak,     fullMark:100 },
  ];

  return (
    <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:24, }}>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:14 }}>
        <div>
          <h1 className="page-title">⚖️ Performance Compare</h1>
          <p style={{ color:'var(--muted)', marginTop:5, fontSize:13.5 }}>Compare your performance metrics directly with a colleague.</p>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <select className="input" value={emp1Id} onChange={e=>setEmp1Id(e.target.value)} style={{ width: 180 }}>
            {emps.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
          <span style={{ fontSize: 14, fontWeight: 800, color: 'var(--muted)' }}>VS</span>
          <select className="input" value={emp2Id} onChange={e=>setEmp2Id(e.target.value)} style={{ width: 180 }}>
            {emps.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
        {/* Radar Chart Card */}
        <div className="card" style={{ padding: 24, display:'flex', flexDirection:'column' }}>
          <div className="section-title" style={{ marginBottom: 12 }}>Visual Comparison</div>
          <div style={{ flex:1, minHeight:300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} margin={{ top:20, right:20, bottom:20, left:20 }}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill:'var(--txt2)', fontSize:12, fontWeight:600 }} />
                <PolarRadiusAxis angle={30} domain={[0,120]} tick={false} axisLine={false} />
                <Radar name={me.name} dataKey="Me" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.35} strokeWidth={2} />
                <Radar name={target.name} dataKey="Colleague" stroke="var(--pink)" fill="var(--pink)" fillOpacity={0.35} strokeWidth={2} />
                <Legend wrapperStyle={{ color:'var(--txt2)', fontSize:13, fontWeight:600, paddingTop:10 }} />
                <Tooltip contentStyle={{ background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:10, color:'var(--txt)' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Head to Head Table */}
        <div className="card" style={{ padding: 24 }}>
          <div className="section-title" style={{ marginBottom: 20 }}>Head-to-Head</div>
          
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20, paddingBottom:16, borderBottom:'1px solid var(--border)' }}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, width:'40%' }}>
              <div className="avatar" style={{ width:48, height:48, background:me.avatarColor, color:'#fff', fontSize:16, boxShadow:`0 0 0 4px var(--bg), 0 0 0 6px var(--primary)` }}>{initials(me.name)}</div>
              <div style={{ fontWeight:700, color:'var(--primary)', textAlign:'center' }}>{me.name}</div>
            </div>
            <div style={{ fontSize:20, fontWeight:900, color:'var(--muted)' }}>VS</div>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:8, width:'40%' }}>
              <div className="avatar" style={{ width:48, height:48, background:target.avatarColor, color:'#fff', fontSize:16, boxShadow:`0 0 0 4px var(--bg), 0 0 0 6px var(--pink)` }}>{initials(target.name)}</div>
              <div style={{ fontWeight:700, color:'var(--pink)', textAlign:'center' }}>{target.name}</div>
            </div>
          </div>

          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {[
              { label:'Total Points', val1:myStats.points, val2:targetStats.points, icon:'⭐' },
              { label:'Current Streak', val1:`${myStats.raw.streak}🔥`, val2:`${targetStats.raw.streak}🔥`, icon:'🚀' },
              { label:'Attendance %', val1:`${myStats.attendance}%`, val2:`${targetStats.attendance}%`, icon:'📅' },
              { label:'Tasks Completed', val1:myStats.tasksCount, val2:targetStats.tasksCount, icon:'✅' },
              { label:'On-Time Tasks', val1:myStats.onTimeCount, val2:targetStats.onTimeCount, icon:'⏱️' },
            ].map((row, idx) => (
              <div key={idx} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px dashed var(--border)' }}>
                <div style={{ width:'30%', textAlign:'center', fontWeight:800, color:'var(--txt)', fontSize:15 }}>{row.val1}</div>
                <div style={{ width:'40%', textAlign:'center', fontSize:12, color:'var(--muted)', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em' }}>
                  <span style={{ marginRight:6 }}>{row.icon}</span> {row.label}
                </div>
                <div style={{ width:'30%', textAlign:'center', fontWeight:800, color:'var(--txt)', fontSize:15 }}>{row.val2}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

