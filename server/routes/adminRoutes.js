const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, toggleUserStatus, deleteUser, getRevenueReport, getAuditLogs } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/reports/revenue', getRevenueReport);
router.get('/audit-logs', getAuditLogs);

module.exports = router;
