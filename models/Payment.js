const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    referenceNumber: { type: String, required: true },
    paymentMode: { type: String, required: true },
    paymentAppName: { type: String, required: true },
    paymentScreenshot: { type: String, required: true }, // Path to file
    amount: { type: Number, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectionReason: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Payment', paymentSchema);
