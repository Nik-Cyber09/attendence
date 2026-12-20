import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import {
  FiUsers,
  FiUserCheck,
  FiLayers,
  FiCalendar,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiArrowRight,
  FiPlus,
} from 'react-icons/fi';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    attendancePercent: 0,
    todayPresent: 0,
    totalDepartments: 0,
  });
  const [trendData, setTrendData] = useState([]);
  const [recentRecords, setRecentRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  // Student specific stats
  const [studentStats, setStudentStats] = useState({
    totalClasses: 0,
    present: 0,
    absent: 0,
    late: 0,
    percentage: 0,
  });
  const [studentChartData, setStudentChartData] = useState([]);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin' || user.role === 'teacher') {
        fetchAdminTeacherData();
      } else if (user.role === 'student') {
        fetchStudentData();
      }
    }
  }, [user]);

  const fetchAdminTeacherData = async () => {
    setLoading(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const [studentsRes, teachersRes, todayRes, deptRes, trendRes, recentRes] = await Promise.all([
        api.get('/users?role=student'),
        api.get('/users?role=teacher'),
        api.get(`/attendance?date=${todayStr}`),
        api.get('/departments'),
        api.get('/attendance/report?range=last7days'),
        api.get('/attendance?limit=5&page=1'),
      ]);

      const totalStudents = Array.isArray(studentsRes.data) ? studentsRes.data.length : 0;
      const todayList = Array.isArray(todayRes.data) ? todayRes.data : todayRes.data.records || [];
      const presentCount = todayList.filter((r) => r.status === 'present').length;
      const lateCount = todayList.filter((r) => r.status === 'late').length;

      const effectivePresent = presentCount + lateCount * 0.5;
      const attendancePercent =
        totalStudents > 0
          ? ((effectivePresent / totalStudents) * 100).toFixed(1)
          : todayList.length > 0
          ? (((presentCount + lateCount * 0.5) / todayList.length) * 100).toFixed(1)
          : '0.0';

      setStats({
        totalStudents,
        totalTeachers: Array.isArray(teachersRes.data) ? teachersRes.data.length : 0,
        attendancePercent: parseFloat(attendancePercent) || 0,
        todayPresent: presentCount + lateCount,
        totalDepartments: Array.isArray(deptRes.data) ? deptRes.data.length : 0,
      });

      setTrendData(Array.isArray(trendRes.data) ? trendRes.data : []);
      setRecentRecords(
        Array.isArray(recentRes.data) ? recentRes.data : recentRes.data.records || []
      );
    } catch (error) {
      console.error(error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/attendance');
      const records = Array.isArray(res.data) ? res.data : res.data.records || [];

      let present = 0;
      let absent = 0;
      let late = 0;

      records.forEach((r) => {
        if (r.status === 'present') present++;
        else if (r.status === 'absent') absent++;
        else if (r.status === 'late') late++;
      });

      const totalClasses = records.length;
      const percentage =
        totalClasses > 0 ? (((present + late * 0.5) / totalClasses) * 100).toFixed(1) : 0;

      setStudentStats({ totalClasses, present, absent, late, percentage: parseFloat(percentage) || 0 });
      setRecentRecords(records.slice(0, 5));

      setStudentChartData([
        { name: 'Present', count: present, fill: '#22c55e' },
        { name: 'Late', count: late, fill: '#f59e0b' },
        { name: 'Absent', count: absent, fill: '#ef4444' },
      ]);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load student attendance');
    } finally {
      setLoading(false);
    }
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

  if (loading) {
    return (
      <div className="loading-container" style={{ padding: '60px 0', textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto' }}></div>
        <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading dashboard analytics...</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Header Welcome Card */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
          color: '#ffffff',
          padding: '1.75rem',
          borderRadius: '12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800 }}>
            Welcome back, {user?.name}! 👋
          </h1>
          <p style={{ margin: '0.35rem 0 0', opacity: 0.9, fontSize: '0.9rem' }}>
            Logged in as <strong style={{ textTransform: 'capitalize' }}>{user?.role}</strong> | {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {(user?.role === 'admin' || user?.role === 'teacher') && (
          <Link
            to="/mark-attendance"
            className="btn"
            style={{
              background: '#ffffff',
              color: '#4f46e5',
              fontWeight: 700,
              padding: '10px 18px',
              borderRadius: '8px',
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <FiCheckCircle size={18} /> Mark Today's Attendance
          </Link>
        )}
      </div>

      {/* Admin / Teacher View */}
      {(user?.role === 'admin' || user?.role === 'teacher') && (
        <>
          {/* Key Metric Stat Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1.25rem',
            }}
          >
            <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '10px',
                  background: '#e0e7ff',
                  color: '#4f46e5',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                }}
              >
                <FiUsers />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                  Total Students
                </span>
                <h3 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: '#111827' }}>
                  {stats.totalStudents}
                </h3>
              </div>
            </div>

            <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '10px',
                  background: '#dcfce7',
                  color: '#16a34a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                }}
              >
                <FiUserCheck />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                  Total Teachers
                </span>
                <h3 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: '#111827' }}>
                  {stats.totalTeachers}
                </h3>
              </div>
            </div>

            <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '10px',
                  background: '#fef3c7',
                  color: '#d97706',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                }}
              >
                <FiCalendar />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                  Today's Attendance
                </span>
                <h3 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: '#111827' }}>
                  {stats.attendancePercent}%
                </h3>
              </div>
            </div>

            <div className="card" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '10px',
                  background: '#f3e8ff',
                  color: '#9333ea',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '1.5rem',
                }}
              >
                <FiLayers />
              </div>
              <div>
                <span style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                  Departments
                </span>
                <h3 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800, color: '#111827' }}>
                  {stats.totalDepartments}
                </h3>
              </div>
            </div>
          </div>

          {/* Attendance Trend Chart */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                  Attendance Trend (Last 7 Days)
                </h3>
                <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                  Daily institute-wide percentage
                </span>
              </div>
              <Link to="/reports" style={{ fontSize: '0.85rem', fontWeight: 600, color: '#4f46e5', display: 'flex', alignItems: 'center', gap: '4px' }}>
                View Full Reports <FiArrowRight />
              </Link>
            </div>

            <div style={{ height: '320px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={12} />
                  <YAxis domain={[0, 100]} unit="%" stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    formatter={(value) => [`${value}%`, 'Attendance']}
                    contentStyle={{ borderRadius: '8px', border: '1px solid #e5e7eb' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="percentage"
                    stroke="#4f46e5"
                    strokeWidth={3}
                    dot={{ fill: '#4f46e5', r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Actions & Recent Activity Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            {/* Quick Actions */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                Quick Actions
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                <Link
                  to="/mark-attendance"
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid #e0e7ff',
                    background: '#f8faff',
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    color: '#1f2937',
                  }}
                >
                  <FiCheckCircle size={22} style={{ color: '#4f46e5' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Mark Attendance</span>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Record today's entries</span>
                </Link>

                <Link
                  to="/attendance"
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid #dcfce7',
                    background: '#f0fdf4',
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    color: '#1f2937',
                  }}
                >
                  <FiCalendar size={22} style={{ color: '#16a34a' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Attendance Records</span>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Search & filter records</span>
                </Link>

                <Link
                  to="/reports"
                  style={{
                    padding: '1rem',
                    borderRadius: '8px',
                    border: '1px solid #fef3c7',
                    background: '#fffbeb',
                    textDecoration: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    color: '#1f2937',
                  }}
                >
                  <FiArrowRight size={22} style={{ color: '#d97706' }} />
                  <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>View Analytics</span>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Department & student stats</span>
                </Link>

                {user.role === 'admin' ? (
                  <Link
                    to="/users"
                    style={{
                      padding: '1rem',
                      borderRadius: '8px',
                      border: '1px solid #f3e8ff',
                      background: '#faf5ff',
                      textDecoration: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      color: '#1f2937',
                    }}
                  >
                    <FiUsers size={22} style={{ color: '#9333ea' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Manage Users</span>
                    <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Add students & teachers</span>
                  </Link>
                ) : (
                  <Link
                    to="/attendance"
                    style={{
                      padding: '1rem',
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      background: '#f9fafb',
                      textDecoration: 'none',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px',
                      color: '#1f2937',
                    }}
                  >
                    <FiClock size={22} style={{ color: '#4b5563' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Recent Logs</span>
                    <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Audit recent logs</span>
                  </Link>
                )}
              </div>
            </div>

            {/* Recent Attendance Logs */}
            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                  Recent Attendance Logs
                </h3>
                <Link to="/attendance" style={{ fontSize: '0.85rem', color: '#4f46e5', fontWeight: 600 }}>
                  View All
                </Link>
              </div>

              {recentRecords.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {recentRecords.map((r) => (
                    <div
                      key={r._id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '6px',
                        background: '#f9fafb',
                        border: '1px solid #f3f4f6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem', color: '#1f2937' }}>
                          {r.student?.name || 'Student'}
                        </p>
                        <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                          {new Date(r.date).toLocaleDateString()} • {r.department?.name || 'General'}
                        </span>
                      </div>
                      <div>{getStatusBadge(r.status)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>No recent attendance logs recorded.</p>
              )}
            </div>
          </div>
        </>
      )}

      {/* Student View */}
      {user?.role === 'student' && (
        <>
          {/* Minimum Attendance Alert Banner */}
          <div
            className="card"
            style={{
              padding: '1.25rem',
              borderRadius: '8px',
              border: `1.5px solid ${studentStats.percentage >= 75 ? '#86efac' : '#fca5a5'}`,
              background: studentStats.percentage >= 75 ? '#f0fdf4' : '#fef2f2',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {studentStats.percentage >= 75 ? (
                <FiCheckCircle size={28} style={{ color: '#16a34a' }} />
              ) : (
                <FiXCircle size={28} style={{ color: '#dc2626' }} />
              )}
              <div>
                <h4 style={{ margin: 0, color: studentStats.percentage >= 75 ? '#166534' : '#991b1b', fontWeight: 700 }}>
                  {studentStats.percentage >= 75
                    ? 'Excellent! You meet the 75% attendance threshold.'
                    : 'Attention: Your attendance is below the required 75% threshold!'}
                </h4>
                <p style={{ margin: '2px 0 0', fontSize: '0.85rem', color: studentStats.percentage >= 75 ? '#15803d' : '#b91c1c' }}>
                  Current Overall Standing: <strong>{studentStats.percentage}%</strong> (Minimum 75.0% required for examination eligibility)
                </p>
              </div>
            </div>

            <Link
              to="/attendance"
              className="btn"
              style={{
                background: studentStats.percentage >= 75 ? '#16a34a' : '#dc2626',
                color: '#fff',
                fontSize: '0.85rem',
                fontWeight: 600,
                textDecoration: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
              }}
            >
              Check Attendance Breakdown
            </Link>
          </div>

          {/* Student Stat Cards */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '1.25rem',
            }}
          >
            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#6b7280', fontWeight: 600, textTransform: 'uppercase' }}>
                Total Classes
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#111827' }}>
                {studentStats.totalClasses}
              </p>
            </div>

            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#16a34a', fontWeight: 600, textTransform: 'uppercase' }}>
                Present
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#16a34a' }}>
                {studentStats.present}
              </p>
            </div>

            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#d97706', fontWeight: 600, textTransform: 'uppercase' }}>
                Late
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#d97706' }}>
                {studentStats.late}
              </p>
            </div>

            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <span style={{ fontSize: '0.8rem', color: '#dc2626', fontWeight: 600, textTransform: 'uppercase' }}>
                Absent
              </span>
              <p style={{ fontSize: '2rem', fontWeight: 800, margin: '0.35rem 0 0', color: '#dc2626' }}>
                {studentStats.absent}
              </p>
            </div>
          </div>

          {/* Student Visual Breakdown & Recent Logs */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ margin: '0 0 1rem', fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                Attendance Distribution
              </h3>
              <div style={{ height: '260px', width: '100%' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={studentChartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#111827' }}>
                  My Recent Logs
                </h3>
                <Link to="/attendance" style={{ fontSize: '0.85rem', color: '#4f46e5', fontWeight: 600 }}>
                  View All History
                </Link>
              </div>

              {recentRecords.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {recentRecords.map((r) => (
                    <div
                      key={r._id}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '6px',
                        background: '#f9fafb',
                        border: '1px solid #f3f4f6',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <p style={{ margin: 0, fontWeight: 600, fontSize: '0.875rem', color: '#1f2937' }}>
                          {new Date(r.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                        <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>
                          {r.remarks ? `Note: ${r.remarks}` : (r.department?.name || 'Class Attendance')}
                        </span>
                      </div>
                      <div>{getStatusBadge(r.status)}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>No records recorded yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
