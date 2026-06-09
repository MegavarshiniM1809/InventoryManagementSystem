const Sale = require("../models/Sale");
const Product = require("../models/Product");
const { _checkLowStock } = require("./productController");

exports.addSale = async (req, res) => {
    try {
        const { productId, quantity, customerName } = req.body;

        // 1. Find product
        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: "Product not found" });

        // 2. Check availability
        if (product.quantity < Number(quantity)) {
            return res.status(400).json({ message: "Insufficient stock" });
        }

        // 3. Update stock with proper number conversion
        product.quantity -= Number(quantity);
        await product.save();

        // 4. Create sale record with correct total calculation
        const sale = new Sale({
            product: productId, // Updated to use 'product' field
            productName: product.name,
            quantity: Number(quantity),
            price: Number(product.price),
            total: Number(product.price) * Number(quantity),
            customerName
        });
        await sale.save();

        // 5. Trigger low stock check
        await _checkLowStock(product);

        res.json(sale);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getSales = async (req, res) => {
    try {
        // Populate product details to get correct product information
        const sales = await Sale.find().populate('product').sort({ date: -1 });
        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getMonthlySales = async (req, res) => {
    try {
        const { month, year } = req.query;

        // Validate parameters
        if (!month || !year) {
            return res.status(400).json({ message: "Month and year parameters are required" });
        }

        const monthNum = parseInt(month);
        const yearNum = parseInt(year);

        if (monthNum < 1 || monthNum > 12 || yearNum < 2020 || yearNum > 2030) {
            return res.status(400).json({ message: "Invalid month or year" });
        }

        // Create date range for the selected month
        const startDate = new Date(yearNum, monthNum - 1, 1); // First day of month
        const endDate = new Date(yearNum, monthNum, 0, 23, 59, 59); // Last day of month

        // Filter sales within the date range
        const sales = await Sale.find({
            date: { $gte: startDate, $lte: endDate }
        }).populate('product').sort({ date: -1 });

        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.deleteSale = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id);
        if (!sale) return res.status(404).json({ message: "Sale not found" });

        // Restore product quantity
        const product = await Product.findById(sale.product);
        if (product) {
            product.quantity += sale.quantity;
            await product.save();
        }

        await Sale.findByIdAndDelete(req.params.id);
        res.json({ message: "Sale deleted and stock restored" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
