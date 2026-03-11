import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, ShieldOff } from 'lucide-react';

/**
 * AdminRoute — The central dashboard security gate.
 *
 * Rules:
 *  1. Loading → show spinner (never flash wrong content)
 *  2. Not logged in → redirect to /login
 *  3. Logged in but NOT admin → show "Access Denied" screen (no redirect — they should see why)
 *  4. Logged in AND admin → render children
 */
const AdminRoute = ({ children }) => {
    const { currentUser, isAdmin, loading, logout, forceRefreshToken } = useAuth();

    if (loading) {
        return (
            <div className="auth-loading">
                <div className="auth-loading-spinner" />
                <p>Verifying credentials…</p>
            </div>
        );
    }

    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    if (!isAdmin) {
        return (
            <div className="access-denied">
                <div className="access-denied-card">
                    <ShieldOff size={48} className="access-denied-icon" />
                    <h1>Access Denied</h1>
                    <p>
                        You are signed in as <strong>{currentUser.email}</strong>,
                        but this account does not have admin privileges.
                    </p>
                    <p className="access-denied-sub">
                        Contact the system administrator to request access.
                    </p>
                    <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'center' }}>
                        <button
                            className="btn btn-primary"
                            onClick={forceRefreshToken}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            Check Again
                        </button>
                        <button
                            className="btn btn-outline"
                            onClick={logout}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            <LogOut size={16} />
                            Sign Out
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return children;
};

export default AdminRoute;
