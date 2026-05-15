import React, { useState } from 'react';
import { DIFFICULTY_CFG, PRIORITY_CFG, calculateTaskPoints, getStreakMultiplier } from '../utils/pointsEngine';

function initials(n) { return n.split(' ').map(x => x[0]).join('').slice(0, 2).toUpperCase(); }

/* ── Star Rating Input ── */
const StarRating = ({ value, onChange }) => (
  <div className="stars">
    {[1, 2, 3, 4, 5].map(s => (
      <span key={s} className={`star${s <= value ? ' on' : ''}`} onClick={() => onChange(s)}>★</span>
    ))}
  </div>
);

/* ── Points Breakdown Card ── */
const PointsBreakdown = ({ pb }) => {
  if (!pb) return null;
  const rows = [
    { label: 'Base Points', val: pb.base, color: 'var(--primary)' },
    { label: 'Speed Bonus', val: pb.speedPts, color: pb.speedPts >= 0 ? 'var(--emerald)' : 'var(--rose)' },
    { label: 'Quality Bonus', val: pb.qualityPts, color: pb.qualityPts >= 0 ? 'var(--cyan)' : 'var(--orange)' },
    { label: 'Streak Bonus', val: pb.streakBonus, color: 'var(--amber)' },
  ];
  return (
    <div style={{ background: 'rgba(79,70,229,0.05)', border: '1px solid rgba(79,70,229,0.15)', borderRadius: 10, padding: 14, marginTop: 12 }}>
      <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 700, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Points Breakdown</div>
      {rows.map(r => (
        <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5, fontSize: 12 }}>
          <span style={{ color: 'var(--muted)' }}>{r.label}</span>
          <span style={{ fontWeight: 700, color: r.color }}>{r.val >= 0 ? '+' : ''}{r.val}</span>
        </div>
      ))}
      <div style={{ borderTop: '1px solid var(--border)', marginTop: 8, paddingTop: 8, display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 800, color: 'var(--txt)', fontSize: 13 }}>Total provisional pts</span>
        <span style={{ fontWeight: 900, color: 'var(--primary)', fontSize: 16 }}>{pb.total} pts</span>
      </div>
    </div>
  );
};

