import React, { useState, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import { getProducts } from '../api/api';
import SaleModal from '../components/SaleModal';

const Sales = () => {
  const { sales, fetchSales, loading } = useInventory();
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);

  useEffect(() => {
    loadSales();
    loadProducts();
  }, [search]);

  const loadSales = async () => {
    const params = {};
    if (search) params.search = search;
    await fetchSales(params);
  };

  const loadProducts = async () => {
    try {
      const { data } = await getProducts({ limit: 100 });
      setProducts(data.products);
    } catch (err) {
      console.error('Failed to load products');
    }
  };

  const handleAdd = () => {
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    loadSales();
  };

  return (
    <div>
      <div className="table-container">
        <div className="table-header">
          <h2>Sales Management</h2>
          <div className="table-actions">
            <input
              type="text"
              placeholder="Search by customer or invoice..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd', width: '300px' }}
            />
            <button onClick={handleAdd} className="btn btn-primary">
              New Sale
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading sales...</div>
        ) : sales.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>No sales found</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Items</th>
                <th>Total Amount</th>
                <th>Payment Method</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((sale) => (
                <tr key={sale._id}>
                  <td>{sale.invoiceNumber}</td>
                  <td>{sale.customerName}</td>
                  <td>{sale.customerEmail || 'N/A'}</td>
                  <td>{sale.customerPhone || 'N/A'}</td>
                  <td>{sale.items.length}</td>
                  <td>${sale.finalAmount.toFixed(2)}</td>
                  <td>{sale.paymentMethod}</td>
                  <td>
                    <span className={`status-badge ${
                      sale.paymentStatus === 'Paid' ? 'success' : 
                      sale.paymentStatus === 'Pending' ? 'warning' : 'danger'
                    }`}>
                      {sale.paymentStatus}
                    </span>
                  </td>
                  <td>{new Date(sale.saleDate).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <SaleModal
          products={products}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default Sales;
