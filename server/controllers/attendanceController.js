const Attendance = require('../models/Attendance');
const User = require('../models/User');
const mongoose = require('mongoose');

// Helper to get { start, end } Date range for a day string (YYYY-MM-DD or ISO)
const parseDayRange = (value) => {
  if (!value) return null;
  if (value === 'today') {
    const now = new Date();
    const start = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0));
    const end = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999));
    return { start, end };
  }

  const str = String(value).split('T')[0];
  const parts = str.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const start = new Date(Date.UTC(y, m, d, 0, 0, 0, 0));
    const end = new Date(Date.UTC(y, m, d, 23, 59, 59, 999));
    return { start, end };
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  const start = new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 0, 0, 0, 0));
  const end = new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate(), 23, 59, 59, 999));
  return { start, end };
};

const normalizeToUtcMidnight = (value) => {
  const range = parseDayRange(value);
  return range ? range.start : new Date();
};

exports.markAttendance = async (req, res) => {
  try {
    const { date, department, records } = req.body;

    if (!date || !department || !records || !Array.isArray(records)) {
      return res.status(400).json({ message: 'Date, department, and student records are required' });
    }

    const attendanceDate = normalizeToUtcMidnight(date);
    const dayRange = parseDayRange(date);
    const results = [];

    for (const record of records) {
      const { student, status, remarks } = record;

      // Look for existing record for this student on that day to update cleanly
      let attendance = await Attendance.findOne({
        student,
        date: { $gte: dayRange.start, $lte: dayRange.end },
      });

      if (attendance) {
        attendance.department = department;
        attendance.status = status || 'present';
        attendance.remarks = remarks || '';
        attendance.markedBy = req.user._id;
        attendance.date = attendanceDate;
        await attendance.save();
      } else {
        attendance = await Attendance.create({
          student,
          department,
          date: attendanceDate,
          status: status || 'present',
          remarks: remarks || '',
          markedBy: req.user._id,
        });
      }
      results.push(attendance);
    }

    return res.status(200).json({
      message: 'Attendance saved successfully',
      count: results.length,
      data: results,
    });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAttendance = async (req, res) => {
  try {
    const { date, startDate, endDate, department, student, search, status, page, limit } = req.query;
    const query = {};

    // Role check: if student, only show own records
    if (req.user.role === 'student') {
      query.student = req.user._id;
    } else if (student) {
      query.student = student;
    }

    if (department) {
      query.department = department;
    }

    if (status) {
      query.status = status;
    }

    if (date) {
      const range = parseDayRange(date);
      if (range) {
        query.date = { $gte: range.start, $lte: range.end };
      }
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) {
        const sRange = parseDayRange(startDate);
        if (sRange) query.date.$gte = sRange.start;
      }
      if (endDate) {
        const eRange = parseDayRange(endDate);
        if (eRange) query.date.$lte = eRange.end;
      }
    }

    if (search && req.user.role !== 'student') {
      const matched = await User.find({
        role: 'student',
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { enrollmentNo: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
        ],
      }).select('_id');
      const studentIds = matched.map((s) => s._id);
      if (query.student) {
        query.student = { $in: studentIds.filter((id) => id.toString() === query.student.toString()) };
      } else {
        query.student = { $in: studentIds };
      }
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    if (pageNum > 0 && limitNum > 0) {
      const total = await Attendance.countDocuments(query);
      const records = await Attendance.find(query)
        .populate('student', 'name enrollmentNo email')
        .populate('department', 'name code')
        .populate('markedBy', 'name email')
        .sort({ date: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum);

      return res.json({
        records,
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
      });
    }

    const records = await Attendance.find(query)
      .populate('student', 'name enrollmentNo email')
      .populate('department', 'name code')
      .populate('markedBy', 'name email')
      .sort({ date: -1 });

    return res.json(records);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getAttendanceReport = async (req, res) => {
  try {
    const { department, startDate, endDate, range } = req.query;

    if (range === 'last7days') {
      const today = new Date();
      const last7Days = [];

      for (let i = 6; i >= 0; i--) {
        const d = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - i, 0, 0, 0, 0));
        const dayStart = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0));
        const dayEnd = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));

        const match = { date: { $gte: dayStart, $lte: dayEnd } };
        if (department) {
          match.department = new mongoose.Types.ObjectId(department);
        }
        if (req.user.role === 'student') {
          match.student = req.user._id;
        }

        const dayRecords = await Attendance.find(match);
        const presentCount = dayRecords.filter((r) => r.status === 'present').length;
        const lateCount = dayRecords.filter((r) => r.status === 'late').length;
        const absentCount = dayRecords.filter((r) => r.status === 'absent').length;
        const total = dayRecords.length;

        const dateStr = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
        last7Days.push({
          date: dateStr,
          percentage: total > 0 ? Number((((presentCount + (lateCount * 0.5)) / total) * 100).toFixed(1)) : 0,
          total,
          present: presentCount,
          late: lateCount,
          absent: absentCount,
        });
      }

      return res.json(last7Days);
    }

    const matchStage = {};
    if (department) {
      matchStage.department = new mongoose.Types.ObjectId(department);
    }
    if (req.user.role === 'student') {
      matchStage.student = req.user._id;
    }

    if (startDate || endDate) {
      matchStage.date = {};
      if (startDate) {
        const s = parseDayRange(startDate);
        if (s) matchStage.date.$gte = s.start;
      }
      if (endDate) {
        const e = parseDayRange(endDate);
        if (e) matchStage.date.$lte = e.end;
      }
    }

    const records = await Attendance.find(matchStage)
      .populate('student', 'name enrollmentNo')
      .populate('department', 'name code');

    let totalRecords = records.length;
    let presentCount = 0;
    let absentCount = 0;
    let lateCount = 0;

    const studentBreakdown = {};
    const departmentBreakdown = {};

    records.forEach((record) => {
      if (record.status === 'present') presentCount++;
      if (record.status === 'absent') absentCount++;
      if (record.status === 'late') lateCount++;

      const studentId = record.student ? record.student._id.toString() : 'unknown';
      const studentName = record.student ? record.student.name : 'Unknown';
      const enrollmentNo = record.student ? record.student.enrollmentNo : 'N/A';

      if (!studentBreakdown[studentId]) {
        studentBreakdown[studentId] = {
          _id: studentId,
          name: studentName,
          enrollmentNo,
          total: 0,
          present: 0,
          absent: 0,
          late: 0,
        };
      }
      studentBreakdown[studentId].total++;
      if (record.status === 'present') studentBreakdown[studentId].present++;
      if (record.status === 'absent') studentBreakdown[studentId].absent++;
      if (record.status === 'late') studentBreakdown[studentId].late++;

      const deptId = record.department ? record.department._id.toString() : 'unknown';
      const deptName = record.department ? record.department.name : 'Unknown';

      if (!departmentBreakdown[deptId]) {
        departmentBreakdown[deptId] = {
          departmentName: deptName,
          present: 0,
          absent: 0,
          late: 0,
          total: 0,
        };
      }
      departmentBreakdown[deptId].total++;
      if (record.status === 'present') departmentBreakdown[deptId].present++;
      if (record.status === 'absent') departmentBreakdown[deptId].absent++;
      if (record.status === 'late') departmentBreakdown[deptId].late++;
    });

    const studentList = Object.values(studentBreakdown).map((s) => ({
      ...s,
      percentage: s.total > 0 ? Number((((s.present + (s.late * 0.5)) / s.total) * 100).toFixed(1)) : 0,
    }));

    const departmentChart = Object.values(departmentBreakdown);

    const summary = {
      totalRecords,
      presentCount,
      absentCount,
      lateCount,
      presentPercent: totalRecords > 0 ? Number(((presentCount / totalRecords) * 100).toFixed(1)) : 0,
      absentPercent: totalRecords > 0 ? Number(((absentCount / totalRecords) * 100).toFixed(1)) : 0,
      latePercent: totalRecords > 0 ? Number(((lateCount / totalRecords) * 100).toFixed(1)) : 0,
      attendancePercentage:
        totalRecords > 0 ? Number((((presentCount + (lateCount * 0.5)) / totalRecords) * 100).toFixed(1)) : 0,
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
    )
      .populate('student', 'name enrollmentNo email')
      .populate('department', 'name code')
      .populate('markedBy', 'name email');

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
