import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [editingUser, setEditingUser] = useState(null);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchUsers();
    fetchDepartments();
  }, [activeTab]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const url = activeTab === 'all' ? '/users' : `/users?role=${activeTab.slice(0, -1)}`;
      const res = await api.get(url);
      setUsers(res.data);
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await api.delete(`/users/${id}`);
        toast.success('User deleted successfully');
        fetchUsers();
      } catch (error) {
        toast.error('Failed to delete user');
      }
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/users/${editingUser._id}`, editingUser);
      toast.success('User updated successfully');
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      toast.error('Failed to update user');
    }
  };

  const filteredUsers = users.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || (u.email && u.email.toLowerCase().includes(search.toLowerCase())));

  return (
    <div className="page-container" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Manage Users</h2>
        <Link to="/register" className="btn btn-primary" style={{ padding: '8px 16px', textDecoration: 'none' }}>Add User</Link>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '0.5rem', background: '#f1f1f1', padding: '0.5rem', borderRadius: '8px' }}>
          {['all', 'students', 'teachers', 'admins'].map(tab => (
            <button
              key={tab}
              className={`btn ${activeTab === tab ? 'btn-primary' : ''}`}
              style={{ border: 'none', background: activeTab === tab ? '#4CAF50' : 'transparent', color: activeTab === tab ? '#fff' : '#333' }}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
        <input 
          type="text" 
          className="form-control" 
          placeholder="Search users..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)}
          style={{ flex: '1', minWidth: '200px' }}
        />
      </div>

      {loading ? (
        <p>Loading users...</p>
      ) : (
        <div className="card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {filteredUsers.map(user => (
            <div key={user._id} className="card" style={{ padding: '1.5rem', background: '#fff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#667eea', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 'bold' }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 style={{ margin: '0' }}>{user.name}</h3>
                  <p style={{ margin: '0', color: '#666', fontSize: '0.9rem' }}>{user.email}</p>
                </div>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <span className="badge" style={{ background: '#e0e0e0', padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem', marginRight: '5px' }}>{user.role}</span>
                {user.department && <span className="badge" style={{ background: '#e3f2fd', color: '#1976d2', padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem' }}>{user.department.name || 'Dept'}</span>}
              </div>
              {user.enrollmentNo && <p style={{ fontSize: '0.9rem', margin: '5px 0' }}><strong>Enrollment:</strong> {user.enrollmentNo}</p>}
              
              <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '5px' }}>
                <button className="btn" style={{ background: 'transparent', border: 'none', color: '#2196F3', cursor: 'pointer' }} onClick={() => setEditingUser(user)}>
                  <FiEdit2 />
                </button>
                <button className="btn" style={{ background: 'transparent', border: 'none', color: '#f44336', cursor: 'pointer' }} onClick={() => handleDelete(user._id)}>
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="modal-content card" style={{ background: '#fff', padding: '2rem', borderRadius: '10px', width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <h3>Edit User</h3>
            <form onSubmit={handleUpdate}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Name</label>
                <input type="text" className="form-control" value={editingUser.name} onChange={(e) => setEditingUser({...editingUser, name: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Email</label>
                <input type="email" className="form-control" value={editingUser.email} onChange={(e) => setEditingUser({...editingUser, email: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Role</label>
                <select className="form-control" value={editingUser.role} onChange={(e) => setEditingUser({...editingUser, role: e.target.value})}>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Department</label>
                <select className="form-control" value={typeof editingUser.department === 'object' ? editingUser.department?._id : editingUser.department} onChange={(e) => setEditingUser({...editingUser, department: e.target.value})}>
                  <option value="">Select Department</option>
                  {departments.map(d => (
                    <option key={d._id} value={d._id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Phone</label>
                <input type="text" className="form-control" value={editingUser.phone || ''} onChange={(e) => setEditingUser({...editingUser, phone: e.target.value})} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn" onClick={() => setEditingUser(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
