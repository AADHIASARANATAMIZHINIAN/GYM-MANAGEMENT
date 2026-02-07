import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const Dashboard = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch notifications
      const notifResponse = await api.get('/notifications/my-notifications');
      setNotifications(notifResponse.data.data.slice(0, 5));

      if (isAdmin) {
        // Admin: Fetch statistics
        const [userStats, billStats] = await Promise.all([
          api.get('/users/stats'),
          api.get('/bills/stats'),
        ]);
        setStats({
          users: userStats.data.data,
          bills: billStats.data.data,
        });

        // Fetch recent bills
        const billsResponse = await api.get('/bills?limit=5');
        setBills(billsResponse.data.data.slice(0, 5));
      } else {
        // Member: Fetch their bills
        const billsResponse = await api.get('/bills/my-bills');
        setBills(billsResponse.data.data.slice(0, 5));
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="page-subtitle">
          {isAdmin ? 'Admin Dashboard' : 'Member Dashboard'}
        </p>
      </div>

      {isAdmin && stats && (
        <div className="dashboard-grid">
          <div className="stat-card">
            <h3>Total Members</h3>
            <div className="stat-value">{stats.users.activeMembers}</div>
          </div>
          <div className="stat-card">
            <h3>Total Revenue</h3>
            <div className="stat-value">₹{stats.bills.totalRevenue}</div>
          </div>
          <div className="stat-card">
            <h3>Pending Bills</h3>
            <div className="stat-value">{stats.bills.pendingBills}</div>
          </div>
          <div className="stat-card">
            <h3>Overdue Bills</h3>
            <div className="stat-value" style={{ color: 'var(--danger-color)' }}>
              {stats.bills.overdueBills}
            </div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
        <div className="card">
          <div className="card-header">
            Recent Notifications
            {isAdmin && (
              <button 
                className="btn btn-sm btn-primary" 
                style={{ float: 'right' }}
                onClick={() => navigate('/admin/notifications')}
              >
                Manage
              </button>
            )}
          </div>
          {notifications.length === 0 ? (
            <p style={{ color: 'var(--text-light)' }}>No notifications</p>
          ) : (
            <div>
              {notifications.map((notif) => (
                <div 
                  key={notif._id} 
                  style={{ 
                    padding: '0.75rem', 
                    borderLeft: `3px solid var(--${notif.priority === 'High' ? 'danger' : 'primary'}-color)`,
                    marginBottom: '0.5rem',
                    backgroundColor: 'var(--light-bg)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                    <div>
                      <strong>{notif.title}</strong>
                      <p style={{ margin: '0.25rem 0', color: 'var(--text-light)', fontSize: '0.875rem' }}>
                        {notif.message}
                      </p>
                    </div>
                    <span className={`badge badge-${notif.priority === 'High' ? 'danger' : 'primary'}`}>
                      {notif.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            {isAdmin ? 'Recent Bills' : 'My Bills'}
            <button 
              className="btn btn-sm btn-primary" 
              style={{ float: 'right' }}
              onClick={() => navigate(isAdmin ? '/admin/bills' : '/member/bills')}
            >
              View All
            </button>
          </div>
          {bills.length === 0 ? (
            <p style={{ color: 'var(--text-light)' }}>No bills found</p>
          ) : (
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Bill #</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Due Date</th>
                  </tr>
                </thead>
                <tbody>
                  {bills.map((bill) => (
                    <tr key={bill._id}>
                      <td>{bill.billNumber}</td>
                      <td>₹{bill.amount}</td>
                      <td>
                        <span className={`badge badge-${
                          bill.status === 'Paid' ? 'success' : 
                          bill.status === 'Overdue' ? 'danger' : 'warning'
                        }`}>
                          {bill.status}
                        </span>
                      </td>
                      <td>{new Date(bill.dueDate).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {!isAdmin && (
        <div className="card" style={{ marginTop: '1.5rem' }}>
          <div className="card-header">Membership Information</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
            <div>
              <strong>Membership Type:</strong>
              <p style={{ color: 'var(--text-light)' }}>{user?.membershipType || 'None'}</p>
            </div>
            <div>
              <strong>Member Since:</strong>
              <p style={{ color: 'var(--text-light)' }}>January 2026</p>
            </div>
            <div>
              <strong>Status:</strong>
              <p><span className="badge badge-success">Active</span></p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
