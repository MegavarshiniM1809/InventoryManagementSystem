import React from 'react';
import { NavLink } from 'react-router-dom';
import { FaHome, FaBox, FaClipboardList, FaChartLine, FaSignOutAlt, FaExclamationTriangle, FaDollarSign } from 'react-icons/fa';

const Sidebar = () => {
    return (
        <div className="sidebar">
            <div className="sidebar-title">
                <FaChartLine />
                <span>SmartInventory</span>
            </div>
            <nav>
                <NavLink to="/dashboard" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                    <FaHome /> Dashboard
                </NavLink>
                <NavLink to="/products" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                    <FaBox /> Products
                </NavLink>
                <NavLink to="/sales" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                    <FaChartLine /> Sales
                </NavLink>
                <NavLink to="/profit" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                    <FaDollarSign /> Profit
                </NavLink>
                <NavLink to="/inventory" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                    <FaClipboardList /> Inventory
                </NavLink>
                <NavLink to="/low-stock" className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>
                    <FaExclamationTriangle /> Low Stock
                </NavLink>
                <button className="nav-link" onClick={() => { localStorage.removeItem('token'); window.location.href = '/'; }} style={{ width: '100%', border: 'none', background: 'transparent', textAlign: 'left' }}>
                    <FaSignOutAlt /> Logout
                </button>
            </nav>
        </div>
    );
};

export default Sidebar;
