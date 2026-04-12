const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    index: true
  },
  name: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true 
  },
  subject: { 
    type: String, 
    required: true 
  },
  message: { 
    type: String, 
    required: true 
  },
  isRead: { 
    type: Boolean, 
    default: false,
    index: true
  },
  readAt: { 
    type: Date 
  }
}, { timestamps: true });

// Add indexes
messageSchema.index({ createdAt: -1 });
messageSchema.index({ isRead: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);