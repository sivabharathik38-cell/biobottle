/* ==========================================================================
   BIO BOTTLE - CORE JS (Routing, State Management, API Service, UI Controls)
   ========================================================================== */

// 1. Global App State
const state = {
    user: JSON.parse(localStorage.getItem('user')) || null,
    currentScannedBottle: null,
    activeDashboardTab: 'overview',
    activeAdminTab: 'overview'
};

// 2. API Handler Utility
const API = {
    baseUrl: '/api',

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        
        // Prepare headers
        const headers = options.headers || {};
        if (state.user && state.user.token) {
            headers['Authorization'] = `Bearer ${state.user.token}`;
        }
        
        if (!(options.body instanceof FormData) && !headers['Content-Type']) {
            headers['Content-Type'] = 'application/json';
        }

        const config = {
            ...options,
            headers
        };

        showLoader(true);
        try {
            const response = await fetch(url, config);
            
            // Check unauthorized session expiration or forbidden access
            if (response.status === 401 || response.status === 403) {
                handleLogout();
                showToast("Session expired or invalid. Please login again.", "warning");
                throw new Error("Unauthorized");
            }
            
            // For endpoints returning no content (e.g. void endpoints) or if response is empty
            const contentType = response.headers.get("content-type");
            let data = null;
            if (contentType && contentType.includes("application/json")) {
                data = await response.json();
            } else {
                data = await response.text();
            }

            if (!response.ok) {
                const errMsg = (data && data.message) || (data && data.error) || "An API error occurred";
                throw new Error(errMsg);
            }
            return data;
        } catch (error) {
            console.error(`API Error on ${endpoint}:`, error);
            throw error;
        } finally {
            showLoader(false);
        }
    },

    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },

    post(endpoint, body) {
        const options = {
            method: 'POST',
            body: body instanceof FormData ? body : JSON.stringify(body)
        };
        return this.request(endpoint, options);
    },

    put(endpoint, body) {
        const options = {
            method: 'PUT',
            body: body instanceof FormData ? body : JSON.stringify(body)
        };
        return this.request(endpoint, options);
    }
};

// 3. SPA Router Logic
function navigateTo(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll('.app-page');
    pages.forEach(p => p.classList.remove('active'));
    
    // Show target page
    const targetPage = document.getElementById(`page-${pageId}`);
    if (targetPage) {
        targetPage.classList.add('active');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        console.error(`Page not found: page-${pageId}`);
        return;
    }

    // Update active navbar item
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.classList.remove('active');
        if (pageId === 'home') {
            if (item.getAttribute('href') === '#home') {
                item.classList.add('active');
            }
        } else if (item.getAttribute('data-page') === pageId) {
            item.classList.add('active');
        }
    });

    // Trigger page-specific data loaders
    if (pageId === 'user-dashboard') {
        if (!checkAuthentication()) return;
        loadDashboardData();
    } else if (pageId === 'admin-dashboard') {
        if (!checkAuthentication() || state.user.role !== 'ADMIN') {
            navigateTo('home');
            showToast("Access Denied: Admins only", "error");
            return;
        }
        loadAdminDashboardData();
    } else if (pageId === 'rewards') {
        if (!checkAuthentication()) return;
        loadRewardsPageData();
    } else if (pageId === 'leaderboard') {
        loadLeaderboardData();
    }
}

function checkAuthentication() {
    if (!state.user) {
        navigateTo('login-register');
        showToast("Please login to access this page", "warning");
        return false;
    }
    return true;
}

// Scroll into section on Home Page
function scrollToSection(sectionId) {
    navigateTo('home');
    setTimeout(() => {
        const section = document.getElementById(sectionId);
        if (section) {
            section.scrollIntoView({ behavior: 'smooth' });
            
            // Highlight only the clicked section nav-item
            const navItems = document.querySelectorAll('.nav-item');
            navItems.forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('href') === `#${sectionId}`) {
                    item.classList.add('active');
                }
            });
        }
    }, 100);
}

