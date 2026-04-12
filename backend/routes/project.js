const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const User = require('../models/User');
const Comment = require('../models/Comment');
const auth = require('../middleware/auth');

// ========== GET POSTS BY USER ID ==========
router.get('/user/:userId', async (req, res) => {
  console.log('Fetching posts for user:', req.params.userId);
  try {
    const posts = await Project.find({ user: req.params.userId })
      .populate('user', 'name email profileImage')
      .sort('-createdAt');
    console.log(`Found ${posts.length} posts for user ${req.params.userId}`);
    res.json(posts);
  } catch (error) {
    console.error('Error fetching user posts:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== GET COMMENTS FOR A PROJECT ==========
router.get('/:id/comments', async (req, res) => {
  console.log('GET /:id/comments - Project ID:', req.params.id);
  try {
    // FIXED: Use correct field names 'user' and 'project'
    const comments = await Comment.find({ 
      project: req.params.id,  // FIXED: 'project' instead of 'post'
      parentComment: null 
    })
      .populate('user', 'name email profileImage')  // FIXED: 'user' instead of 'author'
      .sort('-createdAt');
    
    console.log(`Found ${comments.length} comments for project ${req.params.id}`);
    res.json(comments);
  } catch (error) {
    console.error('GET comments error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== GET ALL PROJECTS ==========
router.get('/', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('user', 'name email profileImage')
      .sort('-createdAt');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ========== GET SINGLE PROJECT ==========
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('user', 'name email profileImage');
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    
    // FIXED: Use correct field names
    const comments = await Comment.find({ 
      project: req.params.id,  // FIXED: 'project' instead of 'post'
      parentComment: null 
    })
      .populate('user', 'name email profileImage')  // FIXED: 'user' instead of 'author'
      .sort('-createdAt');
    
    res.json({ ...project.toObject(), comments });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ========== CREATE PROJECT ==========
router.post('/', auth, async (req, res) => {
  console.log('=== CREATE POST DEBUG ===');
  console.log('1. User from token - ID:', req.user.id);
  console.log('2. User from token - Name:', req.user.name);
  console.log('3. User from token - Email:', req.user.email);
  console.log('4. Request body:', req.body);
  console.log('5. Image URL received:', req.body.imageUrl);
  
  try {
    const { title, description, content, url, github, imageUrl } = req.body;
    
    if (!title || !description) {
      return res.status(400).json({ message: 'Title and description are required' });
    }
    
    const actualUser = await User.findById(req.user.id);
    console.log('6. User found in DB:', actualUser ? { 
      id: actualUser._id, 
      name: actualUser.name,
      email: actualUser.email 
    } : '❌ USER NOT FOUND IN DATABASE');
    
    if (!actualUser) {
      return res.status(401).json({ message: 'User not found. Please login again.' });
    }
    
    const project = await Project.create({
      title,
      description,
      content: content || description,  // Use description as content if not provided
      url,
      github,
      imageUrl: imageUrl || '',
      user: req.user.id
    });
    
    console.log('7. Project created with imageUrl:', project.imageUrl);
    
    const populatedProject = await Project.findById(project._id)
      .populate('user', 'name email profileImage');
    
    console.log('8. Returning project with imageUrl:', populatedProject.imageUrl);
    console.log('9. Returning project with user name:', populatedProject.user?.name);
    
    res.status(201).json(populatedProject);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== UPDATE PROJECT ==========
router.put('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    if (project.user.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const updated = await Project.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      { new: true, runValidators: true }
    ).populate('user', 'name email profileImage');
    
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ========== DELETE PROJECT ==========
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    if (project.user.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await project.deleteOne();
    // FIXED: Use correct field name 'project'
    await Comment.deleteMany({ project: req.params.id });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ========== LIKE PROJECT ==========
router.post('/:id/like', auth, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    
    const likeIndex = project.likes.indexOf(req.user.id);
    if (likeIndex === -1) {
      project.likes.push(req.user.id);
    } else {
      project.likes.splice(likeIndex, 1);
    }
    
    await project.save();
    res.json({ likes: project.likes, likeCount: project.likes.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ========== ADD COMMENT ==========
router.post('/:id/comments', auth, async (req, res) => {
  console.log('=== ADD COMMENT DEBUG ===');
  console.log('Project ID:', req.params.id);
  console.log('User ID:', req.user.id);
  console.log('Content:', req.body.content);
  
  try {
    const { content } = req.body;
    
    if (!content || content.trim() === '') {
      console.log('Error: Empty content');
      return res.status(400).json({ message: 'Comment content is required' });
    }
    
    const project = await Project.findById(req.params.id);
    if (!project) {
      console.log('Error: Project not found:', req.params.id);
      return res.status(404).json({ message: 'Project not found' });
    }
    
    console.log('Project found:', project.title);
    
    // FIXED: Use correct field names 'user' and 'project'
    const comment = await Comment.create({
      content,
      user: req.user.id,      // FIXED: 'user' instead of 'author'
      project: req.params.id  // FIXED: 'project' instead of 'post'
    });
    
    console.log('Comment created with ID:', comment._id);
    
    const populatedComment = await comment.populate('user', 'name email profileImage');
    console.log('Populated comment:', populatedComment);
    
    res.status(201).json(populatedComment);
  } catch (error) {
    console.error('Add comment error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== DELETE COMMENT ==========
router.delete('/:id/comments/:commentId', auth, async (req, res) => {
  console.log('DELETE comment - Comment ID:', req.params.commentId);
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) {
      console.log('Comment not found');
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    // FIXED: Use 'user' field
    if (comment.user.toString() !== req.user.id && !req.user.isAdmin) {
      console.log('Unauthorized delete attempt');
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    // Also delete replies
    await Comment.deleteMany({ parentComment: req.params.commentId });
    await comment.deleteOne();
    console.log('Comment deleted successfully');
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== LIKE COMMENT ==========
router.post('/:id/comments/:commentId/like', auth, async (req, res) => {
  console.log('LIKE comment - Comment ID:', req.params.commentId);
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });
    
    const likeIndex = comment.likes.indexOf(req.user.id);
    if (likeIndex === -1) {
      comment.likes.push(req.user.id);
      console.log('User liked comment');
    } else {
      comment.likes.splice(likeIndex, 1);
      console.log('User unliked comment');
    }
    
    await comment.save();
    res.json({ likes: comment.likes, likeCount: comment.likes.length });
  } catch (error) {
    console.error('Like comment error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== ADD REPLY ==========
router.post('/:id/comments/:commentId/replies', auth, async (req, res) => {
  console.log('=== ADD REPLY DEBUG ===');
  console.log('Parent Comment ID:', req.params.commentId);
  console.log('User ID:', req.user.id);
  console.log('Reply Content:', req.body.content);
  
  try {
    const { content } = req.body;
    
    if (!content || content.trim() === '') {
      return res.status(400).json({ message: 'Reply content is required' });
    }
    
    const parentComment = await Comment.findById(req.params.commentId);
    if (!parentComment) {
      console.log('Parent comment not found');
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    // FIXED: Use correct field names
    const reply = await Comment.create({
      content,
      user: req.user.id,           // FIXED: 'user' instead of 'author'
      project: req.params.id,      // FIXED: 'project' instead of 'post'
      parentComment: req.params.commentId
    });
    
    console.log('Reply created with ID:', reply._id);
    
    const populatedReply = await reply.populate('user', 'name email profileImage');
    console.log('Populated reply:', populatedReply);
    
    res.status(201).json(populatedReply);
  } catch (error) {
    console.error('Add reply error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;