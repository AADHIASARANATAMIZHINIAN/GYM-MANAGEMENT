import { useEffect, useState } from 'react';
import api from '../../utils/api';

const MemberProfile = () => {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('metrics');
  const [healthData, setHealthData] = useState(null);
  const [formData, setFormData] = useState({
    age: '',
    gender: 'Male',
    height: '',
    weight: '',
    targetWeight: '',
    activityLevel: 'Sedentary',
    fitnessGoal: 'General Fitness',
    healthConditions: '',
    dietaryRestrictions: '',
  });

  useEffect(() => {
    fetchHealthMetrics();
  }, []);

  const fetchHealthMetrics = async () => {
    try {
      setLoading(true);
      const response = await api.get('/health/metrics');
      if (response.data.success && response.data.data.healthMetrics) {
        const metrics = response.data.data.healthMetrics;
        setFormData({
          age: metrics.age || '',
          gender: metrics.gender || 'Male',
          height: metrics.height || '',
          weight: metrics.weight || '',
          targetWeight: metrics.targetWeight || '',
          activityLevel: metrics.activityLevel || 'Sedentary',
          fitnessGoal: metrics.fitnessGoal || 'General Fitness',
          healthConditions: metrics.healthConditions?.join(', ') || '',
          dietaryRestrictions: metrics.dietaryRestrictions?.join(', ') || '',
        });
        setHealthData(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching health metrics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        healthConditions: formData.healthConditions
          ? formData.healthConditions.split(',').map(c => c.trim()).filter(Boolean)
          : [],
        dietaryRestrictions: formData.dietaryRestrictions
          ? formData.dietaryRestrictions.split(',').map(d => d.trim()).filter(Boolean)
          : [],
      };

      await api.put('/health/metrics', payload);
      alert('Health metrics updated successfully!');
      fetchHealthMetrics();
      setActiveTab('dashboard');
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating health metrics');
    }
  };

  if (loading) {
    return <div className="container"><div className="spinner"></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Health & Fitness Profile</h1>
        <p className="page-subtitle">Track your metrics and get personalized recommendations</p>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '2px solid var(--border-color)' }}>
        <button
          onClick={() => setActiveTab('metrics')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderBottom: activeTab === 'metrics' ? '3px solid var(--primary-color)' : 'none',
            fontWeight: activeTab === 'metrics' ? 'bold' : 'normal',
            color: activeTab === 'metrics' ? 'var(--primary-color)' : 'var(--text-color)',
          }}
        >
          Update Metrics
        </button>
        <button
          onClick={() => setActiveTab('dashboard')}
          style={{
            padding: '0.75rem 1.5rem',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            borderBottom: activeTab === 'dashboard' ? '3px solid var(--primary-color)' : 'none',
            fontWeight: activeTab === 'dashboard' ? 'bold' : 'normal',
            color: activeTab === 'dashboard' ? 'var(--primary-color)' : 'var(--text-color)',
          }}
        >
          Dashboard & Recommendations
        </button>
      </div>

      {activeTab === 'metrics' && (
        <div className="card">
          <div className="card-header">
            <h3>Enter Your Health Metrics</h3>
            <p style={{ color: 'var(--text-light)', fontSize: '0.875rem', margin: '0.5rem 0 0 0' }}>
              Complete your profile to get personalized workout recommendations
            </p>
          </div>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Age</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  min="10"
                  max="120"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  className="form-select"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  required
                >
                  <option>Male</option>
                  <option>Female</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Height (cm)</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.height}
                  onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                  min="50"
                  max="300"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Current Weight (kg)</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.weight}
                  onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                  min="20"
                  max="500"
                  step="0.1"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Target Weight (kg)</label>
              <input
                type="number"
                className="form-input"
                value={formData.targetWeight}
                onChange={(e) => setFormData({ ...formData, targetWeight: e.target.value })}
                min="20"
                max="500"
                step="0.1"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Activity Level</label>
                <select
                  className="form-select"
                  value={formData.activityLevel}
                  onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value })}
                  required
                >
                  <option>Sedentary</option>
                  <option>Lightly Active</option>
                  <option>Moderately Active</option>
                  <option>Very Active</option>
                  <option>Extremely Active</option>
                </select>
                <small style={{ color: 'var(--text-light)', fontSize: '0.75rem' }}>
                  Sedentary: Little or no exercise | Lightly Active: 1-3 days/week | Moderately: 3-5 days/week
                </small>
              </div>
              <div className="form-group">
                <label className="form-label">Fitness Goal</label>
                <select
                  className="form-select"
                  value={formData.fitnessGoal}
                  onChange={(e) => setFormData({ ...formData, fitnessGoal: e.target.value })}
                  required
                >
                  <option>Weight Loss</option>
                  <option>Muscle Gain</option>
                  <option>Maintenance</option>
                  <option>Endurance</option>
                  <option>Flexibility</option>
                  <option>General Fitness</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Health Conditions (comma-separated)</label>
              <input
                type="text"
                className="form-input"
                value={formData.healthConditions}
                onChange={(e) => setFormData({ ...formData, healthConditions: e.target.value })}
                placeholder="e.g., Diabetes, Hypertension, Asthma"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Dietary Restrictions (comma-separated)</label>
              <input
                type="text"
                className="form-input"
                value={formData.dietaryRestrictions}
                onChange={(e) => setFormData({ ...formData, dietaryRestrictions: e.target.value })}
                placeholder="e.g., Vegetarian, Gluten-free, Lactose intolerant"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Save Health Metrics
            </button>
          </form>
        </div>
      )}

      {activeTab === 'dashboard' && healthData && (
        <div>
          {/* Calculated Metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <div className="stat-card">
              <h3 style={{ margin: 0, fontSize: '2rem', color: 'var(--primary-color)' }}>
                {healthData.calculated?.bmi || 'N/A'}
              </h3>
              <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>BMI</p>
              <span className="badge badge-primary">{healthData.calculated?.bmiCategory || 'Unknown'}</span>
            </div>
            <div className="stat-card">
              <h3 style={{ margin: 0, fontSize: '2rem', color: 'var(--success-color)' }}>
                {healthData.calculated?.bmr || 'N/A'}
              </h3>
              <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>BMR (cal/day)</p>
              <small style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Basal Metabolic Rate</small>
            </div>
            <div className="stat-card">
              <h3 style={{ margin: 0, fontSize: '2rem', color: 'var(--warning-color)' }}>
                {healthData.calculated?.tdee || 'N/A'}
              </h3>
              <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>TDEE (cal/day)</p>
              <small style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Total Daily Energy</small>
            </div>
            <div className="stat-card">
              <h3 style={{ margin: 0, fontSize: '2rem', color: 'var(--danger-color)' }}>
                {healthData.calculated?.dailyCalorieGoal || 'N/A'}
              </h3>
              <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>Daily Goal (cal)</p>
              <small style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>Based on your goal</small>
            </div>
          </div>

          {/* Recommendations */}
          {healthData.recommendations && (
            <div className="card">
              <div className="card-header">
                <h3>🎯 Personalized Recommendations</h3>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <h4>Recommended Workout Types</h4>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {healthData.recommendations.workoutTypes.map((type, index) => (
                    <span key={index} className="badge badge-primary" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem' }}>
                      {type}
                    </span>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <strong>Frequency:</strong>
                  <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>
                    {healthData.recommendations.frequency}
                  </p>
                </div>
                <div>
                  <strong>Duration:</strong>
                  <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>
                    {healthData.recommendations.duration}
                  </p>
                </div>
                <div>
                  <strong>Intensity:</strong>
                  <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-light)' }}>
                    {healthData.recommendations.intensity}
                  </p>
                </div>
              </div>

              {healthData.recommendations.warnings.length > 0 && (
                <div style={{ padding: '1rem', backgroundColor: '#fff3cd', borderRadius: '0.5rem', marginBottom: '1.5rem' }}>
                  <strong style={{ color: '#856404' }}>⚠️ Important Warnings:</strong>
                  <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.5rem' }}>
                    {healthData.recommendations.warnings.map((warning, index) => (
                      <li key={index} style={{ color: '#856404', marginTop: '0.25rem' }}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <strong>💡 Tips for Success:</strong>
                <ul style={{ margin: '0.5rem 0 0 0', paddingLeft: '1.5rem' }}>
                  {healthData.recommendations.tips.map((tip, index) => (
                    <li key={index} style={{ marginTop: '0.5rem', color: 'var(--text-color)' }}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MemberProfile;
