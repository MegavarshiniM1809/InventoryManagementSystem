import React, { useState, useMemo } from 'react';
import { FaTrash, FaEdit, FaExclamationCircle, FaPlus } from 'react-icons/fa';
import { useInventory } from '../context/InventoryContext';
import Modal from '../components/Modal';

const ProductManagement = () => {
    const { products, addProduct, updateProduct, deleteProduct, restockProduct } = useInventory();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('');

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [restockingProduct, setRestockingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        category: '',
        price: '',
        costPrice: '',
        profitType: 'percentage', // 'percentage' or 'amount'
        profitValue: '', // percentage or amount in Rs
        quantity: '',
        minStock: 10
    });
    const [restockData, setRestockData] = useState({ quantity: '', costPrice: '' });
    const [isOtherCategory, setIsOtherCategory] = useState(false);

    // Filtering Logic
    const filteredProducts = useMemo(() => {
        return products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
            (filterCategory === '' || p.category.toLowerCase() === filterCategory.toLowerCase())
        );
    }, [products, searchTerm, filterCategory]);

    const categories = [...new Set(products.map(p => p.category))];

    const handleOpenModal = (product = null) => {
        if (product) {
            console.log('Opening product for edit:', product); // Debug log
            setEditingId(product._id);

            // Handle existing products that may not have costPrice field
            // Check if costPrice exists and is not null/undefined
            const hasCostPrice = product.costPrice !== undefined && product.costPrice !== null;
            const costPrice = hasCostPrice ? product.costPrice : '';
            const profitValue = hasCostPrice && costPrice > 0 ?
                ((product.price - costPrice) / costPrice * 100).toFixed(2) : '';

            const formData = {
                name: product.name || '',
                category: product.category || '',
                price: product.price || '',
                costPrice: costPrice,
                profitType: 'percentage',
                profitValue: profitValue,
                quantity: product.quantity || '',
                minStock: product.minStock || 10
            };

            console.log('Setting form data:', formData); // Debug log
            setFormData(formData);
            // Check if the category exists in the current categories list
            const currentCategories = [...new Set(products.map(p => p.category))];
            setIsOtherCategory(!currentCategories.includes(product.category));
        } else {
            setEditingId(null);
            setFormData({
                name: '',
                category: '',
                price: '',
                costPrice: '',
                profitType: 'percentage',
                profitValue: '',
                quantity: '',
                minStock: 10
            });
            setIsOtherCategory(false);
        }
        setIsModalOpen(true);
    };

    const handleOpenRestockModal = (product) => {
        setRestockingProduct(product);
        setRestockData({ quantity: '', costPrice: '' });
        setIsRestockModalOpen(true);
    };

    // Calculate selling price based on cost and profit
    const calculateSellingPrice = (costPrice, profitType, profitValue) => {
        if (!costPrice || !profitValue) return 0;
        
        if (profitType === 'percentage') {
            return costPrice * (1 + parseFloat(profitValue) / 100);
        } else {
            return parseFloat(costPrice) + parseFloat(profitValue);
        }
    };

    // Update selling price when cost or profit changes
    const updateSellingPrice = () => {
        if (formData.costPrice && formData.profitValue && parseFloat(formData.costPrice) > 0) {
            const newPrice = calculateSellingPrice(formData.costPrice, formData.profitType, formData.profitValue);
            setFormData(prev => ({ ...prev, price: newPrice.toFixed(2) }));
        }
    };

    // Update profit value when price or cost changes
    const updateProfitValue = () => {
        if (formData.costPrice && formData.price && parseFloat(formData.costPrice) > 0) {
            const profit = parseFloat(formData.price) - parseFloat(formData.costPrice);
            if (formData.profitType === 'percentage') {
                const percentage = (profit / parseFloat(formData.costPrice) * 100).toFixed(2);
                setFormData(prev => ({ ...prev, profitValue: percentage }));
            } else {
                setFormData(prev => ({ ...prev, profitValue: profit.toFixed(2) }));
            }
        } else {
            // Clear profit value if cost price is 0 or not set
            setFormData(prev => ({ ...prev, profitValue: '' }));
        }
    };

    const handleRestock = async (e) => {
        e.preventDefault();
        if (restockingProduct && restockData.quantity) {
            await restockProduct(restockingProduct._id, restockData.quantity);
            setIsRestockModalOpen(false);
            setRestockingProduct(null);
            setRestockData({ quantity: '', costPrice: '' });
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        console.log('Saving product data:', formData); // Debug log
        
        // Validate cost price for new products
        if (!editingId && (!formData.costPrice || parseFloat(formData.costPrice) <= 0)) {
            alert('Please enter a valid cost price greater than 0');
            return;
        }
        
        if (editingId) {
            await updateProduct(editingId, formData);
        } else {
            await addProduct(formData);
        }
        setIsModalOpen(false);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            await deleteProduct(id);
        }
    };

    return (
        <div>
            <div className="flex-between mb-4">
                <h1>Product Management</h1>
                <button onClick={() => handleOpenModal()} className="btn btn-primary">
                    + Add New Product
                </button>
            </div>

            <div className="toolbar">
                <input
                    type="text"
                    placeholder="Search products..."
                    className="search-input"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                    className="filter-select"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                >
                    <option value="">All Categories</option>
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Category</th>
                            <th>Cost Price</th>
                            <th>Selling Price</th>
                            <th>Profit</th>
                            <th>Margin %</th>
                            <th>Quantity</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredProducts.map((product) => {
                            const hasCostPrice = product.costPrice !== undefined && product.costPrice !== null;
                            const costPrice = hasCostPrice ? product.costPrice : 0;
                            const profitPerUnit = hasCostPrice ? product.price - costPrice : 0;
                            const profitMargin = hasCostPrice && costPrice > 0 ? (profitPerUnit / costPrice * 100) : 0;
                            
                            return (
                            <tr key={product._id}>
                                <td>
                                    {product.name}
                                    {product.quantity <= (product.minStock || 0) && (
                                        <span className="stock-warning" style={{ fontSize: '0.8em', marginLeft: '0.5rem', color: 'var(--danger)' }}>
                                            <FaExclamationCircle /> Low
                                        </span>
                                    )}
                                </td>
                                <td>{product.category}</td>
                                <td>
                                ₹{hasCostPrice ? costPrice : '0'}
                                {!hasCostPrice && (
                                    <span style={{ fontSize: '0.7em', marginLeft: '0.5rem', color: '#dc3545' }}>
                                        <FaExclamationCircle /> Set cost price
                                    </span>
                                )}
                            </td>
                                <td>₹{product.price}</td>
                                <td style={{ color: hasCostPrice && costPrice > 0 ? (profitPerUnit >= 0 ? 'var(--success)' : 'var(--danger)') : '#666' }}>
                                    {hasCostPrice && costPrice > 0 ? `₹${profitPerUnit.toFixed(2)}` : 'N/A'}
                                </td>
                                <td style={{ color: hasCostPrice && costPrice > 0 ? (profitMargin >= 0 ? 'var(--success)' : 'var(--danger)') : '#666' }}>
                                    {hasCostPrice && costPrice > 0 ? `${profitMargin.toFixed(1)}%` : 'N/A'}
                                </td>
                                <td>{product.quantity}</td>
                                <td>
                                    <div className="flex" style={{ gap: '0.5rem' }}>
                                        <button className="btn btn-success" style={{ padding: '0.5rem' }} onClick={() => handleOpenRestockModal(product)} title="Restock">
                                            <FaPlus />
                                        </button>
                                        <button className="btn btn-primary" style={{ padding: '0.5rem' }} onClick={() => handleOpenModal(product)} title="Edit">
                                            <FaEdit />
                                        </button>
                                        <button className="btn btn-danger" style={{ padding: '0.5rem' }} onClick={() => handleDelete(product._id)} title="Delete">
                                            <FaTrash />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                            );
                        })}
                        {filteredProducts.length === 0 && <tr><td colSpan="8" className="text-center">No products found.</td></tr>}
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingId ? "Edit Product" : "Add Product"}
            >
                <form onSubmit={handleSave}>
                    <div className="form-group">
                        <label className="form-label">Name</label>
                        <input required className="form-control" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Category</label>
                        <select
                            required
                            className="form-control"
                            value={isOtherCategory ? 'other' : formData.category}
                            onChange={e => {
                                const value = e.target.value;
                                if (value === 'other') {
                                    setIsOtherCategory(true);
                                    setFormData({ ...formData, category: '' });
                                } else {
                                    setIsOtherCategory(false);
                                    setFormData({ ...formData, category: value });
                                }
                            }}
                        >
                            <option value="">Select a category</option>
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                            <option value="other">Other (enter new category)</option>
                        </select>
                        {isOtherCategory && (
                            <input
                                required
                                className="form-control"
                                style={{ marginTop: '0.5rem' }}
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                placeholder="Enter new category name"
                            />
                        )}
                    </div>
                    
                    {/* Cost Price and Profit Section */}
                    <div className="form-section" style={{ background: '#f8f9fa', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                        <h4 style={{ margin: '0 0 1rem 0', color: '#333' }}>💰 Profit Calculation</h4>
                        <div className="grid-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
                            <div className="form-group">
                                <label className="form-label">Cost Price (₹) <span style={{ color: 'red' }}>*</span></label>
                                <input 
                                    type="number" 
                                    required 
                                    min="0"
                                    step="0.01"
                                    className="form-control" 
                                    value={formData.costPrice || ''} 
                                    onChange={e => {
                                        const value = e.target.value;
                                        setFormData({ ...formData, costPrice: value });
                                        setTimeout(updateSellingPrice, 100);
                                    }}
                                    onBlur={updateSellingPrice}
                                    placeholder="Enter cost price"
                                />
                                {formData.costPrice && parseFloat(formData.costPrice) <= 0 && !editingId && (
                                <small style={{ color: '#dc3545', display: 'block', marginTop: '0.25rem' }}>
                                    Cost price must be greater than 0 for new products
                                </small>
                            )}    
                            </div>
                            <div className="form-group">
                                <label className="form-label">Profit Type</label>
                                <select 
                                    className="form-control" 
                                    value={formData.profitType} 
                                    onChange={e => setFormData({ ...formData, profitType: e.target.value })}
                                >
                                    <option value="percentage">Percentage (%)</option>
                                    <option value="amount">Fixed Amount (₹)</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">
                                    {formData.profitType === 'percentage' ? 'Profit (%)' : 'Profit Amount (₹)'}
                                </label>
                                <input 
                                    type="number" 
                                    required 
                                    className="form-control" 
                                    value={formData.profitValue} 
                                    onChange={e => {
                                        setFormData({ ...formData, profitValue: e.target.value });
                                        setTimeout(updateSellingPrice, 100);
                                    }}
                                    onBlur={updateSellingPrice}
                                    placeholder={formData.profitType === 'percentage' ? 'Enter profit %' : 'Enter profit amount'}
                                    step={formData.profitType === 'percentage' ? '0.01' : '0.01'}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Calculated Selling Price (₹)</label>
                            <input 
                                type="number" 
                                required 
                                className="form-control" 
                                value={formData.price} 
                                onChange={e => {
                                    setFormData({ ...formData, price: e.target.value });
                                    setTimeout(updateProfitValue, 100);
                                }}
                                onBlur={updateProfitValue}
                                placeholder="Selling price (auto-calculated)"
                                step="0.01"
                            />
                            {formData.costPrice && formData.price && parseFloat(formData.costPrice) > 0 ? (
                                <small style={{ color: '#666', display: 'block', marginTop: '0.25rem' }}>
                                    Profit per unit: ₹{(parseFloat(formData.price) - parseFloat(formData.costPrice)).toFixed(2)} 
                                    ({((formData.price - formData.costPrice) / formData.costPrice * 100).toFixed(1)}%)
                                </small>
                            ) : formData.costPrice && parseFloat(formData.costPrice) <= 0 ? (
                                <small style={{ color: '#dc3545', display: 'block', marginTop: '0.25rem' }}>
                                    ⚠️ Cost price must be greater than 0 for profit calculation
                                </small>
                            ) : (
                                <small style={{ color: '#666', display: 'block', marginTop: '0.25rem' }}>
                                    Enter cost price and profit to see calculation
                                </small>
                            )}
                        </div>
                    </div>
                    
                    <div className="grid-3" style={{ gridTemplateColumns: '1fr 1fr' }}>
                        <div className="form-group">
                            <label className="form-label">Quantity</label>
                            <input type="number" required className="form-control" value={formData.quantity} onChange={e => setFormData({ ...formData, quantity: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Minimum Stock Alert</label>
                            <input type="number" className="form-control" value={formData.minStock} onChange={e => setFormData({ ...formData, minStock: e.target.value })} />
                        </div>
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn" onClick={() => setIsModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-primary">Save</button>
                    </div>
                </form>
            </Modal>

            {/* Restock Modal */}
            <Modal
                isOpen={isRestockModalOpen}
                onClose={() => setIsRestockModalOpen(false)}
                title={`Restock: ${restockingProduct?.name || ''}`}
            >
                <form onSubmit={handleRestock}>
                    <div className="form-group">
                        <label className="form-label">Current Stock</label>
                        <input type="text" className="form-control" value={restockingProduct?.quantity || 0} disabled />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Quantity to Add</label>
                        <input 
                            type="number" 
                            required 
                            min="1" 
                            className="form-control" 
                            value={restockData.quantity} 
                            onChange={e => setRestockData({ ...restockData, quantity: e.target.value })} 
                            placeholder="Enter quantity to add"
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">New Total Stock</label>
                        <input 
                            type="text" 
                            className="form-control" 
                            value={restockingProduct && restockData.quantity ? 
                                parseInt(restockingProduct.quantity) + parseInt(restockData.quantity) : 
                                restockingProduct?.quantity || 0} 
                            disabled 
                        />
                    </div>
                    <div className="modal-actions">
                        <button type="button" className="btn" onClick={() => setIsRestockModalOpen(false)}>Cancel</button>
                        <button type="submit" className="btn btn-success">Restock</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default ProductManagement;
