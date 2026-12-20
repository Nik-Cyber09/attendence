const mongoose = require('mongoose');
const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const dns = require('dns');

dotenv.config({ path: path.join(__dirname, '.env') });
dns.setServers(['8.8.8.8', '8.8.4.4']);

// Assuming models are defined in these paths
const User = require('./models/User');
const Department = require('./models/Department');
const Attendance = require('./models/Attendance');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // 2. Clear collections
    await User.deleteMany();
    await Department.deleteMany();
    await Attendance.deleteMany();
    console.log('Cleared existing data');

    // 3. Create departments
    const depts = await Department.insertMany([
      { name: 'Computer Science', code: 'CS', description: 'CS Dept' },
      { name: 'Electronics', code: 'EC', description: 'EC Dept' },
      { name: 'Mechanical', code: 'ME', description: 'ME Dept' }
    ]);
    const [csDept, ecDept, meDept] = depts;

    const adminPassword = 'admin123';
    const defaultPassword = 'password123';
    const defaultPasswordHash = await bcrypt.hash(defaultPassword, 10);

    // 4. Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@erp.com',
      password: adminPassword,
      role: 'admin'
    });

    // 5. Create teachers
    const teachers = await User.insertMany([
      { name: 'CS Teacher', email: 'csteacher@erp.com', password: defaultPasswordHash, role: 'teacher', department: csDept._id },
      { name: 'EC Teacher', email: 'ecteacher@erp.com', password: defaultPasswordHash, role: 'teacher', department: ecDept._id }
    ]);

    // 6. Create students (2 per dept)
    const students = await User.insertMany([
      { name: 'Student CS 1', email: 'scs1@erp.com', password: defaultPasswordHash, role: 'student', department: csDept._id, enrollmentNo: 'CS001', phone: '9876543210' },
      { name: 'Student CS 2', email: 'scs2@erp.com', password: defaultPasswordHash, role: 'student', department: csDept._id, enrollmentNo: 'CS002', phone: '9876543211' },
      { name: 'Student EC 1', email: 'sec1@erp.com', password: defaultPasswordHash, role: 'student', department: ecDept._id, enrollmentNo: 'EC001', phone: '9876543212' },
      { name: 'Student EC 2', email: 'sec2@erp.com', password: defaultPasswordHash, role: 'student', department: ecDept._id, enrollmentNo: 'EC002', phone: '9876543213' },
      { name: 'Student ME 1', email: 'sme1@erp.com', password: defaultPasswordHash, role: 'student', department: meDept._id, enrollmentNo: 'ME001', phone: '9876543214' },
      { name: 'Student ME 2', email: 'sme2@erp.com', password: defaultPasswordHash, role: 'student', department: meDept._id, enrollmentNo: 'ME002', phone: '9876543215' }
    ]);

    // 7. Create 30 days of sample attendance (normalized to UTC midnight)
    const attendanceRecords = [];
    // Weighted distribution: 75% present, 15% late, 10% absent
    const statusPool = [
      'present', 'present', 'present', 'present', 'present', 'present', 'present', 'present',
      'late', 'late',
      'absent'
    ];
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      // Create UTC midnight for day
      const recordDate = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() - i, 0, 0, 0, 0));
      
      students.forEach(student => {
        const randomStatus = statusPool[Math.floor(Math.random() * statusPool.length)];
        attendanceRecords.push({
          student: student._id,
          department: student.department,
          date: recordDate,
          status: randomStatus,
          remarks: randomStatus === 'late' ? 'Traffic delay' : (randomStatus === 'absent' ? 'Sick leave' : ''),
          markedBy: adminUser._id
        });
      });
    }

    await Attendance.insertMany(attendanceRecords);
    
    console.log(`Successfully seeded:`);
    console.log(`- 3 Departments`);
    console.log(`- 1 Admin (admin@erp.com / admin123)`);
    console.log(`- 2 Teachers (csteacher@erp.com, ecteacher@erp.com / password123)`);
    console.log(`- 6 Students (scs1@erp.com, etc. / password123)`);
    console.log(`- ${attendanceRecords.length} Attendance Records (Normalized UTC Dates)`);

    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
