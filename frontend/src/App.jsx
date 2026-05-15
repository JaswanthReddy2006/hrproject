import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import MainLayout from './components/MainLayout';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem('hrm_user');
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch { localStorage.removeItem('hrm_user'); }
    }
  }, []);

  const handleLogin = (u) => {
    setUser(u);
    localStorage.setItem('hrm_user', JSON.stringify(u));
  };

  const handleLogout = () => {
    localStorage.removeItem('hrm_user');
    setUser(null);
  };

  return (
    <Router>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login onLogin={handleLogin} />} />
        <Route
          path="/*"
          element={
            user
              ? <MainLayout user={user} onLogout={handleLogout} />
              : <Navigate to="/login" />
          }
        />
      </Routes>
    </Router>
  );
}

export default App;