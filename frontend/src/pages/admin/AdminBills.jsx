import { useEffect, useState } from 'react';
import api from '../../utils/api';

const AdminBills = () => {
  const [bills, setBills] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    userId: '',
    amount: '',
    billType: 'Membership Fee',
    description: '',
    dueDate: '',
    month: '',
    year: new Date().getFullYear(),
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [billsRes, membersRes] = await Promise.all([
        api.get('/bills'),
        api.get('/users?role=Member'),
      ]);
      setBills(billsRes.data.data);
      setMembers(membersRes.data.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBill = async (e) => {
    e.preventDefault();
    try {
      await api.post('/bills', formData);
      setShowModal(false);
      fetchData();
      setFormData({
        userId: '',
        amount: '',
        billType: 'Membership Fee',
        description: '',
        dueDate: '',
        month: '',
        year: new Date().getFullYear(),
      });
      alert('Bill created successfully!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error creating bill');
    }
  };

  const handleUpdateStatus = async (billId, status) => {
    try {
      await api.put(`/bills/${billId}`, { status });
      fetchData();
      alert('Bill status updated!');
    } catch (error) {
      alert(error.response?.data?.message || 'Error updating bill');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      try {
        await api.delete(`/bills/${id}`);
        fetchData();
        alert('Bill deleted successfully!');
      } catch (error) {
        alert(error.response?.data?.message || 'Error deleting bill');
      }
    }
  };

  if (loading) {
    return <div className="container"><div className="spinner"></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">Bill Management</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          + Create New Bill
        </button>
      </div>

      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Bill #</th>
                <th>Member</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill._id}>
                  <td>{bill.billNumber}</td>
                  <td>{bill.user?.name || 'N/A'}</td>
                  <td>{bill.billType}</td>
                  <td>₹{bill.amount}</td>
                  <td>{new Date(bill.dueDate).toLocaleDateString()}</td>
                  <td>
                    <select
                      className="form-select"
                      value={bill.status}
                      onChange={(e) => handleUpdateStatus(bill._id, e.target.value)}
                      style={{ padding: '0.25rem' }}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Overdue">Overdue</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <button 
                      className="btn btn-sm btn-danger" 
                      onClick={() => handleDelete(bill._id)}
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
        }}>
          <div className="card" style={{ width: '500px', maxWidth: '90%', maxHeight: '90vh', overflow: 'auto' }}>
            <div className="card-header">
              Create New Bill
              <button 
                onClick={() => setShowModal(false)}
                style={{ float: 'right', background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateBill}>
              <div className="form-group">
                <label className="form-label">Member</label>
                <select
                  className="form-select"
                  value={formData.userId}
                  onChange={(e) => setFormData({ ...formData, userId: e.target.value })}
                  required
                >
                  <option value="">Select Member</option>
                  {members.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} - {member.email}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Bill Type</label>
                <select
                  className="form-select"
                  value={formData.billType}
                  onChange={(e) => setFormData({ ...formData, billType: e.target.value })}
                >
                  <option value="Membership Fee">Membership Fee</option>
                  <option value="Personal Training">Personal Training</option>
                  <option value="Supplement">Supplement</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Amount (₹)</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  required
                  min="0"
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Month</label>
                <input
                  type="text"
                  className="form-input"
                  value={formData.month}
                  onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                  placeholder="e.g., January"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Year</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                  Create Bill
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

export default AdminBills;
