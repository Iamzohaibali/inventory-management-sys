const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Supplier = require('./models/Supplier');
const Product = require('./models/Product');
const Sale = require('./models/Sale');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected for seeding...');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    console.log('Clearing existing data...');
    await User.deleteMany({});
    await Supplier.deleteMany({});
    await Product.deleteMany({});
    await Sale.deleteMany({});

    // Create Users
    console.log('Creating users...');
    
    const admin = await User.create({
      name: 'John Admin',
      email: 'admin@inventory.com',
      password: 'admin123',
      role: 'admin',
      isActive: true
    });

    const manager = await User.create({
      name: 'Sarah Manager',
      email: 'manager@inventory.com',
      password: 'admin123',
      role: 'manager',
      isActive: true
    });

    const staff = await User.create({
      name: 'Mike Staff',
      email: 'staff@inventory.com',
      password: 'admin123',
      role: 'staff',
      isActive: true
    });

    console.log('✅ Users created');

    // Create Suppliers
    console.log('Creating suppliers...');
    const suppliers = await Supplier.insertMany([
      {
        name: 'Robert Chen',
        companyName: 'TechWorld Electronics',
        email: 'contact@techworld.com',
        phone: '+1-555-0101',
        address: {
          street: '123 Silicon Valley Blvd',
          city: 'San Francisco',
          state: 'CA',
          zipCode: '94102',
          country: 'USA'
        },
        contactPerson: 'Robert Chen',
        rating: 5,
        isActive: true
      },
      {
        name: 'Maria Garcia',
        companyName: 'Global Office Supplies',
        email: 'info@globaloffice.com',
        phone: '+1-555-0202',
        address: {
          street: '456 Business Park Ave',
          city: 'Austin',
          state: 'TX',
          zipCode: '78701',
          country: 'USA'
        },
        contactPerson: 'Maria Garcia',
        rating: 4,
        isActive: true
      },
      {
        name: 'David Kim',
        companyName: 'Premium Hardware Co',
        email: 'sales@premiumhardware.com',
        phone: '+1-555-0303',
        address: {
          street: '789 Industrial Way',
          city: 'Seattle',
          state: 'WA',
          zipCode: '98101',
          country: 'USA'
        },
        contactPerson: 'David Kim',
        rating: 5,
        isActive: true
      },
      {
        name: 'Linda Johnson',
        companyName: 'Smart Tech Distributors',
        email: 'contact@smarttech.com',
        phone: '+1-555-0404',
        address: {
          street: '321 Tech Center Dr',
          city: 'Boston',
          state: 'MA',
          zipCode: '02101',
          country: 'USA'
        },
        contactPerson: 'Linda Johnson',
        rating: 4,
        isActive: true
      }
    ]);

    console.log('✅ Suppliers created');

    // Create Products
    console.log('Creating products...');
    const products = await Product.insertMany([
      // Electronics
      {
        name: 'Wireless Mouse Pro',
        sku: 'ELEC-WM-001',
        category: 'Electronics',
        description: 'Ergonomic wireless mouse with precision tracking',
        price: 49.99,
        costPrice: 25.00,
        quantity: 150,
        reorderLevel: 30,
        supplier: suppliers[0]._id,
        addedBy: admin._id
      },
      {
        name: 'Mechanical Keyboard RGB',
        sku: 'ELEC-KB-002',
        category: 'Electronics',
        description: 'Professional mechanical keyboard with RGB lighting',
        price: 129.99,
        costPrice: 65.00,
        quantity: 80,
        reorderLevel: 20,
        supplier: suppliers[0]._id,
        addedBy: admin._id
      },
      {
        name: 'USB-C Hub 7-Port',
        sku: 'ELEC-HUB-003',
        category: 'Electronics',
        description: '7-port USB-C hub with power delivery',
        price: 59.99,
        costPrice: 30.00,
        quantity: 120,
        reorderLevel: 25,
        supplier: suppliers[3]._id,
        addedBy: manager._id
      },
      {
        name: 'Wireless Headphones',
        sku: 'ELEC-HP-004',
        category: 'Electronics',
        description: 'Noise-cancelling wireless headphones',
        price: 199.99,
        costPrice: 100.00,
        quantity: 60,
        reorderLevel: 15,
        supplier: suppliers[0]._id,
        addedBy: admin._id
      },
      {
        name: 'Webcam 4K Pro',
        sku: 'ELEC-WC-005',
        category: 'Electronics',
        description: '4K webcam with auto-focus and built-in mic',
        price: 149.99,
        costPrice: 75.00,
        quantity: 45,
        reorderLevel: 10,
        supplier: suppliers[3]._id,
        addedBy: manager._id
      },
      // Office Supplies
      {
        name: 'Office Chair Deluxe',
        sku: 'OFF-CH-001',
        category: 'Furniture',
        description: 'Ergonomic office chair with lumbar support',
        price: 299.99,
        costPrice: 150.00,
        quantity: 40,
        reorderLevel: 10,
        supplier: suppliers[1]._id,
        addedBy: admin._id
      },
      {
        name: 'Standing Desk Electric',
        sku: 'OFF-DS-002',
        category: 'Furniture',
        description: 'Height-adjustable electric standing desk',
        price: 499.99,
        costPrice: 250.00,
        quantity: 25,
        reorderLevel: 5,
        supplier: suppliers[1]._id,
        addedBy: admin._id
      },
      {
        name: 'Monitor Stand Dual',
        sku: 'OFF-MS-003',
        category: 'Furniture',
        description: 'Dual monitor stand with cable management',
        price: 89.99,
        costPrice: 45.00,
        quantity: 70,
        reorderLevel: 15,
        supplier: suppliers[1]._id,
        addedBy: manager._id
      },
      // Stationery items
      {
        name: 'Laptop Stand Aluminum',
        sku: 'ACC-LS-001',
        category: 'Stationery',
        description: 'Adjustable aluminum laptop stand',
        price: 39.99,
        costPrice: 20.00,
        quantity: 100,
        reorderLevel: 20,
        supplier: suppliers[2]._id,
        addedBy: manager._id
      },
      {
        name: 'Cable Organizer Set',
        sku: 'ACC-CO-002',
        category: 'Stationery',
        description: 'Complete cable management solution',
        price: 24.99,
        costPrice: 12.00,
        quantity: 200,
        reorderLevel: 40,
        supplier: suppliers[1]._id,
        addedBy: staff._id
      },
      {
        name: 'Phone Holder Adjustable',
        sku: 'ACC-PH-003',
        category: 'Stationery',
        description: 'Universal phone holder for desk',
        price: 19.99,
        costPrice: 10.00,
        quantity: 150,
        reorderLevel: 30,
        supplier: suppliers[2]._id,
        addedBy: staff._id
      },
      {
        name: 'Desk Lamp LED',
        sku: 'ACC-DL-004',
        category: 'Stationery',
        description: 'LED desk lamp with touch controls',
        price: 45.99,
        costPrice: 23.00,
        quantity: 90,
        reorderLevel: 18,
        supplier: suppliers[2]._id,
        addedBy: manager._id
      },
      // Low Stock Items (for testing)
      {
        name: 'HDMI Cable 10ft',
        sku: 'ELEC-HD-006',
        category: 'Electronics',
        description: 'High-speed HDMI 2.1 cable',
        price: 15.99,
        costPrice: 8.00,
        quantity: 18,
        reorderLevel: 50,
        supplier: suppliers[3]._id,
        addedBy: staff._id
      },
      {
        name: 'Mouse Pad Gaming',
        sku: 'ACC-MP-005',
        category: 'Stationery',
        description: 'Large gaming mouse pad with RGB',
        price: 29.99,
        costPrice: 15.00,
        quantity: 8,
        reorderLevel: 25,
        supplier: suppliers[2]._id,
        addedBy: staff._id
      }
    ]);

    console.log('✅ Products created');

    // Create Sales
    console.log('Creating sales...');
    
    // Sale 1
    const sale1 = new Sale({
      items: [
        {
          product: products[0]._id,
          quantity: 3,
          price: products[0].price,
          subtotal: products[0].price * 3
        },
        {
          product: products[1]._id,
          quantity: 2,
          price: products[1].price,
          subtotal: products[1].price * 2
        }
      ],
      customerName: 'Alice Thompson',
      customerEmail: 'alice@example.com',
      customerPhone: '+1-555-1001',
      totalAmount: (products[0].price * 3) + (products[1].price * 2),
      discount: 10,
      tax: 15,
      finalAmount: (products[0].price * 3) + (products[1].price * 2) - 10 + 15,
      paymentMethod: 'Credit Card',
      paymentStatus: 'Paid',
      soldBy: staff._id,
      saleDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) // 5 days ago
    });
    await sale1.save();
    
    // Update product quantities
    products[0].quantity -= 3;
    products[1].quantity -= 2;
    await products[0].save();
    await products[1].save();

    // Sale 2
    const sale2 = new Sale({
      items: [
        {
          product: products[3]._id,
          quantity: 1,
          price: products[3].price,
          subtotal: products[3].price * 1
        }
      ],
      customerName: 'Bob Martinez',
      customerEmail: 'bob@example.com',
      customerPhone: '+1-555-1002',
      totalAmount: products[3].price * 1,
      discount: 0,
      tax: 12,
      finalAmount: (products[3].price * 1) + 12,
      paymentMethod: 'Debit Card',
      paymentStatus: 'Paid',
      soldBy: staff._id,
      saleDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
    });
    await sale2.save();
    
    products[3].quantity -= 1;
    await products[3].save();

    // Sale 3
    const sale3 = new Sale({
      items: [
        {
          product: products[5]._id,
          quantity: 2,
          price: products[5].price,
          subtotal: products[5].price * 2
        }
      ],
      customerName: 'Carol Williams',
      customerEmail: 'carol@example.com',
      customerPhone: '+1-555-1003',
      totalAmount: products[5].price * 2,
      discount: 20,
      tax: 25,
      finalAmount: (products[5].price * 2) - 20 + 25,
      paymentMethod: 'Cash',
      paymentStatus: 'Paid',
      soldBy: manager._id,
      saleDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
    });
    await sale3.save();
    
    products[5].quantity -= 2;
    await products[5].save();

    // Sale 4 - Recent
    const sale4 = new Sale({
      items: [
        {
          product: products[8]._id,
          quantity: 5,
          price: products[8].price,
          subtotal: products[8].price * 5
        },
        {
          product: products[9]._id,
          quantity: 10,
          price: products[9].price,
          subtotal: products[9].price * 10
        }
      ],
      customerName: 'David Brown',
      customerEmail: 'david@example.com',
      customerPhone: '+1-555-1004',
      totalAmount: (products[8].price * 5) + (products[9].price * 10),
      discount: 15,
      tax: 18,
      finalAmount: (products[8].price * 5) + (products[9].price * 10) - 15 + 18,
      paymentMethod: 'Credit Card',
      paymentStatus: 'Paid',
      soldBy: staff._id,
      saleDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
    });
    await sale4.save();
    
    products[8].quantity -= 5;
    products[9].quantity -= 10;
    await products[8].save();
    await products[9].save();

    // Sale 5 - Today
    const sale5 = new Sale({
      items: [
        {
          product: products[2]._id,
          quantity: 3,
          price: products[2].price,
          subtotal: products[2].price * 3
        }
      ],
      customerName: 'Emma Davis',
      customerEmail: 'emma@example.com',
      customerPhone: '+1-555-1005',
      totalAmount: products[2].price * 3,
      discount: 5,
      tax: 10,
      finalAmount: (products[2].price * 3) - 5 + 10,
      paymentMethod: 'Online Transfer',
      paymentStatus: 'Paid',
      soldBy: staff._id,
      saleDate: new Date()
    });
    await sale5.save();
    
    products[2].quantity -= 3;
    await products[2].save();

    console.log('✅ Sales created');

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: 3 (Admin, Manager, Staff)`);
    console.log(`   - Suppliers: 4`);
    console.log(`   - Products: 14`);
    console.log(`   - Sales: 5`);
    console.log('\n🔑 Login Credentials:');
    console.log('   Admin:   admin@inventory.com / admin123');
    console.log('   Manager: manager@inventory.com / admin123');
    console.log('   Staff:   staff@inventory.com / admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

connectDB().then(seedData);
