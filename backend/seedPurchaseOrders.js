const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const PurchaseOrder = require('./models/PurchaseOrder');
const Product = require('./models/Product');
const Supplier = require('./models/Supplier');
const User = require('./models/User');

dotenv.config();

connectDB();

const seedPurchaseOrders = async () => {
  try {
    // Delete existing purchase orders
    await PurchaseOrder.deleteMany();
    console.log('🗑️  Cleared existing purchase orders');

    // Get required data
    const admin = await User.findOne({ email: 'admin@inventory.com' });
    const manager = await User.findOne({ email: 'manager@inventory.com' });
    
    const suppliers = await Supplier.find().limit(4);
    const products = await Product.find().limit(10);

    if (!admin || !manager) {
      console.error('❌ Admin or Manager user not found. Run seedData.js first!');
      process.exit(1);
    }

    if (suppliers.length === 0 || products.length === 0) {
      console.error('❌ Suppliers or Products not found. Run seedData.js first!');
      process.exit(1);
    }

    // Create sample purchase orders
    const purchaseOrders = [
      {
        supplier: suppliers[0]._id,
        items: [
          {
            product: products[0]._id,
            orderedQuantity: 100,
            receivedQuantity: 100,
            unitPrice: 15.99
          },
          {
            product: products[1]._id,
            orderedQuantity: 50,
            receivedQuantity: 50,
            unitPrice: 45.50
          }
        ],
        status: 'received',
        orderDate: new Date('2024-12-01'),
        expectedDeliveryDate: new Date('2024-12-10'),
        receivedDate: new Date('2024-12-08'),
        notes: 'Bulk order for electronics - Delivered early',
        createdBy: admin._id
      },
      {
        supplier: suppliers[1]._id,
        items: [
          {
            product: products[2]._id,
            orderedQuantity: 75,
            receivedQuantity: 75,
            unitPrice: 8.99
          }
        ],
        status: 'received',
        orderDate: new Date('2024-12-10'),
        expectedDeliveryDate: new Date('2024-12-20'),
        receivedDate: new Date('2024-12-19'),
        notes: 'Computer accessories restock',
        createdBy: manager._id
      },
      {
        supplier: suppliers[2]._id,
        items: [
          {
            product: products[3]._id,
            orderedQuantity: 200,
            receivedQuantity: 150,
            unitPrice: 2.49
          },
          {
            product: products[4]._id,
            orderedQuantity: 100,
            receivedQuantity: 100,
            unitPrice: 12.99
          }
        ],
        status: 'partially-received',
        orderDate: new Date('2024-12-15'),
        expectedDeliveryDate: new Date('2024-12-28'),
        notes: 'Office supplies - Partial shipment received, balance pending',
        createdBy: admin._id
      },
      {
        supplier: suppliers[0]._id,
        items: [
          {
            product: products[5]._id,
            orderedQuantity: 50,
            receivedQuantity: 0,
            unitPrice: 89.99
          }
        ],
        status: 'ordered',
        orderDate: new Date('2024-12-20'),
        expectedDeliveryDate: new Date('2025-01-05'),
        notes: 'High-value electronics order - In transit',
        createdBy: manager._id
      },
      {
        supplier: suppliers[3]._id,
        items: [
          {
            product: products[6]._id,
            orderedQuantity: 150,
            receivedQuantity: 0,
            unitPrice: 4.99
          },
          {
            product: products[7]._id,
            orderedQuantity: 100,
            receivedQuantity: 0,
            unitPrice: 6.49
          },
          {
            product: products[8]._id,
            orderedQuantity: 80,
            receivedQuantity: 0,
            unitPrice: 3.99
          }
        ],
        status: 'ordered',
        orderDate: new Date('2024-12-25'),
        expectedDeliveryDate: new Date('2025-01-10'),
        notes: 'New year restock - Multiple items',
        createdBy: admin._id
      },
      {
        supplier: suppliers[1]._id,
        items: [
          {
            product: products[9]._id,
            orderedQuantity: 60,
            receivedQuantity: 0,
            unitPrice: 19.99
          }
        ],
        status: 'draft',
        orderDate: new Date('2024-12-28'),
        expectedDeliveryDate: new Date('2025-01-15'),
        notes: 'Draft order - Pending approval from management',
        createdBy: manager._id
      }
    ];

    // Insert purchase orders one by one to trigger auto-generation
    const createdPOs = [];
    for (const poData of purchaseOrders) {
      const po = await PurchaseOrder.create(poData);
      createdPOs.push(po);
    }
    
    console.log('\n✅ Purchase Orders Seeded Successfully!\n');
    console.log('═══════════════════════════════════════════════════════');
    
    for (let index = 0; index < createdPOs.length; index++) {
      const po = createdPOs[index];
      const supplier = suppliers.find(s => s._id.equals(po.supplier));
      console.log(`\n📋 PO ${index + 1}: ${po.poNumber}`);
      console.log(`   Status: ${po.status}`);
      console.log(`   Supplier: ${supplier?.companyName}`);
      console.log(`   Items: ${po.items.length}`);
      console.log(`   Total: $${po.totalAmount.toFixed(2)}`);
      console.log(`   Order Date: ${po.orderDate.toLocaleDateString()}`);
    }
    
    console.log('\n═══════════════════════════════════════════════════════');
    console.log('Summary:');
    console.log(`  Total POs Created: ${createdPOs.length}`);
    console.log(`  Received: ${createdPOs.filter(po => po.status === 'received').length}`);
    console.log(`  Partially Received: ${createdPOs.filter(po => po.status === 'partially-received').length}`);
    console.log(`  Ordered: ${createdPOs.filter(po => po.status === 'ordered').length}`);
    console.log(`  Draft: ${createdPOs.filter(po => po.status === 'draft').length}`);
    console.log('═══════════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding purchase orders:', error);
    process.exit(1);
  }
};

seedPurchaseOrders();
