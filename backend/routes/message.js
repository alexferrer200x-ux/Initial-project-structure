const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const User = require('../models/User');
const auth = require('../middleware/auth');

// ========== CREATE MESSAGE (Public - No Auth Required) ==========
router.post('/', async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;
    
    console.log('📝 New message received:', { name, email, subject });
    
    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ 
        message: 'All fields are required: name, email, subject, message' 
      });
    }
    
    // Validate email format
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }
    
    // Check if user exists (for logged-in users)
    let userId = null;
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      try {
        const jwt = require('jsonwebtoken');
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        if (decoded && decoded.id) {
          const user = await User.findById(decoded.id);
          if (user) {
            userId = user._id;
            console.log('Message from authenticated user:', user.email);
          }
        }
      } catch (err) {
        // Token invalid - still allow message as guest
        console.log('Invalid token, treating as guest message');
      }
    }
    
    // Create message
    const newMessage = await Message.create({
      user: userId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
      isRead: false
    });
    
    console.log('✅ Message saved with ID:', newMessage._id);
    
    // Optional: Send email notification to admin
    // await sendAdminNotification(newMessage);
    
    res.status(201).json({ 
      success: true, 
      message: 'Your message has been sent successfully! We will get back to you soon.' 
    });
  } catch (error) {
    console.error('Create message error:', error);
    res.status(500).json({ message: 'Failed to send message. Please try again.' });
  }
});

// ========== GET USER'S MESSAGES (Requires Auth) ==========
router.get('/', auth, async (req, res) => {
  try {
    const messages = await Message.find({ user: req.user.id })
      .sort('-createdAt');
    
    res.json(messages);
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== GET SINGLE MESSAGE (Requires Auth) ==========
router.get('/:id', auth, async (req, res) => {
  try {
    const message = await Message.findOne({
      _id: req.params.id,
      user: req.user.id
    });
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    // Mark as read when viewed
    if (!message.isRead) {
      message.isRead = true;
      message.readAt = new Date();
      await message.save();
    }
    
    res.json(message);
  } catch (error) {
    console.error('Get message error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== DELETE MESSAGE (Requires Auth) ==========
router.delete('/:id', auth, async (req, res) => {
  try {
    const message = await Message.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });
    
    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }
    
    res.json({ message: 'Message deleted successfully' });
  } catch (error) {
    console.error('Delete message error:', error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;