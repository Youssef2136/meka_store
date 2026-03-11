import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ProductCard from './ProductCard';

const ProductList = () => {
    const { t } = useTranslation();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    const currentCategory = searchParams.get('category') || 'all';

    useEffect(() => {
        // Fetch products and categories
        const fetchData = async () => {
            try {
                setLoading(true);
                const [productsRes, categoriesRes] = await Promise.all([
                    fetch('/api/products'),
                    fetch('/api/categories')
                ]);
                const productsData = await productsRes.json();
                const categoriesData = await categoriesRes.json();

                // v2 API returns { products: [...], pagination: {...} }
                setProducts(productsData.products || productsData);
                setCategories(categoriesData);
            } catch (err) {
                console.error("Failed to fetch data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleCategoryChange = (categoryName) => {
        if (categoryName === 'all') {
            searchParams.delete('category');
        } else {
            searchParams.set('category', categoryName.toLowerCase());
        }
        setSearchParams(searchParams);
        setIsFilterOpen(false);
    };

    const filteredProducts = currentCategory === 'all'
        ? products
        : products.filter(p => p.category?.toLowerCase() === currentCategory.toLowerCase());

    <div className="loading-container">
        <div className="loader"></div>
        <p>{t('products.loading')}</p>
    </div>

    return (
        <div className="products-container">
            <div className="filter-bar-minimal">
                <div className="filter-left">
                    <span className="results-count">{t('products.items_count', { count: filteredProducts.length })}</span>
                </div>

                <div className="filter-right">
                    <div className="category-select-wrapper">
                        <button
                            className="category-select-btn"
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                        >
                            <span className="label">{t('products.category_label')}</span>
                            <span className="value">{currentCategory === 'all' ? t('products.all_categories') : currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1)}</span>
                            <ChevronDown size={16} className={isFilterOpen ? 'rotate-180' : ''} />
                        </button>

                        {isFilterOpen && (
                            <div className="category-dropdown glass">
                                <button
                                    className={`dropdown-item ${currentCategory === 'all' ? 'active' : ''}`}
                                    onClick={() => handleCategoryChange('all')}
                                >
                                    {t('products.all_categories')}
                                </button>
                                {categories.map(cat => (
                                    <button
                                        key={cat._id}
                                        className={`dropdown-item ${currentCategory === cat.name.toLowerCase() ? 'active' : ''}`}
                                        onClick={() => handleCategoryChange(cat.name)}
                                    >
                                        {cat.name}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {filteredProducts.length === 0 ? (
                <div className="no-results glass p-60 text-center">
                    <p>{t('products.no_results')}</p>
                </div>
            ) : (
                <div className="product-grid">
                    {filteredProducts.map(product => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ProductList;
