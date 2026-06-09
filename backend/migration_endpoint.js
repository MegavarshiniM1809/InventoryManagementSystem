// Add this to your productController.js

// Migration endpoint to update existing products with costPrice
exports.migrateCostPrice = async (req, res) => {
    try {
        const Product = require("../models/Product");
        
        // Find all products without costPrice field or with null costPrice
        const productsWithoutCost = await Product.find({ 
            $or: [
                { costPrice: { $exists: false } },
                { costPrice: null },
                { costPrice: { $type: 10 } } // undefined type
            ]
        });

        console.log(`Found ${productsWithoutCost.length} products without cost price`);

        if (productsWithoutCost.length > 0) {
            // Update each product to set costPrice to 0
            const updatePromises = productsWithoutCost.map(product => {
                return Product.findByIdAndUpdate(product._id, { costPrice: 0 }, { new: true });
            });

            const updatedProducts = await Promise.all(updatePromises);
            
            res.json({
                message: `Successfully updated ${updatedProducts.length} products with costPrice = 0`,
                updatedCount: updatedProducts.length,
                products: updatedProducts.map(p => ({
                    name: p.name,
                    price: p.price,
                    costPrice: p.costPrice
                }))
            });
        } else {
            res.json({
                message: 'All products already have costPrice field',
                updatedCount: 0
            });
        }
    } catch (error) {
        console.error('Migration error:', error);
        res.status(500).json({ message: error.message });
    }
};
