const nodemailer = require('nodemailer');

// Smart transporter
const createTransporter = () => {
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const transporter = createTransporter();

// Rate limiting
const emailRateLimit = new Map();

const checkRateLimit = (email) => {
  const now = Date.now();
  const lastSent = emailRateLimit.get(email);
  
  if (lastSent && (now - lastSent) < 60000) {
    return false;
  }
  
  emailRateLimit.set(email, now);
  return true;
};

const sendEmail = async (to, subject, html) => {
  // Don't send real emails in development
  if (process.env.NODE_ENV !== 'production') {
    console.log('📧 DEV MODE - Email would be sent:');
    console.log('   To:', to);
    console.log('   Subject:', subject);
    return { success: true, devMode: true };
  }
  
  try {
    await transporter.sendMail({
      from: `"Curious Minds" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html
    });
    return { success: true };
  } catch (error) {
    console.error('Email error:', error.message);
    return { success: false, error: error.message };
  }
};

// Password Reset Email
const sendPasswordResetEmail = async (email, resetUrl, name) => {
  // Check rate limit
  if (!checkRateLimit(email)) {
    return { success: false, error: 'Too many requests. Please wait.' };
  }
  
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #4F46E5;">Reset Your Password</h2>
      <p>Hello ${name},</p>
      <p>You requested to reset your password. Click the button below to proceed:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 8px;">Reset Password</a>
      </div>
      <p>This link expires in <strong>1 hour</strong>.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <hr style="margin: 20px 0;" />
      <p style="font-size: 12px; color: #666;">Curious Minds Blog</p>
    </div>
  `;
  return sendEmail(email, 'Reset Your Password', html);
};

// Email Verification
const sendVerificationEmail = async (email, verifyUrl, name) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
      <h2 style="color: #4F46E5;">Verify Your Email</h2>
      <p>Hello ${name},</p>
      <p>Welcome to Curious Minds! Please verify your email address by clicking the button below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${verifyUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 8px;">Verify Email</a>
      </div>
      <p>This link expires in <strong>24 hours</strong>.</p>
      <p>If you didn't create an account, please ignore this email.</p>
      <hr style="margin: 20px 0;" />
      <p style="font-size: 12px; color: #666;">Curious Minds Blog</p>
    </div>
  `;
  return sendEmail(email, 'Verify Your Email', html);
};

module.exports = { sendPasswordResetEmail, sendVerificationEmail };