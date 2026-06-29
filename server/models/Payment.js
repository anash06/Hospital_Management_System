const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    patientId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    appointmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    doctorId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor' },
    amount:        { type: Number, required: true },
    currency:      { type: String, default: 'inr' },
    paymentStatus: { type: String, enum: ['pending','completed','failed','refunded'], default: 'pending' },
    paymentMethod: { type: String, enum: ['cash','online','insurance'], default: 'cash' },
    transactionId: { type: String },
    invoiceNumber: { type: String, unique: true },
    description:   { type: String },
    refundAmount:  { type: Number, default: 0 },
    refundReason:  { type: String },
  },
  { timestamps: true }
);

paymentSchema.pre('save', function (next) {
  if (!this.invoiceNumber) {
    this.invoiceNumber = 'INV-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }
  next();
});

module.exports = mongoose.model('Payment', paymentSchema);
