import React, { useState, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import { useAuth } from '../context/AuthContext';
import { getSuppliers } from '../api/api';
import ProductModal from '../components/ProductModal';

const Products = () => {
  const { products, fetchProducts, removeProduct, loading } = useInventory();

  const { isAdmin, isManager } = useAuth();
  const canModify = isAdmin || isManager;
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [suppliers, setSuppliers] = useState([]);

  useEffect(() => {
    loadProducts();
    loadSuppliers();
  }, [search, category, status]);

  const loadProducts = async () => {
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    if (status) params.status = status;
    await fetchProducts(params);
  };

  const loadSuppliers = async () => {
    try {
      const { data } = await getSuppliers({ limit: 100 });
      setSuppliers(data.suppliers);
    } catch (err) {
      console.error('Failed to load suppliers');
    }
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await removeProduct(id);
        alert('Product deleted successfully');
      } catch (err) {
        alert('Failed to delete product');
      }
    }
  };

  const handleAdd = () => {
    setSelectedProduct(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
    loadProducts();
  };

  return (
    <div>
      <div className="table-container">
        <div className="table-header">
          <h2>Products Inventory</h2>
          <div className="table-actions">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
            >
              <option value="">All Categories</option>
              <option value="Electronics">Electronics</option>
              <option value="Clothing">Clothing</option>
              <option value="Food">Food</option>
              <option value="Furniture">Furniture</option>
              <option value="Stationery">Stationery</option>
              <option value="Other">Other</option>
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
            >
              <option value="">All Status</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>
            {canModify && (
              <button onClick={handleAdd} className="btn btn-primary">
                Add Product
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading products...</div>
        ) : products.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>No products found</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Supplier</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>{product.sku}</td>
                  <td>{product.name}</td>
                  <td>{product.category}</td>
                  <td>${product.price.toFixed(2)}</td>
                  <td>{product.quantity}</td>
                  <td>
                    <span className={`status-badge ${
                      product.status === 'In Stock' ? 'success' : 
                      product.status === 'Low Stock' ? 'warning' : 'danger'
                    }`}>
                      {product.status}
                    </span>
                  </td>
                  <td>{product.supplier?.name || 'N/A'}</td>
                  <td>
                    {canModify && (
                      <>
                        <button 
                          onClick={() => handleEdit(product)} 
                          className="btn btn-secondary"
                          style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(product._id)} 
                          className="btn btn-danger"
                          style={{ padding: '5px 10px', fontSize: '12px' }}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <ProductModal
          product={selectedProduct}
          suppliers={suppliers}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default Products;
