import React from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { useTranslation } from 'react-i18next';
import ProductCard from '../../components/Products/ProductCard';
import { Link } from 'react-router-dom';

const Wishlist = () => {
    const { t } = useTranslation();
    const { wishlist, removeFromWishlist } = useWishlist();

    return (
        <div className="wishlist-page page-margin">
            <div className="container">
                <h1 className="mb-40">{t('wishlist.title')}</h1>

                {wishlist.length === 0 ? (
                    <div className="empty-cart glass p-40 text-center">
                        <Heart size={48} color="var(--text-secondary)" style={{ opacity: 0.4, marginBottom: '20px' }} />
                        <p className="mb-20">{t('wishlist.empty_msg')}</p>
                        <p className="text-secondary mb-20">{t('wishlist.empty_desc')}</p>
                        <Link to="/products" className="btn btn-primary">{t('wishlist.explore')}</Link>
                    </div>
                ) : (
                    <div className="product-grid">
                        {wishlist.map(product => (
                            <ProductCard key={product._id} product={product} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Wishlist;
