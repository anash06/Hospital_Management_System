const User = require('../models/User');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const { saveBase64Image } = require('../utils/fileUpload');

// @desc Get all patients
exports.getAllPatients = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const userQuery = { role: 'patient' };
    if (search) userQuery.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];

    const users = await User.find(userQuery).select('-password');
    const userIds = users.map((u) => u._id);
    const total = await Patient.countDocuments({ userId: { $in: userIds } });
    const patients = await Patient.find({ userId: { $in: userIds } })
      .populate('userId', '-password')
      .limit(limit * 1).skip((page - 1) * limit).sort({ createdAt: -1 });

    res.json({ success: true, patients, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single patient
exports.getPatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id).populate('userId', '-password');
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
    res.json({ success: true, patient });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update patient profile
exports.updateProfile = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const { name, phone, age, gender, bloodGroup, address, emergencyContact, allergies, chronicConditions } = req.body;
    await User.findByIdAndUpdate(req.user._id, { name, phone }, { new: true });
    Object.assign(patient, { age, gender, bloodGroup, address, emergencyContact, allergies, chronicConditions });
    await patient.save();

    const updated = await Patient.findById(patient._id).populate('userId', '-password');
    res.json({ success: true, patient: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get patient dashboard
exports.getPatientDashboard = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const [upcomingAppointments, prescriptions, recentAppointments] = await Promise.all([
      Appointment.find({ patientId: patient._id, appointmentDate: { $gte: new Date() }, status: { $in: ['pending', 'approved'] } })
        .sort({ appointmentDate: 1 }).limit(5)
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name profileImage' } }),
      Prescription.find({ patientId: patient._id }).sort({ createdAt: -1 }).limit(5)
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } }),
      Appointment.find({ patientId: patient._id }).sort({ createdAt: -1 }).limit(10)
        .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } }),
    ]);

    res.json({ success: true, upcomingAppointments, prescriptions, recentAppointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get patient medical history
exports.getMedicalHistory = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const prescriptions = await Prescription.find({ patientId: patient._id })
      .sort({ createdAt: -1 })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
      .populate('appointmentId');

    res.json({ success: true, prescriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Upload profile picture
exports.uploadProfilePicture = async (req, res) => {
  try {
    const { profileImage } = req.body;
    if (!profileImage) return res.status(400).json({ success: false, message: 'No image data provided' });

    // Save image locally and write path to DB
    const localImagePath = saveBase64Image(profileImage);
    const user = await User.findByIdAndUpdate(req.user._id, { profileImage: localImagePath }, { new: true }).select('-password');
    res.json({ success: true, profileImage: user.profileImage, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update patient details (admin or doctor)
exports.updatePatientDetails = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });

    const { name, phone, age, gender, bloodGroup, allergies, chronicConditions, address } = req.body;

    // Update user properties
    await User.findByIdAndUpdate(patient.userId, { name, phone }, { new: true, runValidators: true });

    // Parse array variables robustly
    const cleanAllergies = typeof allergies === 'string'
      ? allergies.split(',').map((a) => a.trim()).filter(Boolean)
      : Array.isArray(allergies) ? allergies : patient.allergies;

    const cleanConditions = typeof chronicConditions === 'string'
      ? chronicConditions.split(',').map((c) => c.trim()).filter(Boolean)
      : Array.isArray(chronicConditions) ? chronicConditions : patient.chronicConditions;

    // Update patient properties
    Object.assign(patient, {
      age: age !== undefined ? Number(age) : patient.age,
      gender: gender !== undefined ? gender : patient.gender,
      bloodGroup: bloodGroup !== undefined ? bloodGroup : patient.bloodGroup,
      allergies: cleanAllergies,
      chronicConditions: cleanConditions,
      address: address ? { ...patient.address, ...address } : patient.address,
    });

    await patient.save();
    const updated = await Patient.findById(patient._id).populate('userId', '-password');
    res.json({ success: true, patient: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
