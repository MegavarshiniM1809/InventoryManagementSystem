const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema({
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: String,
    quantity: { type: Number, required: true },
    costPrice: { type: Number, required: true },
    total: { type: Number, required: true },
    supplierName: String,
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Purchase', purchaseSchema);
