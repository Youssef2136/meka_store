import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, X, ImagePlus, Tag } from 'lucide-react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/api';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', image: '', file: null });
    const [error, setError] = useState('');

    const fetchCategories = async () => {
        try {
            const res = await getCategories();
            setCategories(res.data);
        } catch (err) {
            console.error('Failed to fetch categories:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const openAdd = () => {
        setEditingId(null);
        setFormData({ name: '', image: '', file: null });
        setError('');
        setShowModal(true);
    };

    const openEdit = (cat) => {
        setEditingId(cat._id);
        setFormData({ name: cat.name, image: cat.image || '', file: null });
        setError('');
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const data = new FormData();
        data.append('name', formData.name);
        if (formData.file) {
            data.append('image', formData.file);
        } else if (formData.image) {
            data.append('image', formData.image);
        }

        try {
            const config = {
                headers: { 'Content-Type': 'multipart/form-data' }
            };

            if (editingId) {
                await updateCategory(editingId, data, config);
            } else {
                await createCategory(data, config);
            }
            setShowModal(false);
            fetchCategories();
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        }
    };

    const handleDelete = async (id, name) => {
        if (window.confirm(`Delete category "${name}"?`)) {
            try {
                await deleteCategory(id);
                fetchCategories();
            } catch (err) {
                console.error('Failed to delete category:', err);
            }
        }
    };

    return (
        <div className="categories-page">
            <div className="top-bar">
                <div className="page-title">
                    <h1>Category Management</h1>
                    <p className="breadcrumb">Home / Categories</p>
                </div>
                <button className="btn btn-primary" onClick={openAdd}>
                    <Plus size={20} /> Add Category
                </button>
            </div>

            {loading ? (
                <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>
            ) : categories.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '4rem' }}>
                    <Tag size={48} style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }} />
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>No categories yet. Add your first one!</p>
                    <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Category</button>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem' }}>
                    {categories.map(cat => (
                        <div key={cat._id} className="card" style={{ padding: 0, overflow: 'hidden', position: 'relative' }}>
                            {/* Image */}
                            <div style={{ height: '160px', background: 'var(--bg-dark)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {cat.image ? (
                                    <img src={cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                ) : (
                                    <ImagePlus size={40} style={{ color: 'var(--text-secondary)' }} />
                                )}
                            </div>
                            {/* Info */}
                            <div style={{ padding: '1rem' }}>
                                <h3 style={{ marginBottom: '0.8rem', fontSize: '1.1rem' }}>{cat.name}</h3>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <button
                                        className="btn btn-outline"
                                        style={{ flex: 1, padding: '0.4rem', fontSize: '0.85rem' }}
                                        onClick={() => openEdit(cat)}
                                    >
                                        <Edit2 size={14} /> Edit
                                    </button>
                                    <button
                                        className="btn btn-outline"
                                        style={{ padding: '0.4rem', color: 'var(--danger)' }}
                                        onClick={() => handleDelete(cat._id, cat.name)}
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div
                        className="modal-content-responsive card"
                        style={{ '--modal-width': '480px', padding: 0 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h2 style={{ fontSize: '1.2rem', margin: 0 }}>{editingId ? 'Edit Category' : 'Add Category'}</h2>
                            <button onClick={() => setShowModal(false)} className="btn btn-outline" style={{ border: 'none', padding: '0.4rem' }}><X size={18} /></button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
                            {error && (
                                <div style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid var(--danger)', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1rem', color: '#f87171', fontSize: '0.9rem' }}>
                                    {error}
                                </div>
                            )}

                            <div style={{ marginBottom: '1rem' }}>
                                <label style={labelStyle}>Category Name <span style={{ color: 'var(--danger)' }}>*</span></label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                    required
                                    style={inputStyle}
                                    placeholder="e.g. Dresses"
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={labelStyle}>Category Image</label>

                                {formData.file ? (
                                    <div style={{ position: 'relative', width: '100%', height: '150px', borderRadius: '12px', overflow: 'hidden', marginBottom: '1rem', border: '1px solid var(--success)' }}>
                                        <img src={URL.createObjectURL(formData.file)} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        <button
                                            type="button"
                                            onClick={() => setFormData(prev => ({ ...prev, file: null }))}
                                            style={{ position: 'absolute', top: '10px', right: '10px', background: 'var(--danger)', color: 'white', border: 'none', borderRadius: '50%', width: '24px', height: '24px', cursor: 'pointer' }}
                                        >
                                            <X size={14} />
                                        </button>
                                    </div>
                                ) : formData.image ? (
                                    <div style={{ marginBottom: '1rem' }}>
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Current image</p>
                                        <div style={{ width: '100%', height: '150px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                                            <img src={formData.image} alt="current" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        </div>
                                    </div>
                                ) : (
                                    <p style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Select an image from your device.</p>
                                )}

                                <label style={{
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                                    padding: '1rem', border: '2px dashed var(--border-color)', borderRadius: '12px',
                                    cursor: 'pointer', color: 'var(--text-secondary)', transition: 'all 0.3s'
                                }}>
                                    <Plus size={20} />
                                    <span>{formData.file || formData.image ? 'Change Photo' : 'Upload Photo'}</span>
                                    <input
                                        type="file"
                                        onChange={e => setFormData(prev => ({ ...prev, file: e.target.files[0] }))}
                                        style={{ display: 'none' }}
                                        accept="image/*"
                                    />
                                </label>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                <button type="button" className="btn btn-outline" style={{ padding: '0.6rem 1.2rem' }} onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" style={{ padding: '0.6rem 1.2rem' }}>{editingId ? 'Save Changes' : 'Add Category'}</button>
                            </div>
                        </form>
                    </div>
                </div >
            )}
        </div >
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
    marginBottom: '0.5rem',
    fontWeight: 500,
    fontSize: '0.95rem'
};

export default Categories;
