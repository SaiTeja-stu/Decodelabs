import express from "express";
import handler from "./api/index.js";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to allow CORS (Cross-Origin Resource Sharing)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
  // Handle preflight OPTIONS requests
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

// Middleware to parse JSON and urlencoded request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Add more routes
app.get("/api/test", (req, res) => {
  res.json({ message: "Test route working" });
});

// Create POST API
app.post("/api/submit", (req, res) => {
  const data = req.body;
  console.log("Form Submission Data received:", data);

  res.json({
    success: true,
    message: "Form submitted successfully"
  });
});

// Mount the existing API handler on the /api route
app.all("/api", handler);

// Fallback for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found. Did you mean to request /api?`,
    data: {}
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running locally at http://localhost:${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}/api`);
});
