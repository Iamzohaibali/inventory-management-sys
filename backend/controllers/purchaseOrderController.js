const PurchaseOrder = require('../models/PurchaseOrder');
const Product = require('../models/Product');

// @desc    Get all purchase orders
// @route   GET /api/purchase-orders
// @access  Private (admin, manager)
exports.getPurchaseOrders = async (req, res) => {
  try {
    const purchaseOrders = await PurchaseOrder.find()
      .populate('supplier', 'companyName contactPerson email phone')
      .populate('items.product', 'name sku')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({ purchaseOrders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single purchase order
// @route   GET /api/purchase-orders/:id
// @access  Private
exports.getPurchaseOrder = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findById(req.params.id)
      .populate('supplier')
      .populate('items.product')
      .populate('createdBy', 'name email');
    
    if (!purchaseOrder) {
      return res.status(404).json({ message: 'Purchase order not found' });
    }
    
    res.json(purchaseOrder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create purchase order
// @route   POST /api/purchase-orders
// @access  Private (admin, manager)
exports.createPurchaseOrder = async (req, res) => {
  try {
    const { supplier, items, expectedDeliveryDate, notes } = req.body;
    
    // Validate items
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Purchase order must have at least one item' });
    }
    
    const purchaseOrder = await PurchaseOrder.create({
      supplier,
      items,
      expectedDeliveryDate,
      notes,
      createdBy: req.user._id
    });
    
    const populated = await PurchaseOrder.findById(purchaseOrder._id)
      .populate('supplier')
      .populate('items.product')
      .populate('createdBy', 'name email');
    
    res.status(201).json(populated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update purchase order
// @route   PUT /api/purchase-orders/:id
// @access  Private (admin, manager)
exports.updatePurchaseOrder = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findById(req.params.id);
    
    if (!purchaseOrder) {
      return res.status(404).json({ message: 'Purchase order not found' });
    }
    
    // Don't allow editing if already received
    if (purchaseOrder.status === 'received') {
      return res.status(400).json({ message: 'Cannot edit a completed purchase order' });
    }
    
    const { supplier, items, expectedDeliveryDate, notes, status } = req.body;
    
    if (supplier) purchaseOrder.supplier = supplier;
    if (items) purchaseOrder.items = items;
    if (expectedDeliveryDate) purchaseOrder.expectedDeliveryDate = expectedDeliveryDate;
    if (notes !== undefined) purchaseOrder.notes = notes;
    if (status) purchaseOrder.status = status;
    
    await purchaseOrder.save();
    
    const updated = await PurchaseOrder.findById(purchaseOrder._id)
      .populate('supplier')
      .populate('items.product')
      .populate('createdBy', 'name email');
    
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Receive purchase order (update inventory)
// @route   POST /api/purchase-orders/:id/receive
// @access  Private (admin, manager)
exports.receivePurchaseOrder = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findById(req.params.id).populate('items.product');
    
    if (!purchaseOrder) {
      return res.status(404).json({ message: 'Purchase order not found' });
    }
    
    if (purchaseOrder.status === 'received') {
      return res.status(400).json({ message: 'Purchase order already received' });
    }
    
    const { receivedItems } = req.body; // Array of { productId, receivedQuantity }
    
    // Update received quantities and product inventory
    for (const receivedItem of receivedItems) {
      const poItem = purchaseOrder.items.find(
        item => item.product._id.toString() === receivedItem.productId
      );
      
      if (poItem) {
        poItem.receivedQuantity = receivedItem.receivedQuantity;
        
        // Update product inventory
        const product = await Product.findById(receivedItem.productId);
        if (product) {
          product.quantity += receivedItem.receivedQuantity;
          await product.save();
        }
      }
    }
    
    // Check if fully or partially received
    const allReceived = purchaseOrder.items.every(
      item => item.receivedQuantity >= item.orderedQuantity
    );
    
    const anyReceived = purchaseOrder.items.some(
      item => item.receivedQuantity > 0
    );
    
    if (allReceived) {
      purchaseOrder.status = 'received';
      purchaseOrder.receivedDate = new Date();
    } else if (anyReceived) {
      purchaseOrder.status = 'partially-received';
    }
    
    await purchaseOrder.save();
    
    const updated = await PurchaseOrder.findById(purchaseOrder._id)
      .populate('supplier')
      .populate('items.product')
      .populate('createdBy', 'name email');
    
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete purchase order
// @route   DELETE /api/purchase-orders/:id
// @access  Private (admin)
exports.deletePurchaseOrder = async (req, res) => {
  try {
    const purchaseOrder = await PurchaseOrder.findById(req.params.id);
    
    if (!purchaseOrder) {
      return res.status(404).json({ message: 'Purchase order not found' });
    }
    
    // Don't allow deleting received POs
    if (purchaseOrder.status === 'received' || purchaseOrder.status === 'partially-received') {
      return res.status(400).json({ message: 'Cannot delete a purchase order that has been received' });
    }
    
    await PurchaseOrder.findByIdAndDelete(req.params.id);
    res.json({ message: 'Purchase order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
