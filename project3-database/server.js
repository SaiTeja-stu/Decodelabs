const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');

// Load environment variables from .env file
dotenv.config();

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();

// Body parser middleware to handle JSON payloads
app.use(express.json());

// Mount User Routes
// The routes file defines path matching relative to '/' and '/:id'.
// Mount them at '/users' so the endpoints match POST /users, GET /users, PUT /users/:id, DELETE /users/:id
app.use('/users', userRoutes);

// Basic route to check server status
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to the Project 3: Database Integration CRUD API!',
    data: null
  });
});

// Fallback for Page/Route Not Found (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    data: null
  });
});

// Define server port (default to 5000 if not specified in .env)
const PORT = process.env.PORT || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`Server running in development mode on port ${PORT}`);
  console.log(`Press Ctrl+C to stop the server`);
});
