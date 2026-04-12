const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const PasswordReset = require('../models/PasswordReset');
const { sendPasswordResetEmail, sendVerificationEmail } = require('../utils/emailService');
const validatePassword = require('../utils/passwordValidator');

// ========== REGISTER ROUTE ==========
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    console.log('📝 Register attempt:', { name, email });
    
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    
    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ 
        message: 'Password requirements not met',
        errors: passwordValidation.errors 
      });
    }
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }
    
    // Hash password manually
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'user',
      isAdmin: email === 'admin@test.com',
      profileImage: '',
      emailVerified: false,
      verificationToken: verificationToken,
      verificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      loginAttempts: 0,
      lockUntil: null
    });
    
    console.log('✅ User created:', { id: user._id, name: user.name });
    
    // Send verification email (don't await - send in background)
    const frontendUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173';
    const verifyUrl = `${frontendUrl}/verify-email/${verificationToken}`;
    sendVerificationEmail(user.email, verifyUrl, user.name).catch(err => 
      console.error('Failed to send verification email:', err)
    );
    
    // FIXED: No hardcoded fallback - use environment variable
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }
    
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email, 
        name: user.name,
        profileImage: user.profileImage,
        role: user.role, 
        isAdmin: user.isAdmin 
      },
      jwtSecret,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
    
    res.status(201).json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage,
        role: user.role,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('❌ Register error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ message: 'User already exists' });
    }
    res.status(500).json({ message: error.message });
  }
});

// ========== LOGIN ROUTE (with account lockout) ==========
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    console.log('🔐 Login attempt:', email);
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Check if account is locked
    if (user.isLocked && user.isLocked()) {
      const remainingMinutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
      return res.status(403).json({ 
        message: `Account locked. Please try again in ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}.`
      });
    }
    
    if (user.isBanned) {
      return res.status(403).json({ message: 'Your account has been banned' });
    }
    
    const isValid = await user.comparePassword(password);
    
    if (!isValid) {
      // Increment login attempts
      user.loginAttempts = (user.loginAttempts || 0) + 1;
      
      // Lock after 5 failed attempts
      if (user.loginAttempts >= 5) {
        user.lockUntil = Date.now() + 3 * 60 * 1000; // 3 minutes
        await user.save();
        return res.status(403).json({ 
          message: 'Too many failed attempts. Account locked for 3 minutes.'
        });
      }
      
      await user.save();
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    // Reset login attempts on successful login
    user.loginAttempts = 0;
    user.lockUntil = null;
    await user.save();
    
    console.log('✅ Login successful:', { id: user._id, name: user.name });
    
    // FIXED: No hardcoded fallback
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('JWT_SECRET is not defined in environment variables');
    }
    
    const token = jwt.sign(
      { 
        id: user._id, 
        email: user.email, 
        name: user.name,
        profileImage: user.profileImage || '',
        role: user.role, 
        isAdmin: user.isAdmin 
      },
      jwtSecret,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
    
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        profileImage: user.profileImage || '',
        role: user.role,
        isAdmin: user.isAdmin
      }
    });
  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({ message: error.message });
  }
});

// ========== FORGOT PASSWORD ==========
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }
    
    // Always return same message for security
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.json({ message: 'If an account exists, a reset link has been sent.' });
    }
    
    // Generate token
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    
    // Save to database
    await PasswordReset.create({ userId: user._id, token, expiresAt });
    
    // Send email
    const frontendUrl = process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${frontendUrl}/reset-password/${token}`;
    await sendPasswordResetEmail(user.email, resetUrl, user.name);
    
    res.json({ message: 'If an account exists, a reset link has been sent.' });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ========== RESET PASSWORD ==========
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;
    
    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }
    
    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ 
        message: 'Password requirements not met',
        errors: passwordValidation.errors 
      });
    }
    
    const resetRecord = await PasswordReset.findOne({ 
      token, 
      used: false,
      expiresAt: { $gt: new Date() }
    });
    
    if (!resetRecord) {
      return res.status(400).json({ message: 'Invalid or expired reset link' });
    }
    
    const user = await User.findById(resetRecord.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    user.password = hashedPassword;
    await user.save();
    
    resetRecord.used = true;
    await resetRecord.save();
    
    res.json({ message: 'Password reset successful. Please login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

// ========== VERIFY EMAIL ==========
router.get('/verify-email/:token', async (req, res) => {
  try {
    const { token } = req.params;
    
    const user = await User.findOne({ 
      verificationToken: token,
      verificationExpires: { $gt: new Date() }
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification link' });
    }
    
    user.emailVerified = true;
    user.verificationToken = null;
    user.verificationExpires = null;
    await user.save();
    
    res.json({ message: 'Email verified successfully. You can now login.' });
  } catch (error) {
    console.error('Verify email error:', error);
    res.status(500).json({ message: 'Server error. Please try again.' });
  }
});

module.exports = router;