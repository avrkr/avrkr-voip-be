const express = require('express');
const router = express.Router();
const Subscriber = require('../models/Subscriber');

router.post('/subscribe', async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email is required' });

        const existing = await Subscriber.findOne({ email });
        if (existing) return res.status(400).json({ message: 'Email already subscribed' });

        await Subscriber.create({ email });
        res.status(201).json({ message: 'Subscribed successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Admin only: Get all subscribers
const { protect, authorize } = require('../middleware/auth');
router.get('/', protect, authorize('admin', 'trainer'), async (req, res) => {
    try {
        const subscribers = await Subscriber.find().sort({ subscribedAt: -1 });
        res.json(subscribers);
    } catch (err) {
        res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;
