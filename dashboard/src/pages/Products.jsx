import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Filter, X } from 'lucide-react';
import { getProducts, createProduct, updateProduct, deleteProduct, getCategories, createCategory } from '../services/api';

const Products = () => {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const initialFormState = {
        name: '',
        category: '',
        price: '',
        description: '',
        images: '',
        attributes: [
            { name: 'Size', values: [], isEnabled: true },
            { name: 'Color', values: [], isEnabled: true }
        ],
        isNewArrival: false,
        newUntil: ''
    };

    const [formData, setFormData] = useState({
        ...initialFormState,
        files: []
    });

    const [showQuickCategory, setShowQuickCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [quickCategoryLoading, setQuickCategoryLoading] = useState(false);

    const fetchProducts = async () => {
        try {
            const response = await getProducts();
            setProducts(Array.isArray(response.data.products) ? response.data.products : []);
        } catch (err) {
            console.error("Failed to fetch products:", err);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const res = await getCategories();
            setCategories(res.data);
        } catch (err) {
            console.error('Failed to fetch categories:', err);
        }
    };

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleAttributeToggle = (index) => {
        setFormData(prev => {
            const newAttrs = [...prev.attributes];
            newAttrs[index].isEnabled = !newAttrs[index].isEnabled;
            return { ...prev, attributes: newAttrs };
        });
    };

    const handleAttributeNameChange = (index, name) => {
        setFormData(prev => {
            const newAttrs = [...prev.attributes];
            newAttrs[index].name = name;
            return { ...prev, attributes: newAttrs };
        });
    };

    const handleAttributeValueAdd = (index, value) => {
        if (!value.trim()) return;
        setFormData(prev => {
            const newAttrs = [...prev.attributes];
            if (!newAttrs[index].values.includes(value.trim())) {
                newAttrs[index].values.push(value.trim());
            }
            return { ...prev, attributes: newAttrs };
        });
    };

    const handleAttributeValueRemove = (attrIndex, valIndex) => {
        setFormData(prev => {
            const newAttrs = [...prev.attributes];
            newAttrs[attrIndex].values = newAttrs[attrIndex].values.filter((_, i) => i !== valIndex);
            return { ...prev, attributes: newAttrs };
        });
    };

    const addNewAttribute = () => {
        setFormData(prev => ({
            ...prev,
            attributes: [...prev.attributes, { name: '', values: [], isEnabled: true }]
        }));
    };

    const removeAttribute = (index) => {
        setFormData(prev => ({
            ...prev,
            attributes: prev.attributes.filter((_, i) => i !== index)
        }));
    };

    const handleFileChange = (e) => {
        const newFiles = Array.from(e.target.files);
        setFormData(prev => ({
            ...prev,
            files: [...(prev.files || []), ...newFiles]
        }));
        e.target.value = '';
    };

    const removeFile = (index) => {
        setFormData(prev => ({
            ...prev,
            files: prev.files.filter((_, i) => i !== index)
        }));
    };

    const handleEdit = (product) => {
        let formattedNewUntil = '';
        if (product.newUntil) {
            formattedNewUntil = new Date(product.newUntil).toISOString().slice(0, 16);
        }

        setFormData({
            _id: product._id,
            name: product.name,
            category: product.category,
            price: product.price,
            description: product.description,
            images: Array.isArray(product.images) ? product.images.join(', ') : '',
            attributes: product.attributes && product.attributes.length > 0
                ? product.attributes
                : [
                    { name: 'Size', values: product.sizes || [], isEnabled: !!(product.sizes?.length) },
                    { name: 'Color', values: product.colors || [], isEnabled: !!(product.colors?.length) }
                ],
            isNewArrival: !!product.isNewArrival,
            newUntil: formattedNewUntil,
            files: []
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const data = new FormData();
        data.append('name', formData.name);
        data.append('category', formData.category);
        data.append('price', formData.price);
        data.append('description', formData.description);
        data.append('isNewArrival', formData.isNewArrival);
        if (formData.newUntil) data.append('newUntil', formData.newUntil);

        // Dynamic attributes
        data.append('attributes', JSON.stringify(formData.attributes));

        // Legacy support - filter only enabled and non-empty attributes
        const sizeAttr = formData.attributes.find(a => a.name.toLowerCase() === 'size' && a.isEnabled);
        const colorAttr = formData.attributes.find(a => a.name.toLowerCase() === 'color' && a.isEnabled);

        if (sizeAttr) sizeAttr.values.forEach(s => data.append('sizes[]', s));
        if (colorAttr) colorAttr.values.forEach(c => data.append('colors[]', c));

        if (formData.files && formData.files.length > 0) {
            formData.files.forEach(file => {
                data.append('images', file);
            });
        } else if (formData.images) {
            formData.images.split(',').map(s => s.trim()).filter(Boolean).forEach(img => data.append('images[]', img));
        }

        try {
            const config = {
                headers: { 'Content-Type': 'multipart/form-data' }
            };

            if (formData._id) {
                await updateProduct(formData._id, data, config);
            } else {
                await createProduct(data, config);
            }
            setShowModal(false);
            setFormData({ ...initialFormState, files: [] });
            fetchProducts();
        } catch (err) {
            alert("Error saving product: " + (err.response?.data?.message || err.message));
        }
    };

    const handleQuickCategorySubmit = async (e) => {
        e.preventDefault();
        if (!newCategoryName.trim()) return;
        setQuickCategoryLoading(true);
        try {
            const res = await createCategory({ name: newCategoryName.trim() });
            await fetchCategories();
            setFormData(prev => ({ ...prev, category: res.data.name }));
            setNewCategoryName('');
            setShowQuickCategory(false);
        } catch (err) {
            alert("Error creating category: " + (err.response?.data?.message || err.message));
        } finally {
            setQuickCategoryLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this product?")) {
            try {
                await deleteProduct(id);
                fetchProducts();
            } catch (err) {
                console.error("Failed to delete product:", err);
            }
        }
    };

    return (
        <div className="products-page">
            <div className="top-bar">
                <div className="page-title">
                    <h1>Product Management</h1>
                    <p className="breadcrumb">Home / Products</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setFormData({ ...initialFormState, files: [] }); setShowModal(true); }}>
                    <Plus size={20} /> Add Product
                </button>
            </div>

            <div className="card">
                <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ flex: 1, position: 'relative' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            placeholder="Search products..."
                            style={{
                                width: '100%',
                                padding: '0.7rem 0.7rem 0.7rem 2.5rem',
                                background: 'var(--bg-dark)',
                                border: '1px solid var(--border-color)',
                                borderRadius: '10px',
                                color: 'white'
                            }}
                        />
                    </div>
                </div>

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Attributes</th>
                                <th>Tags</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map(product => (
                                <tr key={product._id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            {product.images?.[0] && (
                                                <img src={product.images[0]} alt={product.name} style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                                            )}
                                            <div>
                                                <div style={{ fontWeight: 500 }}>{product.name}</div>
                                                {/* <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{product.sku}</div> */}
                                            </div>
                                        </div>
                                    </td>
                                    <td>{product.category}</td>
                                    <td>{product.price} EGP</td>
                                    <td>
                                        <div style={{ fontSize: '0.85rem' }}>
                                            <div style={{ marginBottom: '2px' }}>Sizes: {product.sizes?.join(', ')}</div>
                                            <div style={{ color: 'var(--text-secondary)' }}>Colors: {product.colors?.join(', ')}</div>
                                        </div>
                                    </td>
                                    <td>
                                        {product.isNewArrival && <span className="badge badge-success">New Arrival</span>}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button className="btn btn-outline" style={{ padding: '0.4rem' }} onClick={() => handleEdit(product)}><Edit2 size={16} /></button>
                                            <button className="btn btn-outline" style={{ padding: '0.4rem', color: 'var(--danger)' }} onClick={() => handleDelete(product._id)}><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            {products.length === 0 && !loading && (
                                <tr><td colSpan="6" style={{ textAlign: 'center', padding: '2rem' }}>No products found</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div
                        className="modal-content-responsive card"
                        style={{ '--modal-width': '800px', padding: 0 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{
                            padding: '1.2rem 1.5rem',
                            borderBottom: '1px solid var(--border-color)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            position: 'sticky',
                            top: 0,
                            background: 'var(--bg-card)',
                            zIndex: 10
                        }}>
                            <h2 style={{ fontSize: '1.25rem', margin: 0 }}>{formData._id ? 'Edit Product' : 'Add New Product'}</h2>
                            <button onClick={() => setShowModal(false)} className="btn btn-outline" style={{ border: 'none', padding: '0.4rem' }}><X size={20} /></button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
                            {/* Basic Info Section */}
                            <div className="form-section" style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ marginBottom: '1rem', color: 'var(--accent-primary)', fontSize: '1rem' }}>Basic Information</h3>
                                <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
                                    <div>
                                        <label style={labelStyle}>Product Name</label>
                                        <input name="name" value={formData.name} onChange={handleChange} required style={inputStyle} placeholder="e.g. Silk Evening Gown" />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Description</label>
                                        <textarea name="description" value={formData.description} onChange={handleChange} required style={{ ...inputStyle, height: '80px', resize: 'vertical' }} placeholder="Detailed description..." />
                                    </div>
                                </div>
                            </div>

                            {/* Pricing & Category */}
                            <div className="form-section" style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ marginBottom: '1rem', color: 'var(--accent-primary)', fontSize: '1rem' }}>Market Details</h3>
                                <div style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                    gap: '1rem'
                                }}>
                                    <div>
                                        <label style={labelStyle}>Category</label>
                                        <select name="category" value={formData.category} onChange={handleChange} required style={inputStyle}>
                                            <option value="" disabled>Select Category</option>
                                            {categories.map(cat => (
                                                <option key={cat._id} value={cat.name}>{cat.name}</option>
                                            ))}
                                        </select>
                                        <div style={{ marginTop: '0.5rem' }}>
                                            {!showQuickCategory ? (
                                                <button
                                                    type="button"
                                                    onClick={() => setShowQuickCategory(true)}
                                                    style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontSize: '0.8rem', cursor: 'pointer', padding: 0 }}
                                                >
                                                    + Add new category
                                                </button>
                                            ) : (
                                                <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                                                    <input
                                                        value={newCategoryName}
                                                        onChange={(e) => setNewCategoryName(e.target.value)}
                                                        placeholder="New category..."
                                                        style={{ ...inputStyle, padding: '0.4rem 0.6rem', fontSize: '0.85rem', flex: 1, minWidth: '120px' }}
                                                    />
                                                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                                                        <button type="button" onClick={handleQuickCategorySubmit} className="btn btn-primary" style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}>Add</button>
                                                        <button type="button" onClick={() => setShowQuickCategory(false)} className="btn btn-outline" style={{ padding: '0.4rem 0.6rem', fontSize: '0.8rem' }}>X</button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Price (EGP)</label>
                                        <input name="price" type="number" value={formData.price} onChange={handleChange} required style={inputStyle} placeholder="0.00" />
                                    </div>
                                </div>
                            </div>

                            {/* Visuals & Variants */}
                            <div className="form-section" style={{ marginBottom: '1.5rem' }}>
                                <h3 style={{ marginBottom: '1rem', color: 'var(--accent-primary)', fontSize: '1rem' }}>Visuals & Variants</h3>
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={labelStyle}>Product Images</label>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '8px', marginBottom: '0.8rem' }}>
                                        {formData._id && !formData.files.length && formData.images && formData.images.split(',').map((img, idx) => (
                                            <div key={`existing-${idx}`} style={{ position: 'relative', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                                <img src={img.trim()} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                        ))}
                                        {formData.files && formData.files.map((file, idx) => (
                                            <div key={`new-${idx}`} style={{ position: 'relative', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--success)' }}>
                                                <img src={URL.createObjectURL(file)} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                                <button type="button" onClick={() => removeFile(idx)} style={{ position: 'absolute', top: '2px', right: '2px', background: 'var(--danger)', color: 'white', border: 'none', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: '10px' }}><X size={10} /></button>
                                            </div>
                                        ))}
                                        <label style={{ height: '80px', borderRadius: '8px', border: '2px dashed var(--border-color)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', gap: '2px', color: 'var(--text-secondary)' }}>
                                            <Plus size={20} />
                                            <span style={{ fontSize: '10px' }}>Upload</span>
                                            <input type="file" multiple onChange={handleFileChange} style={{ display: 'none' }} accept="image/*" />
                                        </label>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.2rem' }}>
                                    {formData.attributes.map((attr, attrIndex) => (
                                        <div key={attrIndex} style={{
                                            background: 'rgba(255,255,255,0.02)',
                                            border: '1px solid var(--border-color)',
                                            borderRadius: '12px',
                                            padding: '1rem'
                                        }}>
                                            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
                                                <input
                                                    type="checkbox"
                                                    checked={attr.isEnabled}
                                                    onChange={() => handleAttributeToggle(attrIndex)}
                                                    style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}
                                                />
                                                <input
                                                    value={attr.name}
                                                    onChange={(e) => handleAttributeNameChange(attrIndex, e.target.value)}
                                                    placeholder="Attribute Name (e.g. Size)"
                                                    style={{ ...inputStyle, padding: '0.4rem 0.8rem', border: 'none', background: 'transparent', fontSize: '1rem', fontWeight: 600, flex: 1 }}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => removeAttribute(attrIndex)}
                                                    style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer' }}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>

                                            <div style={{ opacity: attr.isEnabled ? 1 : 0.5, pointerEvents: attr.isEnabled ? 'auto' : 'none' }}>
                                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '0.8rem' }}>
                                                    {attr.values.map((val, valIndex) => (
                                                        <span key={valIndex} style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '8px',
                                                            background: 'var(--hover-bg)',
                                                            padding: attr.name.toLowerCase() === 'color' ? '4px 10px 4px 6px' : '4px 10px',
                                                            borderRadius: '20px',
                                                            fontSize: '0.85rem',
                                                            border: '1px solid var(--border-color)'
                                                        }}>
                                                            {attr.name.toLowerCase() === 'color' && (
                                                                <div style={{
                                                                    width: '16px',
                                                                    height: '16px',
                                                                    borderRadius: '50%',
                                                                    backgroundColor: val,
                                                                    border: '1px solid rgba(255,255,255,0.2)'
                                                                }} />
                                                            )}
                                                            {val}
                                                            <X
                                                                size={14}
                                                                style={{ cursor: 'pointer', opacity: 0.7 }}
                                                                onClick={(e) => { e.stopPropagation(); handleAttributeValueRemove(attrIndex, valIndex); }}
                                                            />
                                                        </span>
                                                    ))}
                                                </div>
                                                <div style={{
                                                    display: 'flex',
                                                    gap: '0.8rem',
                                                    padding: '1rem',
                                                    background: 'rgba(255,255,255,0.02)',
                                                    borderRadius: '8px',
                                                    border: '1px dashed var(--border-color)',
                                                    alignItems: 'center'
                                                }}>
                                                    {attr.name.toLowerCase() === 'color' ? (
                                                        <>
                                                            <div style={{ position: 'relative', width: '40px', height: '40px' }}>
                                                                <input
                                                                    type="color"
                                                                    id={`color-picker-${attrIndex}`}
                                                                    style={{
                                                                        position: 'absolute',
                                                                        opacity: 0,
                                                                        width: '100%',
                                                                        height: '100%',
                                                                        cursor: 'pointer'
                                                                    }}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value;
                                                                        const inputEl = document.getElementById(`color-input-${attrIndex}`);
                                                                        if (inputEl) inputEl.value = val.toUpperCase();
                                                                    }}
                                                                />
                                                                <div style={{
                                                                    width: '100%',
                                                                    height: '100%',
                                                                    borderRadius: '8px',
                                                                    border: '2px solid var(--accent-primary)',
                                                                    background: 'var(--accent-primary)',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center'
                                                                }}>
                                                                    <Plus size={20} color="white" />
                                                                </div>
                                                            </div>
                                                            <div style={{ flex: 1 }}>
                                                                <input
                                                                    id={`color-input-${attrIndex}`}
                                                                    placeholder="#FFFFFF"
                                                                    defaultValue="#FFFFFF"
                                                                    className="admin-input"
                                                                    style={{ ...inputStyle, padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
                                                                />
                                                            </div>
                                                            <button
                                                                type="button"
                                                                className="btn btn-primary"
                                                                style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                                                                onClick={() => {
                                                                    const input = document.getElementById(`color-input-${attrIndex}`);
                                                                    if (input && input.value) {
                                                                        handleAttributeValueAdd(attrIndex, input.value.toUpperCase());
                                                                        // Reset to default white or something
                                                                        input.value = '#FFFFFF';
                                                                    }
                                                                }}
                                                            >
                                                                Add Color
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <input
                                                                placeholder={`Add ${attr.name}...`}
                                                                style={{ ...inputStyle, padding: '0.4rem 0.8rem', fontSize: '0.85rem', flex: 1 }}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        e.preventDefault();
                                                                        handleAttributeValueAdd(attrIndex, e.target.value);
                                                                        e.target.value = '';
                                                                    }
                                                                }}
                                                            />
                                                            <button
                                                                type="button"
                                                                className="btn btn-outline"
                                                                style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}
                                                                onClick={(e) => {
                                                                    const input = e.currentTarget.previousSibling;
                                                                    handleAttributeValueAdd(attrIndex, input.value);
                                                                    input.value = '';
                                                                }}
                                                            >
                                                                Add
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        className="btn btn-outline"
                                        style={{ borderStyle: 'dashed', justifyContent: 'center' }}
                                        onClick={addNewAttribute}
                                    >
                                        <Plus size={16} /> Add New Attribute
                                    </button>
                                </div>
                            </div>

                            {/* Settings */}
                            <div className="form-section" style={{ padding: '0.8rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', marginBottom: '1.5rem' }}>
                                <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                                        <input
                                            name="isNewArrival"
                                            type="checkbox"
                                            checked={formData.isNewArrival}
                                            onChange={(e) => {
                                                const checked = e.target.checked;
                                                setFormData(prev => ({
                                                    ...prev,
                                                    isNewArrival: checked,
                                                    newUntil: checked ? new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16) : ''
                                                }));
                                            }}
                                            style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)' }}
                                        />
                                        <span style={{ fontSize: '0.9rem' }}>New Arrival Tag</span>
                                    </label>

                                    {formData.isNewArrival && (
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Expires:</span>
                                            <input
                                                type="datetime-local"
                                                value={formData.newUntil}
                                                onChange={(e) => setFormData(prev => ({ ...prev, newUntil: e.target.value }))}
                                                style={{ ...inputStyle, padding: '0.4rem', fontSize: '0.85rem', width: 'auto' }}
                                            />
                                            <button
                                                type="button"
                                                className="btn btn-outline"
                                                style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                                                onClick={() => {
                                                    const forever = new Date();
                                                    forever.setFullYear(forever.getFullYear() + 10);
                                                    setFormData(prev => ({ ...prev, newUntil: forever.toISOString().slice(0, 16) }));
                                                }}
                                            >
                                                Forever
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '0.8rem', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)} style={{ padding: '0.6rem 1.2rem' }}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.2rem' }}>Save Product</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

const inputStyle = {
    width: '100%',
    padding: '0.8rem',
    borderRadius: '8px',
    border: '1px solid var(--border-color)',
    background: 'var(--bg-dark)',
    color: 'white'
};

const labelStyle = {
    display: 'block',
    marginBottom: '0.6rem',
    fontWeight: 500,
    fontSize: '0.95rem'
};

export default Products;
