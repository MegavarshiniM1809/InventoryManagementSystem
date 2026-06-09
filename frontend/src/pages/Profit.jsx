import React, { useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Profit = () => {
    const { sales, products } = useInventory();

    // Calculate profit analytics
    const calculateProfitAnalytics = (monthlyData) => {
        if (monthlyData.length === 0) {
            return {
                currentMonthProfit: 0,
                previousMonthProfit: 0,
                profitGrowthRate: 0,
                currentMonthName: 'No Data',
                previousMonthName: 'No Data'
            };
        }

        // Get current and previous month
        const currentMonth = monthlyData[monthlyData.length - 1];
        let previousMonth = null;
        let previousMonthName = 'No Data';
        
        if (monthlyData.length >= 2) {
            previousMonth = monthlyData[monthlyData.length - 2];
            previousMonthName = previousMonth.monthName;
        }

        let currentMonthProfit = currentMonth ? currentMonth.profit : 0;
        let previousMonthProfit = previousMonth ? previousMonth.profit : 0;
        
        // Month-over-month growth
        let monthOverMonthGrowth = 0;
        if (previousMonth && previousMonth.profit > 0) {
            monthOverMonthGrowth = ((currentMonth.profit - previousMonth.profit) / previousMonth.profit) * 100;
        }

        return {
            currentMonthProfit,
            previousMonthProfit,
            profitGrowthRate: monthOverMonthGrowth,
            currentMonthName: currentMonth ? currentMonth.monthName : 'No Data',
            previousMonthName
        };
    };

    // Analytics data calculations
    const analyticsData = useMemo(() => {
        // Monthly comparison with profit calculations
        const monthlyData = {};
        sales.forEach(sale => {
            const date = new Date(sale.date);
            const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { 
                    month: monthKey, 
                    revenue: 0, 
                    sales: 0,
                    profit: 0,
                    monthName: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
                };
            }
            monthlyData[monthKey].revenue += sale.total || 0;
            monthlyData[monthKey].sales += 1;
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
            .slice(-12); // Last 12 months for better comparison

        // Calculate profit rates and growth
        const profitAnalytics = calculateProfitAnalytics(monthlyComparison);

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

        return {
            monthlyComparison,
            profitAnalytics,
            totalRevenue,
            totalProfit,
            profitMargin,
            COLORS: ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8']
        };
    }, [sales, products]);

    return (
        <div className="profit-page">
            <style>{`
                .profit-page {
                    padding: 1rem;
                    max-width: 100%;
                    overflow-x: hidden;
                }
                
                @media (max-width: 768px) {
                    .profit-page {
                        padding: 0.5rem;
                    }
                    
                    .grid-3 {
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


            {/* Comprehensive Profit Analytics Section */}
            <div className="mb-8">
                <h2 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>📈 Profit Analytics</h2>
                <p className="mb-4 text-secondary">Track your business profitability and growth trends</p>
                <div className="card" style={{ padding: '2rem', marginBottom: '1.5rem' }}>
                    <div className="grid-3" style={{ 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
                        gap: '1rem',
                        display: 'grid'
                    }}>
                        {/* Total Revenue */}
                        <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f8f9fa', borderRadius: '12px', border: '1px solid #e9ecef' }}>
                            <h4 style={{ color: '#666', margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: '500' }}>Total Revenue</h4>
                            <p style={{ margin: '0', fontSize: '1.8rem', fontWeight: 'bold', color: '#0088FE' }}>
                                ₹{analyticsData.totalRevenue.toFixed(2)}
                            </p>
                        </div>
                        
                        {/* Total Profit */}
                        <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f8f9fa', borderRadius: '12px', border: '1px solid #e9ecef' }}>
                            <h4 style={{ color: '#666', margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: '500' }}>Total Profit</h4>
                            <p style={{ margin: '0', fontSize: '1.8rem', fontWeight: 'bold', color: '#00C49F' }}>
                                ₹{analyticsData.totalProfit.toFixed(2)}
                            </p>
                        </div>
                        
                        {/* Profit Margin */}
                        <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f8f9fa', borderRadius: '12px', border: '1px solid #e9ecef' }}>
                            <h4 style={{ color: '#666', margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: '500' }}>Profit Margin</h4>
                            <p style={{ margin: '0', fontSize: '1.8rem', fontWeight: 'bold', color: analyticsData.profitMargin >= 20 ? '#00C49F' : '#FF8042' }}>
                                {analyticsData.profitMargin.toFixed(1)}%
                            </p>
                        </div>
                        
                        {/* Current Month Profit */}
                        <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f8f9fa', borderRadius: '12px', border: '1px solid #e9ecef' }}>
                            <h4 style={{ color: '#666', margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: '500' }}>Current Month Profit</h4>
                            <p style={{ margin: '0', fontSize: '1.8rem', fontWeight: 'bold', color: '#00C49F' }}>
                                ₹{analyticsData.profitAnalytics.currentMonthProfit.toFixed(2)}
                            </p>
                            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.9rem', color: '#666' }}>
                                {analyticsData.profitAnalytics.currentMonthName}
                            </p>
                        </div>
                        
                        {/* Previous Month Profit */}
                        <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f8f9fa', borderRadius: '12px', border: '1px solid #e9ecef' }}>
                            <h4 style={{ color: '#666', margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: '500' }}>Previous Month Profit</h4>
                            <p style={{ 
                                margin: '0', 
                                fontSize: '1.8rem', 
                                fontWeight: 'bold', 
                                color: analyticsData.profitAnalytics.previousMonthName === 'No Data' ? '#FF8042' : '#FF8042'
                            }}>
                                {analyticsData.profitAnalytics.previousMonthName === 'No Data' ? 
                                    'Insufficient Data' : 
                                    `₹${analyticsData.profitAnalytics.previousMonthProfit.toFixed(2)}`
                                }
                            </p>
                            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', color: '#666' }}>
                                {analyticsData.profitAnalytics.previousMonthName === 'No Data' ? 
                                    'Need previous month sales data' : 
                                    analyticsData.profitAnalytics.previousMonthName
                                }
                            </p>
                        </div>
                        
                        {/* Monthly Growth */}
                        <div style={{ textAlign: 'center', padding: '1.5rem', background: '#f8f9fa', borderRadius: '12px', border: '1px solid #e9ecef' }}>
                            <h4 style={{ color: '#666', margin: '0 0 1rem 0', fontSize: '1rem', fontWeight: '500' }}>Monthly Growth</h4>
                            <p style={{ 
                                margin: '0', 
                                fontSize: '1.8rem', 
                                fontWeight: 'bold', 
                                color: analyticsData.profitAnalytics.previousMonthName === 'No Data' ? '#FF8042' : 
                                       analyticsData.profitAnalytics.profitGrowthRate >= 0 ? '#00C49F' : '#FF8042'
                            }}>
                                {analyticsData.profitAnalytics.previousMonthName === 'No Data' ? 
                                    'Insufficient Data' : 
                                    `${analyticsData.profitAnalytics.profitGrowthRate >= 0 ? '+' : ''}${analyticsData.profitAnalytics.profitGrowthRate.toFixed(1)}%`
                                }
                            </p>
                            <p style={{ margin: '0.5rem 0 0 0', fontSize: '0.8rem', color: '#666' }}>
                                {analyticsData.profitAnalytics.previousMonthName === 'No Data' ? 
                                    'Need at least 2 months of data' : 
                                    `vs ${analyticsData.profitAnalytics.previousMonthName}`
                                }
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Revenue vs Profit Chart Section */}
            <div className="mb-10" style={{ marginTop: '2rem' }}>
                <h2 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>📊 Revenue vs Profit Trends</h2>
                
                <div className="grid-3 mb-10" style={{ 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', 
                    gap: '1.5rem',
                    display: 'grid'
                }}>
                    {/* Revenue vs Profit Line Chart */}
                    <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.2rem', color: '#333', fontWeight: '600', marginBottom: '1rem' }}>Monthly Revenue vs Profit</h3>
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
                                <Line type="monotone" dataKey="revenue" stroke="#0088FE" strokeWidth={2} name="Revenue" dot={{ fill: '#0088FE', r: 4 }} />
                                <Line type="monotone" dataKey="profit" stroke="#00C49F" strokeWidth={2} name="Profit" dot={{ fill: '#00C49F', r: 4 }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    
                </div>
            </div>

            {/* Category Profit Breakdown */}
            <div className="mb-8">
                <h2 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>📂 Profit by Category</h2>
                <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
                    <div className="table-container" style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.95rem' }}>
                            <thead>
                                <tr style={{ background: '#f8f9fa', borderBottom: '2px solid #dee2e6' }}>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#495057' }}>Rank</th>
                                    <th style={{ padding: '1rem', textAlign: 'left', fontWeight: '600', color: '#495057' }}>Category</th>
                                    <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#495057' }}>Profit</th>
                                    <th style={{ padding: '1rem', textAlign: 'right', fontWeight: '600', color: '#495057' }}>% of Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {(() => {
                                    // Calculate profit by category with improved product lookup
                                    const categoryProfitData = {};
                                    sales.forEach(sale => {
                                        let product = null;
                                        
                                        // Method 1: Try productId directly
                                        if (sale.productId) {
                                            product = products.find(p => p._id === sale.productId || p.id === sale.productId);
                                        }
                                        
                                        // Method 2: Try product object if available
                                        if (!product && sale.product && sale.product._id) {
                                            product = products.find(p => p._id === sale.product._id || p.id === sale.product._id);
                                        }
                                        
                                        // Method 3: Try by product name
                                        if (!product && sale.productName) {
                                            product = products.find(p => 
                                                p.name === sale.productName || 
                                                sale.productName.includes(p.name) || 
                                                p.name.includes(sale.productName)
                                            );
                                        }
                                        
                                        // Method 4: Try by matching partial names
                                        if (!product && sale.productName) {
                                            const saleNameLower = sale.productName.toLowerCase();
                                            product = products.find(p => 
                                                p.name.toLowerCase().includes(saleNameLower) ||
                                                saleNameLower.includes(p.name.toLowerCase())
                                            );
                                        }
                                        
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

                                    // Sort categories by profit (high to low) and convert to array
                                    const sortedCategories = Object.entries(categoryProfitData)
                                        .map(([name, profit]) => ({ name, profit }))
                                        .sort((a, b) => b.profit - a.profit);

                                    return sortedCategories.map((category, index) => (
                                        <tr key={category.name} style={{ 
                                            borderBottom: '1px solid #dee2e6',
                                            background: index === 0 ? '#d4edda' : index === 1 ? '#e7f3ff' : index === 2 ? '#fff3cd' : 'transparent'
                                        }}>
                                            <td style={{ padding: '1rem', fontWeight: '600', color: index === 0 ? '#155724' : index === 1 ? '#0056b3' : index === 2 ? '#856404' : '#495057' }}>
                                                #{index + 1}
                                            </td>
                                            <td style={{ padding: '1rem', fontWeight: '500', color: '#495057' }}>
                                                <span style={{ marginRight: '0.5rem' }}>
                                                    {index === 0 ? '🏆' : index === 1 ? '🥈' : index === 2 ? '🥉' : ''}
                                                </span>
                                                {category.name}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', color: index === 0 ? '#155724' : index === 1 ? '#0056b3' : index === 2 ? '#856404' : '#212529' }}>
                                                ₹{category.profit.toFixed(2)}
                                            </td>
                                            <td style={{ padding: '1rem', textAlign: 'right', color: '#495057' }}>
                                                {((category.profit / analyticsData.totalProfit) * 100).toFixed(1)}%
                                            </td>
                                        </tr>
                                    ));
                                })()}
                            </tbody>
                            <tfoot>
                                <tr style={{ background: '#f8f9fa', borderTop: '2px solid #dee2e6', fontWeight: 'bold' }}>
                                    <td colSpan="2" style={{ padding: '1rem', textAlign: 'left', color: '#495057' }}>Total</td>
                                    <td style={{ padding: '1rem', textAlign: 'right', color: '#212529' }}>
                                        ₹{analyticsData.totalProfit.toFixed(2)}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right', color: '#495057' }}>100.0%</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profit;
