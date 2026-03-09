const mongoose = require('mongoose');

const blockedDateSchema = new mongoose.Schema({
    date: { type: Date, required: true },
    reason: { type: String, required: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true });

module.exports = mongoose.model('BlockedDate', blockedDateSchema);
