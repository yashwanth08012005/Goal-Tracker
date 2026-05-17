import React, { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

function Signin({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Employee');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSignup = (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    fetch('http://localhost:5000/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, role, password })
    })
      .then(res => res.json())
      .then(user => {
        setLoading(false);
        if (user.error) throw new Error(user.error);
        onLogin(user);
        navigate('/dashboard');
      })
      .catch(err => {
        setLoading(false);
        setError(err.message);
      });
  };

  return (
    <div className="flex items-center justify-center" style={{ minHeight: '80vh' }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '2rem' }}>
        <div className="flex flex-col items-center mb-4">
          <div style={{ background: 'rgba(99, 102, 241, 0.2)', padding: '12px', borderRadius: '50%', marginBottom: '1rem' }}>
            <UserPlus size={32} color="var(--primary-color)" />
          </div>
          <h2 className="text-gradient" style={{ fontSize: '1.75rem', fontWeight: '700' }}>Create Account</h2>
          <p className="text-muted mt-1 text-center">Sign up to your Goal Setting & Tracking Portal</p>
        </div>

        {error && <div className="mb-3 p-3 rounded" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid var(--danger)', color: 'var(--danger)' }}>{error}</div>}

        <form onSubmit={handleSignup} className="flex flex-col gap-4">
          <div>
            <label className="text-muted mb-1 flex" style={{ fontWeight: '500', fontSize: '0.9rem' }}>Full Name</label>
            <input
              type="text"
              className="glass-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              required
            />
          </div>

          <div>
            <label className="text-muted mb-1 flex" style={{ fontWeight: '500', fontSize: '0.9rem' }}>Role</label>
            <select
              className="glass-input"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Admin">Admin</option>
              <option value="Manager">Manager</option>
              <option value="Employee">Employee</option>
            </select>
          </div>

          <div>
            <label className="text-muted mb-1 flex" style={{ fontWeight: '500', fontSize: '0.9rem' }}>Username (Email)</label>
            <input
              type="email"
              className="glass-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter username or email"
              required
            />
          </div>

          <div>
            <label className="text-muted mb-1 flex" style={{ fontWeight: '500', fontSize: '0.9rem' }}>Password</label>
            <input
              type="password"
              className="glass-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button type="submit" className="btn btn-primary mt-2" disabled={loading}>
            {loading ? 'Signing up...' : 'Sign Up'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>
            Already have an account?{' '}
            <Link to="/" className="text-gradient" style={{ fontWeight: '600', textDecoration: 'none' }}>
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signin;
