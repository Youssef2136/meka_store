import React from 'react';
import { motion } from 'framer-motion';
import { Truck, ShieldCheck, Award } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ProductSlider from '../../components/Home/ProductSlider';
import CategorySlider from '../../components/Home/CategorySlider';

const Home = () => {
    const { t } = useTranslation();

    return (
        <div className="home-page">
            {/* Hero */}
            <section className="hero">
                <div className="container">
                    <div className="hero-content">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, ease: 'easeOut' }}
                        >
                            <span className="hero-subtitle">{t('home.hero.subtitle_badge')}</span>
                            <h1>{t('home.hero.title')}</h1>
                            <p>{t('home.hero.subtitle')}</p>
                            <div className="hero-actions">
                                <a href="/products" className="btn btn-primary">{t('home.hero.cta')}</a>
                            </div>
                        </motion.div>
                    </div>
                </div>
                <div className="hero-scroll-indicator">
                    <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 2, repeat: Infinity }} className="mouse" />
                </div>
            </section>

            {/* New Arrivals */}
            <motion.section className="new-arrivals container" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-100px' }}>
                <ProductSlider />
            </motion.section>

            {/* Categories */}
            <motion.section className="featured-categories container" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, margin: '-100px' }}>
                <CategorySlider />
            </motion.section>

            {/* Service Highlights */}
            <section className="service-highlights container">
                <div className="highlights-grid">
                    {[
                        { icon: <Truck size={24} />, title: t('home.services.shipping.title'), desc: t('home.services.shipping.desc') },
                        { icon: <ShieldCheck size={24} />, title: t('home.services.security.title'), desc: t('home.services.security.desc') },
                        { icon: <Award size={24} />, title: t('home.services.quality.title'), desc: t('home.services.quality.desc') },
                    ].map((item, i) => (
                        <motion.div
                            key={item.title}
                            className="highlight-card glass"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: (i + 1) * 0.1 }}
                        >
                            <span className="icon">{item.icon}</span>
                            <h3>{item.title}</h3>
                            <p>{item.desc}</p>
                        </motion.div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;
