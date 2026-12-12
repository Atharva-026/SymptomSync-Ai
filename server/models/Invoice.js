const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment', required: true, unique: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  items: [{
    description: { type: String, required: true },
    amount: { type: Number, required: true }
  }],
  total: { type: Number, required: true, min: 0 },
  commissionPercent: { type: Number, required: true },
  platformShare: { type: Number, required: true },
  doctorShare: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: {
    type: String,
    enum: ['pending', 'paid', 'refunded', 'cancelled'],
    default: 'pending',
    index: true
  },
  paymentMethod: String,
  paymentReference: String,
  razorpayOrderId: String,
  receiptSentAt: { type: Date, default: null },
  paidAt: Date,
  refundedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);