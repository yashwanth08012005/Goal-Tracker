import React, { useState, useEffect } from 'react';
import { Users, BarChart3, TrendingUp, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

function AdminDashboard({ user }) {
  const [stats, setStats] = useState([]);
  const [distribution, setDistribution] = useState([]);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6'];

  useEffect(() => {
    Promise.all([
      fetch('http://localhost:5000/api/admin/completion-stats').then(res => res.json()),
      fetch('http://localhost:5000/api/admin/analytics/distribution').then(res => res.json()),
      fetch('http://localhost:5000/api/admin/analytics/trends').then(res => res.json())
    ])
      .then(([statsData, distData, trendsData]) => {
        setStats(statsData);
        setDistribution(distData);
        
        // Ensure trends has Q1-Q4 even if empty
        const defaultTrends = [
          { quarter: 'Q1', completed_count: 0 },
          { quarter: 'Q2', completed_count: 0 },
          { quarter: 'Q3', completed_count: 0 },
          { quarter: 'Q4', completed_count: 0 }
        ];
        
        const mergedTrends = defaultTrends.map(dt => {
          const found = trendsData.find(td => td.quarter === dt.quarter);
          return found ? found : dt;
        });
        
        setTrends(mergedTrends);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch analytics data');
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading Analytics Dashboard...</div>;

  const getStatusBadge = (status) => {
    if (!status) return <span className="text-muted italic">No Goal Sheet</span>;
    return <span className={`badge badge-${status.toLowerCase().replace(' ', '-')}`}>{status}</span>;
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h2 className="text-gradient" style={{ fontSize: '2rem', fontWeight: 700 }}>Analytics Dashboard</h2>
        <p className="text-muted">Real-time organizational performance metrics and completion rates.</p>
      </div>

      {error && <div className="mb-3 p-3 rounded" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>{error}</div>}

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="glass-panel p-6 flex items-center gap-4">
          <div className="p-4 rounded-full" style={{ background: 'rgba(99, 102, 241, 0.1)', color: 'var(--primary-color)' }}>
            <Users size={32} />
          </div>
          <div>
            <div className="text-muted" style={{ fontSize: '0.9rem' }}>Total Users</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.length}</div>
          </div>
        </div>
        <div className="glass-panel p-6 flex items-center gap-4">
          <div className="p-4 rounded-full" style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
            <BarChart3 size={32} />
          </div>
          <div>
            <div className="text-muted" style={{ fontSize: '0.9rem' }}>Goal Sheets Locked</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>
              {stats.filter(s => s.sheet_status === 'Locked').length}
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        
        {/* Goal Distribution Chart */}
        <div className="glass-panel p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <PieChartIcon size={20} color="var(--primary-color)" />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Goal Distribution by Thrust Area</h3>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            {distribution.length > 0 ? (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={distribution}
                    dataKey="count"
                    nameKey="thrust_area"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                  >
                    {distribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} 
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted">No goals created yet.</div>
            )}
          </div>
        </div>

        {/* QoQ Trends Chart */}
        <div className="glass-panel p-4 flex flex-col">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp size={20} color="var(--success)" />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>QoQ Completed Check-ins</h3>
          </div>
          <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={trends} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="quarter" stroke="var(--text-color)" tick={{fill: 'var(--text-muted)'}} />
                <YAxis allowDecimals={false} stroke="var(--text-color)" tick={{fill: 'var(--text-muted)'}} />
                <RechartsTooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
                />
                <Bar dataKey="completed_count" fill="var(--primary-color)" radius={[4, 4, 0, 0]} name="Completed Goals" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Completion Dashboard Table */}
      <div className="glass-panel p-4">
        <h3 className="mb-4" style={{ fontSize: '1.25rem', fontWeight: 600 }}>Completion Dashboard</h3>
        
        <div className="overflow-x-auto">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                <th className="text-left py-3 px-4 text-muted" style={{ fontWeight: 500 }}>Name</th>
                <th className="text-left py-3 px-4 text-muted" style={{ fontWeight: 500 }}>Email</th>
                <th className="text-left py-3 px-4 text-muted" style={{ fontWeight: 500 }}>Role</th>
                <th className="text-left py-3 px-4 text-muted" style={{ fontWeight: 500 }}>Goal Sheet Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.map(s => (
                <tr key={s.user_id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td className="py-3 px-4" style={{ fontWeight: 500 }}>{s.name}</td>
                  <td className="py-3 px-4 text-muted">{s.email}</td>
                  <td className="py-3 px-4">
                    <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-color)' }}>
                      {s.role}
                    </span>
                  </td>
                  <td className="py-3 px-4">{getStatusBadge(s.sheet_status)}</td>
                </tr>
              ))}
              {stats.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-muted">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
