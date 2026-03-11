import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, ChevronDown, Trash2 } from 'lucide-react';
import { getOrders, updateOrderStatus, deleteOrder } from '../services/api';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const fetchOrders = async () => {
        try {
            const response = await getOrders();
            // The API returns { orders, pagination }
            setOrders(Array.isArray(response.data.orders) ? response.data.orders : []);
        } catch (err) {
            console.error("Failed to fetch orders:", err);
            setOrders([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleStatusChange = async (id, newStatus) => {
        try {
            await updateOrderStatus(id, newStatus);
            fetchOrders(); // Refresh list
        } catch (err) {
            console.error("Failed to update status:", err);
        }
    };

    const handleDeleteOrder = async (id) => {
        if (!window.confirm('Are you sure you want to delete this order?')) {
            return;
        }

        try {
            await deleteOrder(id);
            fetchOrders(); // Refresh list
        } catch (err) {
            console.error("Failed to delete order:", err);
            alert('Failed to delete order.');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending': return 'badge-warning';
            case 'processing': return 'badge-info';
            case 'shipped': return 'badge-primary';
            case 'delivered': return 'badge-success';
            case 'cancelled': return 'badge-danger';
            default: return 'badge-secondary';
        }
    };

    return (
        <div className="orders-page">
            <div className="top-bar">
                <div className="page-title">
                    <h1>Orders</h1>
                    <p className="breadcrumb">Home / Orders</p>
                </div>
            </div>

            <div className="card">
                {/* Simple Toolbar */}
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            placeholder="Search orders..."
                            style={{
                                width: '100%',
                                padding: '0.7rem 0.7rem 0.7rem 2.5rem',
                                background: 'var(--bg-dark)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '10px',
                                color: 'white'
                            }}
                        />
                    </div>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Date</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map(order => (
                                <tr key={order._id}>
                                    <td style={{ fontFamily: 'monospace' }}>#{order._id.slice(-6).toUpperCase()}</td>
                                    <td>
                                        <div style={{ fontWeight: 500 }}>{order.shippingAddress?.fullName || 'Guest'}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{order.shippingAddress?.phone}</div>
                                    </td>
                                    <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                    <td>{order.totalAmount} EGP</td>
                                    <td>
                                        <select
                                            value={order.status}
                                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                            style={{
                                                background: 'transparent',
                                                color: 'white',
                                                border: '1px solid var(--border-color)',
                                                padding: '0.3rem',
                                                borderRadius: '5px'
                                            }}
                                        >
                                            <option value="pending">Pending</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button className="btn btn-outline" style={{ padding: '0.4rem' }} onClick={() => setSelectedOrder(order)}>
                                                <Eye size={16} />
                                            </button>
                                            <button className="btn btn-outline btn-danger-hover" style={{ padding: '0.4rem' }} onClick={() => handleDeleteOrder(order._id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {orders.length === 0 && !loading && (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No orders found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Order Details Modal (Responsive Implementation) */}
            {selectedOrder && (
                <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
                    <div
                        className="modal-content-responsive card"
                        style={{ '--modal-width': '600px', padding: '1.5rem' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', alignItems: 'center' }}>
                            <h2 style={{ margin: 0 }}>Order Details</h2>
                            <button onClick={() => setSelectedOrder(null)} className="btn btn-outline" style={{ padding: '0.4rem 0.8rem' }}>Close</button>
                        </div>

                        <div className="order-details-grid" style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                            gap: '1.5rem',
                            marginBottom: '1.5rem'
                        }}>
                            <div>
                                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Customer</h4>
                                <p style={{ fontWeight: 600 }}>{selectedOrder.shippingAddress?.fullName}</p>
                                <p>{selectedOrder.shippingAddress?.phone}</p>
                                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    {selectedOrder.shippingAddress?.address}, {selectedOrder.shippingAddress?.city}
                                </p>
                            </div>
                            <div>
                                <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Payment & Summary</h4>
                                <p>Method: <span className="badge badge-success" style={{ padding: '0.1rem 0.5rem' }}>{selectedOrder.paymentMethod}</span></p>
                                <div style={{ marginTop: '0.5rem', background: 'rgba(255,255,255,0.03)', padding: '0.8rem', borderRadius: '8px' }}>
                                    {selectedOrder.discountAmount > 0 ? (
                                        <>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                                <span>Subtotal:</span>
                                                <span>{(selectedOrder.totalAmount + selectedOrder.discountAmount).toFixed(2)} EGP</span>
                                            </div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--success)' }}>
                                                <span>Coupon ({selectedOrder.couponCode}):</span>
                                                <span>-{selectedOrder.discountAmount.toFixed(2)} EGP</span>
                                            </div>
                                        </>
                                    ) : null}
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 700, marginTop: '5px', borderTop: '1px solid var(--border-color)', paddingTop: '5px' }}>
                                        <span>Total:</span>
                                        <span>{selectedOrder.totalAmount.toFixed(2)} EGP</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <h4 style={{ marginBottom: '0.8rem' }}>Order Items</h4>
                        <div className="table-container" style={{ maxHeight: '300px' }}>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>Variant</th>
                                        <th style={{ textAlign: 'center' }}>Qty</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {selectedOrder.items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td>
                                                <div style={{ fontWeight: 500 }}>{item.product ? item.product.name : 'Unknown Product'}</div>
                                            </td>
                                            <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                {item.selectedAttributes && Object.keys(item.selectedAttributes).length > 0 ? (
                                                    Object.entries(item.selectedAttributes).map(([key, val], i) => (
                                                        <span key={i} style={{ marginRight: '8px' }}>{key}: {val}</span>
                                                    ))
                                                ) : (
                                                    <>
                                                        {item.size && <span style={{ marginRight: '8px' }}>Size: {item.size}</span>}
                                                        {item.color && <span>Color: {item.color}</span>}
                                                    </>
                                                )}
                                            </td>
                                            <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Orders;
