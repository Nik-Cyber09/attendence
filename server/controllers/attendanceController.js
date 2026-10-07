const Attendance = require('../models/Attendance');
const mongoose = require('mongoose');

const toLocalDate = (value) => {
  const date = new Date(value);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
};

const normalizeDateValue = (value) => {
  if (!value) return null;

  if (value === 'today') {
    const start = new Date();
    const normalizedStart = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    return {
      $gte: normalizedStart,
      $lt: new Date(normalizedStart.getTime() + 24 * 60 * 60 * 1000),
    };
  }

  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return toLocalDate(date);
};

exports.markAttendance = async (req, res) => {
  try {
    const { date, department, records } = req.body;

    const results = [];
    const normalizedDate = normalizeDateValue(date);
    const attendanceDate = normalizedDate && normalizedDate.$gte ? normalizedDate.$gte : new Date(`${date}T12:00:00`);

    for (const record of records || []) {
      const { student, status, remarks } = record;

      const attendance = await Attendance.findOneAndUpdate(
        { student, date: attendanceDate },
        {
          department,
          status,
          remarks,
          markedBy: req.user._id,
        },
        { new: true, upsert: true, runValidators: true }
      );
      results.push(attendance);
    }

    return res.status(200).json({ message: 'Attendance marked successfully', data: results });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const { date, startDate, endDate, department, student } = req.query;

    const query = {};

    if (department) query.department = department;
    if (student) query.student = student;

    if (date) {
      const normalizedDate = normalizeDateValue(date);
      query.date = normalizedDate || toLocalDate(new Date(`${date}T12:00:00`));
    } else if (startDate && endDate) {
      query.date = {
        $gte: toLocalDate(new Date(`${startDate}T12:00:00`)),
        $lte: toLocalDate(new Date(`${endDate}T12:00:00`)),
      };
    }

    const attendanceRecords = await Attendance.find(query)
      .populate('student', 'name enrollmentNo')
      .populate('department', 'name')
      .populate('markedBy', 'name')
      .sort({ date: -1 });

    return res.json(attendanceRecords);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAttendanceReport = async (req, res) => {
  try {
    const { department, startDate, endDate, range } = req.query;

    if (range === 'last7days') {
      const today = new Date();
      const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6);
      const end = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 23, 59, 59, 999);

      const matchStage = {
        date: { $gte: start, $lte: end },
      };

      if (department) {
        matchStage.department = new mongoose.Types.ObjectId(department);
      }

      const records = await Attendance.find(matchStage).populate('student', 'name');
      const last7Days = [];

      for (let i = 6; i >= 0; i -= 1) {
        const currentDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
        const nextDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate() + 1);

        const dayRecords = records.filter((record) => {
          const recordDate = new Date(record.date);
          return recordDate >= currentDate && recordDate < nextDay;
        });

        const presentCount = dayRecords.filter((record) => record.status === 'present').length;
        const lateCount = dayRecords.filter((record) => record.status === 'late').length;
        const totalCount = dayRecords.length || 0;

        last7Days.push({
          date: `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(currentDate.getDate()).padStart(2, '0')}`,
          percentage: totalCount > 0 ? Number((((presentCount + lateCount) / totalCount) * 100).toFixed(2)) : 0,
        });
      }

      return res.json(last7Days);
    }

    const matchStage = {};
    if (department) matchStage.department = new mongoose.Types.ObjectId(department);

    if (startDate && endDate) {
      matchStage.date = {
        $gte: toLocalDate(new Date(`${startDate}T12:00:00`)),
        $lte: toLocalDate(new Date(`${endDate}T12:00:00`)),
      };
    }

    const records = await Attendance.find(matchStage)
      .populate('student', 'name enrollmentNo')
      .populate('department', 'name');

    let totalRecords = 0;
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;

    const studentBreakdown = {};
    const departmentBreakdown = {};

    records.forEach((record) => {
      const normalizedStudent = record.student || { _id: 'unknown' };
      const normalizedDepartment = record.department || { _id: 'unknown', name: 'Unknown' };

      totalRecords += 1;
      if (record.status === 'present') presentCount += 1;
      if (record.status === 'absent') absentCount += 1;
      if (record.status === 'late') lateCount += 1;

      const studentId = normalizedStudent._id.toString();
      if (!studentBreakdown[studentId]) {
        studentBreakdown[studentId] = {
          name: normalizedStudent.name,
          enrollmentNo: normalizedStudent.enrollmentNo,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
        };
      }
      studentBreakdown[studentId].total += 1;
      if (record.status === 'present') studentBreakdown[studentId].present += 1;
      if (record.status === 'absent') studentBreakdown[studentId].absent += 1;
      if (record.status === 'late') studentBreakdown[studentId].late += 1;

      const departmentId = normalizedDepartment._id.toString();
      if (!departmentBreakdown[departmentId]) {
        departmentBreakdown[departmentId] = {
          departmentName: normalizedDepartment.name,
          present: 0,
          absent: 0,
          late: 0,
        };
      }
      if (record.status === 'present') departmentBreakdown[departmentId].present += 1;
      if (record.status === 'absent') departmentBreakdown[departmentId].absent += 1;
      if (record.status === 'late') departmentBreakdown[departmentId].late += 1;
    });

    const studentList = Object.values(studentBreakdown).map((student) => ({
      ...student,
      percentage: student.total > 0 ? Number((((student.present + student.late) / student.total) * 100).toFixed(2)) : 0,
    }));

    const departmentChart = Object.values(departmentBreakdown).map((departmentValue) => ({
      departmentName: departmentValue.departmentName,
      present: departmentValue.present,
      absent: departmentValue.absent,
      late: departmentValue.late,
    }));

    const summary = {
      totalRecords,
      presentCount,
      absentCount,
      lateCount,
      presentPercent: totalRecords > 0 ? Number(((presentCount / totalRecords) * 100).toFixed(2)) : 0,
      absentPercent: totalRecords > 0 ? Number(((absentCount / totalRecords) * 100).toFixed(2)) : 0,
      latePercent: totalRecords > 0 ? Number(((lateCount / totalRecords) * 100).toFixed(2)) : 0,
      attendancePercentage: totalRecords > 0 ? Number((((presentCount + lateCount) / totalRecords) * 100).toFixed(2)) : 0,
    };

    return res.json({
      summary,
      departmentChart,
      studentList,
      totalRecords,
      presentCount,
      absentCount,
      lateCount,
      attendancePercentage: summary.attendancePercentage,
      studentBreakdown: studentList,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    return res.json(attendance);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteAttendance = async (req, res) => {
  try {
    const attendance = await Attendance.findByIdAndDelete(req.params.id);

    if (!attendance) {
      return res.status(404).json({ message: 'Attendance record not found' });
    }

    return res.json({ message: 'Attendance record removed' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
