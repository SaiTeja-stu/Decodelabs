const express = require('express');
const fs = require('fs');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;
const ESTIMATES_FILE = path.join(__dirname, 'estimates.json');

// Body parser middleware to handle JSON payloads
app.use(express.json());

// Custom CORS middleware to support any origin
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  res.setHeader("Access-Control-Allow-Credentials", "true");

  // Handle preflight OPTIONS request
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  next();
});

// Helper function to read estimates from file
function getEstimates() {
  try {
    if (!fs.existsSync(ESTIMATES_FILE)) {
      // Seed with some professional mock data so the UI doesn't look empty on fresh boot
      const initialSeed = [
        {
          id: "EST-4029",
          name: "Sarah Jenkins",
          email: "sarah.j@techstart.io",
          projectType: "fullstack",
          pages: 8,
          timelineWeeks: 6,
          addons: {
            authAndDatabase: true,
            seoOptimization: true,
            prioritySupport: false
          },
          estimatedPrice: "$8,500",
          createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString() // 45 mins ago
        },
        {
          id: "EST-8192",
          name: "Marcus Aurelius",
          email: "marcus@rome.net",
          projectType: "ai-app",
          pages: 12,
          timelineWeeks: 8,
          addons: {
            authAndDatabase: true,
            seoOptimization: false,
            prioritySupport: true
          },
          estimatedPrice: "$14,800",
          createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString() // 2 hours ago
        }
      ];
      fs.writeFileSync(ESTIMATES_FILE, JSON.stringify(initialSeed, null, 2), 'utf8');
      return initialSeed;
    }
    const data = fs.readFileSync(ESTIMATES_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (err) {
    console.error("Error reading estimates file, using empty array:", err.message);
    return [];
  }
}

// Helper function to save estimates to file
function saveEstimates(estimates) {
  try {
    fs.writeFileSync(ESTIMATES_FILE, JSON.stringify(estimates, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing estimates file:", err.message);
  }
}

// 1. GET /api - Connection check & Service status
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: "Decodelabs Engine API is running",
    data: {
      status: "online",
      version: "1.0.0",
      environment: process.env.NODE_ENV || "development",
      timestamp: new Date().toISOString()
    }
  });
});

// 2. GET /api/estimates - Retrieve list of estimates
app.get('/api/estimates', (req, res) => {
  try {
    const estimates = getEstimates();
    // Return sorted estimates: newest first
    const sorted = [...estimates].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.status(200).json({
      success: true,
      data: sorted
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch estimates",
      error: err.message
    });
  }
});

// 3. POST /api/submit - Submit and lock in a new estimate
app.post('/api/submit', (req, res) => {
  try {
    const { name, email, projectType, pages, timelineWeeks, addons, estimatedPrice } = req.body || {};

    // Validation
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: "Validation Error: 'name' is required and must not be empty.",
        data: {}
      });
    }

    if (!email || typeof email !== 'string' || email.trim() === '') {
      return res.status(400).json({
        success: false,
        message: "Validation Error: 'email' is required and must not be empty.",
        data: {}
      });
    }

    // Basic email pattern validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Validation Error: Please provide a valid email address.",
        data: {}
      });
    }

    // Generate unique ID
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const estimateId = `EST-${randomSuffix}`;

    const newEstimate = {
      id: estimateId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      projectType: projectType || 'frontend',
      pages: parseInt(pages) || 5,
      timelineWeeks: parseInt(timelineWeeks) || 6,
      addons: {
        authAndDatabase: !!(addons && addons.authAndDatabase),
        seoOptimization: !!(addons && addons.seoOptimization),
        prioritySupport: !!(addons && addons.prioritySupport)
      },
      estimatedPrice: estimatedPrice || "$2,000",
      createdAt: new Date().toISOString()
    };

    const currentEstimates = getEstimates();
    currentEstimates.push(newEstimate);
    saveEstimates(currentEstimates);

    res.status(201).json({
      success: true,
      message: "Estimate locked successfully!",
      data: newEstimate
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Internal Server Error while saving estimate",
      error: err.message
    });
  }
});

// Fallback for Page/Route Not Found (404)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found on Decodelabs API server.",
    data: {}
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Decodelabs API server running on port ${PORT}`);
  console.log(`Local checks: GET http://localhost:${PORT}/api`);
});
