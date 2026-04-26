const API_BASE = 'http://localhost:8081';

function showMessage(selector, message, success = true) {
    const el = document.getElementById(selector);
    if (!el) return;
    el.textContent = message;
    el.className = success ? 'mt-4 text-center text-sm text-emerald-600' : 'mt-4 text-center text-sm text-red-600';
}

function saveAuth(token, email, role) {
    localStorage.setItem('civic_token', token);
    localStorage.setItem('civic_email', email);
    localStorage.setItem('civic_role', role);
}

function logout() {
    localStorage.removeItem('civic_token');
    localStorage.removeItem('civic_email');
    localStorage.removeItem('civic_role');
    window.location.href = 'index.html';
}

function initAuthButtons() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}

function setLoginMode(mode) {
    const passwordPanel = document.getElementById('passwordPanel');
    const otpPanel = document.getElementById('otpPanel');
    const passwordForm = document.getElementById('loginForm');
    const otpForm = document.getElementById('otpForm');
    const passwordBtn = document.getElementById('passwordModeBtn');
    const otpBtn = document.getElementById('otpModeBtn');
    const loginModeHint = document.getElementById('loginModeHint');
    if (!passwordPanel || !otpPanel || !passwordForm || !otpForm) return;

    const passwordActive = mode === 'password';
    passwordPanel.style.display = passwordActive ? 'block' : 'none';
    otpPanel.style.display = passwordActive ? 'none' : 'block';

    if (loginModeHint) {
        if (passwordActive) {
            loginModeHint.innerHTML = '<strong class="block text-slate-800 mb-1">Email & Password Login</strong> Use your registered email address and password if you already know your credentials.';
        } else {
            loginModeHint.innerHTML = '<strong class="block text-slate-800 mb-1">OTP Login</strong> Enter your email address, click Request OTP, and then type the OTP you received by email here.';
        }
    }

    if (passwordBtn && otpBtn) {
        passwordBtn.classList.toggle('btn-primary', passwordActive);
        passwordBtn.classList.toggle('btn-secondary', !passwordActive);
        otpBtn.classList.toggle('btn-primary', !passwordActive);
        otpBtn.classList.toggle('btn-secondary', passwordActive);
    }
}

async function loginUser(event) {
    event.preventDefault();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({email, password})
        });
        const data = await response.json();
        if (!response.ok) {
            showMessage('message', data.message || 'Login failed', false);
            return;
        }
        saveAuth(data.token, data.email, data.role);
        window.location.href = 'dashboard.html';
    } catch (error) {
        showMessage('message', 'Login failed. Check backend.', false);
    }
}

async function requestOtp(event) {
    event.preventDefault();
    const email = document.getElementById('otpEmail').value.trim();
    if (!email) {
        showMessage('message', 'Enter email for OTP', false);
        return;
    }
    const response = await fetch(`${API_BASE}/auth/request-otp`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email})
    });
    const data = await response.json();
    showMessage('message', data.message || 'OTP request sent');
}

async function loginWithOtp(event) {
    event.preventDefault();
    const email = document.getElementById('otpEmail').value.trim();
    const otp = document.getElementById('otpCode').value.trim();
    if (!email || !otp) {
        showMessage('message', 'Enter both email and OTP', false);
        return;
    }
    const response = await fetch(`${API_BASE}/auth/login-otp`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({email, otp})
    });
    const data = await response.json();
    if (!response.ok) {
        showMessage('message', data.message || 'OTP login failed', false);
        return;
    }
    saveAuth(data.token, data.email, data.role);
    window.location.href = 'dashboard.html';
}

async function registerUser(event) {
    event.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const role = document.getElementById('role').value;

    const response = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({name, email, password, role})
    });
    const data = await response.json();
    if (!response.ok) {
        showMessage('message', data.message || 'Register failed', false);
        return;
    }
    showMessage('message', 'Registration complete. Redirecting…');
    setTimeout(() => window.location.href = 'index.html', 1600);
}

function pageInit() {
    initAuthButtons();
    const loginForm = document.getElementById('loginForm');
    if (loginForm) loginForm.addEventListener('submit', loginUser);
    const passwordModeBtn = document.getElementById('passwordModeBtn');
    if (passwordModeBtn) {
        passwordModeBtn.addEventListener('click', () => setLoginMode('password'));
    }
    const otpModeBtn = document.getElementById('otpModeBtn');
    if (otpModeBtn) {
        otpModeBtn.addEventListener('click', () => setLoginMode('otp'));
    }
    const requestOtpBtn = document.getElementById('requestOtpBtn');
    if (requestOtpBtn) requestOtpBtn.addEventListener('click', requestOtp);
    const otpForm = document.getElementById('otpForm');
    if (otpForm) otpForm.addEventListener('submit', loginWithOtp);
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.addEventListener('submit', registerUser);

    if (document.getElementById('passwordModeBtn') && document.getElementById('otpModeBtn')) {
        setLoginMode('password');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', pageInit);
} else {
    pageInit();
}
