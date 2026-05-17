import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Signin from './components/Signin';
import EmployeeDashboard from './components/EmployeeDashboard';
import ManagerDashboard from './components/ManagerDashboard';

import AdminDashboard from './components/AdminDashboard';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };

  return (
    <Router>
      <div className="app-container">
        {user && (
          <nav className="navbar">
            <div className="navbar-brand">GOAL TRACKER</div>
            <div className="flex items-center gap-4">
              <span className="text-muted">Welcome, {user.name} ({user.role})</span>
              <button className="btn btn-secondary" onClick={handleLogout}>Logout</button>
            </div>
          </nav>
        )}
        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={!user ? <Login onLogin={handleLogin} /> : <Navigate to="/dashboard" />}
            />
            <Route
              path="/signin"
              element={!user ? <Signin onLogin={handleLogin} /> : <Navigate to="/dashboard" />}
            />
            <Route
              path="/dashboard"
              element={
                !user ? <Navigate to="/" /> :
                  user.role === 'Employee' ? <EmployeeDashboard user={user} /> :
                    user.role === 'Manager' ? <ManagerDashboard user={user} /> :
                      user.role === 'Admin' ? <AdminDashboard user={user} /> :
                        <div>Admin Dashboard (Coming Soon)</div>
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
