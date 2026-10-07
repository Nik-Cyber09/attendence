import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const Reports = () => {
  const [departments, setDepartments] = useState([]);
  const [filters, setFilters] = useState({ department: '', startDate: '', endDate: '' });
  const [reportData, setReportData] = useState({ summary: {}, departmentChart: [], studentList: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDepartments();
    fetchReport();
  }, [filters]);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      setDepartments(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams(filters).toString();
      const res = await api.get(`/attendance/report?${queryParams}`);
      setReportData(res.data);
    } catch (error) {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const getPercentageColor = (percentage) => {
    if (percentage >= 75) return 'green';
    if (percentage >= 50) return '#FFC107'; // yellow
    return 'red';
  };

  return (
    <div className="page-container" style={{ padding: '2rem' }}>
      <h2>Attendance Reports</h2>

      <div className="filter-bar card" style={{ padding: '1rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', background: '#fff' }}>
        <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
          <label>Department</label>
          <select name="department" className="form-control" value={filters.department} onChange={handleFilterChange}>
            <option value="">All Departments</option>
            {departments.map(d => (
              <option key={d._id} value={d._id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
          <label>Start Date</label>
          <input type="date" name="startDate" className="form-control" value={filters.startDate} onChange={handleFilterChange} />
        </div>
        <div className="form-group" style={{ flex: '1', minWidth: '150px' }}>
          <label>End Date</label>
          <input type="date" name="endDate" className="form-control" value={filters.endDate} onChange={handleFilterChange} />
        </div>
      </div>

      {loading ? (
        <p>Loading reports...</p>
      ) : (
        <>
          <div className="card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Total Records</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{reportData.summary?.totalRecords || 0}</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Present %</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'green' }}>{reportData.summary?.presentPercent || 0}%</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Absent %</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'red' }}>{reportData.summary?.absentPercent || 0}%</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Late %</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', color: '#FFC107' }}>{reportData.summary?.latePercent || 0}%</p>
            </div>
          </div>

          {reportData.departmentChart && reportData.departmentChart.length > 0 && (
            <div className="card" style={{ background: '#fff', padding: '1.5rem', marginBottom: '2rem' }}>
              <h3>Department-wise Attendance</h3>
              <div style={{ height: '300px', width: '100%', marginTop: '1rem' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportData.departmentChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="departmentName" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="present" stackId="a" fill="#4CAF50" name="Present" />
                    <Bar dataKey="late" stackId="a" fill="#FFC107" name="Late" />
                    <Bar dataKey="absent" stackId="a" fill="#f44336" name="Absent" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="card" style={{ background: '#fff', padding: '1.5rem', overflowX: 'auto' }}>
            <h3>Student-wise Attendance</h3>
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', minWidth: '700px' }}>
              <thead>
                <tr style={{ background: '#f1f1f1', textAlign: 'left' }}>
                  <th style={{ padding: '10px' }}>Name</th>
                  <th style={{ padding: '10px' }}>Enrollment</th>
                  <th style={{ padding: '10px' }}>Total</th>
                  <th style={{ padding: '10px' }}>Present</th>
                  <th style={{ padding: '10px' }}>Absent</th>
                  <th style={{ padding: '10px' }}>Late</th>
                  <th style={{ padding: '10px' }}>Percentage</th>
                </tr>
              </thead>
              <tbody>
                {(reportData.studentList || []).map((student, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px solid #ddd' }}>
                    <td style={{ padding: '10px' }}>{student.name}</td>
                    <td style={{ padding: '10px' }}>{student.enrollmentNo}</td>
                    <td style={{ padding: '10px' }}>{student.total}</td>
                    <td style={{ padding: '10px' }}>{student.present}</td>
                    <td style={{ padding: '10px' }}>{student.absent}</td>
                    <td style={{ padding: '10px' }}>{student.late}</td>
                    <td style={{ padding: '10px', fontWeight: 'bold', color: getPercentageColor(student.percentage) }}>
                      {student.percentage}%
                    </td>
                  </tr>
                ))}
                {(!reportData.studentList || reportData.studentList.length === 0) && (
                  <tr><td colSpan="7" style={{ textAlign: 'center', padding: '1rem' }}>No student records found</td></tr>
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
