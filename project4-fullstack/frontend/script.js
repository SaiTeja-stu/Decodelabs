document.addEventListener('DOMContentLoaded', () => {
    // API Status elements
    const apiStatusDot = document.getElementById('api-status-dot');
    const apiStatusText = document.getElementById('api-status-text');

    // Test GET API connection on page load
    fetch("http://localhost:3000/api", {
      method: "GET"
    })
    .then(res => {
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
      return res.json();
    })
    .then(resData => {
      console.log("Initial GET /api response:", resData);
      const data = resData.data || {};
      
      // Update navbar connection status badge
      if (apiStatusDot && apiStatusText) {
        apiStatusDot.className = 'status-dot online';
        apiStatusText.textContent = `API Online (v${data.version || '1.0.0'})`;
      }
      
      // Update terminal text list dynamically
      terminalTextLines[5] = `✓ Connected to API Server (v${data.version || '1.0.0'})`;
      
      // Load recent estimates
      loadEstimates();
    })
    .catch(err => {
      console.warn("Could not connect to local API server (GET /api):", err.message);
      
      // Update navbar connection status badge
      if (apiStatusDot && apiStatusText) {
        apiStatusDot.className = 'status-dot offline';
        apiStatusText.textContent = 'API Offline';
      }
      
      // Update terminal text list dynamically
      terminalTextLines[5] = `✗ Offline: API server unreachable`;
      
      // Load estimates feed (will fallback to mock offline data)
      loadEstimates();
    });

    // ----------------------------------------------------
    // 1. Mobile Navigation Menu Toggle
    // ----------------------------------------------------
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', () => {
            menuToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                menuToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    // ----------------------------------------------------
    // 2. Terminal Auto-Typing Simulation
    // ----------------------------------------------------
    const terminalOutput = document.getElementById('terminal-typing-text');
    
    // Base terminal lines, the 6th item will be updated dynamically by connection status
    const terminalTextLines = [
        'node decodelabs.js --run',
        '✓ Loading configuration files...',
        '✓ Securing secure SSH handshakes...',
        '✓ Responsive viewport: OK',
        '✓ HSL Theme engines active...',
        'Checking API connection status...',
        '» Decodelabs ready to build your project.'
    ];

    if (terminalOutput) {

        let lineIndex = 0;
        let charIndex = 0;
        let currentText = '> ';

        function typeTerminal() {
            if (lineIndex < terminalTextLines.length) {
                const currentLine = terminalTextLines[lineIndex];
                
                if (charIndex < currentLine.length) {
                    currentText += currentLine[charIndex];
                    terminalOutput.innerHTML = currentText + '<span class="cursor"></span>';
                    charIndex++;
                    setTimeout(typeTerminal, 30 + Math.random() * 40); // Natural varied typing speed
                } else {
                    // Line finished, prepare for next line
                    currentText += '\n> ';
                    charIndex = 0;
                    lineIndex++;
                    setTimeout(typeTerminal, 600); // Pause between lines
                }
            } else {
                // All lines typed, leave the cursor blinking
                terminalOutput.innerHTML = currentText.substring(0, currentText.length - 2) + '<span class="cursor"></span>';
            }
        }

        // Start terminal typing after a brief delay
        setTimeout(typeTerminal, 1200);
    }

    // ----------------------------------------------------
    // 3. Interactive Project Cost Estimator
    // ----------------------------------------------------
    // Controls
    const typeButtons = document.querySelectorAll('.type-btn');
    const screensRange = document.getElementById('screens-range');
    const screensVal = document.getElementById('screens-val');
    const timelineRange = document.getElementById('timeline-range');
    const timelineVal = document.getElementById('timeline-val');
    const addAuth = document.getElementById('add-auth');
    const addSeo = document.getElementById('add-seo');
    const addSupport = document.getElementById('add-support');
    
    // Displays
    const priceDisplay = document.getElementById('price-display');
    const detailTimeline = document.getElementById('detail-timeline');
    const detailSupport = document.getElementById('detail-support');

    let currentProjectType = 'frontend';

    // Toggle active project type button
    typeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            typeButtons.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            currentProjectType = e.target.getAttribute('data-type');
            calculateEstimate();
        });
    });

    // Event listeners for inputs
    if (screensRange) {
        screensRange.addEventListener('input', (e) => {
            const val = e.target.value;
            screensVal.textContent = val === '1' ? '1 view' : `${val} pages`;
            calculateEstimate();
        });
    }

    if (timelineRange) {
        timelineRange.addEventListener('input', (e) => {
            const val = e.target.value;
            timelineVal.textContent = `${val} weeks`;
            calculateEstimate();
        });
    }

    [addAuth, addSeo, addSupport].forEach(checkbox => {
        if (checkbox) {
            checkbox.addEventListener('change', calculateEstimate);
        }
    });

    // Calculation Logic
    function calculateEstimate() {
        if (!priceDisplay) return;

        // Base Prices
        let basePrice = 2000;
        if (currentProjectType === 'fullstack') basePrice = 5000;
        if (currentProjectType === 'ai-app') basePrice = 8000;

        // Scale & Complexity (Pages)
        const pages = parseInt(screensRange.value) || 5;
        const pagesCost = (pages - 1) * 350; // $350 per page extra

        // Add-ons
        let addonsCost = 0;
        if (addAuth && addAuth.checked) addonsCost += 1200;
        if (addSeo && addSeo.checked) addonsCost += 500;
        if (addSupport && addSupport.checked) addonsCost += 1500;

        // Timeline Multiplier
        // Base timeline is 8 weeks. Shorter timeline increases cost (rush fee).
        // Longer timeline gives a small discount.
        const weeks = parseInt(timelineRange.value) || 6;
        const baseWeeks = 8;
        const timelineMultiplier = 1 + (baseWeeks - weeks) * 0.08; 

        // Total Estimate Calculation
        let totalEstimate = Math.round((basePrice + pagesCost + addonsCost) * timelineMultiplier);
        
        // Floor the total price to ensure it doesn't go below minimum boundary
        if (totalEstimate < 1000) totalEstimate = 1000;

        // Animate price display change
        animateNumberValue(priceDisplay, totalEstimate);

        // Update details display
        if (detailTimeline) {
            detailTimeline.textContent = `${weeks} Weeks`;
        }
        if (detailSupport) {
            detailSupport.textContent = (addSupport && addSupport.checked) ? '24/7 Priority SLA' : 'Basic SLA';
        }
    }

    // Smooth counter animation for price update
    function animateNumberValue(element, targetVal) {
        const currentVal = parseInt(element.textContent.replace(/,/g, '')) || 0;
        if (currentVal === targetVal) return;

        const duration = 400; // ms
        const startTime = performance.now();

        function updateNumber(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Ease out quad
            const ease = progress * (2 - progress);
            const currentCount = Math.floor(currentVal + (targetVal - currentVal) * ease);
            
            element.textContent = currentCount.toLocaleString();

            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            } else {
                element.textContent = targetVal.toLocaleString();
            }
        }

        requestAnimationFrame(updateNumber);
    }

    // Run initial calculation on load
    calculateEstimate();
});

