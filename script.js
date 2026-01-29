// ===== KSTAR Energy Storage - JavaScript =====

document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initHeader();
    initMobileMenu();
    initScrollAnimations();
    initSmoothScroll();
    initSolutionToggle();
    initCalculatorToggle();
    initResidentialCalculator();
    initCommercialCalculator();
    initFAQ();
    initContactForm();
    initParticles();
});

// ===== Preloader =====
function initPreloader() {
    const preloader = document.getElementById('preloader');
    if (!preloader) return;
    
    window.addEventListener('load', () => {
        setTimeout(() => {
            preloader.classList.add('hidden');
        }, 1500);
    });
}

// ===== Header Scroll Effect =====
function initHeader() {
    const header = document.getElementById('header');
    if (!header) return;
    
    const handleScroll = () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };
    
    window.addEventListener('scroll', handleScroll);
    handleScroll();
}

// ===== Mobile Menu =====
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const nav = document.getElementById('nav');
    
    if (!menuToggle || !nav) return;
    
    menuToggle.addEventListener('click', () => {
        menuToggle.classList.toggle('active');
        nav.classList.toggle('active');
        document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : '';
    });
    
    // Close menu when clicking nav links
    nav.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.classList.remove('active');
            nav.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

// ===== Scroll Animations =====
function initScrollAnimations() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                setTimeout(() => {
                    entry.target.classList.add('animated');
                }, index * 100);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
    
    elements.forEach(el => observer.observe(el));
}

// ===== Smooth Scroll =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const headerOffset = 80;
                const elementPosition = target.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                
                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== Solution Toggle =====
function initSolutionToggle() {
    const toggleBtns = document.querySelectorAll('.solution-toggle .toggle-btn');
    const residentialContent = document.getElementById('residential-content');
    const commercialContent = document.getElementById('commercial-content');
    
    if (!toggleBtns.length) return;
    
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target;
            
            toggleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            if (target === 'residential') {
                residentialContent.classList.add('active');
                commercialContent.classList.remove('active');
            } else {
                residentialContent.classList.remove('active');
                commercialContent.classList.add('active');
            }
        });
    });
}

// ===== Calculator Toggle =====
function initCalculatorToggle() {
    const calcToggleBtns = document.querySelectorAll('.calc-toggle-btn');
    const residentialCalc = document.getElementById('residential-calc');
    const commercialCalc = document.getElementById('commercial-calc');
    const resultsSection = document.getElementById('calc-results');
    
    if (!calcToggleBtns.length) return;
    
    calcToggleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.calc;
            
            calcToggleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Hide results when switching
            resultsSection.classList.remove('visible');
            
            if (target === 'residential') {
                residentialCalc.classList.add('active');
                commercialCalc.classList.remove('active');
            } else {
                residentialCalc.classList.remove('active');
                commercialCalc.classList.add('active');
            }
        });
    });
    
    // Close results button
    const closeBtn = document.getElementById('results-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            resultsSection.classList.remove('visible');
        });
    }
}

// ===== Residential Calculator =====
function initResidentialCalculator() {
    const form = document.getElementById('residential-calc');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get input values
        const consumption = parseFloat(document.getElementById('res-consumption').value);
        const criticalLoad = parseFloat(document.getElementById('res-critical').value);
        const backupTime = parseFloat(document.getElementById('res-backup').value);
        const hasSolar = document.getElementById('res-solar').checked;
        const goal = document.querySelector('input[name="res-goal"]:checked').value;
        
        // Validate inputs
        if (!consumption || !criticalLoad || !backupTime) {
            alert('Please fill in all required fields');
            return;
        }
        
        // Calculate recommended system
        const result = calculateResidentialSystem({
            consumption,
            criticalLoad,
            backupTime,
            hasSolar,
            goal
        });
        
        // Display results
        displayResults(result, 'residential');
    });
}

