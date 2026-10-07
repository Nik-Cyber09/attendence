import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [formData, setFormData] = useState({ name: '', code: '', description: '' });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const [deptRes, studentsRes] = await Promise.all([
        api.get('/departments'),
        api.get('/users?role=student')
      ]);
      
      const students = studentsRes.data;
      const deptsWithCounts = deptRes.data.map(d => {
        const count = students.filter(s => (s.department && (s.department === d._id || s.department._id === d._id))).length;
        return { ...d, studentCount: count };
      });
      setDepartments(deptsWithCounts);
    } catch (error) {
      toast.error('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this department?')) {
      try {
        await api.delete(`/departments/${id}`);
        toast.success('Department deleted successfully');
        fetchDepartments();
      } catch (error) {
        toast.error('Failed to delete department');
      }
    }
  };

  const openModal = (dept = null) => {
    if (dept) {
      setEditingDept(dept);
      setFormData({ name: dept.name, code: dept.code, description: dept.description });
    } else {
      setEditingDept(null);
      setFormData({ name: '', code: '', description: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await api.put(`/departments/${editingDept._id}`, formData);
        toast.success('Department updated');
      } else {
        await api.post('/departments', formData);
        toast.success('Department created');
      }
      setShowModal(false);
      fetchDepartments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Operation failed');
    }
  };

  return (
    <div className="page-container" style={{ padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h2>Departments</h2>
        <button className="btn btn-primary" onClick={() => openModal()} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <FiPlus /> Add Department
        </button>
      </div>

      {loading ? (
        <p>Loading departments...</p>
      ) : (
        <div className="card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {departments.map(dept => (
            <div key={dept._id} className="card" style={{ padding: '1.5rem', background: '#fff', borderRadius: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                <div>
                  <h3 style={{ margin: '0 0 5px 0' }}>{dept.name}</h3>
                  <span className="badge" style={{ background: '#e0e0e0', padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold' }}>{dept.code}</span>
                </div>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <button className="btn" style={{ background: 'transparent', border: 'none', color: '#2196F3', cursor: 'pointer', padding: '5px' }} onClick={() => openModal(dept)}>
                    <FiEdit2 />
                  </button>
                  <button className="btn" style={{ background: 'transparent', border: 'none', color: '#f44336', cursor: 'pointer', padding: '5px' }} onClick={() => handleDelete(dept._id)}>
                    <FiTrash2 />
                  </button>
                </div>
              </div>
              <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1rem', minHeight: '40px' }}>
                {dept.description || 'No description available.'}
              </p>
              <div style={{ borderTop: '1px solid #eee', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: '#555' }}>Total Students:</span>
                <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: '#4CAF50' }}>{dept.studentCount}</span>
              </div>
            </div>
          ))}
          {departments.length === 0 && <p>No departments found.</p>}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="modal-content card" style={{ background: '#fff', padding: '2rem', borderRadius: '10px', width: '90%', maxWidth: '500px' }}>
            <h3>{editingDept ? 'Edit Department' : 'Add Department'}</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Name</label>
                <input type="text" className="form-control" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Code</label>
                <input type="text" className="form-control" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value})} required />
              </div>
              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label>Description</label>
                <textarea className="form-control" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows="3"></textarea>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="button" className="btn" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingDept ? 'Save Changes' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Departments;
