import React, { useState } from 'react';

const ROLES = [
  { value: 'hr', label: 'HR Admin', icon: '🛡️', description: 'Full access to employees, salary, and reports.' },
  { value: 'team-lead', label: 'Team Lead', icon: '⚡', description: 'Assign tasks and provide initial reviews.' },
  { value: 'employee', label: 'Employee', icon: '👤', description: 'Complete tasks, track streaks, and view performance.' },
];

const EMPLOYEES = [
  { id:1, _id:'demo-user-1', name:'Sam', avatarColor:'#06B6D4' },
  { id:2, _id:'demo-user-2', name:'Ram', avatarColor:'#818CF8' },
  { id:3, _id:'demo-user-3', name:'Ben', avatarColor:'#F43F5E' },
  { id:4, _id:'demo-user-4', name:'Nick', avatarColor:'#10B981' },
  { id:5, _id:'demo-user-5', name:'Mike', avatarColor:'#F59E0B' },
  { id:6, _id:'demo-user-6', name:'Sara', avatarColor:'#EC4899' },
];

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('employee');
  const [error, setError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    // Demo validation
    setTimeout(() => {
      let valid = false;
      let loginUser = null;

      if (password === '123') {
        if (role === 'hr' && email.toLowerCase() === 'hr@nexforce.in') {
          valid = true;
          loginUser = { _id: 'demo-hr-1', name: 'Admin User', email, role: 'hr', avatarColor: '#4F46E5', streak: 0 };
        } else if (role === 'team-lead' && email.toLowerCase() === 'tm@nexforce.in') {
          valid = true;
          loginUser = { _id: 'demo-lead-1', name: 'Sarah Connor', email, role: 'team-lead', avatarColor: '#EC4899', streak: 0 };
        } else if (role === 'employee') {
          const emp = EMPLOYEES.find(e => e.name.toLowerCase() === email.toLowerCase());
          if (emp) {
            valid = true;
            loginUser = { _id: emp._id, name: emp.name, email: emp.name, role: 'employee', avatarColor: emp.avatarColor, streak: 5 };
          }
        }
      }

      if (valid) {
        onLogin(loginUser);
      } else {
        setError('Invalid credentials.');
        setIsSubmitting(false);
      }
    }, 800);
  };

  const fillDemo = () => {
    if (role === 'hr') setEmail('hr@nexforce.in');
    else if (role === 'team-lead') setEmail('tm@nexforce.in');
    else setEmail('Sam');
    setPassword('123');
  };

  return (
    <div style={{
      minHeight: '100vh', width: '100vw', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', position: 'relative', overflow: 'hidden',
      background: '#0B0F1A',
    }}>
      {/* Animated Background Mesh */}
      <div style={{
        position: 'absolute', top: '-10%', left: '-10%', width: '50%', height: '50%',
        background: 'radial-gradient(circle, rgba(91,95,239,0.15) 0%, transparent 70%)',
        filter: 'blur(80px)', animation: 'floatMesh 15s ease-in-out infinite alternate',
      }} />
      <div style={{
        position: 'absolute', bottom: '-10%', right: '-10%', width: '60%', height: '60%',
        background: 'radial-gradient(circle, rgba(236,72,153,0.1) 0%, transparent 70%)',
        filter: 'blur(100px)', animation: 'floatMesh 20s ease-in-out infinite alternate-reverse',
      }} />
      <div style={{
        position: 'absolute', top: '20%', right: '10%', width: '40%', height: '40%',
        background: 'radial-gradient(circle, rgba(14,165,233,0.08) 0%, transparent 70%)',
        filter: 'blur(90px)', animation: 'floatMesh 18s ease-in-out infinite alternate',
      }} />

      <div className="anim-up" style={{ width: '100%', maxWidth: '500px', position: 'relative', zIndex: 10 }}>
        {/* Logo & Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: '72px', height: '72px', borderRadius: '24px', marginBottom: '16px', fontSize: '32px',
            background: 'linear-gradient(135deg, #5B5FEF, #818CF8)',
            boxShadow: '0 12px 40px rgba(91,95,239,0.4), inset 0 0 15px rgba(255,255,255,0.3)',
            border: '1px solid rgba(255,255,255,0.2)',
          }}>🏢</div>
          <h1 className="grad-text" style={{ fontSize: '38px', fontWeight: 900, letterSpacing: '-1.5px', marginBottom: '8px' }}>HRM Portal</h1>
          <p style={{ color: '#8FA8C4', fontSize: '15px', fontWeight: 500 }}>Next-Gen Human Resource Management</p>
        </div>

        {/* Login Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '28px',
          padding: '40px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Inner Glow */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)'
          }} />

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            {/* Auto-fill Helper */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: 'rgba(91, 95, 239, 0.1)', border: '1px solid rgba(91, 95, 239, 0.2)',
              borderRadius: '14px', padding: '12px 16px',
            }}>
              <div>
                <div style={{ fontSize: '11px', color: '#818CF8', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '2px' }}>Quick Access</div>
                <div style={{ fontSize: '12px', color: '#6B8CAE' }}>Demo: <b style={{ color: '#FFFFFF' }}>{role === 'hr' ? 'hr@nexforce.in' : role === 'team-lead' ? 'tm@nexforce.in' : 'Employee Name'} / 123</b></div>
              </div>
              <button type="button" onClick={fillDemo} style={{
                background: 'rgba(255, 255, 255, 0.08)', border: '1px solid rgba(255, 255, 255, 0.15)',
                borderRadius: '8px', padding: '6px 12px', fontSize: '12px', fontWeight: 700, color: '#FFFFFF',
                cursor: 'pointer', transition: 'all 0.2s'
              }} onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.15)'} onMouseLeave={e => e.target.style.background = 'rgba(255,255,255,0.08)'}>
                Fill Info
              </button>
            </div>

            {/* Inputs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ position: 'relative' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#8FA8C4', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', marginLeft: '4px' }}>{role === 'employee' ? 'Employee Name' : 'Email Address'}</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', opacity: 0.7 }}>{role === 'employee' ? '👤' : '📧'}</span>
                  <input 
                    type="text" 
                    placeholder={role === 'employee' ? "e.g. Alice Smith" : "name@company.com"} 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    required 
                    style={{
                      width: '100%', padding: '14px 16px 14px 48px', background: 'rgba(255, 255, 255, 0.05)',
                      border: '1.5px solid rgba(255, 255, 255, 0.1)', borderRadius: '14px', color: '#FFFFFF',
                      fontSize: '15px', outline: 'none', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = '#5B5FEF';
                      e.target.style.background = 'rgba(255, 255, 255, 0.08)';
                      e.target.style.boxShadow = '0 0 0 4px rgba(91, 95, 239, 0.15)';
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                      e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              </div>

              <div style={{ position: 'relative' }}>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#8FA8C4', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px', marginLeft: '4px' }}>Password</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', fontSize: '18px', opacity: 0.7 }}>🔑</span>
                  <input 
                    type={showPass ? 'text' : 'password'} 
                    placeholder="••••••••" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    required 
                    style={{
                      width: '100%', padding: '14px 48px 14px 48px', background: 'rgba(255, 255, 255, 0.05)',
                      border: '1.5px solid rgba(255, 255, 255, 0.1)', borderRadius: '14px', color: '#FFFFFF',
                      fontSize: '15px', outline: 'none', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                    onFocus={e => {
                      e.target.style.borderColor = '#5B5FEF';
                      e.target.style.background = 'rgba(255, 255, 255, 0.08)';
                      e.target.style.boxShadow = '0 0 0 4px rgba(91, 95, 239, 0.15)';
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                      e.target.style.background = 'rgba(255, 255, 255, 0.05)';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                  <button type="button" onClick={() => setShowPass(v => !v)} style={{
                    position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', opacity: 0.6
                  }}>
                    {showPass ? '🙈' : '👁️'}
                  </button>
                </div>
              </div>
            </div>

            {/* Role Grid */}
            <div>
              <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#8FA8C4', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', marginLeft: '4px' }}>Select Workspace Role</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {ROLES.map(r => (
                  <div
                    key={r.value}
                    onClick={() => setRole(r.value)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '16px', padding: '14px 16px',
                      borderRadius: '16px', cursor: 'pointer', transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                      background: role === r.value ? 'rgba(91, 95, 239, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                      border: `2px solid ${role === r.value ? '#5B5FEF' : 'rgba(255, 255, 255, 0.08)'}`,
                      boxShadow: role === r.value ? '0 8px 24px rgba(91, 95, 239, 0.2)' : 'none',
                    }}
                  >
                    <div style={{
                      width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0,
                      background: role === r.value ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                      border: `1px solid ${role === r.value ? 'rgba(255, 255, 255, 0.3)' : 'rgba(255, 255, 255, 0.1)'}`,
                    }}>
                      {r.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 800, fontSize: '15px', color: role === r.value ? '#FFFFFF' : '#C8DDEF' }}>{r.label}</div>
                      <div style={{ fontSize: '11px', color: '#6B8CAE', marginTop: '2px' }}>{r.description}</div>
                    </div>
                    <div style={{
                      width: '20px', height: '20px', borderRadius: '50%', border: `2px solid ${role === r.value ? '#5B5FEF' : 'rgba(255, 255, 255, 0.2)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s'
                    }}>
                      {role === r.value && <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#FFFFFF', boxShadow: '0 0 10px #FFFFFF' }} />}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="anim-in" style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.3)', borderRadius: '12px', padding: '12px 16px', color: '#FDA4AF', fontSize: '13px', fontWeight: 600 }}>
                ⚠️ {error}
              </div>
            )}

            <button type="submit" disabled={isSubmitting} style={{
              width: '100%', padding: '16px', borderRadius: '16px', border: 'none',
              background: 'linear-gradient(135deg, #5B5FEF 0%, #7B7FFF 100%)',
              color: '#FFFFFF', fontSize: '16px', fontWeight: 800, cursor: isSubmitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 10px 30px rgba(91, 95, 239, 0.4)',
              transition: 'all 0.3s ease',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
              marginTop: '8px'
            }} onMouseEnter={e => { if(!isSubmitting) { e.target.style.transform = 'translateY(-2px)'; e.target.style.boxShadow = '0 15px 40px rgba(91, 95, 239, 0.5)'; } }} onMouseLeave={e => { if(!isSubmitting) { e.target.style.transform = 'none'; e.target.style.boxShadow = '0 10px 30px rgba(91, 95, 239, 0.4)'; } }}>
              {isSubmitting ? (
                <div style={{ width: '20px', height: '20px', border: '3px solid rgba(255,255,255,0.3)', borderTop: '3px solid #fff', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <>Sign In Securely <span style={{ fontSize: '18px' }}>➜</span></>
              )}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: '#4A6885', fontWeight: 500 }}>
          Protected by Enterprise-grade Security & AI Assistant
        </p>
      </div>

      <style>{`
        @keyframes floatMesh {
          0% { transform: translate(0, 0) scale(1); }
          100% { transform: translate(5%, 5%) scale(1.1); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
