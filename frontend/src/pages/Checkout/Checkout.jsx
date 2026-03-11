import React, { useState, useEffect } from 'react';
import { Truck, CreditCard } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { verifyCoupon, createOrder } from '../../services/api';

const Checkout = () => {
    const { cart, getCartTotal, clearCart } = useCart();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        address: '',
        city: 'Cairo',
        postalCode: ''
    });

    const [couponCode, setCouponCode] = useState('');
    const [discount, setDiscount] = useState(0);
    const [couponError, setCouponError] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const applyCoupon = async () => {
        try {
            setCouponError('');
            const res = await verifyCoupon(couponCode);
            if (res.data.valid) {
                setDiscount(res.data.discountPercentage);
                setAppliedCoupon(res.data.code);
            }
        } catch (err) {
            setCouponError(err.response?.data?.message || t('checkout.failed'));
            setDiscount(0);
            setAppliedCoupon(null);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const total = getCartTotal();
        const discountAmount = total * (discount / 100);
        const finalTotal = total - discountAmount;

        const orderData = {
            items: cart.map(item => ({
                product: item._id,
                quantity: item.quantity,
                size: item.size,
                color: item.color,
                selectedAttributes: item.selectedAttributes || {}
            })),
            totalAmount: finalTotal,
            discountAmount: discountAmount,
            couponCode: appliedCoupon,
            shippingAddress: formData,
            paymentMethod: 'COD'
        };

        try {
            await createOrder(orderData);
            clearCart();
            alert(t('checkout.success'));
            navigate('/');
        } catch (err) {
            console.error("Order failed:", err);
            alert(t('checkout.failed') + ": " + (err.response?.data?.message || err.message));
        }
    };

    if (cart.length === 0) return <div className="text-center p-40">{t('cart.empty_msg')}</div>;

    const total = getCartTotal();

    return (
        <div className="checkout-page page-margin">
            <div className="container">
                <h1 className="mb-40">{t('checkout.title')}</h1>

                <form onSubmit={handleSubmit} className="checkout-layout">
                    <div className="checkout-shipping">
                        <div className="glass p-40 mb-30">
                            <h3 className="mb-30 d-flex align-center gap-10">
                                <Truck size={24} color="var(--primary)" />
                                {t('checkout.shipping_info')}
                            </h3>
                            <div className="form-grid">
                                <div className="form-group full-width">
                                    <label>{t('checkout.full_name')}</label>
                                    <input name="fullName" value={formData.fullName} onChange={handleChange} type="text" required className="admin-input w-full" />
                                </div>
                                <div className="form-group">
                                    <label>{t('checkout.email')}</label>
                                    <input name="email" value={formData.email} onChange={handleChange} type="email" required className="admin-input w-full" />
                                </div>
                                <div className="form-group">
                                    <label>{t('checkout.phone')}</label>
                                    <input name="phone" value={formData.phone} onChange={handleChange} type="tel" required className="admin-input w-full" />
                                </div>
                                <div className="form-group full-width">
                                    <label>{t('checkout.address')}</label>
                                    <input name="address" value={formData.address} onChange={handleChange} type="text" required className="admin-input w-full" />
                                </div>
                                <div className="form-group">
                                    <label>{t('checkout.city')}</label>
                                    <select name="city" value={formData.city} onChange={handleChange} className="admin-input w-full" style={{ appearance: 'none' }}>
                                        <option>Cairo</option>
                                        <option>Giza</option>
                                        <option>Alexandria</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>{t('checkout.postal_code')}</label>
                                    <input name="postalCode" value={formData.postalCode} onChange={handleChange} type="text" className="admin-input w-full" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <aside className="checkout-summary sticky-summary">
                        <div className="glass p-30">
                            <h3 className="mb-20">{t('checkout.cart_summary')}</h3>
                            <div className="checkout-items mb-20">
                                {cart.map((item, idx) => (
                                    <div key={idx} className="checkout-item mb-10">
                                        <div className="d-flex justify-between">
                                            <span className="text-secondary">{item.name} x {item.quantity}</span>
                                            <span>{item.price * item.quantity} {t('common.currency')}</span>
                                        </div>
                                        {item.selectedAttributes && Object.keys(item.selectedAttributes).length > 0 ? (
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                {Object.entries(item.selectedAttributes).map(([key, val], i) => (
                                                    <span key={i} className="selected-attr-row" style={{ marginRight: '8px' }}>
                                                        {key}: {key.toLowerCase() === 'color' ? (
                                                            <span className="color-swatch-sm" style={{ backgroundColor: val, marginLeft: '4px', marginRight: '0' }} title={val}></span>
                                                        ) : val}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                                                {item.size && <span style={{ marginRight: '8px' }}>Size: {item.size}</span>}
                                                {item.color && (
                                                    <span className="selected-attr-row">
                                                        Color:
                                                        <span className="color-swatch-sm" style={{ backgroundColor: item.color, marginLeft: '4px', marginRight: '0' }} title={item.color}></span>
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="coupon-section mb-20">
                                <div className="d-flex gap-10">
                                    <input
                                        type="text"
                                        placeholder={t('checkout.coupon_placeholder')}
                                        className="admin-input"
                                        value={couponCode}
                                        onChange={(e) => setCouponCode(e.target.value)}
                                        style={{ flex: 1 }}
                                    />
                                    <button type="button" onClick={applyCoupon} className="btn btn-outline" disabled={!couponCode || discount > 0}>
                                        {t('checkout.apply_coupon')}
                                    </button>
                                </div>
                                {couponError && <p className="text-danger mt-10" style={{ fontSize: '0.85rem' }}>{couponError}</p>}
                                {discount > 0 && <p className="text-success mt-10" style={{ fontSize: '0.85rem' }}>{t('checkout.coupon_applied', { percent: discount })}</p>}
                            </div>

                            <div className="summary-total mt-20 pt-20">
                                <div className="d-flex justify-between mb-10" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                    <span>{t('cart.subtotal')}</span>
                                    <span>{total} {t('common.currency')}</span>
                                </div>
                                {discount > 0 && (
                                    <div className="d-flex justify-between mb-10" style={{ fontSize: '0.9rem', color: 'var(--success)' }}>
                                        <span>Discount</span>
                                        <span>-{(total * (discount / 100)).toFixed(2)} {t('common.currency')}</span>
                                    </div>
                                )}
                                <div className="d-flex justify-between" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
                                    <span>{t('checkout.order_total')}</span>
                                    <span>{(total - (total * (discount / 100))).toFixed(2)} {t('common.currency')}</span>
                                </div>
                            </div>
                            <button type="submit" className="btn btn-primary w-full mt-30 btn-large">
                                {t('checkout.place_order')}
                            </button>
                        </div>
                    </aside>
                </form>
            </div>
        </div>
    );
};

export default Checkout;
