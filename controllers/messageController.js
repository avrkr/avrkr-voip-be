const Message = require('../models/Message');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

exports.submitDoubt = async (req, res) => {
    try {
        const { message } = req.body;
        const attachments = req.files ? req.files.map(f => f.path) : [];

        const doubt = await Message.create({
            userId: req.user._id,
            message,
            attachments,
        });

        // Notify trainer(s) - for simplicity, notify any trainer role users
        const trainers = await User.find({ role: 'trainer' });
        if (trainers.length > 0) {
            const emailList = trainers.map(t => t.email).join(',');
            await sendEmail({
                email: emailList,
                subject: `New Doubt Submitted by User ${req.user.name}`,
                html: `
          <h1>New Doubt Message</h1>
          <p><strong>User:</strong> ${req.user.name} (${req.user.email})</p>
          <p><strong>Message:</strong> ${message}</p>
        `,
            });
        }

        res.status(201).json(doubt);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const messages = await Message.find().populate('userId', 'name email').populate('replies.from', 'name role');
        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.replyToDoubt = async (req, res) => {
    try {
        const message = await Message.findById(req.params.id).populate('userId', 'email name');
        const { reply } = req.body;

        message.replies.push({
            from: req.user._id,
            message: reply,
        });
        message.status = 'responded';
        await message.save();

        // Notify user
        await sendEmail({
            email: message.userId.email,
            subject: `Trainer replied to your doubt - AVRKR Trainings`,
            html: `
        <p>Dear ${message.userId.name},</p>
        <p>A trainer has replied to your doubt message.</p>
        <p><strong>Reply:</strong> ${reply}</p>
      `,
        });

        res.json(message);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

exports.getUserMessages = async (req, res) => {
    try {
        const messages = await Message.find({ userId: req.user._id }).populate('replies.from', 'name role');
        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