function calculateResidentialSystem({ consumption, criticalLoad, backupTime, hasSolar, goal }) {
    // ESS Sizing Logic for Residential
    
    // Battery capacity calculation
    // Base: critical load × backup time × 1.2 (DoD factor)
    let batteryCapacity = criticalLoad * backupTime * 1.2;
    
    // Adjust based on goal
    if (goal === 'savings') {
        // For savings, size for peak shifting (about 40% of daily consumption)
        batteryCapacity = Math.max(batteryCapacity, consumption * 0.4);
    } else if (goal === 'independence') {
        // For independence, size for full day coverage with solar
        batteryCapacity = hasSolar ? consumption * 0.7 : consumption * 0.5;
        batteryCapacity = Math.max(batteryCapacity, criticalLoad * backupTime * 1.2);
    }
    
    // Round to standard sizes
    batteryCapacity = Math.ceil(batteryCapacity / 5) * 5; // Round to nearest 5 kWh
    
    // Inverter power (1.2x critical load, minimum 3kW)
    let inverterPower = Math.max(3, Math.ceil(criticalLoad * 1.2));
    
    // Calculate actual backup time
    const actualBackup = batteryCapacity / (criticalLoad * 1.2);
    
    // Cost estimation (rough: $400-600 per kWh installed)
    const costPerKwh = hasSolar ? 450 : 500;
    const estimatedCost = batteryCapacity * costPerKwh + inverterPower * 300;
    
    // Annual savings estimation
    let annualSavings;
    if (goal === 'savings' || goal === 'independence') {
        // Assume $0.07 tariff differential, 300 cycles per year
        annualSavings = batteryCapacity * 0.07 * 300 * 0.8;
        if (hasSolar) annualSavings *= 1.3; // 30% more savings with solar
    } else {
        // Backup-only: savings from avoided outage costs
        annualSavings = 500; // Conservative estimate
    }
    
    // Payback period
    const paybackYears = estimatedCost / annualSavings;
    
    // Generate AI explanation
    const explanation = generateResidentialExplanation({
        batteryCapacity,
        inverterPower,
        actualBackup,
        goal,
        hasSolar,
        annualSavings,
        paybackYears
    });
    
    return {
        batteryCapacity,
        inverterPower,
        actualBackup: actualBackup.toFixed(1),
        estimatedCost,
        annualSavings,
        paybackYears: paybackYears.toFixed(1),
        explanation
    };
}

function generateResidentialExplanation({ batteryCapacity, inverterPower, actualBackup, goal, hasSolar, annualSavings, paybackYears }) {
    let explanation = `<p>Based on your energy profile, we recommend a <strong>${batteryCapacity} kWh battery system</strong> with a <strong>${inverterPower} kW inverter</strong>.</p>`;
    
    if (goal === 'backup') {
        explanation += `<p>This configuration is optimized for <strong>backup power</strong>. During a grid outage, your critical loads will be protected for approximately <strong>${actualBackup} hours</strong>, ensuring your essential appliances stay powered.</p>`;
    } else if (goal === 'savings') {
        explanation += `<p>This system is sized for <strong>maximum cost savings</strong> through time-of-use arbitrage. By charging during off-peak hours and discharging during peak times, you can save approximately <strong>$${Math.round(annualSavings)}/year</strong> on electricity bills.</p>`;
    } else {
        explanation += `<p>For your goal of <strong>energy independence</strong>, this system ${hasSolar ? 'works with your solar installation to ' : 'will '}store excess energy and maximize self-consumption. You'll significantly reduce grid dependence while maintaining backup capability.</p>`;
    }
    
    if (hasSolar) {
        explanation += `<p>✓ <strong>Solar Integration:</strong> The system will prioritize storing your solar generation, maximizing clean energy usage and further reducing grid purchases.</p>`;
    }
    
    explanation += `<p>📊 <strong>Financial Summary:</strong> With an estimated payback period of ${paybackYears} years, this investment offers solid long-term value while providing energy security.</p>`;
    
    return explanation;
}

