import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

// Admin Pages
import AdminMembers from './pages/admin/AdminMembers';
import AdminBills from './pages/admin/AdminBills';
import AdminNotifications from './pages/admin/AdminNotifications';
import AdminTraining from './pages/admin/AdminTraining';
import AdminWorkouts from './pages/admin/AdminWorkouts';

// Member Pages
import MemberBills from './pages/member/MemberBills';
import MemberTraining from './pages/member/MemberTraining';
import MemberWorkouts from './pages/member/MemberWorkouts';
import MemberProfile from './pages/member/MemberProfile';
import MemberNotifications from './pages/member/MemberNotifications';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <div style={{ flex: 1, paddingBottom: '2rem' }}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin/members"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminMembers />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/bills"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminBills />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/notifications"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminNotifications />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/training"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminTraining />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/workouts"
                element={
                  <ProtectedRoute requireAdmin>
                    <AdminWorkouts />
                  </ProtectedRoute>
                }
              />

              {/* Member Routes */}
              <Route
                path="/member/bills"
                element={
                  <ProtectedRoute>
                    <MemberBills />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/member/training"
                element={
                  <ProtectedRoute>
                    <MemberTraining />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/member/workouts"
                element={
                  <ProtectedRoute>
                    <MemberWorkouts />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/member/profile"
                element={
                  <ProtectedRoute>
                    <MemberProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/member/notifications"
                element={
                  <ProtectedRoute>
                    <MemberNotifications />
                  </ProtectedRoute>
                }
              />

              {/* Catch all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
          
          <footer style={{ 
            backgroundColor: 'var(--dark-bg)', 
            color: 'white', 
            padding: '1.5rem 0', 
            textAlign: 'center',
            marginTop: 'auto'
          }}>
            <div className="container">
              <p style={{ margin: 0 }}>© 2026 Gym Management System. All rights reserved.</p>
            </div>
          </footer>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
