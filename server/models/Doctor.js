const mongoose = require('mongoose');

const availabilitySchema = new mongoose.Schema({
  day: { type: String, enum: ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'] },
  startTime: String,
  endTime: String,
  isAvailable: { type: Boolean, default: true },
});

const doctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    specialization: { type: String, required: true },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    qualification: [{ degree: String, institution: String, year: Number }],
    experience: { type: Number, default: 0 },
    consultationFee: { type: Number, default: 0 },
    availability: [availabilitySchema],
    bio: { type: String },
    rating: { type: Number, default: 0 },
    totalRatings: { type: Number, default: 0 },
    isApproved: { type: Boolean, default: true },
    registrationNumber: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Doctor', doctorSchema);
