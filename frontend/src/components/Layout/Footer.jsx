import React from 'react';
import { useTranslation } from 'react-i18next';

const Footer = () => {
    const { t } = useTranslation();
    return (
        <footer className="footer">
            <div className="container">
                <div className="footer-content">
                    <div className="footer-info">
                        <div className="logo">MEKA<span>STORE</span></div>
                        <p>{t('footer.description')}</p>
                    </div>
                    <div className="footer-links">
                        <h4>{t('footer.quick_links')}</h4>
                        <a href="/products">{t('nav.shop')}</a>
                        <a href="/about">{t('nav.about')}</a>
                        <a href="/contact">{t('nav.contact')}</a>
                    </div>
                    <div className="footer-social">
                        <h4>{t('footer.follow_us')}</h4>
                        <div className="social-icons">
                            <span>Instagram</span>
                            <span>Facebook</span>
                        </div>
                    </div>
                </div>
                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} Meka Store. {t('footer.rights')}</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
