const Prescription = require('../models/Prescription');
const Doctor = require('../models/Doctor');
const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');

exports.createPrescription = async (req, res) => {
  try {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    const { patientId, appointmentId, diagnosis, medicines, treatmentNotes, labTests, followUpDate } = req.body;
    const prescription = await Prescription.create({
      patientId, doctorId: doctor._id, appointmentId, diagnosis,
      medicines: typeof medicines === 'string' ? JSON.parse(medicines) : medicines,
      treatmentNotes, labTests, followUpDate,
    });

    // Update appointment diagnosis if linked
    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, { diagnosis, status: 'completed' });
    }

    const populated = await Prescription.findById(prescription._id)
      .populate({ path: 'doctorId', populate: { path: 'userId', select: 'name' } })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name' } });

    res.status(201).json({ success: true, prescription: populated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPrescriptionsByPatient = async (req, res) => {
  try {
    let patientId = req.params.patientId;
    if (req.user.role === 'patient') {
      const patient = await Patient.findOne({ userId: req.user._id });
      patientId = patient._id;
    }

    const prescriptions = await Prescription.find({ patientId })
      .sort({ createdAt: -1 })
      .populate({ path: 'doctorId', populate: [{ path: 'userId', select: 'name profileImage' }, { path: 'department', select: 'name' }] })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name' } });

    res.json({ success: true, prescriptions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate({ path: 'doctorId', populate: [{ path: 'userId', select: 'name profileImage' }, { path: 'department', select: 'name' }] })
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name phone' } })
      .populate('appointmentId');
    if (!prescription) return res.status(404).json({ success: false, message: 'Prescription not found' });
    res.json({ success: true, prescription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updatePrescription = async (req, res) => {
  try {
    const prescription = await Prescription.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!prescription) return res.status(404).json({ success: false, message: 'Prescription not found' });
    res.json({ success: true, prescription });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
