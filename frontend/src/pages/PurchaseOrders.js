import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000';

const PurchaseOrders = () => {
  const { user, isAdmin, isManager } = useAuth();
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showReceiveModal, setShowReceiveModal] = useState(false);
  const [currentPO, setCurrentPO] = useState(null);
  const [formData, setFormData] = useState({
    supplier: '',
    items: [{ product: '', orderedQuantity: '', unitPrice: '' }],
    expectedDeliveryDate: '',
    notes: ''
  });
  const [receiveData, setReceiveData] = useState([]);

  const canModify = isAdmin || isManager;

  useEffect(() => {
    fetchPurchaseOrders();
    fetchProducts();
    fetchSuppliers();
  }, []);

  const fetchPurchaseOrders = async () => {
    try {
      setLoading(true);
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      const { data } = await axios.get(`${API_URL}/api/purchase-orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPurchaseOrders(data.purchaseOrders || []);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load purchase orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      const { data } = await axios.get(`${API_URL}/api/products`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProducts(data.products || []);
    } catch (err) {
      console.error('Failed to load products');
    }
  };

  const fetchSuppliers = async () => {
    try {
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      const { data } = await axios.get(`${API_URL}/api/suppliers`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuppliers(data.suppliers || []);
    } catch (err) {
      console.error('Failed to load suppliers');
    }
  };

  const handleAdd = () => {
    setCurrentPO(null);
    setFormData({
      supplier: '',
      items: [{ product: '', orderedQuantity: '', unitPrice: '' }],
      expectedDeliveryDate: '',
      notes: ''
    });
    setShowModal(true);
  };

  const handleAddItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { product: '', orderedQuantity: '', unitPrice: '' }]
    });
  };

  const handleRemoveItem = (index) => {
    const newItems = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: newItems });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({ ...formData, items: newItems });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      
      // Convert string values to numbers
      const processedData = {
        ...formData,
        items: formData.items.map(item => ({
          product: item.product,
          orderedQuantity: parseInt(item.orderedQuantity),
          unitPrice: parseFloat(item.unitPrice)
        }))
      };
      
      if (currentPO) {
        await axios.put(
          `${API_URL}/api/purchase-orders/${currentPO._id}`,
          processedData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Purchase order updated successfully');
      } else {
        await axios.post(
          `${API_URL}/api/purchase-orders`,
          processedData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Purchase order created successfully');
      }
      
      setShowModal(false);
      fetchPurchaseOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleReceive = (po) => {
    setCurrentPO(po);
    setReceiveData(po.items.map(item => ({
      productId: item.product._id,
      productName: item.product.name,
      orderedQuantity: item.orderedQuantity,
      receivedQuantity: item.orderedQuantity // Default to full quantity
    })));
    setShowReceiveModal(true);
  };

  const handleReceiveSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = JSON.parse(localStorage.getItem('user'))?.token;
      
      const processedData = {
        receivedItems: receiveData.map(item => ({
          productId: item.productId,
          receivedQuantity: parseInt(item.receivedQuantity)
        }))
      };
      
      await axios.post(
        `${API_URL}/api/purchase-orders/${currentPO._id}/receive`,
        processedData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      alert('Purchase order received. Inventory updated!');
      setShowReceiveModal(false);
      fetchPurchaseOrders();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to receive order');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this purchase order?')) {
      try {
        const token = JSON.parse(localStorage.getItem('user'))?.token;
        await axios.delete(`${API_URL}/api/purchase-orders/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        alert('Purchase order deleted');
        fetchPurchaseOrders();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete');
      }
    }
  };

  const handleStatusChange = async (poId, newStatus) => {
    if (window.confirm(`Change status to "${newStatus.replace('-', ' ').toUpperCase()}"?`)) {
      try {
        const token = JSON.parse(localStorage.getItem('user'))?.token;
        await axios.put(
          `${API_URL}/api/purchase-orders/${poId}`,
          { status: newStatus },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert('Status updated successfully');
        fetchPurchaseOrders();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to update status');
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusColors = {
      'draft': 'secondary',
      'ordered': 'warning',
      'partially-received': 'info',
      'received': 'success',
      'cancelled': 'danger'
    };
    return statusColors[status] || 'secondary';
  };

  if (loading) return <div>Loading purchase orders...</div>;

  return (
    <div>
      <div className="table-container">
        <div className="table-header">
          <h2>Purchase Orders</h2>
          <div className="table-actions">
            {canModify && (
              <button onClick={handleAdd} className="btn btn-primary">
                Create Purchase Order
              </button>
            )}
          </div>
        </div>

        <table className="table">
          <thead>
            <tr>
              <th>PO Number</th>
              <th>Supplier</th>
              <th>Items</th>
              <th>Total Amount</th>
              <th>Status</th>
              <th>Order Date</th>
              <th>Expected Delivery</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchaseOrders.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center' }}>
                  No purchase orders found
                </td>
              </tr>
            ) : (
              purchaseOrders.map((po) => (
                <tr key={po._id}>
                  <td><strong>{po.poNumber}</strong></td>
                  <td>{po.supplier?.companyName}</td>
                  <td>{po.items.length} items</td>
                  <td>${po.totalAmount.toFixed(2)}</td>
                  <td>
                    {canModify && po.status !== 'received' ? (
                      <select
                        value={po.status}
                        onChange={(e) => handleStatusChange(po._id, e.target.value)}
                        className={`badge badge-${getStatusBadge(po.status)}`}
                        style={{
                          padding: '5px 10px',
                          fontSize: '11px',
                          fontWeight: '600',
                          border: 'none',
                          cursor: 'pointer',
                          borderRadius: '12px'
                        }}
                      >
                        <option value="draft">DRAFT</option>
                        <option value="ordered">ORDERED</option>
                        <option value="partially-received" disabled>PARTIALLY RECEIVED</option>
                        <option value="received" disabled>RECEIVED</option>
                        <option value="cancelled">CANCELLED</option>
                      </select>
                    ) : (
                      <span className={`badge badge-${getStatusBadge(po.status)}`}>
                        {po.status.replace('-', ' ').toUpperCase()}
                      </span>
                    )}
                  </td>
                  <td>{new Date(po.orderDate).toLocaleDateString()}</td>
                  <td>
                    {po.expectedDeliveryDate 
                      ? new Date(po.expectedDeliveryDate).toLocaleDateString()
                      : 'N/A'}
                  </td>
                  <td>
                    {canModify && po.status !== 'received' && po.status !== 'cancelled' && (
                      <>
                        {(po.status === 'ordered' || po.status === 'partially-received') && (
                          <button
                            onClick={() => handleReceive(po)}
                            className="btn btn-success"
                            style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                          >
                            Receive
                          </button>
                        )}
                        {(po.status === 'draft' || po.status === 'ordered') && isAdmin && (
                          <button
                            onClick={() => handleDelete(po._id)}
                            className="btn btn-danger"
                            style={{ padding: '5px 10px', fontSize: '12px' }}
                          >
                            Delete
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <span className="close" onClick={() => setShowModal(false)}>&times;</span>
            <h2>{currentPO ? 'Edit' : 'Create'} Purchase Order</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Supplier *</label>
                <select
                  value={formData.supplier}
                  onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                  required
                >
                  <option value="">Select Supplier</option>
                  {suppliers.map(s => (
                    <option key={s._id} value={s._id}>{s.companyName}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Items *</label>
                {formData.items.map((item, index) => (
                  <div key={index} style={{ 
                    display: 'flex', 
                    gap: '10px', 
                    marginBottom: '10px',
                    alignItems: 'center'
                  }}>
                    <select
                      value={item.product}
                      onChange={(e) => handleItemChange(index, 'product', e.target.value)}
                      required
                      style={{ flex: 2 }}
                    >
                      <option value="">Select Product</option>
                      {products.map(p => (
                        <option key={p._id} value={p._id}>{p.name}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      placeholder="Quantity"
                      value={item.orderedQuantity}
                      onChange={(e) => handleItemChange(index, 'orderedQuantity', e.target.value)}
                      required
                      min="1"
                      style={{ flex: 1 }}
                    />
                    <input
                      type="number"
                      placeholder="Unit Price"
                      value={item.unitPrice}
                      onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                      required
                      min="0"
                      step="0.01"
                      style={{ flex: 1 }}
                    />
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(index)}
                        className="btn btn-danger"
                        style={{ padding: '5px 10px' }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="btn btn-secondary"
                  style={{ marginTop: '10px' }}
                >
                  + Add Item
                </button>
              </div>

              <div className="form-group">
                <label>Expected Delivery Date</label>
                <input
                  type="date"
                  value={formData.expectedDeliveryDate}
                  onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows="3"
                />
              </div>

              <button type="submit" className="btn btn-primary">
                {currentPO ? 'Update' : 'Create'} Purchase Order
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Receive Modal */}
      {showReceiveModal && (
        <div className="modal">
          <div className="modal-content">
            <span className="close" onClick={() => setShowReceiveModal(false)}>&times;</span>
            <h2>Receive Purchase Order: {currentPO?.poNumber}</h2>
            <form onSubmit={handleReceiveSubmit}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Ordered</th>
                    <th>Received Quantity *</th>
                  </tr>
                </thead>
                <tbody>
                  {receiveData.map((item, index) => (
                    <tr key={index}>
                      <td>{item.productName}</td>
                      <td>{item.orderedQuantity}</td>
                      <td>
                        <input
                          type="number"
                          value={item.receivedQuantity}
                          onChange={(e) => {
                            const newData = [...receiveData];
                            newData[index].receivedQuantity = e.target.value;
                            setReceiveData(newData);
                          }}
                          required
                          min="0"
                          max={item.orderedQuantity}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <button type="submit" className="btn btn-success">
                Confirm Receipt & Update Inventory
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseOrders;
