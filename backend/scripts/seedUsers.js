require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');
        
        // Clear existing users (optional - be careful in production!)
        // await User.deleteMany({});
        // console.log('Cleared existing users');
        
        // Create test driver
        const driverData = {
            name: 'Rahul Sharma',
            email: 'rahul.driver@example.com',
            phone: '9876543210',
            password: 'driver123',
            role: 'driver',
            isActive: true,
            isVerified: true,
            vehicleInfo: {
                vehicleType: 'car',
                vehicleModel: 'Maruti Suzuki Swift',
                vehicleNumber: 'MH27AB1234',
                seatCapacity: 4,
                acAvailable: true
            },
            homeLocation: 'Shivaji Nagar',
            workLocation: 'Amravati Railway Station',
            rating: 4.5,
            totalRides: 25
        };
        
        // Create test traveler
        const travelerData = {
            name: 'Priya Patel',
            email: 'priya.traveler@example.com',
            phone: '9876543211',
            password: 'traveler123',
            role: 'traveler',
            isActive: true,
            isVerified: true,
            travelerPreferences: {
                preferredVehicleType: 'car',
                luggageCapacity: 'medium',
                preferredPaymentMethod: 'upi'
            },
            homeLocation: 'Rajapeth',
            workLocation: 'Sant Gadge Baba Amravati University',
            rating: 4.8,
            totalRides: 15
        };
        
        // Hash passwords
        const salt = await bcrypt.genSalt(10);
        driverData.password = await bcrypt.hash(driverData.password, salt);
        travelerData.password = await bcrypt.hash(travelerData.password, salt);
        
        // Insert users
        const driver = await User.create(driverData);
        const traveler = await User.create(travelerData);
        
        console.log('\n✅ Test users created successfully:');
        console.log('\nDriver:');
        console.log(`- Name: ${driver.name}`);
        console.log(`- Email: ${driver.email}`);
        console.log(`- Password: driver123`);
        console.log(`- Phone: ${driver.phone}`);
        
        console.log('\nTraveler:');
        console.log(`- Name: ${traveler.name}`);
        console.log(`- Email: ${traveler.email}`);
        console.log(`- Password: traveler123`);
        console.log(`- Phone: ${traveler.phone}`);
        
        console.log('\n📝 Login Credentials:');
        console.log('Driver: rahul.driver@example.com / driver123');
        console.log('Traveler: priya.traveler@example.com / traveler123');
        
        process.exit(0);
    } catch (error) {
        console.error('Error seeding users:', error);
        process.exit(1);
    }
};

seedUsers();