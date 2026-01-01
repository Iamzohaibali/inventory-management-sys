import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { isAdmin, isManager } = useAuth();
  
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Inventory System</h2>
        <p>Management Dashboard</p>
      </div>
      <nav>
        <ul className="nav-menu">
          <li>
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>
              📊 Dashboard
            </NavLink>
          </li>
          <li>
            <NavLink to="/products" className={({ isActive }) => isActive ? 'active' : ''}>
              📦 Products
            </NavLink>
          </li>
          <li>
            <NavLink to="/suppliers" className={({ isActive }) => isActive ? 'active' : ''}>
              🏢 Suppliers
            </NavLink>
          </li>
          <li>
            <NavLink to="/sales" className={({ isActive }) => isActive ? 'active' : ''}>
              💰 Sales
            </NavLink>
          </li>
          <li>
            <NavLink to="/reports" className={({ isActive }) => isActive ? 'active' : ''}>
              📈 Reports
            </NavLink>
          </li>
          {(isAdmin || isManager) && (
            <li>
              <NavLink to="/purchase-orders" className={({ isActive }) => isActive ? 'active' : ''}>
                📋 Purchase Orders
              </NavLink>
            </li>
          )}
          {isAdmin && (
            <li>
              <NavLink to="/users" className={({ isActive }) => isActive ? 'active' : ''}>
                👥 Users
              </NavLink>
            </li>
          )}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;
