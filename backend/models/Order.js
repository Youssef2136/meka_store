'use strict';
const mongoose = require('mongoose');

const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

const orderSchema = new mongoose.Schema({
    orderID: {
        type: String,
        unique: true,
        default: () => 'ORD-' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 4).toUpperCase(),
    },
    userId: { type: String, required: false }, // Firebase UID (optional for guest checkout)
    items: [{
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        quantity: { type: Number, required: true, min: 1 },
        selectedAttributes: {
            type: Map,
            of: String
        },
        size: String, // Legacy support
        color: String, // Legacy support
    }],
    totalAmount: { type: Number, required: true, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: '' },
    shippingAddress: {
        fullName: String,
        address: String,
        city: String,
        postalCode: String,
        phone: String,
    },
    paymentMethod: { type: String, default: 'COD' },
    // FIX: consistent lowercase status values
    status: { type: String, default: 'pending', enum: ORDER_STATUSES },
}, { timestamps: true });

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1 });

module.exports = mongoose.model('Order', orderSchema);
module.exports.ORDER_STATUSES = ORDER_STATUSES;
