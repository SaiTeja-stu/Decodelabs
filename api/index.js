/**
 * Serverless Function handler for Vercel.
 * This file serves as the main entry point for the backend API.
 * 
 * Folder Structure:
 * project2-backend/
 *  ├── api/
 *  │    └── index.js
 *  ├── package.json
 *  └── vercel.json
 */

export default async function handler(req, res) {
  // Add CORS headers to allow requests from any frontend origin (especially useful for testing)
  res.setHeader("Access-Control-Allow-Credentials", true);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  // Handle preflight OPTIONS request (CORS handshake)
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    // Helper to ensure the request body is parsed (in case it is received as a string)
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

    // 1. GET /api - Health check or base welcome endpoint
    if (req.method === "GET") {
      return res.status(200).json({
        success: true,
        message: "API is working",
        data: {
          timestamp: new Date().toISOString(),
          environment: process.env.NODE_ENV || "development"
        }
      });
    }

    // 2. POST /api - Accept and validate new resource data
    if (req.method === "POST") {
      const { name, email } = body || {};

      // Validation: checking if name and email are provided and not empty strings
      if (!name || typeof name !== "string" || name.trim() === "" ||
          !email || typeof email !== "string" || email.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Validation Error: 'name' and 'email' are required fields and must not be empty.",
          data: {}
        });
      }

      // Basic email pattern validation (bonus check)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({
          success: false,
          message: "Validation Error: Please provide a valid email address.",
          data: {}
        });
      }

      return res.status(200).json({
        success: true,
        message: "Data received successfully",
        data: {
          name: name.trim(),
          email: email.trim()
        }
      });
    }

    // 3. PUT /api - Support updating resource data (Bonus)
    if (req.method === "PUT") {
      const { id, name, email } = body || {};

      // Validation: checking for presence and non-emptiness
      if (!id || String(id).trim() === "" ||
          !name || typeof name !== "string" || name.trim() === "" ||
          !email || typeof email !== "string" || email.trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Validation Error: 'id', 'name', and 'email' are all required fields for updating.",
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

      return res.status(200).json({
        success: true,
        message: "Data updated successfully",
        data: {
          id: String(id).trim(),
          name: name.trim(),
          email: email.trim()
        }
      });
    }

    // 4. DELETE /api - Support deleting resource data (Bonus)
    if (req.method === "DELETE") {
      // Allow id to be passed via query parameter (GET/DELETE standard) or request body
      const id = req.query.id || (body && body.id);

      // Validation: check that ID exists and is not empty
      if (!id || String(id).trim() === "") {
        return res.status(400).json({
          success: false,
          message: "Validation Error: 'id' parameter is required for deletion.",
          data: {}
        });
      }

      return res.status(200).json({
        success: true,
        message: "Data deleted successfully",
        data: {
          id: String(id).trim()
        }
      });
    }

    // 5. Catch-all for unsupported methods
    return res.status(405).json({
      success: false,
      message: `Method ${req.method} not allowed`,
      data: {}
    });

  } catch (error) {
    // Proper error handling for unexpected runtime exceptions
    console.error("Internal Server Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
      data: {
        error: error.message
      }
    });
  }
}
