import React, { useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from 'recharts';

const ProfitAnalytics = () => {
    const { sales, products } = useInventory();

    // Calculate profit analytics
    const analyticsData = useMemo(() => {
        // Monthly comparison data with profit calculations
        const monthlyData = {};
        sales.forEach(sale => {
            const date = new Date(sale.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { 
                    month: monthKey, 
                    revenue: 0, 
                    profit: 0,
                    monthName: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                };
            }
            monthlyData[monthKey].revenue += sale.total || 0;
            
            // Calculate actual profit based on product cost
            const product = products.find(p => p._id === sale.productId || p.id === sale.productId);
            if (product && product.costPrice) {
                const profitPerUnit = product.price - product.costPrice;
                monthlyData[monthKey].profit += profitPerUnit * sale.quantity;
            } else {
                // Fallback to 30% estimate if no cost data available
                monthlyData[monthKey].profit += (sale.total || 0) * 0.3;
            }
        });
        
        const monthlyComparison = Object.values(monthlyData)
            .sort((a, b) => a.month.localeCompare(b.month))
            .slice(-12); // Last 12 months

        // Calculate total revenue and profit
        const totalRevenue = sales.reduce((sum, sale) => sum + (sale.total || 0), 0);
        const totalProfit = sales.reduce((sum, sale) => {
            const product = products.find(p => p._id === sale.productId || p.id === sale.productId);
            if (product && product.costPrice) {
                const profitPerUnit = product.price - product.costPrice;
                return sum + (profitPerUnit * sale.quantity);
            } else {
                return sum + ((sale.total || 0) * 0.3);
            }
        }, 0);

        const profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

        // Calculate monthly growth
        let monthlyGrowth = 0;
        if (monthlyComparison.length >= 2) {
            const currentMonth = monthlyComparison[monthlyComparison.length - 1];
            const previousMonth = monthlyComparison[monthlyComparison.length - 2];
            if (previousMonth.profit > 0) {
                monthlyGrowth = ((currentMonth.profit - previousMonth.profit) / previousMonth.profit) * 100;
            }
        }

        // Calculate profit by category
        const categoryProfitData = {};
        sales.forEach(sale => {
            const product = products.find(p => p._id === sale.productId || p.id === sale.productId);
            const category = product?.category || 'Unknown Category';
            
            if (!categoryProfitData[category]) {
                categoryProfitData[category] = 0;
            }
            
            // Calculate profit for this sale
            if (product && product.costPrice) {
                const profitPerUnit = product.price - product.costPrice;
                categoryProfitData[category] += profitPerUnit * sale.quantity;
            } else {
                categoryProfitData[category] += (sale.total || 0) * 0.3;
            }
        });

        const categoryProfitArray = Object.entries(categoryProfitData)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 6); // Top 6 categories

        // Calculate top profitable products
        const productProfitData = {};
        sales.forEach(sale => {
            const product = products.find(p => p._id === sale.productId || p.id === sale.productId);
            const productName = product?.name || sale.productName || 'Unknown Product';
            
            if (!productProfitData[productName]) {
                productProfitData[productName] = 0;
            }
            
            // Calculate profit for this sale
            if (product && product.costPrice) {
                const profitPerUnit = product.price - product.costPrice;
                productProfitData[productName] += profitPerUnit * sale.quantity;
            } else {
                productProfitData[productName] += (sale.total || 0) * 0.3;
            }
        });

        const topProfitProducts = Object.entries(productProfitData)
            .map(([name, value]) => ({ name, profit: value }))
            .sort((a, b) => b.profit - a.profit)
            .slice(0, 5); // Top 5 products

        const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

        return {
            monthlyComparison,
            totalRevenue,
            totalProfit,
            profitMargin,
            monthlyGrowth,
            categoryProfitArray,
            topProfitProducts,
            COLORS
        };
    }, [sales, products]);

    return (
        <div className="profit-analytics-page">
            <style>{`
                .profit-analytics-page {
                    padding: 1rem;
                    max-width: 100%;
                    overflow-x: hidden;
                }
                
                @media (max-width: 768px) {
                    .profit-analytics-page {
                        padding: 0.5rem;
                    }
                    
                    .grid-3 {
                        grid-template-columns: 1fr !important;
                        gap: 1rem !important;
                    }
                    
                    .grid-2 {
                        grid-template-columns: 1fr !important;
                        gap: 1rem !important;
                    }
                    
                    .card {
                        margin-bottom: 1rem;
                    }
                }
                
                @media (max-width: 480px) {
                    h1 {
                        font-size: 1.5rem;
                    }
                    
                    h2 {
                        font-size: 1.25rem;
                    }
                }
            `}</style>

            {/* Header */}
            <div className="mb-8" style={{ marginTop: '2rem' }}>
                <h1 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Profit Analytics</h1>
                <p className="mb-4 text-secondary">Comprehensive profit and revenue insights</p>
            </div>

            {/* Summary Cards */}
            <div className="grid-3 mb-10" style={{ 
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                gap: '1rem',
                display: 'grid'
            }}>
                <div className="card text-center" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ color: '#0088FE', margin: '0 0 1rem 0', fontSize: '1.8rem' }}>
                        ₹{analyticsData.totalRevenue.toFixed(2)}
                    </h3>
                    <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>Total Revenue</p>
                </div>
                
                <div className="card text-center" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ color: '#00C49F', margin: '0 0 1rem 0', fontSize: '1.8rem' }}>
                        ₹{analyticsData.totalProfit.toFixed(2)}
                    </h3>
                    <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>Total Profit</p>
                </div>
                
                <div className="card text-center" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ 
                        color: analyticsData.profitMargin >= 20 ? '#00C49F' : '#FF8042', 
                        margin: '0 0 1rem 0', 
                        fontSize: '1.8rem'
                    }}>
                        {analyticsData.profitMargin.toFixed(1)}%
                    </h3>
                    <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>Profit Margin</p>
                </div>
                
                <div className="card text-center" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <h3 style={{ 
                        color: analyticsData.monthlyGrowth >= 0 ? '#00C49F' : '#FF8042', 
                        margin: '0 0 1rem 0', 
                        fontSize: '1.8rem'
                    }}>
                        {analyticsData.monthlyComparison.length < 2 ? 
                            'N/A' : 
                            `${analyticsData.monthlyGrowth >= 0 ? '+' : ''}${analyticsData.monthlyGrowth.toFixed(1)}%`
                        }
                    </h3>
                    <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>Monthly Growth</p>
                </div>
            </div>

            {/* Charts Section */}
            <div className="mb-10" style={{ marginTop: '2rem' }}>
                <h2 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>📊 Revenue vs Profit Trends</h2>
                
                <div className="grid-3 mb-10" style={{ 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
                    gap: '1.5rem',
                    display: 'grid'
                }}>
                    {/* Revenue vs Profit Line Chart */}
                    <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.2rem', color: '#333', fontWeight: '600', marginBottom: '1rem' }}>
                            Monthly Revenue vs Profit
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={analyticsData.monthlyComparison}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="monthName" tick={{ fontSize: '12px' }} />
                                <YAxis tick={{ fontSize: '12px' }} />
                                <Tooltip formatter={(value, name) => [
                                    `₹${value.toFixed(2)}`, 
                                    name === 'revenue' ? 'Revenue' : 'Profit'
                                ]} />
                                <Legend />
                                <Line 
                                    type="monotone" 
                                    dataKey="revenue" 
                                    stroke="#0088FE" 
                                    strokeWidth={2} 
                                    name="Revenue" 
                                    dot={{ fill: '#0088FE', r: 4 }} 
                                />
                                <Line 
                                    type="monotone" 
                                    dataKey="profit" 
                                    stroke="#00C49F" 
                                    strokeWidth={2} 
                                    name="Profit" 
                                    dot={{ fill: '#00C49F', r: 4 }} 
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Profit by Category Pie Chart */}
                    <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.2rem', color: '#333', fontWeight: '600', marginBottom: '1rem' }}>
                            Profit by Category
                        </h3>
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={analyticsData.categoryProfitArray}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                    outerRadius={90}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {analyticsData.categoryProfitArray.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={analyticsData.COLORS[index % analyticsData.COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Top Profitable Products */}
            <div className="mb-8">
                <h2 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
                    🏆 Top Profitable Products
                </h2>
                <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={analyticsData.topProfitProducts} layout="horizontal">
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis type="number" tick={{ fontSize: '12px' }} />
                            <YAxis dataKey="name" type="category" tick={{ fontSize: '12px' }} width={120} />
                            <Tooltip formatter={(value) => [`₹${value.toFixed(2)}`, 'Profit']} />
                            <Bar dataKey="profit" fill="#00C49F" name="Profit" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default ProfitAnalytics;
