# Decodelabs Landing Page

A premium, responsive landing page built with vanilla HTML5, CSS3 (Flexbox/Grid, Glassmorphism, animations), and JavaScript.

## 🚀 How to Run the Project

You can run this website on your local machine using any of the following methods:

### Method 1: Double-Click (Easiest)
1. Navigate into the `project1` directory on your computer.
2. Double-click the `index.html` file. It will open directly in your web browser (Chrome, Edge, Firefox, or Safari).

### Method 2: VS Code Live Server (Recommended)
1. Open the `Decodelabs` workspace folder in **VS Code**.
2. Install the **Live Server** extension (by Ritwick Dey) if you don't have it yet.
3. Open `project1/index.html` in your editor.
4. Click the **"Go Live"** button at the bottom right corner of VS Code, or right-click the code editor and select **"Open with Live Server"**.

### Method 3: Simple Python/NPM Local Server (Terminal)
If you prefer running a command line server, open a terminal in the `project1` folder and run:
* **Python 3:** `python -m http.server 8000` (then open `http://localhost:8000`)
* **Node.js (npx):** `npx serve` (then open `http://localhost:3000`)

---

## 🐙 How to Push to GitHub

Follow these steps to upload your project to GitHub:

### Step 1: Open Terminal / Git Bash
Open your terminal (PowerShell, Command Prompt, or Git Bash) inside the project root folder (`Decodelabs`).

### Step 2: Initialize Git
Run the following command to turn your folder into a Git repository:
```bash
git init
```

### Step 3: Stage all files
Stage all your files (`index.html`, `style.css`, `script.js`, etc.) for commit:
```bash
git add .
```

### Step 4: Create a Commit
Save the staged files locally:
```bash
git commit -m "Initial commit: Add premium landing page and project calculator"
```

### Step 5: Link your GitHub repository
1. Go to [GitHub](https://github.com/) and log in.
2. Click the **"New"** button to create a new repository.
3. Name it (e.g., `decodelabs-landing-page`) and click **"Create repository"** (do not add a README, gitignore, or license from there since you already have local files).
4. Copy the repository URL (it looks like `https://github.com/your-username/decodelabs-landing-page.git`).
5. Run the following command in your terminal (replacing the URL with yours):
```bash
git remote add origin https://github.com/your-username/decodelabs-landing-page.git
```

### Step 6: Rename branch and push
Rename your default branch to `main` and upload your code to GitHub:
```bash
git branch -M main
git push -u origin main
```
