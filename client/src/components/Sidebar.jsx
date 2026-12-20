import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  FiHome,
  FiCheckSquare,
  FiList,
  FiBarChart2,
  FiUsers,
  FiLayers,
  FiX,
  FiUserCheck,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  const links = [
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: FiHome,
      roles: ['admin', 'teacher', 'student'],
      desc: 'Overview & metrics',
    },
    {
      path: '/mark-attendance',
      label: 'Mark Attendance',
      icon: FiCheckSquare,
      roles: ['admin', 'teacher'],
      desc: 'Daily attendance entry',
    },
    {
      path: '/attendance',
      label: 'Attendance Records',
      icon: FiList,
      roles: ['admin', 'teacher', 'student'],
      desc: 'History & logs',
    },
    {
      path: '/reports',
      label: 'Reports & Analytics',
      icon: FiBarChart2,
      roles: ['admin', 'teacher'],
      desc: 'Summaries & trends',
    },
    {
      path: '/users',
      label: 'User Management',
      icon: FiUsers,
      roles: ['admin'],
      desc: 'Students, teachers, admins',
    },
    {
      path: '/departments',
      label: 'Departments',
      icon: FiLayers,
      roles: ['admin'],
      desc: 'Branches & codes',
    },
  ];

  const allowedLinks = user ? links.filter((link) => link.roles.includes(user.role)) : [];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.5)',
            backdropFilter: 'blur(2px)',
            zIndex: 998,
            transition: 'opacity 0.2s',
          }}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        style={{
          width: '260px',
          background: '#ffffff',
          height: '100vh',
          position: 'fixed',
          left: isOpen ? 0 : '-260px',
          top: 0,
          transition: 'left 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          zIndex: 999,
          borderRight: '1px solid #e5e7eb',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: isOpen ? '4px 0 12px rgba(0,0,0,0.05)' : 'none',
        }}
      >
        {/* Sidebar Header */}
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#fafafa',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.2rem',
              }}
            >
              <FiUserCheck />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: '#111827', lineHeight: 1.2 }}>
                ERP Portal
              </h2>
              <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Attendance System</span>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close menu"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#6b7280',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Sidebar Nav Links */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
          <div style={{ padding: '0 0.75rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Navigation
          </div>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
            {allowedLinks.map((link) => {
              const isActive = location.pathname === link.path;
              const Icon = link.icon;
              return (
                <li key={link.path}>
                  <NavLink
                    to={link.path}
                    onClick={() => {
                      if (window.innerWidth <= 1024) {
                        onClose();
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      textDecoration: 'none',
                      color: isActive ? '#4f46e5' : '#4b5563',
                      background: isActive ? '#eef2ff' : 'transparent',
                      fontWeight: isActive ? 600 : 500,
                      fontSize: '0.9rem',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <Icon size={18} style={{ color: isActive ? '#4f46e5' : '#9ca3af', flexShrink: 0 }} />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span>{link.label}</span>
                    </div>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        {user && (
          <div
            style={{
              padding: '1rem 1.25rem',
              borderTop: '1px solid #e5e7eb',
              background: '#f9fafb',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: '#4f46e5',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.8rem',
              }}
            >
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden' }}>
              <p style={{ margin: 0, fontSize: '0.8125rem', fontWeight: 600, color: '#111827', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user.name}
              </p>
              <p style={{ margin: 0, fontSize: '0.72rem', color: '#6b7280', textTransform: 'capitalize' }}>
                Role: {user.role}
              </p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;
