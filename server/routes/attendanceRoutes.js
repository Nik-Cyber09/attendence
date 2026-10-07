const express = require('express');
const router = express.Router();
const { 
  markAttendance, 
  getAttendance, 
  getAttendanceReport, 
  updateAttendance, 
  deleteAttendance 
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/report')
  .get(getAttendanceReport);

router.route('/')
  .get(getAttendance)
  .post(authorize('admin', 'teacher'), markAttendance);

router.route('/:id')
  .put(authorize('admin', 'teacher'), updateAttendance)
  .delete(authorize('admin', 'teacher'), deleteAttendance);

module.exports = router;
