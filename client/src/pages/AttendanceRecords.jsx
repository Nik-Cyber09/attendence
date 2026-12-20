import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import {
  FiFilter,
  FiDownload,
  FiRotateCcw,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiCalendar,
  FiLayers,
} from 'react-icons/fi';

const AttendanceRecords = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    department: '',
    status: '',
    search: '',
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Edit record state
  const [editingRecord, setEditingRecord] = useState(null);
  const [updating, setUpdating] = useState(false);

  const itemsPerPage = 15;

  useEffect(() => {
    if (user?.role === 'admin' || user?.role === 'teacher') {
      fetchDepartments();
    }
  }, [user]);

  useEffect(() => {
    fetchRecords();
  }, [filters, page]);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchRecords = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.department) params.append('department', filters.department);
      if (filters.status) params.append('status', filters.status);
      if (filters.search) params.append('search', filters.search);
      params.append('page', page);
      params.append('limit', itemsPerPage);

      const res = await api.get(`/attendance?${params.toString()}`);
      if (res.data && res.data.records) {
        setRecords(res.data.records);
        setTotalPages(res.data.pages || 1);
        setTotalCount(res.data.total || 0);
      } else if (Array.isArray(res.data)) {
        setRecords(res.data);
        setTotalPages(1);
        setTotalCount(res.data.length);
      } else {
        setRecords([]);
        setTotalPages(1);
        setTotalCount(0);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load attendance records');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
    setPage(1);
  };

  const resetFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      department: '',
      status: '',
      search: '',
    });
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await api.delete(`/attendance/${id}`);
        toast.success('Attendance record deleted');
        fetchRecords();
      } catch (error) {
        toast.error('Failed to delete attendance record');
      }
    }
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await api.put(`/attendance/${editingRecord._id}`, {
        status: editingRecord.status,
        remarks: editingRecord.remarks,
      });
      toast.success('Attendance record updated successfully');
      setEditingRecord(null);
      fetchRecords();
    } catch (error) {
      toast.error('Failed to update attendance record');
    } finally {
      setUpdating(false);
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    if (records.length === 0) {
      toast.info('No records to export');
      return;
    }

    const headers = ['Date', 'Student Name', 'Enrollment No', 'Department', 'Status', 'Remarks', 'Marked By'];
    const rows = records.map((r) => [
      `"${new Date(r.date).toLocaleDateString()}"`,
      `"${r.student?.name || 'N/A'}"`,
      `"${r.student?.enrollmentNo || 'N/A'}"`,
      `"${r.department?.name || 'N/A'}"`,
      `"${r.status || 'N/A'}"`,
      `"${r.remarks || ''}"`,
      `"${r.markedBy?.name || 'N/A'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendance_records_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Attendance records exported as CSV');
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'present':
        return <span className="badge badge-present">Present</span>;
      case 'absent':
        return <span className="badge badge-absent">Absent</span>;
      case 'late':
        return <span className="badge badge-late">Late</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  const canEditOrDelete = user?.role === 'admin' || user?.role === 'teacher';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800, color: '#111827' }}>
            Attendance Records
          </h1>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
            {user?.role === 'student'
              ? 'View your detailed historical attendance timeline and remarks'
              : 'Audit, search, filter and export historical student attendance records'}
          </p>
        </div>

        <button
          onClick={exportToCSV}
          className="btn"
          style={{
            background: '#ffffff',
            color: '#374151',
            border: '1.5px solid #d1d5db',
            borderRadius: '8px',
            padding: '8px 16px',
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            cursor: 'pointer',
          }}
        >
          <FiDownload size={16} /> Export CSV
        </button>
      </div>

      {/* Filter Bar */}
      <div
        className="card"
        style={{
          padding: '1.25rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '1rem',
          alignItems: 'flex-end',
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
            From Date
          </label>
          <input
            type="date"
            name="startDate"
            className="form-control"
            value={filters.startDate}
            onChange={handleFilterChange}
            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.85rem' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
            To Date
          </label>
          <input
            type="date"
            name="endDate"
            className="form-control"
            value={filters.endDate}
            onChange={handleFilterChange}
            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.85rem' }}
          />
        </div>

        {canEditOrDelete && (
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
              Department
            </label>
            <select
              name="department"
              className="form-control"
              value={filters.department}
              onChange={handleFilterChange}
              style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.85rem' }}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
            Status
          </label>
          <select
            name="status"
            className="form-control"
            value={filters.status}
            onChange={handleFilterChange}
            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.85rem' }}
          >
            <option value="">All Statuses</option>
            <option value="present">Present</option>
            <option value="late">Late</option>
            <option value="absent">Absent</option>
          </select>
        </div>

        {canEditOrDelete && (
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
              Search Student
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                name="search"
                className="form-control"
                placeholder="Name or Roll No"
                value={filters.search}
                onChange={handleFilterChange}
                style={{ width: '100%', padding: '8px 10px 8px 30px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.85rem', boxSizing: 'border-box' }}
              />
              <FiSearch style={{ position: 'absolute', left: '10px', top: '10px', color: '#9ca3af' }} />
            </div>
          </div>
        )}

        <div>
          <button
            onClick={resetFilters}
            type="button"
            className="btn"
            style={{
              width: '100%',
              padding: '8px 12px',
              borderRadius: '6px',
              background: '#f3f4f6',
              border: '1px solid #d1d5db',
              color: '#4b5563',
              fontSize: '0.85rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
            }}
          >
            <FiRotateCcw size={14} /> Reset
          </button>
        </div>
      </div>

      {/* Records Table */}
      <div className="card" style={{ padding: '1.25rem', overflowX: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#111827' }}>
            Found {totalCount} Records
          </h3>
          <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
            Page {page} of {totalPages}
          </span>
        </div>

        {loading ? (
          <div className="loading-container" style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
            <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading attendance records...</p>
          </div>
        ) : records.length > 0 ? (
          <>
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '750px' }}>
              <thead>
                <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb', textAlign: 'left' }}>
                  <th style={{ padding: '12px 14px' }}>Date</th>
                  <th style={{ padding: '12px 14px' }}>Student</th>
                  <th style={{ padding: '12px 14px' }}>Enrollment No</th>
                  <th style={{ padding: '12px 14px' }}>Department</th>
                  <th style={{ padding: '12px 14px' }}>Status</th>
                  <th style={{ padding: '12px 14px' }}>Remarks</th>
                  <th style={{ padding: '12px 14px' }}>Marked By</th>
                  {canEditOrDelete && <th style={{ padding: '12px 14px', textAlign: 'right' }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {records.map((r, idx) => (
                  <tr
                    key={r._id}
                    style={{
                      borderBottom: '1px solid #f3f4f6',
                      background: idx % 2 === 0 ? '#ffffff' : '#fafafa',
                    }}
                  >
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: '#111827', whiteSpace: 'nowrap' }}>
                      {new Date(r.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: '#111827' }}>
                      {r.student?.name || 'N/A'}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#4b5563', fontFamily: 'monospace' }}>
                      {r.student?.enrollmentNo || 'N/A'}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#4b5563' }}>
                      {r.department?.name || 'N/A'}
                    </td>
                    <td style={{ padding: '12px 14px' }}>{getStatusBadge(r.status)}</td>
                    <td style={{ padding: '12px 14px', color: '#6b7280', fontSize: '0.85rem' }}>
                      {r.remarks || '—'}
                    </td>
                    <td style={{ padding: '12px 14px', color: '#6b7280', fontSize: '0.85rem' }}>
                      {r.markedBy?.name || 'Staff'}
                    </td>
                    {canEditOrDelete && (
                      <td style={{ padding: '12px 14px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => setEditingRecord(r)}
                            title="Edit Record"
                            style={{
                              background: '#eff6ff',
                              color: '#2563eb',
                              border: '1px solid #bfdbfe',
                              borderRadius: '4px',
                              padding: '5px 8px',
                              cursor: 'pointer',
                            }}
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(r._id)}
                            title="Delete Record"
                            style={{
                              background: '#fef2f2',
                              color: '#dc2626',
                              border: '1px solid #fecaca',
                              borderRadius: '4px',
                              padding: '5px 8px',
                              cursor: 'pointer',
                            }}
                          >
                            <FiTrash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '1.25rem',
                flexWrap: 'wrap',
                gap: '1rem',
              }}
            >
              <span style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                Showing {(page - 1) * itemsPerPage + 1} to{' '}
                {Math.min(page * itemsPerPage, totalCount)} of {totalCount} records
              </span>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="btn btn-sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #d1d5db',
                    color: page <= 1 ? '#9ca3af' : '#374151',
                    borderRadius: '6px',
                    padding: '6px 14px',
                    cursor: page <= 1 ? 'not-allowed' : 'pointer',
                  }}
                >
                  Previous
                </button>
                <button
                  className="btn btn-sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  style={{
                    background: '#ffffff',
                    border: '1px solid #d1d5db',
                    color: page >= totalPages ? '#9ca3af' : '#374151',
                    borderRadius: '6px',
                    padding: '6px 14px',
                    cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#6b7280' }}>
            <p style={{ margin: 0, fontWeight: 600 }}>No attendance records match the selected criteria.</p>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem' }}>Try clearing or adjusting your filters.</p>
          </div>
        )}
      </div>

      {/* Quick Edit Modal */}
      {editingRecord && (
        <div
          className="modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(17, 24, 39, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            padding: '1rem',
          }}
        >
          <div
            className="card"
            style={{
              background: '#ffffff',
              borderRadius: '12px',
              padding: '1.75rem',
              width: '100%',
              maxWidth: '460px',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.2)',
            }}
          >
            <h3 style={{ margin: '0 0 1rem', fontSize: '1.25rem', fontWeight: 800, color: '#111827' }}>
              Edit Attendance Record
            </h3>

            <div style={{ marginBottom: '1rem', padding: '10px 12px', background: '#f9fafb', borderRadius: '6px', fontSize: '0.875rem' }}>
              <div><strong>Student:</strong> {editingRecord.student?.name}</div>
              <div><strong>Date:</strong> {new Date(editingRecord.date).toLocaleDateString()}</div>
              <div><strong>Department:</strong> {editingRecord.department?.name}</div>
            </div>

            <form onSubmit={handleUpdateSubmit}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                  Status
                </label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  {['present', 'late', 'absent'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setEditingRecord({ ...editingRecord, status: st })}
                      style={{
                        flex: 1,
                        padding: '8px',
                        borderRadius: '6px',
                        border: `2px solid ${editingRecord.status === st ? '#4f46e5' : '#e5e7eb'}`,
                        background: editingRecord.status === st ? '#eef2ff' : '#ffffff',
                        color: editingRecord.status === st ? '#4f46e5' : '#4b5563',
                        fontWeight: 700,
                        textTransform: 'capitalize',
                        cursor: 'pointer',
                        fontSize: '0.85rem',
                      }}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
                  Remarks
                </label>
                <input
                  type="text"
                  className="form-control"
                  value={editingRecord.remarks || ''}
                  onChange={(e) => setEditingRecord({ ...editingRecord, remarks: e.target.value })}
                  placeholder="e.g. excused with medical certificate"
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '0.9rem', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setEditingRecord(null)}
                  style={{ background: '#f3f4f6', color: '#4b5563', border: 'none', padding: '8px 16px', borderRadius: '6px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="btn btn-primary"
                  style={{ background: '#4f46e5', color: '#fff', border: 'none', padding: '8px 18px', borderRadius: '6px', fontWeight: 700 }}
                >
                  {updating ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceRecords;
