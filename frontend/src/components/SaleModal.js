import React, { useState } from 'react';
import { useInventory } from '../context/InventoryContext';

const SaleModal = ({ products, onClose }) => {
  const { addSale } = useInventory();
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    paymentMethod: 'Cash',
    discount: '0',
    tax: '0',
    notes: ''
  });
  const [saleItems, setSaleItems] = useState([{
    product: '',
    quantity: 1
  }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...saleItems];
    newItems[index][field] = value;
    setSaleItems(newItems);
  };

  const addItem = () => {
    setSaleItems([...saleItems, { product: '', quantity: 1 }]);
  };

  const removeItem = (index) => {
    if (saleItems.length > 1) {
      setSaleItems(saleItems.filter((_, i) => i !== index));
    }
  };

  const calculateTotal = () => {
    let total = 0;
    saleItems.forEach(item => {
      const product = products.find(p => p._id === item.product);
      if (product) {
        total += product.price * item.quantity;
      }
    });
    return total;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validate items
    const validItems = saleItems.filter(item => item.product && item.quantity > 0);
    if (validItems.length === 0) {
      setError('Please add at least one product');
      setLoading(false);
      return;
    }

    try {
      const submitData = {
        ...formData,
        items: validItems,
        discount: parseFloat(formData.discount) || 0,
        tax: parseFloat(formData.tax) || 0
      };

      await addSale(submitData);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create sale');
    } finally {
      setLoading(false);
    }
  };

  const subtotal = calculateTotal();
  const finalAmount = subtotal - parseFloat(formData.discount || 0) + parseFloat(formData.tax || 0);

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '800px' }}>
        <div className="modal-header">
          <h2>Create New Sale</h2>
          <button onClick={onClose} className="close-btn">&times;</button>
        </div>

        {error && <div className="error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <h3 style={{ marginBottom: '15px' }}>Customer Information</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Customer Name *</label>
              <input
                type="text"
                name="customerName"
                value={formData.customerName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="customerEmail"
                value={formData.customerEmail}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="customerPhone"
                value={formData.customerPhone}
                onChange={handleChange}
              />
            </div>
          </div>

          <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>Sale Items</h3>
          {saleItems.map((item, index) => (
            <div key={index} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'flex-end' }}>
              <div className="form-group" style={{ flex: 2 }}>
                <label>Product *</label>
                <select
                  value={item.product}
                  onChange={(e) => handleItemChange(index, 'product', e.target.value)}
                  required
                >
                  <option value="">Select Product</option>
                  {products.map((prod) => (
                    <option key={prod._id} value={prod._id}>
                      {prod.name} - ${prod.price} (Stock: {prod.quantity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label>Quantity *</label>
                <input
                  type="number"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))}
                  min="1"
                  required
                />
              </div>

              <button
                type="button"
                onClick={() => removeItem(index)}
                className="btn btn-danger"
                disabled={saleItems.length === 1}
              >
                Remove
              </button>
            </div>
          ))}

          <button type="button" onClick={addItem} className="btn btn-secondary" style={{ marginBottom: '20px' }}>
            + Add Item
          </button>

          <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>Payment Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Payment Method *</label>
              <select name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} required>
                <option value="Cash">Cash</option>
                <option value="Credit Card">Credit Card</option>
                <option value="Debit Card">Debit Card</option>
                <option value="Online Transfer">Online Transfer</option>
                <option value="Check">Check</option>
              </select>
            </div>

            <div className="form-group">
              <label>Discount ($)</label>
              <input
                type="number"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>

            <div className="form-group">
              <label>Tax ($)</label>
              <input
                type="number"
                name="tax"
                value={formData.tax}
                onChange={handleChange}
                min="0"
                step="0.01"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows="2"
            />
          </div>

          <div style={{ background: '#f5f5f5', padding: '15px', borderRadius: '5px', marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <strong>Subtotal:</strong>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <strong>Discount:</strong>
              <span>-${parseFloat(formData.discount || 0).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
              <strong>Tax:</strong>
              <span>+${parseFloat(formData.tax || 0).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '18px', fontWeight: 'bold', borderTop: '2px solid #ddd', paddingTop: '10px' }}>
              <span>Total:</span>
              <span>${finalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: '20px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Processing...' : 'Complete Sale'}
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SaleModal;
