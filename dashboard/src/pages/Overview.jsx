import React, { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, ShoppingBag, Users as UsersIcon, Box, RefreshCw } from 'lucide-react';
import { getDashboardStats, resetDashboardStats } from '../services/api';

const StatCard = ({ label, value, icon: Icon, color }) => (
    <div className="card stat-card">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div className="stat-label">{label}</div>
            <div style={{ color: color || 'var(--accent-primary)' }}><Icon size={20} /></div>
        </div>
        <div className="stat-value">{value}</div>
    </div>
);

const Overview = () => {
    const [stats, setStats] = useState({
        totalOrders: 0,
        totalUsers: 0,
        totalProducts: 0,
        totalRevenue: 0,
        recentOrders: []
    });

    const fetchStats = async () => {
        try {
            const response = await getDashboardStats();
            setStats(response.data);
        } catch (err) {
            console.error("Failed to fetch stats:", err);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    const handleResetStats = async () => {
        if (!window.confirm('Are you sure you want to delete ALL orders and reset statistics? This action cannot be undone.')) {
            return;
        }

        try {
            await resetDashboardStats();
            fetchStats();
        } catch (err) {
            console.error("Failed to reset stats:", err);
            alert('Failed to reset statistics.');
        }
    };

    return (
        <div className="overview-page">
            <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div className="page-title">
                    <h1>Dashboard Overview</h1>
                    <p className="breadcrumb">Home / Overview</p>
                </div>
                <button
                    className="btn btn-danger"
                    onClick={handleResetStats}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                    <RefreshCw size={18} />
                    Reset Statistics
                </button>
            </div>

            <div className="stats-grid">
                <StatCard label="Delivered Revenue" value={`${stats.totalRevenue.toLocaleString()} EGP`} icon={DollarSign} color="#10b981" />
                <StatCard label="Total Orders" value={stats.totalOrders} icon={ShoppingBag} color="#3b82f6" />
                <StatCard label="Total Customers" value={stats.totalUsers} icon={UsersIcon} color="#f59e0b" />
                <StatCard label="Total Products" value={stats.totalProducts} icon={Box} color="#ec4899" />
            </div>

            <div style={{ marginTop: '2rem' }}>
                <div className="card">
                    <h3>Recent Orders</h3>
                    <div className="table-container" style={{ marginTop: '1rem' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(stats.recentOrders || []).map(order => (
                                    <tr key={order._id}>
                                        <td style={{ fontFamily: 'monospace' }}>#{order._id.slice(-6).toUpperCase()}</td>
                                        <td>{order.shippingAddress?.fullName || 'Guest'}</td>
                                        <td>{order.totalAmount} EGP</td>
                                        <td>
                                            <span className={`badge ${order.status === 'Delivered' ? 'badge-success' :
                                                order.status === 'Cancelled' ? 'badge-danger' :
                                                    order.status === 'Pending' ? 'badge-warning' : 'badge-info'
                                                }`}>
                                                {order.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                                {(!stats.recentOrders || stats.recentOrders.length === 0) && (
                                    <tr><td colSpan="4" style={{ textAlign: 'center', padding: '1rem' }}>No recent orders</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Overview;
