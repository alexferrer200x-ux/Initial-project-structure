const mongoose = require('mongoose');
require('dotenv').config();

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
  isAdmin: Boolean
});

const User = mongoose.model('User', userSchema);

async function checkUsers() {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/portfolio-api');
    console.log('Connected to MongoDB');
    
    const users = await User.find({});
    console.log(`\n📊 Total users: ${users.length}`);
    
    if (users.length > 0) {
      console.log('\n👥 Users:');
      users.forEach(user => {
        console.log(`   - ${user.name} (${user.email}) - Role: ${user.role || 'user'}`);
      });
    } else {
      console.log('\n❌ No users found in database');
    }
    
    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error.message);
  }
}

checkUsers();
