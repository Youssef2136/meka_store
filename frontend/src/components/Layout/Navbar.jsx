import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, Heart, LogOut, ChevronDown, LayoutDashboard, Menu, X } from 'lucide-react';

import axios from 'axios';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';

const Navbar = () => {
    const { cart } = useCart();
    const { t } = useTranslation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();

    return (
        <header className="navbar glass">
            <div className="container nav-content">
                <Link to="/" className="logo">
                    <img src="/logo.png" alt="Meka Store" className="logo-img" />
                </Link>
                <nav className={`nav-links ${mobileMenuOpen ? 'mobile-active' : ''}`}>
                    <Link to="/" onClick={() => setMobileMenuOpen(false)}>{t('nav.home')}</Link>
                    <Link to="/products" onClick={() => setMobileMenuOpen(false)}>{t('nav.shop')}</Link>
                    <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)}>{t('nav.wishlist')}</Link>
                </nav>
                <div className="nav-actions">
                    <LanguageSwitcher />
                    <button
                        className="nav-icon mobile-menu-toggle"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                    <Link to="/wishlist" className="nav-icon"><Heart size={20} /></Link>

                    <Link to="/cart" className="nav-icon cart-trigger" style={{ position: 'relative' }}>
                        <ShoppingBag size={20} />
                        {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
                    </Link>
                </div>
            </div>
        </header>
    );
};

export default Navbar;
