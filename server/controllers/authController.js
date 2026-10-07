const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  department: user.department,
  enrollmentNo: user.enrollmentNo,
  phone: user.phone,
});

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, department, enrollmentNo, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    if (role && (role === 'admin' || role === 'teacher') && (!req.user || req.user.role !== 'admin')) {
      return res.status(403).json({ message: 'Not authorized to register this role' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'student',
      department,
      enrollmentNo,
      phone,
    });

    if (user) {
      return res.status(201).json({
        token: generateToken(user._id),
        user: sanitizeUser(user),
      });
    }

    return res.status(400).json({ message: 'Invalid user data' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email: String(email).toLowerCase() }).select('+password');

    if (user && (await user.matchPassword(password))) {
      return res.json({
        token: generateToken(user._id),
        user: sanitizeUser(user),
      });
    }

    return res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id || req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};
