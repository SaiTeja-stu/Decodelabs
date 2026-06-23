const http = require('http');

const PORT = 3000;
const BASE_URL = `http://localhost:${PORT}`;

// Helper to make HTTP requests using node's built-in http module
function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const dataString = body ? JSON.stringify(body) : '';
    
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(dataString)
      }
    };

    const req = http.request(options, (res) => {
      let responseBody = '';
      res.on('data', (chunk) => {
        responseBody += chunk;
      });
      res.on('end', () => {
        try {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            data: JSON.parse(responseBody || '{}')
          });
        } catch (e) {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            rawData: responseBody
          });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(dataString);
    }
    req.end();
  });
}

async function runTests() {
  console.log("=== Starting Decodelabs API Integration Tests ===");
  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // Test 1: GET /api
    console.log("\nTest 1: Health check endpoint (GET /api)");
    const res1 = await request('GET', '/api');
    assert(res1.statusCode === 200, "Response status should be 200");
    assert(res1.data.success === true, "success field should be true");
    assert(res1.data.data.status === 'online', "status should be 'online'");

    // Test 2: GET /api/estimates (Initial fetch)
    console.log("\nTest 2: Fetch estimates (GET /api/estimates)");
    const res2 = await request('GET', '/api/estimates');
    assert(res2.statusCode === 200, "Response status should be 200");
    assert(res2.data.success === true, "success field should be true");
    assert(Array.isArray(res2.data.data), "data should be an array");
    const initialCount = res2.data.data.length;

    // Test 3: POST /api/submit (Valid Submission)
    console.log("\nTest 3: Submit valid estimate (POST /api/submit)");
    const newEstimatePayload = {
      name: "John Doe",
      email: "john.doe@decode.com",
      projectType: "fullstack",
      pages: 10,
      timelineWeeks: 5,
      addons: {
        authAndDatabase: true,
        seoOptimization: true,
        prioritySupport: false
      },
      estimatedPrice: "$7,800"
    };
    const res3 = await request('POST', '/api/submit', newEstimatePayload);
    assert(res3.statusCode === 201, "Response status should be 201 Created");
    assert(res3.data.success === true, "success field should be true");
    assert(res3.data.data.id.startsWith('EST-'), "Should generate a valid estimate ID starting with 'EST-'");
    assert(res3.data.data.name === "John Doe", "name should match payload");
    assert(res3.data.data.email === "john.doe@decode.com", "email should match payload");

    // Test 4: POST /api/submit (Validation Error - Missing Name)
    console.log("\nTest 4: Submit estimate with missing name (POST /api/submit)");
    const badPayload1 = {
      email: "bad@decode.com"
    };
    const res4 = await request('POST', '/api/submit', badPayload1);
    assert(res4.statusCode === 400, "Response status should be 400 Bad Request");
    assert(res4.data.success === false, "success field should be false");
    assert(res4.data.message.includes("name' is required"), "Error message should mention 'name' is required");

    // Test 5: POST /api/submit (Validation Error - Invalid Email)
    console.log("\nTest 5: Submit estimate with invalid email format (POST /api/submit)");
    const badPayload2 = {
      name: "Jane Doe",
      email: "invalid-email-format"
    };
    const res5 = await request('POST', '/api/submit', badPayload2);
    assert(res5.statusCode === 400, "Response status should be 400 Bad Request");
    assert(res5.data.success === false, "success field should be false");
    assert(res5.data.message.includes("valid email address"), "Error message should mention valid email address");

    // Test 6: GET /api/estimates (Verify new count and sorting)
    console.log("\nTest 6: Verify estimates list count matches (GET /api/estimates)");
    const res6 = await request('GET', '/api/estimates');
    assert(res6.statusCode === 200, "Response status should be 200");
    assert(res6.data.data.length === initialCount + 1, `Estimates array count should be incremented by 1 (now ${res6.data.data.length})`);
    assert(res6.data.data[0].name === "John Doe", "The newly created estimate should be at index 0 (sorted newest first)");

    console.log(`\n=== Test Summary: ${passed} passed, ${failed} failed ===`);
    if (failed > 0) {
      process.exit(1);
    } else {
      console.log("All backend API endpoints verified successfully! Ready for production.");
      process.exit(0);
    }
  } catch (err) {
    console.error("Test execution failed. Is the server running?", err.message);
    process.exit(1);
  }
}

runTests();
