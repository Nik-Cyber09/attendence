const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const dns = require('dns');

dotenv.config();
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

    // Use plain text passwords here; the User schema pre-save hook hashes them automatically.
    const adminPassword = 'admin123';
    const defaultPassword = 'password123';

    // 4. Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@erp.com',
      password: adminPassword,
      role: 'admin'
    });

    // 5. Create teachers
    const teachers = await User.insertMany([
      { name: 'CS Teacher', email: 'csteacher@erp.com', password: defaultPassword, role: 'teacher', department: csDept._id },
      { name: 'EC Teacher', email: 'ecteacher@erp.com', password: defaultPassword, role: 'teacher', department: ecDept._id }
    ]);

    // 6. Create students (2 per dept)
    const students = await User.insertMany([
      { name: 'Student CS 1', email: 'scs1@erp.com', password: defaultPassword, role: 'student', department: csDept._id, enrollmentNo: 'CS001' },
      { name: 'Student CS 2', email: 'scs2@erp.com', password: defaultPassword, role: 'student', department: csDept._id, enrollmentNo: 'CS002' },
      { name: 'Student EC 1', email: 'sec1@erp.com', password: defaultPassword, role: 'student', department: ecDept._id, enrollmentNo: 'EC001' },
      { name: 'Student EC 2', email: 'sec2@erp.com', password: defaultPassword, role: 'student', department: ecDept._id, enrollmentNo: 'EC002' },
      { name: 'Student ME 1', email: 'sme1@erp.com', password: defaultPassword, role: 'student', department: meDept._id, enrollmentNo: 'ME001' },
      { name: 'Student ME 2', email: 'sme2@erp.com', password: defaultPassword, role: 'student', department: meDept._id, enrollmentNo: 'ME002' }
    ]);

    // 7. Create 30 days of sample attendance
    const attendanceRecords = [];
    const statuses = ['present', 'absent', 'late'];
    const now = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      
      students.forEach(student => {
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        attendanceRecords.push({
          student: student._id,
          department: student.department,
          date: date,
          status: randomStatus,
          markedBy: adminUser._id
        });
      });
    }

    await Attendance.insertMany(attendanceRecords);
    
    console.log(`Successfully seeded:`);
    console.log(`- 3 Departments`);
    console.log(`- 1 Admin`);
    console.log(`- 2 Teachers`);
    console.log(`- 6 Students`);
    console.log(`- ${attendanceRecords.length} Attendance Records`);

    process.exit(0);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

seedDB();
