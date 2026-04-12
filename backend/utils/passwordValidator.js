const validatePassword = (password) => {
  const errors = [];
  
  // Length checks
  if (!password || password.length === 0) {
    errors.push('Password is required');
    return { isValid: false, errors };
  }
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (password.length > 128) {
    errors.push('Password must be less than 128 characters long');
  }
  
  // Character requirements
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Password must contain at least one special character (!@#$%^&* etc.)');
  }
  
  // Common password blacklist
  const commonPasswords = [
    'password123', 'admin123', 'qwerty123', '12345678', 
    'abcdefgh', 'password', 'admin', 'letmein123',
    'welcome123', 'test1234', 'abc12345'
  ];
  
  if (commonPasswords.includes(password.toLowerCase())) {
    errors.push('Password is too common. Please choose a more secure password');
  }
  
  // Sequential/repeated characters (optional)
  if (/(.)\1{3,}/.test(password)) {
    errors.push('Password should not contain repeated characters (e.g., "aaaa")');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

module.exports = validatePassword;