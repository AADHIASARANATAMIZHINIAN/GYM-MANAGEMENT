import { useEffect, useState } from 'react';
import api from '../../utils/api';

const AdminTraining = () => {
  const [sessions, setSessions] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    trainer: '',
    sessionType: 'Personal Training',
    description: '',
    duration: 60,
    maxParticipants: 1,
    schedule: {
      date: '',
      startTime: '',
      endTime: '',
    },
    price: '',
    location: 'Main Gym Floor',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [sessionsRes, trainersRes] = await Promise.all([
        api.get('/training'),
        api.get('/users?role=Trainer'),
      ]);
      setSessions(sessionsRes.data.data);
      setTrainers(trainersRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    try {
      await api.post('/training', formData);
      setShowModal(false);
      fetchData();
      setFormData({
        title: '',
        trainer: '',
        sessionType: 'Personal Training',
        description: '',
        duration: 60,
        maxParticipants: 1,
        schedule: {
          date: '',
          startTime: '',
          endTime: '',
        },
        price: '',
        location: 'Main Gym Floor',
      });
      alert('Training session created successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating session');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this session?')) {
      try {
        await api.delete(`/training/${id}`);
        fetchData();
        alert('Session deleted successfully!');
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting session');
      }
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      Scheduled: 'badge-primary',
      Ongoing: 'badge-warning',
      Completed: 'badge-success',
      Cancelled: 'badge-danger',
    };
    return badges[status] || 'badge-primary';
  };

  if (loading) {
    return <div className="container"><div className="spinner"></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Training Management</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Create Training Session
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Trainer</th>
                <th>Date & Time</th>
                <th>Duration</th>
                <th>Price</th>
                <th>Bookings</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((session) => (
                <tr key={session._id}>
                  <td>{session.title}</td>
                  <td>{session.sessionType}</td>
                  <td>{session.trainer?.name || 'N/A'}</td>
                  <td>
                    {new Date(session.schedule.date).toLocaleDateString()}<br/>
                    {session.schedule.startTime} - {session.schedule.endTime}
                  </td>
                  <td>{session.duration} min</td>
                  <td>₹{session.price}</td>
                  <td>
                    {session.bookings.filter(b => b.status === 'Confirmed').length} / {session.maxParticipants}
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadge(session.status)}`}>
                      {session.status}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="btn btn-sm btn-danger" 
                      onClick={() => handleDelete(session._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
          <div className="card" style={{ width: '600px', maxWidth: '90%', maxHeight: '90vh', overflow: 'auto', margin: '2rem' }}>
            <div className="card-header">
              Create Training Session
              <button 
                onClick={() => setShowModal(false)}
                style={{ float: 'right', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateSession}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Trainer</label>
                <select
                  className="form-select"
                  value={formData.trainer}
                  onChange={(e) => setFormData({ ...formData, trainer: e.target.value })}
                  required
                >
                  <option value="">Select Trainer</option>
                  {trainers.map((trainer) => (
                    <option key={trainer._id} value={trainer._id}>
                      {trainer.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Session Type</label>
                <select
                  className="form-select"
                  value={formData.sessionType}
                  onChange={(e) => setFormData({ ...formData, sessionType: e.target.value })}
                >
                  <option value="Personal Training">Personal Training</option>
                  <option value="Group Class">Group Class</option>
                  <option value="Yoga">Yoga</option>
                  <option value="Zumba">Zumba</option>
                  <option value="CrossFit">CrossFit</option>
                  <option value="Boxing">Boxing</option>
                  <option value="Cardio">Cardio</option>
                  <option value="Strength">Strength</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-input"
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Duration (minutes)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                    min="15"
                    max="180"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Max Participants</label>
                  <input
                    type="number"
                    className="form-input"
                    value={formData.maxParticipants}
                    onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
                    min="1"
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.schedule.date}
                  onChange={(e) => setFormData({ ...formData, schedule: { ...formData.schedule, date: e.target.value }})}
                  required
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input
                    type="time"
                    className="form-input"
                    value={formData.schedule.startTime}
                    onChange={(e) => setFormData({ ...formData, schedule: { ...formData.schedule, startTime: e.target.value }})}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input
                    type="time"
                    className="form-input"
                    value={formData.schedule.endTime}
                    onChange={(e) => setFormData({ ...formData, schedule: { ...formData.schedule, endTime: e.target.value }})}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Price (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  min="0"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Location</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Create Session
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  style={{ flex: 1 }}
                  onClick={() => setShowModal(false)}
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

export default AdminTraining;
