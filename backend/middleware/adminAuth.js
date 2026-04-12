const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    // Quick token check (no DB hit)
    if (!req.user?.isAdmin && req.user?.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    // Verify user still exists and is admin in DB
    const user = await User.findById(req.user.id).select('isAdmin role');
    
    if (!user || (!user.isAdmin && user.role !== 'admin')) {
      return res.status(403).json({ message: 'Admin access required' });
    }
    
    // Attach full user for admin routes
    req.adminUser = user;
    next();
  } catch (error) {
    console.error('Admin middleware error:', error.message);
    res.status(500).json({ message: 'Server error' });
  }
};