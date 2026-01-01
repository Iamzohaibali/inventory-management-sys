import React, { useState, useEffect } from 'react';
import { useInventory } from '../context/InventoryContext';
import { useAuth } from '../context/AuthContext';
import SupplierModal from '../components/SupplierModal';

const Suppliers = () => {
  const { suppliers, fetchSuppliers, removeSupplier, loading } = useInventory();
  const { isAdmin, isManager } = useAuth();
  const canModify = isAdmin || isManager;
  const [showModal, setShowModal] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadSuppliers();
  }, [search]);

  const loadSuppliers = async () => {
    const params = {};
    if (search) params.search = search;
    await fetchSuppliers(params);
  };

  const handleEdit = (supplier) => {
    setSelectedSupplier(supplier);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      try {
        await removeSupplier(id);
        alert('Supplier deleted successfully');
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete supplier');
      }
    }
  };

  const handleAdd = () => {
    setSelectedSupplier(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedSupplier(null);
    loadSuppliers();
  };

  return (
    <div>
      <div className="table-container">
        <div className="table-header">
          <h2>Suppliers Management</h2>
          <div className="table-actions">
            <input
              type="text"
              placeholder="Search suppliers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd' }}
            />
            {canModify && (
              <button onClick={handleAdd} className="btn btn-primary">
                Add Supplier
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading suppliers...</div>
        ) : suppliers.length === 0 ? (
          <div style={{ padding: '20px', textAlign: 'center' }}>No suppliers found</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Company Name</th>
                <th>Contact Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>City</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((supplier) => (
                <tr key={supplier._id}>
                  <td>{supplier.companyName}</td>
                  <td>{supplier.name}</td>
                  <td>{supplier.email}</td>
                  <td>{supplier.phone}</td>
                  <td>{supplier.address?.city || 'N/A'}</td>
                  <td>{'⭐'.repeat(supplier.rating)}</td>
                  <td>
                    <span className={`status-badge ${supplier.isActive ? 'success' : 'danger'}`}>
                      {supplier.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    {canModify && (
                      <>
                        <button 
                          onClick={() => handleEdit(supplier)} 
                          className="btn btn-secondary"
                          style={{ marginRight: '5px', padding: '5px 10px', fontSize: '12px' }}
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(supplier._id)} 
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
        <SupplierModal
          supplier={selectedSupplier}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
};

export default Suppliers;
