import React, { useState } from 'react';

const AttributeManager = () => {
    const [attributes, setAttributes] = useState([
        { id: '1', name: 'Size', options: ['S', 'M', 'L', 'XL'], enabled: true },
        { id: '2', name: 'Color', options: ['Black', 'White', 'Rose Gold'], enabled: true },
    ]);

    const [newAttrName, setNewAttrName] = useState('');

    const toggleAttribute = (id) => {
        setAttributes(attributes.map(attr =>
            attr.id === id ? { ...attr, enabled: !attr.enabled } : attr
        ));
    };

    const addAttribute = () => {
        if (newAttrName.trim()) {
            setAttributes([...attributes, {
                id: Date.now().toString(),
                name: newAttrName,
                options: [],
                enabled: true
            }]);
            setNewAttrName('');
        }
    };

    return (
        <div className="admin-section page-margin glass p-40">
            <h2 className="mb-30">Manage Product Attributes</h2>

            <div className="add-attribute-form mb-40">
                <input
                    type="text"
                    value={newAttrName}
                    onChange={(e) => setNewAttrName(e.target.value)}
                    placeholder="New Attribute Name (e.g. Material)"
                    className="admin-input"
                />
                <button onClick={addAttribute} className="btn btn-primary ml-10">Add Attribute</button>
            </div>

            <div className="attributes-list">
                {attributes.map(attr => (
                    <div key={attr.id} className="attribute-item glass mb-20 p-20">
                        <div className="d-flex justify-between align-center">
                            <div>
                                <h3>{attr.name}</h3>
                                <p className="text-secondary">{attr.options.join(', ')}</p>
                            </div>
                            <div className="d-flex align-center gap-20">
                                <span className={`status-badge ${attr.enabled ? 'active' : 'inactive'}`}>
                                    {attr.enabled ? 'Enabled' : 'Disabled'}
                                </span>
                                <button
                                    onClick={() => toggleAttribute(attr.id)}
                                    className={`btn ${attr.enabled ? 'btn-outline' : 'btn-primary'}`}
                                >
                                    {attr.enabled ? 'Disable' : 'Enable'}
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AttributeManager;
