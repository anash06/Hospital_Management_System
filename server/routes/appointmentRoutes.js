const express = require('express');
const router = express.Router();
const { getAllAppointments, bookAppointment, updateAppointmentStatus, getMyAppointments, rescheduleAppointment } = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin'), getAllAppointments);
router.post('/', protect, authorize('patient'), bookAppointment);
router.get('/my', protect, getMyAppointments);
router.put('/:id/status', protect, authorize('admin', 'doctor'), updateAppointmentStatus);
router.put('/:id/reschedule', protect, authorize('admin', 'doctor'), rescheduleAppointment);

module.exports = router;
