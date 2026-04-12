const mongoose = require('mongoose');

const passwordResetSchema = new mongoose.Schema({
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true  // ← Add index here instead
  },
  token: { 
    type: String, 
    required: true, 
    unique: true  // ← This creates the unique index
  },
  expiresAt: { 
    type: Date, 
    required: true
    // Don't add index: true here - we'll use schema.index() for TTL
  },
  used: { 
    type: Boolean, 
    default: false
  }
}, { timestamps: true });

// TTL index for auto-deletion (required for expiresAt)
// This is NOT a duplicate because it's a TTL index with expireAfterSeconds
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Compound index for finding valid, unused tokens
passwordResetSchema.index({ token: 1, used: 1 });

module.exports = mongoose.model('PasswordReset', passwordResetSchema);