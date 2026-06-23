/**
 * Serverless Function handler for Vercel.
 * This file serves as the main entry point for the backend API.
 */

const fs = require('fs');
const path = require('path');

// In-memory fallback if file system is read-only in serverless environment
let inMemoryEstimates = [];

const ESTIMATES_FILE = path.join('/tmp', 'estimates.json');

function getEstimates() {
  try {
    if (fs.existsSync(ESTIMATES_FILE)) {
      const data = fs.readFileSync(ESTIMATES_FILE, 'utf8');
      return JSON.parse(data || '[]');
    }
  } catch (err) {
    console.error("Error reading estimates from /tmp:", err.message);
  }
  
  if (inMemoryEstimates.length === 0) {
    // Seed with mock data
    inMemoryEstimates = [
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
        createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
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
        createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString()
      }
    ];
    try {
      fs.writeFileSync(ESTIMATES_FILE, JSON.stringify(inMemoryEstimates, null, 2), 'utf8');
    } catch (e) {
      // Ignore if /tmp is not writable
    }
  }
  return inMemoryEstimates;
}

function saveEstimates(estimates) {
  inMemoryEstimates = estimates;
  try {
    fs.writeFileSync(ESTIMATES_FILE, JSON.stringify(estimates, null, 2), 'utf8');
  } catch (err) {
    console.error("Error writing estimates file in /tmp:", err.message);
  }
}

module.exports = async function handler(req, res) {
  // Add CORS headers to allow requests from any frontend origin
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization"
  );

  // Handle preflight OPTIONS request (CORS handshake)
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Parse path
  const url = req.url || '';
  const isSubmitPath = url.includes('/submit');
  const isEstimatesPath = url.includes('/estimates');

  try {
    // Helper to ensure the request body is parsed
    let body = req.body;
    if (body && typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch (err) {
        return res.status(400).json({
          success: false,
          message: "Invalid JSON format in request body",
          data: {}
        });
      }
    }

    // 1. GET /api/estimates - Retrieve list of estimates
    if (req.method === "GET" && isEstimatesPath) {
      const estimates = getEstimates();
      const sorted = [...estimates].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return res.status(200).json({
        success: true,
        data: sorted
      });
    }

    // 2. GET /api - Health check or base welcome endpoint
    if (req.method === "GET" && !isEstimatesPath && !isSubmitPath) {
      return res.status(200).json({
        success: true,
        message: "Decodelabs Engine API is running (Serverless Mode)",
        data: {
          status: "online",
          version: "1.0.0",
          environment: process.env.NODE_ENV || "development",
          timestamp: new Date().toISOString()
        }
      });
    }

    // 3. POST /api/submit - Accept and validate new estimate data
    if (req.method === "POST" && isSubmitPath) {
      const { name, email, projectType, pages, timelineWeeks, addons, estimatedPrice } = body || {};

      // Validation
      if (!name || typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Validation Error: 'name' is required and must not be empty.",
          data: {}
        });
      }

      if (!email || typeof email !== "string" || email.trim() === "") {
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

      return res.status(201).json({
        success: true,
        message: "Estimate locked successfully!",
        data: newEstimate
      });
    }

    // 4. Fallback/Page not found
    return res.status(404).json({
      success: false,
      message: `Route not found for ${req.method} ${url}`,
      data: {}
    });

  } catch (error) {
    console.error("Internal Server Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      data: {
        error: error.message
      }
    });
  }
};
