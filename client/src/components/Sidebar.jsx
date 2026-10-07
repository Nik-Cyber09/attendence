import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { FiHome, FiCheckSquare, FiList, FiBarChart2, FiUsers, FiLayers } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  const links = [
    { path: '/dashboard', label: 'Dashboard', icon: FiHome, roles: ['admin', 'teacher', 'student'] },
    { path: '/mark-attendance', label: 'Mark Attendance', icon: FiCheckSquare, roles: ['admin', 'teacher'] },
    { path: '/attendance', label: 'Attendance Records', icon: FiList, roles: ['admin', 'teacher', 'student'] },
    { path: '/reports', label: 'Reports', icon: FiBarChart2, roles: ['admin', 'teacher'] },
    { path: '/users', label: 'Users', icon: FiUsers, roles: ['admin'] },
    { path: '/departments', label: 'Departments', icon: FiLayers, roles: ['admin'] },
  ];

  const allowedLinks = user ? links.filter(link => link.roles.includes(user.role)) : [];

  const sidebarStyle = {
    width: '250px',
    background: '#f4f4f4',
    height: '100vh',
    position: 'fixed',
    left: isOpen ? 0 : '-250px',
    top: 0,
    transition: 'left 0.3s ease',
    zIndex: 1000,
    borderRight: '1px solid #ccc',
  };

  const overlayStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0,0,0,0.5)',
    zIndex: 999,
    display: isOpen && window.innerWidth <= 768 ? 'block' : 'none',
  };

  return (
    <>
      <div style={overlayStyle} onClick={onClose}></div>
      <div style={sidebarStyle}>
        <div style={{ padding: '1rem', borderBottom: '1px solid #ccc', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>Menu</h2>
          {window.innerWidth <= 768 && <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}>X</button>}
        </div>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {allowedLinks.map((link) => (
            <li key={link.path}>
              <NavLink 
                to={link.path} 
                onClick={() => {
                  if (window.innerWidth <= 768) {
                    onClose();
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '1rem',
                  textDecoration: 'none',
                  color: location.pathname === link.path ? '#007bff' : '#333',
                  background: location.pathname === link.path ? '#e9ecef' : 'transparent'
                }}
              >
                <link.icon style={{ marginRight: '0.75rem' }} />
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
};

export default Sidebar;