// ----------------------------------------------------
// 4. Contact Form Interaction
// ----------------------------------------------------
function handleEstimateSubmit() {
    const nameInput = document.getElementById('estimator-name');
    const emailInput = document.getElementById('estimator-email');
    const successMsg = document.getElementById('estimator-success');
    const miniForm = document.getElementById('contact-form');

    if (nameInput && nameInput.value && emailInput && emailInput.value && successMsg && miniForm) {
        // Collect form data
        const projectTypeBtn = document.querySelector('.type-btn.active');
        const projectType = projectTypeBtn ? projectTypeBtn.getAttribute('data-type') : 'unknown';
        const pagesInput = document.getElementById('screens-range');
        const pages = pagesInput ? parseInt(pagesInput.value) : 5;
        const timelineInput = document.getElementById('timeline-range');
        const timelineWeeks = timelineInput ? parseInt(timelineInput.value) : 6;
        const authCheckbox = document.getElementById('add-auth');
        const addAuth = authCheckbox ? authCheckbox.checked : false;
        const seoCheckbox = document.getElementById('add-seo');
        const addSeo = seoCheckbox ? seoCheckbox.checked : false;
        const supportCheckbox = document.getElementById('add-support');
        const addSupport = supportCheckbox ? supportCheckbox.checked : false;
        const priceElement = document.getElementById('price-display');
        const estimatedPrice = priceElement ? priceElement.textContent.trim() : '0';

        const formData = {
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            projectType,
            pages,
            timelineWeeks,
            addons: {
                authAndDatabase: addAuth,
                seoOptimization: addSeo,
                prioritySupport: addSupport
            },
            estimatedPrice: `$${estimatedPrice}`
        };

        console.log("Submitting form data to backend...", formData);

        // Submit via POST API
        fetch("http://localhost:3000/api/submit", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(formData)
        })
        .then(res => {
            if (!res.ok) {
                return res.json().then(errData => {
                    throw new Error(errData.message || `Server returned status ${res.status}`);
                }).catch(() => {
                    throw new Error(`Server returned status ${res.status}`);
                });
            }
            return res.json();
        })
        .then(resData => {
            console.log("POST /api/submit response:", resData);
            const est = resData.data;
            // Hide form and show success message
            miniForm.style.display = 'none';
            successMsg.innerHTML = `✓ Estimate <strong>${est.id}</strong> locked successfully for <strong>${est.name}</strong> (${est.email})! We'll reach out within ${est.timelineWeeks} weeks.`;
            successMsg.style.display = 'block';
            
            // Reload the estimates feed to display the new estimate live!
            loadEstimates();
        })
        .catch(err => {
            console.error("Error submitting estimate:", err);
            alert(`Failed to submit estimate: ${err.message}. Make sure the backend server is running on http://localhost:3000.`);
        });
    }
}

