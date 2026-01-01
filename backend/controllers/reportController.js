const Sale = require('../models/Sale');
const Product = require('../models/Product');
const Supplier = require('../models/Supplier');

// @desc    Get dashboard statistics
// @route   GET /api/reports/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    // Total products
    const totalProducts = await Product.countDocuments();
    
    // Low stock products
    const lowStockProducts = await Product.countDocuments({
      $or: [{ status: 'Low Stock' }, { status: 'Out of Stock' }]
    });

    // Total suppliers
    const totalSuppliers = await Supplier.countDocuments();

    // Total sales and revenue (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentSales = await Sale.find({
      saleDate: { $gte: thirtyDaysAgo }
    });

    const totalRevenue = recentSales.reduce((sum, sale) => sum + sale.finalAmount, 0);
    const totalSales = recentSales.length;

    // Product categories distribution
    const categoriesDistribution = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$price', '$quantity'] } }
        }
      }
    ]);

    // Top selling products
    const topProducts = await Sale.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          totalQuantity: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.subtotal' }
        }
      },
      { $sort: { totalQuantity: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' }
    ]);

    // Recent sales
    const recentSalesList = await Sale.find()
      .populate('soldBy', 'name')
      .sort({ saleDate: -1 })
      .limit(5);

    res.json({
      totalProducts,
      lowStockProducts,
      totalSuppliers,
      totalSales,
      totalRevenue: totalRevenue.toFixed(2),
      categoriesDistribution,
      topProducts,
      recentSales: recentSalesList
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get sales report
// @route   GET /api/reports/sales
// @access  Private
exports.getSalesReport = async (req, res) => {
  try {
    const { startDate, endDate, groupBy } = req.query;

    let matchStage = {};
    if (startDate && endDate) {
      matchStage.saleDate = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const groupByField = groupBy === 'month' 
      ? { $dateToString: { format: '%Y-%m', date: '$saleDate' } }
      : { $dateToString: { format: '%Y-%m-%d', date: '$saleDate' } };

    const salesReport = await Sale.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: groupByField,
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$finalAmount' },
          totalDiscount: { $sum: '$discount' },
          totalTax: { $sum: '$tax' }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(salesReport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get inventory report
// @route   GET /api/reports/inventory
// @access  Private
exports.getInventoryReport = async (req, res) => {
  try {
    const inventoryReport = await Product.aggregate([
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplier',
          foreignField: '_id',
          as: 'supplierInfo'
        }
      },
      { $unwind: '$supplierInfo' },
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
          lowStockCount: {
            $sum: {
              $cond: [{ $in: ['$status', ['Low Stock', 'Out of Stock']] }, 1, 0]
            }
          }
        }
      },
      { $sort: { totalValue: -1 } }
    ]);

    res.json(inventoryReport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get supplier report
// @route   GET /api/reports/suppliers
// @access  Private
exports.getSupplierReport = async (req, res) => {
  try {
    const supplierReport = await Supplier.aggregate([
      {
        $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: 'supplier',
          as: 'products'
        }
      },
      {
        $project: {
          name: 1,
          companyName: 1,
          email: 1,
          rating: 1,
          isActive: 1,
          productsCount: { $size: '$products' },
          totalInventoryValue: {
            $sum: {
              $map: {
                input: '$products',
                as: 'product',
                in: { $multiply: ['$$product.price', '$$product.quantity'] }
              }
            }
          }
        }
      },
      { $sort: { totalInventoryValue: -1 } }
    ]);

    res.json(supplierReport);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
