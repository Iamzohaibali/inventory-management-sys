# MERN Inventory Management System - Complete Workflow Guide

## Table of Contents
1. [System Architecture](#system-architecture)
2. [Request Flow Overview](#request-flow-overview)
3. [Authentication Workflow](#authentication-workflow)
4. [Product Management Workflow](#product-management-workflow)
5. [Purchase Order Workflow](#purchase-order-workflow)
6. [Sales Workflow](#sales-workflow)
7. [Low Stock Alert Workflow](#low-stock-alert-workflow)
8. [File Structure and Responsibilities](#file-structure-and-responsibilities)
9. [Data Flow Diagrams](#data-flow-diagrams)
10. [API Endpoints Reference](#api-endpoints-reference)

---

## System Architecture

### Technology Stack
- **Frontend**: React.js (Port 3000)
- **Backend**: Node.js + Express.js (Port 5000)
- **Database**: MongoDB (Port 27017)
- **Authentication**: JWT (JSON Web Tokens)
- **State Management**: Context API
- **HTTP Client**: Axios

### High-Level Architecture

```
┌─────────────────┐         ┌──────────────────┐         ┌──────────────┐
│   React Client  │ ◄─────► │  Express Server  │ ◄─────► │   MongoDB    │
│  (Port 3000)    │  HTTP   │   (Port 5000)    │  Mongoose│ (Port 27017) │
└─────────────────┘         └──────────────────┘         └──────────────┘
      │                              │
      │                              │
      ├─ Components                  ├─ Routes
      ├─ Pages                       ├─ Controllers
      ├─ Context API                 ├─ Middleware
      ├─ API Calls (Axios)           ├─ Models
      └─ React Router                └─ Services
```

---

## Request Flow Overview

### Complete Request Journey

```
1. USER ACTION (Browser)
   └─> Click button, submit form, navigate page
   
2. REACT COMPONENT (Frontend)
   └─> Event handler triggered
   └─> Call API function from api/api.js
   
3. AXIOS INTERCEPTOR
   └─> Attach JWT token from localStorage
   └─> Set Authorization header: "Bearer <token>"
   
4. HTTP REQUEST
   └─> Send to http://localhost:5000/api/[endpoint]
   
5. EXPRESS SERVER (Backend)
   └─> server.js receives request
   └─> CORS middleware validates origin
   └─> JSON parser reads request body
   
6. ROUTE MATCHING
   └─> Match URL to route file
   └─> Example: /api/products → routes/productRoutes.js
   
7. MIDDLEWARE CHAIN
   └─> protect() - Verify JWT token
   └─> authorize() - Check user role
   
8. CONTROLLER EXECUTION
   └─> Business logic execution
   └─> Database queries via Mongoose
   
9. MONGODB OPERATION
   └─> Query/Insert/Update/Delete
   └─> Return results
   
10. RESPONSE SENT
    └─> JSON response with status code
    
11. FRONTEND RECEIVES
    └─> Update React state
    └─> Re-render UI components
```

---

## Authentication Workflow

### 1. User Registration

```
FRONTEND (Register.js)
  ↓
  User fills form: name, email, password, role
  ↓
  onClick → handleSubmit()
  ↓
  Call: register({ name, email, password, role })
  ↓
POST /api/auth/register
  ↓
BACKEND (authRoutes.js)
  ↓
  No middleware (public route)
  ↓
authController.register()
  ↓
  1. Check if user exists: User.findOne({ email })
  2. Hash password: bcrypt.hash(password, 10)
  3. Create user: User.create({ name, email, hashedPassword, role })
  4. Generate JWT: jwt.sign({ id: user._id }, JWT_SECRET)
  5. Return: { _id, name, email, role, token }
  ↓
FRONTEND (AuthContext)
  ↓
  Store in state: setUser(data)
  ↓
  Save to localStorage: localStorage.setItem('user', JSON.stringify(data))
  ↓
  Redirect to: /dashboard
```

### 2. User Login

```
FRONTEND (Login.js)
  ↓
  User enters: email, password
  ↓
POST /api/auth/login
  Body: { email: "admin@inventory.com", password: "admin123" }
  ↓
BACKEND (authController.login)
  ↓
  1. Find user: User.findOne({ email }).select('+password')
  2. Verify: bcrypt.compare(enteredPassword, user.password)
  3. Generate JWT: jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '30d' })
  4. Return: { _id, name, email, role, token }
  ↓
FRONTEND
  ↓
  AuthContext stores user + token
  ↓
  All future requests include: Authorization: "Bearer <token>"
```

### 3. Protected Route Access

```
USER navigates to /products
  ↓
FRONTEND (App.js)
  ↓
  <ProtectedRoute> checks isAuthenticated
  ↓
  If false → Redirect to /login
  If true → Render <Products />
  ↓
Products.js useEffect() triggers
  ↓
GET /api/products
  Headers: { Authorization: "Bearer eyJhbGc..." }
  ↓
BACKEND (productRoutes.js)
  ↓
  Middleware: protect
  ↓
authMiddleware.protect()
  ↓
  1. Extract token: req.headers.authorization.split(' ')[1]
  2. Verify: jwt.verify(token, JWT_SECRET)
  3. Decode: { id: "507f1f77bcf86cd799439011", iat: 1704067200 }
  4. Get user: User.findById(decoded.id).select('-password')
  5. Attach to request: req.user = user
  6. Call: next()
  ↓
  If token invalid → Return 401 Unauthorized
  If valid → Proceed to controller
```

---

## Product Management Workflow

### 1. Get All Products (with Filters)

```
FRONTEND (Products.js)
  ↓
  useEffect(() => { fetchProducts() }, [page, search, category])
  ↓
  Call: getProducts({ page: 1, limit: 10, search: 'laptop', category: 'Electronics' })
  ↓
GET /api/products?page=1&limit=10&search=laptop&category=Electronics
  Headers: { Authorization: "Bearer ..." }
  ↓
BACKEND FLOW:
  ↓
server.js → app.use('/api/products', productRoutes)
  ↓
productRoutes.js → router.get('/', protect, getProducts)
  ↓
authMiddleware.protect() → Verifies JWT, attaches req.user
  ↓
productController.getProducts()
  ↓
  1. Parse query params:
     - page = req.query.page || 1
     - limit = req.query.limit || 10
     - search = req.query.search
     - category = req.query.category
  
  2. Build MongoDB query:
     query = {
       category: 'Electronics',
       $or: [
         { name: { $regex: 'laptop', $options: 'i' } },
         { sku: { $regex: 'laptop', $options: 'i' } },
         { description: { $regex: 'laptop', $options: 'i' } }
       ]
     }
  
  3. Execute query with pagination:
     Product.find(query)
       .populate('supplier', 'name companyName')
       .populate('addedBy', 'name email')
       .limit(10)
       .skip(0)
       .sort({ createdAt: -1 })
  
  4. Count total documents:
     Product.countDocuments(query)
  
  5. Return response:
     res.json({
       products: [...],
       currentPage: 1,
       totalPages: 3,
       totalProducts: 25
     })
  ↓
MONGODB OPERATIONS:
  ↓
  Query: db.products.find({ category: 'Electronics', $or: [...] })
           .populate('supplier')
           .limit(10).skip(0).sort({ createdAt: -1 })
  ↓
  Joins: suppliers collection (via ObjectId reference)
         users collection (via addedBy reference)
  ↓
  Returns: Array of product documents with populated references
  ↓
FRONTEND RECEIVES:
  ↓
  setProducts(response.products)
  setTotalPages(response.totalPages)
  ↓
  React re-renders table with data
```

### 2. Create Product (Admin/Manager Only)

```
FRONTEND (Products.js)
  ↓
  User clicks "Add Product" → Modal opens
  ↓
  User fills form:
    - name: "HP Laptop"
    - sku: "LAP-003"
    - category: "Electronics"
    - costPrice: 500
    - sellingPrice: 700
    - quantity: 10
    - reorderLevel: 5
    - supplier: "507f..." (selected from dropdown)
  ↓
  onClick Save → handleCreateProduct()
  ↓
POST /api/products
  Headers: { Authorization: "Bearer ..." }
  Body: {
    name: "HP Laptop",
    sku: "LAP-003",
    category: "Electronics",
    costPrice: 500,
    sellingPrice: 700,
    quantity: 10,
    reorderLevel: 5,
    supplier: "507f1f77bcf86cd799439011"
  }
  ↓
BACKEND MIDDLEWARE CHAIN:
  ↓
productRoutes.js → router.post('/', protect, authorize('admin', 'manager'), createProduct)
  ↓
Step 1: authMiddleware.protect()
  - Verifies JWT token
  - Attaches req.user = { _id, name, email, role: 'admin' }
  - Calls next()
  ↓
Step 2: authMiddleware.authorize('admin', 'manager')
  - Checks: req.user.role in ['admin', 'manager']
  - If role = 'staff' → Return 403 Forbidden
  - If role = 'admin' or 'manager' → Calls next()
  ↓
Step 3: productController.createProduct()
  ↓
  1. Extract data: const { name, sku, category, ... } = req.body
  
  2. Validate SKU uniqueness:
     const existing = await Product.findOne({ sku: 'LAP-003' })
     if (existing) return res.status(400).json({ message: 'SKU exists' })
  
  3. Create product:
     const product = await Product.create({
       name: "HP Laptop",
       sku: "LAP-003",
       category: "Electronics",
       costPrice: 500,
       sellingPrice: 700,
       quantity: 10,
       reorderLevel: 5,
       supplier: ObjectId("507f..."),
       addedBy: req.user._id  // Current logged-in user
     })
  
  4. Populate references:
     await product.populate('supplier addedBy')
  
  5. Return response:
     res.status(201).json(product)
  ↓
MONGODB OPERATION:
  ↓
  db.products.insertOne({
    name: "HP Laptop",
    sku: "LAP-003",
    category: "Electronics",
    costPrice: 500,
    sellingPrice: 700,
    quantity: 10,
    reorderLevel: 5,
    supplier: ObjectId("507f1f77bcf86cd799439011"),
    addedBy: ObjectId("507f1f77bcf86cd799439022"),
    createdAt: ISODate("2025-12-31T10:30:00Z"),
    updatedAt: ISODate("2025-12-31T10:30:00Z")
  })
  ↓
FRONTEND RECEIVES:
  ↓
  setProducts([newProduct, ...products])  // Add to beginning of array
  setShowModal(false)  // Close modal
  showSuccessMessage("Product created successfully")
```

### 3. Update Product

```
FRONTEND
  ↓
  User clicks Edit icon → Modal opens with pre-filled data
  ↓
  User changes quantity: 10 → 15
  ↓
PUT /api/products/507f1f77bcf86cd799439011
  Body: { quantity: 15 }
  ↓
BACKEND
  ↓
productController.updateProduct()
  ↓
  1. Find product: Product.findById(req.params.id)
  2. Update fields: product.quantity = 15
  3. Save: await product.save()
  4. Return: res.json(product)
  ↓
MONGODB
  ↓
  db.products.findByIdAndUpdate(
    "507f1f77bcf86cd799439011",
    { $set: { quantity: 15, updatedAt: new Date() } }
  )
  ↓
FRONTEND
  ↓
  Update state with new product data
  Close modal
```

### 4. Delete Product (Admin Only)

```
FRONTEND
  ↓
  Admin clicks Delete icon → Confirmation dialog
  ↓
  User confirms
  ↓
DELETE /api/products/507f1f77bcf86cd799439011
  ↓
BACKEND
  ↓
Middleware: protect, authorize('admin', 'manager')
  ↓
productController.deleteProduct()
  ↓
  await Product.findByIdAndDelete(req.params.id)
  ↓
MONGODB
  ↓
  db.products.deleteOne({ _id: ObjectId("507f...") })
  ↓
FRONTEND
  ↓
  setProducts(products.filter(p => p._id !== deletedId))
```

---

## Purchase Order Workflow

### 1. Create Purchase Order

```
FRONTEND (PurchaseOrders.js)
  ↓
  Manager clicks "Create PO" → Modal opens
  ↓
  User fills:
    - Supplier: Tech Supplier Co
    - Items: [
        { product: Dell Laptop, quantity: 50, unitPrice: 500 },
        { product: HP Mouse, quantity: 100, unitPrice: 15 }
      ]
    - Expected Delivery: 2026-01-15
    - Notes: "Urgent order"
  ↓
POST /api/purchase-orders
  Body: {
    supplier: "507f...",
    items: [
      { product: "507a...", orderedQuantity: 50, unitPrice: 500 },
      { product: "507b...", orderedQuantity: 100, unitPrice: 15 }
    ],
    expectedDeliveryDate: "2026-01-15",
    notes: "Urgent order"
  }
  ↓
BACKEND (purchaseOrderController.createPurchaseOrder)
  ↓
  1. Validate items exist in Products collection
  
  2. Create PO:
     const po = await PurchaseOrder.create({
       supplier: req.body.supplier,
       items: req.body.items,
       expectedDeliveryDate: req.body.expectedDeliveryDate,
       notes: req.body.notes,
       status: 'draft',
       createdBy: req.user._id
     })
  
  3. Pre-save hook (in PurchaseOrder model) triggers:
     - Auto-generate PO number: "PO-20251231-0001"
     - Calculate total: 50*500 + 100*15 = $26,500
  
  4. Populate references:
     await po.populate('supplier items.product createdBy')
  
  5. Return: res.status(201).json(po)
  ↓
MONGODB
  ↓
  db.purchaseorders.insertOne({
    poNumber: "PO-20251231-0001",
    supplier: ObjectId("507f..."),
    items: [
      { product: ObjectId("507a..."), orderedQuantity: 50, receivedQuantity: 0, unitPrice: 500 },
      { product: ObjectId("507b..."), orderedQuantity: 100, receivedQuantity: 0, unitPrice: 15 }
    ],
    status: "draft",
    orderDate: ISODate("2025-12-31T10:00:00Z"),
    expectedDeliveryDate: ISODate("2026-01-15T00:00:00Z"),
    totalAmount: 26500,
    notes: "Urgent order",
    createdBy: ObjectId("507f..."),
    createdAt: ISODate("2025-12-31T10:00:00Z")
  })
  ↓
FRONTEND
  ↓
  Add new PO to list
  Close modal
```

### 2. Receive Purchase Order Items (Critical Workflow)

```
FRONTEND
  ↓
  Manager clicks "Receive" button on PO row
  ↓
  Modal displays all items with input fields:
    - Dell Laptop (Ordered: 50, Received: 0) → Input: 30
    - HP Mouse (Ordered: 100, Received: 0) → Input: 100
  ↓
  Manager enters received quantities and clicks "Confirm"
  ↓
POST /api/purchase-orders/507f1f77bcf86cd799439011/receive
  Body: {
    items: [
      { product: "507a...", receivedQuantity: 30 },
      { product: "507b...", receivedQuantity: 100 }
    ]
  }
  ↓
BACKEND (purchaseOrderController.receivePurchaseOrder)
  ↓
  1. Find PO:
     const po = await PurchaseOrder.findById(req.params.id)
  
  2. Validate items:
     - Ensure products exist in PO
     - Ensure not over-receiving
  
  3. Update PO items received quantities:
     req.body.items.forEach(receivedItem => {
       const poItem = po.items.find(i => i.product.toString() === receivedItem.product)
       poItem.receivedQuantity += receivedItem.receivedQuantity
     })
     
     Result:
       - Dell Laptop: receivedQuantity = 0 + 30 = 30
       - HP Mouse: receivedQuantity = 0 + 100 = 100
  
  4. UPDATE PRODUCT INVENTORY (Critical step):
     for (let item of req.body.items) {
       await Product.findByIdAndUpdate(item.product, {
         $inc: { quantity: item.receivedQuantity }
       })
     }
     
     MongoDB operations:
       - db.products.update({ _id: "507a..." }, { $inc: { quantity: 30 } })
       - db.products.update({ _id: "507b..." }, { $inc: { quantity: 100 } })
  
  5. Auto-update PO status:
     const allReceived = po.items.every(i => i.receivedQuantity >= i.orderedQuantity)
     const anyReceived = po.items.some(i => i.receivedQuantity > 0)
     
     if (allReceived) {
       po.status = 'received'
       po.receivedDate = new Date()
     } else if (anyReceived) {
       po.status = 'partially-received'
     }
     
     Result: status = 'partially-received' (Dell: 30/50, Mouse: 100/100)
  
  6. Save PO:
     await po.save()
  
  7. Return updated PO:
     res.json(po)
  ↓
MONGODB OPERATIONS (3 updates):
  ↓
  Operation 1: Update PurchaseOrder
    db.purchaseorders.findByIdAndUpdate("507f...", {
      'items.0.receivedQuantity': 30,
      'items.1.receivedQuantity': 100,
      status: 'partially-received',
      updatedAt: ISODate("2025-12-31T11:00:00Z")
    })
  
  Operation 2: Update Product 1 (Dell Laptop)
    db.products.findByIdAndUpdate("507a...", {
      $inc: { quantity: 30 }  // quantity: 15 → 45
    })
  
  Operation 3: Update Product 2 (HP Mouse)
    db.products.findByIdAndUpdate("507b...", {
      $inc: { quantity: 100 }  // quantity: 8 → 108
    })
  ↓
FRONTEND
  ↓
  Update PO in state with new receivedQuantity values
  Close receive modal
  Show success message: "Items received successfully"
  
  If user navigates to Products page:
    - Dell Laptop quantity now shows 45 (was 15)
    - HP Mouse quantity now shows 108 (was 8)
```

### 3. Change PO Status

```
FRONTEND
  ↓
  Manager selects "Ordered" from status dropdown
  ↓
PUT /api/purchase-orders/507f.../
  Body: { status: 'ordered' }
  ↓
BACKEND
  ↓
  Update: po.status = 'ordered'
  Save to database
  ↓
FRONTEND
  ↓
  Update UI with new status badge
```

---

## Sales Workflow

### Creating a Sale (Decreases Inventory)

```
FRONTEND (Sales.js)
  ↓
  User clicks "Create Sale" → Modal opens
  ↓
  User fills:
    - Customer: John Doe
    - Payment: Cash
    - Items: [
        { product: Dell Laptop, quantity: 2, unitPrice: 700 },
        { product: HP Mouse, quantity: 5, unitPrice: 20 }
      ]
    - Discount: 50
  ↓
  Calculate:
    - Subtotal: (2*700) + (5*20) = 1500
    - Discount: 50
    - Total: 1450
  ↓
POST /api/sales
  Body: {
    customerName: "John Doe",
    paymentMethod: "cash",
    items: [
      { product: "507a...", quantity: 2, unitPrice: 700 },
      { product: "507b...", quantity: 5, unitPrice: 20 }
    ],
    discount: 50,
    totalAmount: 1450
  }
  ↓
BACKEND (saleController.createSale)
  ↓
  1. Validate stock availability:
     for (let item of req.body.items) {
       const product = await Product.findById(item.product)
       if (product.quantity < item.quantity) {
         return res.status(400).json({ 
           message: `Insufficient stock for ${product.name}` 
         })
       }
     }
  
  2. Generate invoice number:
     const lastSale = await Sale.findOne().sort({ createdAt: -1 })
     invoiceNumber = "INV-20251231-0042"
  
  3. Create sale:
     const sale = await Sale.create({
       invoiceNumber: "INV-20251231-0042",
       customerName: "John Doe",
       paymentMethod: "cash",
       items: req.body.items,
       subtotal: 1500,
       discount: 50,
       totalAmount: 1450,
       createdBy: req.user._id
     })
  
  4. DECREASE INVENTORY (Critical):
     for (let item of req.body.items) {
       await Product.findByIdAndUpdate(item.product, {
         $inc: { quantity: -item.quantity }
       })
     }
     
     MongoDB operations:
       - Dell Laptop: quantity 45 → 43 (sold 2)
       - HP Mouse: quantity 108 → 103 (sold 5)
  
  5. Return sale:
     res.status(201).json(sale)
  ↓
MONGODB OPERATIONS:
  ↓
  Insert sale:
    db.sales.insertOne({
      invoiceNumber: "INV-20251231-0042",
      customerName: "John Doe",
      items: [...],
      totalAmount: 1450,
      createdBy: ObjectId("..."),
      createdAt: ISODate("...")
    })
  
  Update products:
    db.products.update({ _id: "507a..." }, { $inc: { quantity: -2 } })
    db.products.update({ _id: "507b..." }, { $inc: { quantity: -5 } })
  ↓
FRONTEND
  ↓
  Add sale to list
  Show success: "Sale created - Invoice: INV-20251231-0042"
  Close modal
  
  Product quantities updated in real-time (if Products page is open)
```

---

## Low Stock Alert Workflow

### 1. Automatic Scheduled Alert (Cron Job)

```
SERVER STARTUP (server.js)
  ↓
  scheduleLowStockAlerts() called
  ↓
services/cronJobs.js
  ↓
  cron.schedule('0 9 * * *', async () => {
    await checkAndAlertLowStock()
  })
  
  Cron expression: '0 9 * * *'
    - 0: minute (9:00)
    - 9: hour (9 AM)
    - *: every day
    - *: every month
    - *: every day of week
  ↓
DAILY AT 9:00 AM:
  ↓
checkAndAlertLowStock() executes:
  ↓
  1. Find low stock products:
     const lowStockProducts = await Product.find({
       $expr: { $lte: ['$quantity', '$reorderLevel'] }
     }).populate('supplier')
     
     MongoDB query:
       db.products.find({
         $expr: { $lte: ['$quantity', '$reorderLevel'] }
       })
       
     Example results:
       - Dell Laptop (quantity: 43, reorderLevel: 50) ✓
       - HP Mouse (quantity: 8, reorderLevel: 25) ✓
       - HDMI Cable (quantity: 18, reorderLevel: 50) ✓
  
  2. Get recipients (admin and manager only):
     const adminUsers = await User.find({
       role: { $in: ['admin', 'manager'] },
       isActive: true
     })
     
     MongoDB query:
       db.users.find({ role: { $in: ['admin', 'manager'] }, isActive: true })
     
     Result:
       recipients = ['admin@inventory.com', 'manager@inventory.com']
  
  3. Send email:
     await sendLowStockAlert(lowStockProducts, recipients)
  ↓
services/emailService.js → sendLowStockAlert()
  ↓
  1. Create transporter:
     if (process.env.EMAIL_HOST) {
       // Production: Use SMTP (Gmail, SendGrid, etc.)
       transporter = nodemailer.createTransport({ host, port, auth })
     } else {
       // Development: Console output
       transporter = { sendMail: (opts) => console.log(opts) }
     }
  
  2. Format email content:
     const mailOptions = {
       to: 'admin@inventory.com, manager@inventory.com',
       subject: 'Low Stock Alert - 3 Products Need Reordering',
       html: `
         <h2>Low Stock Alert</h2>
         <p>3 product(s) need reordering:</p>
         <ul>
           <li>Dell Laptop - Stock: 43, Reorder Level: 50</li>
           <li>HP Mouse - Stock: 8, Reorder Level: 25</li>
           <li>HDMI Cable - Stock: 18, Reorder Level: 50</li>
         </ul>
       `,
       text: '...' // Plain text version
     }
  
  3. Send email:
     await transporter.sendMail(mailOptions)
  
  4. Log to database:
     await EmailLog.create({
       emailType: 'low-stock-alert',
       recipients: ['admin@inventory.com', 'manager@inventory.com'],
       subject: 'Low Stock Alert - 3 Products Need Reordering',
       body: '...',
       status: 'sent',
       sentAt: new Date(),
       metadata: { productCount: 3 }
     })
  ↓
MONGODB
  ↓
  db.emaillogs.insertOne({
    emailType: 'low-stock-alert',
    recipients: ['admin@inventory.com', 'manager@inventory.com'],
    subject: '...',
    status: 'sent',
    sentAt: ISODate("2025-12-31T09:00:00Z"),
    metadata: { productCount: 3 }
  })
  ↓
RESULT:
  ↓
  Development mode: Email printed to backend console
  Production mode: Email sent to admin and manager Gmail accounts
```

### 2. Manual Alert Trigger

```
FRONTEND (Dashboard.js)
  ↓
  Dashboard displays: "3 products are low in stock"
  ↓
  Admin/Manager clicks "Send Low Stock Alert" button
  ↓
POST /api/alerts/low-stock
  Headers: { Authorization: "Bearer ..." }
  ↓
BACKEND
  ↓
alertRoutes.js: router.post('/low-stock', protect, authorize('admin', 'manager'), ...)
  ↓
Middleware chain:
  1. protect() - Verify JWT
  2. authorize('admin', 'manager') - Check role
  3. If staff tries → 403 Forbidden
  ↓
Route handler calls: checkAndAlertLowStock()
  ↓
  [Same process as automated alert above]
  ↓
Response: {
  success: true,
  message: "Alert sent to 2 recipient(s)",
  productCount: 3,
  recipients: ['admin@inventory.com', 'manager@inventory.com']
}
  ↓
FRONTEND
  ↓
  Show success notification: "Alert sent successfully to 2 recipients"
```

---

## File Structure and Responsibilities

### Backend Files

```
backend/
├── server.js                          [Entry point, Express app setup]
│   └─> Registers all routes under /api
│   └─> Starts cron jobs
│   └─> Connects to MongoDB
│
├── config/
│   └── db.js                          [MongoDB connection]
│
├── models/                            [Mongoose schemas]
│   ├── User.js                        [User schema with password hashing]
│   ├── Product.js                     [Product schema with supplier reference]
│   ├── Supplier.js                    [Supplier schema]
│   ├── Sale.js                        [Sale schema with items array]
│   ├── PurchaseOrder.js               [PO schema with auto-numbering]
│   └── EmailLog.js                    [Email audit trail]
│
├── routes/                            [API route definitions]
│   ├── authRoutes.js                  [POST /login, /register, GET /users]
│   ├── productRoutes.js               [CRUD for products]
│   ├── supplierRoutes.js              [CRUD for suppliers]
│   ├── saleRoutes.js                  [CRUD for sales]
│   ├── reportRoutes.js                [GET /dashboard, /sales, /inventory]
│   ├── purchaseOrderRoutes.js         [CRUD + /receive endpoint]
│   └── alertRoutes.js                 [POST /low-stock]
│
├── controllers/                       [Business logic]
│   ├── authController.js              [Login, register, profile management]
│   ├── productController.js           [Product CRUD with filters/pagination]
│   ├── supplierController.js          [Supplier management]
│   ├── saleController.js              [Sale creation with inventory updates]
│   ├── reportController.js            [Dashboard stats, reports]
│   └── purchaseOrderController.js     [PO management with receive logic]
│
├── middleware/
│   └── authMiddleware.js              [JWT verification and role authorization]
│       ├── protect()                  [Verifies JWT token]
│       └── authorize(...roles)        [Checks user role]
│
├── services/
│   ├── emailService.js                [Nodemailer email sending]
│   └── cronJobs.js                    [Scheduled low stock alerts]
│
└── .env                               [Environment variables]
    ├── PORT=5000
    ├── MONGODB_URI=mongodb://localhost:27017/inventory_management
    ├── JWT_SECRET=...
    └── EMAIL_HOST=... (optional for SMTP)
```

### Frontend Files

```
frontend/
├── src/
│   ├── index.js                       [App entry point]
│   │   └─> Wraps <App /> with <AuthProvider>
│   │
│   ├── App.js                         [Route configuration]
│   │   └─> Defines all routes
│   │   └─> Implements ProtectedRoute logic
│   │
│   ├── api/
│   │   └── api.js                     [Axios configuration]
│   │       ├── Axios instance with baseURL
│   │       ├── Request interceptor (adds JWT token)
│   │       └── All API function exports
│   │
│   ├── context/
│   │   └── AuthContext.js             [Authentication state management]
│   │       ├── login()
│   │       ├── logout()
│   │       ├── register()
│   │       └── Provides: user, isAuthenticated, isAdmin, etc.
│   │
│   ├── components/
│   │   ├── Layout.js                  [Main layout wrapper]
│   │   ├── Navbar.js                  [Top navigation bar]
│   │   └── Sidebar.js                 [Left sidebar navigation]
│   │
│   └── pages/                         [Page components]
│       ├── Login.js                   [Login form]
│       ├── Register.js                [Registration form]
│       ├── Dashboard.js               [Dashboard with stats]
│       ├── Products.js                [Product management page]
│       ├── Suppliers.js               [Supplier management page]
│       ├── Sales.js                   [Sales management page]
│       ├── PurchaseOrders.js          [PO management page]
│       ├── Reports.js                 [Reports page]
│       └── Users.js                   [User management (admin only)]
```

---

## Data Flow Diagrams

### Authentication Flow
```
┌─────────────┐     Login     ┌──────────────┐     JWT      ┌──────────┐
│   User      │ ────────────> │   Backend    │ ──────────>  │ MongoDB  │
│  (Browser)  │               │  (Express)   │              │          │
└─────────────┘               └──────────────┘              └──────────┘
       ↑                              │                            │
       │                              ↓                            │
       │                      Generate JWT Token                  │
       │                              │                            │
       │      Token + User Data       │                            │
       └──────────────────────────────┘                            │
                                                                   │
       Store in localStorage                              Verify credentials
       All future requests include token                          │
                                                                   ↓
                                                           Return user data
```

### Product Creation Flow
```
┌──────────┐   POST /products   ┌──────────────┐   Verify   ┌──────────────┐
│ Frontend │ ─────────────────> │  Middleware  │ ─────────> │ authMiddleware│
│ (React)  │                    │   Chain      │            │  .protect()   │
└──────────┘                    └──────────────┘            └──────────────┘
                                       │                            │
                                       ↓                            ↓
                            ┌──────────────────┐         Extract & verify JWT
                            │  Middleware      │                    │
                            │ authorize()      │ <──────────────────┘
                            └──────────────────┘
                                       │
                                       ↓
                              Check user role
                              (admin/manager?)
                                       │
                                       ↓
                            ┌──────────────────┐
                            │   Controller     │
                            │ createProduct()  │
                            └──────────────────┘
                                       │
                                       ↓
                            ┌──────────────────┐
                            │    MongoDB       │
                            │  Insert Product  │
                            └──────────────────┘
                                       │
                                       ↓
                            Return created product
```

### Purchase Order Receive Flow
```
┌──────────┐  POST /po/:id/receive  ┌────────────────┐
│ Frontend │ ─────────────────────> │   Middleware   │
└──────────┘                        │   (protect +   │
                                    │   authorize)   │
                                    └────────────────┘
                                            │
                                            ↓
                                    ┌────────────────┐
                                    │   Controller   │
                                    │ receivePO()    │
                                    └────────────────┘
                                            │
                        ┌───────────────────┼───────────────────┐
                        ↓                   ↓                   ↓
              ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
              │ Update PO    │   │ Update       │   │ Update       │
              │ received qty │   │ Product 1    │   │ Product 2    │
              │              │   │ +30 units    │   │ +100 units   │
              └──────────────┘   └──────────────┘   └──────────────┘
                        │                   │                   │
                        └───────────────────┼───────────────────┘
                                            ↓
                                    ┌────────────────┐
                                    │   Update PO    │
                                    │   status to    │
                                    │ 'partially-    │
                                    │  received'     │
                                    └────────────────┘
```

### Sales Creation Flow (Inventory Decrease)
```
┌──────────┐   POST /sales   ┌──────────────┐
│ Frontend │ ──────────────> │  Controller  │
│          │                 │ createSale() │
└──────────┘                 └──────────────┘
                                     │
                     ┌───────────────┼───────────────┐
                     ↓               ↓               ↓
           ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
           │ Validate    │  │ Create Sale │  │ Decrease    │
           │ Stock       │  │ Document    │  │ Product     │
           │ Available   │  │             │  │ Quantities  │
           └─────────────┘  └─────────────┘  └─────────────┘
                 │                  │                  │
                 ↓                  ↓                  ↓
           Check each item    Insert to         Update each
           quantity vs        db.sales          product:
           product.quantity   collection        quantity -= sold
```

---

## API Endpoints Reference

### Authentication Endpoints
```
POST   /api/auth/register       - Register new user (public)
POST   /api/auth/login          - Login user (public)
GET    /api/auth/me             - Get current user (protected)
PUT    /api/auth/profile        - Update profile (protected)
GET    /api/auth/users          - Get all users (admin only)
```

### Product Endpoints
```
GET    /api/products                        - Get all (protected, with filters)
GET    /api/products/:id                    - Get single (protected)
POST   /api/products                        - Create (admin, manager)
PUT    /api/products/:id                    - Update (admin, manager)
DELETE /api/products/:id                    - Delete (admin, manager)
GET    /api/products/alerts/low-stock       - Get low stock (protected)
```

### Supplier Endpoints
```
GET    /api/suppliers                       - Get all (protected)
GET    /api/suppliers/:id                   - Get single (protected)
POST   /api/suppliers                       - Create (admin, manager)
PUT    /api/suppliers/:id                   - Update (admin, manager)
DELETE /api/suppliers/:id                   - Delete (admin)
```

### Sales Endpoints
```
GET    /api/sales                           - Get all (protected)
GET    /api/sales/:id                       - Get single (protected)
POST   /api/sales                           - Create (protected)
PUT    /api/sales/:id                       - Update (admin, manager)
DELETE /api/sales/:id                       - Delete (admin)
```

### Purchase Order Endpoints
```
GET    /api/purchase-orders                 - Get all (admin, manager)
GET    /api/purchase-orders/:id             - Get single (protected)
POST   /api/purchase-orders                 - Create (admin, manager)
PUT    /api/purchase-orders/:id             - Update (admin, manager)
DELETE /api/purchase-orders/:id             - Delete (admin)
POST   /api/purchase-orders/:id/receive     - Receive items (admin, manager)
```

### Report Endpoints
```
GET    /api/reports/dashboard               - Dashboard stats (protected)
GET    /api/reports/sales                   - Sales report (protected)
GET    /api/reports/inventory               - Inventory report (protected)
GET    /api/reports/suppliers               - Supplier report (protected)
```

### Alert Endpoints
```
POST   /api/alerts/low-stock                - Trigger alert (admin, manager)
```

---

## Setup and Run

### Prerequisites
- Node.js v14+
- MongoDB running on localhost:27017
- npm or yarn

### Installation

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm start
```

### Access
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

### Test Credentials
```
Admin:
  Email: admin@inventory.com
  Password: admin123

Manager:
  Email: manager@inventory.com
  Password: admin123

Staff:
  Email: staff@inventory.com
  Password: admin123
```

---

**Document Version**: 1.0  
**Last Updated**: December 31, 2025  
**Project**: MERN Inventory Management System
