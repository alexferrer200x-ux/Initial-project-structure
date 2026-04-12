const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: [2000, 'Title cannot exceed 2000 characters']
  },
  description: { 
    type: String, 
    required: true,
    trim: true,
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  content: { 
    type: String, 
    required: true,
    default: ''  // For backward compatibility
  },
  url: { 
    type: String,
    trim: true
  },
  github: { 
    type: String,
    trim: true
  },
  imageUrl: { 
    type: String, 
    default: '' 
  },
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true,
    index: true
  },
  likes: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User' 
  }],
  comments: [{ 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Comment' 
  }],
  tags: [{ 
    type: String,
    trim: true
  }],
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'published'
  },
  viewCount: {
    type: Number,
    default: 0
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
projectSchema.index({ user: 1, createdAt: -1 });  // Get user's posts sorted by date
projectSchema.index({ createdAt: -1 });            // Get recent posts
projectSchema.index({ status: 1, createdAt: -1 }); // Get published posts
projectSchema.index({ likes: 1 });                 // Get popular posts
projectSchema.index({ tags: 1 });                  // Search by tags

// Virtual for like count
projectSchema.virtual('likeCount').get(function() {
  return this.likes?.length || 0;
});

// Virtual for comment count
projectSchema.virtual('commentCount').get(function() {
  return this.comments?.length || 0;
});

// Method to check if user has liked
projectSchema.methods.isLikedBy = function(userId) {
  return this.likes.includes(userId);
};

// Method to toggle like
projectSchema.methods.toggleLike = async function(userId) {
  const index = this.likes.indexOf(userId);
  if (index === -1) {
    this.likes.push(userId);
  } else {
    this.likes.splice(index, 1);
  }
  await this.save();
  return this;
};

module.exports = mongoose.model('Project', projectSchema);