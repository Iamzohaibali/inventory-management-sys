const nodemailer = require('nodemailer');
const EmailLog = require('../models/EmailLog');

// Create email transporter
const createTransporter = () => {
  // For development, use ethereal.email (fake SMTP service)
  // For production, use real SMTP credentials (Gmail, SendGrid, etc.)
  
  if (process.env.EMAIL_HOST) {
    // Production with real SMTP
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } else {
    // Development mode - logs to console instead of sending real emails
    return {
      sendMail: async (mailOptions) => {
        console.log('\n📧 EMAIL NOTIFICATION (Development Mode)');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('To:', mailOptions.to);
        console.log('Subject:', mailOptions.subject);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(mailOptions.text);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
        return { messageId: 'dev-' + Date.now() };
      }
    };
  }
};

// Send low stock alert email
const sendLowStockAlert = async (lowStockProducts, recipients) => {
  const transporter = createTransporter();

  // Build email content
  let productList = '';
  lowStockProducts.forEach(product => {
    productList += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📦 ${product.name}
   Category: ${product.category}
   Current Stock: ${product.quantity} units
   Reorder Level: ${product.reorderLevel} units
   Status: ${product.status}
   
   📍 Supplier Information:
   Company: ${product.supplier?.companyName || 'N/A'}
   Contact: ${product.supplier?.contactPerson || 'N/A'}
   Email: ${product.supplier?.email || 'N/A'}
   Phone: ${product.supplier?.phone || 'N/A'}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
  });

  const mailOptions = {
    from: process.env.EMAIL_FROM || 'inventory@company.com',
    to: recipients.join(', '),
    subject: `🚨 Low Stock Alert - ${lowStockProducts.length} Products Need Reordering`,
    text: `
🚨 LOW STOCK ALERT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Dear Inventory Manager,

${lowStockProducts.length} product(s) have reached or fallen below their reorder levels.
Immediate action is required to prevent stockouts.

${productList}

📋 RECOMMENDED ACTIONS:
1. Review current stock levels in the system
2. Contact suppliers to place reorder
3. Create Purchase Orders in the system
4. Track delivery and update inventory upon receipt

🔗 Access your inventory dashboard:
http://localhost:3000/dashboard

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
This is an automated alert from your Inventory Management System.
Generated at: ${new Date().toLocaleString()}
    `,
    html: `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #dc3545; color: white; padding: 20px; text-align: center; border-radius: 5px 5px 0 0; }
    .content { background: #f8f9fa; padding: 20px; }
    .product-card { background: white; border-left: 4px solid #dc3545; padding: 15px; margin: 15px 0; border-radius: 4px; }
    .product-name { font-size: 18px; font-weight: bold; color: #dc3545; margin-bottom: 10px; }
    .product-detail { margin: 5px 0; }
    .supplier-info { background: #e9ecef; padding: 10px; margin-top: 10px; border-radius: 4px; }
    .btn { display: inline-block; background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; margin-top: 20px; }
    .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; padding-top: 20px; border-top: 1px solid #ddd; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🚨 LOW STOCK ALERT</h1>
      <p>${lowStockProducts.length} Product(s) Need Immediate Attention</p>
    </div>
    <div class="content">
      <p><strong>Dear Inventory Manager,</strong></p>
      <p>The following products have reached or fallen below their reorder levels:</p>
      
      ${lowStockProducts.map(p => `
        <div class="product-card">
          <div class="product-name">📦 ${p.name}</div>
          <div class="product-detail"><strong>Category:</strong> ${p.category}</div>
          <div class="product-detail"><strong>Current Stock:</strong> <span style="color: #dc3545; font-weight: bold;">${p.quantity} units</span></div>
          <div class="product-detail"><strong>Reorder Level:</strong> ${p.reorderLevel} units</div>
          <div class="product-detail"><strong>Status:</strong> <span style="color: #dc3545;">${p.status}</span></div>
          
          <div class="supplier-info">
            <strong>📍 Supplier Information:</strong><br>
            <strong>Company:</strong> ${p.supplier?.companyName || 'N/A'}<br>
            <strong>Contact:</strong> ${p.supplier?.contactPerson || 'N/A'}<br>
            <strong>Email:</strong> ${p.supplier?.email || 'N/A'}<br>
            <strong>Phone:</strong> ${p.supplier?.phone || 'N/A'}
          </div>
        </div>
      `).join('')}
      
      <h3>📋 Recommended Actions:</h3>
      <ol>
        <li>Review current stock levels in the system</li>
        <li>Contact suppliers to place reorders</li>
        <li>Create Purchase Orders in the system</li>
        <li>Track delivery and update inventory upon receipt</li>
      </ol>
      
      <a href="http://localhost:3000/dashboard" class="btn">Access Dashboard</a>
    </div>
    <div class="footer">
      <p>This is an automated alert from your Inventory Management System.</p>
      <p>Generated at: ${new Date().toLocaleString()}</p>
    </div>
  </div>
</body>
</html>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Low stock alert email sent:', info.messageId);
    
    // Log email to MongoDB
    await EmailLog.create({
      emailType: 'low-stock-alert',
      recipients: recipients,
      subject: mailOptions.subject,
      body: mailOptions.text,
      status: 'sent',
      metadata: {
        productCount: lowStockProducts.length
      }
    });
    
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error);
    
    // Log failed email to MongoDB
    await EmailLog.create({
      emailType: 'low-stock-alert',
      recipients: recipients,
      subject: mailOptions.subject,
      body: mailOptions.text,
      status: 'failed',
      errorMessage: error.message,
      metadata: {
        productCount: lowStockProducts.length
      }
    });
    
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendLowStockAlert
};
