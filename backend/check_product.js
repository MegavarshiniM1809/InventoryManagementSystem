const mongoose = require('mongoose');
const Product = require('./models/Product');

async function testProduct() {
    try {
        // Connect to MongoDB
        await mongoose.connect('mongodb+srv://jagatheeshwari005:jagatheeshwari005@cluster0.5m1kz.mongodb.net/electrical_shop?retryWrites=true&w=majority');
        console.log('Connected to MongoDB');

        // Find the recently added product
        const product = await Product.findOne({ name: 'led' });
        
        if (product) {
            console.log('Product found:', product);
            console.log('Product JSON:', product.toJSON());
            console.log('Cost Price:', product.costPrice);
            console.log('Has costPrice field:', product.costPrice !== undefined);
        } else {
            console.log('Product not found');
        }

        // Show all products
        const allProducts = await Product.find().limit(3);
        console.log('\nAll products:');
        allProducts.forEach(p => {
            console.log(`- ${p.name}: costPrice=${p.costPrice}, price=${p.price}`);
        });

        mongoose.connection.close();
    } catch (error) {
        console.error('Error:', error);
        mongoose.connection.close();
    }
}

testProduct();
