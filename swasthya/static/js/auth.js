// Authentication System with LocalStorage
class AuthSystem {
    constructor() {
        this.init();
    }

    init() {
        // Check if user is logged in on page load
        if (this.isLoggedIn()) {
            this.showDashboard();
        } else {
            this.showLogin();
        }
    }

    isLoggedIn() {
        return localStorage.getItem('userLoggedIn') === 'true';
    }

    getCurrentUser() {
        return localStorage.getItem('userEmail');
    }

    login(email) {
        localStorage.setItem('userLoggedIn', 'true');
        localStorage.setItem('userEmail', email);
        this.showDashboard();
    }

    logout() {
        localStorage.removeItem('userLoggedIn');
        localStorage.removeItem('userEmail');
        window.location.href = '/';
    }

    showLogin() {
        const loginSection = document.getElementById('loginSection');
        const dashboardSection = document.getElementById('dashboardSection');
        
        if (loginSection) loginSection.style.display = 'block';
        if (dashboardSection) dashboardSection.style.display = 'none';
    }

    showDashboard() {
        const loginSection = document.getElementById('loginSection');
        const dashboardSection = document.getElementById('dashboardSection');
        const userEmailElements = document.querySelectorAll('#userEmail');
        
        if (loginSection) loginSection.style.display = 'none';
        if (dashboardSection) dashboardSection.style.display = 'block';
        
        // Update user email displays
        const email = this.getCurrentUser();
        userEmailElements.forEach(element => {
            if (element) element.textContent = email;
        });
    }
}

// Tab switching functionality
function showTab(tabName) {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const tabBtns = document.querySelectorAll('.tab-btn');
    
    tabBtns.forEach(btn => btn.classList.remove('active'));
    
    if (tabName === 'login') {
        loginForm.style.display = 'block';
        signupForm.style.display = 'none';
        tabBtns[0].classList.add('active');
    } else {
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
        tabBtns[1].classList.add('active');
    }
}

// Form submissions
document.addEventListener('DOMContentLoaded', function() {
    const auth = new AuthSystem();
    
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;
            
            if (email && password) {
                auth.login(email);
            } else {
                alert('Please fill in all fields');
            }
        });
    }
    
    // Signup form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;
            
            if (name && email && password) {
                // Store user info (in real app, you'd send to backend)
                localStorage.setItem('userName', name);
                auth.login(email);
            } else {
                alert('Please fill in all fields');
            }
        });
    }
});

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('userLoggedIn');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        window.location.href = '/';
    }
}

// Check authentication on all pages
function checkAuth() {
    if (!localStorage.getItem('userLoggedIn')) {
        window.location.href = '/';
        return false;
    }
    return true;
}

// Export for use in other files
window.AuthSystem = AuthSystem;
window.checkAuth = checkAuth;
