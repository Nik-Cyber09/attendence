const User = require('../models/User');
const Attendance = require('../models/Attendance');

exports.getUsers = async (req, res) => {
  try {
    const query = {};
    if (req.query.role) query.role = req.query.role;
    if (req.query.department) query.department = req.query.department;
    if (req.query.search) {
      const searchRegex = { $regex: req.query.search, $options: 'i' };
      query.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { enrollmentNo: searchRegex }
      ];
    }

    const users = await User.find(query)
      .populate('department')
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate('department').select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, department, enrollmentNo, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'student',
      department: department || undefined,
      enrollmentNo: enrollmentNo || undefined,
      phone: phone || undefined,
    });

    const populated = await User.findById(user._id).populate('department').select('-password');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { name, email, role, department, enrollmentNo, phone, password } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email.toLowerCase();
    if (role) user.role = role;
    user.department = department ? department : undefined;
    user.enrollmentNo = enrollmentNo !== undefined ? enrollmentNo : user.enrollmentNo;
    user.phone = phone !== undefined ? phone : user.phone;

    if (password && password.trim().length >= 6) {
      user.password = password; // will be hashed by pre('save') hook
    }

    await user.save();

    const updated = await User.findById(user._id).populate('department').select('-password');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await Attendance.deleteMany({ student: user._id });
    await user.deleteOne();

    res.json({ message: 'User and related attendance records removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

