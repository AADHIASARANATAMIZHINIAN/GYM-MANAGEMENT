import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (isAuthenticated && user?.role === 'Member') {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000); // Refresh every 30 seconds
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, user]);

  const fetchUnreadCount = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/notifications/my-notifications', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      const unread = response.data.data.filter(n => !n.isRead).length;
      setUnreadCount(unread);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            <span style={{ fontWeight: '900', fontSize: '1.25rem', letterSpacing: '-0.5px' }}>GYM</span>
            <span style={{ fontWeight: '400', marginLeft: '0.5rem' }}>Management</span>
          </Link>
          <div className="navbar-links">
            {!isAuthenticated ? (
              <>
                <Link to="/" className="navbar-link">Home</Link>
                <Link to="/login" className="navbar-link">Login</Link>
                <Link to="/register" className="navbar-link">Register</Link>
              </>
            ) : (
              <>
                <Link to="/dashboard" className="navbar-link">Dashboard</Link>
                {user?.role === 'Admin' && (
                  <>
                    <Link to="/admin/members" className="navbar-link">Members</Link>
                    <Link to="/admin/bills" className="navbar-link">Bills</Link>
                    <Link to="/admin/notifications" className="navbar-link">Notifications</Link>
                    <Link to="/admin/training" className="navbar-link">Training</Link>
                    <Link to="/admin/workouts" className="navbar-link">Workouts</Link>
                  </>
                )}
                {user?.role === 'Member' && (
                  <>
                    <Link to="/member/bills" className="navbar-link">My Bills</Link>
                    <Link to="/member/training" className="navbar-link">Training</Link>
                    <Link to="/member/workouts" className="navbar-link">Workouts</Link>
                    <Link to="/member/profile" className="navbar-link">Profile</Link>
                    <Link to="/member/notifications" className="navbar-link" style={{ position: 'relative' }}>
                      Notifications
                      {unreadCount > 0 && (
                        <span style={{
                          position: 'absolute',
                          top: '-8px',
                          right: '-8px',
                          background: '#dc2626',
                          color: 'white',
                          borderRadius: '50%',
                          width: '20px',
                          height: '20px',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '2px solid white'
                        }}>
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </Link>
                  </>
                )}
                <span className="navbar-link" style={{ fontWeight: '600' }}>{user?.name}</span>
                <button onClick={handleLogout} className="btn btn-sm btn-outline">
                  Logout
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
