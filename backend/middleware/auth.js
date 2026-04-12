const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    // Only log in development mode
    if (process.env.NODE_ENV !== 'production') {
      console.log('=== AUTH MIDDLEWARE DEBUG ===');
      console.log('Authorization header present:', !!authHeader);
    }
    
    if (!authHeader) {
      if (process.env.NODE_ENV !== 'production') {
        console.log('❌ No authorization header');
      }
      return res.status(401).json({ message: 'No token provided' });
    }
    
    if (!authHeader.startsWith('Bearer ')) {
      if (process.env.NODE_ENV !== 'production') {
        console.log('❌ Invalid token format - missing Bearer prefix');
      }
      return res.status(401).json({ message: 'Invalid token format' });
    }
    
    const token = authHeader.split(' ')[1];
    
    if (process.env.NODE_ENV !== 'production') {
      console.log('Token received:', token.substring(0, 50) + '...');
    }
    
    // FIXED: No hardcoded fallback - use environment variable
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      console.error('❌ JWT_SECRET is not defined in environment variables');
      return res.status(500).json({ message: 'Server configuration error' });
    }
    
    const decoded = jwt.verify(token, jwtSecret);
    
    if (process.env.NODE_ENV !== 'production') {
      console.log('✅ Token verified, decoded:', {
        id: decoded.id,
        email: decoded.email,
        name: decoded.name,
        role: decoded.role,
        isAdmin: decoded.isAdmin
      });
    }
    
    req.user = {
      id: decoded.id,
      email: decoded.email,
      name: decoded.name,
      profileImage: decoded.profileImage || '',
      role: decoded.role || (decoded.isAdmin ? 'admin' : 'user'),
      isAdmin: decoded.isAdmin === true
    };
    
    if (process.env.NODE_ENV !== 'production') {
      console.log('✅ Auth successful - req.user set');
    }
    
    next();
  } catch (error) {
    console.error('❌ Auth error:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    res.status(401).json({ message: 'Authentication failed' });
  }
};