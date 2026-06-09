const axios = require('axios');

async function testMigration() {
    try {
        console.log('Testing migration endpoint...');
        
        const response = await axios.post('http://localhost:5000/api/products/migrate-cost-price');
        
        console.log('Migration successful!');
        console.log('Response:', response.data);
        
    } catch (error) {
        console.error('Migration failed:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
            console.error('Response status:', error.response.status);
        }
    }
}

testMigration();
