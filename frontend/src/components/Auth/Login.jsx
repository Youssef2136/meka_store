import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Chrome } from 'lucide-react';

const Login = () => {
    const { t } = useTranslation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { login, signInWithGoogle } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            await login(email, password);
            navigate('/');
        } catch (err) {
            setError(t('auth.failed'));
            console.error(err);
        }
    };

    const handleGoogleSignIn = async () => {
        try {
            await signInWithGoogle();
            navigate('/');
        } catch (err) {
            setError(t('auth.google_signin_failed'));
            console.error(err);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card glass">
                <div className="auth-header">
                    <h2>{t('auth.welcome')}</h2>
                    <p>{t('auth.signin_subtitle')}</p>
                </div>

                {error && <div className="error-message" style={{ color: 'var(--error)', marginBottom: '15px', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label>{t('auth.email_label')}</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@example.com"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>{t('auth.password_label')}</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    <button type="submit" className="auth-button">{t('auth.signin_btn')}</button>
                </form>

                <div className="auth-divider">
                    <span>{t('auth.or_divider')}</span>
                </div>

                <button onClick={handleGoogleSignIn} className="google-auth-button">
                    <Chrome size={20} />
                    <span>{t('auth.continue_with_google')}</span>
                </button>

                <div className="auth-footer">
                    <p>{t('auth.no_account')} <Link to="/signup">{t('auth.signup_link')}</Link></p>
                    <p style={{ marginTop: '10px' }}><Link to="/reset-password">{t('auth.forgot_password')}</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Login;
