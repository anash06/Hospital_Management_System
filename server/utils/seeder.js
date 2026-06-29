const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const dotenv = require('dotenv')
dotenv.config()

const User = require('../models/User')
const Doctor = require('../models/Doctor')
const Patient = require('../models/Patient')
const Department = require('../models/Department')

const departments = [
  { name: 'Cardiology', description: 'Heart and cardiovascular disease treatment', icon: 'heart' },
  { name: 'Neurology', description: 'Brain and nervous system disorders', icon: 'brain' },
  { name: 'Orthopedics', description: 'Bone, joint and muscle treatment', icon: 'bone' },
  { name: 'Ophthalmology', description: 'Eye care and vision treatment', icon: 'eye' },
  { name: 'Dentistry', description: 'Comprehensive dental care', icon: 'tooth' },
  { name: 'Pediatrics', description: 'Child healthcare and development', icon: 'child' },
  { name: 'Dermatology', description: 'Skin, hair and nail conditions', icon: 'skin' },
  { name: 'General Medicine', description: 'General healthcare and preventive medicine', icon: 'stethoscope' },
]

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hospital-management')
    console.log('Connected to MongoDB...')

    // Clear existing data
    await Promise.all([User.deleteMany(), Doctor.deleteMany(), Patient.deleteMany(), Department.deleteMany()])
    console.log('Cleared existing data...')

    // Create departments
    const createdDepts = await Department.insertMany(departments)
    console.log(`Created ${createdDepts.length} departments`)

    // Create admin
    const adminUser = await User.create({ name: 'Admin User', email: 'admin@hms.com', password: 'admin123', role: 'admin', phone: '+1-555-000-0001' })
    console.log('Admin created: admin@hms.com / admin123')

    // Create doctors
    const doctorData = [
      { name: 'Dr. Sarah Johnson', email: 'doctor@hms.com', spec: 'Cardiologist', exp: 12, fee: 150, dept: 0 },
      { name: 'Dr. Michael Chen', email: 'michael@hms.com', spec: 'Neurologist', exp: 8, fee: 180, dept: 1 },
      { name: 'Dr. Emily Davis', email: 'emily@hms.com', spec: 'Orthopedist', exp: 15, fee: 130, dept: 2 },
      { name: 'Dr. James Wilson', email: 'james@hms.com', spec: 'Ophthalmologist', exp: 10, fee: 120, dept: 3 },
      { name: 'Dr. Priya Patel', email: 'priya@hms.com', spec: 'Pediatrician', exp: 7, fee: 100, dept: 5 },
    ]

    for (const d of doctorData) {
      const u = await User.create({ name: d.name, email: d.email, password: 'doctor123', role: 'doctor', phone: '+1-555-100-0001' })
      await Doctor.create({
        userId: u._id, specialization: d.spec, department: createdDepts[d.dept]._id,
        experience: d.exp, consultationFee: d.fee, rating: (4.5 + Math.random() * 0.5).toFixed(1),
        availability: [
          { day: 'Monday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Wednesday', startTime: '09:00', endTime: '17:00', isAvailable: true },
          { day: 'Friday', startTime: '09:00', endTime: '14:00', isAvailable: true },
        ],
        bio: `Experienced ${d.spec} with ${d.exp} years of dedicated patient care.`,
        qualification: [{ degree: 'MD', institution: 'Harvard Medical School', year: 2010 }],
      })
    }
    console.log('Doctors created: doctor@hms.com / doctor123')

    // Create patient
    const patientUser = await User.create({ name: 'John Patient', email: 'patient@hms.com', password: 'patient123', role: 'patient', phone: '+1-555-200-0001' })
    await Patient.create({ userId: patientUser._id, age: 35, gender: 'male', bloodGroup: 'O+', address: { street: '123 Main St', city: 'New York', state: 'NY', zipCode: '10001', country: 'USA' } })
    console.log('Patient created: patient@hms.com / patient123')

    console.log('\n✅ Seeding complete!')
    console.log('=================================')
    console.log('Demo Credentials:')
    console.log('Admin:   admin@hms.com   / admin123')
    console.log('Doctor:  doctor@hms.com  / doctor123')
    console.log('Patient: patient@hms.com / patient123')
    console.log('=================================')
    process.exit(0)
  } catch (err) {
    console.error('Seeding error:', err)
    process.exit(1)
  }
}

seed()
