import React, { useState, useEffect } from 'react';

function useLocalStorageState(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    if (stored) {
      try { return JSON.parse(stored); } catch (e) { console.error('LocalStorage parse error for', key, e); }
    }
    return initialValue;
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import AdminDashboard from './AdminDashboard';
import EmployeeDashboard from './EmployeeDashboard';
import TasksPage from './TasksPage';
import LeaderboardPage from './LeaderboardPage';
import AttendancePage from './AttendancePage';
import SalaryPage from './SalaryPage';
import ReviewsPage from './ReviewsPage';
import QueriesPage from './QueriesPage';
import ComparePage from './ComparePage';
import ChatBot from './ChatBot';

/* ── Demo Employees ── */
const INIT_EMP = [
  { id:1, _id:'demo-user-1', name:'Sam',  department:'Design',      role:'employee', points:74,  attendance:96,  avatarColor:'#06B6D4', email:'sam@nextforce.in',   streak:2, longestStreak:4, tasksCompleted:3, tasksOnTime:2 },
  { id:2, _id:'demo-user-2', name:'Ram',  department:'Engineering', role:'employee', points:101, attendance:100, avatarColor:'#818CF8', email:'ram@nextforce.in',  streak:5, longestStreak:7, tasksCompleted:5, tasksOnTime:5 },
  { id:3, _id:'demo-user-3', name:'Ben',  department:'Marketing',   role:'employee', points:38,  attendance:82,  avatarColor:'#F43F5E', email:'ben@nextforce.in',    streak:0, longestStreak:3, tasksCompleted:4, tasksOnTime:2 },
  { id:4, _id:'demo-user-4', name:'Nick', department:'Engineering', role:'employee', points:128, attendance:98,  avatarColor:'#10B981', email:'nick@nextforce.in',   streak:7, longestStreak:10, tasksCompleted:6, tasksOnTime:6 },
  { id:5, _id:'demo-user-5', name:'Mike', department:'Design',      role:'employee', points:89,  attendance:94,  avatarColor:'#F59E0B', email:'mike@nextforce.in',   streak:3, longestStreak:5, tasksCompleted:4, tasksOnTime:3 },
  { id:6, _id:'demo-user-6', name:'Sara', department:'Marketing',   role:'employee', points:115, attendance:99,  avatarColor:'#EC4899', email:'sara@nextforce.in',   streak:4, longestStreak:8, tasksCompleted:7, tasksOnTime:6 },
];

/* ── Demo Tasks (rich model) ── */
const INIT_TASKS = [
  {
    id:101, title:'Redesign Landing Page', assigneeId:1, createdBy:'demo-lead-1',
    description:'Full redesign of the main landing page following the new brand guidelines. Include hero, features grid, testimonials and CTA sections.',
    difficulty:'Medium', priority:'Normal', etaHours:12, deadline:'2026-05-10',
    status:'Reviewed', submittedAt:'2026-05-03', actualHours:10,
    teamLeadReview:'Excellent work — finished ahead of schedule with outstanding quality. The hero section is particularly well executed.',
    reviewRating:5, pointsBreakdown:{ base:25, speedPts:4, qualityPts:10, streakBonus:7, total:46, earlyCompletion:true, hourDiff:2 },
    pointsAwarded:46,
  },
  {
    id:102, title:'Fix Authentication Bugs', assigneeId:2, createdBy:'demo-lead-1',
    description:'Resolve the 3 open Sentry issues related to JWT refresh token failures. Also improve error messaging on the login form.',
    difficulty:'Hard', priority:'Urgent', etaHours:8, deadline:'2026-05-12',
    status:'AwaitingLeadReview', submittedAt:'2026-05-08', actualHours:6,
    teamLeadReview:'', reviewRating:0, pointsBreakdown:null, pointsAwarded:0,
  },
  {
    id:103, title:'Write Q2 Marketing Report', assigneeId:3, createdBy:'demo-lead-1',
    description:'Compile and analyze all Q2 campaign metrics. Include channel breakdown, conversion rates, and recommendations for Q3.',
    difficulty:'Easy', priority:'Normal', etaHours:4, deadline:'2026-05-14',
    status:'InProgress', submittedAt:null, actualHours:null,
    teamLeadReview:'', reviewRating:0, pointsBreakdown:null, pointsAwarded:0,
  },
  {
    id:104, title:'Refactor API Service Layer', assigneeId:4, createdBy:'demo-lead-1',
    description:'Extract all API calls into a centralized service layer using repository pattern. Add proper error handling and request caching.',
    difficulty:'Critical', priority:'Urgent', etaHours:20, deadline:'2026-05-16',
    status:'AwaitingHRApproval', submittedAt:'2026-05-07', actualHours:15,
    teamLeadReview:'Impressive refactor. The new architecture is clean and well-tested. API response times improved by 40%.',
    reviewRating:5, pointsBreakdown:{ base:60, speedPts:20, qualityPts:10, streakBonus:30, total:120, earlyCompletion:true, hourDiff:5 },
    pointsAwarded:0, // Not awarded yet
  },
];

/* ── Attendance ── */
const INIT_ATT = [
  { _id:'a1', userId:'demo-user-1', date:'2026-05-01', status:'Present' },
  { _id:'a2', userId:'demo-user-1', date:'2026-05-02', status:'Present' },
  { _id:'a3', userId:'demo-user-1', date:'2026-05-05', status:'Leave'   },
  { _id:'a4', userId:'demo-user-2', date:'2026-05-01', status:'Present' },
  { _id:'a5', userId:'demo-user-2', date:'2026-05-02', status:'Present' },
  { _id:'a6', userId:'demo-user-3', date:'2026-05-01', status:'Absent'  },
  { _id:'a7', userId:'demo-user-3', date:'2026-05-02', status:'Present' },
];

/* ── Salaries (Realistic INR) ── */
const INIT_SAL = {
  'demo-user-1':{ baseSalary:45000, bonus:5000,  deductions:2000, payPeriod:'May 2026' },
  'demo-user-2':{ baseSalary:62000, bonus:8000,  deductions:3500, payPeriod:'May 2026' },
  'demo-user-3':{ baseSalary:38000, bonus:2000,  deductions:1500, payPeriod:'May 2026' },
  'demo-user-4':{ baseSalary:75000, bonus:12000, deductions:4000, payPeriod:'May 2026' },
  'demo-user-5':{ baseSalary:52000, bonus:6000,  deductions:2500, payPeriod:'May 2026' },
};

/* ── Grace Points (HR only) ── */
const INIT_GRACE = {};

/* ── Queries ── */
const INIT_QUERIES = [
  { _id:'q1', text:'Can I roll over my unused leave days to next quarter?', date:'2026-05-08', status:'Pending', anonymous:true },
  { _id:'q2', text:'Requesting update on the annual bonus disbursement timeline.', date:'2026-05-06', status:'Resolved', anonymous:false, submittedBy:'Ben', resolution:'Bonuses are scheduled for May 30th. Payslips will reflect the updated amount.' },
];

/* ── Nav ── */
const NAV_HR = [
  { path:'/',            icon:'📊', label:'Dashboard'   },
  { path:'/attendance',  icon:'📅', label:'Attendance'  },
  { path:'/salary',      icon:'💰', label:'Salary'      },
  { path:'/tasks',       icon:'✅', label:'Tasks'       },
  { path:'/reviews',     icon:'⭐', label:'Reviews'     },
  { path:'/leaderboard', icon:'🏆', label:'Leaderboard' },
  { path:'/compare',     icon:'⚖️', label:'Compare'     },
  { path:'/queries',     icon:'💬', label:'Queries'     },
];
const NAV_LEAD = [
  { path:'/',            icon:'📊', label:'Dashboard'   },
  { path:'/attendance',  icon:'📅', label:'Attendance'  },
  { path:'/tasks',       icon:'✅', label:'Tasks'       },
  { path:'/reviews',     icon:'⭐', label:'Reviews'     },
  { path:'/leaderboard', icon:'🏆', label:'Leaderboard' },
  { path:'/compare',     icon:'⚖️', label:'Compare'     },
  { path:'/queries',     icon:'💬', label:'Queries'     },
];
const NAV_EMP = [
  { path:'/',            icon:'📊', label:'My Dashboard' },
  { path:'/attendance',  icon:'📅', label:'Attendance'   },
  { path:'/salary',      icon:'💰', label:'My Salary'    },
  { path:'/tasks',       icon:'✅', label:'My Tasks'     },
  { path:'/reviews',     icon:'⭐', label:'My Reviews'   },
  { path:'/leaderboard', icon:'🏆', label:'Leaderboard'  },
  { path:'/compare',     icon:'⚖️', label:'Compare'      },
  { path:'/queries',     icon:'💬', label:'Queries'      },
];

function initials(name){ return name.split(' ').map(n=>n[0]).join('').slice(0,2).toUpperCase(); }

export default function MainLayout({ user, onLogout }) {
  const navigate  = useNavigate();
  const location  = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const [employees, setEmployees] = useLocalStorageState('hrm_employees_v4', INIT_EMP);
  const [tasks, setTasks]         = useLocalStorageState('hrm_tasks_v4', INIT_TASKS);
  const [attendance, setAttendance] = useLocalStorageState('hrm_attendance_v4', INIT_ATT);
  const [salaries, setSalaries]   = useLocalStorageState('hrm_salaries_v4', INIT_SAL);
  const [gracePts, setGracePts]   = useLocalStorageState('hrm_gracePts_v4', INIT_GRACE);
  const [queries, setQueries]     = useLocalStorageState('hrm_queries_v4', INIT_QUERIES);

  let navItems = NAV_EMP;
  if (user.role === 'hr') navItems = NAV_HR;
  if (user.role === 'team-lead') navItems = NAV_LEAD;

  const ctx = { user, employees, setEmployees, tasks, setTasks, attendance, setAttendance, salaries, setSalaries, gracePts, setGracePts, queries, setQueries };

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
      {/* Sidebar */}
      <aside className="sidebar" style={{
        width: collapsed ? 64 : 232, flexShrink:0, display:'flex', flexDirection:'column',
        transition:'width 0.22s', overflow:'hidden', position:'relative',
      }}>
        {/* Brand */}
        <div style={{ padding:'18px 14px', borderBottom:'1px solid var(--sidebar-border)', display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#5B5FEF,#818CF8)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:17, flexShrink:0, boxShadow:'0 4px 12px rgba(91,95,239,0.4)' }}>🏢</div>
          {!collapsed && <div><div style={{ fontWeight:800, fontSize:14, color:'#FFFFFF' }}>NextForce</div><div style={{ fontSize:10, color:'var(--sidebar-txt)' }}>v2.1</div></div>}
        </div>

        {/* Nav */}
        <nav style={{ flex:1, padding:'12px 8px', overflowY:'auto', overflowX:'hidden' }}>
          {navItems.map(item => {
            const active = location.pathname === item.path;
            return (
              <div
                key={item.path}
                className={`sidebar-link${active?' active':''}`}
                onClick={() => navigate(item.path)}
                title={collapsed ? item.label : ''}
                style={collapsed ? { justifyContent:'center', paddingLeft:10, paddingRight:10 } : {}}
              >
                <span style={{ fontSize:17, flexShrink:0 }}>{item.icon}</span>
                {!collapsed && <span>{item.label}</span>}
              </div>
            );
          })}
        </nav>
        {/* User block */
}
        {!collapsed && (
          <div style={{ padding:'12px 14px', borderTop:'1px solid var(--sidebar-border)' }}>
            <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:10 }}>
              <div className="avatar" style={{ width:34, height:34, background: user.avatarColor || '#5B5FEF', color:'#fff', fontSize:12 }}>{initials(user.name)}</div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:13, color:'#FFFFFF', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{user.name}</div>
                <div style={{ fontSize:11, color:'var(--sidebar-txt)', textTransform:'capitalize' }}>
                  {user.role === 'hr' ? 'HR Admin' : user.role === 'team-lead' ? 'Team Lead' : 'Employee'}
                </div>
              </div>
            </div>
            <button onClick={onLogout} style={{ width:'100%', display:'flex', alignItems:'center', gap:8, fontSize:12, fontWeight:600, color:'var(--sidebar-txt)', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:'var(--radius-sm)', padding:'8px 14px', cursor:'pointer', transition:'all 0.18s' }} onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.12)'} onMouseLeave={e=>e.currentTarget.style.background='rgba(255,255,255,0.06)'}>
              🚪 Log Out
            </button>
          </div>
        )}
      </aside>

      {/* Main */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', background:'var(--bg)' }}>
        {/* Topbar */}
        <header style={{
          height:56, flexShrink:0, display:'flex', alignItems:'center', padding:'0 24px', gap:14,
          borderBottom:'1px solid var(--border)',
          background:'var(--surface)',
          position:'sticky', top:0, zIndex:9,
          boxShadow:'0 1px 4px rgba(15,28,46,0.06)',
        }}>
          <button onClick={() => setCollapsed(v=>!v)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--muted)', fontSize:20, display:'flex', alignItems:'center' }}>☰</button>
          <div style={{ flex:1 }} />
          {/* Streak badge in header (Only for employees) */}
          {user.role === 'employee' && user.streak >= 2 && (
            <div className="streak-badge">🔥 {user.streak} streak</div>
          )}
          <div className="avatar" style={{ width:34, height:34, background: user.avatarColor || '#4F46E5', color:'#fff', fontSize:12 }}>{initials(user.name)}</div>
          <div>
            <div style={{ fontSize:13, fontWeight:700, color:'var(--txt)' }}>{user.name}</div>
            <div style={{ fontSize:10, color:'var(--muted)', textTransform:'capitalize' }}>
              {user.role === 'hr' ? 'HR Admin' : user.role === 'team-lead' ? 'Team Lead' : 'Employee'}
            </div>
          </div>
        </header>

        {/* Page */}
        <main style={{ flex:1, overflow:'auto', padding:'24px 28px 24px 28px' }}>
          <Routes>
            <Route path="/"            element={(user.role === 'hr' || user.role === 'team-lead') ? <AdminDashboard {...ctx}/> : <EmployeeDashboard {...ctx}/>} />
            <Route path="/attendance"  element={<AttendancePage {...ctx}/>} />
            <Route path="/salary"      element={<SalaryPage {...ctx}/>} />
            <Route path="/tasks"       element={<TasksPage {...ctx}/>} />
            <Route path="/reviews"     element={<ReviewsPage {...ctx}/>} />
            <Route path="/leaderboard" element={<LeaderboardPage {...ctx}/>} />
            <Route path="/compare"     element={<ComparePage {...ctx}/>} />
            <Route path="/queries"     element={<QueriesPage {...ctx}/>} />
          </Routes>
        </main>
      </div>
      {/* Floating AI Chatbot */}
      <ChatBot user={user} employees={employees} tasks={tasks} />
    </div>
  );
}

