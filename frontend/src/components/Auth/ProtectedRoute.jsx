import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * ProtectedRoute — Guards routes that require authentication.
 *
 * Props:
 *   children   — the component to render if access is granted
 *   adminOnly  — if true, also requires the admin custom claim
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { currentUser, isAdmin, loading } = useAuth();

    // Don't flash the wrong page while auth state loads
    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '60vh',
                fontSize: '1rem',
                color: 'var(--text-secondary)'
            }}>
                Loading…
            </div>
        );
    }

    // Not logged in → go to login page
    if (!currentUser) {
        return <Navigate to="/login" replace />;
    }

    // Logged in but not admin, and adminOnly is required → go home
    if (adminOnly && !isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default ProtectedRoute;
