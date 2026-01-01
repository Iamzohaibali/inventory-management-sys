const cron = require('node-cron');
const Product = require('../models/Product');
const User = require('../models/User');
const { sendLowStockAlert } = require('../services/emailService');

// Check low stock and send alerts (runs daily at 9:00 AM)
const scheduleLowStockAlerts = () => {
  // Schedule: Every day at 9:00 AM
  // Format: minute hour day month dayOfWeek
  cron.schedule('0 9 * * *', async () => {
    console.log('🔍 Running scheduled low stock check...');
    await checkAndAlertLowStock();
  });

  console.log('✅ Low stock alert scheduler initialized (runs daily at 9:00 AM)');
};

// Manual trigger for immediate check (can be called via API)
const checkAndAlertLowStock = async () => {
  try {
    // Find all low stock products with supplier info
    const lowStockProducts = await Product.find({
      $expr: { $lte: ['$quantity', '$reorderLevel'] }
    }).populate('supplier');

    if (lowStockProducts.length === 0) {
      console.log('✅ No low stock products found');
      return { success: true, message: 'No low stock products', count: 0 };
    }

    console.log(`⚠️  Found ${lowStockProducts.length} low stock products`);

    // Get admin and manager emails
    const adminUsers = await User.find({ 
      role: { $in: ['admin', 'manager'] },
      isActive: true 
    });
    const recipients = adminUsers.map(user => user.email);

    if (recipients.length === 0) {
      console.log('❌ No active admin/manager users found to send alerts');
      return { success: false, message: 'No recipients found' };
    }

    // Send email alert
    const result = await sendLowStockAlert(lowStockProducts, recipients);
    
    return {
      success: result.success,
      message: `Alert sent to ${recipients.length} recipient(s)`,
      productCount: lowStockProducts.length,
      recipients: recipients
    };
  } catch (error) {
    console.error('❌ Error in low stock check:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  scheduleLowStockAlerts,
  checkAndAlertLowStock
};
