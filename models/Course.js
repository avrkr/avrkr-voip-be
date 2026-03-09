const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    courseName: { type: String, required: true },
    description: { type: String, required: true },
    durationMonths: { type: Number, required: true },
    classDurationMinutes: { type: Number, required: true },
    scheduleType: { type: String, enum: ['daily', 'weekly'], required: true },
    enrolledUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
