const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// User model schema (adjust based on your actual User model)
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  profileImage: String,
  createdAt: Date
});

const User = mongoose.model('User', userSchema);

const testUsers = [
  {
    name: 'Load Tester 1',
    email: 'loadtest1@example.com',
    password: 'LoadTest123!',
    role: 'user',
    createdAt: new Date()
  },
  {
    name: 'Load Tester 2',
    email: 'loadtest2@example.com',
    password: 'LoadTest123!',
    role: 'user',
    createdAt: new Date()
  },
  {
    name: 'Stress Tester 1',
    email: 'stresstest1@example.com',
    password: 'StressTest123!',
    role: 'user',
    createdAt: new Date()
  },
  {
    name: 'Stress Tester 2',
    email: 'stresstest2@example.com',
    password: 'StressTest123!',
    role: 'user',
    createdAt: new Date()
  }
];

async function createTestUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/portfolio-api');
    
    for (const user of testUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: user.email });
      if (!existingUser) {
        // Hash password
        const hashedPassword = await bcrypt.hash(user.password, 10);
        user.password = hashedPassword;
        
        // Create user
        await User.create(user);
        console.log(`✅ Created test user: ${user.email}`);
      } else {
        console.log(`⚠️ User already exists: ${user.email}`);
      }
    }
    
    console.log('🎉 Test users creation completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating test users:', error);
    process.exit(1);
  }
}

createTestUsers();