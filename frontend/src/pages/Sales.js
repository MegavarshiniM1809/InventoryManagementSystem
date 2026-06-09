import React, { useState, useMemo } from 'react';
import { useInventory } from '../context/InventoryContext';
import { getMonthlySales } from '../services/api';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Sales = () => {
    const { products, addSale, sales, deleteSale } = useInventory();
    const [saleData, setSaleData] = useState({ productId: '', quantity: '', customerName: '' });
    const [selectedMonth, setSelectedMonth] = useState('');
    const [filteredSales, setFilteredSales] = useState([]);
    const [isFiltered, setIsFiltered] = useState(false);

    const selectedProduct = products.find(p => p._id === saleData.productId || p.id === saleData.productId);

    // Helper function to calculate profit analytics
    const calculateProfitAnalytics = (monthlyData) => {
        if (monthlyData.length === 0) {
            return {
                currentMonthProfit: 0,
                previousMonthProfit: 0,
                profitGrowthRate: 0,
                yearOverYearGrowth: 0,
                averageMonthlyProfit: 0,
                profitTrend: 'stable',
                currentMonthName: 'No Data',
                previousMonthName: 'No Data'
            };
        }

        const currentMonth = monthlyData[monthlyData.length - 1];
        let previousMonth = null;
        let monthOverMonthGrowth = 0;
        let previousMonthName = 'No Data';
        let previousMonthProfit = 0;

        // Handle previous month data
        if (monthlyData.length >= 2) {
            previousMonth = monthlyData[monthlyData.length - 2];
            previousMonthName = previousMonth.monthName;
            previousMonthProfit = previousMonth.profit;
            
            // Month-over-month growth
            monthOverMonthGrowth = previousMonth.profit > 0 
                ? ((currentMonth.profit - previousMonth.profit) / previousMonth.profit) * 100 
                : 0;
        }

        // Year-over-year growth (if we have enough data)
        let yearOverYearGrowth = 0;
        if (monthlyData.length >= 12) {
            const currentYearMonth = monthlyData[monthlyData.length - 1];
            const previousYearMonth = monthlyData[monthlyData.length - 12];
            yearOverYearGrowth = previousYearMonth.profit > 0 
                ? ((currentYearMonth.profit - previousYearMonth.profit) / previousYearMonth.profit) * 100 
                : 0;
        }

        // Average monthly profit (always calculate if we have data)
        const averageMonthlyProfit = monthlyData.reduce((sum, month) => sum + month.profit, 0) / monthlyData.length;

        // Determine profit trend
        let profitTrend = 'stable';
        if (monthOverMonthGrowth > 5) profitTrend = 'increasing';
        else if (monthOverMonthGrowth < -5) profitTrend = 'decreasing';

        return {
            currentMonthProfit: currentMonth.profit,
            previousMonthProfit: previousMonthProfit,
            profitGrowthRate: monthOverMonthGrowth,
            yearOverYearGrowth,
            averageMonthlyProfit,
            profitTrend,
            currentMonthName: currentMonth.monthName,
            previousMonthName: previousMonthName
        };
    };

    // Analytics data calculations
    const analyticsData = useMemo(() => {
        const displaySales = isFiltered ? filteredSales : sales;
        
        // Daily revenue for the last 7 days
        const last7Days = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateStr = date.toLocaleDateString();
            const daySales = displaySales.filter(sale => 
                new Date(sale.date).toLocaleDateString() === dateStr
            );
            last7Days.push({
                date: date.toLocaleDateString('en-US', { weekday: 'short' }),
                revenue: daySales.reduce((sum, sale) => sum + (sale.total || 0), 0),
                sales: daySales.length
            });
        }

        // Top products by sales (Best Selling Products)
        const productSales = {};
        displaySales.forEach(sale => {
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
        
        // Calculate average price for each product
        Object.keys(productSales).forEach(productName => {
            const product = productSales[productName];
            product.avgPrice = product.revenue / product.quantity;
        });
        
        const topProducts = Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        // Monthly comparison with profit calculations
        const monthlyData = {};
        displaySales.forEach(sale => {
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

        // Sales by category (pie chart) - using actual product categories
        const categorySales = {};
        displaySales.forEach(sale => {
            // Try multiple ways to find the product
            let product = null;
            
            // Method 1: Try productId
            if (sale.productId) {
                product = products.find(p => p._id === sale.productId || p.id === sale.productId);
            }
            
            // Method 2: Try product object directly
            if (!product && sale.product && sale.product._id) {
                product = products.find(p => p._id === sale.product._id || p.id === sale.product._id);
            }
            
            // Method 3: Try by product name
            if (!product && sale.productName) {
                product = products.find(p => p.name === sale.productName || sale.productName.includes(p.name) || p.name.includes(sale.productName));
            }
            
            // Debug logging
            if (!product) {
                console.log('Product not found for sale:', {
                    saleId: sale._id,
                    productId: sale.productId,
                    productName: sale.productName,
                    product: sale.product,
                    availableProducts: products.map(p => ({ id: p._id, name: p.name, category: p.category }))
                });
            }
            
            const category = product?.category || 'Unknown Category';
            if (!categorySales[category]) {
                categorySales[category] = 0;
            }
            categorySales[category] += sale.total || 0;
        });

        const categoryData = Object.entries(categorySales)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);

        const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

        return {
            last7Days,
            topProducts,
            monthlyComparison,
            categoryData,
            COLORS,
            profitAnalytics,
            totalRevenue: displaySales.reduce((sum, sale) => sum + (sale.total || 0), 0),
            totalSales: displaySales.length,
            totalProfit: displaySales.reduce((sum, sale) => {
                const product = products.find(p => p._id === sale.productId || p.id === sale.productId);
                if (product && product.costPrice) {
                    const profitPerUnit = product.price - product.costPrice;
                    return sum + (profitPerUnit * sale.quantity);
                } else {
                    return sum + ((sale.total || 0) * 0.3);
                }
            }, 0)
        };
    }, [sales, filteredSales, isFiltered]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        await addSale(saleData);
        setSaleData({ productId: '', quantity: '', customerName: '' });
    };

    const handleMonthChange = async (e) => {
        const monthYear = e.target.value;
        setSelectedMonth(monthYear);

        if (monthYear) {
            const [year, month] = monthYear.split('-');
            try {
                const response = await getMonthlySales(month, year);
                setFilteredSales(response.data);
                setIsFiltered(true);
            } catch (error) {
                console.error('Error fetching monthly sales:', error);
                setFilteredSales([]);
                setIsFiltered(false);
            }
        } else {
            setFilteredSales([]);
            setIsFiltered(false);
        }
    };

    const exportToPDF = (salesData) => {
        const printWindow = window.open('', '_blank');
        const currentDate = new Date().toLocaleDateString();
        const monthYear = selectedMonth ? new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'All Time';
        
        let html = `
            <html>
                <head>
                    <title>Sales Report - ${monthYear}</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        h1 { color: #333; text-align: center; }
                        h2 { color: #666; margin-top: 30px; }
                        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                        th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        th { background-color: #f2f2f2; font-weight: bold; }
                        .total { font-weight: bold; text-align: right; margin-top: 20px; }
                        .header { text-align: center; margin-bottom: 30px; }
                        @media print { body { margin: 10px; } }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>Electrical Shop Sales Report</h1>
                        <p><strong>Period:</strong> ${monthYear}</p>
                        <p><strong>Generated on:</strong> ${currentDate}</p>
                    </div>
                    
                    <h2>Sales Details</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Product</th>
                                <th>Quantity</th>
                                <th>Total</th>
                                <th>Customer</th>
                            </tr>
                        </thead>
                        <tbody>
        `;
        
        salesData.forEach(sale => {
            html += `
                <tr>
                    <td>${new Date(sale.date).toLocaleDateString()}</td>
                    <td>${sale.product?.name || sale.productName || 'Unknown Product'}</td>
                    <td>${sale.quantity}</td>
                    <td>₹${(sale.total || 0).toFixed(2)}</td>
                    <td>${sale.customerName || '-'}</td>
                </tr>
            `;
        });
        
        const totalSales = salesData.reduce((sum, sale) => sum + (sale.total || 0), 0);
        
        html += `
                        </tbody>
                    </table>
                    <div class="total">
                        <p><strong>Total Sales: ₹${totalSales.toFixed(2)}</strong></p>
                        <p><strong>Total Transactions: ${salesData.length}</strong></p>
                    </div>
                </body>
            </html>
        `;
        
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.print();
    };

    const exportToCSV = (data) => {
        const csvHeaders = ['Date', 'Product Name', 'Quantity', 'Price', 'Total', 'Customer'];
        const csvContent = [
            csvHeaders.join(','),
            ...data.map(sale => [
                new Date(sale.date).toLocaleDateString(),
                sale.product?.name || sale.productName || 'Unknown Product',
                sale.quantity,
                sale.price || 0,
                sale.total || 0,
                sale.customerName || '-'
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `sales_${selectedMonth || 'all'}.csv`);
        link.style.visibility = 'hidden';
        link.click();
    };

    const displaySales = isFiltered ? filteredSales : sales;

    return (
        <div className="sales-page">
            <style>{`
                .sales-page {
                    padding: 1rem;
                    max-width: 100%;
                    overflow-x: hidden;
                }
                
                @media (max-width: 768px) {
                    .sales-page {
                        padding: 0.5rem;
                    }
                    
                    .grid-3 {
                        grid-template-columns: 1fr !important;
                        gap: 1rem !important;
                    }
                    
                    .table-container {
                        overflow-x: auto;
                        -webkit-overflow-scrolling: touch;
                    }
                    
                    table {
                        min-width: 600px;
                        font-size: 0.9rem;
                    }
                    
                    th, td {
                        padding: 0.5rem;
                        white-space: nowrap;
                    }
                    
                    .card {
                        margin-bottom: 1rem;
                    }
                    
                    .btn-group {
                        flex-direction: column;
                        width: 100%;
                    }
                    
                    .form-control {
                        font-size: 16px; /* Prevent zoom on iOS */
                    }
                }
                
                @media (max-width: 480px) {
                    .d-flex {
                        flex-direction: column !important;
                    }
                    
                    .text-end {
                        text-align: left !important;
                    }
                    
                    h1 {
                        font-size: 1.5rem;
                    }
                    
                    h2 {
                        font-size: 1.25rem;
                    }
                }
            `}</style>
            
            {/* Top Section: New Sale Form and Filter/Download Options */}
            <div className="mb-8">
                <div className="grid-3" style={{ 
                    gridTemplateColumns: '1fr 1fr', 
                    gap: '2rem',
                    alignItems: 'start'
                }}>
                    
                    {/* Left: New Sale Form */}
                    <div>
                        <h1 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>New Sale</h1>
                        <p className="mb-4 text-secondary">Record a transaction</p>
                        <div className="card" style={{ marginBottom: '1.5rem' }}>
                            <form onSubmit={handleSubmit}>
                                <div className="form-group">
                                    <label className="form-label">Select Product</label>
                                    <select
                                        className="form-control"
                                        value={saleData.productId}
                                        onChange={e => setSaleData({ ...saleData, productId: e.target.value })}
                                        required
                                    >
                                        <option value="">-- Choose Product --</option>
                                        {products.map(p => (
                                            <option key={p._id || p.id} value={p._id || p.id} disabled={p.quantity === 0}>
                                                {p.name} (Stock: {p.quantity}) - ₹{p.price}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {selectedProduct && (
                                    <div className="mb-4 p-2 bg-slate-50 rounded border">
                                        <p><strong>Price:</strong> ₹{selectedProduct.price}</p>
                                        <p><strong>Available:</strong> {selectedProduct.quantity}</p>
                                        <p><strong>Stock Value:</strong> ₹{(selectedProduct.price * selectedProduct.quantity).toFixed(2)}</p>
                                    </div>
                                )}

                                <div className="form-group">
                                    <label className="form-label">Quantity</label>
                                    <input
                                        type="number"
                                        className="form-control"
                                        min="1"
                                        max={selectedProduct ? selectedProduct.quantity : 100}
                                        value={saleData.quantity}
                                        onChange={e => setSaleData({ ...saleData, quantity: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Customer Name</label>
                                    <input
                                        className="form-control"
                                        value={saleData.customerName}
                                        onChange={e => setSaleData({ ...saleData, customerName: e.target.value })}
                                    />
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={!saleData.productId}>
                                    Complete Sale
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right: Filter and Download Options */}
                    <div>
                        <h2 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Sales Controls</h2>
                        <p className="mb-4 text-secondary">Filter and export your sales data</p>
                        <div className="card" style={{ marginBottom: '1.5rem' }}>
                            <div className="mb-6">
                                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#333' }}>📅 Filter by Month</h3>
                                <div className="mb-2 d-flex gap-2 align-items-center mb-3">
                                    <input
                                        type="month"
                                        className="form-control"
                                        value={selectedMonth}
                                        onChange={handleMonthChange}
                                        style={{ flex: '1' }}
                                        placeholder="Select month to filter"
                                    />
                                    {isFiltered && (
                                        <button 
                                            className="btn btn-sm btn-danger"
                                            onClick={() => {
                                                setSelectedMonth('');
                                                setFilteredSales([]);
                                                setIsFiltered(false);
                                            }}
                                        >
                                            ✕ Clear
                                        </button>
                                    )}
                                </div>
                                {isFiltered && (
                                    <div className="alert alert-info mb-3">
                                        <small>
                                            <strong>Filtered:</strong> Showing sales for {new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                        </small>
                                    </div>
                                )}
                            </div>

                            <div>
                                <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: '#333' }}>📊 Export Options</h3>
                                <p className="text-secondary mb-4" style={{ fontSize: '0.9rem' }}>
                                    Download your sales data in different formats for reporting and analysis.
                                </p>
                                {displaySales.length > 0 && (
                                    <div className="d-grid gap-2">
                                        <button 
                                            className="btn btn-success" 
                                            onClick={() => exportToCSV(displaySales)}
                                            title="Export as CSV"
                                        >
                                            📊 Download as CSV
                                        </button>
                                        <button 
                                            className="btn btn-danger" 
                                            onClick={() => exportToPDF(displaySales)}
                                            title="Export as PDF"
                                        >
                                            📄 Download as PDF
                                        </button>
                                    </div>
                                )}
                                {displaySales.length === 0 && (
                                    <div className="alert alert-warning">
                                        <small>No sales data available to export</small>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Sales Section */}
            <div className="mb-10" style={{ marginTop: '2rem' }}>
                <h2 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Recent Sales</h2>

                {isFiltered && (
                    <div className="alert alert-info mb-3">
                        <strong>Filtered:</strong> Showing sales for {new Date(selectedMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </div>
                )}

                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Product</th>
                                <th>Qty</th>
                                <th>Total</th>
                                <th>Customer</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displaySales.slice().reverse().map(sale => (
                                <tr key={sale._id || sale.id}>
                                    <td>{new Date(sale.date).toLocaleDateString()}</td>
                                    <td>{sale.product?.name || sale.productName || 'Unknown Product'}</td>
                                    <td>{sale.quantity}</td>
                                    <td>₹{(sale.total || 0).toFixed(2)}</td>
                                    <td>{sale.customerName || '-'}</td>
                                    <td>
                                        <button className="btn btn-danger" style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }} onClick={() => deleteSale(sale._id || sale.id)}>Undo</button>
                                    </td>
                                </tr>
                            ))}
                            {displaySales.length === 0 && <tr><td colSpan="6" className="text-center">{isFiltered ? 'No sales found for selected month.' : 'No sales recorded yet.'}</td></tr>}
                        </tbody>
                    </table>
                </div>

                {displaySales.length > 0 && (
                    <div className="mt-3 text-end">
                        <strong>Total Sales:</strong> ₹{displaySales.reduce((sum, sale) => sum + (sale.total || 0), 0).toFixed(2)}
                    </div>
                )}
            </div>

            {/* Analytics Dashboard */}
            <div className="mb-8" style={{ marginTop: '2rem' }}>
                <h1 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem', paddingTop: '1rem' }}>Sales Analytics</h1>
                
                {/* Summary Cards */}
                <div className="grid-3 mb-10" style={{ 
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', 
                    gap: '1rem',
                    display: 'grid'
                }}>
                    <div className="card text-center" style={{ padding: '1.5rem' }}>
                        <h3 style={{ color: '#0088FE', margin: '0 0 1rem 0', fontSize: '1.8rem' }}>₹{analyticsData.totalRevenue.toFixed(2)}</h3>
                        <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>Total Revenue</p>
                    </div>
                    <div className="card text-center" style={{ padding: '1.5rem' }}>
                        <h3 style={{ color: '#00C49F', margin: '0 0 1rem 0', fontSize: '1.8rem' }}>{analyticsData.totalSales}</h3>
                        <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>Total Sales</p>
                    </div>
                    <div className="card text-center" style={{ padding: '1.5rem' }}>
                        <h3 style={{ color: '#FFBB28', margin: '0 0 1rem 0', fontSize: '1.8rem' }}>
                            ₹{analyticsData.totalSales > 0 ? (analyticsData.totalRevenue / analyticsData.totalSales).toFixed(2) : '0.00'}
                        </h3>
                        <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>Average Sale</p>
                    </div>
                    <div className="card text-center" style={{ padding: '1.5rem' }}>
                        <h3 style={{ color: '#FF8042', margin: '0 0 1rem 0', fontSize: '1.8rem' }}>₹{analyticsData.totalProfit.toFixed(2)}</h3>
                        <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>Estimated Profit</p>
                    </div>
                    <div className="card text-center" style={{ padding: '1.5rem' }}>
                        <h3 style={{ 
                            color: analyticsData.profitAnalytics.profitGrowthRate >= 0 ? '#00C49F' : '#FF8042', 
                            margin: '0 0 1rem 0',
                            fontSize: '1.8rem'
                        }}>
                            {analyticsData.profitAnalytics.previousMonthName === 'No Data' ? 
                                'Insufficient data' : 
                                `${analyticsData.profitAnalytics.profitGrowthRate >= 0 ? '+' : ''}${analyticsData.profitAnalytics.profitGrowthRate.toFixed(1)}%`
                            }
                        </h3>
                        <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>vs Last Month</p>
                    </div>
                    <div className="card text-center" style={{ padding: '1.5rem' }}>
                        <h3 style={{ 
                            color: analyticsData.profitAnalytics.yearOverYearGrowth >= 0 ? '#00C49F' : '#FF8042', 
                            margin: '0 0 1rem 0',
                            fontSize: '1.8rem'
                        }}>
                            {analyticsData.monthlyComparison.length < 12 ? 
                                'Insufficient data' : 
                                `${analyticsData.profitAnalytics.yearOverYearGrowth >= 0 ? '+' : ''}${analyticsData.profitAnalytics.yearOverYearGrowth.toFixed(1)}%`
                            }
                        </h3>
                        <p className="text-secondary mb-0" style={{ fontSize: '0.95rem', fontWeight: '500' }}>vs Last Year</p>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="mb-10" style={{ marginTop: '2rem' }}>
                    <h2 style={{ color: '#2c3e50', fontWeight: 'bold', fontSize: '1.5rem', marginBottom: '0.5rem' }}>📊 Performance Trends</h2>
                    
                    {/* Charts Grid */}
                    <div className="grid-3 mb-10" style={{ 
                        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
                        gap: '1.5rem',
                        display: 'grid'
                    }}>
                        {/* Daily Revenue Trend */}
                        <div className="card" style={{ padding: '1.5rem' }}>
                            <h3 className="mb-6" style={{ fontSize: '1.2rem', color: '#333', fontWeight: '600' }}>Daily Revenue (Last 7 Days)</h3>
                            <ResponsiveContainer width="100%" height={280}>
                                <LineChart data={analyticsData.last7Days}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                    <XAxis dataKey="date" tick={{ fontSize: '12px' }} />
                                    <YAxis tick={{ fontSize: '12px' }} />
                                    <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                                    <Legend />
                                    <Line type="monotone" dataKey="revenue" stroke="#0088FE" strokeWidth={3} name="Revenue" dot={{ fill: '#0088FE', r: 4 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Sales by Product Distribution */}
                        <div className="card" style={{ padding: '1.5rem' }}>
                            <h3 className="mb-6" style={{ fontSize: '1.2rem', color: '#333', fontWeight: '600' }}>Sales by Category</h3>
                            <ResponsiveContainer width="100%" height={280}>
                                <PieChart>
                                    <Pie
                                        data={analyticsData.categoryData}
                                        cx="50%"
                                        cy="50%"
                                        labelLine={false}
                                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                        outerRadius={90}
                                        fill="#8884d8"
                                        dataKey="value"
                                    >
                                        {analyticsData.categoryData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={analyticsData.COLORS[index % analyticsData.COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value) => `₹${value.toFixed(2)}`} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Sales;
