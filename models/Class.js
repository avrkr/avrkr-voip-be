const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    classTitle: { type: String, required: true },
    classDate: { type: Date, required: true },
    classTime: { type: String, required: true }, // HH:mm format
    meetingLink: { type: String, required: true },
    description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Class', classSchema);
