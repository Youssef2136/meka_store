import React from 'react';
import { Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useTranslation } from 'react-i18next';

const Cart = () => {
    const { t } = useTranslation();
    const { cart, removeFromCart, updateQuantity, getCartTotal } = useCart();
    const subtotal = getCartTotal();

    return (
        <div className="cart-page page-margin">
            <div className="container">
                <h1 className="mb-40">{t('cart.title')}</h1>

                {cart.length === 0 ? (
                    <div className="empty-cart glass p-40 text-center">
                        <p className="mb-20">{t('cart.empty_msg')}</p>
                        <Link to="/products" className="btn btn-primary">{t('cart.start_shopping')}</Link>
                    </div>
                ) : (
                    <div className="cart-layout">
                        <div className="cart-items">
                            {cart.map(item => (
                                <div key={`${item._id}-${JSON.stringify(item.selectedAttributes || {})}-${item.size}-${item.color}`} className="cart-item glass mb-20 p-20">
                                    <div className="item-image">
                                        <img src={item.images?.[0] || 'https://via.placeholder.com/300'} alt={item.name} />
                                    </div>
                                    <div className="item-info">
                                        <h3>{item.name}</h3>
                                        {item.selectedAttributes && Object.keys(item.selectedAttributes).length > 0 ? (
                                            <div className="text-secondary" style={{ fontSize: '0.9rem' }}>
                                                {Object.entries(item.selectedAttributes).map(([key, val], i) => (
                                                    <span key={i} className="selected-attr-row" style={{ marginRight: '10px' }}>
                                                        {key}: {key.toLowerCase() === 'color' ? (
                                                            <span className="color-swatch-sm" style={{ backgroundColor: val, marginLeft: '4px', marginRight: '0' }} title={val}></span>
                                                        ) : val}
                                                    </span>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="text-secondary" style={{ fontSize: '0.9rem' }}>
                                                {item.size && <span style={{ marginRight: '10px' }}>{t('product_details.size')}: {item.size}</span>}
                                                {item.color && (
                                                    <span className="selected-attr-row">
                                                        {t('product_details.color')}:
                                                        <span className="color-swatch-sm" style={{ backgroundColor: item.color, marginLeft: '4px', marginRight: '0' }} title={item.color}></span>
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        <p className="item-price">{item.price} {t('common.currency')}</p>
                                    </div>
                                    <div className="item-quantity">
                                        <button onClick={() => updateQuantity(item._id, item.size, item.color, item.quantity - 1, item.selectedAttributes)} className="qty-btn"><Minus size={16} /></button>
                                        <span>{item.quantity}</span>
                                        <button onClick={() => updateQuantity(item._id, item.size, item.color, item.quantity + 1, item.selectedAttributes)} className="qty-btn"><Plus size={16} /></button>
                                    </div>
                                    <div className="item-total">
                                        <p>{item.price * item.quantity} {t('common.currency')}</p>
                                    </div>
                                    <button onClick={() => removeFromCart(item._id, item.size, item.color, item.selectedAttributes)} className="remove-btn"><Trash2 size={20} /></button>
                                </div>
                            ))}
                        </div>

                        <aside className="cart-summary sticky-summary">
                            <div className="glass p-30">
                                <h3 className="mb-20">{t('cart.order_summary')}</h3>
                                <div className="summary-row">
                                    <span>{t('cart.subtotal')}</span>
                                    <span>{subtotal} {t('common.currency')}</span>
                                </div>
                                <div className="summary-row">
                                    <span>{t('cart.shipping')}</span>
                                    <span>{t('cart.shipping_calc')}</span>
                                </div>
                                <div className="summary-total mt-20 pt-20">
                                    <span>{t('cart.total')}</span>
                                    <span>{subtotal} {t('common.currency')}</span>
                                </div>
                                <Link to="/checkout" className="btn btn-primary w-full mt-30">
                                    {t('cart.checkout_btn')} <ArrowRight size={18} />
                                </Link>
                                <p className="text-center text-secondary mt-20" style={{ fontSize: '0.8rem' }}>
                                    {t('cart.cod_msg')}
                                </p>
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Cart;
