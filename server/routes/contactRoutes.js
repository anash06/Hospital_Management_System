const express = require('express');
const router = express.Router();
const { submitContact, getAllMessages, markAsRead, deleteMessage } = require('../controllers/contactController');
const { protect, authorize } = require('../middleware/auth');

// Public — anyone can submit
router.post('/', submitContact);

// Admin only
router.get('/', protect, authorize('admin'), getAllMessages);
router.put('/:id/read', protect, authorize('admin'), markAsRead);
router.delete('/:id', protect, authorize('admin'), deleteMessage);

module.exports = router;