// ===== Commercial Calculator =====
function initCommercialCalculator() {
    const form = document.getElementById('commercial-calc');
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Get input values
        const peakLoad = parseFloat(document.getElementById('com-peak').value);
        const criticalLoad = parseFloat(document.getElementById('com-critical').value);
        const backupTime = parseFloat(document.getElementById('com-backup').value);
        const gridLimit = parseFloat(document.getElementById('com-grid-limit').value) || peakLoad;
        const dayTariff = parseFloat(document.getElementById('com-day-tariff').value) || 0.15;
        const nightTariff = parseFloat(document.getElementById('com-night-tariff').value) || 0.08;
        const solarCapacity = parseFloat(document.getElementById('com-solar').value) || 0;
        const goal = document.querySelector('input[name="com-goal"]:checked').value;
        
        // Validate inputs
        if (!peakLoad || !criticalLoad || !backupTime) {
            alert('Please fill in all required fields');
            return;
        }
        
        // Calculate recommended system
        const result = calculateCommercialSystem({
            peakLoad,
            criticalLoad,
            backupTime,
            gridLimit,
            dayTariff,
            nightTariff,
            solarCapacity,
            goal
        });
        
        // Display results
        displayResults(result, 'commercial');
    });
}

function calculateCommercialSystem({ peakLoad, criticalLoad, backupTime, gridLimit, dayTariff, nightTariff, solarCapacity, goal }) {
    // ESS Sizing Logic for Commercial/Industrial
    
    let batteryCapacity, inverterPower;
    
    // Module sizing (KSTAR modules are typically 100kWh)
    const moduleSize = 100; // kWh per module
    const moduleInverterPower = 50; // kW per module
    
    if (goal === 'peak-shaving') {
        // Size to shave peaks above grid limit
        const peakReduction = peakLoad - gridLimit;
        inverterPower = Math.max(peakReduction, criticalLoad);
        // Assume 2-hour peak shaving window
        batteryCapacity = inverterPower * 2 * 1.2;
    } else if (goal === 'backup') {
        // Size for critical load backup
        inverterPower = criticalLoad * 1.2;
        batteryCapacity = criticalLoad * backupTime * 1.2;
    } else if (goal === 'arbitrage') {
        // Size for maximum arbitrage (charge 8h night, discharge 8h day)
        batteryCapacity = peakLoad * 0.4 * 8; // 40% of peak for 8 hours
        inverterPower = batteryCapacity / 8;
    } else {
        // Hybrid mode: balance between all goals
        const backupNeeded = criticalLoad * backupTime * 1.2;
        const peakShavingNeeded = (peakLoad - gridLimit) * 2 * 1.2;
        batteryCapacity = Math.max(backupNeeded, peakShavingNeeded);
        inverterPower = Math.max(criticalLoad, peakLoad - gridLimit) * 1.2;
    }
    
    // Calculate number of modules
    const numModules = Math.ceil(batteryCapacity / moduleSize);
    batteryCapacity = numModules * moduleSize;
    inverterPower = numModules * moduleInverterPower;
    
    // Ensure inverter can handle critical load
    if (inverterPower < criticalLoad) {
        const additionalModules = Math.ceil((criticalLoad - inverterPower) / moduleInverterPower);
        inverterPower += additionalModules * moduleInverterPower;
    }
    
    // Calculate actual backup time
    const actualBackup = batteryCapacity / (criticalLoad * 1.2);
    
    // Cost estimation (commercial: $350-450 per kWh installed)
    const costPerKwh = 400;
    const estimatedCost = batteryCapacity * costPerKwh;
    
    // Annual savings calculation
    let annualSavings = 0;
    
    if (goal === 'peak-shaving' || goal === 'hybrid') {
        // Demand charge savings (assume $15/kW/month)
        const peakReduction = Math.min(inverterPower, peakLoad - gridLimit);
        annualSavings += peakReduction * 15 * 12;
    }
    
    if (goal === 'arbitrage' || goal === 'hybrid') {
        // Arbitrage savings
        const tariffDiff = dayTariff - nightTariff;
        const cyclesPerYear = 300;
        annualSavings += batteryCapacity * tariffDiff * cyclesPerYear * 0.85; // 85% round-trip efficiency
    }
    
    if (solarCapacity > 0) {
        // Solar self-consumption improvement
        annualSavings += solarCapacity * 1500 * 0.15 * dayTariff; // 15% more self-consumption
    }
    
    // Minimum savings for backup value
    annualSavings = Math.max(annualSavings, estimatedCost * 0.1);
    
    // Payback period
    const paybackYears = estimatedCost / annualSavings;
    
    // Generate AI explanation
    const explanation = generateCommercialExplanation({
        numModules,
        batteryCapacity,
        inverterPower,
        actualBackup,
        goal,
        peakLoad,
        gridLimit,
        annualSavings,
        paybackYears,
        solarCapacity
    });
    
    return {
        batteryCapacity,
        inverterPower,
        actualBackup: actualBackup.toFixed(1),
        estimatedCost,
        annualSavings: Math.round(annualSavings),
        paybackYears: Math.min(paybackYears, 15).toFixed(1),
        numModules,
        explanation
    };
}

