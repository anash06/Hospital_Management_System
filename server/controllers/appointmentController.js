const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Notification = require('../models/Notification');
const sendEmail = require('../utils/sendEmail');
const { createNotification } = require('../services/notificationService');
const { appointmentConfirmEmail, appointmentStatusEmail } = require('../services/emailTemplates');

// @desc Get all appointments
exports.getAllAppointments = async (req, res) => {
  try {
    const { status, doctorId, patientId, date, page = 1, limit = 10 } = req.query;
    const query = {};
    if (status) query.status = status;
    if (doctorId) query.doctorId = doctorId;
    if (patientId) query.patientId = patientId;
    if (date) {
      const start = new Date(date); start.setHours(0, 0, 0, 0);
      const end = new Date(date); end.setHours(23, 59, 59, 999);
      query.appointmentDate = { $gte: start, $lte: end };
    }

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email profileImage phone' } })
      .populate({ path: 'doctorId', populate: [{ path: 'userId', select: 'name email profileImage' }, { path: 'department', select: 'name' }] })
      .sort({ appointmentDate: -1 }).limit(limit * 1).skip((page - 1) * limit);

    res.json({ success: true, appointments, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Book appointment (patient)
exports.bookAppointment = async (req, res) => {
  try {
    const { doctorId, appointmentDate, timeSlot, symptoms, notes, type } = req.body;
    const patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) return res.status(404).json({ success: false, message: 'Patient profile not found' });

    const doctor = await Doctor.findById(doctorId).populate('userId', 'name email');
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    // Check slot availability
    const existing = await Appointment.findOne({ doctorId, appointmentDate: new Date(appointmentDate), timeSlot, status: { $nin: ['rejected', 'cancelled'] } });
    if (existing) return res.status(400).json({ success: false, message: 'This time slot is already booked' });

    const appointment = await Appointment.create({ patientId: patient._id, doctorId, appointmentDate, timeSlot, symptoms, notes, type });

    // Create notification for doctor
    const io = req.app.get('io');
    await createNotification(io, {
      userId: doctor.userId._id,
      title: 'New Appointment Request',
      message: `${req.user.name} booked an appointment for ${new Date(appointmentDate).toDateString()} at ${timeSlot}`,
      type: 'appointment',
      link: `/doctor/appointments`,
    });

    // Send confirmation email to patient (non-blocking)
    sendEmail({
      to: req.user.email,
      subject: 'Appointment Booked – HMS Hospital',
      html: appointmentConfirmEmail(req.user.name, doctor.userId.name, appointmentDate, timeSlot, type || 'in-person'),
    }).catch(() => {});

    const populated = await Appointment.findById(appointment._id)
      .populate({ path: 'doctorId', populate: [{ path: 'userId', select: 'name' }, { path: 'department', select: 'name' }] })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name' } });

    res.status(201).json({ success: true, appointment: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update appointment status
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status, cancelReason, followUpDate } = req.body;
    const appointment = await Appointment.findById(req.params.id)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } })
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name email' } });

    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    appointment.status = status;
    if (cancelReason) appointment.cancelReason = cancelReason;
    if (followUpDate) appointment.followUpDate = followUpDate;
    await appointment.save();

    // Notify patient
    const patientUserId = appointment.patientId.userId._id;
    const patientEmail = appointment.patientId.userId.email;
    const io = req.app.get('io');

    await createNotification(io, {
      userId: patientUserId,
      title: 'Appointment Update',
      message: `Your appointment on ${new Date(appointment.appointmentDate).toDateString()} has been ${status}.`,
      type: 'appointment',
    });

    // Email notification (non-blocking)
    if (patientEmail) {
      sendEmail({
        to: patientEmail,
        subject: `Appointment ${status} – HMS Hospital`,
        html: appointmentStatusEmail(
          appointment.patientId.userId.name, status,
          appointment.doctorId.userId.name, appointment.appointmentDate
        ),
      }).catch(() => {});
    }

    res.json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get my appointments (patient/doctor)
exports.getMyAppointments = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    let query = {};

    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ userId: req.user._id });
      if (!patient) return res.status(404).json({ success: false, message: 'Patient not found' });
      query.patientId = patient._id;
    } else if (req.user.role === 'doctor') {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
      query.doctorId = doctor._id;
    }
    if (status) query.status = status;

    const total = await Appointment.countDocuments(query);
    const appointments = await Appointment.find(query)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email profileImage phone' } })
      .populate({ path: 'doctorId', populate: [{ path: 'userId', select: 'name email profileImage' }, { path: 'department', select: 'name' }] })
      .sort({ appointmentDate: -1 }).limit(limit * 1).skip((page - 1) * limit);

    res.json({ success: true, appointments, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Reschedule appointment
exports.rescheduleAppointment = async (req, res) => {
  try {
    const { appointmentDate, timeSlot } = req.body;
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    appointment.appointmentDate = appointmentDate;
    appointment.timeSlot = timeSlot;
    appointment.status = 'rescheduled';
    await appointment.save();

    res.json({ success: true, appointment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
