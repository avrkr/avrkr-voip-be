const Payment = require('../models/Payment');
const User = require('../models/User');
const Course = require('../models/Course');
const sendEmail = require('../utils/sendEmail');

exports.submitPayment = async (req, res) => {
    try {
        const { courseId, referenceNumber, paymentMode, paymentAppName, amount } = req.body;
        const paymentScreenshot = req.file ? req.file.path : '';

        const payment = await Payment.create({
            userId: req.user._id,
            courseId,
            referenceNumber,
            paymentMode,
            paymentAppName,
            paymentScreenshot,
            amount,
        });

        res.status(201).json(payment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getPayments = async (req, res) => {
    try {
        const payments = await Payment.find().populate('userId', 'name email').populate('courseId', 'courseName');
        res.json(payments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updatePaymentStatus = async (req, res) => {
    try {
        const { status, rejectionReason } = req.body;
        const payment = await Payment.findById(req.params.id)
            .populate('userId', 'email name')
            .populate('courseId', 'courseName');
        payment.status = status;
        if (rejectionReason) payment.rejectionReason = rejectionReason;
        await payment.save();

        // If approved, enroll user in course automatically
        if (status === 'approved') {
            const course = await Course.findById(payment.courseId);
            if (!course.enrolledUsers.includes(payment.userId._id)) {
                course.enrolledUsers.push(payment.userId._id);
                await course.save();
            }
            const user = await User.findById(payment.userId._id);
            if (!user.enrolledCourses.includes(payment.courseId)) {
                user.enrolledCourses.push(payment.courseId);
            }
            user.isActive = true; // Activate account
            await user.save();
        }

        // Send notification email
        await sendEmail({
            email: payment.userId.email,
            subject: `Enrollment Approved - Welcome to AVRKR Trainings`,
            html: `
        <div style="font-family: sans-serif; padding: 20px;">
            <h2>Welcome aboard, ${payment.userId.name}!</h2>
            <p>Your payment for <strong>${payment.courseId.courseName}</strong> has been <strong>${status}</strong>.</p>
            ${status === 'approved' ? `
                <p>Your account is now active. You can login to the Learner Portal to access your course materials and schedule.</p>
                <p><strong>Login URL:</strong> <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/login">Click here to Login</a></p>
                <p>Use your registered email and the temporary password we generated for you to sign in.</p>
            ` : `<p>Unfortunately, your payment was not accepted.</p><p><strong>Reason:</strong> ${rejectionReason}</p>`}
        </div>
      `,
        });

        res.json(payment);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getUserPayments = async (req, res) => {
    try {
        const payments = await Payment.find({ userId: req.user._id }).populate('courseId', 'courseName');
        res.json(payments);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
