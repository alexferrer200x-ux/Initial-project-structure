const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Project = require('../models/Project');
const auth = require('../middleware/auth');
const bcrypt = require('bcryptjs');

// Helper functions
function isValidEmail(email) {
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegex.test(email);
}

function isValidName(name) {
  return name && name.length >= 2 && name.length <= 50;
}

function isValidPassword(password) {
  if (password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters' };
  }
  // Optional: Add more rules
  // if (!/[A-Z]/.test(password)) return { isValid: false, message: 'Password must contain at least one uppercase letter' };
  // if (!/[0-9]/.test(password)) return { isValid: false, message: 'Password must contain at least one number' };
  return { isValid: true };
}

// GET current user profile (requires auth)
router.get('/profile', auth, async (req, res) => {
  try {
    console.log('📡 GET /api/users/profile:', req.user.id);
    
    const user = await User.findById(req.user.id)
      .select('-password -__v')
      .lean();
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const postCount = await Project.countDocuments({ user: req.user.id });
    
    res.json({
      ...user,
      profileImage: user.profileImage || '',
      postCount,
      isOwnProfile: true
    });
  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE user profile (name, email)
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, email } = req.body;
    console.log('📡 PUT /api/users/profile:', req.user.id, { name, email });
    
    // Validate name
    if (name && !isValidName(name)) {
      return res.status(400).json({ message: 'Name must be between 2 and 50 characters' });
    }
    
    // Validate email
    if (email && !isValidEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }
    
    // Check if email is already taken by another user
    if (email) {
      const existingUser = await User.findOne({ email, _id: { $ne: req.user.id } });
      if (existingUser) {
        return res.status(400).json({ message: 'Email already in use' });
      }
    }
    
    const result = await User.updateOne(
      { _id: req.user.id },
      { $set: { name, email } }
    );
    
    if (result.matchedCount === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const user = await User.findById(req.user.id).select('-password');
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      profileImage: user.profileImage || '',
      role: user.role,
      isAdmin: user.isAdmin
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE user profile image
router.put('/profile-image', auth, async (req, res) => {
  console.log('=== PROFILE IMAGE UPDATE START ===');
  console.log('1. User ID from token:', req.user?.id);
  console.log('2. Request body:', req.body);
  
  try {
    const { imageUrl } = req.body;
    
    if (!imageUrl) {
      console.log('3. ERROR: No imageUrl provided');
      return res.status(400).json({ message: 'Image URL is required' });
    }
    
    console.log('4. Image URL received:', imageUrl);
    
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { profileImage: imageUrl },
      { new: true, runValidators: false }
    ).select('-password');
    
    if (!user) {
      console.log('6. ERROR: User not found');
      return res.status(404).json({ message: 'User not found' });
    }
    
    console.log('7. User found and updated:', user.name);
    console.log('8. New profileImage:', user.profileImage);
    
    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      profileImage: user.profileImage,
      role: user.role,
      isAdmin: user.isAdmin
    });
  } catch (error) {
    console.error('=== ERROR IN PROFILE IMAGE UPDATE ===');
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// UPDATE user password
router.put('/password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    console.log('📡 PUT /api/users/password:', req.user.id);
    
    // Validate new password
    const passwordValidation = isValidPassword(newPassword);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ message: passwordValidation.message });
    }
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }
    
    // Manually hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);
    user.password = hashedPassword;
    await user.save();
    
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Password update error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET public user profile by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('name email profileImage role createdAt')
      .lean();
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    const postCount = await Project.countDocuments({ user: req.params.id });
    
    res.json({
      ...user,
      profileImage: user.profileImage || '',
      postCount,
      isOwnProfile: false
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;