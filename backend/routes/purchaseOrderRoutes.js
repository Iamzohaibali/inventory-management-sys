const express = require('express');
const router = express.Router();
const {
  getPurchaseOrders,
  getPurchaseOrder,
  createPurchaseOrder,
  updatePurchaseOrder,
  receivePurchaseOrder,
  deletePurchaseOrder
} = require('../controllers/purchaseOrderController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, authorize('admin', 'manager'), getPurchaseOrders)
  .post(protect, authorize('admin', 'manager'), createPurchaseOrder);

router.route('/:id')
  .get(protect, getPurchaseOrder)
  .put(protect, authorize('admin', 'manager'), updatePurchaseOrder)
  .delete(protect, authorize('admin'), deletePurchaseOrder);

router.post('/:id/receive', protect, authorize('admin', 'manager'), receivePurchaseOrder);

module.exports = router;
