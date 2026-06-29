const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Department = require('../models/Department');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const { saveBase64Image } = require('../utils/fileUpload');

// @desc Get all doctors
exports.getAllDoctors = async (req, res) => {
  try {
    const { department, search, page = 1, limit = 10 } = req.query;
    const userQuery = {};
    if (search) userQuery.$or = [{ name: new RegExp(search, 'i') }];

    const doctorQuery = {};
    if (department) doctorQuery.department = department;

    const doctors = await Doctor.find(doctorQuery)
      .populate({ path: 'userId', match: userQuery, select: '-password' })
      .populate('department')
      .sort({ createdAt: -1 });

    const filtered = doctors.filter((d) => d.userId !== null);
    const total = filtered.length;
    const paginated = filtered.slice((page - 1) * limit, page * limit);

    res.json({ success: true, doctors: paginated, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get single doctor
exports.getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate('userId', '-password').populate('department');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, doctor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Add doctor (admin)
exports.addDoctor = async (req, res) => {
  try {
    const { name, email, password, phone, specialization, department, experience, consultationFee, bio, qualification, profileImage } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ success: false, message: 'Email already registered' });

    // Save profile image locally if provided
    let localImagePath = '';
    if (profileImage) {
      localImagePath = saveBase64Image(profileImage);
    }

    const user = await User.create({ name, email, password, phone, role: 'doctor', profileImage: localImagePath });
    const doctor = await Doctor.create({
      userId: user._id,
      specialization,
      department,
      experience,
      consultationFee,
      bio,
      qualification: qualification ? JSON.parse(qualification) : [],
    });

    const populated = await Doctor.findById(doctor._id).populate('userId', '-password').populate('department');
    res.status(201).json({ success: true, doctor: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update doctor
exports.updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const { name, phone, specialization, department, experience, consultationFee, bio, qualification, availability, profileImage } = req.body;

    // Save profile image locally if provided
    let localImagePath = undefined;
    if (profileImage !== undefined) {
      localImagePath = profileImage ? saveBase64Image(profileImage) : '';
    }

    const userUpdate = { name, phone };
    if (localImagePath !== undefined) {
      userUpdate.profileImage = localImagePath;
    }

    await User.findByIdAndUpdate(doctor.userId, userUpdate, { new: true, runValidators: true });
    Object.assign(doctor, { specialization, department, experience, consultationFee, bio });
    if (qualification) doctor.qualification = JSON.parse(qualification);
    if (availability) doctor.availability = JSON.parse(availability);

    await doctor.save();
    const updated = await Doctor.findById(doctor._id).populate('userId', '-password').populate('department');
    res.json({ success: true, doctor: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete doctor
exports.deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    await User.findByIdAndDelete(doctor.userId);
    await Doctor.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update doctor profile (doctor self)
exports.updateProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor profile not found' });

    const { name, phone, bio, experience, consultationFee, qualification, availability } = req.body;
    await User.findByIdAndUpdate(req.user._id, { name, phone }, { new: true });
    if (bio !== undefined) doctor.bio = bio;
    if (experience !== undefined) doctor.experience = experience;
    if (consultationFee !== undefined) doctor.consultationFee = consultationFee;
    if (qualification) doctor.qualification = JSON.parse(qualification);
    if (availability) doctor.availability = JSON.parse(availability);
    await doctor.save();

    const updated = await Doctor.findById(doctor._id).populate('userId', '-password').populate('department');
    res.json({ success: true, doctor: updated });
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

// @desc Get doctor availability + booked slots for a specific date
exports.getDoctorAvailability = async (req, res) => {
  try {
    const { date } = req.query;
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    // Get day name from the selected date
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const dayName = dayNames[new Date(date).getDay()];

    // Find doctor's availability for this day
    const dayAvailability = doctor.availability?.find(
      a => a.day === dayName && a.isAvailable
    );

    if (!dayAvailability) {
      return res.json({ success: true, available: false, dayName, slots: [], bookedSlots: [] });
    }

    // Generate 30-min slots between start and end time
    const generateSlots = (start, end) => {
      const slots = [];
      const [sh, sm] = start.split(':').map(Number);
      const [eh, em] = end.split(':').map(Number);
      let cur = sh * 60 + sm;
      const endMin = eh * 60 + em;
      while (cur < endMin) {
        const h = Math.floor(cur / 60);
        const m = cur % 60;
        const ampm = h >= 12 ? 'PM' : 'AM';
        const dh = h > 12 ? h - 12 : h === 0 ? 12 : h;
        slots.push(`${String(dh).padStart(2,'0')}:${String(m).padStart(2,'0')} ${ampm}`);
        cur += 30;
      }
      return slots;
    };

    const allSlots = generateSlots(dayAvailability.startTime, dayAvailability.endTime);

    // Get already booked slots for this date
    const start = new Date(date); start.setHours(0,0,0,0);
    const end   = new Date(date); end.setHours(23,59,59,999);
    const booked = await Appointment.find({
      doctorId: doctor._id,
      appointmentDate: { $gte: start, $lte: end },
      status: { $nin: ['rejected','cancelled'] },
    }).select('timeSlot');

    const bookedSlots = booked.map(b => b.timeSlot);

    res.json({
      success: true,
      available: true,
      dayName,
      startTime: dayAvailability.startTime,
      endTime:   dayAvailability.endTime,
      slots:     allSlots,
      bookedSlots,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get available days for a doctor (for calendar highlighting)
exports.getDoctorAvailableDays = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    const availableDays = (doctor.availability || [])
      .filter(a => a.isAvailable)
      .map(a => a.day);
    res.json({ success: true, availableDays, availability: doctor.availability || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get doctor dashboard stats
exports.getDoctorDashboard = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const today = new Date(); today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);

    const [todayAppointments, totalPatients, upcomingAppointments] = await Promise.all([
      Appointment.countDocuments({ doctorId: doctor._id, appointmentDate: { $gte: today, $lt: tomorrow } }),
      Appointment.distinct('patientId', { doctorId: doctor._id }),
      Appointment.find({ doctorId: doctor._id, appointmentDate: { $gte: new Date() }, status: { $in: ['pending', 'approved'] } })
        .sort({ appointmentDate: 1 }).limit(5)
        .populate({ path: 'patientId', populate: { path: 'userId', select: 'name profileImage' } }),
    ]);

    res.json({ success: true, stats: { todayAppointments, totalPatients: totalPatients.length, upcomingAppointments: upcomingAppointments.length }, upcomingAppointments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
