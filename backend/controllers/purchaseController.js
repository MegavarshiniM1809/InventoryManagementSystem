const Purchase = require("../models/Purchase");
const Product = require("../models/Product");
const { _checkLowStock } = require("./productController");

exports.addPurchase = async (req, res) => {
    try {
        const { productId, quantity, costPrice, supplierName } = req.body;

        // 1. Find product
        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ message: "Product not found" });

        // 2. Update stock with proper number conversion
        product.quantity += Number(quantity);
        await product.save();

        // 3. Create purchase record
        const purchase = new Purchase({
            productId,
            productName: product.name,
            quantity: Number(quantity),
            costPrice: Number(costPrice),
            total: Number(costPrice) * Number(quantity),
            supplierName
        });
        await purchase.save();

        // 4. Trigger low stock check (in case we want to reset notification status)
        await _checkLowStock(product);

        res.json(purchase);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getPurchases = async (req, res) => {
    try {
        const purchases = await Purchase.find().sort({ date: -1 });
        res.json(purchases);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
