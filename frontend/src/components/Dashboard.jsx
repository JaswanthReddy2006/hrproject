import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';
import AdminDashboard from './AdminDashboard';
import EmployeeDashboard from './EmployeeDashboard';

// Features for Tasks & Gamification
const LeaderboardTab = ({ employees }) => {
    const sorted = [...employees].sort((a, b) => b.points - a.points);
    return (
        <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-3xl font-black mb-6 text-gray-800 flex items-center gap-3">
                <span className="text-yellow-500 text-4xl">🏆</span> Department Leaderboard
            </h2>
            <div className="space-y-4">
                {sorted.map((e, idx) => (
                    <div key={e.id} className={`p-4 rounded-xl flex items-center justify-between border-2 ${idx === 0 ? 'bg-yellow-50 border-yellow-200' : idx === 1 ? 'bg-gray-50 border-gray-200' : idx === 2 ? 'bg-orange-50 border-orange-200' : 'border-transparent bg-white shadow-sm'}`}>
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${idx === 0 ? 'bg-yellow-500' : idx === 1 ? 'bg-gray-400' : idx === 2 ? 'bg-orange-400' : 'bg-blue-600'}`}>
                                #{idx + 1}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-gray-800">{e.name}</h3>
                                <p className="text-sm text-gray-500">{e.department}</p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="text-2xl font-black text-gray-900">{e.points} <span className="text-base font-bold text-gray-400">pts</span></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const TasksTab = ({ user, employees, setEmployees, tasks, setTasks }) => {
    const [title, setTitle] = useState('');
    const [difficulty, setDifficulty] = useState('Medium');
    const [eta, setEta] = useState('');
    const [assigneeId, setAssigneeId] = useState(employees[0].id);

    // Employee specific actual hours to complete
    const [actualHours, setActualHours] = useState({});

    const handleAssign = () => {
        if (!title || !eta) return;
        setTasks([...tasks, {
            id: Date.now(), title, difficulty, etaHours: Number(eta), assigneeId: Number(assigneeId), status: 'Pending', pointsAwarded: 0
        }]);
        setTitle(''); setEta('');
    };

    const handleComplete = (task) => {
        const actual = actualHours[task.id];
        if (!actual) return;

        // Gamification Logic: Points Calculation
        // Base points by difficulty
        const multiplier = task.difficulty === 'Hard' ? 3 : task.difficulty === 'Medium' ? 2 : 1;
        let baseEarn = multiplier * 5; 
        
        // Bonus points: if finished earlier than ETA
        const hourDifference = task.etaHours - Number(actual);
        let bonus = hourDifference > 0 ? hourDifference * 2 : hourDifference * 1; // Penalty if negative

        const totalEarned = Math.max(0, baseEarn + bonus); // Prevent negative total points for a task

        // Update Task
        setTasks(tasks.map(t => t.id === task.id ? { ...t, status: 'Completed', actualHours: Number(actual), pointsAwarded: totalEarned } : t));
        
        // Reward Employee
        setEmployees(employees.map(e => e.id === task.assigneeId ? { ...e, points: e.points + totalEarned } : e));
    };

    const myTasks = tasks.filter(t => user.role === 'admin' || t.assigneeId === employees.find(e => e.name === user.name)?.id);

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow">
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Tasks & Efficiency Tracker</h2>
                <p className="text-gray-500 mb-6">Completing hard tasks faster than the ETA multipliers earns you exponential bonus points!</p>
                
                {user.role === 'admin' && (
                    <div className="bg-blue-50 p-5 rounded-2xl border border-blue-100 mb-8">
                        <h3 className="font-bold text-blue-800 mb-4">Assign New Task (Team Lead View)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Task Title" className="md:col-span-2 p-3 rounded-xl border border-blue-200 outline-none" />
                            <select value={difficulty} onChange={e=>setDifficulty(e.target.value)} className="p-3 rounded-xl border border-blue-200 outline-none">
                                <option>Simple</option><option>Medium</option><option>Hard</option>
                            </select>
                            <input type="number" value={eta} onChange={e=>setEta(e.target.value)} placeholder="ETA (Hours)" className="p-3 rounded-xl border border-blue-200 outline-none" />
                            <select value={assigneeId} onChange={e=>setAssigneeId(e.target.value)} className="p-3 rounded-xl border border-blue-200 outline-none">
                                {employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                            </select>
                        </div>
                        <button onClick={handleAssign} className="mt-4 px-6 py-2 bg-blue-600 text-white font-bold rounded-xl shadow">Dispatch Task</button>
                    </div>
                )}

                <div className="space-y-4">
                    {myTasks.map(t => {
                        const assignee = employees.find(e => e.id === t.assigneeId);
                        return (
                            <div key={t.id} className="p-5 border-2 border-gray-100 rounded-2xl flex flex-col md:flex-row justify-between items-center bg-gray-50">
                                <div className="mb-4 md:mb-0">
                                    <div className="flex items-center gap-3 mb-1">
                                        <h4 className="font-bold text-lg text-gray-800">{t.title}</h4>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${t.difficulty === 'Hard' ? 'bg-red-100 text-red-700' : t.difficulty === 'Medium' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>{t.difficulty}</span>
                                    </div>
                                    <p className="text-sm text-gray-500">
                                        Assigned to <span className="font-bold">{assignee?.name}</span> • Expected Time: <span className="font-bold text-gray-700">{t.etaHours}h</span>
                                    </p>
                                </div>
                                
                                {t.status === 'Pending' ? (
                                    <div className="flex items-center gap-3">
                                        <input 
                                            type="number" 
                                            placeholder="Actual Hours" 
                                            className="w-32 p-3 rounded-xl border border-gray-200 outline-none"
                                            value={actualHours[t.id] || ''}
                                            onChange={e => setActualHours({...actualHours, [t.id]: e.target.value})}
                                        />
                                        <button 
                                            onClick={() => handleComplete(t)}
                                            className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-xl transition"
                                        >
                                            Mark Complete
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-right">
                                        <div className="text-sm font-bold text-green-600 mb-1">Completed in {t.actualHours}h</div>
                                        <div className="text-purple-600 font-black text-xl">+{t.pointsAwarded} pts</div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                    {myTasks.length === 0 && <p className="text-center text-gray-400 font-bold py-6">No tasks currently assigned.</p>}
                </div>
            </div>
        </div>
    );
};

// ... Wait, keeping PerformanceAnalyzer intact ...
const PerformanceAnalyzer = ({ employees }) => {
    return (
        <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Performance Analyzer</h2>
            <p className="text-gray-500 mb-6">AI-driven analysis of task speed vs expected time, predicting performance bonuses.</p>
            <div className="space-y-4">{employees.map(e => (
                <div key={e.id} className="p-4 border rounded-xl flex justify-between items-center">
                    <div>
                        <div className="font-bold">{e.name}</div>
                        <div className="text-sm text-gray-500">Avg Task Speed: +24% above baseline</div>
                    </div>
                    <div className="font-bold text-green-500">Suggested: {e.points} points</div>
                </div>
            ))}</div>
        </div>
    );
};

const PeerComparison = ({ myStats, employees }) => {
    const avgPoints = Math.round(employees.reduce((acc, emp) => acc + emp.points, 0) / employees.length);
    const avgAttendance = Math.round(employees.reduce((acc, emp) => acc + emp.attendance, 0) / employees.length);

    const data = [
        { subject: 'Points', A: myStats.points, B: avgPoints, fullMark: 100 },
        { subject: 'Attendance', A: myStats.attendance, B: avgAttendance, fullMark: 100 },
        { subject: 'Task Speed', A: 85, B: 65, fullMark: 100 },
        { subject: 'Quality', A: 90, B: 75, fullMark: 100 },
        { subject: 'Teamwork', A: 80, B: 85, fullMark: 100 },
    ];

    return (
        <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">Peer Comparison Tab</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl">
                   <h3 className="font-bold">Your Tracking</h3>
                   <div className="mt-2 text-2xl font-black text-blue-600">{myStats.points} pts</div>
                   <div className="text-sm text-gray-500">You are performing {(myStats.points - avgPoints) > 0 ? 'better' : 'worse'} than average.</div>
                </div>
                <div className="p-4 bg-gray-50 rounded-xl">
                   <h3 className="font-bold">Department Average</h3>
                   <div className="mt-2 text-2xl font-black text-gray-600">
                     {avgPoints} pts
                   </div>
                </div>
            </div>
            <div className="mt-8 h-96 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="subject" />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} />
                        <Radar name="You" dataKey="A" stroke="#2563eb" fill="#3b82f6" fillOpacity={0.6} />
                        <Radar name="Average" dataKey="B" stroke="#9ca3af" fill="#e5e7eb" fillOpacity={0.6} />
                        <Legend />
                        <RechartsTooltip />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

const ReviewsTab = () => (
    <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-4">Reviews Portal</h2>
        <div className="text-gray-500 mb-4">View and respond to 360-degree performance reviews here.</div>
        <div className="space-y-4">
           <div className="p-4 border rounded-xl border-l-4 border-blue-500">
              <span className="font-bold">March Review</span>
              <p className="text-sm text-gray-600 mt-2">"Great work this month, highly communicative and fast on tasks."</p>
           </div>
        </div>
    </div>
);

const QueriesTab = () => {
    const [query, setQuery] = useState('');
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = () => {
        if(query.trim()) { setSubmitted(true); setQuery(''); setTimeout(() => setSubmitted(false), 3000); }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow">
            <h2 className="text-2xl font-bold mb-4">Complaints & Queries Helpdesk</h2>
            <div className="text-gray-500">Submit an anonymous complaint or an HR query ticket.</div>
            {submitted && <div className="mt-4 p-3 bg-green-100 text-green-700 font-bold rounded-xl">Your ticket has been placed successfully! HR will review it soon.</div>}
            <textarea value={query} onChange={e=>setQuery(e.target.value)} className="w-full mt-4 p-4 border rounded-xl" rows={4} placeholder="Type your query here..."></textarea>
            <button onClick={handleSubmit} className="mt-4 px-6 py-2 bg-blue-600 text-white font-bold rounded-xl w-full md:w-auto">Submit Ticket</button>
        </div>
    );
};

const Dashboard = ({ user }) => {
    // Complex state for routing
    const [employees, setEmployees] = useState([
        { id: 1, name: 'Alice Smith', department: 'Design', baseSalary: 5000, points: 85, review: 'Fantastic productivity this month.', attendance: 96 },
        { id: 2, name: 'Bob Jones', department: 'Engineering', baseSalary: 4500, points: 60, review: 'Needs improvement in attendance.', attendance: 82 },
        { id: 3, name: 'John Doe', department: 'Marketing', baseSalary: 6000, points: 92, review: 'Exceeded all expectations!', attendance: 100 },
    ]);

    const [tasks, setTasks] = useState([
        { id: 101, title: 'Design Landing Page', difficulty: 'Medium', etaHours: 12, actualHours: 10, status: 'Completed', assigneeId: 1, pointsAwarded: 14 },
        { id: 102, title: 'Fix Auth Bugs', difficulty: 'Hard', etaHours: 8, assigneeId: 2, status: 'Pending' }
    ]);

    const myStats = employees.find(e => e.name === 'John Doe') || employees[0];

    return (
        <Routes>
            <Route path="/" element={user.role === 'admin' ? <AdminDashboard employees={employees} setEmployees={setEmployees} /> : <EmployeeDashboard user={user} myStats={myStats} />} />
            <Route path="/tasks" element={<TasksTab user={user} employees={employees} setEmployees={setEmployees} tasks={tasks} setTasks={setTasks} />} />
            <Route path="/leaderboard" element={<LeaderboardTab employees={employees} />} />
            <Route path="/analyze" element={<PerformanceAnalyzer employees={employees} />} />
            <Route path="/comparison" element={<PeerComparison myStats={myStats} employees={employees} />} />
            <Route path="/reviews" element={<ReviewsTab />} />
            <Route path="/queries" element={<QueriesTab />} />
        </Routes>
    );
};

export default Dashboard;
