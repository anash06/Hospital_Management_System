const Department = require('../models/Department');
const Doctor = require('../models/Doctor');

exports.getAllDepartments = async (req, res) => {
  try {
    const departments = await Department.find({ isActive: true }).populate({ path: 'headDoctor', populate: { path: 'userId', select: 'name profileImage' } });
    // Add doctor count
    const result = await Promise.all(departments.map(async (dept) => {
      const doctorCount = await Doctor.countDocuments({ department: dept._id });
      return { ...dept.toObject(), doctorCount };
    }));
    res.json({ success: true, departments: result });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getDepartment = async (req, res) => {
  try {
    const department = await Department.findById(req.params.id).populate({ path: 'headDoctor', populate: { path: 'userId', select: 'name profileImage' } });
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    const doctors = await Doctor.find({ department: department._id }).populate('userId', '-password');
    res.json({ success: true, department, doctors });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.createDepartment = async (req, res) => {
  try {
    const { name, description, icon, headDoctor } = req.body;
    const existing = await Department.findOne({ name });
    if (existing) return res.status(400).json({ success: false, message: 'Department already exists' });
    const department = await Department.create({ name, description, icon, headDoctor });
    res.status(201).json({ success: true, department });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, department });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteDepartment = async (req, res) => {
  try {
    const department = await Department.findByIdAndDelete(req.params.id);
    if (!department) return res.status(404).json({ success: false, message: 'Department not found' });
    res.json({ success: true, message: 'Department deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
