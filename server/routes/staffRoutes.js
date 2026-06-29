const express = require('express');
const router = express.Router();
const {
  getAllStaff,
  getStaff,
  addStaff,
  updateStaff,
  deleteStaff,
} = require('../controllers/staffController');
const { protect, authorize } = require('../middleware/auth');

// All staff endpoints are protected and restricted to admin
router.use(protect);
router.use(authorize('admin'));

router.route('/')
  .get(getAllStaff)
  .post(addStaff);

router.route('/:id')
  .get(getStaff)
  .put(updateStaff)
  .delete(deleteStaff);

module.exports = router;
