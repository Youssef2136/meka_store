import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ShieldCheck } from 'lucide-react';
import { sessionStatus, sessionLogin } from '../services/api';

const DashboardLogin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { loginWithEmail, isAdmin, forceRefreshToken } = useAuth();
    const navigate = useNavigate();

    // AUTO-LOGIN: Check for active session cookie on mount
    React.useEffect(() => {
        const checkSession = async () => {
            try {
                // Request the session status from backend
                const res = await sessionStatus();
                if (res.data.authenticated) {
                    // If we have a valid session cookie, force refresh the Firebase token
                    // to ensure the UI state (isAdmin) is correctly updated.
                    await forceRefreshToken();
                    navigate('/', { replace: true });
                }
            } catch (err) {
                // No session or error - just stay on login page
                console.log('[Auth] No active session found.');
            }
        };

        if (!isAdmin) {
            checkSession();
        } else {
            navigate('/', { replace: true });
        }
    }, [isAdmin, navigate, forceRefreshToken]);

    const handleError = (err) => {
        const messages = {
            'auth/user-not-found': 'No account found with this email.',
            'auth/wrong-password': 'Incorrect password.',
            'auth/invalid-credential': 'Invalid email or password.',
            'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
            'auth/popup-closed-by-user': 'Sign-in popup was closed. Please try again.',
        };
        setError(messages[err.code] || `Sign-in failed: ${err.message || err.code || 'Unknown error'}`);
    };

    const handleEmailLogin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await loginWithEmail(email, password);
            // Establish session cookie on the backend
            await sessionLogin();
            await forceRefreshToken();
            navigate('/', { replace: true });
        } catch (err) {
            handleError(err);
        } finally {
            setLoading(false);
        }
    };



    return (
        <div className="dashboard-login">
            <div className="dashboard-login-card">
                <div className="dashboard-login-header">
                    <div className="brand-logo">
                        MEKA<span>STORE</span>
                    </div>
                    <div className="shield-icon-wrapper">
                        <ShieldCheck size={32} />
                    </div>
                    <h1>Admin Portal</h1>
                    <p>Sign in with your admin account to continue</p>
                </div>

                {error && (
                    <div className="dashboard-login-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleEmailLogin} className="dashboard-login-form">
                    <div className="form-group">
                        <label>
                            <Mail size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@example.com"
                            required
                            autoComplete="email"
                        />
                    </div>

                    <div className="form-group">
                        <label>
                            <Lock size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} />
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                            autoComplete="current-password"
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary dashboard-login-btn"
                        disabled={loading}
                    >
                        {loading ? 'Signing in…' : 'Sign In'}
                    </button>
                </form>

                <p className="dashboard-login-note">
                    Only authorized administrators can access this portal.
                </p>
            </div>
        </div>
    );
};

export default DashboardLogin;
