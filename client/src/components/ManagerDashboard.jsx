import React, { useState, useEffect } from 'react';
import { Check, X, Save } from 'lucide-react';

function ManagerDashboard({ user }) {
  const [teamSheets, setTeamSheets] = useState([]);
  const [selectedSheet, setSelectedSheet] = useState(null);
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchTeamSheets = () => {
    fetch(`http://localhost:5000/api/manager/${user.id}/team-goals`)
      .then(res => res.json())
      .then(data => {
        setTeamSheets(data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch team sheets');
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTeamSheets();
  }, [user.id]);

  const fetchCheckins = async (sheetId) => {
    try {
      const res = await fetch(`http://localhost:5000/api/checkins/${sheetId}`);
      const data = await res.json();
      setCheckins(data);
    } catch (err) {
      console.error('Failed to fetch checkins', err);
    }
  };

  const viewSheetDetails = async (sheetId) => {
    try {
      const sheetInfo = teamSheets.find(s => s.sheet_id === sheetId);
      const res = await fetch(`http://localhost:5000/api/goals/user/${sheetInfo.user_id}`);
      const data = await res.json();
      setSelectedSheet({ ...sheetInfo, ...data });
      if (sheetInfo.status === 'Locked') {
        fetchCheckins(sheetId);
      } else {
        setCheckins([]);
      }
    } catch (err) {
      setError('Failed to load sheet details');
    }
  };

  const handleReview = async (action) => {
    try {
      const res = await fetch(`http://localhost:5000/api/goals/sheet/${selectedSheet.sheet_id}/review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSuccess(data.message);
      setSelectedSheet(null);
      fetchTeamSheets();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="animate-fade-in">
      <div className="mb-4">
        <h2 className="text-gradient" style={{ fontSize: '2rem', fontWeight: 700 }}>Manager Dashboard</h2>
        <p className="text-muted">Review and Approve Team Goals</p>
      </div>

      {error && <div className="mb-3 p-3 rounded" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>{error}</div>}
      {success && <div className="mb-3 p-3 rounded" style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--success)', border: '1px solid var(--success)' }}>{success}</div>}

      <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: '2rem' }}>
        <div className="md:col-span-1">
          <div className="glass-panel p-4">
            <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1rem' }}>My Team</h3>
            {teamSheets.length === 0 ? (
              <p className="text-muted text-sm">No team members or goals found.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {teamSheets.map(s => (
                  <div 
                    key={s.sheet_id} 
                    className="glass-panel flex justify-between items-center" 
                    style={{ padding: '1rem', cursor: 'pointer', background: selectedSheet?.sheet_id === s.sheet_id ? 'rgba(99, 102, 241, 0.2)' : 'rgba(255,255,255,0.02)' }}
                    onClick={() => viewSheetDetails(s.sheet_id)}
                  >
                    <div>
                      <div style={{ fontWeight: 500 }}>{s.name}</div>
                      <div className={`badge mt-1 badge-${s.status.toLowerCase().replace(' ', '-')}`} style={{ display: 'inline-block' }}>{s.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-2">
          {selectedSheet ? (
            <div className="glass-panel p-4 animate-fade-in">
              <div className="flex justify-between items-center mb-4 pb-4 border-b" style={{ borderColor: 'var(--glass-border)' }}>
                <div>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 600 }}>{selectedSheet.name}'s Goals</h3>
                  <span className="text-muted text-sm">{selectedSheet.email}</span>
                </div>
                <div className={`badge badge-${selectedSheet.status.toLowerCase().replace(' ', '-')}`}>{selectedSheet.status}</div>
              </div>

              {selectedSheet.status === 'Locked' ? (
                <ManagerTrackingView 
                  goals={selectedSheet.goals} 
                  checkins={checkins} 
                  onRefresh={() => { setSuccess('Feedback saved successfully!'); fetchCheckins(selectedSheet.sheet_id); }} 
                />
              ) : (
                <>
                  <div className="flex flex-col gap-4 mb-4">
                    {selectedSheet.goals.map((g, index) => (
                      <div key={index} className="glass-panel p-4" style={{ background: 'rgba(255,255,255,0.02)' }}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="badge badge-draft">Goal #{index + 1} - {g.thrust_area}</span>
                          <span className="text-muted" style={{ fontSize: '0.9rem' }}>Weightage: {g.weightage}%</span>
                        </div>
                        <div style={{ fontWeight: 500, fontSize: '1.1rem', marginBottom: '0.25rem' }}>{g.title}</div>
                        <div className="text-muted mb-2" style={{ fontSize: '0.9rem' }}>{g.description}</div>
                        <div className="flex gap-4" style={{ fontSize: '0.9rem' }}>
                          <div style={{ background: 'rgba(99,102,241,0.1)', padding: '4px 8px', borderRadius: '4px', color: '#a5b4fc' }}>UoM: {g.uom}</div>
                          <div style={{ background: 'rgba(99,102,241,0.1)', padding: '4px 8px', borderRadius: '4px', color: '#a5b4fc' }}>Target: {g.target}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {selectedSheet.status === 'Pending Approval' && (
                    <div className="flex gap-4 pt-4 border-t" style={{ borderColor: 'var(--glass-border)' }}>
                      <button className="btn btn-success flex-1" onClick={() => handleReview('Approve')}>
                        <Check size={18} /> Approve & Lock
                      </button>
                      <button className="btn btn-danger flex-1" onClick={() => handleReview('Return')}>
                        <X size={18} /> Return for Rework
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="glass-panel flex items-center justify-center h-full" style={{ minHeight: '300px' }}>
              <p className="text-muted">Select a team member to view their goals.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ManagerTrackingView({ goals, checkins, onRefresh }) {
  const [activeQuarter, setActiveQuarter] = useState('Q1');
  const [savingGoalId, setSavingGoalId] = useState(null);

  const handleSaveFeedback = async (goalId, comment) => {
    setSavingGoalId(goalId);
    try {
      const res = await fetch('http://localhost:5000/api/checkins/manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal_id: goalId, quarter: activeQuarter, manager_comment: comment })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      onRefresh();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingGoalId(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h3 style={{ fontSize: '1.1rem', fontWeight: 600 }}>Quarterly Check-ins Review</h3>
        <div className="flex gap-2">
          {['Q1', 'Q2', 'Q3', 'Q4'].map(q => (
            <button
              key={q}
              className={`btn ${activeQuarter === q ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '4px 12px', fontSize: '0.9rem' }}
              onClick={() => setActiveQuarter(q)}
            >
              {q}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {goals.map((g, index) => {
          const checkin = checkins.find(c => c.goal_id === g.id && c.quarter === activeQuarter) || {};
          return (
            <ManagerProgressCard 
              key={g.id} 
              index={index} 
              goal={g} 
              checkin={checkin} 
              activeQuarter={activeQuarter} 
              onSave={handleSaveFeedback}
              isSaving={savingGoalId === g.id}
            />
          );
        })}
      </div>
    </div>
  );
}

function ManagerProgressCard({ index, goal, checkin, activeQuarter, onSave, isSaving }) {
  const [comment, setComment] = useState('');

  useEffect(() => {
    setComment(checkin.manager_comment || '');
  }, [checkin, activeQuarter]);

  const handleSave = () => {
    onSave(goal.id, comment);
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
      <div className="flex justify-between items-start mb-4">
        <div>
          <span className="badge badge-locked mb-2 inline-block">Goal #{index + 1}</span>
          <h4 style={{ fontSize: '1.1rem', fontWeight: 600 }}>{goal.title}</h4>
          <p className="text-muted" style={{ fontSize: '0.9rem' }}>Target: {goal.target} {goal.uom}</p>
        </div>
        <div className="text-right">
          <div className="text-muted" style={{ fontSize: '0.85rem' }}>Weightage</div>
          <div style={{ fontWeight: 600, color: 'var(--primary-color)' }}>{goal.weightage}%</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: '1rem', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem', paddingBottom: '1rem' }}>
        <div>
          <label className="text-muted flex mb-1" style={{ fontSize: '0.85rem' }}>{activeQuarter} Actual Achievement</label>
          <div style={{ fontWeight: 500 }}>
            {checkin.actual_achievement ? `${checkin.actual_achievement} ${goal.uom}` : <span className="text-muted italic">Not logged</span>}
          </div>
        </div>
        <div>
          <label className="text-muted flex mb-1" style={{ fontSize: '0.85rem' }}>{activeQuarter} Status</label>
          <div style={{ fontWeight: 500 }}>
            {checkin.status ? (
              <span className={`badge ${checkin.status === 'Completed' ? 'badge-approved' : checkin.status === 'On Track' ? 'badge-locked' : 'badge-draft'}`}>
                {checkin.status}
              </span>
            ) : <span className="text-muted italic">Not logged</span>}
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <label className="text-muted flex mb-2" style={{ fontSize: '0.9rem' }}>Provide Feedback ({activeQuarter})</label>
        <textarea 
          className="glass-input mb-3" 
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Enter your feedback or comments for this quarter..."
          rows={2}
        ></textarea>
        <div className="text-right">
          <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
            <Save size={16} /> {isSaving ? 'Saving...' : 'Save Feedback'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ManagerDashboard;
