const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
  name: String,
  category: String,
  price: Number,
  costPrice: { type: Number, default: 0 },
  quantity: { type: Number, default: 0 },
  minStock: { type: Number, required: true, default: 0 },
  lowStockNotified: { type: Boolean, default: false },
  lastNotificationSent: { type: Date }
});

// Virtual fields
productSchema.virtual('stockValue').get(function() {
  return this.price * this.quantity;
});

productSchema.virtual('profitPerUnit').get(function() {
  return this.price - (this.costPrice || 0);
});

productSchema.virtual('profitMargin').get(function() {
  return this.costPrice ? ((this.price - this.costPrice) / this.costPrice * 100) : 0;
});

// Ensure virtual fields are included in JSON output
productSchema.set('toJSON', { virtuals: true });
productSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model("Product", productSchema);
