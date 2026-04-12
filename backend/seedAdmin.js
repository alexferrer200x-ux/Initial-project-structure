#!/usr/bin/env node
const mongoose = require('mongoose');
require('dotenv').config();
const bcrypt = require('bcryptjs');
const Project = require('./models/Project');
const User = require('./models/User');

console.log('🌱 MongoDB URI:', process.env.MONGO_URI ? '✅ SET' : '❌ MISSING');

const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('❌ MONGO_URI not set in .env');
  }
  
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected!');
  } catch (error) {
    console.error('❌ MongoDB Error:', error.message);
    process.exit(1);
  }
};

const seedData = [
  { title: "Admin Dashboard", description: "Full CRUD admin panel", url: "https://admin.com", github: "https://github.com/admin" },
  { title: "React Portfolio", description: "Modern portfolio site", url: "https://portfolio.com", github: "https://github.com/portfolio" },
  { title: "Node API", description: "RESTful API backend", url: "https://api.com", github: "https://github.com/api" }
];

const createAdmin = async () => {
  try {
    await connectDB();
    
    // Find or create admin
    let admin = await User.findOne({ email: 'admin@test.com' });
    
    if (!admin) {
      // Create new admin (password will be hashed by pre-save middleware)
      admin = await User.create({
        name: 'Admin User',
        email: 'admin@test.com',
        password: 'admin123',
        role: 'admin',
        isAdmin: true
      });
      console.log('👑 Admin created:', admin.email);
    } else {
      // Update existing user to admin if not already
      if (!admin.isAdmin || admin.role !== 'admin') {
        admin.role = 'admin';
        admin.isAdmin = true;
        await admin.save();
        console.log('👑 Existing user updated to admin:', admin.email);
      } else {
        console.log('👑 Admin already exists:', admin.email);
      }
    }
    
    // Check if projects already exist
    const existingProjects = await Project.find({ user: admin._id });
    
    if (existingProjects.length === 0) {
      // Seed projects
      const newProjects = await Promise.all(
        seedData.map(data => Project.create({ ...data, user: admin._id }))
      );
      console.log(`✅ ${newProjects.length} projects seeded!`);
    } else {
      console.log(`✅ ${existingProjects.length} projects already exist, skipping seed`);
    }
    
    console.log('🔐 Login: admin@test.com / admin123');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
  }
};

createAdmin();