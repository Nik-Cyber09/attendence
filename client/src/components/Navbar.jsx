import React from 'react';
import { FiMenu, FiLogOut, FiUser } from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: '#fff', borderBottom: '1px solid #ccc' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button onClick={onToggleSidebar} style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '1rem' }}>
          <FiMenu size={24} />
        </button>
        <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Attendance ERP</h1>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center' }}>
        {user && (
          <>
            <FiUser style={{ marginRight: '0.5rem' }} />
            <span style={{ marginRight: '0.5rem' }}>{user.name}</span>
            <span style={{ padding: '0.2rem 0.5rem', background: '#eee', borderRadius: '4px', fontSize: '0.8rem', marginRight: '1rem' }}>{user.role}</span>
          </>
        )}
        <button onClick={logout} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'red' }}>
          <FiLogOut size={20} style={{ marginRight: '0.25rem' }} />
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
