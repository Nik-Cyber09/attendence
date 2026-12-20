import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../utils/api';
import {
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiCalendar,
  FiLayers,
  FiSave,
  FiInfo,
} from 'react-icons/fi';

const MarkAttendance = () => {
  const [departments, setDepartments] = useState([]);
  const [selectedDept, setSelectedDept] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isExistingRecord, setIsExistingRecord] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    if (selectedDept && date) {
      fetchStudentsAndAttendance();
    } else {
      setStudents([]);
    }
  }, [selectedDept, date]);

  const fetchDepartments = async () => {
    try {
      const res = await api.get('/departments');
      const data = Array.isArray(res.data) ? res.data : [];
      setDepartments(data);
      if (data.length > 0 && !selectedDept) {
        setSelectedDept(data[0]._id);
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to load departments');
    }
  };

  const fetchStudentsAndAttendance = async () => {
    setLoading(true);
    try {
      // Fetch students in department & any existing attendance records for this date
      const [studentsRes, attendanceRes] = await Promise.all([
        api.get(`/users?role=student&department=${selectedDept}`),
        api.get(`/attendance?department=${selectedDept}&date=${date}`),
      ]);

      const studentList = Array.isArray(studentsRes.data) ? studentsRes.data : [];
      const existingAttendance = Array.isArray(attendanceRes.data)
        ? attendanceRes.data
        : attendanceRes.data?.records || [];

      // Map existing records by student ID
      const attendanceMap = {};
      existingAttendance.forEach((rec) => {
        const studentId = rec.student?._id || rec.student;
        if (studentId) {
          attendanceMap[studentId.toString()] = {
            status: rec.status,
            remarks: rec.remarks || '',
          };
        }
      });

      const hasExisting = Object.keys(attendanceMap).length > 0;
      setIsExistingRecord(hasExisting);

      const mergedStudents = studentList.map((s) => {
        const existing = attendanceMap[s._id.toString()];
        return {
          ...s,
          status: existing ? existing.status : 'present',
          remarks: existing ? existing.remarks : '',
        };
      });

      setStudents(mergedStudents);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load students or attendance records');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setStudents((prev) =>
      prev.map((s) => (s._id === studentId ? { ...s, status } : s))
    );
  };

  const handleRemarksChange = (studentId, remarks) => {
    setStudents((prev) =>
      prev.map((s) => (s._id === studentId ? { ...s, remarks } : s))
    );
  };

  const markAll = (status) => {
    setStudents((prev) => prev.map((s) => ({ ...s, status })));
  };

  const handleSubmit = async () => {
    if (!selectedDept || !date) {
      toast.error('Please choose department and date');
      return;
    }
    if (students.length === 0) {
      toast.error('No students available to mark attendance');
      return;
    }

    setSubmitting(true);
    try {
      const records = students.map((s) => ({
        student: s._id,
        status: s.status,
        remarks: s.remarks,
      }));

      await api.post('/attendance', {
        date,
        department: selectedDept,
        records,
      });

      toast.success(
        `Attendance ${isExistingRecord ? 'updated' : 'recorded'} successfully for ${students.length} students!`
      );
      setIsExistingRecord(true);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSubmitting(false);
    }
  };

  // Counters
  const presentCount = students.filter((s) => s.status === 'present').length;
  const lateCount = students.filter((s) => s.status === 'late').length;
  const absentCount = students.filter((s) => s.status === 'absent').length;
  const totalCount = students.length;
  const percentage =
    totalCount > 0 ? (((presentCount + lateCount * 0.5) / totalCount) * 100).toFixed(1) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.65rem', fontWeight: 800, color: '#111827' }}>
            Mark Daily Attendance
          </h1>
          <p style={{ margin: '4px 0 0', color: '#6b7280', fontSize: '0.9rem' }}>
            Select department and date to record or update student roll call
          </p>
        </div>

        {students.length > 0 && (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn btn-primary"
            style={{
              padding: '10px 20px',
              fontSize: '0.95rem',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: submitting ? 'not-allowed' : 'pointer',
              background: '#4f46e5',
              color: '#fff',
              borderRadius: '8px',
              border: 'none',
              boxShadow: '0 2px 4px rgba(79, 70, 229, 0.25)',
            }}
          >
            <FiSave size={18} />
            {submitting ? 'Saving Records...' : isExistingRecord ? 'Update Attendance' : 'Submit Attendance'}
          </button>
        )}
      </div>

      {/* Filter Toolbar */}
      <div
        className="card"
        style={{
          padding: '1.25rem',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '1rem',
          alignItems: 'center',
        }}
      >
        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            <FiLayers style={{ color: '#4f46e5' }} /> Select Department
          </label>
          <select
            className="form-control"
            value={selectedDept}
            onChange={(e) => setSelectedDept(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1.5px solid #d1d5db', fontSize: '0.95rem' }}
          >
            <option value="">-- Choose Department --</option>
            {departments.map((d) => (
              <option key={d._id} value={d._id}>
                {d.name} ({d.code})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: 600, color: '#374151', marginBottom: '6px' }}>
            <FiCalendar style={{ color: '#4f46e5' }} /> Attendance Date
          </label>
          <input
            type="date"
            className="form-control"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1.5px solid #d1d5db', fontSize: '0.95rem' }}
          />
        </div>
      </div>

      {/* Status Notice Banner */}
      {selectedDept && date && !loading && students.length > 0 && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '8px',
            border: `1px solid ${isExistingRecord ? '#93c5fd' : '#bbf7d0'}`,
            background: isExistingRecord ? '#eff6ff' : '#f0fdf4',
            color: isExistingRecord ? '#1e40af' : '#166534',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.875rem',
            fontWeight: 600,
          }}
        >
          <FiInfo size={18} />
          <span>
            {isExistingRecord
              ? `Attendance for ${date} has already been recorded. Editing any field will update the existing records.`
              : `New attendance session for ${date}. Mark statuses below and click Submit to save.`}
          </span>
        </div>
      )}

      {/* Summary KPI Counters & Bulk Actions */}
      {students.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            background: '#ffffff',
            padding: '1rem 1.25rem',
            borderRadius: '10px',
            border: '1px solid #e5e7eb',
          }}
        >
          {/* Counters */}
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ fontSize: '0.875rem', color: '#4b5563' }}>
              Total Students: <strong style={{ color: '#111827', fontSize: '1rem' }}>{totalCount}</strong>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#16a34a' }}>
              Present: <strong style={{ fontSize: '1rem' }}>{presentCount}</strong>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#d97706' }}>
              Late: <strong style={{ fontSize: '1rem' }}>{lateCount}</strong>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#dc2626' }}>
              Absent: <strong style={{ fontSize: '1rem' }}>{absentCount}</strong>
            </div>
            <div style={{ fontSize: '0.875rem', color: '#4f46e5' }}>
              Rate: <strong style={{ fontSize: '1rem' }}>{percentage}%</strong>
            </div>
          </div>

          {/* Quick Mark All Buttons */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => markAll('present')}
              style={{ background: '#22c55e', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, padding: '6px 12px' }}
            >
              All Present
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => markAll('late')}
              style={{ background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, padding: '6px 12px' }}
            >
              All Late
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => markAll('absent')}
              style={{ background: '#ef4444', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 600, padding: '6px 12px' }}
            >
              All Absent
            </button>
          </div>
        </div>
      )}

      {/* Students Attendance Table */}
      <div className="card" style={{ padding: '1.25rem', overflowX: 'auto' }}>
        {loading ? (
          <div className="loading-container" style={{ textAlign: 'center', padding: '40px 0' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
            <p style={{ marginTop: '1rem', color: '#6b7280' }}>Loading students for department...</p>
          </div>
        ) : students.length > 0 ? (
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb', textAlign: 'left', background: '#f9fafb' }}>
                <th style={{ padding: '12px 14px', width: '50px' }}>#</th>
                <th style={{ padding: '12px 14px' }}>Student Name</th>
                <th style={{ padding: '12px 14px' }}>Enrollment No</th>
                <th style={{ padding: '12px 14px', width: '280px' }}>Attendance Status</th>
                <th style={{ padding: '12px 14px' }}>Remarks (Optional)</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student, idx) => (
                <tr
                  key={student._id}
                  style={{
                    borderBottom: '1px solid #f3f4f6',
                    background: idx % 2 === 0 ? '#ffffff' : '#fafafa',
                  }}
                >
                  <td style={{ padding: '12px 14px', color: '#6b7280', fontWeight: 600 }}>{idx + 1}</td>
                  <td style={{ padding: '12px 14px', fontWeight: 600, color: '#111827' }}>
                    {student.name}
                    <div style={{ fontSize: '0.75rem', color: '#6b7280', fontWeight: 400 }}>{student.email}</div>
                  </td>
                  <td style={{ padding: '12px 14px', color: '#4b5563', fontFamily: 'monospace', fontSize: '0.9rem' }}>
                    {student.enrollmentNo || 'N/A'}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => handleStatusChange(student._id, 'present')}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: `1.5px solid ${student.status === 'present' ? '#16a34a' : '#d1d5db'}`,
                          background: student.status === 'present' ? '#dcfce7' : '#ffffff',
                          color: student.status === 'present' ? '#15803d' : '#6b7280',
                          fontWeight: student.status === 'present' ? 700 : 500,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                        }}
                      >
                        <FiCheckCircle size={14} /> Present
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStatusChange(student._id, 'late')}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: `1.5px solid ${student.status === 'late' ? '#d97706' : '#d1d5db'}`,
                          background: student.status === 'late' ? '#fef3c7' : '#ffffff',
                          color: student.status === 'late' ? '#b45309' : '#6b7280',
                          fontWeight: student.status === 'late' ? 700 : 500,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                        }}
                      >
                        <FiClock size={14} /> Late
                      </button>

                      <button
                        type="button"
                        onClick={() => handleStatusChange(student._id, 'absent')}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: `1.5px solid ${student.status === 'absent' ? '#dc2626' : '#d1d5db'}`,
                          background: student.status === 'absent' ? '#fee2e2' : '#ffffff',
                          color: student.status === 'absent' ? '#b91c1c' : '#6b7280',
                          fontWeight: student.status === 'absent' ? 700 : 500,
                          fontSize: '0.8rem',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '4px',
                        }}
                      >
                        <FiXCircle size={14} /> Absent
                      </button>
                    </div>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <input
                      type="text"
                      placeholder="e.g. excused, medical note"
                      value={student.remarks || ''}
                      onChange={(e) => handleRemarksChange(student._id, e.target.value)}
                      style={{
                        width: '100%',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid #d1d5db',
                        fontSize: '0.85rem',
                        boxSizing: 'border-box',
                      }}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : selectedDept ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#6b7280' }}>
            <p style={{ margin: 0, fontSize: '1rem', fontWeight: 600 }}>No students found in this department.</p>
            <p style={{ margin: '4px 0 0', fontSize: '0.85rem' }}>
              Add students to this department in User Management first.
            </p>
          </div>
        ) : (
          <p style={{ textAlign: 'center', color: '#6b7280', padding: '20px 0' }}>
            Please select a department above to load students.
          </p>
        )}

        {students.length > 0 && (
          <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn btn-primary"
              style={{
                padding: '12px 24px',
                fontSize: '1rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: '#4f46e5',
                color: '#fff',
                borderRadius: '8px',
                border: 'none',
                cursor: submitting ? 'not-allowed' : 'pointer',
              }}
            >
              <FiSave size={18} />
              {submitting ? 'Saving Records...' : isExistingRecord ? 'Update Attendance' : 'Submit Attendance'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkAttendance;
