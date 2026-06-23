/* ==========================================================================
   BIO BOTTLE - AUTH JS (Form Handlers, Client Validations, Sessions)
   ========================================================================== */

// 1. Switch login/register forms
document.getElementById('show-register-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('login-form-container').classList.remove('active');
    document.getElementById('register-form-container').classList.add('active');
});

document.getElementById('show-login-btn')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('register-form-container').classList.remove('active');
    document.getElementById('login-form-container').classList.add('active');
});

// 2. Clear input validations errors
function clearAuthErrors() {
    const errorSpans = document.querySelectorAll('.error-msg');
    errorSpans.forEach(span => span.textContent = '');
}

// 3. User Login Action
async function handleLogin(e) {
    e.preventDefault();
    clearAuthErrors();

    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Simple email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        document.getElementById('login-email-error').textContent = 'Please enter a valid email address';
        return;
    }

    try {
        const response = await API.post('/auth/login', { email, password });
        
        // Save user details
        state.user = response;
        localStorage.setItem('user', JSON.stringify(response));

        // Update Nav Menu UI and redirect
        updateUIForAuthState();
        showToast(`Welcome back, ${response.fullname}!`, "success");
        
        // Redirect to admin dashboard if ADMIN, else standard dashboard
        if (response.role === 'ADMIN') {
            navigateTo('admin-dashboard');
        } else {
            navigateTo('user-dashboard');
        }
    } catch (err) {
        showToast(err.message || "Invalid credentials", "error");
    }
}

// 4. User Registration Action
async function handleRegister(e) {
    e.preventDefault();
    clearAuthErrors();

    const fullname = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const mobile = document.getElementById('register-mobile').value.trim();
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm-password').value;
    const acceptTerms = document.getElementById('register-terms').checked;

    let hasErrors = false;

    if (fullname.length < 2) {
        document.getElementById('register-name-error').textContent = 'Name must be at least 2 characters';
        hasErrors = true;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        document.getElementById('register-email-error').textContent = 'Please enter a valid email address';
        hasErrors = true;
    }

    if (password.length < 6) {
        document.getElementById('register-password-error').textContent = 'Password must be at least 6 characters';
        hasErrors = true;
    }

    if (password !== confirmPassword) {
        document.getElementById('register-confirm-password-error').textContent = 'Passwords do not match';
        hasErrors = true;
    }

    if (!acceptTerms) {
        showToast("You must accept the Terms and Conditions to proceed", "warning");
        hasErrors = true;
    }

    if (hasErrors) return;

    try {
        const response = await API.post('/auth/register', { fullname, email, mobile, password });
        
        // Save user details
        state.user = response;
        localStorage.setItem('user', JSON.stringify(response));

        // Update Navigation Menu UI
        updateUIForAuthState();
        showToast("Account created successfully! Welcome to Bio Bottle.", "success");
        navigateTo('user-dashboard');
        
        // Reset registration fields
        document.getElementById('register-form').reset();
    } catch (err) {
        showToast(err.message || "Registration failed", "error");
    }
}

// 5. Update Profile details
async function handleUpdateProfile(e) {
    e.preventDefault();

    const fullname = document.getElementById('profile-name').value.trim();
    const email = document.getElementById('profile-email').value.trim();
    const mobile = document.getElementById('profile-mobile').value.trim();
    const password = document.getElementById('profile-password').value;

    const payload = { fullname, email, mobile };
    if (password && password.trim() !== '') {
        if (password.length < 6) {
            showToast("New password must be at least 6 characters", "warning");
            return;
        }
        payload.password = password;
    }

    try {
        const updatedUser = await API.put('/users/profile', payload);
        
        // Update user state session (retain token)
        state.user.fullname = updatedUser.fullname;
        state.user.email = updatedUser.email;
        state.user.mobile = updatedUser.mobile;
        state.user.ecoPoints = updatedUser.ecoPoints;
        
        localStorage.setItem('user', JSON.stringify(state.user));
        
        showToast("Profile settings updated successfully!", "success");
        
        // Refresh sidebar view details
        document.getElementById('sidebar-fullname').textContent = state.user.fullname;
        document.getElementById('sidebar-avatar').textContent = state.user.fullname.charAt(0).toUpperCase();
        document.getElementById('dash-user-name').textContent = state.user.fullname;
    } catch (err) {
        showToast(err.message || "Failed to update profile", "error");
    }
}

// 6. User Logout Action
function handleLogout() {
    state.user = null;
    localStorage.removeItem('user');
    updateUIForAuthState();
    showToast("Successfully logged out.", "success");
    navigateTo('home');
}
