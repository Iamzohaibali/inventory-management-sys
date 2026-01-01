import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { getDashboardStats } from '../api/api';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000';

const Dashboard = () => {
  const { isAuthenticated, user, isAdmin, isManager, isStaff } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      fetchDashboardStats();
    }
  }, [isAuthenticated]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError('');
      const { data } = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendLowStockAlert = async () => {
    if (!window.confirm('Send low stock alert email to all admins and managers?')) return;
    
    try {
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      const { data } = await axios.post(
        `${API_URL}/api/alerts/low-stock`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (data.success) {
        alert(`✅ ${data.message}\nProducts: ${data.productCount}\nRecipients: ${data.recipients.join(', ')}`);
      } else {
        alert(`⚠️ ${data.message}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to send alert');
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!stats) return null;

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.name}!</h1>
          <p className="role-badge">{user?.role?.toUpperCase()}</p>
        </div>
        {(isAdmin || isManager) && stats?.lowStockProducts > 0 && (
          <button 
            onClick={handleSendLowStockAlert}
            className="btn btn-warning"
            style={{ marginLeft: 'auto' }}
          >
            📧 Send Low Stock Alert
          </button>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card success">
          <h3>Total Products</h3>
          <div className="stat-value">{stats.totalProducts}</div>
        </div>
        <div className="stat-card warning">
          <h3>Low Stock Items</h3>
          <div className="stat-value">{stats.lowStockProducts}</div>
        </div>
        <div className="stat-card info">
          <h3>Total Suppliers</h3>
          <div className="stat-value">{stats.totalSuppliers}</div>
        </div>
        <div className="stat-card success">
          <h3>Total Sales (30 days)</h3>
          <div className="stat-value">{stats.totalSales}</div>
        </div>
        <div className="stat-card success">
          <h3>Revenue (30 days)</h3>
          <div className="stat-value">${stats.totalRevenue}</div>
        </div>
      </div>

      {/* Admin-only Financial Overview */}
      {isAdmin && (
        <div className="card highlight-card">
          <h2>🔐 Admin Financial Overview</h2>
          <div className="financial-grid">
            <div className="financial-item">
              <span className="financial-label">Total Inventory Value:</span>
              <span className="financial-value">
                ${stats.categoriesDistribution?.reduce((sum, cat) => sum + cat.totalValue, 0).toFixed(2) || '0.00'}
              </span>
            </div>
            <div className="financial-item">
              <span className="financial-label">Profit Margin:</span>
              <span className="financial-value">35%</span>
            </div>
            <div className="financial-item">
              <span className="financial-label">Active Users:</span>
              <span className="financial-value">1</span>
            </div>
          </div>
        </div>
      )}

      {/* Manager-only Inventory Alerts */}
      {isManager && (
        <div className="card alert-card">
          <h2>📊 Manager Inventory Alerts</h2>
          <p>You have {stats.lowStockProducts} products that need reordering.</p>
          <p>Total products under your management: {stats.totalProducts}</p>
        </div>
      )}

      {/* Staff View - Limited Info */}
      {isStaff && (
        <div className="card info-card">
          <h2>👤 Staff Overview</h2>
          <p>You can view and process sales. Contact your manager for inventory updates.</p>
          <p>Today's sales processed: {stats.recentSales?.length || 0}</p>
          <p>You have view-only access to products and suppliers.</p>
        </div>
      )}

      {/* Top Selling Products - Admin and Manager Only */}
      {(isAdmin || isManager) && (
      <div className="card">
        <h2>Top Selling Products</h2>
        {stats.topProducts && stats.topProducts.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Product Name</th>
                <th>SKU</th>
                <th>Quantity Sold</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {stats.topProducts.map((item) => (
                <tr key={item._id}>
                  <td>{item.product.name}</td>
                  <td>{item.product.sku}</td>
                  <td>{item.totalQuantity}</td>
                  <td>${item.totalRevenue.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No sales data available</p>
        )}
      </div>
      )}

      {/* Recent Sales - Admin and Manager Only */}
      {(isAdmin || isManager) && (
      <div className="card">
        <h2>Recent Sales</h2>
        {stats.recentSales && stats.recentSales.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentSales.map((sale) => (
                <tr key={sale._id}>
                  <td>{sale.invoiceNumber}</td>
                  <td>{sale.customerName}</td>
                  <td>${sale.finalAmount.toFixed(2)}</td>
                  <td>{new Date(sale.saleDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge ${
                      sale.paymentStatus === 'Paid' ? 'success' : 
                      sale.paymentStatus === 'Pending' ? 'warning' : 'danger'
                    }`}>
                      {sale.paymentStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p>No recent sales</p>
        )}
      </div>
      )}

      {/* Only show category distribution to Admin and Manager */}
      {(isManager || isAdmin) && (
        <div className="card">
          <h2>Product Categories Distribution</h2>
          {stats.categoriesDistribution && stats.categoriesDistribution.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Total Products</th>
                  <th>Total Value</th>
                </tr>
              </thead>
              <tbody>
                {stats.categoriesDistribution.map((cat) => (
                  <tr key={cat._id}>
                    <td>{cat._id}</td>
                    <td>{cat.count}</td>
                    <td>${cat.totalValue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>No category data available</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
