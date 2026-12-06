const mongoose = require('mongoose');

const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  type: { type: String, enum: ['income', 'expense'], required: true },
  amount: { type: Number, required: true, min: [0.01, 'Amount must be greater than 0'] },
  category: { type: String, required: true, trim: true },
  date: { type: Date, default: Date.now },
  note: { type: String, trim: true, maxlength: 200, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Transaction', schema);