// 4. Authentication State Watcher
function updateUIForAuthState() {
    const authContainer = document.getElementById('auth-status-container');
    const mobileAuthContainer = document.getElementById('mobile-auth-status-container');
    const authRequiredElements = document.querySelectorAll('.auth-required');
    const adminElements = document.querySelectorAll('.admin-only');

    if (state.user) {
        // Authenticated layout
        const authHtml = `
            <div class="user-profile-badge" onclick="navigateTo('user-dashboard')">
                <span class="user-badge-name">${state.user.fullname.split(' ')[0]}</span>
                <span class="material-symbols-outlined">account_circle</span>
            </div>
        `;
        if (authContainer) authContainer.innerHTML = authHtml;
        if (mobileAuthContainer) mobileAuthContainer.innerHTML = authHtml;
        
        // Show auth required tabs
        authRequiredElements.forEach(el => el.style.display = 'block');
        
        // Show/hide admin section
        if (state.user.role === 'ADMIN') {
            adminElements.forEach(el => el.style.display = 'block');
        } else {
            adminElements.forEach(el => el.style.display = 'none');
        }
    } else {
        // Guest layout
        const guestHtml = `
            <button id="nav-login-btn" class="btn btn-outline btn-block" onclick="navigateTo('login-register')">Login</button>
        `;
        if (authContainer) authContainer.innerHTML = guestHtml;
        if (mobileAuthContainer) mobileAuthContainer.innerHTML = guestHtml;
        
        // Hide auth required tabs
        authRequiredElements.forEach(el => el.style.display = 'none');
        adminElements.forEach(el => el.style.display = 'none');
    }
}

// 5. Toast alerts
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    let icon = 'info';
    if (type === 'success') icon = 'check_circle';
    if (type === 'error') icon = 'error';
    if (type === 'warning') icon = 'warning';

    toast.innerHTML = `
        <span class="material-symbols-outlined">${icon}</span>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Auto-remove after 4 seconds
    setTimeout(() => {
        toast.style.animation = 'slideUp 0.3s ease reverse forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// 6. Loading screen controls
function showLoader(show) {
    const loader = document.getElementById('loading-overlay');
    if (show) {
        loader.classList.add('active');
    } else {
        loader.classList.remove('active');
    }
}

// 7. Theme Controls
function initTheme() {
    const themeBtn = document.getElementById('theme-toggle');
    const storedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', storedTheme);
    updateThemeIcon(storedTheme);

    themeBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    const themeIcon = document.querySelector('#theme-toggle span');
    if (themeIcon) {
        themeIcon.textContent = theme === 'light' ? 'dark_mode' : 'light_mode';
    }
}

// 8. Bootstrap Actions
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    updateUIForAuthState();

    // Link dynamic page routes to menu elements
    document.querySelectorAll('.nav-links a:not([onclick])').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.getAttribute('data-page');
            navigateTo(page);
            
            // Auto close mobile drawer on navigate
            const navLinks = document.querySelector('.nav-links');
            if (navLinks) {
                navLinks.classList.remove('active');
            }
        });
    });

    // Handle links with direct onclick scroll behaviors
    document.querySelectorAll('.nav-links a[onclick]').forEach(link => {
        link.addEventListener('click', () => {
            const navLinks = document.querySelector('.nav-links');
            if (navLinks) {
                navLinks.classList.remove('active');
            }
        });
    });

    // Mobile Menu Toggle logic
    const menuToggle = document.querySelector('.mobile-menu-toggle');
    const navLinks = document.querySelector('.nav-links');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navLinks.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navLinks.contains(e.target) && !menuToggle.contains(e.target)) {
                navLinks.classList.remove('active');
            }
        });
    }

    // Parallax background details
    document.addEventListener('mousemove', (e) => {
        const bottle = document.querySelector('.parallax-element');
        if (bottle) {
            const x = (window.innerWidth - e.pageX * 2) / 100;
            const y = (window.innerHeight - e.pageY * 2) / 100;
            bottle.style.transform = `translate(${x}px, ${y}px) rotate(${x/2}deg)`;
        }
    });

    // Animate stats numbers if viewport scrolling triggers it
    initAnimatedCounters();
});

function initAnimatedCounters() {
    const counters = document.querySelectorAll('.counter-value');
    const speed = 200; // The higher the slower

    const runCounters = () => {
        counters.forEach(counter => {
            const updateCount = () => {
                const target = +counter.getAttribute('data-target');
                const count = +counter.innerText.replace(/,/g, '');
                
                // Lower increment for smaller speed transitions
                const inc = target / speed;
                
                if (count < target) {
                    counter.innerText = Math.ceil(count + inc).toLocaleString();
                    setTimeout(updateCount, 1);
                } else {
                    counter.innerText = target.toLocaleString();
                }
            };
            updateCount();
        });
    };

    // Trigger on visibility
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                runCounters();
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });

    const statsSection = document.querySelector('.impact-stats');
    if (statsSection) {
        observer.observe(statsSection);
    }
}
