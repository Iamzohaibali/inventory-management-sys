const Sale = require('../models/Sale');
const Product = require('../models/Product');

// @desc    Get all sales with pagination and filtering
// @route   GET /api/sales
// @access  Private
exports.getSales = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};

    // Filter by date range
    if (req.query.startDate && req.query.endDate) {
      query.saleDate = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    }

    // Filter by payment status
    if (req.query.paymentStatus) {
      query.paymentStatus = req.query.paymentStatus;
    }

    // Search by customer name or invoice number
    if (req.query.search) {
      query.$or = [
        { customerName: { $regex: req.query.search, $options: 'i' } },
        { invoiceNumber: { $regex: req.query.search, $options: 'i' } }
      ];
    }

    const sales = await Sale.find(query)
      .populate('items.product', 'name sku')
      .populate('soldBy', 'name email')
      .limit(limit)
      .skip(skip)
      .sort({ saleDate: -1 });

    const total = await Sale.countDocuments(query);

    res.json({
      sales,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      totalSales: total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single sale
// @route   GET /api/sales/:id
// @access  Private
exports.getSaleById = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id)
      .populate('items.product')
      .populate('soldBy', 'name email');

    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }

    res.json(sale);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new sale
// @route   POST /api/sales
// @access  Private
exports.createSale = async (req, res) => {
  try {
    const { items, customerName, customerEmail, customerPhone, 
            discount, tax, paymentMethod, notes } = req.body;

    // Calculate totals
    let totalAmount = 0;
    const saleItems = [];

    for (const item of items) {
      const product = await Product.findById(item.product);
      
      if (!product) {
        return res.status(404).json({ 
          message: `Product not found: ${item.product}` 
        });
      }

      if (product.quantity < item.quantity) {
        return res.status(400).json({ 
          message: `Insufficient stock for product: ${product.name}` 
        });
      }

      const subtotal = product.price * item.quantity;
      totalAmount += subtotal;

      saleItems.push({
        product: product._id,
        quantity: item.quantity,
        price: product.price,
        subtotal
      });

      // Update product quantity
      product.quantity -= item.quantity;
      await product.save();
    }

    const finalAmount = totalAmount - (discount || 0) + (tax || 0);

    const sale = new Sale({
      items: saleItems,
      customerName,
      customerEmail,
      customerPhone,
      totalAmount,
      discount: discount || 0,
      tax: tax || 0,
      finalAmount,
      paymentMethod,
      soldBy: req.user._id,
      notes
    });
    
    await sale.save();

    const populatedSale = await Sale.findById(sale._id)
      .populate('items.product')
      .populate('soldBy', 'name email');

    res.status(201).json(populatedSale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update sale
// @route   PUT /api/sales/:id
// @access  Private
exports.updateSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);

    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }

    // Only allow updating payment status and notes
    const allowedUpdates = ['paymentStatus', 'notes'];
    const updates = {};
    
    allowedUpdates.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedSale = await Sale.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('items.product').populate('soldBy', 'name email');

    res.json(updatedSale);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete sale
// @route   DELETE /api/sales/:id
// @access  Private/Admin
exports.deleteSale = async (req, res) => {
  try {
    const sale = await Sale.findById(req.params.id);

    if (!sale) {
      return res.status(404).json({ message: 'Sale not found' });
    }

    // Restore product quantities
    for (const item of sale.items) {
      const product = await Product.findById(item.product);
      if (product) {
        product.quantity += item.quantity;
        await product.save();
      }
    }

    await sale.deleteOne();
    res.json({ message: 'Sale removed and inventory restored' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
