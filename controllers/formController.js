const Form = require('../models/Form');
const Course = require('../models/Course');
const FormSubmission = require('../models/FormSubmission');
const sendEmail = require('../utils/sendEmail');

exports.createForm = async (req, res) => {
    try {
        const { courseId, description, price, duration, extraFields } = req.body;
        const course = await Course.findById(courseId);

        const form = await Form.create({
            courseId,
            courseName: course.courseName,
            description,
            price,
            duration,
            extraFields,
        });

        res.status(201).json(form);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getForms = async (req, res) => {
    try {
        const forms = await Form.find();
        res.json(forms);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.getFormById = async (req, res) => {
    try {
        let form = await Form.findById(req.params.id).populate('courseId');

        // If not found by direct form ID, try finding by courseId
        if (!form) {
            form = await Form.findOne({ courseId: req.params.id }).populate('courseId');
        }

        if (!form) {
            // Fallback: If course exists, provide a default form structure
            const course = await Course.findById(req.params.id);
            if (course) {
                return res.json({
                    courseId: course,
                    courseName: course.courseName,
                    price: 0, // Default price, admin should update via Form Builder
                    duration: `${course.durationMonths} Months`,
                    description: course.description,
                    extraFields: [
                        { fieldName: 'WhatsApp Number', fieldType: 'number', isRequired: true },
                        { fieldName: 'Current City', fieldType: 'text', isRequired: false }
                    ]
                });
            }
            return res.status(404).json({ message: 'Enrollment form not found' });
        }

        res.json(form);
    } catch (err) {
        // Handle invalid ID formats (like course IDs that don't match ObjectId pattern)
        try {
            const course = await Course.findById(req.params.id);
            if (course) {
                const existingForm = await Form.findOne({ courseId: course._id });
                if (existingForm) return res.json(existingForm);

                return res.json({
                    courseId: course,
                    courseName: course.courseName,
                    price: 0,
                    duration: `${course.durationMonths} Months`,
                    description: course.description,
                    extraFields: [
                        { fieldName: 'WhatsApp Number', fieldType: 'number', isRequired: true }
                    ]
                });
            }
        } catch (subErr) { }

        res.status(404).json({ message: 'Invalid registration link format' });
    }
};

exports.submitForm = async (req, res) => {
    try {
        let { name, email, courseId, formId, amount, paymentAppName, referenceNumber, paymentMode, extraFields } = req.body;
        const paymentScreenshot = req.file ? req.file.path : '';

        // Data cleanup - handle potential "undefined" strings from frontend
        if (courseId === 'undefined' || !courseId) courseId = null;
        if (formId === 'undefined' || !formId) formId = null;

        // Validation
        if (!courseId) throw new Error('Course Identity is required for enrollment');

        // Resolve Form Identity if missing (Fallback Path)
        if (!formId) {
            let existingForm = await Form.findOne({ courseId });
            if (!existingForm) {
                // Auto-generate a basic form if it doesn't exist to maintain data relations
                const course = await Course.findById(courseId);
                existingForm = await Form.create({
                    courseId,
                    courseName: course?.courseName || 'Unknown Program',
                    price: amount || 0,
                    description: 'Student enrolled via default landing page portal.'
                });
            }
            formId = existingForm._id;
        }

        // 1. Create Form Submission record
        const submission = await FormSubmission.create({
            formId,
            userData: {
                name,
                email,
                ...JSON.parse(extraFields || '{}')
            }
        });

        // 2. Check if user exists or create temporary user
        const User = require('../models/User');
        let user = await User.findOne({ email });
        let tempPasswordGenerated = null;

        if (!user) {
            // Generate a random temporary password
            tempPasswordGenerated = Math.random().toString(36).slice(-8);
            user = await User.create({
                name,
                email,
                password: tempPasswordGenerated,
                role: 'user',
                isActive: false // Pending payment verification
            });
        }

        // 3. Log the payment for Admin review
        const Payment = require('../models/Payment');
        await Payment.create({
            userId: user._id,
            courseId,
            amount,
            paymentAppName,
            referenceNumber,
            paymentMode,
            paymentScreenshot,
            status: 'pending'
        });

        // 4. Notify user of received application and credentials
        if (user && tempPasswordGenerated) {
            await sendEmail({
                email: user.email,
                subject: 'Application Received - Your Login Credentials',
                html: `
                    <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 600px; margin: auto;">
                        <h2 style="color: #4f46e5;">Welcome to AVRKR Trainings!</h2>
                        <p>Hi ${name},</p>
                        <p>We have received your enrollment application for the program. Our team is currently verifying your payment reference: <strong>${referenceNumber}</strong>.</p>
                        
                        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                            <h4 style="margin-top: 0;">Your Portal Credentials:</h4>
                            <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
                            <p style="margin: 5px 0;"><strong>Temporary Password:</strong> <code style="background: #e2e8f0; padding: 2px 5px; border-radius: 4px;">${tempPasswordGenerated}</code></p>
                        </div>
                        
                        <p>Once your payment is approved, your account will be activated and you can access your course materials.</p>
                        <p><strong>Portal Link:</strong> <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login">Go to Login</a></p>
                        <hr style="border: none; border-top: 1px solid #eee;" />
                        <p style="font-size: 12px; color: #94a3b8;">This is an automated message. Please do not reply.</p>
                    </div>
                `
            });
        }

        // 5. Notify admin of new enrollment
        const course = await Course.findById(courseId);
        await sendEmail({
            email: process.env.ADMIN_EMAIL || 'test@gmail.com',
            subject: `New Course Enrollment: ${name}`,
            html: `
                <div style="font-family: sans-serif; padding: 20px; color: #333;">
                    <h2 style="color: #4f46e5;">New Enrollment Application</h2>
                    <p><strong>User:</strong> ${name} (${email})</p>
                    <p><strong>Course:</strong> ${course?.courseName || 'Multiple Courses'}</p>
                    <p><strong>Amount:</strong> ₹${amount}</p>
                    <p><strong>Payment Mode:</strong> ${paymentMode} via ${paymentAppName}</p>
                    <p><strong>Reference:</strong> ${referenceNumber}</p>
                    <hr />
                    <p>Please verify the payment in the Admin Dashboard to grant access.</p>
                </div>
            `,
        });

        res.status(201).json({
            message: 'Enrollment submitted successfully. Verification pending.',
            submissionId: submission._id
        });
    } catch (err) {
        console.error('Submission Error:', err);
        res.status(400).json({ message: err.message });
    }
};

exports.updateForm = async (req, res) => {
    try {
        const { description, price, duration, extraFields } = req.body;
        const form = await Form.findByIdAndUpdate(
            req.params.id,
            { description, price, duration, extraFields },
            { new: true }
        );
        res.json(form);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.deleteForm = async (req, res) => {
    try {
        await Form.findByIdAndDelete(req.params.id);
        res.json({ message: 'Form deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
