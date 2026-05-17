import React, { useState, useEffect } from 'react';
import { Plus, Save, Send, Target, ChevronDown } from 'lucide-react';

function EmployeeDashboard({ user }) {
  const [sheet, setSheet] = useState(null);
  const [goals, setGoals] = useState([]);
  const [checkins, setCheckins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchGoals = () => {
    fetch(`http://localhost:5000/api/goals/user/${user.id}`)
      .then(res => res.json())
      .then(data => {
        setSheet(data.sheet);
        setGoals(data.goals || []);
        if (data.sheet && data.sheet.status === 'Locked') {
          fetchCheckins(data.sheet.id);
        } else {
          setLoading(false);
        }
      })
      .catch(err => {
        setError('Failed to fetch goals');
        setLoading(false);
      });
  };

  const fetchCheckins = (sheetId) => {
    fetch(`http://localhost:5000/api/checkins/${sheetId}`)
      .then(res => res.json())
      .then(data => {
        setCheckins(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchGoals();
  }, [user.id]);

  const handleAddGoal = () => {
    if (goals.length >= 8) {
      setError('Maximum 8 goals allowed.');
      return;
    }
    setGoals([...goals, { title: '', description: '', thrust_area: '', uom: 'Numeric', target: '', weightage: 10 }]);
  };

  const handleGoalChange = (index, field, value) => {
    const newGoals = [...goals];
    newGoals[index][field] = value;
    setGoals(newGoals);
  };

  const handleRemoveGoal = (index) => {
    const newGoals = goals.filter((_, i) => i !== index);
    setGoals(newGoals);
  };

  const validateGoals = () => {
    let totalWeightage = 0;
    for (let g of goals) {
      if (!g.title || !g.thrust_area || !g.target) return 'Please fill all required fields.';
      if (g.weightage < 10) return 'Minimum weightage for a goal is 10%.';
      totalWeightage += parseInt(g.weightage);
    }
    if (totalWeightage !== 100) return `Total weightage must be exactly 100%. Current: ${totalWeightage}%`;
    return null;
  };

  const handleSaveDraft = async () => {
    setError(''); setSuccess('');
    if (goals.length === 0) return setError('Add at least one goal');
    
    const validationError = validateGoals();
    if (validationError) return setError(validationError);

    try {
      const res = await fetch('http://localhost:5000/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, goals })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSuccess('Draft saved successfully!');
      fetchGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSubmit = async () => {
    if (!sheet) return setError('Please save as draft first.');
    const validationError = validateGoals();
    if (validationError) return setError(validationError);

    try {
      const res = await fetch(`http://localhost:5000/api/goals/sheet/${sheet.id}/submit`, {
        method: 'PUT'
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSuccess('Submitted for approval!');
      fetchGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  const isEditable = !sheet || sheet.status === 'Draft';

  if (loading) return <div>Loading...</div>;

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-gradient" style={{ fontSize: '2rem', fontWeight: 700 }}>
            {sheet?.status === 'Locked' ? 'My Progress Tracking' : 'My Goals'}
          </h2>
          <p className="text-muted">
            {sheet?.status === 'Locked' ? 'Phase 2: Quarterly Check-ins' : 'Phase 1: Goal Creation & Approval'}
          </p>
        </div>
        {sheet && (
          <div className={`badge badge-${sheet.status.toLowerCase().replace(' ', '-')}`}>
            Status: {sheet.status}
          </div>
        )}
      </div>

      {error && <div className="mb-3 p-3 rounded" style={{ background: 'rgba(239,68,68,0.1)', color: 'var(--danger)', border: '1px solid var(--danger)' }}>{error}</div>}
      {success && <div className="mb-3 p-3 rounded" style={{ background: 'rgba(16,185,129,0.1)', color: 'var(--success)', border: '1px solid var(--success)' }}>{success}</div>}

      {sheet?.status === 'Locked' ? (
        <GoalTrackingView goals={goals} checkins={checkins} onRefresh={() => { setSuccess('Progress saved successfully!'); fetchCheckins(sheet.id); }} />
      ) : (
        <>
          <div className="glass-panel p-4 mb-4">
            <div className="flex justify-between items-center mb-4">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Goal Sheet</h3>
              {isEditable && (
                <button className="btn btn-secondary" onClick={handleAddGoal}>
                  <Plus size={18} /> Add Goal
                </button>
              )}
            </div>

            {goals.length === 0 ? (
              <div className="text-center text-muted p-4">No goals added yet. Click 'Add Goal' to start.</div>
            ) : (
              <div className="flex flex-col gap-4">
                {goals.map((g, index) => (
                  <div key={index} className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)' }}>
                    <div className="flex justify-between items-center mb-3">
                      <span className="badge badge-draft">Goal #{index + 1}</span>
                      {isEditable && <button className="btn btn-danger" style={{ padding: '4px 8px' }} onClick={() => handleRemoveGoal(index)}>Remove</button>}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: '1rem' }}>
                      <div>
                        <label className="text-muted flex mb-1" style={{ fontSize: '0.9rem' }}>Thrust Area *</label>
                        <input className="glass-input" value={g.thrust_area} onChange={e => handleGoalChange(index, 'thrust_area', e.target.value)} disabled={!isEditable} placeholder="e.g. Sales, Operations" />
                      </div>
                      <div>
                        <label className="text-muted flex mb-1" style={{ fontSize: '0.9rem' }}>Goal Title *</label>
                        <input className="glass-input" value={g.title} onChange={e => handleGoalChange(index, 'title', e.target.value)} disabled={!isEditable} />
                      </div>
                      <div style={{ gridColumn: '1 / -1' }}>
                        <label className="text-muted flex mb-1" style={{ fontSize: '0.9rem' }}>Description</label>
                        <textarea className="glass-input" value={g.description || ''} onChange={e => handleGoalChange(index, 'description', e.target.value)} disabled={!isEditable} rows={2}></textarea>
                      </div>
                      <div>
                        <label className="text-muted flex mb-1" style={{ fontSize: '0.9rem' }}>UoM *</label>
                        <select className="glass-input" value={g.uom} onChange={e => handleGoalChange(index, 'uom', e.target.value)} disabled={!isEditable}>
                          <option value="Numeric">Numeric</option>
                          <option value="%">%</option>
                          <option value="Timeline">Timeline</option>
                          <option value="Zero-based">Zero-based</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-muted flex mb-1" style={{ fontSize: '0.9rem' }}>Target *</label>
                        <input className="glass-input" value={g.target} onChange={e => handleGoalChange(index, 'target', e.target.value)} disabled={!isEditable} />
                      </div>
                      <div>
                        <label className="text-muted flex mb-1" style={{ fontSize: '0.9rem' }}>Weightage (%) *</label>
                        <input type="number" min="10" max="100" className="glass-input" value={g.weightage} onChange={e => handleGoalChange(index, 'weightage', parseInt(e.target.value))} disabled={!isEditable} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {isEditable && goals.length > 0 && (
            <div className="flex gap-4">
              <button className="btn btn-secondary" onClick={handleSaveDraft}>
                <Save size={18} /> Save Draft
              </button>
              <button className="btn btn-primary" onClick={handleSubmit}>
                <Send size={18} /> Submit for Approval
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function GoalTrackingView({ goals, checkins, onRefresh }) {
  const [activeQuarter, setActiveQuarter] = useState('Q1');
  const [savingGoalId, setSavingGoalId] = useState(null);

  const handleSaveProgress = async (goalId, achievement, status) => {
    setSavingGoalId(goalId);
    try {
      const res = await fetch('http://localhost:5000/api/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal_id: goalId, quarter: activeQuarter, actual_achievement: achievement, status: status })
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
    <div className="glass-panel p-4 mb-4 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Quarterly Check-ins</h3>
        <div className="flex gap-2">
          {['Q1', 'Q2', 'Q3', 'Q4'].map(q => (
            <button
              key={q}
              className={`btn ${activeQuarter === q ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 16px' }}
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
            <GoalProgressCard 
              key={g.id} 
              index={index} 
              goal={g} 
              checkin={checkin} 
              activeQuarter={activeQuarter} 
              onSave={handleSaveProgress}
              isSaving={savingGoalId === g.id}
            />
          );
        })}
      </div>
    </div>
  );
}

function GoalProgressCard({ index, goal, checkin, activeQuarter, onSave, isSaving }) {
  const [achievement, setAchievement] = useState('');
  const [status, setStatus] = useState('Not Started');

  useEffect(() => {
    setAchievement(checkin.actual_achievement || '');
    setStatus(checkin.status || 'Not Started');
  }, [checkin, activeQuarter]);

  const handleSave = () => {
    onSave(goal.id, achievement, status);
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

      <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: '1rem', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1rem' }}>
        <div>
          <label className="text-muted flex mb-1" style={{ fontSize: '0.9rem' }}>{activeQuarter} Actual Achievement</label>
          <input 
            className="glass-input" 
            value={achievement} 
            onChange={e => setAchievement(e.target.value)} 
            placeholder={`Enter actual ${goal.uom} achieved`} 
          />
        </div>
        <div>
          <label className="text-muted flex mb-1" style={{ fontSize: '0.9rem' }}>{activeQuarter} Status</label>
          <select 
            className="glass-input" 
            value={status} 
            onChange={e => setStatus(e.target.value)}
          >
            <option value="Not Started">Not Started</option>
            <option value="On Track">On Track</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="flex justify-between items-center mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <div className="flex-1 mr-4">
          <label className="text-muted flex mb-1" style={{ fontSize: '0.85rem' }}>Manager Feedback ({activeQuarter})</label>
          <div className="p-3 rounded" style={{ background: 'rgba(0,0,0,0.2)', fontSize: '0.9rem', color: checkin.manager_comment ? 'var(--text-color)' : 'var(--text-muted)' }}>
            {checkin.manager_comment || 'No feedback provided yet.'}
          </div>
        </div>
        <div>
          <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
            <Save size={16} /> {isSaving ? 'Saving...' : 'Save Progress'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default EmployeeDashboard;
