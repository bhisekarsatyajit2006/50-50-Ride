require('dotenv').config();
const jwt = require('jsonwebtoken');

// Test JWT functionality
console.log('Testing JWT functionality...\n');

const testUserId = '1234567890abcdef12345678';

// 1. Generate a token
const token = jwt.sign(
    { id: testUserId },
    process.env.JWT_SECRET || 'test-secret',
    { expiresIn: '30d' }
);

console.log('1. Generated Token:');
console.log(token);
console.log('\nToken length:', token.length);

// 2. Verify the token
try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
    console.log('\n2. Decoded Token:');
    console.log(decoded);
    console.log('\n✅ JWT is working correctly!');
} catch (error) {
    console.log('\n❌ JWT Error:', error.message);
}

// 3. Check if JWT_SECRET exists
console.log('\n3. Environment Check:');
console.log('JWT_SECRET exists:', !!process.env.JWT_SECRET);
if (process.env.JWT_SECRET) {
    console.log('JWT_SECRET length:', process.env.JWT_SECRET.length);
}