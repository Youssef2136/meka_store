import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Share2, Loader, ChevronLeft, ChevronRight, Check, Package } from 'lucide-react';
import ProductCard from '../../components/Products/ProductCard';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useTranslation } from 'react-i18next';

const ProductDetails = () => {
    const { id } = useParams();
    const { t } = useTranslation();
    const [product, setProduct] = useState(null);
    const [similarProducts, setSimilarProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedAttributes, setSelectedAttributes] = useState({});
    const [selectedImage, setSelectedImage] = useState(0);
    const [addedToCart, setAddedToCart] = useState(false);

    const { addToCart } = useCart();
    const { toggleWishlist, isInWishlist } = useWishlist();

    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            setError('');
            try {
                const res = await fetch(`/api/products/${id}`);
                if (!res.ok) throw new Error('Product not found');
                const data = await res.json();
                setProduct(data);

                // Initialize selected attributes
                const initialSelection = {};
                if (data.attributes && data.attributes.length > 0) {
                    data.attributes.forEach(attr => {
                        if (attr.isEnabled && attr.values.length > 0) {
                            initialSelection[attr.name] = attr.values[0];
                        }
                    });
                } else {
                    // Legacy support
                    if (data.sizes?.length > 0) initialSelection['Size'] = data.sizes[0];
                    if (data.colors?.length > 0) initialSelection['Color'] = data.colors[0];
                }
                setSelectedAttributes(initialSelection);
                setSelectedImage(0);

                const allRes = await fetch('/api/products');
                const allData = await allRes.json();
                const allProducts = allData.products || allData;
                const similar = allProducts.filter(p => p.category === data.category && p._id !== data._id).slice(0, 4);
                setSimilarProducts(similar);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id]);

    const handleAttributeSelect = (name, value) => {
        setSelectedAttributes(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleShare = () => {
        if (navigator.share) {
            navigator.share({ title: product.name, url: window.location.href }).catch(console.error);
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert(t('product_details.link_copied'));
        }
    };

    const handleAddToCart = () => {
        addToCart(product, 1, selectedAttributes['Size'], selectedAttributes['Color'], selectedAttributes);
        setAddedToCart(true);
        setTimeout(() => setAddedToCart(false), 2000);
    };

    const nextImage = () => setSelectedImage(i => (i + 1) % images.length);
    const prevImage = () => setSelectedImage(i => (i - 1 + images.length) % images.length);

    if (loading) return (
        <div className="pd-page">
            <div className="pd-loading">
                <Loader className="loader-spin" size={36} />
                <p>{t('product_details.loading')}</p>
            </div>
        </div>
    );

    if (error || !product) return (
        <div className="pd-page">
            <div className="pd-error">
                <h2>{t('product_details.not_found')}</h2>
                <p>{error}</p>
                <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-flex' }}>
                    {t('product_details.back_to_home')}
                </Link>
            </div>
        </div>
    );

    const images = product.images?.length > 0 ? product.images : ['https://via.placeholder.com/600?text=No+Image'];

    return (
        <div className="pd-page page-margin">
            <div className="container">

                {/* Breadcrumb */}
                <nav className="pd-breadcrumb">
                    <Link to="/">{t('nav.home')}</Link>
                    <span>/</span>
                    <Link to={`/?category=${product.category}`}>{product.category}</Link>
                    <span>/</span>
                    <span className="active">{product.name}</span>
                </nav>

                {/* Main Layout */}
                <div className="pd-main">

                    {/* ── Gallery ── */}
                    <div className="pd-gallery">

                        {/* Thumbnails (left column on desktop) */}
                        {images.length > 1 && (
                            <div className="pd-thumbs">
                                {images.map((img, i) => (
                                    <button
                                        key={i}
                                        className={`pd-thumb ${selectedImage === i ? 'active' : ''}`}
                                        onClick={() => setSelectedImage(i)}
                                    >
                                        <img src={img} alt={`view ${i + 1}`} />
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Main Image */}
                        <div className="pd-main-img">
                            <img src={images[selectedImage]} alt={product.name} />

                            {images.length > 1 && (
                                <>
                                    <button className="pd-nav-btn left" onClick={prevImage} aria-label="Previous">
                                        <ChevronLeft size={20} />
                                    </button>
                                    <button className="pd-nav-btn right" onClick={nextImage} aria-label="Next">
                                        <ChevronRight size={20} />
                                    </button>
                                    <div className="pd-dots">
                                        {images.map((_, i) => (
                                            <span
                                                key={i}
                                                className={`pd-dot ${selectedImage === i ? 'active' : ''}`}
                                                onClick={() => setSelectedImage(i)}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}

                            {(product.isNewArrival && (!product.newUntil || new Date(product.newUntil) > new Date())) && <span className="pd-badge new">{t('common.new_badge')}</span>}
                        </div>
                    </div>

                    {/* ── Info Panel ── */}
                    <div className="pd-info">

                        <div className="pd-info-inner">
                            {/* Category + Title */}
                            <span className="pd-category">{product.category}</span>
                            <h1 className="pd-title">{product.name}</h1>


                            {/* Price */}
                            <div className="pd-price-row">
                                <div className="pd-price">{product.price} {t('common.currency')}</div>
                                {product.originalPrice && (
                                    <span className="pd-original-price">{product.originalPrice} {t('common.currency')}</span>
                                )}
                            </div>

                            <div className="pd-divider" />

                            {/* Description */}
                            {product.description && (
                                <p className="pd-description">{product.description}</p>
                            )}

                            {/* Dynamic Attributes Rendering */}
                            {product.attributes && product.attributes.length > 0 ? (
                                product.attributes.filter(a => a.isEnabled && a.values.length > 0).map(attr => (
                                    <div key={attr.name} className="pd-option-group">
                                        <div className="pd-option-label">
                                            <span>{attr.name}</span>
                                            {selectedAttributes[attr.name] && attr.name.toLowerCase() !== 'color' && (
                                                <span className="selected-val">{selectedAttributes[attr.name]}</span>
                                            )}
                                        </div>

                                        {attr.name.toLowerCase() === 'color' ? (
                                            <div className="pd-color-row">
                                                {attr.values.map(color => (
                                                    <button
                                                        key={color}
                                                        className={`pd-color-btn ${selectedAttributes[attr.name] === color ? 'active' : ''}`}
                                                        onClick={() => handleAttributeSelect(attr.name, color)}
                                                        title={color}
                                                        style={{ backgroundColor: color.toLowerCase() }}
                                                    >
                                                        {selectedAttributes[attr.name] === color && <Check size={12} color="#fff" strokeWidth={3} />}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="pd-size-grid">
                                                {attr.values.map(val => (
                                                    <button
                                                        key={val}
                                                        className={`pd-size-btn ${selectedAttributes[attr.name] === val ? 'active' : ''}`}
                                                        onClick={() => handleAttributeSelect(attr.name, val)}
                                                    >
                                                        {val}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <>
                                    {/* Legacy Support Rendering */}
                                    {product.sizes?.length > 0 && (
                                        <div className="pd-option-group">
                                            <div className="pd-option-label">
                                                <span>{t('product_details.size')}</span>
                                                {selectedAttributes['Size'] && <span className="selected-val">{selectedAttributes['Size']}</span>}
                                            </div>
                                            <div className="pd-size-grid">
                                                {product.sizes.map(size => (
                                                    <button
                                                        key={size}
                                                        className={`pd-size-btn ${selectedAttributes['Size'] === size ? 'active' : ''}`}
                                                        onClick={() => handleAttributeSelect('Size', size)}
                                                    >
                                                        {size}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {product.colors?.length > 0 && (
                                        <div className="pd-option-group">
                                            <div className="pd-option-label">
                                                <span>{t('product_details.color')}</span>
                                                {selectedAttributes['Color'] && <span className="selected-val">{selectedAttributes['Color']}</span>}
                                            </div>
                                            <div className="pd-color-row">
                                                {product.colors.map(color => (
                                                    <button
                                                        key={color}
                                                        className={`pd-color-btn ${selectedAttributes['Color'] === color ? 'active' : ''}`}
                                                        onClick={() => handleAttributeSelect('Color', color)}
                                                        title={color}
                                                        style={{ backgroundColor: color.toLowerCase() }}
                                                    >
                                                        {selectedAttributes['Color'] === color && <Check size={12} color="#fff" strokeWidth={3} />}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}


                            {/* CTA */}
                            <div className="pd-cta">
                                <button
                                    onClick={handleAddToCart}
                                    className={`btn pd-add-btn ${addedToCart ? 'added' : ''}`}
                                >
                                    {addedToCart
                                        ? <><Check size={18} /> {t('product_details.added')}</>
                                        : <><ShoppingCart size={18} /> {t('product_details.add_to_cart')}</>
                                    }
                                </button>

                                <button
                                    onClick={() => toggleWishlist(product)}
                                    className={`pd-icon-btn ${isInWishlist(product._id) ? 'wished' : ''}`}
                                    title={isInWishlist(product._id) ? "Remove from Wishlist" : "Add to Wishlist"}
                                >
                                    <Heart size={20} fill={isInWishlist(product._id) ? 'currentColor' : 'none'} />
                                </button>

                                <button onClick={handleShare} className="pd-icon-btn" title="Share">
                                    <Share2 size={20} />
                                </button>
                            </div>
                        </div>

                    </div>
                </div>
            </div>


            {/* Similar Products */}
            {similarProducts.length > 0 && (
                <section className="pd-similar">
                    <div className="pd-similar-header">
                        <h2>{t('product_details.similar_products')}</h2>
                    </div>
                    <div className="product-grid">
                        {similarProducts.map(p => (
                            <ProductCard key={p._id} product={p} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export default ProductDetails;
