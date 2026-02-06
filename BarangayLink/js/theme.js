// Theme Management for BarangayLink

// Initialize theme when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initThemeToggle();
});



function initTheme() {
    // Check for saved theme preference or default to light
    const savedTheme = localStorage.getItem('barangaylink_theme') || 'light';
    
    // Apply the saved theme
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Update theme display in footer
    updateThemeDisplay(savedTheme);
    
    // Initialize RGB values for CSS variables
    initRGBValues();
}

function initRGBValues() {
    // Extract RGB values from CSS custom properties
    const styles = getComputedStyle(document.documentElement);
    
    // Helper function to convert hex to RGB
    function hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? {
            r: parseInt(result[1], 16),
            g: parseInt(result[2], 16),
            b: parseInt(result[3], 16)
        } : null;
    }
    
    // Get primary color and store RGB values
    const primaryColor = styles.getPropertyValue('--primary-color').trim();
    const rgb = hexToRgb(primaryColor);
    
    if (rgb) {
        document.documentElement.style.setProperty('--primary-color-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    }
    
    // Get secondary color and store RGB values
    const secondaryColor = styles.getPropertyValue('--secondary-color').trim();
    const secondaryRgb = hexToRgb(secondaryColor);
    
    if (secondaryRgb) {
        document.documentElement.style.setProperty('--secondary-color-rgb', `${secondaryRgb.r}, ${secondaryRgb.g}, ${secondaryRgb.b}`);
    }
    
    // Get success color and store RGB values
    const successColor = styles.getPropertyValue('--success-color').trim();
    const successRgb = hexToRgb(successColor);
    
    if (successRgb) {
        document.documentElement.style.setProperty('--success-color-rgb', `${successRgb.r}, ${successRgb.g}, ${successRgb.b}`);
    }
    
    // Get background color and store RGB values
    const bgColor = styles.getPropertyValue('--bg-color').trim();
    const bgRgb = hexToRgb(bgColor);
    
    if (bgRgb) {
        document.documentElement.style.setProperty('--bg-color-rgb', `${bgRgb.r}, ${bgRgb.g}, ${bgRgb.b}`);
    }
}

// ======================
// THEME TOGGLE FUNCTIONALITY
// ======================

function initThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
        
        // Add keyboard support
        themeToggle.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleTheme();
            }
        });
    }
    
    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', handleSystemThemeChange);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    
    // Apply new theme
    document.documentElement.setAttribute('data-theme', newTheme);
    
    // Save preference to localStorage
    localStorage.setItem('barangaylink_theme', newTheme);
    
    // Update theme display
    updateThemeDisplay(newTheme);
    
    // Reinitialize RGB values for new theme
    setTimeout(initRGBValues, 100);
    
    // Show theme change notification
    showThemeNotification(newTheme);
    
    // Add transition class for smooth change
    document.body.classList.add('theme-transition');
    setTimeout(() => {
        document.body.classList.remove('theme-transition');
    }, 300);
}

function handleSystemThemeChange(e) {
    // Only change if user hasn't set a preference
    if (!localStorage.getItem('barangaylink_theme')) {
        const newTheme = e.matches ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        updateThemeDisplay(newTheme);
        initRGBValues();
    }
}

function updateThemeDisplay(theme) {
    const themeDisplay = document.getElementById('currentTheme');
    if (themeDisplay) {
        themeDisplay.textContent = theme.charAt(0).toUpperCase() + theme.slice(1);
    }
}

function showThemeNotification(theme) {
    const messages = {
        light: "Switched to Light Mode",
        dark: "Switched to Dark Mode"
    };
    
    showNotification(messages[theme], 'info');
}

// ======================
// ADDITIONAL THEME STYLES
// ======================

// Add CSS for theme transition
const themeStyles = document.createElement('style');
themeStyles.textContent = `
    .theme-transition * {
        transition: background-color 0.3s ease, 
                    border-color 0.3s ease, 
                    color 0.3s ease,
                    box-shadow 0.3s ease !important;
    }
    
    /* Smooth transitions for specific elements */
    .theme-transition .navbar,
    .theme-transition .card,
    .theme-transition .feature-card,
    .theme-transition .doc-card,
    .theme-transition .request-form-container,
    .theme-transition input,
    .theme-transition select,
    .theme-transition textarea,
    .theme-transition .btn {
        transition: all 0.3s ease !important;
    }
`;
document.head.appendChild(themeStyles);

// ======================
// ACCESSIBILITY FEATURES
// ======================

// Add skip to content link for accessibility
const skipLink = document.createElement('a');
skipLink.href = '#main-content';
skipLink.className = 'skip-to-content';
skipLink.textContent = 'Skip to main content';
skipLink.style.cssText = `
    position: absolute;
    top: -40px;
    left: 0;
    background: var(--primary-color);
    color: white;
    padding: 8px;
    z-index: 10001;
    text-decoration: none;
    border-radius: 0 0 4px 0;
`;
skipLink.addEventListener('focus', function() {
    this.style.top = '0';
});
document.body.prepend(skipLink);

// Add main content id to first main element
const mainContent = document.querySelector('main') || document.querySelector('.hero');
if (mainContent) {
    mainContent.id = 'main-content';
}

// ======================
// PERFORMANCE OPTIMIZATION
// ======================

// Debounce function for scroll events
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

// Optimize scroll events
window.addEventListener('scroll', debounce(function() {
    // Any scroll-dependent optimizations go here
}, 100));

// ======================
// PROGRESSIVE ENHANCEMENT
// ======================

// Check for JavaScript availability
document.documentElement.classList.add('js-enabled');

// Check for modern CSS features
if (window.CSS && CSS.supports('display', 'grid')) {
    document.documentElement.classList.add('css-grid');
}

// Check for localStorage availability
if (typeof Storage !== 'undefined') {
    document.documentElement.classList.add('localstorage');
} else {
    console.warn('localStorage is not available. Theme preferences will not be saved.');
}

// ======================
// ANALYTICS & USAGE TRACKING (For demo purposes only)
// ======================

function trackFeatureUsage(featureName) {
    // In a real application, this would send data to analytics service
    // For demo purposes, we'll just log to console
    console.log(`Feature used: ${featureName} at ${new Date().toISOString()}`);
    
    // Store in localStorage for demo
    const usage = JSON.parse(localStorage.getItem('barangaylink_usage') || '{}');
    usage[featureName] = (usage[featureName] || 0) + 1;
    usage.lastVisit = new Date().toISOString();
    localStorage.setItem('barangaylink_usage', JSON.stringify(usage));
}

// Track initial page load
trackFeatureUsage('page_visit');

// Track theme toggles
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        trackFeatureUsage('theme_toggle');
    });
}

// Track document requests
document.addEventListener('DOMContentLoaded', () => {
    const requestForm = document.getElementById('documentRequestForm');
    if (requestForm) {
        requestForm.addEventListener('submit', () => {
            trackFeatureUsage('document_request');
        });
    }
    
    const statusCheckBtn = document.getElementById('checkStatusBtn');
    if (statusCheckBtn) {
        statusCheckBtn.addEventListener('click', () => {
            trackFeatureUsage('status_check');
        });
    }
});