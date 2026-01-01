const mongoose = require('mongoose');

const emailLogSchema = new mongoose.Schema({
  emailType: {
    type: String,
    enum: ['low-stock-alert', 'purchase-order-notification', 'supplier-notification'],
    required: true
  },
  recipients: [{
    type: String,
    required: true
  }],
  subject: {
    type: String,
    required: true
  },
  body: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['sent', 'failed', 'queued'],
    default: 'sent'
  },
  sentAt: {
    type: Date,
    default: Date.now
  },
  metadata: {
    productCount: Number,
    purchaseOrderId: mongoose.Schema.Types.ObjectId,
    supplierId: mongoose.Schema.Types.ObjectId
  },
  errorMessage: String
}, {
  timestamps: true
});

module.exports = mongoose.model('EmailLog', emailLogSchema);
