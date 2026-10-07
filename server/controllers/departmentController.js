const Department = require('../models/Department');
const User = require('../models/User');

exports.getDepartments = async (req, res) => {
  try {
    const departments = await Department.find().sort('name');
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.getDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.createDepartment = async (req, res) => {
  try {
    const { name, code, description } = req.body;
    const department = await Department.create({ name, code, description });
    res.status(201).json(department);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const { name, code, description } = req.body;
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { name, code, description },
      { new: true, runValidators: true }
    );
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }
    res.json(department);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const departmentId = req.params.id;
    
    // Check if students exist in this department
    const usersInDepartment = await User.countDocuments({ department: departmentId });
    if (usersInDepartment > 0) {
      return res.status(400).json({ message: `Cannot delete department. ${usersInDepartment} users belong to it.` });
    }

    const department = await Department.findByIdAndDelete(departmentId);
    if (!department) {
      return res.status(404).json({ message: 'Department not found' });
    }
    
    res.json({ message: 'Department removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
