import React, { useMemo, useState, useEffect } from 'react';
import { FaBox, FaShoppingCart, FaChartLine, FaExclamationTriangle, FaTimes, FaArrowUp, FaArrowDown } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useInventory } from '../context/InventoryContext';

const Dashboard = () => {
    const { products, sales } = useInventory();
    const navigate = useNavigate();
    const [showBanner, setShowBanner] = useState(false);

    const stats = useMemo(() => {
        const totalProducts = products.length;
        const totalStock = products.reduce((sum, p) => sum + parseInt(p.quantity || 0), 0);
        const stockValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);

        // Low Stock Items (using product-specific minStock)
        const lowStockCount = products.filter(p => (p.quantity || 0) <= (p.minStock || 0)).length;
        
        // Out of Stock Items
        const outOfStockCount = products.filter(p => (p.quantity || 0) === 0).length;

        // Today's Sales
        const today = new Date().toISOString().split('T')[0];
        const todaySales = sales.filter(s => s.date.split('T')[0] === today);
        const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0);

        // Yesterday's Sales for comparison
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        const yesterdaySales = sales.filter(s => s.date.split('T')[0] === yesterdayStr);
        const yesterdayRevenue = yesterdaySales.reduce((sum, s) => sum + s.total, 0);

        // Calculate today's profit (using actual cost if available, otherwise 30% estimate)
        const todayProfit = todaySales.reduce((sum, sale) => {
            const product = products.find(p => p._id === sale.productId || p.id === sale.productId);
            if (product && product.costPrice) {
                const profitPerUnit = product.price - product.costPrice;
                return sum + (profitPerUnit * sale.quantity);
            } else {
                return sum + ((sale.total || 0) * 0.3); // Fallback to 30% estimate
            }
        }, 0);

        // Calculate yesterday's profit
        const yesterdayProfit = yesterdaySales.reduce((sum, sale) => {
            const product = products.find(p => p._id === sale.productId || p.id === sale.productId);
            if (product && product.costPrice) {
                const profitPerUnit = product.price - product.costPrice;
                return sum + (profitPerUnit * sale.quantity);
            } else {
                return sum + ((sale.total || 0) * 0.3); // Fallback to 30% estimate
            }
        }, 0);

        // Calculate profit change
        const profitChange = todayProfit - yesterdayProfit;
        const profitChangePercent = yesterdayProfit > 0 ? (profitChange / yesterdayProfit * 100) : 0;

        // Top Selling Products (from all sales)
        const productSales = {};
        sales.forEach(sale => {
            const productName = sale.product?.name || sale.productName || 'Unknown Product';
            if (!productSales[productName]) {
                productSales[productName] = { 
                    name: productName, 
                    quantity: 0, 
                    revenue: 0,
                    avgPrice: 0,
                    salesCount: 0
                };
            }
            productSales[productName].quantity += sale.quantity;
            productSales[productName].revenue += sale.total || 0;
            productSales[productName].salesCount += 1;
        });
        
        Object.keys(productSales).forEach(productName => {
            const product = productSales[productName];
            product.avgPrice = product.revenue / product.quantity;
        });

        const topProducts = Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        return { 
            totalProducts, 
            totalStock, 
            stockValue, 
            lowStockCount,
            outOfStockCount,
            todayRevenue, 
            yesterdayRevenue,
            todayProfit,
            yesterdayProfit,
            profitChange,
            profitChangePercent,
            topProducts
        };
    }, [products, sales]);

    // Show banner whenever there are stock issues
    useEffect(() => {
        if (stats.lowStockCount > 0 || stats.outOfStockCount > 0) {
            setShowBanner(true);
        } else {
            setShowBanner(false);
        }
    }, [stats.lowStockCount, stats.outOfStockCount]);

    return (
        <div className="fade-in">
            {showBanner && (
                <div className="banner-alert">
                    <div className="banner-content">
                        <FaExclamationTriangle size={20} />
                        <div>
                            Warning: <span>{stats.lowStockCount}</span> product{stats.lowStockCount > 1 ? 's are' : ' is'} running low on stock!
                            {stats.outOfStockCount > 0 && (
                                <span style={{ marginLeft: '10px', color: '#dc3545' }}>
                                    and <span>{stats.outOfStockCount}</span> product{stats.outOfStockCount > 1 ? 's are' : ' is'} out of stock!
                                </span>
                            )}
                        </div>
                        <button
                            onClick={() => navigate('/low-stock')}
                            style={{
                                background: 'none',
                                color: '#b45309',
                                textDecoration: 'underline',
                                marginLeft: '10px',
                                fontWeight: '600'
                            }}
                        >
                            View Details
                        </button>
                    </div>
                    <button className="close-btn" onClick={() => setShowBanner(false)}>
                        <FaTimes />
                    </button>
                </div>
            )}

            <h1>Dashboard Analytics</h1>
            <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>Real-time overview of your business.</p>

            <div className="grid-3" style={{ gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
                <div className="card summary-card" style={{ padding: '1rem' }}>
                    <div className="icon-container">
                        <FaBox />
                    </div>
                    <div className="summary-info">
                        <h3>Total Products</h3>
                        <p>{stats.totalProducts}</p>
                    </div>
                </div>

                <div className="card summary-card" style={{ padding: '1rem' }}>
                    <div className="icon-container" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                        <FaShoppingCart />
                    </div>
                    <div className="summary-info">
                        <h3>Stock Value</h3>
                        <p>₹{stats.stockValue.toLocaleString()}</p>
                    </div>
                </div>

                <div className="card summary-card" style={{ padding: '1rem' }}>
                    <div className="icon-container" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                        <FaChartLine />
                    </div>
                    <div className="summary-info">
                        <h3>Today's Revenue</h3>
                        <p>₹{stats.todayRevenue.toLocaleString()}</p>
                    </div>
                </div>

                <div className="card summary-card" style={{ padding: '1rem' }}>
                    <div className="icon-container" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                        <FaBox />
                    </div>
                    <div className="summary-info">
                        <h3>Out of Stock</h3>
                        <p className={stats.outOfStockCount > 0 ? 'text-danger' : ''}>{stats.outOfStockCount}</p>
                    </div>
                </div>

                <div className="card summary-card" style={{ padding: '1rem' }}>
                    <div className="icon-container" style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#f59e0b' }}>
                        <FaChartLine />
                    </div>
                    <div className="summary-info">
                        <h3>Today's Profit</h3>
                        <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                            ₹{stats.todayProfit.toLocaleString()}
                            {stats.profitChange !== 0 && (
                                <span style={{ 
                                    fontSize: '0.8rem',
                                    fontWeight: 'normal',
                                    marginLeft: '0.5rem',
                                    color: stats.profitChange > 0 ? '#10b981' : '#ef4444'
                                }}>
                                    {stats.profitChange > 0 ? <FaArrowUp /> : <FaArrowDown />}
                                    {stats.profitChangePercent > 0 ? '+' : ''}{stats.profitChangePercent.toFixed(1)}%
                                </span>
                            )}
                        </p>
                        <p style={{ fontSize: '0.75rem', color: '#666', marginTop: '0.25rem' }}>
                            vs Yesterday {stats.yesterdayProfit > 0 ? `(₹${stats.yesterdayProfit.toLocaleString()})` : '(No sales)'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Top Products Section */}
            <div style={{ marginTop: '2rem' }}>
                <div className="card">
                    <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem', color: '#333' }}>📊 Top Selling Products</h3>
                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                        {stats.topProducts.length > 0 ? (
                            stats.topProducts.map((product, index) => {
                                const rankColors = ['#FFD700', '#C0C0C0', '#CD7F32', '#808080', '#A9A9A9'];
                                const rankIcons = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
                                
                                return (
                                    <div key={index} style={{ 
                                        display: 'flex', 
                                        justifyContent: 'space-between', 
                                        alignItems: 'center', 
                                        padding: '0.75rem 0', 
                                        borderBottom: index < stats.topProducts.length - 1 ? '1px solid #e9ecef' : 'none',
                                        background: index === 0 ? 'rgba(255, 215, 0, 0.1)' : 'transparent'
                                    }}>
                                        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span style={{ 
                                                fontSize: '1.2rem',
                                                marginRight: '0.5rem'
                                            }}>
                                                {rankIcons[index]}
                                            </span>
                                            <div>
                                                <div style={{ fontWeight: '600', color: '#333', fontSize: '1rem' }}>{product.name}</div>
                                                <div style={{ fontSize: '0.8rem', color: '#666', marginTop: '0.25rem' }}>
                                                    {product.quantity} units • ₹{product.revenue.toFixed(2)} revenue
                                                </div>
                                            </div>
                                        </div>
                                        <div style={{ 
                                            fontWeight: 'bold', 
                                            fontSize: '1.1rem',
                                            color: rankColors[index],
                                            minWidth: '80px',
                                            textAlign: 'right'
                                        }}>
                                            ₹{product.revenue.toFixed(2)}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <p style={{ textAlign: 'center', color: '#666', padding: '2rem' }}>
                                No sales data available
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