// ----------------------------------------------------
// 5. Recent Estimates Feed Handlers
// ----------------------------------------------------
function loadEstimates() {
    const listContainer = document.getElementById('estimates-list');
    if (!listContainer) return;

    fetch("http://localhost:3000/api/estimates")
    .then(res => {
        if (!res.ok) throw new Error("Failed to load feed");
        return res.json();
    })
    .then(resData => {
        const estimates = resData.data || [];
        displayEstimates(estimates);
    })
    .catch(err => {
        console.warn("Could not retrieve estimates feed:", err.message);
        // Offline fallback data (helpful so the UI never feels broken)
        displayEstimates([
            {
                id: "EST-MOCK",
                name: "Offline Mode Active",
                email: "api.server@offline.net",
                projectType: "ai-app",
                pages: 15,
                timelineWeeks: 4,
                addons: { authAndDatabase: true, seoOptimization: true, prioritySupport: true },
                estimatedPrice: "$18,500",
                createdAt: new Date().toISOString()
            }
        ]);
    });
}

function displayEstimates(estimates) {
    const listContainer = document.getElementById('estimates-list');
    if (!listContainer) return;

    if (estimates.length === 0) {
        listContainer.innerHTML = '<div class="feed-placeholder">No estimates locked in yet.</div>';
        return;
    }

    listContainer.innerHTML = estimates.map(est => {
        const timeAgo = formatTimeAgo(new Date(est.createdAt));
        const formattedType = est.projectType === 'frontend' ? 'Frontend Site' 
                            : est.projectType === 'fullstack' ? 'Fullstack SaaS' 
                            : 'AI Platform';
        
        return `
            <div class="estimate-item">
                <div class="estimate-header">
                    <span class="estimate-meta">${est.name}</span>
                    <span class="estimate-price">${est.estimatedPrice}</span>
                </div>
                <div class="estimate-details">
                    <span>${formattedType} (${est.pages} pgs)</span>
                    <span>${timeAgo}</span>
                </div>
            </div>
        `;
    }).join('');
}

function formatTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
}
