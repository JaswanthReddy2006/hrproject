import React, { useState } from 'react';

function initials(n){ return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(); }

export default function SalaryPage({ user, employees, salaries, setSalaries }) {
  // If a team-lead navigates here manually, block them
  if (user.role === 'team-lead') {
    return (
      <div className="card" style={{ padding: 40, textAlign: 'center' }}>
        <h2 style={{ fontSize: 20, color: 'var(--txt)', fontWeight: 700 }}>Access Denied</h2>
        <p style={{ color: 'var(--muted)', marginTop: 8 }}>Team Leads do not have access to salary information.</p>
      </div>
    );
  }

  const isHR = user.role === 'hr';
  const [selId, setSelId] = useState(isHR ? employees[0]?._id : user._id);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(null);
  const [flash, setFlash] = useState('');

  const selEmp = employees.find(e=>e._id===selId)||employees[0];
  const sal    = salaries[selId] || { baseSalary:0, bonus:0, deductions:0, payPeriod:'N/A' };
  const net    = sal.baseSalary + sal.bonus - sal.deductions;

  const openEdit = () => { setForm({...sal}); setEditMode(true); };

  const handleSave = (e) => {
    e.preventDefault();
    setSalaries({ ...salaries, [selId]:{ baseSalary:Number(form.baseSalary), bonus:Number(form.bonus), deductions:Number(form.deductions), payPeriod:form.payPeriod }});
    setEditMode(false);
    setFlash('✅ Salary updated!');
    setTimeout(()=>setFlash(''),2500);
  };

  const formatINR = (val) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(val);

  return (
    <div className="anim-up" style={{ display:'flex', flexDirection:'column', gap:22, }}>
      <div>
        <h1 className="page-title">💰 Salary Management</h1>
        <p style={{ color:'var(--muted)', marginTop:5, fontSize:13.5 }}>View and manage employee salary packages.</p>
      </div>

      <div style={{ display:'grid', gridTemplateColumns: isHR ? '256px 1fr' : '1fr', gap:18 }}>
        {isHR && (
          <div className="card" style={{ padding:18, height:'fit-content' }}>
            <div style={{ fontSize:11, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.07em', marginBottom:12 }}>Select Employee</div>
            <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
              {employees.map(emp=>{
                const s = salaries[emp._id]||{baseSalary:0,bonus:0,deductions:0};
                const n = s.baseSalary+s.bonus-s.deductions;
                return (
                  <div key={emp._id} onClick={()=>{ setSelId(emp._id); setEditMode(false); }} style={{
                    display:'flex', alignItems:'center', gap:10, padding:'11px 12px', borderRadius:11, cursor:'pointer', transition:'all 0.18s',
                    background: selId===emp._id ? 'rgba(79,70,229,0.08)' : 'var(--bg)',
                    border:`1px solid ${selId===emp._id?'var(--primary)':'var(--border)'}`,
                  }}>
                    <div className="avatar" style={{ width:32, height:32, background:emp.avatarColor, color:'#fff', fontSize:11 }}>{initials(emp.name)}</div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:700, fontSize:13, color:'var(--txt)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{emp.name}</div>
                      <div style={{ fontSize:11, color:'var(--emerald)', fontWeight:700 }}>{formatINR(n)}/mo</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {/* Net hero */}
          <div className="card-glow" style={{ padding:26, textAlign:'center' }}>
            <div style={{ fontSize:12, color:'var(--muted)', fontWeight:600, marginBottom:8 }}>{isHR ? `${selEmp?.name}'s Net Salary` : 'Your Net Salary'} — {sal.payPeriod}</div>
            <div style={{ fontSize:52, fontWeight:900, color:'var(--emerald)', letterSpacing:-2, marginBottom:6 }}>{formatINR(net)}</div>
            <div style={{ fontSize:12, color:'var(--muted)' }}>Monthly take-home pay</div>
          </div>

          {/* Breakdown */}
          <div className="card" style={{ padding:22 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:18 }}>
              <div className="section-title">💼 Breakdown</div>
              {isHR && !editMode && <button className="btn btn-ghost btn-sm" onClick={openEdit}>✏️ Edit</button>}
            </div>

            {flash && <div style={{ background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:9, padding:'9px 14px', color:'var(--emerald)', fontSize:13, fontWeight:600, marginBottom:14 }}>{flash}</div>}

            {editMode ? (
              <form onSubmit={handleSave} style={{ display:'flex', flexDirection:'column', gap:14 }}>
                {[{k:'baseSalary',l:'Base Salary (₹)'},{k:'bonus',l:'Bonus (₹)'},{k:'deductions',l:'Deductions (₹)'},{k:'payPeriod',l:'Pay Period',t:'text'}].map(f=>(
                  <div key={f.k}>
                    <label style={{ display:'block', fontSize:10, color:'var(--muted)', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.05em', marginBottom:6 }}>{f.l}</label>
                    <input className="input" type={f.t||'number'} value={form[f.k]} onChange={e=>setForm({...form,[f.k]:e.target.value})} />
                  </div>
                ))}
                <div style={{ display:'flex', gap:10 }}>
                  <button type="submit" className="btn btn-primary">Save</button>
                  <button type="button" className="btn btn-ghost" onClick={()=>setEditMode(false)}>Cancel</button>
                </div>
              </form>
            ) : (
              <div>
                {[{ label:'💼 Base Salary', value:sal.baseSalary, color:'var(--primary)', sign:'+' },{ label:'🏆 Performance Bonus', value:sal.bonus, color:'var(--emerald)', sign:'+' },{ label:'📉 Deductions', value:sal.deductions, color:'var(--rose)', sign:'-' }].map(item=>(
                  <div key={item.label} style={{ marginBottom:16 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8 }}>
                      <span style={{ fontSize:13, color:'var(--muted)' }}>{item.label}</span>
                      <span style={{ fontSize:14, fontWeight:800, color:item.color }}>{item.sign}{formatINR(item.value)}</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill" style={{ width:`${Math.min(100,(item.value/100000)*100)}%`, background:item.color }} />
                    </div>
                  </div>
                ))}
                <div style={{ borderTop:'1px solid var(--border)', paddingTop:16, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontWeight:700, color:'var(--txt)', fontSize:14 }}>💵 Net Pay</span>
                  <span style={{ fontSize:28, fontWeight:900, color:'var(--emerald)' }}>{formatINR(net)}</span>
                </div>
              </div>
            )}
          </div>

          {isHR && (
            <div className="card" style={{ padding:22 }}>
              <div className="section-title" style={{ marginBottom:14 }}>📊 Team Salary Overview</div>
              <table className="tbl">
                <thead><tr><th>Employee</th><th>Base</th><th>Bonus</th><th>Net Pay</th></tr></thead>
                <tbody>
                  {employees.map(emp=>{
                    const s=salaries[emp._id]||{baseSalary:0,bonus:0,deductions:0};
                    return (
                      <tr key={emp._id}>
                        <td><div style={{ display:'flex', alignItems:'center', gap:8 }}><div className="avatar" style={{ width:28, height:28, background:emp.avatarColor, color:'#fff', fontSize:10 }}>{initials(emp.name)}</div><span style={{ fontWeight:600, color:'var(--txt)', fontSize:13 }}>{emp.name}</span></div></td>
                        <td>{formatINR(s.baseSalary)}</td>
                        <td><span style={{ color:'var(--emerald)', fontWeight:600 }}>+{formatINR(s.bonus)}</span></td>
                        <td><span style={{ fontWeight:800, color:'var(--txt)' }}>{formatINR(s.baseSalary+s.bonus-s.deductions)}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

