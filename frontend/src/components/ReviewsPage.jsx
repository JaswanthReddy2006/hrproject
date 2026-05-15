import React, { useState } from 'react';
import { generatePerformanceReport, DIFFICULTY_CFG, getStreakMultiplier } from '../utils/pointsEngine';

function initials(n){ return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(); }

const REPORT_INSIGHTS = (r) => {
  const arr = [];
  if (r.avgHourDiff > 2)   arr.push({ icon:'🚀', text:`Consistently finishes ${r.avgHourDiff}h ahead of ETA — excellent time management.`, color:'var(--emerald)' });
  if (r.avgHourDiff < -1)  arr.push({ icon:'⚠️', text:`Averaging ${Math.abs(r.avgHourDiff)}h behind ETA — may need scope refinement or support.`, color:'var(--amber)' });
  if (r.streak >= 5)        arr.push({ icon:'🔥', text:`Active ${r.streak}-task early-completion streak — strong momentum!`, color:'var(--amber)' });
  if (r.avgRating >= 4.5)  arr.push({ icon:'⭐', text:`Average quality rating ${r.avgRating}/5 — consistently exceptional work quality.`, color:'var(--primary)' });
  if (r.avgRating <= 2.5)  arr.push({ icon:'📉', text:`Average quality rating ${r.avgRating}/5 — quality improvement plan recommended.`, color:'var(--rose)' });
  if (r.onTime === r.totalTasks && r.totalTasks > 0)
                            arr.push({ icon:'💎', text:`Perfect on-time record — all ${r.totalTasks} tasks completed before or on ETA.`, color:'var(--cyan)' });
  if (r.totalGrace > 0)    arr.push({ icon:'🎁', text:`${r.totalGrace} grace points awarded by HR for exceptional contributions.`, color:'var(--pink)' });
  if (arr.length === 0)    arr.push({ icon:'📊', text:'Performance is on track. Keep building consistent habits for streak bonuses.', color:'var(--muted)' });
  return arr;
};

