import React from 'react';
import { Heart, Eye, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTranslation } from 'react-i18next';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();
    const { t } = useTranslation();

    const isProductInWishlist = isInWishlist(product._id);
    const hasMultipleOptions = (product.sizes?.length > 1) || (product.colors?.length > 1);

    return (
        <motion.div
            className="product-card-slide"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
        >
            <div className="product-slide-image-container">
                {(product.isNewArrival && (!product.newUntil || new Date(product.newUntil) > new Date())) && <span className="new-badge">{t('common.new_badge', 'NEW')}</span>}
                <img
                    src={product.images && product.images.length > 0 ? product.images[0] : 'https://via.placeholder.com/300?text=No+Image'}
                    alt={product.name}
                />
            </div>
            <div className="product-slide-info">
                <span className="product-category-label">{product.category}</span>
                <h4>{product.name}</h4>
                <span className="product-price">{product.price} {t('common.currency')}</span>
            </div>
            <div className="product-card-footer">
                <Link
                    to={`/products/${product._id}`}
                    className="add-to-cart-btn-static"
                    style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px', flex: 1 }}
                >
                    <ShoppingBag size={16} /> {t('common.add_to_cart')}
                </Link>
                <div className="action-buttons-static">
                    <button
                        className={`icon-btn-static ${isProductInWishlist ? 'wished' : ''}`}
                        onClick={() => toggleWishlist(product)}
                        title={isProductInWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                    >
                        <Heart
                            size={18}
                            fill={isProductInWishlist ? "#ff4757" : "none"}
                            color={isProductInWishlist ? "#ff4757" : "currentColor"}
                        />
                    </button>
                </div>
            </div>
        </motion.div>
    );
};

export default ProductCard;

