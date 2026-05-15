import React, { useState, useRef, useEffect } from 'react';

const GEMINI_KEY = 'AIzaSyDa3L9HHtwu8hbfkxiR2PXvTB-7pcr06ok';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`;

function initials(n){ return n.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(); }

const SYSTEM_PROMPT = `You are "HRM Assistant" — an intelligent HR management chatbot embedded inside an HRM portal. You help HR Admins, Team Leads, and Employees with:

- Understanding how the gamified points system works (difficulty levels, speed bonuses, streaks, grace points)
- HR policies (attendance, leave, salary, queries)
- Task management guidance (how to assign tasks, review them, complete them)
- Performance reviews and leaderboard explanations
- General HR best practices

Keep answers concise, friendly, and professional. Use bullet points where helpful. If asked about specific employee data you don't have access to, explain the portal features instead.`;

export default function ChatBot({ user, employees, tasks }) {
  const [open, setOpen]       = useState(false);
  const [input, setInput]     = useState('');
  const [messages, setMessages] = useState([
    { role:'assistant', text:`Hi ${user?.name?.split(' ')[0] || 'there'}! 👋 I'm your HRM Assistant. Ask me anything about tasks, points, reviews, policies, or how the portal works!` }
  ]);
  const [loading, setLoading] = useState(false);
  const [pulse, setPulse]     = useState(true);
  const bottomRef = useRef(null);
  const inputRef  = useRef(null);
  
  const isManager = user?.role === 'hr' || user?.role === 'team-lead';
  const empsList = employees.filter(e => e.role === 'employee');
  const [selectedEmpId, setSelectedEmpId] = useState(empsList[0]?._id);
  const queryEmpId = isManager ? selectedEmpId : user?._id;

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setPulse(false);
    }
  }, [open]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const buildContext = () => {
    const targetEmp = employees.find(e => e._id === queryEmpId) || user;
    const targetTasks = tasks.filter(t => t.assigneeId === targetEmp.id);
    const empStats = `${targetEmp.name} (${targetEmp.department}): ${targetEmp.points} pts, streak ${targetEmp.streak}, attendance ${targetEmp.attendance}%`;
    const taskSummary = `Total tasks: ${targetTasks.length}. Pending: ${targetTasks.filter(t=>t.status==='Pending').length}. Reviewed: ${targetTasks.filter(t=>t.status==='Reviewed').length}.`;
    return `Current user: ${user?.name} (${user?.role}). Context is specifically about Employee: ${empStats}. ${taskSummary}. Give a detailed analysis when asked about this employee's performance.`;
  };

  const send = async () => {
    const txt = input.trim();
    if (!txt || loading) return;

    const userMsg = { role:'user', text: txt };
    const newMsgs = [...messages, userMsg];
    setMessages(newMsgs);
    setInput('');
    setLoading(true);

    try {
      const history = newMsgs.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.text }]
      }));

      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: `${SYSTEM_PROMPT}\n\nPortal Context: ${buildContext()}` }] },
          contents: history,
          generationConfig: { maxOutputTokens: 512, temperature: 0.7 }
        })
      });

      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I had trouble responding. Please try again.';
      setMessages(prev => [...prev, { role:'assistant', text: reply }]);
    } catch (err) {
      setMessages(prev => [...prev, { role:'assistant', text: '⚠️ Connection error. Please check your internet and try again.' }]);
    } finally {
      setLoading(false);
    }
  };

  const QUICK = [
    'How are points calculated?',
    'What is a streak bonus?',
    'How do grace points work?',
    'Who is the top performer?',
  ];

  const renderText = (text) => {
    // simple markdown: bold, bullets
    return text.split('\n').map((line, i) => {
      const bold = line.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>').replace(/\*(.*?)\*/g, '<i>$1</i>');
      if (line.startsWith('* ') || line.startsWith('- ') || line.startsWith('• ')) {
        return <div key={i} style={{ display:'flex', gap:8, marginBottom:3 }}><span style={{ color:'var(--primary)', flexShrink:0 }}>•</span><span dangerouslySetInnerHTML={{ __html: bold.replace(/^[\*\-•]\s/, '') }} /></div>;
      }
      if (line.trim() === '') return <div key={i} style={{ height:6 }} />;
      return <div key={i} dangerouslySetInnerHTML={{ __html: bold }} style={{ marginBottom:3 }} />;
    });
  };

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          position:'fixed', bottom:28, right:28, zIndex:1000,
          width:58, height:58, borderRadius:'50%', border:'none',
          background:'linear-gradient(135deg, #5B5FEF, #818CF8)',
          color:'#fff', fontSize:26, cursor:'pointer',
          boxShadow:'0 8px 32px rgba(91,95,239,0.45)',
          display:'flex', alignItems:'center', justifyContent:'center',
          transition:'all 0.22s',
          animation: pulse ? 'chatPulse 2s ease-in-out infinite' : 'none',
        }}
        title="HRM Assistant"
      >
        {open ? '✕' : '🤖'}
      </button>

      {/* Unread dot */}
      {!open && pulse && (
        <div style={{
          position:'fixed', bottom:80, right:28, zIndex:1001,
          background:'var(--rose)', color:'#fff', fontSize:10, fontWeight:800,
          borderRadius:99, padding:'2px 7px', pointerEvents:'none',
          animation:'fadeIn 0.3s ease'
        }}>NEW</div>
      )}

      {/* Chat panel */}
      {open && (
        <div className="anim-in" style={{
          position:'fixed', bottom:100, right:28, zIndex:999,
          width:380, height:560,
          background:'var(--surface)',
          border:'1px solid var(--border)',
          borderRadius:20,
          boxShadow:'0 20px 60px rgba(15,28,46,0.22)',
          display:'flex', flexDirection:'column',
          overflow:'hidden',
        }}>
          {/* Header */}
          <div style={{
            padding:'16px 20px',
            background:'linear-gradient(135deg, #0F1C2E, #1E3A55)',
            display:'flex', alignItems:'center', gap:12, flexShrink:0,
          }}>
            <div style={{ width:38, height:38, borderRadius:12, background:'linear-gradient(135deg,#5B5FEF,#818CF8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>🤖</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, color:'#FFFFFF', fontSize:14 }}>HRM Assistant</div>
              <div style={{ fontSize:11, color:'#8FA8C4', marginTop:1 }}>
                <span style={{ display:'inline-block', width:7, height:7, borderRadius:'50%', background:'#10B981', marginRight:5 }} />
                Powered by Gemini AI
              </div>
            </div>
          </div>
          
          {/* Context Selector for Managers */}
          {isManager && (
             <div style={{ padding: '8px 16px', background: 'var(--bg)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
               <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase' }}>Focus On:</span>
               <select className="input" value={selectedEmpId} onChange={e=>setSelectedEmpId(e.target.value)} style={{ padding: '4px 8px', fontSize: 12, height: 'auto', flex: 1, border: 'none', background: 'transparent' }}>
                 {empsList.map(e => <option key={e._id} value={e._id}>{e.name} — {e.department}</option>)}
               </select>
             </div>
          )}

          {/* Messages */}
          <div style={{ flex:1, overflow:'auto', padding:16, display:'flex', flexDirection:'column', gap:12 }}>
            {messages.map((m, i) => (
              <div key={i} style={{ display:'flex', gap:10, alignItems:'flex-start', flexDirection: m.role==='user' ? 'row-reverse' : 'row' }}>
                {m.role === 'assistant' && (
                  <div style={{ width:30, height:30, borderRadius:9, background:'linear-gradient(135deg,#5B5FEF,#818CF8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, flexShrink:0, boxShadow:'0 2px 8px rgba(91,95,239,0.3)' }}>🤖</div>
                )}
                {m.role === 'user' && (
                  <div className="avatar" style={{ width:30, height:30, background: user?.avatarColor||'#5B5FEF', color:'#fff', fontSize:11, flexShrink:0 }}>{initials(user?.name||'U')}</div>
                )}
                <div style={{
                  maxWidth:'78%',
                  padding:'10px 14px',
                  borderRadius: m.role==='user' ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
                  background: m.role==='user'
                    ? 'linear-gradient(135deg, #5B5FEF, #818CF8)'
                    : 'var(--bg)',
                  color: m.role==='user' ? '#fff' : 'var(--txt)',
                  fontSize:13, lineHeight:1.55,
                  border: m.role==='assistant' ? '1px solid var(--border)' : 'none',
                  boxShadow: m.role==='user' ? '0 4px 12px rgba(91,95,239,0.25)' : 'var(--shadow-xs)',
                }}>
                  {renderText(m.text)}
                </div>
              </div>
            ))}

            {/* Quick questions (show when only 1 message) */}
            {messages.length === 1 && (
              <div style={{ display:'flex', flexWrap:'wrap', gap:7, marginTop:4 }}>
                {QUICK.map(q => (
                  <button key={q} onClick={() => { setInput(q); setTimeout(()=>{ setInput(''); send(); }, 0); setMessages(prev=>[...prev,{role:'user',text:q}]); }}
                    style={{ background:'var(--bg)', border:'1px solid var(--border)', borderRadius:99, padding:'5px 12px', fontSize:11.5, fontWeight:600, color:'var(--primary)', cursor:'pointer', transition:'all 0.15s' }}
                    onMouseEnter={e=>{ e.currentTarget.style.background='rgba(91,95,239,0.08)'; e.currentTarget.style.borderColor='var(--primary)'; }}
                    onMouseLeave={e=>{ e.currentTarget.style.background='var(--bg)'; e.currentTarget.style.borderColor='var(--border)'; }}
                  >{q}</button>
                ))}
              </div>
            )}

            {loading && (
              <div style={{ display:'flex', gap:10, alignItems:'center' }}>
                <div style={{ width:30, height:30, borderRadius:9, background:'linear-gradient(135deg,#5B5FEF,#818CF8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, flexShrink:0 }}>🤖</div>
                <div style={{ background:'var(--bg)', border:'1px solid var(--border)', borderRadius:'4px 14px 14px 14px', padding:'12px 16px', display:'flex', gap:5, alignItems:'center' }}>
                  {[0,1,2].map(i=>(
                    <div key={i} style={{ width:7, height:7, borderRadius:'50%', background:'var(--primary)', animation:`dotBounce 1.2s ${i*0.2}s ease-in-out infinite` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{ padding:'12px 16px', borderTop:'1px solid var(--border)', display:'flex', gap:10, flexShrink:0, background:'var(--surface)' }}>
            <input
              ref={inputRef}
              className="input"
              placeholder="Ask anything about HRM…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key==='Enter' && !e.shiftKey && (e.preventDefault(), send())}
              style={{ flex:1, fontSize:13, padding:'9px 13px' }}
            />
            <button
              onClick={send}
              disabled={!input.trim() || loading}
              style={{
                width:40, height:40, borderRadius:11, border:'none', flexShrink:0,
                background: input.trim() && !loading ? 'linear-gradient(135deg,#5B5FEF,#818CF8)' : 'var(--bg)',
                color: input.trim() && !loading ? '#fff' : 'var(--faint)',
                cursor: input.trim() && !loading ? 'pointer' : 'default',
                fontSize:18, display:'flex', alignItems:'center', justifyContent:'center',
                transition:'all 0.18s',
                boxShadow: input.trim() && !loading ? '0 4px 12px rgba(91,95,239,0.35)' : 'none',
              }}
            >↑</button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes chatPulse {
          0%,100% { box-shadow: 0 8px 32px rgba(91,95,239,0.45); }
          50%      { box-shadow: 0 8px 48px rgba(91,95,239,0.75), 0 0 0 10px rgba(91,95,239,0.12); }
        }
        @keyframes dotBounce {
          0%,60%,100% { transform:translateY(0); opacity:0.4; }
          30% { transform:translateY(-6px); opacity:1; }
        }
      `}</style>
    </>
  );
}

