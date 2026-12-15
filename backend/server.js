/**
 * MealMate Server
 * Entry point for Node.js / Express backend application.
 * Full-stack MERN-style architecture with MySQL, JWT authentication, and security middleware.
 */
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const dotenv = require('dotenv');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Load environment variables before importing configuration
dotenv.config();

const { testConnection } = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const profileRoutes = require('./routes/profileRoutes');
const recipeRoutes = require('./routes/recipeRoutes');
const mealPlanRoutes = require('./routes/mealPlanRoutes');
const cookingRoutes = require('./routes/cookingRoutes');
const groceryRoutes = require('./routes/groceryRoutes');
const budgetRoutes = require('./routes/budgetRoutes');
const expenseRoutes = require('./routes/expenseRoutes');
const recommendationRoutes = require('./routes/recommendationRoutes');
const healthRoutes = require('./routes/healthRoutes');
const nutritionRoutes = require('./routes/nutritionRoutes');
const healthTipsRoutes = require('./routes/healthTipsRoutes');
const adminRoutes = require('./routes/adminRoutes');
const smartAssistantRoutes = require('./routes/smartAssistantRoutes');
const { bootstrapAdmin } = require('./scripts/bootstrap_admin');

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// ==============================================================
// Security Middlewares
// ==============================================================

// 1. Helmet: Sets essential HTTP response security headers
app.use(helmet());

// 2. CORS Configuration: explicitly allow frontend origin and credentials (cookies)
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true, // Required for setting and receiving HTTP-only cookies across origins
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 3. Rate Limiting on authentication endpoints to prevent brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Allow up to 100 requests per 15 minutes per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests from this IP address. Please try again after 15 minutes.',
  },
});

// ==============================================================
// Body & Cookie Parsing Middlewares
// ==============================================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ==============================================================
// Health Check Endpoint
// ==============================================================
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    app: 'MealMate API',
    module: 'Day 1 - Authentication',
    timestamp: new Date().toISOString(),
  });
});

// ==============================================================
// API Routes
// ==============================================================
app.use('/api/auth', authLimiter, authRoutes);

// Profile routes
app.use('/api/profile', profileRoutes);

// Recipe routes
app.use('/api/recipes', recipeRoutes);

// Meal Plan routes (Day 4)
app.use('/api/meal-plans', mealPlanRoutes);

// Cooking Assistant routes (Day 5)
app.use('/api/cooking', cookingRoutes);

// Smart Grocery List routes (Day 6)
app.use('/api/grocery', groceryRoutes);

// Smart Food Budget & Expense routes (Day 7)
app.use('/api/budget', budgetRoutes);
app.use('/api/expenses', expenseRoutes);

// Ingredient-Based Recipe Recommendations (Day 8)
app.use('/api/recommendations', recommendationRoutes);

// Personalized Health Dashboard & Activity Tracking (Day 9)
app.use('/api/health', healthRoutes);

// Advanced Nutrition Management (Day 10)
app.use('/api/nutrition', nutritionRoutes);

// Personalized Health Tips & Smart Recommendations (Day 11)
app.use('/api/health-tips', healthTipsRoutes);

// Dedicated Admin Portal & Activity Tracking
app.use('/api/admin', adminRoutes);

// MealMate Smart Nutrition Assistant (Hybrid AI + MySQL Chatbot)
app.use('/api/assistant', smartAssistantRoutes);

// ==============================================================
// 404 & Centralized Error Handling Middlewares
// ==============================================================
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((err, req, res, next) => {
  console.error('[Global Error Handler]:', err.stack || err);

  const statusCode = err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error. Please try again later.',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

// ==============================================================
// Server Bootstrap
// ==============================================================
const startServer = async () => {
  console.log('==================================================');
  console.log(' MealMate Backend Server - Day 1 Auth Module');
  console.log('==================================================');

  // Verify database connectivity
  await testConnection();

  // Ensure Admin account is bootstrapped from environment variables
  try {
    await bootstrapAdmin();
  } catch (adminErr) {
    console.warn('[Server] Admin bootstrap warning:', adminErr.message);
  }

  app.listen(PORT, () => {
    console.log(`[Server] MealMate backend listening on http://localhost:${PORT}`);
    console.log(`[Server] CORS configured for frontend at: ${CLIENT_URL}`);
    console.log('==================================================');
  });
};

// Start the server if not imported by test runner
if (require.main === module) {
  startServer();
}

module.exports = app;
