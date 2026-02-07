import { useEffect, useState } from 'react';
import api from '../../utils/api';

const MemberWorkouts = () => {
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showTimelineModal, setShowTimelineModal] = useState(false);
  const [timeline, setTimeline] = useState(null);
  const [progressData, setProgressData] = useState({
    dayCompleted: '',
    exercises: [],
    notes: '',
    rating: 5,
    caloriesBurned: 0,
    duration: 0,
  });

  useEffect(() => {
    fetchWorkoutPlans();
  }, []);

  const fetchWorkoutPlans = async () => {
    try {
      setLoading(true);
      const response = await api.get('/workouts/my-plans');
      setWorkoutPlans(response.data.data);
    } catch (error) {
      console.error('Error fetching workout plans:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogProgress = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post(`/workouts/${selectedPlan._id}/progress`, progressData);
      setShowProgressModal(false);
      fetchWorkoutPlans();
      
      // Show timeline update
      if (response.data.timeline) {
        alert(`Progress logged! Streak: ${response.data.timeline.streakDays} days 🔥`);
      } else {
        alert('Progress logged successfully!');
      }
      
      setProgressData({
        dayCompleted: '',
        exercises: [],
        notes: '',
        rating: 5,
        caloriesBurned: 0,
        duration: 0,
      });
    } catch (error) {
      alert(error.response?.data?.message || 'Error logging progress');
    }
  };

  const handleActivate = async (plan) => {
    if (window.confirm(`Activate workout plan "${plan.title}"? This will start tracking your progress.`)) {
      try {
        await api.post(`/workouts/${plan._id}/activate`);
        fetchWorkoutPlans();
        alert('Workout plan activated! Start your fitness journey! 💪');
      } catch (error) {
        alert(error.response?.data?.message || 'Error activating plan');
      }
    }
  };

  const handlePause = async (plan) => {
    if (window.confirm(`Pause workout plan "${plan.title}"?`)) {
      try {
        await api.post(`/workouts/${plan._id}/pause`);
        fetchWorkoutPlans();
        alert('Workout plan paused');
      } catch (error) {
        alert(error.response?.data?.message || 'Error pausing plan');
      }
    }
  };

  const handleViewTimeline = async (plan) => {
    try {
      const response = await api.get(`/workouts/${plan._id}/timeline`);
      setTimeline(response.data.data);
      setSelectedPlan(plan);
      setShowTimelineModal(true);
    } catch (error) {
      alert(error.response?.data?.message || 'Error fetching timeline');
    }
  };

  const handleGenerateAIPlan = async () => {
    if (window.confirm('Generate a personalized workout plan based on your health profile?\n\nMake sure you have filled your health metrics in Profile page first!')) {
      try {
        setGenerating(true);
        const response = await api.post('/ai/generate-workout-plan');
        fetchWorkoutPlans();
        alert(`✨ ${response.data.message}\n\n${response.data.data.title} created!\n\nCheck your workout plans below and click "Activate Plan" to start.`);
      } catch (error) {
        alert(error.response?.data?.message || 'Error generating workout plan. Please complete your health profile first.');
      } finally {
        setGenerating(false);
      }
    }
  };

  if (loading) {
    return <div className="container"><div className="spinner"></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Workout Plans</h1>
          <p className="page-subtitle">Track your fitness journey</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleGenerateAIPlan}
          disabled={generating}
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '0.5rem',
            opacity: generating ? 0.6 : 1,
            cursor: generating ? 'not-allowed' : 'pointer'
          }}
        >
          {generating ? '⏳ Generating...' : '✨ Get AI Workout Plan'}
        </button>
      </div>

      {workoutPlans.length === 0 ? (
        <div className="card">
          <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: '3rem' }}>
            No workout plans assigned yet. Contact your trainer to get started!
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {workoutPlans.map((plan) => (
            <div key={plan._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                <div>
                  <h2 style={{ margin: '0 0 0.5rem 0' }}>{plan.title}</h2>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-primary">{plan.category}</span>
                    <span className="badge badge-warning">{plan.difficulty}</span>
                    <span className={`badge badge-${plan.status === 'Active' ? 'success' : plan.status === 'Paused' ? 'warning' : 'primary'}`}>
                      {plan.status}
                    </span>
                    {plan.streakDays > 0 && (
                      <span className="badge" style={{ backgroundColor: '#ff6b6b', color: 'white' }}>
                        🔥 {plan.streakDays} day streak
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {plan.status === 'Active' ? (
                    <>
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          setSelectedPlan(plan);
                          setShowProgressModal(true);
                        }}
                      >
                        Log Progress
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() => handlePause(plan)}
                      >
                        Pause
                      </button>
                    </>
                  ) : plan.status === 'Paused' ? (
                    <button
                      className="btn btn-success"
                      onClick={() => handleActivate(plan)}
                    >
                      Resume
                    </button>
                  ) : plan.status === 'Completed' ? (
                    <span className="badge badge-success" style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
                      ✓ Completed
                    </span>
                  ) : (
                    <button
                      className="btn btn-success"
                      onClick={() => handleActivate(plan)}
                    >
                      Activate Plan
                    </button>
                  )}
                  <button
                    className="btn btn-outline"
                    onClick={() => handleViewTimeline(plan)}
                  >
                    View Timeline
                  </button>
                </div>
              </div>

              <p style={{ color: 'var(--text-light)', marginBottom: '1rem' }}>{plan.description}</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
                <div>
                  <strong>Duration:</strong>
                  <p style={{ color: 'var(--text-light)' }}>{plan.duration} weeks</p>
                </div>
                <div>
                  <strong>Days/Week:</strong>
                  <p style={{ color: 'var(--text-light)' }}>{plan.daysPerWeek} days</p>
                </div>
                <div>
                  <strong>Trainer:</strong>
                  <p style={{ color: 'var(--text-light)' }}>{plan.trainer?.name || 'N/A'}</p>
                </div>
                <div>
                  <strong>Progress:</strong>
                  <p style={{ color: 'var(--text-light)' }}>{plan.totalWorkoutsCompleted || 0} workouts</p>
                </div>
                {plan.totalCaloriesBurned > 0 && (
                  <div>
                    <strong>Calories Burned:</strong>
                    <p style={{ color: 'var(--text-light)' }}>{plan.totalCaloriesBurned} kcal</p>
                  </div>
                )}
                {plan.averageRating > 0 && (
                  <div>
                    <strong>Avg Rating:</strong>
                    <p style={{ color: 'var(--text-light)' }}>{'⭐'.repeat(Math.round(plan.averageRating))}</p>
                  </div>
                )}
              </div>

              {plan.goals && (
                <div style={{ padding: '1rem', backgroundColor: 'var(--light-bg)', borderRadius: '0.5rem', marginBottom: '1rem' }}>
                  <strong>Goals:</strong>
                  <p style={{ margin: '0.5rem 0 0 0', color: 'var(--text-light)' }}>{plan.goals}</p>
                </div>
              )}

              <div>
                <strong style={{ marginBottom: '0.5rem', display: 'block' }}>Workout Schedule:</strong>
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  {plan.schedule?.map((day, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '0.75rem',
                        border: '1px solid var(--border-color)',
                        borderRadius: '0.5rem',
                        backgroundColor: 'white',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          <strong>{day.day}</strong>
                          {day.focus && (
                            <span style={{ marginLeft: '0.5rem', color: 'var(--text-light)', fontSize: '0.875rem' }}>
                              - {day.focus}
                            </span>
                          )}
                        </div>
                        <span className="badge badge-primary">{day.exercises?.length || 0} exercises</span>
                      </div>
                      {day.exercises && day.exercises.length > 0 && (
                        <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                          {day.exercises.map((ex, idx) => (
                            <div key={idx} style={{ marginLeft: '1rem' }}>
                              • {ex.name} - {ex.sets}x{ex.reps}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {plan.progress && plan.progress.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <strong style={{ marginBottom: '0.5rem', display: 'block' }}>Recent Progress:</strong>
                  <div style={{ display: 'grid', gap: '0.5rem' }}>
                    {plan.progress.slice(-3).reverse().map((prog, index) => (
                      <div
                        key={index}
                        style={{
                          padding: '0.5rem',
                          backgroundColor: 'var(--light-bg)',
                          borderRadius: '0.5rem',
                          fontSize: '0.875rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span><strong>{prog.dayCompleted}</strong></span>
                          <span>{new Date(prog.date).toLocaleDateString()}</span>
                        </div>
                        {prog.rating && (
                          <span>{'⭐'.repeat(prog.rating)}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showProgressModal && selectedPlan && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          overflow: 'auto',
        }}>
          <div className="card" style={{ width: '500px', maxWidth: '90%', maxHeight: '90vh', overflow: 'auto', margin: '2rem' }}>
            <div className="card-header">
              Log Workout Progress
              <button 
                onClick={() => setShowProgressModal(false)}
                style={{ float: 'right', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleLogProgress}>
              <div className="form-group">
                <label className="form-label">Day Completed</label>
                <select
                  className="form-select"
                  value={progressData.dayCompleted}
                  onChange={(e) => setProgressData({ ...progressData, dayCompleted: e.target.value })}
                  required
                >
                  <option value="">Select Day</option>
                  {selectedPlan.schedule?.map((day, index) => (
                    <option key={index} value={day.day}>
                      {day.day} - {day.focus}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Notes</label>
                <textarea
                  className="form-input"
                  rows="4"
                  value={progressData.notes}
                  onChange={(e) => setProgressData({ ...progressData, notes: e.target.value })}
                  placeholder="How did the workout feel? Any challenges?"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Calories Burned (approx.)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={progressData.caloriesBurned}
                    onChange={(e) => setProgressData({ ...progressData, caloriesBurned: e.target.value })}
                    min="0"
                    placeholder="e.g., 300"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Duration (minutes)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={progressData.duration}
                    onChange={(e) => setProgressData({ ...progressData, duration: e.target.value })}
                    min="0"
                    placeholder="e.g., 45"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Rating (1-5)</label>
                <input
                  type="number"
                  className="form-input"
                  value={progressData.rating}
                  onChange={(e) => setProgressData({ ...progressData, rating: e.target.value })}
                  min="1"
                  max="5"
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Log Progress
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setShowProgressModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTimelineModal && timeline && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          overflow: 'auto',
        }}>
          <div className="card" style={{ width: '700px', maxWidth: '90%', maxHeight: '90vh', overflow: 'auto', margin: '2rem' }}>
            <div className="card-header">
              Workout Timeline - {selectedPlan?.title}
              <button 
                onClick={() => setShowTimelineModal(false)}
                style={{ float: 'right', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            
            {/* Timeline Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
              <div className="stat-card">
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--primary-color)' }}>
                  Week {timeline.timeline?.currentWeek}
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>Current Week</p>
              </div>
              <div className="stat-card">
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--success-color)' }}>
                  {timeline.timeline?.totalWorkoutsCompleted || 0}
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>Workouts Done</p>
              </div>
              <div className="stat-card">
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--warning-color)' }}>
                  {timeline.timeline?.streakDays || 0} 🔥
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>Day Streak</p>
              </div>
              <div className="stat-card">
                <h3 style={{ margin: 0, fontSize: '1.5rem', color: 'var(--danger-color)' }}>
                  {timeline.timeline?.totalCaloriesBurned || 0}
                </h3>
                <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>Cal Burned</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <strong>Overall Progress</strong>
                <span>{timeline.timeline?.completionPercentage || 0}%</span>
              </div>
              <div style={{ 
                width: '100%', 
                height: '20px', 
                backgroundColor: 'var(--light-bg)', 
                borderRadius: '10px',
                overflow: 'hidden'
              }}>
                <div style={{ 
                  width: `${timeline.timeline?.completionPercentage || 0}%`, 
                  height: '100%', 
                  backgroundColor: 'var(--success-color)',
                  transition: 'width 0.3s ease'
                }}></div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem', fontSize: '0.875rem', color: 'var(--text-light)' }}>
                <span>{timeline.timeline?.daysElapsed || 0} days elapsed</span>
                <span>{timeline.timeline?.daysRemaining || 0} days remaining</span>
              </div>
            </div>

            {/* Recent Progress */}
            {timeline.recentProgress && timeline.recentProgress.length > 0 && (
              <div>
                <strong style={{ display: 'block', marginBottom: '0.5rem' }}>Recent Activity</strong>
                <div style={{ display: 'grid', gap: '0.5rem', maxHeight: '300px', overflow: 'auto' }}>
                  {timeline.recentProgress.map((prog, index) => (
                    <div
                      key={index}
                      style={{
                        padding: '0.75rem',
                        backgroundColor: 'var(--light-bg)',
                        borderRadius: '0.5rem',
                        fontSize: '0.875rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                        <strong>{prog.dayCompleted}</strong>
                        <span>{new Date(prog.date).toLocaleDateString()}</span>
                      </div>
                      {prog.caloriesBurned > 0 && (
                        <div style={{ color: 'var(--text-light)' }}>
                          🔥 {prog.caloriesBurned} calories | ⏱️ {prog.duration} min
                        </div>
                      )}
                      {prog.rating && (
                        <div>{'⭐'.repeat(prog.rating)}</div>
                      )}
                      {prog.notes && (
                        <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-light)' }}>
                          {prog.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            <button 
              className="btn btn-outline" 
              style={{ width: '100%', marginTop: '1rem' }}
              onClick={() => setShowTimelineModal(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberWorkouts;
