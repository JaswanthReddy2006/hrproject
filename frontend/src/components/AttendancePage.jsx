import React, { useState } from 'react';

function initials(n){ return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(); }

export default function AttendancePage({ user, employees, attendance, setAttendance }) {
  const isManager = user.role === 'hr' || user.role === 'team-lead';
  // Filter for employees to show in the list
  const emps = employees.filter(e => e.role === 'employee');
  const [selId, setSelId] = useState(isManager ? emps[0]?._id : user._id);
  const [date, setDate]   = useState(new Date().toISOString().slice(0,10));
  const [status, setStatus] = useState('Present');
  const [flash, setFlash] = useState('');

  const selEmp   = employees.find(e=>e._id===selId)||emps[0];
  const myRecs   = attendance.filter(a=>a.userId===selId);
  const present  = myRecs.filter(a=>a.status==='Present').length;
  const absent   = myRecs.filter(a=>a.status==='Absent').length;
  const leave    = myRecs.filter(a=>a.status==='Leave').length;

  const statusCfg = {
    Present:{ c:'var(--emerald)', bg:'rgba(16,185,129,0.1)', icon:'✅' },
    Absent: { c:'var(--rose)',    bg:'rgba(244,63,94,0.1)',  icon:'❌' },
    Leave:  { c:'var(--amber)',   bg:'rgba(245,158,11,0.1)', icon:'🏖️' },
  };

  const handleMark = (e) => {
    e.preventDefault();
    const exists = myRecs.find(a=>a.date===date);
    if (exists) setAttendance(attendance.map(a=>a._id===exists._id?{...a,status}:a));
    else setAttendance([...attendance, { _id:`att-${Date.now()}`, userId:selId, date, status }]);
    setFlash('✅ Attendance marked!');
    setTimeout(()=>setFlash(''),2500);
  };

  return (
    <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:22, }}>
      <div>
        <h1 className="page-title">📅 Attendance Management</h1>
        <p style={{ color:'var(--muted)', marginTop:5, fontSize:13.5 }}>Track and manage daily attendance records.</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns: isManager ? '256px 1fr' : '1fr', gap:18 }}>
        {isManager && (
          <div className="card" style={{ padding:18, height:'fit-content' }}>
            <div style={{ fontSize:11, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:12 }}>Team</div>
            <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
              {emps.map(emp=>(
                <div key={emp._id} onClick={()=>setSelId(emp._id)} style={{
                  display:'flex', alignItems:'center', gap:10, padding:'11px 12px', borderRadius:11, cursor:'pointer', transition:'all 0.18s',
                  background: selId===emp._id ? 'rgba(79,70,229,0.08)' : 'var(--bg)',
                  border:`1px solid ${selId===emp._id?'var(--primary)':'var(--border)'}`,
                }}>
                  <div className="avatar" style={{ width:32, height:32, background:emp.avatarColor, color:'#fff', fontSize:11 }}>{initials(emp.name)}</div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontWeight:700, fontSize:13, color:'var(--txt)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{emp.name}</div>
                    <div style={{ fontSize:11, color:'var(--muted)' }}>{emp.department}</div>
                  </div>
                  <span style={{ fontSize:12, fontWeight:700, color:emp.attendance>=90?'var(--emerald)':'var(--amber)' }}>{emp.attendance}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Stats */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
            {[{ label:'Present', count:present, ...statusCfg.Present }, { label:'Absent', count:absent, ...statusCfg.Absent }, { label:'Leave', count:leave, ...statusCfg.Leave }].map(s=>(
              <div key={s.label} className="stat-card" style={{ padding:16 }}>
                <div style={{ width:38, height:38, borderRadius:10, background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, marginBottom:12 }}>{s.icon}</div>
                <div style={{ fontSize:28, fontWeight:900, color:s.c, marginBottom:2 }}>{s.count}</div>
                <div style={{ fontSize:12, color:'var(--muted)' }}>{s.label} days</div>
              </div>
            ))}
          </div>

          {/* Mark form */}
          {isManager && (
            <div className="card" style={{ padding:20 }}>
              <div className="section-title" style={{ marginBottom:14 }}>Mark Attendance — {selEmp?.name}</div>
              {flash && <div style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:9, padding:'9px 14px', color:'var(--emerald)', fontSize:13, fontWeight:600, marginBottom:12 }}>{flash}</div>}
              <form onSubmit={handleMark} style={{ display:'flex', gap:12, flexWrap:'wrap', alignItems:'flex-end' }}>
                <div style={{ flex:'1 1 150px' }}>
                  <label style={{ display:'block', fontSize:10, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 }}>Date</label>
                  <input className="input" type="date" value={date} onChange={e=>setDate(e.target.value)} />
                </div>
                <div style={{ flex:'1 1 130px' }}>
                  <label style={{ display:'block', fontSize:10, fontWeight:700, color:'var(--muted)', textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 }}>Status</label>
                  <select className="input" value={status} onChange={e=>setStatus(e.target.value)}>
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Leave">Leave</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-primary" style={{ height:42 }}>Mark</button>
              </form>
            </div>
          )}

          {/* Records */}
          <div className="card" style={{ padding:20 }}>
            <div className="section-title" style={{ marginBottom:14 }}>{isManager ? `${selEmp?.name}'s ` : 'My '}Records</div>
            {myRecs.length === 0
              ? <div style={{ textAlign:'center', color:'var(--muted)', padding:'28px 0', fontSize:13 }}>No records yet.</div>
              : [...myRecs].sort((a,b)=>new Date(b.date)-new Date(a.date)).map(a=>{
                  const sc = statusCfg[a.status]||statusCfg.Present;
                  return (
                    <div key={a._id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'11px 14px', borderRadius:10, background:sc.bg, border:`1px solid ${sc.c}44`, marginBottom:7 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <span style={{ fontSize:18 }}>{sc.icon}</span>
                        <span style={{ color:'var(--txt2)', fontSize:13, fontWeight:600 }}>{new Date(a.date).toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</span>
                      </div>
                      <span className="badge" style={{ background:'var(--bg2)', color:sc.c, border:`1px solid ${sc.c}44` }}>{a.status}</span>
                    </div>
                  );
                })
            }
          </div>
        </div>
      </div>
    </div>
  );
}

