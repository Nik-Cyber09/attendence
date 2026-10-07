import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalStudents: 0, totalTeachers: 0, attendancePercent: 0, totalDepartments: 0 });
  const [trendData, setTrendData] = useState([]);
  const [studentStats, setStudentStats] = useState({ totalClasses: 0, present: 0, absent: 0, late: 0, percentage: 0 });
  const [studentChartData, setStudentChartData] = useState([]);

  useEffect(() => {
    if (user) {
      if (user.role === 'admin' || user.role === 'teacher') {
        fetchAdminStats();
      } else if (user.role === 'student') {
        fetchStudentStats();
      }
    }
  }, [user]);

  const fetchAdminStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const [studentsRes, teachersRes, todayRes, deptRes, trendRes] = await Promise.all([
        api.get('/users?role=student'),
        api.get('/users?role=teacher'),
        api.get(`/attendance?date=${today}`),
        api.get('/departments'),
        api.get('/attendance/report?range=last7days')
      ]);

      const totalStudents = studentsRes.data.length || 0;
      const todayRecords = todayRes.data || [];
      const presentCount = todayRecords.filter(r => r.status === 'present').length;
      const attendancePercent = totalStudents > 0 ? ((presentCount / totalStudents) * 100).toFixed(1) : 0;

      setStats({
        totalStudents,
        totalTeachers: teachersRes.data.length || 0,
        attendancePercent,
        totalDepartments: deptRes.data.length || 0
      });
      setTrendData(Array.isArray(trendRes.data) ? trendRes.data : []);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load dashboard data');
    }
  };

  const fetchStudentStats = async () => {
    try {
      const res = await api.get(`/attendance?student=${user._id}`);
      const records = res.data || [];
      let present = 0, absent = 0, late = 0;
      records.forEach(r => {
        if (r.status === 'present') present++;
        else if (r.status === 'absent') absent++;
        else if (r.status === 'late') late++;
      });
      const totalClasses = records.length;
      const percentage = totalClasses > 0 ? (((present + (late * 0.5)) / totalClasses) * 100).toFixed(1) : 0;
      
      setStudentStats({ totalClasses, present, absent, late, percentage });
      
      // Mocking monthly data based on records for chart
      setStudentChartData([
        { name: 'Present', count: present },
        { name: 'Absent', count: absent },
        { name: 'Late', count: late }
      ]);
    } catch (error) {
      toast.error('Failed to load attendance data');
    }
  };

  return (
    <div className="page-container" style={{ padding: '2rem' }}>
      <h2 style={{ marginBottom: '1.5rem' }}>Welcome, {user?.name}</h2>

      {(user?.role === 'admin' || user?.role === 'teacher') && (
        <>
          <div className="card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Total Students</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{stats.totalStudents}</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Total Teachers</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{stats.totalTeachers}</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Today's Attendance</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{stats.attendancePercent}%</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Departments</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{stats.totalDepartments}</p>
            </div>
          </div>
          
          <div className="card" style={{ padding: '1.5rem', background: '#fff', marginBottom: '2rem' }}>
            <h3>Attendance Trend (Last 7 Days)</h3>
            <div style={{ height: '300px', width: '100%', marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {user?.role === 'student' && (
        <>
          <div className="card-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Total Classes</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0' }}>{studentStats.totalClasses}</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Present</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0', color: 'green' }}>{studentStats.present}</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Absent</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0', color: 'red' }}>{studentStats.absent}</p>
            </div>
            <div className="stat-card card" style={{ padding: '1.5rem', textAlign: 'center', background: '#fff' }}>
              <h3>Attendance %</h3>
              <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: '0.5rem 0', color: studentStats.percentage > 75 ? 'green' : 'red' }}>{studentStats.percentage}%</p>
            </div>
          </div>

          <div className="card" style={{ padding: '1.5rem', background: '#fff' }}>
            <h3>Attendance Overview</h3>
            <div style={{ height: '300px', width: '100%', marginTop: '1rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={studentChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
