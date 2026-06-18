import handler from "./api/index.js";

// A mock implementation of the Vercel Serverless response object
class MockResponse {
  constructor() {
    this.headers = {};
    this.statusCode = 200;
    this.body = null;
    this.ended = false;
  }

  setHeader(name, value) {
    this.headers[name] = value;
    return this;
  }

  status(code) {
    this.statusCode = code;
    return this;
  }

  json(data) {
    this.body = data;
    this.ended = true;
    return this;
  }

  end() {
    this.ended = true;
    return this;
  }
}

async function runTests() {
  console.log("=========================================");
  console.log("🚀 Running Serverless API Handler Tests");
  console.log("=========================================\n");

  let passedTestsCount = 0;
  let totalTestsCount = 0;

  function assert(condition, message) {
    totalTestsCount++;
    if (!condition) {
      throw new Error(`❌ Test Failed: ${message}`);
    }
    passedTestsCount++;
  }

  // --- Test 1: GET /api ---
  try {
    const req = { method: "GET", query: {} };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 200, `GET response status is ${res.statusCode}, expected 200`);
    assert(res.body.success === true, "GET response success flag is not true");
    assert(res.body.message === "API is working", `GET message is "${res.body.message}", expected "API is working"`);
    assert(res.body.data.timestamp !== undefined, "GET response data does not include timestamp");
    console.log("✅ Test 1: GET /api (Health check/Welcome) - PASSED");
  } catch (err) {
    console.error("❌ Test 1 FAILED:", err.message);
  }

  // --- Test 2: POST /api (Valid Data) ---
  try {
    const req = {
      method: "POST",
      body: { name: "John Doe", email: "john@example.com" }
    };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 200, `POST valid response status is ${res.statusCode}, expected 200`);
    assert(res.body.success === true, "POST success flag is not true");
    assert(res.body.data.name === "John Doe", `POST data name is "${res.body.data.name}", expected "John Doe"`);
    assert(res.body.data.email === "john@example.com", `POST data email is "${res.body.data.email}", expected "john@example.com"`);
    console.log("✅ Test 2: POST /api (Valid Payload) - PASSED");
  } catch (err) {
    console.error("❌ Test 2 FAILED:", err.message);
  }

  // --- Test 3: POST /api (Invalid Data - Missing fields) ---
  try {
    const req = {
      method: "POST",
      body: { name: "", email: "john@example.com" }
    };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 400, `POST missing name response status is ${res.statusCode}, expected 400`);
    assert(res.body.success === false, "POST success flag should be false for invalid request");
    assert(res.body.message.includes("required fields"), "POST error message does not mention required fields");
    console.log("✅ Test 3: POST /api (Missing Field Validation) - PASSED");
  } catch (err) {
    console.error("❌ Test 3 FAILED:", err.message);
  }

  // --- Test 4: POST /api (Invalid Email Format) ---
  try {
    const req = {
      method: "POST",
      body: { name: "John Doe", email: "not-an-email" }
    };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 400, `POST invalid email response status is ${res.statusCode}, expected 400`);
    assert(res.body.success === false, "POST success flag should be false for invalid email format");
    assert(res.body.message.includes("valid email address"), "POST error message does not mention email validity");
    console.log("✅ Test 4: POST /api (Email Format Validation) - PASSED");
  } catch (err) {
    console.error("❌ Test 4 FAILED:", err.message);
  }

  // --- Test 5: PUT /api (Valid Update Data) ---
  try {
    const req = {
      method: "PUT",
      body: { id: "user_42", name: "Jane Cooper", email: "jane@example.com" }
    };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 200, `PUT response status is ${res.statusCode}, expected 200`);
    assert(res.body.success === true, "PUT success flag is not true");
    assert(res.body.data.id === "user_42", `PUT id is "${res.body.data.id}", expected "user_42"`);
    assert(res.body.data.name === "Jane Cooper", `PUT name is "${res.body.data.name}", expected "Jane Cooper"`);
    console.log("✅ Test 5: PUT /api (Update Data) - PASSED");
  } catch (err) {
    console.error("❌ Test 5 FAILED:", err.message);
  }

  // --- Test 6: DELETE /api (Query Parameter) ---
  try {
    const req = {
      method: "DELETE",
      query: { id: "user_42" },
      body: null
    };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 200, `DELETE (query) status is ${res.statusCode}, expected 200`);
    assert(res.body.success === true, "DELETE success flag is not true");
    assert(res.body.data.id === "user_42", `DELETE id is "${res.body.data.id}", expected "user_42"`);
    console.log("✅ Test 6: DELETE /api (Via Query Param) - PASSED");
  } catch (err) {
    console.error("❌ Test 6 FAILED:", err.message);
  }

  // --- Test 7: DELETE /api (Request Body) ---
  try {
    const req = {
      method: "DELETE",
      query: {},
      body: { id: "user_99" }
    };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 200, `DELETE (body) status is ${res.statusCode}, expected 200`);
    assert(res.body.success === true, "DELETE success flag is not true");
    assert(res.body.data.id === "user_99", `DELETE id is "${res.body.data.id}", expected "user_99"`);
    console.log("✅ Test 7: DELETE /api (Via Request Body) - PASSED");
  } catch (err) {
    console.error("❌ Test 7 FAILED:", err.message);
  }

  // --- Test 8: OPTIONS /api (CORS Preflight) ---
  try {
    const req = { method: "OPTIONS" };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 200, `OPTIONS response status is ${res.statusCode}, expected 200`);
    assert(res.ended === true, "OPTIONS response did not end");
    assert(res.headers["Access-Control-Allow-Origin"] === "*", "CORS header not matching '*'");
    console.log("✅ Test 8: OPTIONS /api (CORS Preflight) - PASSED");
  } catch (err) {
    console.error("❌ Test 8 FAILED:", err.message);
  }

  // --- Test 9: Unsupported Method (PATCH) ---
  try {
    const req = { method: "PATCH", body: {} };
    const res = new MockResponse();
    await handler(req, res);

    assert(res.statusCode === 405, `Unsupported method status is ${res.statusCode}, expected 405`);
    assert(res.body.success === false, "Unsupported method success flag should be false");
    console.log("✅ Test 9: Unsupported Method - PASSED");
  } catch (err) {
    console.error("❌ Test 9 FAILED:", err.message);
  }

  console.log("\n=========================================");
  console.log(`📊 Test Results: ${passedTestsCount}/${totalTestsCount} assertions passed.`);
  console.log("=========================================\n");
}

runTests().catch(console.error);
