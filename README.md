# MERN Stack Inventory Management System

A complete full-stack web application for managing inventory, sales, and suppliers built with MongoDB, Express.js, React.js, and Node.js.

## 📋 Features

### Backend Features
- ✅ RESTful API with proper HTTP methods and status codes
- ✅ MongoDB with Mongoose ODM including relationships
- ✅ JWT-based authentication and authorization
- ✅ Role-based access control (Admin, Manager, Staff)
- ✅ Data validation and error handling
- ✅ Pagination, filtering, and searching
- ✅ Environment variables for configuration
- ✅ Password hashing with bcrypt

### Frontend Features
- ✅ Responsive design (mobile-friendly)
- ✅ State management with Context API
- ✅ Form handling with validation
- ✅ Protected routes based on user roles
- ✅ API integration with Axios
- ✅ Clean, modular component structure
- ✅ Loading states and user feedback
- ✅ Dashboard with statistics
- ✅ Product management (CRUD operations)
- ✅ Supplier management
- ✅ Sales tracking with invoice generation
- ✅ Comprehensive reports

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
cd "c:\Users\huzai\OneDrive\Desktop\MERN Inventory"
```

2. **Backend Setup**
```bash
cd backend
npm install
```

3. **Create .env file in backend directory**
```bash
cp .env.example .env
```

Edit the `.env` file with your configuration:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/inventory_management
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d
CLIENT_URL=http://localhost:3000
```

4. **Frontend Setup**
```bash
cd ../frontend
npm install
```

5. **Start MongoDB**
Make sure MongoDB is running on your system:
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas connection string in .env
```

### Running the Application

1. **Start Backend Server**
```bash
cd backend
npm run dev
```
Backend will run on http://localhost:5000

2. **Start Frontend Development Server**
```bash
cd frontend
npm start
```
Frontend will run on http://localhost:3000

## 📁 Project Structure

```
MERN Inventory/
├── backend/
│   ├── config/
│   │   └── db.js                 # Database configuration
│   ├── controllers/
│   │   ├── authController.js     # Authentication logic
│   │   ├── productController.js  # Product operations
│   │   ├── supplierController.js # Supplier operations
│   │   ├── saleController.js     # Sales operations
│   │   └── reportController.js   # Reports generation
│   ├── middleware/
│   │   └── authMiddleware.js     # JWT verification & authorization
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Product.js            # Product schema
│   │   ├── Supplier.js           # Supplier schema
│   │   └── Sale.js               # Sale schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── productRoutes.js
│   │   ├── supplierRoutes.js
│   │   ├── saleRoutes.js
│   │   └── reportRoutes.js
│   ├── .env.example
│   ├── package.json
│   └── server.js                 # Entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── api/
    │   │   └── api.js            # API calls configuration
    │   ├── components/
    │   │   ├── Layout.js
    │   │   ├── Navbar.js
    │   │   ├── Sidebar.js
    │   │   ├── ProductModal.js
    │   │   ├── SupplierModal.js
    │   │   └── SaleModal.js
    │   ├── context/
    │   │   ├── AuthContext.js    # Authentication state
    │   │   └── InventoryContext.js # Inventory state
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── Dashboard.js
    │   │   ├── Products.js
    │   │   ├── Suppliers.js
    │   │   ├── Sales.js
    │   │   └── Reports.js
    │   ├── App.js
    │   ├── App.css
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## 🔐 User Roles & Permissions

### Admin
- Full access to all features
- Can delete products, suppliers, and sales
- User management

### Manager
- Can create, update products and suppliers
- Can view all reports
- Cannot delete resources

### Staff
- View-only access to products and suppliers
- Can create sales
- Limited report access

## 📊 API Endpoints

### Authentication
```
POST   /api/auth/register          Register new user
POST   /api/auth/login             Login user
GET    /api/auth/me                Get current user
PUT    /api/auth/profile           Update profile
GET    /api/auth/users             Get all users (Admin only)
```

### Products
```
GET    /api/products               Get all products (with pagination, search, filter)
GET    /api/products/:id           Get single product
POST   /api/products               Create product (Manager/Admin)
PUT    /api/products/:id           Update product (Manager/Admin)
DELETE /api/products/:id           Delete product (Admin)
GET    /api/products/alerts/low-stock  Get low stock products
```

