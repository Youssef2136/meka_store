import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Tag } from 'lucide-react';
import { getCoupons, createCoupon, deleteCoupon } from '../services/api';

const Coupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        code: '',
        discountPercentage: '',
        expiryDate: ''
    });

    const fetchCoupons = async () => {
        try {
            const response = await getCoupons();
            setCoupons(response.data);
        } catch (err) {
            console.error("Failed to fetch coupons:", err);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createCoupon(formData);
            setShowModal(false);
            setFormData({ code: '', discountPercentage: '', expiryDate: '' });
            fetchCoupons();
        } catch (err) {
            alert("Error creating coupon: " + (err.response?.data?.message || err.message));
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this coupon?")) {
            try {
                await deleteCoupon(id);
                fetchCoupons();
            } catch (err) {
                console.error("Failed to delete coupon:", err);
            }
        }
    };

    return (
        <div className="coupons-page">
            <div className="top-bar">
                <div className="page-title">
                    <h1>Coupons</h1>
                    <p className="breadcrumb">Home / Coupons</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    <Plus size={20} /> Add Coupon
                </button>
            </div>

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Code</th>
                                <th>Discount</th>
                                <th>Expiry Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {coupons.map(coupon => (
                                <tr key={coupon._id}>
                                    <td style={{ fontWeight: 600, color: 'var(--accent-secondary)' }}>{coupon.code}</td>
                                    <td>{coupon.discountPercentage}%</td>
                                    <td>{new Date(coupon.expiryDate).toLocaleDateString()}</td>
                                    <td>
                                        <span className={`badge ${new Date(coupon.expiryDate) > new Date() ? 'badge-success' : 'badge-danger'}`}>
                                            {new Date(coupon.expiryDate) > new Date() ? 'Active' : 'Expired'}
                                        </span>
                                    </td>
                                    <td>
                                        <button className="btn btn-outline" style={{ color: 'var(--danger)' }} onClick={() => handleDelete(coupon._id)}>
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {coupons.length === 0 && (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '2rem' }}>No coupons found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div
                        className="modal-content-responsive card"
                        style={{ '--modal-width': '420px', padding: '1.5rem' }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.4rem' }}>Create New Coupon</h2>
                        <form onSubmit={handleSubmit}>
                            <div style={{ marginBottom: '1.2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Coupon Code</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. SAVE20"
                                    style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-dark)', color: 'white' }}
                                    value={formData.code}
                                    onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                />
                            </div>
                            <div style={{ marginBottom: '1.2rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Discount Percentage (%)</label>
                                <input
                                    type="number"
                                    required
                                    min="1" max="100"
                                    placeholder="20"
                                    style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-dark)', color: 'white' }}
                                    value={formData.discountPercentage}
                                    onChange={e => setFormData({ ...formData, discountPercentage: e.target.value })}
                                />
                            </div>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Expiry Date</label>
                                <input
                                    type="date"
                                    required
                                    style={{ width: '100%', padding: '0.8rem', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-dark)', color: 'white' }}
                                    value={formData.expiryDate}
                                    onChange={e => setFormData({ ...formData, expiryDate: e.target.value })}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                <button type="button" className="btn btn-outline" style={{ padding: '0.6rem 1.2rem' }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.2rem' }}>Create Coupon</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Coupons;
