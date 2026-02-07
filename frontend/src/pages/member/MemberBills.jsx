import { useEffect, useState } from 'react';
import api from '../../utils/api';

const MemberBills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyBills();
  }, []);

  const fetchMyBills = async () => {
    try {
      setLoading(true);
      const response = await api.get('/bills/my-bills');
      setBills(response.data.data);
    } catch (error) {
      console.error('Error fetching bills:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalAmount = (status) => {
    return bills
      .filter((bill) => bill.status === status)
      .reduce((sum, bill) => sum + bill.amount, 0);
  };

  if (loading) {
    return <div className="container"><div className="spinner"></div></div>;
  }

  return (
    <div className="container">
      <div className="page-header">
        <h1 className="page-title">My Bills</h1>
        <p className="page-subtitle">View and track your payment history</p>
      </div>

      <div className="dashboard-grid">
        <div className="stat-card">
          <h3>Total Bills</h3>
          <div className="stat-value">{bills.length}</div>
        </div>
        <div className="stat-card">
          <h3>Paid</h3>
          <div className="stat-value" style={{ color: 'var(--secondary-color)' }}>
            ₹{getTotalAmount('Paid')}
          </div>
        </div>
        <div className="stat-card">
          <h3>Pending</h3>
          <div className="stat-value" style={{ color: 'var(--warning-color)' }}>
            ₹{getTotalAmount('Pending')}
          </div>
        </div>
        <div className="stat-card">
          <h3>Overdue</h3>
          <div className="stat-value" style={{ color: 'var(--danger-color)' }}>
            ₹{getTotalAmount('Overdue')}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">Bill History</div>
        {bills.length === 0 ? (
          <p style={{ textAlign: 'center', color: 'var(--text-light)', padding: '2rem' }}>
            No bills found
          </p>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Bill Number</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Payment Method</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {bills.map((bill) => (
                  <tr key={bill._id}>
                    <td>{bill.billNumber}</td>
                    <td>{bill.billType}</td>
                    <td>₹{bill.amount}</td>
                    <td>{new Date(bill.dueDate).toLocaleDateString()}</td>
                    <td>
                      <span
                        className={`badge badge-${
                          bill.status === 'Paid'
                            ? 'success'
                            : bill.status === 'Overdue'
                            ? 'danger'
                            : 'warning'
                        }`}
                      >
                        {bill.status}
                      </span>
                    </td>
                    <td>{bill.paymentMethod}</td>
                    <td>{bill.description || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {bills.filter((b) => b.status === 'Overdue').length > 0 && (
        <div className="alert alert-error" style={{ marginTop: '1rem' }}>
          <strong>⚠️ Attention:</strong> You have overdue bills. Please contact the admin to settle them.
        </div>
      )}
    </div>
  );
};

export default MemberBills;
