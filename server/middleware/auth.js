const jwt = require('jsonwebtoken');
const User = require('../models/User');

const attachUserIfTokenValid = async (req) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }

  try {
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return false;
    }

    req.user = user;
    return true;
  } catch (error) {
    return false;
  }
};

const protect = async (req, res, next) => {
  const hasValidToken = await attachUserIfTokenValid(req);

  if (!hasValidToken) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }

  return next();
};

const optionalProtect = async (req, res, next) => {
  await attachUserIfTokenValid(req);
  return next();
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized for this role' });
    }
    return next();
  };
};

module.exports = { protect, optionalProtect, authorize };
