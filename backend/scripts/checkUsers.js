require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const checkAndFixUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        // Find all users
        const users = await User.find({});
        console.log(`\nFound ${users.length} users:`);
        
        users.forEach(user => {
            console.log(`\nID: ${user._id}`);
            console.log(`Name: ${user.name}`);
            console.log(`Email: ${user.email}`);
            console.log(`Role: ${user.role}`);
            console.log(`isActive: ${user.isActive}`);
            console.log(`isVerified: ${user.isVerified}`);
        });
        
        // Activate all users (for development)
        const result = await User.updateMany(
            { isActive: false },
            { $set: { isActive: true } }
        );
        
        console.log(`\n✅ Activated ${result.modifiedCount} users`);
        
        // Check again
        const activeUsers = await User.find({ isActive: true });
        console.log(`\nNow ${activeUsers.length} users are active`);
        
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

checkAndFixUsers();