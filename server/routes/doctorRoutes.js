const express = require('express');
const router = express.Router();
const {
  getAllDoctors, getDoctor, addDoctor, updateDoctor, deleteDoctor,
  updateProfile, uploadProfilePicture, getDoctorDashboard,
  getDoctorAvailability, getDoctorAvailableDays,
} = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');
// ── Static /me routes MUST come before /:id to avoid conflict ──
router.get('/me/dashboard',       protect, authorize('doctor'), getDoctorDashboard);
router.put('/me/profile',         protect, authorize('doctor'), updateProfile);
router.post('/me/upload-picture', protect, authorize('doctor'), uploadProfilePicture);

// ── Public doctor list & detail ──
router.get('/', getAllDoctors);
router.get('/:id', getDoctor);

// ── Availability endpoints (public — no auth needed for booking) ──
router.get('/:id/available-days', getDoctorAvailableDays);
router.get('/:id/availability',   getDoctorAvailability);

// ── Admin CRUD ──
router.post('/',    protect, authorize('admin'), addDoctor);
router.put('/:id',  protect, authorize('admin'), updateDoctor);
router.delete('/:id', protect, authorize('admin'), deleteDoctor);

module.exports = router;
