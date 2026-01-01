import React, { useState, useEffect } from 'react';
import { getSalesReport, getInventoryReport, getSupplierReport } from '../api/api';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('sales');
  const [salesReport, setSalesReport] = useState([]);
  const [inventoryReport, setInventoryReport] = useState([]);
  const [supplierReport, setSupplierReport] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    if (activeTab === 'sales') {
      loadSalesReport();
    } else if (activeTab === 'inventory') {
      loadInventoryReport();
    } else if (activeTab === 'suppliers') {
      loadSupplierReport();
    }
  }, [activeTab, dateRange]);

  const loadSalesReport = async () => {
    try {
      setLoading(true);
      const { data } = await getSalesReport({
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
        groupBy: 'day'
      });
      setSalesReport(data);
    } catch (err) {
      console.error('Failed to load sales report');
    } finally {
      setLoading(false);
    }
  };

  const loadInventoryReport = async () => {
    try {
      setLoading(true);
      const { data } = await getInventoryReport();
      setInventoryReport(data);
    } catch (err) {
      console.error('Failed to load inventory report');
    } finally {
      setLoading(false);
    }
  };

  const loadSupplierReport = async () => {
    try {
      setLoading(true);
      const { data } = await getSupplierReport();
      setSupplierReport(data);
    } catch (err) {
      console.error('Failed to load supplier report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card">
        <div style={{ borderBottom: '1px solid #ddd', marginBottom: '20px' }}>
          <button
            onClick={() => setActiveTab('sales')}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: activeTab === 'sales' ? '#4CAF50' : 'transparent',
              color: activeTab === 'sales' ? 'white' : '#666',
              cursor: 'pointer',
              marginRight: '10px'
            }}
          >
            Sales Report
          </button>
          <button
            onClick={() => setActiveTab('inventory')}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: activeTab === 'inventory' ? '#4CAF50' : 'transparent',
              color: activeTab === 'inventory' ? 'white' : '#666',
              cursor: 'pointer',
              marginRight: '10px'
            }}
          >
            Inventory Report
          </button>
          <button
            onClick={() => setActiveTab('suppliers')}
            style={{
              padding: '10px 20px',
              border: 'none',
              background: activeTab === 'suppliers' ? '#4CAF50' : 'transparent',
              color: activeTab === 'suppliers' ? 'white' : '#666',
              cursor: 'pointer'
            }}
          >
            Supplier Report
          </button>
        </div>

        {activeTab === 'sales' && (
          <div>
            <div style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
              />
            </div>

            {loading ? (
              <div className="loading">Loading report...</div>
            ) : salesReport.length === 0 ? (
              <p>No sales data for selected period</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Total Sales</th>
                    <th>Total Revenue</th>
                    <th>Total Discount</th>
                    <th>Total Tax</th>
                  </tr>
                </thead>
                <tbody>
                  {salesReport.map((item, index) => (
                    <tr key={index}>
                      <td>{item._id}</td>
                      <td>{item.totalSales}</td>
                      <td>${item.totalRevenue.toFixed(2)}</td>
                      <td>${item.totalDiscount.toFixed(2)}</td>
                      <td>${item.totalTax.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'inventory' && (
          <div>
            {loading ? (
              <div className="loading">Loading report...</div>
            ) : inventoryReport.length === 0 ? (
              <p>No inventory data available</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Total Products</th>
                    <th>Total Quantity</th>
                    <th>Total Value</th>
                    <th>Low Stock Items</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryReport.map((item, index) => (
                    <tr key={index}>
                      <td>{item._id}</td>
                      <td>{item.totalProducts}</td>
                      <td>{item.totalQuantity}</td>
                      <td>${item.totalValue.toFixed(2)}</td>
                      <td>{item.lowStockCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'suppliers' && (
          <div>
            {loading ? (
              <div className="loading">Loading report...</div>
            ) : supplierReport.length === 0 ? (
              <p>No supplier data available</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Company Name</th>
                    <th>Contact Name</th>
                    <th>Email</th>
                    <th>Products Count</th>
                    <th>Total Inventory Value</th>
                    <th>Rating</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {supplierReport.map((supplier) => (
                    <tr key={supplier._id}>
                      <td>{supplier.companyName}</td>
                      <td>{supplier.name}</td>
                      <td>{supplier.email}</td>
                      <td>{supplier.productsCount}</td>
                      <td>${supplier.totalInventoryValue.toFixed(2)}</td>
                      <td>{'⭐'.repeat(supplier.rating)}</td>
                      <td>
                        <span className={`status-badge ${supplier.isActive ? 'success' : 'danger'}`}>
                          {supplier.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
