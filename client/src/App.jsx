import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import AttendanceRecords from './pages/AttendanceRecords';
import Dashboard from './pages/Dashboard';
import Departments from './pages/Departments';
import Login from './pages/Login';
import MarkAttendance from './pages/MarkAttendance';
import Register from './pages/Register';
import Reports from './pages/Reports';
import Users from './pages/Users';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 1024);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 1024) {
        setSidebarOpen(true);
      } else {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  const closeSidebar = () => {
    if (window.innerWidth <= 1024) {
      setSidebarOpen(false);
    }
  };

  const isDesktop = window.innerWidth > 1024;

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', display: 'flex' }}>
      <Sidebar isOpen={sidebarOpen} onClose={closeSidebar} />

      <div
        style={{
          flex: 1,
          marginLeft: sidebarOpen && isDesktop ? '260px' : '0',
          transition: 'margin-left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <Navbar onToggleSidebar={toggleSidebar} />

        <main style={{ flex: 1, padding: '1.5rem', maxWidth: '1400px', width: '100%', margin: '0 auto', boxSizing: 'border-box' }}>
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/attendance" element={<AttendanceRecords />} />

            {/* Teacher & Admin only */}
            <Route element={<ProtectedRoute roles={['admin', 'teacher']} />}>
              <Route path="/mark-attendance" element={<MarkAttendance />} />
              <Route path="/reports" element={<Reports />} />
            </Route>

            {/* Admin only */}
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/users" element={<Users />} />
              <Route path="/departments" element={<Departments />} />
              <Route path="/register" element={<Register />} />
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/*" element={<Layout />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
};

export default App;
