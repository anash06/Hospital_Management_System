const express = require('express');
const router = express.Router();
const { getAllPatients, getPatient, updateProfile, getPatientDashboard, getMedicalHistory, uploadProfilePicture, updatePatientDetails } = require('../controllers/patientController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('admin', 'doctor'), getAllPatients);
router.get('/me/dashboard', protect, authorize('patient'), getPatientDashboard);
router.get('/me/medical-history', protect, authorize('patient'), getMedicalHistory);
router.put('/me/profile', protect, authorize('patient'), updateProfile);
router.post('/me/upload-picture', protect, authorize('patient'), uploadProfilePicture);
router.put('/:id', protect, authorize('admin', 'doctor'), updatePatientDetails);
router.get('/:id', protect, authorize('admin', 'doctor'), getPatient);

module.exports = router;
