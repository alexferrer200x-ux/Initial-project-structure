const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const Comment = require('../models/Comment');
const Message = require('../models/Message');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

// Helper function to prevent self actions
const isSelf = (req, userId) => {
  return req.user.id === userId;
};

// ========== DASHBOARD STATS ==========
router.get('/stats', auth, adminAuth, async (req, res) => {
  try {
    const [totalPosts, totalUsers, totalComments, totalMessages, bannedUsers] = await Promise.all([
      Project.countDocuments(),
      User.countDocuments(),
      Comment.countDocuments(),
      Message.countDocuments(),
      User.countDocuments({ isBanned: true })
    ]);
    
    res.json({ totalPosts, totalUsers, totalComments, totalMessages, bannedUsers });
  } catch (error) {
    console.error('Stats error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== POST MANAGEMENT ==========
router.get('/posts', auth, adminAuth, async (req, res) => {
  try {
    const posts = await Project.find()
      .populate('user', 'name email profileImage')
      .sort('-createdAt');
    res.json(posts);
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.delete('/posts/:id', auth, adminAuth, async (req, res) => {
  try {
    const post = await Project.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    await Project.findByIdAndDelete(req.params.id);
    // FIXED: Use correct field name 'project' instead of 'post'
    await Comment.deleteMany({ project: req.params.id });
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== USER MANAGEMENT ==========
router.get('/users', auth, adminAuth, async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    
    const usersWithCounts = await Promise.all(users.map(async (user) => {
      const [postsCount, commentsCount] = await Promise.all([
        Project.countDocuments({ user: user._id }),
        // FIXED: Use correct field name 'user' instead of 'author'
        Comment.countDocuments({ user: user._id })
      ]);
      return { ...user.toObject(), postsCount, commentsCount };
    }));
    
    res.json(usersWithCounts);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.delete('/users/:id', auth, adminAuth, async (req, res) => {
  try {
    // Prevent admin from deleting themselves
    if (isSelf(req, req.params.id)) {
      return res.status(400).json({ message: 'You cannot delete your own account' });
    }
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    await User.findByIdAndDelete(req.params.id);
    await Project.deleteMany({ user: req.params.id });
    // FIXED: Use correct field name 'user' instead of 'author'
    await Comment.deleteMany({ user: req.params.id });
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.put('/users/:id/ban', auth, adminAuth, async (req, res) => {
  try {
    // Prevent admin from banning themselves
    if (isSelf(req, req.params.id)) {
      return res.status(400).json({ message: 'You cannot ban yourself' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: true, bannedAt: new Date() },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Ban user error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.put('/users/:id/unban', auth, adminAuth, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: false, bannedAt: null },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Unban user error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.put('/users/:id/make-admin', auth, adminAuth, async (req, res) => {
  try {
    // Prevent changing own admin status (optional)
    if (isSelf(req, req.params.id)) {
      return res.status(400).json({ message: 'You cannot change your own admin status' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: 'admin', isAdmin: true },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Make admin error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.put('/users/:id/remove-admin', auth, adminAuth, async (req, res) => {
  try {
    // Prevent removing own admin status
    if (isSelf(req, req.params.id)) {
      return res.status(400).json({ message: 'You cannot remove your own admin status' });
    }
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: 'user', isAdmin: false },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error('Remove admin error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== COMMENT MANAGEMENT ==========
router.get('/comments', auth, adminAuth, async (req, res) => {
  try {
    // FIXED: Use correct field names 'user' and 'project'
    const comments = await Comment.find()
      .populate('user', 'name email profileImage')  // FIXED: 'user' instead of 'author'
      .populate('project', 'title')                 // FIXED: 'project' instead of 'post'
      .sort('-createdAt');
    res.json(comments);
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.delete('/comments/:id', auth, adminAuth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    // Also delete replies
    await Comment.deleteMany({ parentComment: req.params.id });
    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== MESSAGE MANAGEMENT ==========
router.get('/messages', auth, adminAuth, async (req, res) => {
  try {
    const messages = await Message.find()
      .populate('user', 'name email profileImage')
      .sort('-createdAt');
    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.delete('/messages/:id', auth, adminAuth, async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: error.message });
  }
});

router.put('/messages/:id/read', auth, adminAuth, async (req, res) => {
  try {
    const message = await Message.findByIdAndUpdate(
      req.params.id,
      { isRead: true, readAt: new Date() },
      { new: true }
    );
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    res.json(message);
  } catch (error) {
    console.error('Mark message read error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;