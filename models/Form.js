const mongoose = require('mongoose');

const formSchema = new mongoose.Schema({
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    courseName: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    duration: { type: String },
    extraFields: [{
        fieldName: { type: String },
        fieldType: { type: String, enum: ['text', 'number', 'email', 'textarea'] },
        isRequired: { type: Boolean, default: false }
    }]
}, { timestamps: true });

module.exports = mongoose.model('Form', formSchema);
