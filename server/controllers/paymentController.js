const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Payment = require('../models/Payment');
const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');

exports.createPaymentIntent = async (req, res) => {
  try {
    const { appointmentId, amount } = req.body;
    const patient = await Patient.findOne({ userId: req.user._id });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // paise/cents
      currency: 'inr',
      metadata: { appointmentId: appointmentId?.toString(), patientId: patient?._id?.toString() },
    });

    const payment = await Payment.create({
      patientId: patient._id,
      appointmentId,
      amount,
      stripePaymentIntentId: paymentIntent.id,
      paymentStatus: 'pending',
      description: `Appointment payment`,
    });

    res.json({ success: true, clientSecret: paymentIntent.client_secret, paymentId: payment._id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.confirmPayment = async (req, res) => {
  try {
    const { paymentIntentId } = req.body;
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    const payment = await Payment.findOneAndUpdate(
      { stripePaymentIntentId: paymentIntentId },
      { paymentStatus: paymentIntent.status === 'succeeded' ? 'completed' : 'failed', transactionId: paymentIntentId },
      { new: true }
    );

    if (payment?.appointmentId && paymentIntent.status === 'succeeded') {
      await Appointment.findByIdAndUpdate(payment.appointmentId, { paymentStatus: 'paid', paymentId: payment._id });
    }

    res.json({ success: true, payment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPaymentHistory = async (req, res) => {
  try {
    const patient = await Patient.findOne({ userId: req.user._id });
    const payments = await Payment.find({ patientId: patient._id }).sort({ createdAt: -1 })
      .populate({ path: 'appointmentId', populate: { path: 'doctorId', populate: { path: 'userId', select: 'name' } } });
    res.json({ success: true, payments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllPayments = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const query = status ? { paymentStatus: status } : {};
    const total = await Payment.countDocuments(query);
    const payments = await Payment.find(query).sort({ createdAt: -1 }).limit(limit * 1).skip((page - 1) * limit)
      .populate({ path: 'patientId', populate: { path: 'userId', select: 'name email' } })
      .populate('appointmentId');
    res.json({ success: true, payments, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