/* ── Assign Task Panel (team lead only) ── */
const AssignPanel = ({ employees, onAssign }) => {
  const [form, setForm] = useState({ title: '', description: '', difficulty: 'Medium', priority: 'Normal', etaHours: '', deadline: '', assigneeId: employees.filter(e => e.role === 'employee')[0]?.id || 1 });
  const set = k => v => setForm(f => ({ ...f, [k]: v }));
  const cfg = DIFFICULTY_CFG[form.difficulty];
  const emps = employees.filter(e => e.role === 'employee');

  const handleSubmit = () => {
    if (!form.title.trim() || !form.description.trim() || !form.etaHours || !form.deadline) return;
    onAssign({ ...form, etaHours: Number(form.etaHours), assigneeId: Number(form.assigneeId) });
    setForm({ title: '', description: '', difficulty: 'Medium', priority: 'Normal', etaHours: '', deadline: '', assigneeId: emps[0]?.id || 1 });
  };

  return (
    <div className="card" style={{ padding: 24, borderLeft: `3px solid ${cfg.color}` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>➕</div>
        <div>
          <div className="section-title">Assign New Task</div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>Fill all fields — description helps employees understand expectations</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Task Title *</label>
          <input className="input" value={form.title} onChange={e => set('title')(e.target.value)} placeholder="e.g. Refactor Auth Module" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Assignee *</label>
          <select className="input" value={form.assigneeId} onChange={e => set('assigneeId')(e.target.value)}>
            {emps.map(e => <option key={e.id} value={e.id}>{e.name} — {e.department}</option>)}
          </select>
        </div>
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Description *</label>
        <textarea className="input" rows={3} value={form.description} onChange={e => set('description')(e.target.value)} placeholder="Describe the task in detail..." style={{ resize: 'vertical', minHeight: 80 }} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Difficulty *</label>
          <select className="input" value={form.difficulty} onChange={e => set('difficulty')(e.target.value)}>
            {Object.keys(DIFFICULTY_CFG).map(d => <option key={d}>{d}</option>)}
          </select>
          <div style={{ marginTop: 5, fontSize: 11, color: cfg.color }}>Base: {cfg.base} pts</div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Priority *</label>
          <select className="input" value={form.priority} onChange={e => set('priority')(e.target.value)}>
            {Object.keys(PRIORITY_CFG).map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>ETA (hours) *</label>
          <input className="input" type="number" min="0.5" step="0.5" value={form.etaHours} onChange={e => set('etaHours')(e.target.value)} placeholder="e.g. 8" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>Deadline *</label>
          <input className="input" type="date" value={form.deadline} onChange={e => set('deadline')(e.target.value)} />
        </div>
      </div>

      <button className="btn btn-primary" onClick={handleSubmit} style={{ marginTop: 16 }}>🚀 Dispatch Task</button>
    </div>
  );
};

/* ── Review Panel (team lead writes review after employee submits) ── */
const ReviewPanel = ({ task, employees, onReview, onClose }) => {
  const [rating, setRating] = useState(3);
  const [text, setText] = useState('');
  const assignee = employees.find(e => e.id === task.assigneeId);
  const preview = assignee ? calculateTaskPoints(task, task.actualHours, rating, assignee.streak) : null;

  const handleSubmit = () => {
    if (!text.trim() || !rating) return;
    onReview(task.id, rating, text);
    onClose();
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 100, padding: '40px 24px', overflow: 'auto' }}>
      <div className="card" style={{ margin: 'auto', width: '100%', maxWidth: 600, padding: 28, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <div className="section-title">✍️ Write Performance Review</div>
            <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>for <b style={{ color: 'var(--txt)' }}>{assignee?.name}</b> → {task.title}</div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        {/* Task summary */}
        <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', marginBottom: 18, fontSize: 13 }}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', color: 'var(--muted)' }}>
            <span>⏱ ETA: <b style={{ color: 'var(--txt)' }}>{task.etaHours}h</b></span>
            <span>✅ Actual: <b style={{ color: task.actualHours <= task.etaHours ? 'var(--emerald)' : 'var(--rose)' }}>{task.actualHours}h</b></span>
            <span>{task.actualHours <= task.etaHours ? '🚀' : '⚠️'} <b style={{ color: task.actualHours <= task.etaHours ? 'var(--emerald)' : 'var(--rose)' }}>{Math.abs(task.etaHours - task.actualHours).toFixed(1)}h {task.actualHours <= task.etaHours ? 'ahead' : 'behind'}</b></span>
          </div>
        </div>

        {/* Star rating */}
        <div style={{ marginBottom: 18 }}>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>Quality Rating *</label>
          <StarRating value={rating} onChange={setRating} />
          <div style={{ marginTop: 8, fontSize: 12, color: ['#F43F5E', '#F97316', '#F59E0B', '#10B981', '#4F46E5'][rating - 1] }}>
            {['Poor — below expectations', 'Needs improvement', 'Meets expectations', 'Great work', 'Exceptional — exceeds all expectations'][rating - 1]}
            <span style={{ color: 'var(--muted)', marginLeft: 8 }}>({['−10', '−5', '+0', '+5', '+10'][rating - 1]} quality pts)</span>
          </div>
        </div>

        {/* Review text */}
        <div style={{ marginBottom: 18 }}>
          <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Review Notes *</label>
          <textarea className="input" rows={4} value={text} onChange={e => setText(e.target.value)} placeholder="Provide constructive feedback..." style={{ resize: 'vertical' }} />
        </div>

        {/* Live points preview */}
        {preview && (
          <div style={{ marginBottom: 18 }}>
            <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8 }}>Provisional Points Preview</div>
            <PointsBreakdown pb={{ ...preview, hourDiff: preview.hourDiff }} />
            {assignee?.streak >= 3 && (
              <div className="streak-badge" style={{ marginTop: 10, display: 'inline-flex' }}>
                {getStreakMultiplier(assignee.streak).label}
              </div>
            )}
            <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>Note: Final points are subject to HR approval.</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" onClick={handleSubmit} style={{ flex: 1 }}>Submit Review to HR</button>
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

/* ── Task Card ── */
const TaskCard = ({ task, employees, user, onComplete, onReview }) => {
  const [actualHours, setActualHours] = useState('');
  const assignee = employees.find(e => e.id === task.assigneeId);
  const dcfg = DIFFICULTY_CFG[task.difficulty] || DIFFICULTY_CFG.Medium;
  const pcfg = PRIORITY_CFG[task.priority] || PRIORITY_CFG.Normal;

  const isAssignee = assignee?._id === user._id;
  const isLead = user.role === 'team-lead';
  const isHR = user.role === 'hr';

  const statusInfo = {
    Pending: { c: '#F59E0B', bg: 'rgba(245,158,11,0.12)', icon: '⏳', label: 'Pending' },
    InProgress: { c: '#06B6D4', bg: 'rgba(6,182,212,0.12)', icon: '🔄', label: 'In Progress' },
    AwaitingLeadReview: { c: '#EC4899', bg: 'rgba(236,72,153,0.12)', icon: '👀', label: 'Awaiting Lead Review' },
    AwaitingHRApproval: { c: '#4F46E5', bg: 'rgba(79,70,229,0.12)', icon: '🛡️', label: 'Awaiting HR Approval' },
    Reviewed: { c: '#10B981', bg: 'rgba(16,185,129,0.12)', icon: '✅', label: 'Completed & Approved' },
  };
  const st = statusInfo[task.status] || statusInfo.Pending;

  return (
    <div className="card" style={{ padding: 20, borderLeft: `3px solid ${dcfg.color}` }}>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 14 }}>
        <div style={{ width: 42, height: 42, borderRadius: 11, background: dcfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
          {task.difficulty === 'Critical' ? '🔥' : task.difficulty === 'Hard' ? '💪' : task.difficulty === 'Medium' ? '⚡' : '✨'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
            <span style={{ fontWeight: 800, fontSize: 15, color: 'var(--txt)' }}>{task.title}</span>
            <span className="badge" style={{ background: dcfg.bg, color: dcfg.color }}>{task.difficulty}</span>
            <span className="badge" style={{ background: pcfg.bg, color: pcfg.color }}>{task.priority}</span>
            <span className="badge" style={{ background: st.bg, color: st.c }}>{st.icon} {st.label}</span>
          </div>
          <p style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.6 }}>{task.description}</p>
        </div>
        {/* Assignee chip */}
        {assignee && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0, background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 99, padding: '5px 12px' }}>
            <div className="avatar" style={{ width: 24, height: 24, background: assignee.avatarColor, color: '#fff', fontSize: 10 }}>{initials(assignee.name)}</div>
            <span style={{ fontSize: 12, color: 'var(--txt2)', fontWeight: 600 }}>{assignee.name}</span>
          </div>
        )}
      </div>

      {/* Meta row */}
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 12, color: 'var(--faint)', marginBottom: 14, paddingBottom: 14, borderBottom: '1px solid var(--border)' }}>
        <span>⏱ ETA: <b style={{ color: 'var(--txt2)' }}>{task.etaHours}h</b></span>
        {task.deadline && <span>📆 Deadline: <b style={{ color: 'var(--txt2)' }}>{task.deadline}</b></span>}
        {task.actualHours && <span>✅ Actual: <b style={{ color: task.actualHours <= task.etaHours ? 'var(--emerald)' : 'var(--rose)' }}>{task.actualHours}h</b></span>}
        {(task.status === 'Reviewed' || task.status === 'AwaitingHRApproval') && task.pointsAwarded > 0 && <span className="pts-pill">⭐ {task.pointsAwarded} pts awarded</span>}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        {/* Team lead: mark complete */}
        {isLead && (task.status === 'Pending' || task.status === 'InProgress') && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <input className="input" type="number" min="0.1" step="0.5" placeholder="Actual hours spent" style={{ width: 160 }} value={actualHours} onChange={e => setActualHours(e.target.value)} />
            <button className="btn btn-success" onClick={() => { if (actualHours) onComplete(task.id, Number(actualHours)); }}>
              Mark Complete & Ready for Review
            </button>
          </div>
        )}

        {/* Team lead: review */}
        {isLead && task.status === 'AwaitingLeadReview' && (
          <button className="btn btn-pink" onClick={() => onReview(task)}>
            ✍️ Write Review & Score
          </button>
        )}

        {/* Review text */}
        {task.teamLeadReview && (
          <div style={{ flex: 1, minWidth: 200, background: 'var(--bg)', borderRadius: 10, padding: '10px 14px', borderLeft: '2px solid var(--primary-light)' }}>
            <div style={{ fontSize: 10, color: 'var(--primary)', fontWeight: 700, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Team Lead Review</div>
            <div style={{ display: 'flex', gap: 2, marginBottom: 4 }}>
              {[1, 2, 3, 4, 5].map(s => <span key={s} style={{ fontSize: 14, color: '#F59E0B', opacity: s <= task.reviewRating ? 1 : 0.2 }}>★</span>)}
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--txt2)', lineHeight: 1.6, fontStyle: 'italic' }}>"{task.teamLeadReview}"</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Main TasksPage ── */
export default function TasksPage({ user, employees, setEmployees, tasks, setTasks }) {
  const [filter, setFilter] = useState('All');
  const [reviewTarget, setReviewTarget] = useState(null);
  const isLead = user.role === 'team-lead';
  const isHR = user.role === 'hr';
  const isEmp = user.role === 'employee';
  const me = employees.find(e => e._id === user._id) || employees[0];

  const handleAssign = (formData) => {
    setTasks([...tasks, {
      id: Date.now(), ...formData, status: 'Pending',
      submittedAt: null, actualHours: null,
      teamLeadReview: '', reviewRating: 0,
      pointsBreakdown: null, pointsAwarded: 0,
      createdBy: user._id,
    }]);
  };

  const handleComplete = (taskId, actualHours) => {
    setTasks(tasks.map(t =>
      t.id === taskId ? { ...t, status: 'AwaitingLeadReview', actualHours, submittedAt: new Date().toISOString().slice(0, 10) } : t
    ));
  };

  const handleReview = (taskId, rating, reviewText) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const assignee = employees.find(e => e.id === task.assigneeId);
    const pb = calculateTaskPoints(task, task.actualHours, rating, assignee?.streak || 0);

    // Moves to AwaitingHRApproval instead of Reviewed. HR approves in ReviewsPage.
    setTasks(tasks.map(t =>
      t.id === taskId ? {
        ...t, status: 'AwaitingHRApproval', reviewRating: rating, teamLeadReview: reviewText,
        pointsBreakdown: pb, pointsAwarded: 0, // points awarded when HR approves
      } : t
    ));
  };

  const statuses = ['All', 'Pending', 'InProgress', 'AwaitingLeadReview', 'AwaitingHRApproval', 'Reviewed'];
  const visibleTasks = tasks
    .filter(t => isEmp ? t.assigneeId === me.id : true)
    .filter(t => filter === 'All' ? true : t.status === filter);

  const awaitingLead = tasks.filter(t => t.status === 'AwaitingLeadReview');
  const awaitingHR = tasks.filter(t => t.status === 'AwaitingHRApproval');

  return (
    <div className="anim-up" style={{ display: 'flex', flexDirection: 'column', gap: 24, }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 className="page-title">✅ Tasks & Efficiency Tracker</h1>
          <p style={{ color: 'var(--muted)', marginTop: 5, fontSize: 13.5 }}>
            Complete tasks ahead of ETA to earn speed bonuses · HR finalizes all scores
          </p>
        </div>
        {isLead && awaitingLead.length > 0 && (
          <div style={{ background: 'rgba(236,72,153,0.1)', border: '1px solid rgba(236,72,153,0.3)', borderRadius: 10, padding: '8px 16px', fontSize: 13, color: 'var(--pink)', fontWeight: 700 }}>
            👀 {awaitingLead.length} task{awaitingLead.length > 1 ? 's' : ''} awaiting your review
          </div>
        )}
        {isHR && awaitingHR.length > 0 && (
          <div style={{ background: 'rgba(79,70,229,0.1)', border: '1px solid rgba(79,70,229,0.3)', borderRadius: 10, padding: '8px 16px', fontSize: 13, color: 'var(--primary)', fontWeight: 700 }}>
            🛡️ {awaitingHR.length} task{awaitingHR.length > 1 ? 's' : ''} pending HR approval
          </div>
        )}
      </div>

      {/* Assign Panel */}
      {isLead && <AssignPanel employees={employees} onAssign={handleAssign} />}

      {/* Points formula reference */}
      <div className="card" style={{ padding: '14px 18px' }}>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ fontSize: 12, color: 'var(--muted)' }}>
            <b style={{ color: 'var(--txt)', display: 'block', marginBottom: 4 }}>🎯 Points Formula</b>
            Base pts × difficulty + Speed + Quality + Streak multiplier
          </div>
          {Object.entries(DIFFICULTY_CFG).map(([key, cfg]) => (
            <div key={key} style={{ textAlign: 'center' }}>
              <div className="badge" style={{ background: cfg.bg, color: cfg.color, marginBottom: 4 }}>{key}</div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>{cfg.base} base</div>
            </div>
          ))}
          <div style={{ borderLeft: '1px solid var(--border)', paddingLeft: 20, fontSize: 12, color: 'var(--muted)', lineHeight: 1.7 }}>
            <div>🔥 3+ streak: <b style={{ color: 'var(--amber)' }}>+20%</b></div>
            <div>⚡ 5+ streak: <b style={{ color: 'var(--amber)' }}>+35%</b></div>
            <div>💎 10+ streak: <b style={{ color: 'var(--amber)' }}>+50%</b></div>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{
            padding: '6px 16px', borderRadius: 99, fontSize: 12.5, fontWeight: 600, cursor: 'pointer', border: 'none',
            background: filter === s ? 'var(--primary)' : 'var(--bg)',
            border: filter === s ? '1px solid var(--primary)' : '1px solid var(--border)',
            color: filter === s ? '#fff' : 'var(--muted)',
            transition: 'all 0.18s',
          }}>{s === 'AwaitingLeadReview' ? 'Lead Review' : s === 'AwaitingHRApproval' ? 'HR Approval' : s}</button>
        ))}
        <div style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--faint)' }}>{visibleTasks.length} task{visibleTasks.length !== 1 ? 's' : ''}</div>
      </div>

      {/* Tasks list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {visibleTasks.length === 0 && (
          <div className="card" style={{ padding: 48, textAlign: 'center', color: 'var(--muted)' }}>
            No tasks match this filter. {isLead ? 'Assign one above! 👆' : ''}
          </div>
        )}
        {visibleTasks.map(t => (
          <TaskCard key={t.id} task={t} employees={employees} user={user} onComplete={handleComplete} onReview={setReviewTarget} />
        ))}
      </div>

      {/* Review modal */}
      {reviewTarget && (
        <ReviewPanel task={reviewTarget} employees={employees} onReview={handleReview} onClose={() => setReviewTarget(null)} />
      )}
    </div>
  );
}

