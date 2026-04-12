const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // CRITICAL: Check MONGO_URI exists
    if (!process.env.MONGO_URI) {
      throw new Error('❌ MONGO_URI missing from .env file!');
    }
    
    console.log('🔗 Connecting to MongoDB:', process.env.MONGO_URI.replace(/\/\/[^@]+@/, '//****:****@'));
    
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;