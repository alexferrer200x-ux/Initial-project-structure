require('dotenv').config({ path: '.env.production' });
const mongoose = require('mongoose');

async function testConnection() {
  console.log('🔍 Testing MongoDB Atlas connection...');
  console.log('URI:', process.env.MONGO_URI?.substring(0, 80) + '...');
  
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Successfully connected to MongoDB Atlas!');
    console.log('📊 Database:', mongoose.connection.name);
    console.log('📍 Host:', mongoose.connection.host);
    await mongoose.disconnect();
    console.log('✅ Test completed!');
  } catch (error) {
    console.error('❌ Connection failed:', error.message);
  }
}

testConnection();