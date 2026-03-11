import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Save, AlertCircle, CheckCircle2 } from 'lucide-react';

const Settings = () => {
    const { changePassword } = useAuth();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (newPassword !== confirmPassword) {
            return setError('New passwords do not match.');
        }

        if (newPassword.length < 6) {
            return setError('Password must be at least 6 characters.');
        }

        setLoading(true);
        try {
            await changePassword(currentPassword, newPassword);
            setSuccess('Password updated successfully!');
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');
        } catch (err) {
            console.error('[Settings] Password change error:', err);
            if (err.code === 'auth/wrong-password') {
                setError('Incorrect current password.');
            } else {
                setError(err.message || 'Failed to update password.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="settings-page">
            <header className="page-header" style={{ marginBottom: '2.5rem' }}>
                <div className="page-title">
                    <h1>Settings</h1>
                    <p className="breadcrumb">Home / Settings</p>
                </div>
            </header>

            <div className="settings-content">
                <div className="card settings-card">
                    <div className="card-header" style={{ marginBottom: '2.5rem' }}>
                        <div className="header-icon">
                            <Lock size={24} />
                        </div>
                        <h2 style={{ fontSize: '1.6rem', fontWeight: 700 }}>Security Settings</h2>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.4rem' }}>
                            Protect your account with a strong, secure password
                        </p>
                    </div>

                    <div className="card-body">
                        <form onSubmit={handlePasswordChange} className="settings-form">
                            <div style={{
                                background: 'rgba(255,255,255,0.02)',
                                padding: '2rem',
                                borderRadius: '20px',
                                border: '1px solid var(--border-color)',
                                boxShadow: 'inset 0 0 20px rgba(0,0,0,0.2)'
                            }}>
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', color: 'var(--accent-primary)', fontWeight: 600 }}>
                                    Password Management
                                </h3>

                                {error && (
                                    <div className="alert alert-error">
                                        <AlertCircle size={18} />
                                        <span>{error}</span>
                                    </div>
                                )}

                                {success && (
                                    <div className="alert alert-success">
                                        <CheckCircle2 size={18} />
                                        <span>{success}</span>
                                    </div>
                                )}

                                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                                    <label style={{ display: 'block', marginBottom: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                                        Current Password
                                    </label>
                                    <input
                                        type="password"
                                        value={currentPassword}
                                        onChange={(e) => setCurrentPassword(e.target.value)}
                                        placeholder="Enter your current password"
                                        style={{
                                            width: '100%',
                                            padding: '0.9rem 1.2rem',
                                            background: 'rgba(0,0,0,0.3)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '12px',
                                            color: 'white',
                                            fontSize: '0.95rem',
                                            transition: 'var(--transition)'
                                        }}
                                        required
                                    />
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                                    <div className="form-group">
                                        <label style={{ display: 'block', marginBottom: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                                            New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            placeholder="Min. 6 characters"
                                            style={{
                                                width: '100%',
                                                padding: '0.9rem 1.2rem',
                                                background: 'rgba(0,0,0,0.3)',
                                                border: '1px solid var(--border-color)',
                                                borderRadius: '12px',
                                                color: 'white',
                                                fontSize: '0.95rem',
                                                transition: 'var(--transition)'
                                            }}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label style={{ display: 'block', marginBottom: '0.6rem', color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 500 }}>
                                            Confirm New Password
                                        </label>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Repeat new password"
                                            style={{
                                                width: '100%',
                                                padding: '0.9rem 1.2rem',
                                                background: 'rgba(0,0,0,0.3)',
                                                border: '1px solid var(--border-color)',
                                                borderRadius: '12px',
                                                color: 'white',
                                                fontSize: '0.95rem',
                                                transition: 'var(--transition)'
                                            }}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-actions" style={{ textAlign: 'right', display: 'flex', justifyContent: 'flex-end' }}>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                    style={{
                                        padding: '0.9rem 2.5rem',
                                        borderRadius: '12px',
                                        fontSize: '1rem',
                                        boxShadow: '0 8px 16px rgba(255, 90, 95, 0.2)'
                                    }}
                                    disabled={loading}
                                >
                                    {loading ? (
                                        'Updating...'
                                    ) : (
                                        <>
                                            <Save size={20} />
                                            Update Security
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
