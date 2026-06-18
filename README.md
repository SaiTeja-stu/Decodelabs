# Project 2: Backend API Development (Vercel Serverless)

A production-ready, beginner-friendly serverless REST API built with Node.js and designed to be deployed directly on **Vercel** without needing a traditional Express server.

---

## 📁 Folder Structure

Your project is structured as follows:

```text
project2-backend/
 ├── api/
 │    └── index.js      # Main Serverless Function (API logic & routing)
 ├── package.json       # Project metadata and configuration
 ├── vercel.json        # Routing configuration for Vercel
 └── README.md          # Documentation and Guides (this file)
```

---

## ⚙️ Configuration Files

### 1. `package.json`
Specifies standard project details and enables modern ES Modules (`"type": "module"`) so you can use `export default async function handler` cleanly.
```json
{
  "name": "project2-backend",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "description": "Serverless Node.js backend API for Project 2, ready to deploy on Vercel."
}
```

### 2. `vercel.json`
Directs Vercel's routing engine to map the `/api` endpoint to the serverless function handler located in `/api/index.js`.
```json
{
  "version": 2,
  "routes": [
    { "src": "/api", "dest": "/api/index.js" }
  ]
}
```

---

## 📡 API Reference & Endpoints

All endpoints support CORS (Cross-Origin Resource Sharing), meaning they can be consumed by any frontend web application.

### 1. GET `/api`
*   **Description:** Health check / welcome endpoint.
*   **Request Headers:** `Content-Type: application/json`
*   **Response (200 OK):**
    ```json
    {
      "success": true,
      "message": "API is working",
      "data": {
        "timestamp": "2026-06-18T01:45:00.000Z",
        "environment": "production"
      }
    }
    ```

### 2. POST `/api`
*   **Description:** Accepts JSON data with `name` and `email` properties.
*   **Request Headers:** `Content-Type: application/json`
*   **Request Body:**
    ```json
    {
      "name": "John Doe",
      "email": "johndoe@example.com"
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "success": true,
      "message": "Data received successfully",
      "data": {
        "name": "John Doe",
        "email": "johndoe@example.com"
      }
    }
    ```
*   **Validation Failures (400 Bad Request):**
    *   If `name` or `email` is missing/empty:
        ```json
        {
          "success": false,
          "message": "Validation Error: 'name' and 'email' are required fields and must not be empty.",
          "data": {}
        }
        ```
    *   If `email` format is invalid:
        ```json
        {
          "success": false,
          "message": "Validation Error: Please provide a valid email address.",
          "data": {}
        }
        ```

### 3. PUT `/api` (Bonus)
*   **Description:** Simulates updating data. Requires `id`, `name`, and `email`.
*   **Request Headers:** `Content-Type: application/json`
*   **Request Body:**
    ```json
    {
      "id": "123",
      "name": "Jane Doe",
      "email": "janedoe@example.com"
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "success": true,
      "message": "Data updated successfully",
      "data": {
        "id": "123",
        "name": "Jane Doe",
        "email": "janedoe@example.com"
      }
    }
    ```

### 4. DELETE `/api` (Bonus)
*   **Description:** Simulates deleting data by `id`. Supports passing `id` via request body or query parameter.
*   **Request Headers:** `Content-Type: application/json`
*   **URL Query Parameter Example:** `/api?id=123`
*   **Request Body Example (Alternative):**
    ```json
    {
      "id": "123"
    }
    ```
*   **Response (200 OK):**
    ```json
    {
      "success": true,
      "message": "Data deleted successfully",
      "data": {
        "id": "123"
      }
    }
    ```

---

## 🚀 Step-by-Step Vercel Deployment Guide

To deploy this backend API to Vercel, follow these simple steps:

### Step 1: Push Code to GitHub
1. Initialize a Git repository in this folder:
   ```bash
   git init
   ```
2. Add all files and commit:
   ```bash
   git add .
   git commit -m "Initialize project2-backend serverless API"
   ```
3. Create a new repository on your GitHub account (e.g., named `project2-backend`).
4. Link your local repository to your GitHub repository and push:
   ```bash
   git remote add origin https://github.com/your-username/project2-backend.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Import and Deploy on Vercel
1. Go to [Vercel](https://vercel.com) and log in (or sign up using your GitHub account).
2. Click on the **"Add New..."** button and select **"Project"**.
3. Import your `project2-backend` repository from the list of GitHub repositories.
4. Leave the **Build and Development Settings** as default (Vercel automatically detects the Node.js environment and reads `package.json` / `vercel.json`).
5. Click **"Deploy"**.
6. Within a minute, your project will be deployed, and Vercel will provide you with a production URL (e.g., `https://project2-backend.vercel.app`).

*Your live endpoint will be:* **`https://your-app-name.vercel.app/api`**

---

## 🧪 How to Test the API using Postman

Postman is a popular application for testing API endpoints. Here is how to test each endpoint:

### 1. Testing GET Request (Health Check)
1. Open Postman.
2. Set the HTTP request method dropdown (top-left) to **`GET`**.
3. In the URL bar, paste your deployed Vercel URL (e.g., `https://your-app-name.vercel.app/api`) or local URL if running locally.
4. Click **`Send`**.
5. **Expected Output:** Status code `200 OK` and a JSON response with `"message": "API is working"`.

### 2. Testing POST Request (Validation & Creation)
1. In Postman, change the method to **`POST`**.
2. Paste the URL: `https://your-app-name.vercel.app/api`
3. Click on the **`Body`** tab under the URL bar.
4. Select the **`raw`** radio button, and select **`JSON`** from the dropdown menu on the right.
5. In the text area, input the following JSON payload:
   ```json
   {
     "name": "Jane Cooper",
     "email": "jane@example.com"
   }
   ```
6. Click **`Send`**.
7. **Expected Output:** Status code `200 OK` (or `201 Created` depending on design preference) with a JSON showing `"success": true` and the returned user data.
8. **Test Validation Failure:** Remove the `"name"` field or leave it empty, then hit Send. You should receive a `400 Bad Request` status code with `"success": false` and a validation error message.

### 3. Testing PUT Request (Update)
1. Change the method to **`PUT`**.
2. Under the **`Body`** -> **`raw`** -> **`JSON`** tab, paste the following JSON payload:
   ```json
   {
     "id": "user_99",
     "name": "Jane Cooper Updated",
     "email": "jane.updated@example.com"
   }
   ```
3. Click **`Send`**.
4. **Expected Output:** Status code `200 OK` and a JSON response indicating the updated data.

### 4. Testing DELETE Request (Delete)
1. Change the method to **`DELETE`**.
2. You can pass the ID in two ways:
   *   **Via Query Params:** Change the URL to `https://your-app-name.vercel.app/api?id=user_99`
   *   **Via Request Body:** Keep URL as `https://your-app-name.vercel.app/api` and under **`Body`** -> **`raw`** -> **`JSON`**, write:
       ```json
       {
         "id": "user_99"
       }
       ```
3. Click **`Send`**.
4. **Expected Output:** Status code `200 OK` and a JSON response confirming the deletion of ID `user_99`.
