const mongoose = require('mongoose');
const Sale = require('./models/Sale');

mongoose.connect('mongodb+srv://jagatheeshwari005:jagatheeshwari005@cluster0.5m1kz.mongodb.net/electrical_shop?retryWrites=true&w=majority')
  .then(async () => {
    console.log('Connected to MongoDB');
    
    // Count total sales
    const totalSales = await Sale.countDocuments();
    console.log('Total sales in database:', totalSales);
    
    if (totalSales === 0) {
      console.log('NO SALES DATA FOUND - This explains why profit analysis shows 0%');
    }
    
    // Get sales with dates
    const sales = await Sale.find().sort({ date: 1 }).limit(10);
    console.log('First 10 sales by date:');
    sales.forEach((sale, index) => {
      console.log(`${index + 1}. Date: ${sale.date}, Total: ${sale.total}`);
    });
    
    // Group sales by month
    const monthlySales = await Sale.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$date' } },
          totalRevenue: { $sum: '$total' },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    console.log('Sales by month:');
    monthlySales.forEach(month => {
      console.log(`Month: ${month._id}, Revenue: ${month.totalRevenue}, Count: ${month.count}`);
    });
    
    // Check for current and previous month data
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
    const previousMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    const previousMonthStr = `${previousMonth.getFullYear()}-${String(previousMonth.getMonth() + 1).padStart(2, '0')}`;
    
    console.log(`Current month: ${currentMonth}`);
    console.log(`Previous month: ${previousMonthStr}`);
    
    const currentMonthSales = monthlySales.find(m => m._id === currentMonth);
    const previousMonthSales = monthlySales.find(m => m._id === previousMonthStr);
    
    console.log(`Current month sales:`, currentMonthSales || 'None');
    console.log(`Previous month sales:`, previousMonthSales || 'None');
    
    mongoose.connection.close();
  })
  .catch(err => {
    console.error('MongoDB connection error:', err.message);
  });