/* ── Generate Report Modal ── */
const ReportModal = ({ report, isHR, awaitingApproval, onApprovePoints, onAdjust, onAwardGrace, onClose }) => {
  const [adjAmount, setAdjAmount]   = useState('');
  const [adjReason, setAdjReason]   = useState('');
  const [graceAmount, setGraceAmount] = useState('');
  const [graceReason, setGraceReason] = useState('');

  const insights = REPORT_INSIGHTS(report);
  const { mult, label: streakLabel } = getStreakMultiplier(report.streak);

  return (
    <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)', display:'flex', alignItems:'flex-start', justifyContent:'center', zIndex:200, padding:'40px 16px', overflow:'auto' }}>
      <div style={{ margin:'auto', background:'var(--bg2)', border:'1px solid var(--border)', borderRadius:20, width:'100%', maxWidth: 800, padding:32, position:'relative', boxShadow:'var(--shadow-md)' }}>
        {/* Close */}
        <button className="btn btn-ghost btn-sm" onClick={onClose} style={{ position:'absolute', top:20, right:20 }}>✕ Close</button>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:24 }}>
          <div className="avatar" style={{ width:56, height:56, background:report.employee.avatarColor||'var(--primary)', color:'#fff', fontSize:20 }}>{initials(report.employee.name)}</div>
          <div>
            <h2 style={{ fontSize:22, fontWeight:900, color:'var(--txt)', letterSpacing:-0.5 }}>Performance Report</h2>
            <div style={{ color:'var(--muted)', fontSize:13 }}>{report.employee.name} · {report.employee.department} · {report.period}</div>
            <div style={{ fontSize:11, color:'var(--faint)', marginTop:2 }}>Generated {report.generatedAt}</div>
          </div>
        </div>

        {/* Summary stats */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:22 }}>
          {[
            { label:'Task Pts',   value: report.totalTaskPts, color:'var(--primary)', icon:'⭐' },
            { label:'Grace Pts',  value: report.totalGrace,   color:'var(--pink)', icon:'🎁' },
            { label:'On Time',    value: `${report.onTime}/${report.totalTasks}`, color:'var(--emerald)', icon:'✅' },
            { label:'Avg Rating', value: `${report.avgRating}★`, color:'var(--amber)', icon:'🏅' },
          ].map(s=>(
            <div key={s.label} style={{ background:'var(--bg)', border:'1px solid var(--border)', borderRadius:12, padding:'14px 12px', textAlign:'center' }}>
              <div style={{ fontSize:20, marginBottom:6 }}>{s.icon}</div>
              <div style={{ fontSize:22, fontWeight:900, color:s.color }}>{s.value}</div>
              <div style={{ fontSize:11, color:'var(--muted)', marginTop:2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Grand total */}
        <div style={{ background:'linear-gradient(135deg, rgba(79,70,229,0.06), rgba(236,72,153,0.04))', border:'1px solid rgba(79,70,229,0.2)', borderRadius:14, padding:'16px 20px', display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:22 }}>
          <div>
            <div style={{ fontSize:12, color:'var(--primary-dark)', fontWeight:700, marginBottom:2 }}>TOTAL POINTS THIS PERIOD</div>
            {streakLabel && <div className="streak-badge" style={{ display:'inline-flex' }}>{streakLabel}</div>}
          </div>
          <div style={{ fontSize:42, fontWeight:900, color:'var(--primary)', letterSpacing:-2 }}>{report.totalTaskPts + report.totalGrace}</div>
        </div>

        {/* AI Insights */}
        <div style={{ marginBottom:22 }}>
          <div style={{ fontSize:12, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:10 }}>🤖 Automated Insights</div>
          <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
            {insights.map((ins,i)=>(
              <div key={i} style={{ display:'flex', gap:10, alignItems:'flex-start', background:'var(--bg)', borderRadius:10, padding:'10px 14px', borderLeft:`3px solid ${ins.color}` }}>
                <span style={{ fontSize:16, flexShrink:0 }}>{ins.icon}</span>
                <span style={{ fontSize:13, color:'var(--txt2)', lineHeight:1.5 }}>{ins.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Task History */}
        {report.tasks && report.tasks.length > 0 && (
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize:12, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:10 }}>📋 Detailed Task History</div>
            <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
              {report.tasks.map(t => (
                <div key={t.id} style={{ padding:'12px 14px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:10 }}>
                  <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                      <span style={{ fontWeight:700, fontSize:13 }}>{t.title}</span>
                      {t.status === 'AwaitingHRApproval' && <span className="badge" style={{ background:'rgba(245,158,11,0.1)', color:'var(--amber)', fontSize:9, padding:'2px 6px' }}>PENDING HR</span>}
                    </div>
                    <span style={{ fontWeight:800, color:'var(--primary)' }}>+{t.pointsBreakdown?.total || t.pointsAwarded} pts</span>
                  </div>
                  <div style={{ fontSize:11, color:'var(--muted)', display:'flex', gap:10 }}>
                    <span>Rating: {t.reviewRating}★</span>
                    <span>{t.pointsBreakdown?.earlyCompletion ? `🚀 ${Math.abs(t.pointsBreakdown.hourDiff)}h early` : `⚠️ ${Math.abs(t.pointsBreakdown?.hourDiff||0)}h late`}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HR-only controls */}
        {isHR && (
          <div style={{ display:'flex', flexDirection:'column', gap:14, borderTop:'1px solid var(--border)', paddingTop:22 }}>
            <div style={{ fontSize:12, color:'var(--primary)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em' }}>🛡️ HR Controls (Restricted)</div>

            {/* Pending Approvals within Report */}
            {awaitingApproval && awaitingApproval.length > 0 && (
              <div className="card" style={{ padding:16, borderLeft:'4px solid var(--primary)', marginBottom: 8 }}>
                <div style={{ fontSize:13, fontWeight:700, color:'var(--txt)', marginBottom:12 }}>⏳ Pending Tasks for Approval</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {awaitingApproval.map(t=>{
                    const pb = t.pointsBreakdown;
                    return (
                      <div key={t.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 14px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:10 }}>
                        <div>
                          <div style={{ fontWeight:700, color:'var(--txt)', fontSize:13 }}>{t.title}</div>
                          {pb && (
                            <div style={{ fontSize:11, color:'var(--muted)', marginTop:4 }}>
                              Provisional Total: <b style={{ color:'var(--primary)' }}>{pb.total} pts</b>
                            </div>
                          )}
                        </div>
                        <button className="btn btn-primary btn-sm" onClick={() => onApprovePoints(t.id)}>
                          Approve {pb?.total} pts
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Adjust score */}
            <div className="card" style={{ padding:16 }}>
              <div style={{ fontSize:13, fontWeight:700, color:'var(--txt)', marginBottom:12 }}>✏️ Manual Score Adjustment</div>
              <div style={{ display:'flex', gap:10, alignItems:'flex-end', flexWrap:'wrap' }}>
                <div style={{ flex:'0 0 120px' }}>
                  <label style={{ fontSize:10, color:'var(--muted)', fontWeight:700, display:'block', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.05em' }}>Amount (±)</label>
                  <input className="input" type="number" placeholder="e.g. +10 or -5" value={adjAmount} onChange={e=>setAdjAmount(e.target.value)} />
                </div>
                <div style={{ flex:1, minWidth:180 }}>
                  <label style={{ fontSize:10, color:'var(--muted)', fontWeight:700, display:'block', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.05em' }}>Reason</label>
                  <input className="input" placeholder="Reason for adjustment..." value={adjReason} onChange={e=>setAdjReason(e.target.value)} />
                </div>
                <button className="btn btn-ghost" onClick={()=>{ if(adjAmount && adjReason){ onAdjust(Number(adjAmount), adjReason); setAdjAmount(''); setAdjReason(''); } }}>
                  Apply
                </button>
              </div>
            </div>

            {/* Grace points */}
            <div className="card" style={{ padding:16 }}>
              <div style={{ fontSize:13, fontWeight:700, color:'var(--txt)', marginBottom:4 }}>🎁 Award Grace Points</div>
              <div style={{ fontSize:12, color:'var(--muted)', marginBottom:12 }}>Grace points are special HR bonuses — they do not come from task performance.</div>
              <div style={{ display:'flex', gap:10, alignItems:'flex-end', flexWrap:'wrap' }}>
                <div style={{ flex:'0 0 120px' }}>
                  <label style={{ fontSize:10, color:'var(--muted)', fontWeight:700, display:'block', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.05em' }}>Points</label>
                  <input className="input" type="number" min="1" max="100" placeholder="e.g. 20" value={graceAmount} onChange={e=>setGraceAmount(e.target.value)} />
                </div>
                <div style={{ flex:1, minWidth:180 }}>
                  <label style={{ fontSize:10, color:'var(--muted)', fontWeight:700, display:'block', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.05em' }}>Reason</label>
                  <input className="input" placeholder="e.g. Exceptional presentation at client demo" value={graceReason} onChange={e=>setGraceReason(e.target.value)} />
                </div>
                <button className="btn btn-pink" onClick={()=>{ if(graceAmount && graceReason){ onAwardGrace(Number(graceAmount), graceReason); setGraceAmount(''); setGraceReason(''); } }}>
                  🎁 Award
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── ReviewsPage ── */
export default function ReviewsPage({ user, employees, tasks, setTasks, gracePts, setGracePts, setEmployees }) {
  const isHR = user.role === 'hr';
  const isLead = user.role === 'team-lead';
  const isEmp = user.role === 'employee';
  const isManager = isHR || isLead;

  // For HR/Lead we need to select an employee. For an employee, we lock it to themselves.
  const empsList = employees.filter(e => e.role === 'employee');
  const [selectedId, setSelectedId] = useState(isEmp ? user._id : empsList[0]?._id);
  const [report, setReport] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const selectedEmp = employees.find(e=>e._id===selectedId) || empsList[0];
  const empGrace    = gracePts[selectedId] || [];
  
  const empTasks    = tasks.filter(t=>t.assigneeId===selectedEmp?.id);
  const empReviews  = empTasks.filter(t=>t.status==='Reviewed');
  const awaitingApproval = empTasks.filter(t=>t.status==='AwaitingHRApproval');

  const flash = (msg) => { setSuccessMsg(msg); setTimeout(()=>setSuccessMsg(''), 3000); };

  const handleGenerate = () => {
    if (!selectedEmp) return;
    setReport(generatePerformanceReport(selectedEmp, tasks, empGrace));
  };

  const handleAdjust = (amount, reason) => {
    setEmployees(employees.map(e =>
      e._id === selectedId ? { ...e, points: Math.max(0, e.points + amount) } : e
    ));
    flash(`${amount > 0 ? '+' : ''}${amount} pts applied — "${reason}"`);
    if (report) setReport(r => ({ ...r, totalTaskPts: r.totalTaskPts + amount, grandTotal: r.grandTotal + amount }));
  };

  const handleGrace = (amount, reason) => {
    const gp = { _id:`gp-${Date.now()}`, amount, reason, awardedBy:user.name, date:new Date().toISOString().slice(0,10) };
    setGracePts({ ...gracePts, [selectedId]: [...empGrace, gp] });
    setEmployees(employees.map(e => e._id===selectedId ? { ...e, points: e.points+amount } : e));
    flash(`🎁 ${amount} grace points awarded!`);
    if (report) setReport(r=>({ ...r, gracePts:[...r.gracePts, gp], totalGrace: r.totalGrace+amount, grandTotal: r.grandTotal+amount }));
  };

  const handleApprovePoints = (taskId) => {
    const task = tasks.find(t=>t.id===taskId);
    if (!task) return;
    
    const totalPts = task.pointsBreakdown?.total || 0;
    const earlyCompletion = task.pointsBreakdown?.earlyCompletion;
    const assignee = employees.find(e=>e.id===task.assigneeId);

    // Finalize task points
    setTasks(tasks.map(t =>
      t.id === taskId ? { ...t, status:'Reviewed', pointsAwarded: totalPts } : t
    ));

    // Update employee points + streak
    if (assignee) {
      const newStreak = earlyCompletion ? assignee.streak + 1 : 0;
      setEmployees(employees.map(e =>
        e.id === task.assigneeId ? {
          ...e,
          points: e.points + totalPts,
          streak: newStreak,
          longestStreak: Math.max(e.longestStreak || 0, newStreak),
          tasksCompleted: (e.tasksCompleted||0) + 1,
          tasksOnTime: earlyCompletion ? (e.tasksOnTime||0) + 1 : (e.tasksOnTime||0),
        } : e
      ));
    }
    flash(`⭐ ${totalPts} points approved and awarded for "${task.title}"`);
  };

  return (
    <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:24, }}>
      <div>
        <h1 className="page-title">⭐ Performance Reviews</h1>
        <p style={{ color:'var(--muted)', marginTop:5, fontSize:13.5 }}>
          {isHR ? 'Review Lead evaluations, approve final points, generate reports & award grace points.' :
           isLead ? 'Generate team performance reports and view past reviews.' :
           'Generate your performance report and view completed task reviews.'}
        </p>
      </div>

      {successMsg && (
        <div style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:10, padding:'11px 16px', color:'var(--emerald)', fontWeight:600, fontSize:13 }}>
          ✅ {successMsg}
        </div>
      )}

      <div style={{ display:'grid', gridTemplateColumns: isManager ? '260px 1fr' : '1fr', gap:20 }}>
        {/* Employee list (Managers only) */}
        {isManager && (
          <div className="card" style={{ padding:18, height:'fit-content' }}>
            <div style={{ fontSize:11, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:12 }}>Select Employee</div>
            <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
              {empsList.map(emp=>{
                const grace = (gracePts[emp._id]||[]).reduce((a,g)=>a+g.amount,0);
                const reviewedCount = tasks.filter(t=>t.assigneeId===emp.id && t.status==='Reviewed').length;
                const pendingApproval = tasks.filter(t=>t.assigneeId===emp.id && t.status==='AwaitingHRApproval').length;

                return (
                  <div key={emp._id} onClick={()=>{ setSelectedId(emp._id); setReport(null); }}
                    style={{
                      display:'flex', alignItems:'center', gap:10, padding:'11px 12px', borderRadius:11, cursor:'pointer',
                      background: selectedId===emp._id ? 'rgba(79,70,229,0.08)' : 'var(--bg)',
                      border:`1px solid ${selectedId===emp._id ? 'var(--primary)' : 'var(--border)'}`,
                      transition:'all 0.18s',
                    }}>
                    <div className="avatar" style={{ width:34, height:34, background:emp.avatarColor, color:'#fff', fontSize:12 }}>{initials(emp.name)}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:700, fontSize:13, color:'var(--txt)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{emp.name}</div>
                      <div style={{ fontSize:11, color:'var(--muted)' }}>{reviewedCount} reviewed</div>
                    </div>
                    {pendingApproval > 0 && isHR && (
                      <span className="badge" style={{ background:'rgba(79,70,229,0.1)', color:'var(--primary)', padding:'2px 6px', fontSize:10 }}>{pendingApproval} WAIT</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Generate report button (Now visible to employees too!) */}
          <div className="card-glow" style={{ padding:22 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:14 }}>
              <div>
                <div className="section-title" style={{ marginBottom:4 }}>🤖 Automated Performance Report</div>
                <div style={{ fontSize:12.5, color:'var(--muted)' }}>
                  Generate a detailed analysis for <b style={{ color:'var(--txt2)' }}>{selectedEmp?.name}</b> — includes points breakdown, speed analysis & AI insights.
                </div>
              </div>
              <button className="btn btn-primary" onClick={handleGenerate} style={{ padding:'11px 24px', fontSize:14 }}>
                📊 Generate Report
              </button>
            </div>
          </div>

          {/* Pending HR Approvals moved to Report Modal */}

          {/* Reviewed tasks list */}
          <div className="card" style={{ padding:22 }}>
            <div className="section-title" style={{ marginBottom:16 }}>
              {isManager ? `${selectedEmp?.name}'s` : 'My'} Reviewed Tasks ({empReviews.length})
            </div>
            {empReviews.length === 0 ? (
              <div style={{ textAlign:'center', color:'var(--muted)', padding:'32px 0', fontSize:13 }}>No reviewed tasks yet.</div>
            ) : empReviews.map(t=>{
              const dc = DIFFICULTY_CFG[t.difficulty] || DIFFICULTY_CFG.Medium;
              return (
                <div key={t.id} style={{ marginBottom:14, padding:'14px 16px', background:'var(--bg)', border:'1px solid var(--border)', borderRadius:12, borderLeft:`3px solid ${dc.color}` }}>
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12 }}>
                    <div style={{ flex:1 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:6 }}>
                        <span style={{ fontWeight:700, color:'var(--txt)', fontSize:14 }}>{t.title}</span>
                        <span className="badge" style={{ background:dc.bg, color:dc.color }}>{t.difficulty}</span>
                      </div>
                      <div style={{ display:'flex', gap:2, marginBottom:8 }}>
                        {[1,2,3,4,5].map(s=><span key={s} style={{ fontSize:15, color:'#F59E0B', opacity:s<=t.reviewRating?1:0.2 }}>★</span>)}
                      </div>
                      {t.teamLeadReview && <p style={{ fontSize:12.5, color:'var(--txt2)', fontStyle:'italic', lineHeight:1.6 }}>"{t.teamLeadReview}"</p>}
                      {t.pointsBreakdown && (
                        <div style={{ display:'flex', gap:14, fontSize:11, color:'var(--muted)', marginTop:8, flexWrap:'wrap' }}>
                          <span>Base: <b style={{ color:'var(--txt)' }}>{t.pointsBreakdown.base}</b></span>
                          <span>Speed: <b style={{ color:t.pointsBreakdown.speedPts>=0?'var(--emerald)':'var(--rose)' }}>{t.pointsBreakdown.speedPts>=0?'+':''}{t.pointsBreakdown.speedPts}</b></span>
                          <span>Quality: <b style={{ color:t.pointsBreakdown.qualityPts>=0?'var(--cyan)':'var(--orange)' }}>{t.pointsBreakdown.qualityPts>=0?'+':''}{t.pointsBreakdown.qualityPts}</b></span>
                          {t.pointsBreakdown.streakBonus>0 && <span>Streak: <b style={{ color:'var(--amber)' }}>+{t.pointsBreakdown.streakBonus}</b></span>}
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign:'right', flexShrink:0 }}>
                      <div style={{ fontSize:26, fontWeight:900, color:'var(--primary)', letterSpacing:-1 }}>+{t.pointsAwarded}</div>
                      <div style={{ fontSize:11, color:'var(--muted)' }}>pts awarded</div>
                      <div style={{ fontSize:11, color: t.pointsBreakdown?.earlyCompletion ? 'var(--emerald)' : 'var(--rose)', marginTop:4 }}>
                        {t.pointsBreakdown?.earlyCompletion ? `🚀 ${Math.abs(t.pointsBreakdown.hourDiff)}h early` : `⚠️ ${Math.abs(t.pointsBreakdown?.hourDiff||0)}h late`}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </div>

      {/* Report Modal */}
      {report && (
        <ReportModal
          report={report}
          isHR={isHR}
          awaitingApproval={awaitingApproval}
          onApprovePoints={handleApprovePoints}
          onAdjust={handleAdjust}
          onAwardGrace={handleGrace}
          onClose={()=>setReport(null)}
        />
      )}
    </div>
  );
}

