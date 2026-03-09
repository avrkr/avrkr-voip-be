const mongoose = require('mongoose');
const app = require('./app');
const User = require('./models/User');
const sendEmail = require('./utils/sendEmail');

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
}).then(async () => {
    console.log('Connected to MongoDB');

    // Create default admin if it doesn't exist
    const adminExists = await User.findOne({ email: process.env.ADMIN_EMAIL });
    if (!adminExists) {
        try {
            const admin = await User.create({
                name: process.env.ADMIN_NAME,
                email: process.env.ADMIN_EMAIL,
                password: process.env.ADMIN_PASSWORD,
                role: 'admin',
                isActive: true
            });
            console.log('Default admin created successfully');

            // Send welcome email after admin creation
            await sendEmail({
                email: process.env.ADMIN_EMAIL,
                subject: 'Welcome to AVRKR Trainings',
                html: `
                    <h1>Welcome to AVRKR Trainings</h1>
                    <p>Default admin account has been created for ${process.env.ADMIN_NAME}.</p>
                    <p><strong>Email:</strong> ${process.env.ADMIN_EMAIL}</p>
                    <p><strong>Password:</strong> ${process.env.ADMIN_PASSWORD}</p>
                `
            });
            console.log('Admin welcome email sent');
        } catch (error) {
            console.error('Error creating default admin:', error.message);
        }
    }

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}).catch((err) => {
    console.error('Database connection error:', err.message);
});
