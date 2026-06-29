const express = require('express');
const router = express.Router();
const { createPrescription, getPrescriptionsByPatient, getPrescription, updatePrescription } = require('../controllers/prescriptionController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('doctor'), createPrescription);
router.get('/patient/:patientId', protect, getPrescriptionsByPatient);
router.get('/my', protect, authorize('patient'), getPrescriptionsByPatient);
router.get('/:id', protect, getPrescription);
router.put('/:id', protect, authorize('doctor'), updatePrescription);

module.exports = router;
