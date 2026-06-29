const Staff = require('../models/Staff');
const Department = require('../models/Department');
const { saveBase64Image } = require('../utils/fileUpload');

// @desc Get all staff members (with search & filtering & pagination)
exports.getAllStaff = async (req, res) => {
  try {
    const { department, role, search, page = 1, limit = 10 } = req.query;

    const staffQuery = {};
    if (department) staffQuery.department = department;
    if (role) staffQuery.role = role;
    if (search) {
      staffQuery.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ];
    }

    const total = await Staff.countDocuments(staffQuery);
    const staffList = await Staff.find(staffQuery)
      .populate('department')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      success: true,
      staff: staffList,
      total,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single staff member
exports.getStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id).populate('department');
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });
    res.json({ success: true, staff });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Add staff member (admin only)
exports.addStaff = async (req, res) => {
  try {
    const { name, email, phone, role, department, salary, joiningDate, status, profileImage } = req.body;

    const existing = await Staff.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email already registered for a staff member' });
    }

    // Save profile image locally if provided
    let localImagePath = '';
    if (profileImage) {
      localImagePath = saveBase64Image(profileImage);
    }

    // Create staff profile directly (no User account creation)
    const staff = await Staff.create({
      name,
      email,
      phone,
      role,
      department: department || null,
      salary: salary || 0,
      joiningDate: joiningDate || Date.now(),
      status: status || 'Active',
      profileImage: localImagePath,
    });

    const populated = await Staff.findById(staff._id).populate('department');
    res.status(201).json({ success: true, staff: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update staff member (admin only)
exports.updateStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });

    const { name, email, phone, role, department, salary, joiningDate, status, profileImage } = req.body;

    if (email && email.toLowerCase() !== staff.email.toLowerCase()) {
      const existing = await Staff.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Email already in use by another staff member' });
      }
    }

    // Save profile image locally if provided
    let localImagePath = staff.profileImage;
    if (profileImage !== undefined) {
      localImagePath = profileImage ? saveBase64Image(profileImage) : '';
    }

    // Update staff profile directly
    Object.assign(staff, {
      name,
      email,
      phone,
      role,
      department: department || null,
      salary: salary || 0,
      joiningDate: joiningDate || staff.joiningDate,
      status: status || 'Active',
      profileImage: localImagePath,
    });

    await staff.save();

    const updated = await Staff.findById(staff._id).populate('department');
    res.json({ success: true, staff: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete staff member (admin only)
exports.deleteStaff = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id);
    if (!staff) return res.status(404).json({ success: false, message: 'Staff member not found' });

    await Staff.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Staff member deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
