import React, { useState } from 'react';

export default function QueriesPage({ user, queries, setQueries }) {
  const isHR = user.role === 'hr';
  const isEmp = user.role === 'employee';
  const [text, setText]   = useState('');
  const [anon, setAnon]   = useState(false);
  const [flash, setFlash] = useState('');
  const [resolution, setResolution] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setQueries([{ _id:`q-${Date.now()}`, text:text.trim(), date:new Date().toISOString().slice(0,10), status:'Pending', anonymous:anon, submittedBy:anon?null:user.name }, ...queries]);
    setText('');
    setFlash('✅ Ticket submitted! HR will review it soon.');
    setTimeout(()=>setFlash(''),3500);
  };

  const handleResolve = (id) => {
    const res = resolution[id];
    if (!res?.trim()) return;
    setQueries(queries.map(q=>q._id===id?{...q,status:'Resolved',resolution:res}:q));
    setResolution(prev=>{ const n={...prev}; delete n[id]; return n; });
  };

  const visibleQueries = isHR ? queries : queries.filter(q => q.submittedBy === user.name || (q.anonymous && q.submittedBy === null)); // Note: Basic demo logic for anon queries

  const pending  = queries.filter(q=>q.status==='Pending').length;
  const resolved = queries.filter(q=>q.status==='Resolved').length;

  return (
    <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:22, }}>
      <div>
        <h1 className="page-title">💬 HR Helpdesk</h1>
        <p style={{ color:'var(--muted)', marginTop:5, fontSize:13.5 }}>Submit complaints or queries. Anonymous submissions are fully protected.</p>
      </div>

      {/* Stats */}
      {isHR && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
          {[
            { label:'Total Tickets', value:queries.length, icon:'📋', color:'var(--primary)', bg:'rgba(79,70,229,0.1)' },
            { label:'Pending Review', value:pending,        icon:'⏳', color:'var(--amber)',   bg:'rgba(245,158,11,0.1)' },
            { label:'Resolved',       value:resolved,       icon:'✅', color:'var(--emerald)', bg:'rgba(16,185,129,0.1)' },
          ].map(s=>(
            <div key={s.label} className="stat-card" style={{ padding:16 }}>
              <div style={{ width:38, height:38, borderRadius:10, background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, marginBottom:12 }}>{s.icon}</div>
              <div style={{ fontSize:28, fontWeight:900, color:s.color, marginBottom:2 }}>{s.value}</div>
              <div style={{ fontSize:12, color:'var(--muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Submit form (employees & leads) */}
      {!isHR && (
        <div className="card" style={{ padding:22 }}>
          <div className="section-title" style={{ marginBottom:14 }}>📝 Submit New Ticket</div>
          {flash && <div style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:9, padding:'10px 14px', color:'var(--emerald)', fontSize:13, fontWeight:600, marginBottom:14 }}>{flash}</div>}
          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div>
              <label style={{ display:'block', fontSize:10, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:7 }}>Your Query or Complaint</label>
              <textarea className="input" rows={5} value={text} onChange={e=>setText(e.target.value)} placeholder="Describe your issue or question in detail..." style={{ resize:'vertical' }} required />
            </div>
            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
              <input type="checkbox" id="anon" checked={anon} onChange={e=>setAnon(e.target.checked)} style={{ width:16, height:16, accentColor:'var(--primary)', cursor:'pointer' }} />
              <label htmlFor="anon" style={{ fontSize:13.5, color:'var(--txt2)', cursor:'pointer' }}>Submit anonymously <span style={{ fontSize:12, color:'var(--muted)' }}>(your name won't be shown to HR)</span></label>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width:'fit-content' }}>Submit Ticket →</button>
          </form>
        </div>
      )}

      {/* Tickets list */}
      <div className="card" style={{ padding:22 }}>
        <div className="section-title" style={{ marginBottom:18 }}>{isHR ? '📥 All Tickets' : '🎫 My Tickets'}</div>
        {visibleQueries.length === 0
          ? <div style={{ textAlign:'center', color:'var(--muted)', padding:'36px 0', fontSize:13 }}>No tickets found.</div>
          : visibleQueries.map(q=>(
            <div key={q._id} style={{ marginBottom:14, borderRadius:14, padding:'18px 20px', background:'var(--bg)', border:`1px solid ${q.status==='Resolved'?'rgba(16,185,129,0.4)':'rgba(79,70,229,0.3)'}`, borderLeft:`3px solid ${q.status==='Resolved'?'var(--emerald)':'var(--primary)'}` }}>
              <div style={{ display:'flex', gap:10, alignItems:'center', flexWrap:'wrap', marginBottom:10 }}>
                <span className="badge" style={{ background:q.status==='Resolved'?'rgba(16,185,129,0.1)':'rgba(245,158,11,0.1)', color:q.status==='Resolved'?'var(--emerald)':'var(--amber)' }}>{q.status==='Resolved'?'✅ Resolved':'⏳ Pending'}</span>
                <span style={{ fontSize:11, color:'var(--muted)' }}>{q.date}</span>
                {q.anonymous && <span className="badge" style={{ background:'rgba(79,70,229,0.1)', color:'var(--primary)' }}>🎭 Anonymous</span>}
                {!q.anonymous && q.submittedBy && <span style={{ fontSize:11, color:'var(--muted)' }}>by {q.submittedBy}</span>}
              </div>
              <p style={{ color:'var(--txt)', fontSize:13.5, lineHeight:1.65 }}>{q.text}</p>
              {q.resolution && (
                <div style={{ marginTop:12, padding:'12px 14px', background:'rgba(16,185,129,0.05)', border:'1px solid rgba(16,185,129,0.15)', borderRadius:10 }}>
                  <div style={{ fontSize:10, color:'var(--emerald)', fontWeight:700, marginBottom:4, textTransform:'uppercase', letterSpacing:'0.06em' }}>HR Resolution</div>
                  <p style={{ color:'var(--txt2)', fontSize:13, lineHeight:1.6 }}>{q.resolution}</p>
                </div>
              )}
              {isHR && q.status==='Pending' && (
                <div style={{ display:'flex', gap:10, marginTop:14 }}>
                  <input className="input" placeholder="Type your resolution..." value={resolution[q._id]||''} onChange={e=>setResolution({...resolution,[q._id]:e.target.value})} style={{ flex:1 }} />
                  <button className="btn btn-success" onClick={()=>handleResolve(q._id)} style={{ whiteSpace:'nowrap', padding:'10px 16px', fontSize:13 }}>Resolve ✓</button>
                </div>
              )}
            </div>
          ))
        }
      </div>
    </div>
  );
}

