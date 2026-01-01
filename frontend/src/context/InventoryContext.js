import React, { createContext, useState, useContext } from 'react';
import * as api from '../api/api';

const InventoryContext = createContext();

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};

export const InventoryProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Products
  const fetchProducts = async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.getProducts(params);
      setProducts(data.products);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch products');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addProduct = async (productData) => {
    try {
      setError(null);
      const { data } = await api.createProduct(productData);
      setProducts((prev) => [data, ...prev]);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add product');
      throw err;
    }
  };

  const updateProductItem = async (id, productData) => {
    try {
      setError(null);
      const { data } = await api.updateProduct(id, productData);
      setProducts((prev) =>
        prev.map((product) => (product._id === id ? data : product))
      );
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update product');
      throw err;
    }
  };

  const removeProduct = async (id) => {
    try {
      setError(null);
      await api.deleteProduct(id);
      setProducts((prev) => prev.filter((product) => product._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete product');
      throw err;
    }
  };

  // Suppliers
  const fetchSuppliers = async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.getSuppliers(params);
      setSuppliers(data.suppliers);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch suppliers');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addSupplier = async (supplierData) => {
    try {
      setError(null);
      const { data } = await api.createSupplier(supplierData);
      setSuppliers((prev) => [data, ...prev]);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add supplier');
      throw err;
    }
  };

  const updateSupplierItem = async (id, supplierData) => {
    try {
      setError(null);
      const { data } = await api.updateSupplier(id, supplierData);
      setSuppliers((prev) =>
        prev.map((supplier) => (supplier._id === id ? data : supplier))
      );
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update supplier');
      throw err;
    }
  };

  const removeSupplier = async (id) => {
    try {
      setError(null);
      await api.deleteSupplier(id);
      setSuppliers((prev) => prev.filter((supplier) => supplier._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete supplier');
      throw err;
    }
  };

  // Sales
  const fetchSales = async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await api.getSales(params);
      setSales(data.sales);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch sales');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const addSale = async (saleData) => {
    try {
      setError(null);
      const { data } = await api.createSale(saleData);
      setSales((prev) => [data, ...prev]);
      return data;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create sale');
      throw err;
    }
  };

  const value = {
    products,
    suppliers,
    sales,
    loading,
    error,
    fetchProducts,
    addProduct,
    updateProductItem,
    removeProduct,
    fetchSuppliers,
    addSupplier,
    updateSupplierItem,
    removeSupplier,
    fetchSales,
    addSale,
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};
