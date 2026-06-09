const twilio = require('twilio');

// Load environment variables
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
const adminPhoneNumber = process.env.ADMIN_PHONE_NUMBER;

let client;
if (accountSid && authToken) {
    client = twilio(accountSid, authToken);
}

/**
 * Sends a low-stock alert to the admin
 * @param {Object} product - The product that is low on stock
 */
exports.sendLowStockAlert = async (product) => {
    if (!client) {
        console.warn('Twilio client not initialized. Check your .env file.');
        return false;
    }

    const message = `⚠ LOW STOCK ALERT! ⚠\nProduct: ${product.name}\nCurrent Stock: ${product.quantity}\nMinimum Threshold: ${product.minStock}\nPlease replenish soon!`;

    try {
        await client.messages.create({
            body: message,
            from: fromPhoneNumber,
            to: adminPhoneNumber
        });
        console.log(`Notification sent for ${product.name}`);
        return true;
    } catch (error) {
        console.error('Failed to send Twilio notification:', error);
        return false;
    }
};
