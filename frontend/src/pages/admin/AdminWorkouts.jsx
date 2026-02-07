
import { useEffect, useState, useCallback } from 'react';
import api from '../../utils/api';

const AdminWorkouts = () => {
  const [workoutPlans, setWorkoutPlans] = useState([]);
  const [filteredPlans, setFilteredPlans] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    category: 'General Fitness',
    difficulty: 'Intermediate',
    duration: 4,
    daysPerWeek: 3,
    goals: '',
    schedule: [
      {
        day: 'Day 1',
        focus: '',
        exercises: [
          {
            name: '',
            sets: 3,
            reps: 12,
            duration: 0,
            rest: 60,
            notes: '',
          }
        ]
      }
    ]
  });

  useEffect(() => {
    fetchData();
    // Auto-refresh data every 30 seconds
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Filter and search functionality
  useEffect(() => {
    let filtered = workoutPlans;

    // Search by title or member name
    if (searchTerm) {
      filtered = filtered.filter(plan => 
        plan.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        plan.assignedTo?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (filterCategory) {
      filtered = filtered.filter(plan => plan.category === filterCategory);
    }

    // Filter by difficulty
    if (filterDifficulty) {
      filtered = filtered.filter(plan => plan.difficulty === filterDifficulty);
    }

    // Filter by status
    if (filterStatus) {
      filtered = filtered.filter(plan => plan.status === filterStatus);
    }

    setFilteredPlans(filtered);
  }, [workoutPlans, searchTerm, filterCategory, filterDifficulty, filterStatus]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [workoutsRes, membersRes] = await Promise.all([
        api.get('/workouts'),
        api.get('/users?role=Member')
      ]);
      setWorkoutPlans(workoutsRes.data.data || []);
      setMembers(membersRes.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error.response?.data?.message || 'Failed to fetch data. Please try again.');
      showNotification('Failed to fetch workout plans', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => setNotification({ show: false, message: '', type: '' }), 3000);
  };

  const handleRefresh = async () => {
    showNotification('Refreshing workout plans...', 'info');
    await fetchData();
    showNotification('Workout plans refreshed successfully', 'success');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilterCategory('');
    setFilterDifficulty('');
    setFilterStatus('');
  };

  const exportToCSV = () => {
    try {
      const headers = ['Title', 'Assigned To', 'Category', 'Difficulty', 'Duration', 'Days/Week', 'Status', 'Progress'];
      const csvData = filteredPlans.map(plan => ([
        plan.title,
        plan.assignedTo?.name || 'N/A',
        plan.category,
        plan.difficulty,
        `${plan.duration} weeks`,
        `${plan.daysPerWeek} days`,
        plan.status,
        `${plan.progress?.length || 0} logs`
      ]));

      const csvContent = [
        headers.join(','),
        ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workout-plans-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      showNotification('Workout plans exported successfully', 'success');
    } catch (error) {
      showNotification('Failed to export workout plans', 'error');
    }
  };

  const handleAddExercise = (dayIndex) => {
    const newSchedule = [...formData.schedule];
    newSchedule[dayIndex].exercises.push({
      name: '',
      sets: 3,
      reps: 12,
      duration: 0,
      rest: 60,
      notes: '',
    });
    setFormData({ ...formData, schedule: newSchedule });
  };

  const handleRemoveExercise = (dayIndex, exerciseIndex) => {
    const newSchedule = [...formData.schedule];
    newSchedule[dayIndex].exercises.splice(exerciseIndex, 1);
    setFormData({ ...formData, schedule: newSchedule });
  };

  const handleAddDay = () => {
    setFormData({
      ...formData,
      schedule: [
        ...formData.schedule,
        {
          day: `Day ${formData.schedule.length + 1}`,
          focus: '',
          exercises: [
            {
              name: '',
              sets: 3,
              reps: 12,
              duration: 0,
              rest: 60,
              notes: '',
            }
          ]
        }
      ]
    });
  };

  const handleRemoveDay = (dayIndex) => {
    const newSchedule = [...formData.schedule];
    newSchedule.splice(dayIndex, 1);
    setFormData({ ...formData, schedule: newSchedule });
  };

  const handleExerciseChange = (dayIndex, exerciseIndex, field, value) => {
    const newSchedule = [...formData.schedule];
    newSchedule[dayIndex].exercises[exerciseIndex][field] = value;
    setFormData({ ...formData, schedule: newSchedule });
  };

  const handleDayChange = (dayIndex, field, value) => {
    const newSchedule = [...formData.schedule];
    newSchedule[dayIndex][field] = value;
    setFormData({ ...formData, schedule: newSchedule });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const response = await api.post('/workouts', formData);
      setShowModal(false);
      await fetchData();
      showNotification(`Workout plan "${formData.title}" created successfully!`, 'success');
      resetForm();
      
      // Send notification to member
      if (formData.assignedTo) {
        try {
          await api.post('/notifications', {
            userId: formData.assignedTo,
            title: 'New Workout Plan Assigned',
            message: `You have been assigned a new workout plan: ${formData.title}`,
            type: 'Workout'
          });
        } catch (notifError) {
          console.error('Failed to send notification:', notifError);
        }
      }
    } catch (error) {
      console.error('Error creating workout plan:', error);
      showNotification(error.response?.data?.message || 'Error creating workout plan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const plan = workoutPlans.find(p => p._id === id);
    if (window.confirm(`Are you sure you want to delete "${plan?.title}"? This action cannot be undone.`)) {
      try {
        await api.delete(`/workouts/${id}`);
        await fetchData();
        showNotification('Workout plan deleted successfully', 'success');
      } catch (error) {
        console.error('Error deleting workout plan:', error);
        showNotification(error.response?.data?.message || 'Error deleting workout plan', 'error');
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.patch(`/workouts/${id}`, { status: newStatus });
      await fetchData();
      showNotification('Status updated successfully', 'success');
    } catch (error) {
      console.error('Error updating status:', error);
      showNotification('Failed to update status', 'error');
    }
  };

  const getProgressPercentage = (plan) => {
    if (!plan.progress || plan.progress.length === 0) return 0;
    const totalDays = plan.schedule?.length || 1;
    const completedDays = plan.progress.length;
    return Math.min(100, Math.round((completedDays / totalDays) * 100));
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      assignedTo: '',
      category: 'General Fitness',
      difficulty: 'Intermediate',
      duration: 4,
      daysPerWeek: 3,
      goals: '',
      schedule: [
        {
          day: 'Day 1',
          focus: '',
          exercises: [
            {
              name: '',
              sets: 3,
              reps: 12,
              duration: 0,
              rest: 60,
              notes: '',
            }
          ]
        }
      ]
    });
  };

  if (loading && workoutPlans.length === 0) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '3rem' }}>
        <div className="spinner"></div>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>Loading workout plans...</p>
      </div>
    );
  }

  return (
    <div className="container">
      {/* Notification Toast */}
      {notification.show && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '1rem 1.5rem',
          backgroundColor: notification.type === 'error' ? '#ef4444' : notification.type === 'info' ? '#3b82f6' : '#10b981',
          color: 'white',
          borderRadius: '0.5rem',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          zIndex: 9999,
          animation: 'slideIn 0.3s ease-out',
          maxWidth: '400px'
        }}>
          {notification.message}
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div style={{
          padding: '1rem',
          backgroundColor: '#fee2e2',
          border: '1px solid #fca5a5',
          borderRadius: '0.5rem',
          marginBottom: '1rem',
          color: '#991b1b'
        }}>
          <strong>Error:</strong> {error}
          <button 
            onClick={() => setError(null)}
            style={{
              float: 'right',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              fontSize: '1.2rem',
              color: '#991b1b'
            }}
          >
            ×
          </button>
        </div>
      )}
      <div className="page-header">
        <div>
          <h1 className="page-title">Workout Plans</h1>
          <p className="page-subtitle">Create and manage member workout plans • {filteredPlans.length} plan{filteredPlans.length !== 1 ? 's' : ''}</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-outline" onClick={handleRefresh} title="Refresh data">
            🔄 Refresh
          </button>
          <button className="btn btn-outline" onClick={exportToCSV} title="Export to CSV">
            📥 Export
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            + Create New Plan
          </button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr 1fr 1fr auto',
        gap: '1rem',
        marginBottom: '1.5rem',
        padding: '1rem',
        backgroundColor: 'var(--card-bg)',
        borderRadius: '0.5rem',
        border: '1px solid var(--border-color)'
      }}>
        <div>
          <input
            type="text"
            className="form-input"
            placeholder="🔍 Search by title or member name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ margin: 0 }}
          />
        </div>
        <div>
          <select
            className="form-select"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            style={{ margin: 0 }}
          >
            <option value="">All Categories</option>
            <option>Strength Training</option>
            <option>Cardio</option>
            <option>Flexibility</option>
            <option>Weight Loss</option>
            <option>Muscle Gain</option>
            <option>Endurance</option>
            <option>General Fitness</option>
          </select>
        </div>
        <div>
          <select
            className="form-select"
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            style={{ margin: 0 }}
          >
            <option value="">All Difficulties</option>
            <option>Beginner</option>
            <option>Intermediate</option>
            <option>Advanced</option>
          </select>
        </div>
        <div>
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ margin: 0 }}
          >
            <option value="">All Statuses</option>
            <option>Active</option>
            <option>Completed</option>
            <option>Draft</option>
          </select>
        </div>
        <div>
          <button 
            className="btn btn-outline"
            onClick={clearFilters}
            title="Clear all filters"
            style={{ whiteSpace: 'nowrap' }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="table-container">
        {filteredPlans.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
            <p style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>📋 No workout plans found</p>
            <p>Try adjusting your filters or create a new workout plan</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Assigned To</th>
                <th>Category</th>
                <th>Difficulty</th>
                <th>Duration</th>
                <th>Days/Week</th>
                <th>Status</th>
                <th>Progress</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPlans.map((plan) => (
              <tr key={plan._id}>
                <td>
                  <strong>{plan.title}</strong>
                  {plan.description && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                      {plan.description.substring(0, 60)}{plan.description.length > 60 ? '...' : ''}
                    </div>
                  )}
                </td>
                <td>
                  {plan.assignedTo?.name || 'N/A'}
                  {plan.assignedTo?.email && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      {plan.assignedTo.email}
                    </div>
                  )}
                </td>
                <td><span className="badge badge-primary">{plan.category}</span></td>
                <td><span className="badge badge-warning">{plan.difficulty}</span></td>
                <td>{plan.duration} weeks</td>
                <td>{plan.daysPerWeek} days</td>
                <td>
                  <select
                    className="form-select"
                    value={plan.status}
                    onChange={(e) => handleStatusChange(plan._id, e.target.value)}
                    style={{
                      padding: '0.25rem 0.5rem',
                      fontSize: '0.875rem',
                      margin: 0,
                      backgroundColor: plan.status === 'Active' ? '#d1fae5' : plan.status === 'Completed' ? '#dbeafe' : '#f3f4f6',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <option>Active</option>
                    <option>Completed</option>
                    <option>Draft</option>
                  </select>
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        height: '8px',
                        backgroundColor: '#e5e7eb',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${getProgressPercentage(plan)}%`,
                          backgroundColor: '#10b981',
                          transition: 'width 0.3s ease'
                        }} />
                      </div>
                    </div>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {getProgressPercentage(plan)}%
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {plan.progress?.length || 0} logs
                  </div>
                </td>
                <td>
                  <button 
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(plan._id)}
                    title="Delete workout plan"
                  >
                    🗑️ Delete
                  </button>
                </td>
              </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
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
          <div className="card" style={{ width: '800px', maxWidth: '90%', maxHeight: '90vh', overflow: 'auto', margin: '2rem' }}>
            <div className="card-header">
              Create Workout Plan
              <button 
                onClick={() => setShowModal(false)}
                style={{ float: 'right', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Plan Title</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Assign To Member</label>
                  <select
                    className="form-select"
                    value={formData.assignedTo}
                    onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })}
                    required
                  >
                    <option value="">Select Member</option>
                    {members.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name} ({member.email})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option>Strength Training</option>
                    <option>Cardio</option>
                    <option>Flexibility</option>
                    <option>Weight Loss</option>
                    <option>Muscle Gain</option>
                    <option>Endurance</option>
                    <option>General Fitness</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Difficulty</label>
                  <select
                    className="form-select"
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                  >
                    <option>Beginner</option>
                    <option>Intermediate</option>
                    <option>Advanced</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Duration (weeks)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    min="1"
                    max="52"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Days Per Week</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.daysPerWeek}
                    onChange={(e) => setFormData({ ...formData, daysPerWeek: e.target.value })}
                    min="1"
                    max="7"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Goals</label>
                <textarea
                  className="form-input"
                  rows="2"
                  value={formData.goals}
                  onChange={(e) => setFormData({ ...formData, goals: e.target.value })}
                  placeholder="What should this member achieve with this plan?"
                />
              </div>

              <div style={{ marginTop: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <label className="form-label" style={{ margin: 0 }}>Workout Schedule</label>
                  <button type="button" className="btn btn-sm btn-outline" onClick={handleAddDay}>
                    + Add Day
                  </button>
                </div>

                {formData.schedule.map((day, dayIndex) => (
                  <div key={dayIndex} style={{ 
                    border: '1px solid var(--border-color)', 
                    borderRadius: '0.5rem', 
                    padding: '1rem',
                    marginBottom: '1rem',
                    backgroundColor: 'var(--light-bg)'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h4 style={{ margin: 0 }}>{day.day}</h4>
                      {formData.schedule.length > 1 && (
                        <button 
                          type="button" 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleRemoveDay(dayIndex)}
                        >
                          Remove Day
                        </button>
                      )}
                    </div>

                    <div className="form-group">
                      <label className="form-label">Focus Area</label>
                      <input
                        type="text"
                        className="form-input"
                        value={day.focus}
                        onChange={(e) => handleDayChange(dayIndex, 'focus', e.target.value)}
                        placeholder="e.g., Upper Body, Cardio, Core"
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                        <strong>Exercises</strong>
                        <button 
                          type="button" 
                          className="btn btn-sm btn-primary"
                          onClick={() => handleAddExercise(dayIndex)}
                        >
                          + Add Exercise
                        </button>
                      </div>

                      {day.exercises.map((exercise, exerciseIndex) => (
                        <div key={exerciseIndex} style={{ 
                          backgroundColor: 'white',
                          padding: '0.75rem',
                          borderRadius: '0.5rem',
                          marginBottom: '0.5rem',
                          border: '1px solid var(--border-color)'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                            <strong>Exercise {exerciseIndex + 1}</strong>
                            {day.exercises.length > 1 && (
                              <button 
                                type="button"
                                onClick={() => handleRemoveExercise(dayIndex, exerciseIndex)}
                                style={{ 
                                  background: 'none', 
                                  border: 'none', 
                                  color: 'red', 
                                  cursor: 'pointer',
                                  fontSize: '1.2rem'
                                }}
                              >
                                ×
                              </button>
                            )}
                          </div>
                          
                          <div className="form-group">
                            <input
                              type="text"
                              className="form-input"
                              placeholder="Exercise Name"
                              value={exercise.name}
                              onChange={(e) => handleExerciseChange(dayIndex, exerciseIndex, 'name', e.target.value)}
                              required
                            />
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                            <div className="form-group">
                              <input
                                type="number"
                                className="form-input"
                                placeholder="Sets"
                                value={exercise.sets}
                                onChange={(e) => handleExerciseChange(dayIndex, exerciseIndex, 'sets', e.target.value)}
                                min="1"
                              />
                            </div>
                            <div className="form-group">
                              <input
                                type="number"
                                className="form-input"
                                placeholder="Reps"
                                value={exercise.reps}
                                onChange={(e) => handleExerciseChange(dayIndex, exerciseIndex, 'reps', e.target.value)}
                                min="1"
                              />
                            </div>
                            <div className="form-group">
                              <input
                                type="number"
                                className="form-input"
                                placeholder="Rest (sec)"
                                value={exercise.rest}
                                onChange={(e) => handleExerciseChange(dayIndex, exerciseIndex, 'rest', e.target.value)}
                                min="0"
                              />
                            </div>
                          </div>

                          <div className="form-group">
                            <textarea
                              className="form-input"
                              rows="2"
                              placeholder="Notes (optional)"
                              value={exercise.notes}
                              onChange={(e) => handleExerciseChange(dayIndex, exerciseIndex, 'notes', e.target.value)}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ flex: 1 }}
                  disabled={submitting}
                >
                  {submitting ? '⏳ Creating...' : '✓ Create Workout Plan'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setShowModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminWorkouts;
