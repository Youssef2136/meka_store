import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';

const CategorySlider = () => {
    const { t } = useTranslation();
    const [width, setWidth] = useState(0);
    const [categories, setCategories] = useState([]);
    const sliderRef = useRef();

    useEffect(() => {
        // Fetch categories from backend
        const fetchCategories = async () => {
            try {
                const response = await fetch('/api/categories');
                const data = await response.json();
                setCategories(data);
            } catch (error) {
                console.error("Error fetching categories:", error);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        if (sliderRef.current) {
            setWidth(sliderRef.current.scrollWidth - sliderRef.current.offsetWidth);
        }
    }, [categories]);

    if (categories.length === 0) return null;

    return (
        <div className="category-slider-container">
            <div className="category-header">
                <h2>{t('home.categories_title')}</h2>
            </div>

            <motion.div ref={sliderRef} className="slider-wrapper">
                <motion.div
                    drag="x"
                    dragConstraints={{ right: 0, left: -width }}
                    className="slider-track"
                >
                    {categories.map((category) => (
                        <motion.div key={category._id} className="slider-item">
                            <Link to={`/products?category=${category.name.toLowerCase()}`} className="category-card-slide">
                                <div className="category-image-wrapper">
                                    <div
                                        className="category-image"
                                        style={category.image ? { backgroundImage: `url(${category.image})` } : {}}
                                    />
                                    <div className="category-overlay" />
                                </div>
                                <div className="category-info">
                                    <h3>{category.name}</h3>
                                    <span className="explore-link">{t('home.explore_collection')}</span>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </motion.div>
            </motion.div>
        </div>
    );
};

export default CategorySlider;

