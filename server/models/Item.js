const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    household: { type: mongoose.Schema.Types.ObjectId, ref: 'Household', required: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'pcs', enum: ['pcs', 'kg', 'g', 'litre', 'ml', 'pack', 'bottle', 'box'] },
    category: {
      type: String,
      default: 'Groceries',
      enum: ['Groceries', 'Dairy', 'Vegetables', 'Fruits', 'Beverages', 'Snacks', 'Household', 'Personal Care', 'Other'],
    },
    purchaseDate: { type: Date, default: Date.now },
    expiryDate: { type: Date, default: null },
    minStock: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Item', itemSchema);