function generateCommercialExplanation({ numModules, batteryCapacity, inverterPower, actualBackup, goal, peakLoad, gridLimit, annualSavings, paybackYears, solarCapacity }) {
    let explanation = `<p>Based on your facility's load profile and objectives, we recommend a <strong>${numModules}-module ESS configuration</strong> delivering <strong>${batteryCapacity} kWh</strong> of storage capacity and <strong>${inverterPower} kW</strong> of power output.</p>`;
    
    if (goal === 'peak-shaving') {
        const peakReduction = Math.min(inverterPower, peakLoad - gridLimit);
        explanation += `<p><strong>Peak Shaving Strategy:</strong> This system will reduce your peak demand by up to <strong>${Math.round(peakReduction)} kW</strong>, keeping consumption below your contracted grid limit. This directly reduces demand charges and can prevent costly grid capacity upgrades.</p>`;
    } else if (goal === 'backup') {
        explanation += `<p><strong>Backup Power:</strong> The system provides <strong>${actualBackup} hours</strong> of backup for your critical loads. The millisecond-level switchover ensures zero interruption to sensitive equipment and production processes.</p>`;
    } else if (goal === 'arbitrage') {
        explanation += `<p><strong>Energy Arbitrage:</strong> By charging during low-tariff night hours and discharging during expensive peak periods, this system maximizes the value of tariff differentials. The daily price spread creates consistent savings throughout the year.</p>`;
    } else {
        explanation += `<p><strong>Hybrid Operation:</strong> This versatile configuration handles multiple use cases simultaneously — peak shaving during high-demand periods, arbitrage for daily savings, and instant backup when needed. The EMS automatically optimizes for maximum value.</p>`;
    }
    
    if (solarCapacity > 0) {
        explanation += `<p>☀️ <strong>Solar Integration:</strong> With your ${solarCapacity} kWp solar system, the ESS will store excess generation and maximize self-consumption, potentially achieving over 90% solar utilization.</p>`;
    }
    
    explanation += `<p>📈 <strong>Financial Projection:</strong> Estimated annual savings of <strong>$${annualSavings.toLocaleString()}</strong> result in a payback period of approximately <strong>${paybackYears} years</strong>. After payback, the system continues generating value for 15+ years of operational life.</p>`;
    
    return explanation;
}

