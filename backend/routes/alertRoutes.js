const express = require('express');
const router = express.Router();
const { checkAndAlertLowStock } = require('../services/cronJobs');
const { protect, authorize } = require('../middleware/authMiddleware');

// @desc    Manually trigger low stock alert email
// @route   POST /api/alerts/low-stock
// @access  Private (admin, manager)
router.post('/low-stock', protect, authorize('admin', 'manager'), async (req, res) => {
  try {
    const result = await checkAndAlertLowStock();
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
