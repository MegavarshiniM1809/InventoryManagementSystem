const mongoose = require('mongoose');
const Product = require('./models/Product');

async function migrateProducts() {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb+srv://jagatheeshwari005:jagatheeshwari005@cluster0.5m1kz.mongodb.net/electrical_shop?retryWrites=true&w=majority');
        console.log('Connected to MongoDB');

        // Find all products without costPrice field
        const productsWithoutCost = await Product.find({ 
            $or: [
                { costPrice: { $exists: false } },
                { costPrice: null }
            ]
        });

        console.log(`Found ${productsWithoutCost.length} products without cost price`);

        if (productsWithoutCost.length > 0) {
            // Update each product to set costPrice to 0
            const updatePromises = productsWithoutCost.map(product => {
                return Product.findByIdAndUpdate(product._id, { costPrice: 0 }, { new: true });
            });

            const updatedProducts = await Promise.all(updatePromises);
            console.log(`Updated ${updatedProducts.length} products with costPrice = 0`);

            // Show some examples
            console.log('\nSample updated products:');
            updatedProducts.slice(0, 3).forEach(product => {
                console.log(`- ${product.name}: Price ₹${product.price}, Cost ₹${product.costPrice}`);
            });
        } else {
            console.log('All products already have costPrice field');
        }

        // Show total products count
        const totalProducts = await Product.countDocuments();
        console.log(`\nTotal products in database: ${totalProducts}`);

        // Show products with costPrice > 0
        const productsWithCost = await Product.find({ costPrice: { $gt: 0 } });
        console.log(`Products with costPrice > 0: ${productsWithCost.length}`);

        mongoose.connection.close();
        console.log('\nMigration completed successfully');

    } catch (error) {
        console.error('Migration error:', error);
        mongoose.connection.close();
        process.exit(1);
    }
}

migrateProducts();
