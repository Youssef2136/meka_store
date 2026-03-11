import React from 'react';
import { useTranslation } from 'react-i18next';
import ProductList from '../../components/Products/ProductList';

const ProductsPage = () => {
    const { t } = useTranslation();
    return (
        <div className="products-page">
            <div className="page-header">
                <div className="container">
                    <h1>{t('products.collection_title')}</h1>
                    <p>{t('products.collection_subtitle')}</p>
                </div>
            </div>
            <div className="container">
                <ProductList />
            </div>
        </div>
    );
};

export default ProductsPage;
