import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';

const MarkAttendance = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (selectedDept) {
      fetchStudents();
    }
  }, [selectedDept, date]);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (error) {
      toast.error('Failed to load departments');
    }
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users?role=student&department=${selectedDept}`);
      // Initialize attendance state for each student
      const studentData = res.data.map(s => ({
        ...s,
        status: 'present'
      }));
      setStudents(studentData);
    } catch (error) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setStudents(students.map(s => s._id === studentId ? { ...s, status } : s));
  };

  const markAll = (status) => {
    setStudents(students.map(s => ({ ...s, status })));
  };

  const handleSubmit = async () => {
    if (!selectedDept || !date) {
      toast.error('Please select department and date');
      return;
    }
    setSubmitting(true);
    try {
      const records = students.map(s => ({ student: s._id, status: s.status }));
      await api.post('/attendance', { date, department: selectedDept, records });
      toast.success('Attendance marked successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to mark attendance');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container" style={{ padding: '2rem' }}>
      <h2>Mark Attendance</h2>
      <div className="filter-bar card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', background: '#fff' }}>
        <div className="form-group" style={{ flex: '1', minWidth: '200px' }}>
          <label>Department</label>
          <select className="form-control" value={selectedDept} onChange={(e) => setSelectedDept(e.target.value)}>
            <option value="">Select Department</option>
            {departments.map(d => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ flex: '1', minWidth: '200px' }}>
          <label>Date</label>
          <input type="date" className="form-control" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <p>Loading students...</p>
      ) : students.length > 0 ? (
        <div className="card" style={{ background: '#fff', padding: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <button className="btn" style={{ background: '#4CAF50', color: '#fff' }} onClick={() => markAll('present')}>Mark All Present</button>
            <button className="btn" style={{ background: '#f44336', color: '#fff' }} onClick={() => markAll('absent')}>Mark All Absent</button>
          </div>
          
          <div className="table-responsive" style={{ overflowX: 'auto' }}>
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f1f1f1', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>#</th>
                  <th style={{ padding: '10px' }}>Name</th>
                  <th style={{ padding: '10px' }}>Enrollment No</th>
                  <th style={{ padding: '10px' }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr key={student._id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '10px' }}>{index + 1}</td>
                    <td style={{ padding: '10px' }}>{student.name}</td>
                    <td style={{ padding: '10px' }}>{student.enrollmentNo}</td>
                    <td style={{ padding: '10px' }}>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <input type="radio" name={`status-${student._id}`} checked={student.status === 'present'} onChange={() => handleStatusChange(student._id, 'present')} />
                          <span className="badge" style={{ background: student.status === 'present' ? '#4CAF50' : '#ddd', color: student.status === 'present' ? '#fff' : '#333', padding: '4px 8px', borderRadius: '12px' }}>Present</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <input type="radio" name={`status-${student._id}`} checked={student.status === 'absent'} onChange={() => handleStatusChange(student._id, 'absent')} />
                          <span className="badge" style={{ background: student.status === 'absent' ? '#f44336' : '#ddd', color: student.status === 'absent' ? '#fff' : '#333', padding: '4px 8px', borderRadius: '12px' }}>Absent</span>
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <input type="radio" name={`status-${student._id}`} checked={student.status === 'late'} onChange={() => handleStatusChange(student._id, 'late')} />
                          <span className="badge" style={{ background: student.status === 'late' ? '#FFC107' : '#ddd', color: '#333', padding: '4px 8px', borderRadius: '12px' }}>Late</span>
                        </label>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ marginTop: '1.5rem', textAlign: 'right' }}>
            <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Attendance'}
            </button>
          </div>
        </div>
      ) : (
        selectedDept && <p>No students found for this department.</p>
      )}
    </div>
  );
};

export default MarkAttendance;
