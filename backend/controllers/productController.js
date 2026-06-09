const Product = require("../models/Product");
const notificationService = require("../services/notificationService");

// Helper to check and notify low stock
const checkAndNotifyLowStock = async (product) => {
  // Only notify if stock is low AND we haven't notified for this specific "low-stock event"
  // (i.e. if it was previously NOT low-stock or if it was replenished and then fell again)
  if (product.quantity <= product.minStock && !product.lowStockNotified) {
    const sent = await notificationService.sendLowStockAlert(product);
    if (sent) {
      product.lowStockNotified = true;
      product.lastNotificationSent = new Date();
      await product.save();
    }
  }
  // Reset notification flag if stock is replenished
  else if (product.quantity > product.minStock && product.lowStockNotified) {
    product.lowStockNotified = false;
    await product.save();
  }
};

exports.addProduct = async (req, res) => {
  try {
    console.log('Adding product with data:', req.body);
    const product = new Product(req.body);
    await product.save();
    console.log('Product saved successfully:', product);
    
    try {
      await checkAndNotifyLowStock(product);
    } catch (notifError) {
      console.error('Notification error (non-critical):', notifError);
      // Don't fail the product add if notification fails
    }
    
    res.json(product);
  } catch (error) {
    console.error('Add product error:', error);
    res.status(500).json({ message: error.message });
  }
};

exports.getProducts = async (req, res) => {
  const products = await Product.find();
  res.json(products);
};

exports.getLowStockProducts = async (req, res) => {
  try {
    const products = await Product.find({
      $expr: { $lte: ["$quantity", "$minStock"] }
    });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (product) {
      await checkAndNotifyLowStock(product);
    }
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.restockProduct = async (req, res) => {
  try {
    const { quantity } = req.body;
    const product = await Product.findById(req.params.id);
    
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    
    if (!quantity || quantity <= 0) {
      return res.status(400).json({ message: "Invalid quantity" });
    }
    
    product.quantity += parseInt(quantity);
    await product.save();
    
    // Reset low stock notification if stock is replenished
    if (product.quantity > product.minStock && product.lowStockNotified) {
      product.lowStockNotified = false;
      await product.save();
    }
    
    res.json(product);
  } catch (error) {
    console.error('Restock error:', error);
    res.status(500).json({ message: error.message });
  }
};

// Internal helper for other controllers
exports._checkLowStock = checkAndNotifyLowStock;

// Migration endpoint to update existing products with costPrice
exports.migrateCostPrice = async (req, res) => {
    try {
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
