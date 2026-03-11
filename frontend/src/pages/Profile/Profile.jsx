import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { User, Mail, Calendar, ShoppingBag, Heart, LogOut, ChevronRight } from 'lucide-react';

const Profile = () => {
    const { t, i18n } = useTranslation();
    const { currentUser, userProfile, logout } = useAuth();
    const navigate = useNavigate();

    if (!currentUser) {
        navigate('/login');
        return null;
    }

    const isAdmin = userProfile?.role === 'admin';
    const displayName = userProfile?.fullName || currentUser?.displayName || 'User';
    const email = currentUser?.email || '';
    const joinDate = userProfile?.createdAt
        ? new Date(userProfile.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : new Date(currentUser?.metadata?.creationTime).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (err) {
            console.error('Logout error:', err);
        }
    };

    return (
        <div className="profile-page page-margin">
            <div className="container">
                <div className="profile-layout">
                    {/* Profile Header Card */}
                    <div className="profile-header-card glass">
                        <div className="profile-avatar">
                            <span>{displayName.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="profile-name-row">
                            <h1 className="profile-name">{displayName}</h1>
                            {isAdmin && <span className="role-badge profile-role-badge">{t('profile.admin_badge')}</span>}
                        </div>
                        <p className="profile-email">{email}</p>
                        <div className="profile-joined">
                            <Calendar size={14} />
                            <span>{t('profile.joined', { date: joinDate })}</span>
                        </div>
                    </div>

                    {/* Profile Menu */}
                    <div className="profile-menu">
                        <Link to="/wishlist" className="profile-menu-item glass">
                            <div className="menu-item-left">
                                <div className="menu-icon" style={{ background: 'rgba(229, 213, 183, 0.1)' }}>
                                    <Heart size={20} color="var(--accent)" />
                                </div>
                                <div>
                                    <h3>{t('profile.my_wishlist')}</h3>
                                    <p>{t('profile.wishlist_desc')}</p>
                                </div>
                            </div>
                            <ChevronRight size={20} color="var(--text-secondary)" />
                        </Link>

                        <Link to="/cart" className="profile-menu-item glass">
                            <div className="menu-item-left">
                                <div className="menu-icon" style={{ background: 'rgba(196, 154, 108, 0.1)' }}>
                                    <ShoppingBag size={20} color="var(--primary)" />
                                </div>
                                <div>
                                    <h3>{t('profile.my_cart')}</h3>
                                    <p>{t('profile.cart_desc')}</p>
                                </div>
                            </div>
                            <ChevronRight size={20} color="var(--text-secondary)" />
                        </Link>

                        <button onClick={handleLogout} className="profile-menu-item glass logout-item">
                            <div className="menu-item-left">
                                <div className="menu-icon" style={{ background: 'rgba(255, 77, 77, 0.1)' }}>
                                    <LogOut size={20} color="var(--error)" />
                                </div>
                                <div>
                                    <h3>{t('profile.sign_out')}</h3>
                                    <p>{t('profile.sign_out_desc')}</p>
                                </div>
                            </div>
                            <ChevronRight size={20} color="var(--text-secondary)" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