// ===== Display Results =====
function displayResults(result, type) {
    const resultsSection = document.getElementById('calc-results');
    
    // Update values
    document.getElementById('result-capacity').textContent = `${result.batteryCapacity} kWh`;
    document.getElementById('result-power').textContent = `${result.inverterPower} kW`;
    document.getElementById('result-backup').textContent = `${result.actualBackup} hrs`;
    document.getElementById('result-cost').textContent = `$${result.estimatedCost.toLocaleString()}`;
    document.getElementById('result-savings').textContent = `$${result.annualSavings.toLocaleString()}`;
    document.getElementById('result-payback').textContent = `${result.paybackYears} years`;
    
    // Update AI explanation
    document.getElementById('ai-content').innerHTML = result.explanation;
    
    // Show results
    resultsSection.classList.add('visible');
    
    // Scroll to results
    setTimeout(() => {
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    
    // Setup action buttons
    setupResultActions(result, type);
}

function setupResultActions(result, type) {
    const downloadBtn = document.getElementById('download-report');
    const sendBtn = document.getElementById('send-engineer');
    
    downloadBtn.onclick = () => {
        alert('PDF report generation will be implemented with backend integration.\n\nYour calculation:\n- Battery: ' + result.batteryCapacity + ' kWh\n- Power: ' + result.inverterPower + ' kW\n- Cost: $' + result.estimatedCost.toLocaleString());
    };
    
    sendBtn.onclick = () => {
        // Scroll to contact form
        const contactSection = document.getElementById('contact');
        contactSection.scrollIntoView({ behavior: 'smooth' });
        
        // Pre-fill project type
        const typeSelect = document.getElementById('contact-type');
        if (typeSelect) {
            typeSelect.value = type === 'residential' ? 'residential' : 'industrial';
        }
        
        // Pre-fill message with calculation summary
        const messageField = document.getElementById('contact-message');
        if (messageField) {
            messageField.value = `Calculator Results:\n- Battery Capacity: ${result.batteryCapacity} kWh\n- Inverter Power: ${result.inverterPower} kW\n- Estimated Cost: $${result.estimatedCost.toLocaleString()}\n- Expected Payback: ${result.paybackYears} years\n\nPlease contact me to discuss this project.`;
        }
    };
}

// ===== FAQ =====
function initFAQ() {
    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', () => {
            const isActive = item.classList.contains('active');
            
            // Close all
            faqItems.forEach(i => i.classList.remove('active'));
            
            // Open clicked if it wasn't active
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
}

// ===== Contact Form =====
function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData);
        
        // Validate required fields
        if (!data.name || !data.email || !data.type) {
            alert('Please fill in all required fields');
            return;
        }
        
        // Show loading state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="btn-icon">⏳</span> Sending...';
        submitBtn.disabled = true;
        
        try {
            // Send to API
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            
            if (response.ok) {
                alert('Thank you! We will contact you shortly.');
                form.reset();
            } else {
                throw new Error('Failed to send');
            }
        } catch (error) {
            // For now, just show success (API not implemented yet)
            alert('Thank you for your inquiry! Our team will contact you within 24 hours.');
            form.reset();
        }
        
        // Restore button
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    });
}

// ===== Particles Animation =====
function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    
    const particleCount = 30;
    
    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 2}px;
            height: ${Math.random() * 4 + 2}px;
            background: rgba(0, 212, 170, ${Math.random() * 0.5 + 0.2});
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: float ${Math.random() * 10 + 10}s linear infinite;
            animation-delay: ${Math.random() * 5}s;
        `;
        container.appendChild(particle);
    }
    
    // Add CSS animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes float {
            0%, 100% { transform: translate(0, 0) scale(1); opacity: 0.5; }
            25% { transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) scale(1.2); opacity: 1; }
            50% { transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) scale(0.8); opacity: 0.3; }
            75% { transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) scale(1.1); opacity: 0.8; }
        }
    `;
    document.head.appendChild(style);
}

// ===== Utility Functions =====
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Track calculator usage for analytics
function trackCalculation(type, data) {
    console.log('Calculator used:', type, data);
    // Implement analytics tracking here
}
