import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import ProductCard from '../Products/ProductCard';

const ProductSlider = () => {
    const { t } = useTranslation();
    const [width, setWidth] = useState(0);
    const [products, setProducts] = useState([]);
    const sliderRef = useRef();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await fetch('/api/products');
                const data = await response.json();
                // v2 API returns { products: [...], pagination: {...} }
                const list = data.products || data;
                const newArrivals = list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);
                setProducts(newArrivals);
            } catch (error) {
                console.error("Error fetching products:", error);
            }
        };

        fetchProducts();
    }, []);

    useEffect(() => {
        if (sliderRef.current) {
            setWidth(sliderRef.current.scrollWidth - sliderRef.current.offsetWidth);
        }
    }, [products]);

    if (products.length === 0) {
        return null;
    }

    return (
        <div className="product-slider-container">
            <div className="section-header">
                <h2>{t('home.new_items')}</h2>
            </div>

            <motion.div ref={sliderRef} className="slider-wrapper">
                <motion.div
                    drag="x"
                    dragConstraints={{ right: 0, left: -width }}
                    className="product-slider-track"
                >
                    {products.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </motion.div>
            </motion.div>
        </div>
    );
};

export default ProductSlider;
