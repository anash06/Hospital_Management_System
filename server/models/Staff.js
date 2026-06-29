const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    profileImage: { type: String, default: '' },
    role: { type: String, enum: ['Nurse', 'Receptionist', 'Pharmacist', 'Technician', 'HR', 'Other'], default: 'Nurse' },
    department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' },
    salary: { type: Number, default: 0 },
    joiningDate: { type: Date, default: Date.now },
    status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Staff', staffSchema);
