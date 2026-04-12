const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  content: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true,
    index: true
  },
  project: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Project', 
    required: true,
    index: true
  },
  parentComment: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Comment',
    default: null
  },
  likes: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }]
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for performance
commentSchema.index({ project: 1, createdAt: -1 });  // Get comments for a post
commentSchema.index({ user: 1, createdAt: -1 });     // Get user's comments
commentSchema.index({ parentComment: 1 });           // Get replies to a comment

// Virtual for replies (instead of storing array)
commentSchema.virtual('replies', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'parentComment'
});

// Virtual for like count
commentSchema.virtual('likeCount').get(function() {
  return this.likes?.length || 0;
});

// Method to check if user liked
commentSchema.methods.isLikedBy = function(userId) {
  return this.likes.includes(userId);
};

// Auto-populate user info when querying
commentSchema.pre('find', function() {
  this.populate('user', 'name email profileImage');
});

commentSchema.pre('findOne', function() {
  this.populate('user', 'name email profileImage');
});

module.exports = mongoose.model('Comment', commentSchema);