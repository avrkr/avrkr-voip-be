const mongoose = require('mongoose');

const formSubmissionSchema = new mongoose.Schema({
    formId: { type: mongoose.Schema.Types.ObjectId, ref: 'Form', required: true },
    userData: { type: mongoose.Schema.Types.Mixed, required: true }, // Support mixed objects for enrollment
    submittedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('FormSubmission', formSubmissionSchema);