### Suppliers
```
GET    /api/suppliers              Get all suppliers (with pagination, search)
GET    /api/suppliers/:id          Get single supplier
POST   /api/suppliers              Create supplier (Manager/Admin)
PUT    /api/suppliers/:id          Update supplier (Manager/Admin)
DELETE /api/suppliers/:id          Delete supplier (Admin)
```

### Sales
```
GET    /api/sales                  Get all sales (with pagination, filter)
GET    /api/sales/:id              Get single sale
POST   /api/sales                  Create sale
PUT    /api/sales/:id              Update sale (Manager/Admin)
DELETE /api/sales/:id              Delete sale (Admin)
```

### Reports
```
GET    /api/reports/dashboard      Get dashboard statistics
GET    /api/reports/sales          Get sales report (with date range)
GET    /api/reports/inventory      Get inventory report
GET    /api/reports/suppliers      Get supplier report
```

## 🎨 Key Features Explained

### 1. Dashboard
- Total products, suppliers, and sales count
- Revenue statistics for last 30 days
- Low stock alerts
- Top-selling products
- Recent sales list
- Category distribution

### 2. Product Management
- Add, edit, delete products
- SKU-based identification
- Category classification
- Stock tracking with alerts
- Supplier linkage
- Price management (cost & selling price)

### 3. Supplier Management
- Complete supplier information
- Address management
- Rating system
- Active/Inactive status
- Product association tracking

### 4. Sales Management
- Multi-item invoice creation
- Customer information
- Multiple payment methods
- Discount and tax calculation
- Automatic inventory update
- Invoice number generation

### 5. Reports
- Sales reports with date filtering
- Inventory reports by category
- Supplier performance reports
- Visual data representation

## 🔧 Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **cors** - Cross-origin resource sharing
- **dotenv** - Environment variables

### Frontend
- **React.js** - UI library
- **React Router** - Routing
- **Context API** - State management
- **Axios** - HTTP client
- **CSS3** - Styling (responsive)

## 📱 Responsive Design

The application is fully responsive and works seamlessly on:
- Desktop (1200px+)
- Tablet (768px - 1199px)
- Mobile (< 768px)

## 🔒 Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected API routes
- Role-based authorization
- Input validation
- XSS protection
- CORS configuration

## 🧪 Testing the Application

### Default Test Credentials
After first setup, register a new user:
```
Email: admin@test.com
Password: admin123
Role: Admin
```

### Test Workflow
1. Register/Login
2. Add suppliers
3. Add products (linked to suppliers)
4. Create sales (auto-updates inventory)
5. View dashboard and reports

## 📝 Assignment Requirements Checklist

### Backend Requirements ✅
- [x] RESTful API with proper HTTP methods and status codes
- [x] MongoDB with Mongoose ODM including relationships
- [x] Data validation and error handling
- [x] Pagination, filtering, and searching
- [x] Environment variables for configuration

### Frontend Requirements ✅
- [x] Responsive design (mobile-friendly)
- [x] State management (Context API)
- [x] Form handling with validation
- [x] Protected routes based on user roles
- [x] API integration with Axios
- [x] Clean, modular component structure
- [x] Loading states and user feedback

### Inventory System Features ✅
- [x] Product management
- [x] Supplier management
- [x] Sales tracking
- [x] Inventory tracking
- [x] Report generation
- [x] Low stock alerts
- [x] Category management

## 🚀 Deployment

### Backend Deployment (Heroku/Railway)
1. Push code to GitHub
2. Connect to deployment platform
3. Set environment variables
4. Deploy

### Frontend Deployment (Netlify/Vercel)
1. Build production version: `npm run build`
2. Deploy build folder
3. Set environment variables
4. Configure API URL

### Database (MongoDB Atlas)
1. Create cluster on MongoDB Atlas
2. Get connection string
3. Update MONGODB_URI in .env

## 📧 Support

For any queries or issues, please contact the development team.

## 📄 License

This project is created for educational purposes as part of the Web Technology course assignment.

---

**Developed with ❤️ using the MERN Stack**
