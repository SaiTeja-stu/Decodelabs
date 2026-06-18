document.addEventListener('DOMContentLoaded', () => {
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
    
    if (terminalOutput) {
        const terminalTextLines = [
            'node decodelabs.js --run',
            '✓ Loading configuration files...',
            '✓ Securing secure SSH handshakes...',
            '✓ Responsive viewport: OK',
            '✓ HSL Theme engines active...',
            '» Decodelabs ready to build your project.'
        ];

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
    const emailInput = document.getElementById('estimator-email');
    const successMsg = document.getElementById('estimator-success');
    const miniForm = document.getElementById('contact-form');

    if (emailInput && emailInput.value && successMsg && miniForm) {
        // Simple success display simulation
        miniForm.style.display = 'none';
        successMsg.style.display = 'block';
    }
}
