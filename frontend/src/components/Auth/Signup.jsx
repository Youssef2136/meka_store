import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTranslation } from 'react-i18next';
import { Chrome } from 'lucide-react';

const Signup = () => {
    const { t } = useTranslation();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const { signup, signInWithGoogle } = useAuth();
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        try {
            await signup(email, password, name);
            navigate('/');
        } catch (err) {
            setError(t('auth.failed_create_account') + ' ' + err.message);
            console.error(err);
        }
    };

    const handleGoogleSignIn = async () => {
        try {
            await signInWithGoogle();
            navigate('/');
        } catch (err) {
            setError(t('auth.failed_google_signin'));
            console.error(err);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card glass">
                <div className="auth-header">
                    <h2>{t('auth.create_account')}</h2>
                    <p>{t('auth.signup_subtitle')}</p>
                </div>

                {error && <div className="error-message" style={{ color: 'var(--error)', marginBottom: '15px', textAlign: 'center' }}>{error}</div>}

                <form onSubmit={handleSignup}>
                    <div className="form-group">
                        <label>{t('auth.full_name_label')}</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={t('auth.full_name_placeholder')}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>{t('auth.email_label')}</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={t('auth.email_placeholder')}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>{t('auth.password_label')}</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={t('auth.password_placeholder')}
                            required
                        />
                    </div>
                    <button type="submit" className="auth-button">{t('auth.create_account')}</button>
                </form>

                <div className="auth-divider">
                    <span>{t('auth.or_divider')}</span>
                </div>

                <button onClick={handleGoogleSignIn} className="google-auth-button">
                    <Chrome size={20} />
                    <span>{t('auth.continue_with_google')}</span>
                </button>

                <div className="auth-footer">
                    <p>{t('auth.already_have_account')} <Link to="/login">{t('auth.sign_in')}</Link></p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
