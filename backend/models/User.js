const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { 
    type: String, 
    required: true, 
    unique: true  // ← This creates the index, no need for separate index()
  },
  password: { type: String, required: true },
  profileImage: { type: String, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isAdmin: { type: Boolean, default: false },
  isBanned: { type: Boolean, default: false },
  bannedAt: { type: Date },
  emailVerified: { type: Boolean, default: false },
  verificationToken: { type: String },
  verificationExpires: { type: Date },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null }
}, { timestamps: true });

// Only keep indexes that are NOT already defined in schema
// email index is already handled by 'unique: true'
// Add indexes for other fields if needed
userSchema.index({ verificationToken: 1 });        // For email verification lookups
userSchema.index({ isBanned: 1 });                 // For filtering banned users
userSchema.index({ createdAt: -1 });               // For sorting by join date

// Check if account is locked
userSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > Date.now();
};

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);