import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';

const AttendanceRecords = () => {
  const [records, setRecords] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({ startDate: '', endDate: '', department: '', search: '' });
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    fetchDepartments();
    fetchRecords();
  }, [filters, page]); // Re-fetch on filter or page change

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        ...filters,
        page,
        limit: itemsPerPage
      }).toString();
      const res = await api.get(`/attendance?${queryParams}`);
      // Handle array or object pagination response
      setRecords(Array.isArray(res.data) ? res.data : (res.data.records || []));
    } catch (error) {
      toast.error('Failed to load records');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1); // Reset page on filter
  };

  const getStatusBadge = (status) => {
    const styles = {
      present: { background: '#4CAF50', color: '#fff' },
      absent: { background: '#f44336', color: '#fff' },
      late: { background: '#FFC107', color: '#333' }
    };
    return (
      <span className="badge" style={{ ...styles[status], padding: '4px 8px', borderRadius: '12px', textTransform: 'capitalize' }}>
        {status}
      </span>
    );
  };

  return (
    <div className="page-container" style={{ padding: '2rem' }}>
      <h2>Attendance Records</h2>
      
      <div className="filter-bar card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', background: '#fff' }}>
        <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
          <label>Start Date</label>
          <input type="date" name="startDate" className="form-control" value={filters.startDate} onChange={handleFilterChange} />
        </div>
        <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
          <label>End Date</label>
          <input type="date" name="endDate" className="form-control" value={filters.endDate} onChange={handleFilterChange} />
        </div>
        <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
          <label>Department</label>
          <select name="department" className="form-control" value={filters.department} onChange={handleFilterChange}>
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ flex: '2', minWidth: '200px' }}>
          <label>Search Student</label>
          <input type="text" name="search" className="form-control" placeholder="Name or Enrollment No" value={filters.search} onChange={handleFilterChange} />
        </div>
      </div>

      <div className="card" style={{ background: '#fff', padding: '1.5rem', overflowX: 'auto' }}>
        {loading ? (
          <p>Loading records...</p>
        ) : records.length > 0 ? (
          <>
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '600px' }}>
              <thead>
                <tr style={{ background: '#f1f1f1', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>Date</th>
                  <th style={{ padding: '10px' }}>Student Name</th>
                  <th style={{ padding: '10px' }}>Enrollment No</th>
                  <th style={{ padding: '10px' }}>Department</th>
                  <th style={{ padding: '10px' }}>Status</th>
                  <th style={{ padding: '10px' }}>Marked By</th>
                </tr>
              </thead>
              <tbody>
                {records.map(record => (
                  <tr key={record._id} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '10px' }}>{new Date(record.date).toLocaleDateString()}</td>
                    <td style={{ padding: '10px' }}>{record.student?.name || 'N/A'}</td>
                    <td style={{ padding: '10px' }}>{record.student?.enrollmentNo || 'N/A'}</td>
                    <td style={{ padding: '10px' }}>{record.department?.name || 'N/A'}</td>
                    <td style={{ padding: '10px' }}>{getStatusBadge(record.status)}</td>
                    <td style={{ padding: '10px' }}>{record.markedBy?.name || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
              <button className="btn" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
              <span>Page {page}</span>
              <button className="btn" onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </>
        ) : (
          <p>No records found.</p>
        )}
      </div>
    </div>
  );
};

export default AttendanceRecords;
