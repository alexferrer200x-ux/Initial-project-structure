// Load environment variables based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env';
require('dotenv').config({ path: envFile });

console.log(`📦 Loading environment from: ${envFile}`);
console.log(`🖥️  Running in ${process.env.NODE_ENV || 'development'} mode`);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');

const app = express();
const NODE_ENV = process.env.NODE_ENV || 'development';
const PORT = process.env.PORT || 3000;

// ========== SECURITY MIDDLEWARE ==========

// Helmet - Adds security headers
app.use(helmet());

// Dynamic CORS configuration for production
const allowedOrigins = NODE_ENV === 'production'
  ? process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : ['https://yourdomain.com']
  : ['http://localhost:5173', 'http://localhost:5174'];

// Apply CORS globally with proper configuration
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps or curl)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || NODE_ENV !== 'production') {
      return callback(null, true);
    } else {
      const msg = 'CORS policy for this site does not allow access from the specified Origin.';
      return callback(new Error(msg), false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept']
}));

// Handle preflight requests for all routes
app.options('*', cors());

// Parse JSON bodies with limit
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Prevent NoSQL injection
app.use(mongoSanitize());

// ========== RATE LIMITING ==========

// General API rate limiter
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', generalLimiter);

// Stricter limiter for authentication routes (only in production)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts per window
  skipSuccessfulRequests: true,
  message: 'Too many failed attempts. Please try again after 15 minutes.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply auth rate limiting only in production
if (NODE_ENV === 'production') {
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);
  app.use('/api/auth/forgot-password', authLimiter);
  app.use('/api/auth/reset-password/:token', authLimiter);
}

// ========== FILE UPLOAD SETUP ==========

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware to add CORS headers specifically for static files
app.use('/uploads', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// Serve uploaded images statically
app.use('/uploads', express.static(uploadsDir, {
  setHeaders: (res, filePath) => {
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    res.setHeader('Access-Control-Allow-Origin', '*');
  }
}));

// ========== ROUTES ==========
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/project'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/messages', require('./routes/message'));
app.use('/api/users', require('./routes/user'));
app.use('/api/upload', require('./routes/upload'));

// ========== HEALTH CHECK ENDPOINT ==========
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: NODE_ENV
  });
});

// ========== SERVE FRONTEND IN PRODUCTION ==========
if (NODE_ENV === 'production') {
  const frontendPath = path.join(__dirname, '../frontend/dist');
  if (fs.existsSync(frontendPath)) {
    app.use(express.static(frontendPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(frontendPath, 'index.html'));
    });
    console.log('✅ Frontend static files configured');
  } else {
    console.warn('⚠️ Frontend dist folder not found. Run `npm run build` in frontend directory.');
  }
}

// ========== ERROR HANDLING ==========

// Global error handler
app.use((err, req, res, next) => {
  console.error('Global error:', err);
  
  // Handle CORS errors
  if (err.message && err.message.includes('CORS')) {
    return res.status(403).json({ 
      message: 'CORS policy violation. Access denied.',
      error: NODE_ENV === 'development' ? err.message : undefined
    });
  }
  
  // Handle rate limit errors
  if (err.statusCode === 429) {
    return res.status(429).json({ message: err.message });
  }
  
  // Handle other errors (don't expose details in production)
  res.status(500).json({ 
    message: 'Internal server error',
    error: NODE_ENV === 'development' ? err.message : undefined
  });
});

// Handle 404 errors for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// ========== DATABASE CONNECTION ==========
const MONGODB_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/portfolio-api';

// Check for required environment variables in production
if (NODE_ENV === 'production') {
  const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];
  const missingVars = requiredEnvVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.error('❌ Missing required environment variables:', missingVars.join(', '));
    process.exit(1);
  }
}

mongoose.connect(MONGODB_URI)
.then(() => {
  console.log('✅ MongoDB connected');
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📦 Environment: ${NODE_ENV}`);
    console.log(`📍 CORS Allowed Origins: ${allowedOrigins.join(', ')}`);
    console.log(`📁 Routes:`);
    console.log(`   - /api/auth`);
    console.log(`   - /api/projects`);
    console.log(`   - /api/admin`);
    console.log(`   - /api/messages`);
    console.log(`   - /api/users`);
    console.log(`   - /api/upload`);
    console.log(`   - /uploads (static files)`);
    console.log(`   - /health (health check)`);
  });
})
.catch(err => {
  console.error('❌ MongoDB connection error:', err.message);
  process.exit(1);
});