import { useEffect, useState } from 'react';
import api from '../../utils/api';

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'General',
    priority: 'Medium',
    targetAudience: 'All',
    expiryDate: '',
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notifications');
      setNotifications(response.data.data);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();
    try {
      await api.post('/notifications', formData);
      setShowModal(false);
      fetchNotifications();
      setFormData({
        title: '',
        message: '',
        type: 'General',
        priority: 'Medium',
        targetAudience: 'All',
        expiryDate: '',
      });
      alert('Notification created successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating notification');
    }
  };

  const handleToggleActive = async (id, isActive) => {
    try {
      await api.put(`/notifications/${id}`, { isActive: !isActive });
      fetchNotifications();
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating notification');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this notification?')) {
      try {
        await api.delete(`/notifications/${id}`);
        fetchNotifications();
        alert('Notification deleted successfully!');
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting notification');
      }
    }
  };

  if (loading) {
    return <div className="container"><div className="spinner"></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Notification Management</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Create Notification
        </button>
      </div>

      <div className="card">
        {notifications.map((notif) => (
          <div
            key={notif._id}
            style={{
              padding: '1rem',
              marginBottom: '1rem',
              border: '1px solid var(--border-color)',
              borderRadius: '0.5rem',
              borderLeft: `4px solid var(--${
                notif.priority === 'High' || notif.priority === 'Urgent' ? 'danger' : 'primary'
              }-color)`,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <h3 style={{ margin: 0 }}>{notif.title}</h3>
                  <span className={`badge badge-${notif.priority === 'High' ? 'danger' : 'primary'}`}>
                    {notif.priority}
                  </span>
                  <span className="badge badge-primary">{notif.type}</span>
                  <span className={`badge badge-${notif.isActive ? 'success' : 'danger'}`}>
                    {notif.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <p style={{ color: 'var(--text-light)', margin: '0.5rem 0' }}>{notif.message}</p>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                  Target: <strong>{notif.targetAudience}</strong> | 
                  Created: {new Date(notif.createdAt).toLocaleDateString()} |
                  {notif.expiryDate && ` Expires: ${new Date(notif.expiryDate).toLocaleDateString()}`}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className={`btn btn-sm ${notif.isActive ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => handleToggleActive(notif._id, notif.isActive)}
                >
                  {notif.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(notif._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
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
        }}>
          <div className="card" style={{ width: '500px', maxWidth: '90%' }}>
            <div className="card-header">
              Create Notification
              <button 
                onClick={() => setShowModal(false)}
                style={{ float: 'right', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateNotification}>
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
                <label className="form-label">Message</label>
                <textarea
                  className="form-input"
                  rows="4"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  required
                ></textarea>
              </div>
              <div className="form-group">
                <label className="form-label">Type</label>
                <select
                  className="form-select"
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                >
                  <option value="General">General</option>
                  <option value="Fee Reminder">Fee Reminder</option>
                  <option value="Schedule Update">Schedule Update</option>
                  <option value="Promotion">Promotion</option>
                  <option value="Alert">Alert</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Target Audience</label>
                <select
                  className="form-select"
                  value={formData.targetAudience}
                  onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                >
                  <option value="All">All</option>
                  <option value="Members">Members Only</option>
                  <option value="Admins">Admins Only</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date (Optional)</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Create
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

export default AdminNotifications;
