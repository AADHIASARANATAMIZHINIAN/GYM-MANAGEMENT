import { useEffect, useState } from 'react';
import api from '../../utils/api';

const MemberTraining = () => {
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [upcomingRes, bookingsRes] = await Promise.all([
        api.get('/training/upcoming'),
        api.get('/training/my-bookings'),
      ]);
      setUpcomingSessions(upcomingRes.data.data);
      setMyBookings(bookingsRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBook = async (sessionId) => {
    try {
      await api.post(`/training/${sessionId}/book`);
      fetchData();
      alert('Session booked successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error booking session');
    }
  };

  const handleCancel = async (sessionId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      try {
        await api.put(`/training/${sessionId}/cancel`);
        fetchData();
        alert('Booking cancelled successfully!');
      } catch (error) {
        alert(error.response?.data?.message || 'Error cancelling booking');
      }
    }
  };

  if (loading) {
    return <div className="container"><div className="spinner"></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Training Sessions</h1>
        <p className="page-subtitle">Book and manage your training sessions</p>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', borderBottom: '2px solid var(--border-color)' }}>
          <button
            onClick={() => setActiveTab('upcoming')}
            style={{
              padding: '0.75rem 1.5rem',
              border: 'none',
              background: 'none',
              borderBottom: activeTab === 'upcoming' ? '3px solid var(--primary-color)' : 'none',
              color: activeTab === 'upcoming' ? 'var(--primary-color)' : 'var(--text-light)',
              fontWeight: activeTab === 'upcoming' ? 'bold' : 'normal',
              cursor: 'pointer',
            }}
          >
            Available Sessions
          </button>
          <button
            onClick={() => setActiveTab('my-bookings')}
            style={{
              padding: '0.75rem 1.5rem',
              border: 'none',
              background: 'none',
              borderBottom: activeTab === 'my-bookings' ? '3px solid var(--primary-color)' : 'none',
              color: activeTab === 'my-bookings' ? 'var(--primary-color)' : 'var(--text-light)',
              fontWeight: activeTab === 'my-bookings' ? 'bold' : 'normal',
              cursor: 'pointer',
            }}
          >
            My Bookings
          </button>
        </div>

        {activeTab === 'upcoming' ? (
          <div>
            {upcomingSessions.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>
                No upcoming sessions available
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {upcomingSessions.map((session) => {
                  const availableSlots = session.maxParticipants - session.bookings.filter(b => b.status === 'Confirmed').length;
                  const isUserBooked = session.bookings.some(b => b.status === 'Confirmed');
                  
                  return (
                    <div
                      key={session._id}
                      style={{
                        border: '1px solid var(--border-color)',
                        borderRadius: '0.5rem',
                        padding: '1.5rem',
                        display: 'grid',
                        gridTemplateColumns: '1fr auto',
                        gap: '1rem',
                        alignItems: 'start',
                      }}
                    >
                      <div>
                        <h3 style={{ margin: '0 0 0.5rem 0' }}>{session.title}</h3>
                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
                          <span className="badge badge-primary">{session.sessionType}</span>
                          <span className="badge badge-success">₹{session.price}</span>
                          {availableSlots > 0 ? (
                            <span className="badge badge-success">{availableSlots} slots left</span>
                          ) : (
                            <span className="badge badge-danger">Full</span>
                          )}
                        </div>
                        <p style={{ color: 'var(--text-light)', margin: '0.5rem 0' }}>
                          {session.description}
                        </p>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                          <p>👨‍🏫 Trainer: <strong>{session.trainer?.name}</strong></p>
                          <p>📅 Date: <strong>{new Date(session.schedule.date).toLocaleDateString()}</strong></p>
                          <p>⏰ Time: <strong>{session.schedule.startTime} - {session.schedule.endTime}</strong></p>
                          <p>⏱️ Duration: <strong>{session.duration} minutes</strong></p>
                          <p>📍 Location: <strong>{session.location}</strong></p>
                        </div>
                      </div>
                      <div>
                        {availableSlots > 0 && !isUserBooked ? (
                          <button
                            className="btn btn-primary"
                            onClick={() => handleBook(session._id)}
                          >
                            Book Now
                          </button>
                        ) : isUserBooked ? (
                          <span className="badge badge-success">Booked</span>
                        ) : (
                          <button className="btn btn-outline" disabled>
                            Full
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div>
            {myBookings.length === 0 ? (
              <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>
                No bookings yet
              </p>
            ) : (
              <div style={{ display: 'grid', gap: '1rem' }}>
                {myBookings.map((session) => {
                  const myBooking = session.bookings.find(b => b.status === 'Confirmed' || b.status === 'Completed');
                  
                  return (
                    <div
                      key={session._id}
                      style={{
                        border: '1px solid var(--border-color)',
                        borderRadius: '0.5rem',
                        padding: '1.5rem',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                        <div>
                          <h3 style={{ margin: '0 0 0.5rem 0' }}>{session.title}</h3>
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <span className="badge badge-primary">{session.sessionType}</span>
                            <span className={`badge badge-${myBooking?.status === 'Completed' ? 'success' : 'warning'}`}>
                              {myBooking?.status}
                            </span>
                            {myBooking?.attended !== undefined && (
                              <span className={`badge badge-${myBooking.attended ? 'success' : 'danger'}`}>
                                {myBooking.attended ? 'Attended' : 'Absent'}
                              </span>
                            )}
                          </div>
                        </div>
                        {myBooking?.status === 'Confirmed' && (
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleCancel(session._id)}
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                      <div style={{ fontSize: '0.875rem', color: 'var(--text-light)' }}>
                        <p>👨‍🏫 Trainer: <strong>{session.trainer?.name}</strong></p>
                        <p>📅 Date: <strong>{new Date(session.schedule.date).toLocaleDateString()}</strong></p>
                        <p>⏰ Time: <strong>{session.schedule.startTime} - {session.schedule.endTime}</strong></p>
                        <p>💰 Price: <strong>₹{session.price}</strong></p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MemberTraining;
