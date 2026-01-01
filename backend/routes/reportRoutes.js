const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getSalesReport,
  getInventoryReport,
  getSupplierReport
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, getDashboardStats);
router.get('/sales', protect, getSalesReport);
router.get('/inventory', protect, getInventoryReport);
router.get('/suppliers', protect, getSupplierReport);

module.exports = router;
