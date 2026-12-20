import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  FiDownload,
  FiFilter,
  FiAlertTriangle,
  FiCheckCircle,
  FiSearch,
  FiLayers,
} from 'react-icons/fi';

const Reports = () => {
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({
    department: '',
    startDate: '',
    endDate: '',
  });
  const [reportData, setReportData] = useState({
    summary: {},
    departmentChart: [],
    studentList: [],
  });
  const [loading, setLoading] = useState(false);
  const [searchStudent, setSearchStudent] = useState('');
  const [onlyDefaulters, setOnlyDefaulters] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchReport();
  }, [filters]);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.department) params.append('department', filters.department);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const res = await api.get(`/attendance/report?${params.toString()}`);
      setReportData(res.data || { summary: {}, departmentChart: [], studentList: [] });
    } catch (error) {
      console.error(error);
      toast.error('Failed to load attendance report');
    } finally {
      setLoading(false);
    }
  };

  const setPreset = (preset) => {
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    if (preset === 'all') {
      setFilters({ ...filters, startDate: '', endDate: '' });
    } else if (preset === 'today') {
      setFilters({ ...filters, startDate: todayStr, endDate: todayStr });
    } else if (preset === '7days') {
      const d = new Date();
      d.setDate(d.getDate() - 6);
      setFilters({ ...filters, startDate: d.toISOString().split('T')[0], endDate: todayStr });
    } else if (preset === '30days') {
      const d = new Date();
      d.setDate(d.getDate() - 29);
      setFilters({ ...filters, startDate: d.toISOString().split('T')[0], endDate: todayStr });
    } else if (preset === 'month') {
      const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
      setFilters({ ...filters, startDate: firstDay.toISOString().split('T')[0], endDate: todayStr });
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  // CSV export
  const exportReportCSV = () => {
    const list = reportData.studentList || [];
    if (list.length === 0) {
      toast.info('No student report records to export');
      return;
    }

    const headers = ['Student Name', 'Enrollment No', 'Total Classes', 'Present', 'Late', 'Absent', 'Percentage', 'Status'];
    const rows = list.map((s) => [
      `"${s.name}"`,
      `"${s.enrollmentNo || 'N/A'}"`,
      s.total,
      s.present,
      s.late,
      s.absent,
      `"${s.percentage}%"`,
      `"${s.percentage >= 75 ? 'Eligible' : 'Defaulter (<75%)'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendance_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success('Analytics report exported as CSV');
  };

  const summary = reportData.summary || {};
  const studentList = reportData.studentList || [];

  const filteredStudents = studentList.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(searchStudent.toLowerCase()) ||
      (s.enrollmentNo && s.enrollmentNo.toLowerCase().includes(searchStudent.toLowerCase()));
    const matchDefaulter = onlyDefaulters ? s.percentage < 75 : true;
    return matchSearch && matchDefaulter;
  });

  const defaultersCount = studentList.filter((s) => s.percentage < 75).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800, color: '#111827' }}>
            Attendance Reports & Analytics
          </h1>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
            Comprehensive performance metrics, department comparisons, and student eligibility
          </p>
        </div>

        <button
          onClick={exportReportCSV}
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
          <FiDownload size={16} /> Export Report CSV
        </button>
      </div>

      {/* Preset Buttons & Filters */}
      <div className="card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#4b5563', marginRight: '4px' }}>
            Timeframe:
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setPreset('all')}
            style={{
              background: !filters.startDate && !filters.endDate ? '#4f46e5' : '#f3f4f6',
              color: !filters.startDate && !filters.endDate ? '#fff' : '#4b5563',
              borderRadius: '6px',
              border: 'none',
              padding: '6px 12px',
            }}
          >
            All Time
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setPreset('today')}
            style={{ background: '#f3f4f6', color: '#4b5563', borderRadius: '6px', border: 'none', padding: '6px 12px' }}
          >
            Today
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setPreset('7days')}
            style={{ background: '#f3f4f6', color: '#4b5563', borderRadius: '6px', border: 'none', padding: '6px 12px' }}
          >
            Last 7 Days
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setPreset('30days')}
            style={{ background: '#f3f4f6', color: '#4b5563', borderRadius: '6px', border: 'none', padding: '6px 12px' }}
          >
            Last 30 Days
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setPreset('month')}
            style={{ background: '#f3f4f6', color: '#4b5563', borderRadius: '6px', border: 'none', padding: '6px 12px' }}
          >
            This Month
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
              Filter by Department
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

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: '#4b5563', marginBottom: '4px' }}>
              Start Date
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
              End Date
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
        </div>
      </div>

      {loading ? (
        <div className="loading-container" style={{ textAlign: 'center', padding: '50px 0' }}>
          <div className="spinner" style={{ margin: '0 auto' }}></div>
          <p style={{ marginTop: '1rem', color: '#6b7280' }}>Computing attendance metrics...</p>
        </div>
      ) : (
        <>
          {/* Summary Metric Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Records
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#111827' }}>
                {summary.totalRecords || 0}
              </p>
            </div>

            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#4f46e5', fontWeight: 600, textTransform: 'uppercase' }}>
                Overall Rate
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#4f46e5' }}>
                {summary.attendancePercentage || 0}%
              </p>
            </div>

            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 600, textTransform: 'uppercase' }}>
                Present Rate
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#16a34a' }}>
                {summary.presentPercent || 0}%
              </p>
            </div>

            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#d97706', fontWeight: 600, textTransform: 'uppercase' }}>
                Late Rate
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#d97706' }}>
                {summary.latePercent || 0}%
              </p>
            </div>

            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#dc2626', fontWeight: 600, textTransform: 'uppercase' }}>
                Absent Rate
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#dc2626' }}>
                {summary.absentPercent || 0}%
              </p>
            </div>
          </div>

          {/* Department Comparison Chart */}
          {reportData.departmentChart && reportData.departmentChart.length > 0 && (
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                Department-Wise Attendance Breakdown
              </h3>
              <div style={{ height: '320px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData.departmentChart}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="departmentName" stroke="#6b7280" />
                    <YAxis allowDecimals={false} stroke="#6b7280" />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="present" stackId="a" fill="#22c55e" name="Present" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="late" stackId="a" fill="#f59e0b" name="Late" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="absent" stackId="a" fill="#ef4444" name="Absent" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Student Breakdown Table */}
          <div className="card" style={{ padding: '1.25rem', overflowX: 'auto' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                marginBottom: '1rem',
              }}
            >
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                  Student Attendance & Eligibility Overview
                </h3>
                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                  {defaultersCount > 0 ? (
                    <span style={{ color: '#dc2626', fontWeight: 600 }}>
                      ⚠️ {defaultersCount} student(s) below the 75% exam eligibility threshold
                    </span>
                  ) : (
                    <span style={{ color: '#16a34a', fontWeight: 600 }}>
                      ✓ All students meet minimum 75% requirement
                    </span>
                  )}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => setOnlyDefaulters(!onlyDefaulters)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: '6px',
                    border: `1.5px solid ${onlyDefaulters ? '#dc2626' : '#d1d5db'}`,
                    background: onlyDefaulters ? '#fee2e2' : '#ffffff',
                    color: onlyDefaulters ? '#b91c1c' : '#4b5563',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <FiAlertTriangle size={14} />
                  {onlyDefaulters ? 'Showing Defaulters Only' : 'Show Defaulters (<75%)'}
                </button>

                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Search students..."
                    value={searchStudent}
                    onChange={(e) => setSearchStudent(e.target.value)}
                    style={{
                      padding: '7px 10px 7px 30px',
                      borderRadius: '6px',
                      border: '1px solid #d1d5db',
                      fontSize: '0.85rem',
                      width: '180px',
                    }}
                  />
                  <FiSearch style={{ position: 'absolute', left: '10px', top: '9px', color: '#9ca3af' }} />
                </div>
              </div>
            </div>

            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
              <thead>
                <tr style={{ background: '#f9fafb', borderBottom: '2px solid #e5e7eb', textAlign: 'left' }}>
                  <th style={{ padding: '10px 14px' }}>Student Name</th>
                  <th style={{ padding: '10px 14px' }}>Enrollment No</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center' }}>Total</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#16a34a' }}>Present</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#d97706' }}>Late</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center', color: '#dc2626' }}>Absent</th>
                  <th style={{ padding: '10px 14px', textAlign: 'right' }}>Attendance %</th>
                  <th style={{ padding: '10px 14px', textAlign: 'center' }}>Exam Eligibility</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((st, idx) => {
                  const isEligible = st.percentage >= 75;
                  return (
                    <tr
                      key={st._id || idx}
                      style={{
                        borderBottom: '1px solid #f3f4f6',
                        background: isEligible ? (idx % 2 === 0 ? '#fff' : '#fafafa') : '#fff5f5',
                      }}
                    >
                      <td style={{ padding: '12px 14px', fontWeight: 600, color: '#111827' }}>{st.name}</td>
                      <td style={{ padding: '12px 14px', fontFamily: 'monospace', color: '#4b5563' }}>
                        {st.enrollmentNo || 'N/A'}
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: 600 }}>{st.total}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', color: '#16a34a', fontWeight: 600 }}>
                        {st.present}
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', color: '#d97706', fontWeight: 600 }}>
                        {st.late}
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center', color: '#dc2626', fontWeight: 600 }}>
                        {st.absent}
                      </td>
                      <td
                        style={{
                          padding: '12px 14px',
                          textAlign: 'right',
                          fontWeight: 800,
                          fontSize: '1rem',
                          color: isEligible ? '#16a34a' : '#dc2626',
                        }}
                      >
                        {st.percentage}%
                      </td>
                      <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                        {isEligible ? (
                          <span
                            style={{
                              background: '#dcfce7',
                              color: '#15803d',
                              padding: '4px 10px',
                              borderRadius: '12px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                            }}
                          >
                            ✓ Eligible
                          </span>
                        ) : (
                          <span
                            style={{
                              background: '#fee2e2',
                              color: '#b91c1c',
                              padding: '4px 10px',
                              borderRadius: '12px',
                              fontSize: '0.75rem',
                              fontWeight: 700,
                            }}
                          >
                            ⚠️ Defaulter (&lt;75%)
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {filteredStudents.length === 0 && (
                  <tr>
                    <td colSpan="8" style={{ textAlign: 'center', padding: '30px 20px', color: '#6b7280' }}>
                      No students found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
