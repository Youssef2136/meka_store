import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const LanguageSwitcher = ({ showFull = false }) => {
    const { i18n } = useTranslation();

    const toggleLanguage = () => {
        const newLang = i18n.language === 'en' ? 'ar' : 'en';
        i18n.changeLanguage(newLang);
    };

    return (
        <button
            onClick={toggleLanguage}
            className="lang-switcher-btn"
            title={i18n.language === 'en' ? 'Switch to Arabic' : 'التبديل إلى الإنجليزية'}
        >
            <Globe size={16} />
            <span className="lang-text">
                {showFull
                    ? (i18n.language === 'en' ? 'العربية' : 'English')
                    : (i18n.language === 'en' ? 'AR' : 'EN')
                }
            </span>
        </button>
    );
};

export default LanguageSwitcher;
