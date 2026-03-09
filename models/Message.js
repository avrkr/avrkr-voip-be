const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    trainerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // Optinally filled when trainer replies
    message: { type: String, required: true },
    attachments: [{ type: String }], // Paths to files
    replies: [{
        from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        message: { type: String },
        repliedAt: { type: Date, default: Date.now }
    }],
    status: { type: String, enum: ['open', 'responded', 'closed'], default: 'open' }
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
