import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingBag,
    ShoppingCart,
    Ticket,
    BarChart3,
    Settings as SettingsIcon,
    Menu,
    LogOut,
    Tag
} from 'lucide-react';

import { AuthProvider, useAuth } from './context/AuthContext';
import AdminRoute from './components/AdminRoute';
import DashboardLogin from './pages/DashboardLogin';

// Dashboard Pages
import Overview from './pages/Overview';
import Products from './pages/Products';
import Orders from './pages/Orders';
import Coupons from './pages/Coupons';
import Categories from './pages/Categories';
import Settings from './pages/Settings';

const Sidebar = ({ isOpen, onClose }) => {
    const links = [
        { to: '/', icon: <LayoutDashboard />, label: 'Overview' },
        { to: '/products', icon: <ShoppingBag />, label: 'Products' },
        { to: '/categories', icon: <Tag />, label: 'Categories' },
        { to: '/orders', icon: <ShoppingCart />, label: 'Orders' },
        { to: '/coupons', icon: <Ticket />, label: 'Coupons' },
        { to: '/reports', icon: <BarChart3 />, label: 'Reports' },
        { to: '/settings', icon: <SettingsIcon />, label: 'Settings' },
    ];

    return (
        <div className={`sidebar ${isOpen ? 'open' : ''}`}>
            <button className="sidebar-close" onClick={onClose}>
                <LogOut size={24} style={{ transform: 'rotate(180deg)' }} />
            </button>
            <div className="brand">
                MEKA<span>STORE</span>
            </div>
            <nav className="nav-links">
                {links.map(link => (
                    <NavLink
                        key={link.label}
                        to={link.to}
                        end={link.to === '/'}
                        onClick={onClose}
                        className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                    >
                        {link.icon}
                        {link.label}
                    </NavLink>
                ))}
            </nav>
        </div>
    );
};

const TopBar = ({ toggleSidebar }) => {
    const { currentUser, logout } = useAuth();

    const handleLogout = async () => {
        try {
            await logout();
        } catch (err) {
            console.error('Logout error:', err);
        }
    };

    // First letter of display name or email for the avatar
    const avatarLetter = (currentUser?.displayName || currentUser?.email || 'A')
        .charAt(0)
        .toUpperCase();

    const displayName = currentUser?.displayName || 'Admin';
    const displayEmail = currentUser?.email || '';

    return (
        <div className="top-bar">
            <div className="search-bar">
                <button className="btn btn-outline md-hide" onClick={toggleSidebar}>
                    <Menu />
                </button>
            </div>
            <div className="user-actions">
                <div className="admin-user-info">
                    <p className="admin-name">{displayName}</p>
                    <p className="admin-email">{displayEmail}</p>
                </div>
                <button
                    className="btn btn-outline"
                    title="Sign Out"
                    onClick={handleLogout}
                >
                    <LogOut size={20} />
                </button>
                <div className="user-profile">
                    <div className="admin-avatar">
                        {avatarLetter}
                    </div>
                </div>
            </div>
        </div>
    );
};

const DashboardLayout = () => {
    const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);

    // Effect to handle window resize and sidebar state
    React.useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth > 768) {
                setSidebarOpen(true);
            } else {
                setSidebarOpen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const toggleSidebar = () => setSidebarOpen(!isSidebarOpen);
    const closeSidebar = () => {
        if (window.innerWidth <= 768) {
            setSidebarOpen(false);
        }
    };

    return (
        <div className="dashboard-layout">
            <div
                className={`sidebar-overlay ${isSidebarOpen && window.innerWidth <= 768 ? 'show' : ''}`}
                onClick={closeSidebar}
            />
            <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
            <main className="main-content">
                <TopBar toggleSidebar={toggleSidebar} />
                <Routes>
                    <Route path="/" element={<Overview />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/orders" element={<Orders />} />
                    <Route path="/coupons" element={<Coupons />} />
                    <Route path="/reports" element={<div className="card"><h1>Reports Coming Soon</h1></div>} />
                    <Route path="/settings" element={<Settings />} />
                </Routes>
            </main>
        </div>
    );
};

function App() {
    return (
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AuthProvider>
                <Routes>
                    {/* Public login page */}
                    <Route path="/login" element={<DashboardLogin />} />

                    {/* All dashboard routes protected by AdminRoute */}
                    <Route
                        path="/*"
                        element={
                            <AdminRoute>
                                <DashboardLayout />
                            </AdminRoute>
                        }
                    />
                </Routes>
            </AuthProvider>
        </Router>
    );
}

export default App;
