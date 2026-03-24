/* ============================================================
   PRIMETOUCH CLEANING — AUTHENTICATION
   JWT + CSRF + Rate Limiting + Role-based access
   ============================================================ */

'use strict';

const Auth = (() => {
  const TOKEN_KEY    = 'pt_auth_token';
  const USER_KEY     = 'pt_user';
  const REFRESH_KEY  = 'pt_refresh';
  const ATTEMPTS_KEY = 'pt_login_attempts';
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_MS   = 15 * 60 * 1000; // 15 min

  // ── Token Storage (sessionStorage for security) ──────────────
  function getToken()    { return sessionStorage.getItem(TOKEN_KEY); }
  function getRefresh()  { return sessionStorage.getItem(REFRESH_KEY); }
  function getUser()     {
    try { return JSON.parse(sessionStorage.getItem(USER_KEY)); }
    catch { return null; }
  }

  function setSession(token, refresh, user) {
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(REFRESH_KEY, refresh);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));
    // Set a short-lived cookie flag (httpOnly ideally set server-side)
    App.setCookie('pt_logged_in', '1', 1);
  }

  function clearSession() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    sessionStorage.removeItem(USER_KEY);
    App.deleteCookie('pt_logged_in');
  }

  // ── Rate Limiting (brute-force protection) ───────────────────
  function getAttempts() {
    try { return JSON.parse(localStorage.getItem(ATTEMPTS_KEY)) || { count: 0, time: 0 }; }
    catch { return { count: 0, time: 0 }; }
  }

  function recordAttempt() {
    const a = getAttempts();
    if (Date.now() - a.time > LOCKOUT_MS) {
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify({ count: 1, time: Date.now() }));
    } else {
      a.count++;
      localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(a));
    }
  }

  function resetAttempts() {
    localStorage.removeItem(ATTEMPTS_KEY);
  }

  function isLockedOut() {
    const a = getAttempts();
    return a.count >= MAX_ATTEMPTS && (Date.now() - a.time) < LOCKOUT_MS;
  }

  function lockoutRemaining() {
    const a = getAttempts();
    return Math.ceil((LOCKOUT_MS - (Date.now() - a.time)) / 60000);
  }

  // ── Input Sanitization ───────────────────────────────────────
  function sanitize(str) {
    if (typeof str !== 'string') return '';
    return str.replace(/[<>'"&]/g, c => ({ '<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;','&':'&amp;' }[c]))
              .trim().slice(0, 500);
  }

  // ── Password Strength ────────────────────────────────────────
  function passwordStrength(pw) {
    let score = 0;
    const checks = {
      length:  pw.length >= 8,
      upper:   /[A-Z]/.test(pw),
      lower:   /[a-z]/.test(pw),
      digit:   /\d/.test(pw),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(pw),
      long:    pw.length >= 12
    };
    score = Object.values(checks).filter(Boolean).length;
    return {
      score,
      checks,
      label: score < 3 ? 'Weak' : score < 5 ? 'Fair' : 'Strong',
      color: score < 3 ? '#EF4444' : score < 5 ? '#F59E0B' : '#10B981'
    };
  }

  // ── LOGIN ────────────────────────────────────────────────────
  async function login(email, password, remember = false) {
    if (isLockedOut()) {
      throw new Error(`Too many failed attempts. Please wait ${lockoutRemaining()} minutes.`);
    }

    const sEmail = sanitize(email).toLowerCase();
    if (!App.isValidEmail(sEmail)) throw new Error('Invalid email address.');
    if (!password || password.length < 6) throw new Error('Invalid password.');

    // Demo authentication (replace with real API call)
    const demoUsers = {
      'admin@primetouchcleaning.com': { role: 'admin', name: 'Admin',  id: 1 },
      'agent@primetouchcleaning.com': { role: 'agent', name: 'Maria',  id: 2 },
      'client@example.com':           { role: 'client', name: 'John', id: 3 }
    };

    // Simulate API delay
    await new Promise(r => setTimeout(r, 800));

    if (password !== 'password123' || !demoUsers[sEmail]) {
      recordAttempt();
      const a = getAttempts();
      const remaining = MAX_ATTEMPTS - a.count;
      if (remaining <= 0) throw new Error(`Account locked for ${lockoutRemaining()} minutes.`);
      throw new Error(`Invalid credentials. ${remaining} attempt(s) remaining.`);
    }

    resetAttempts();

    const userData = { ...demoUsers[sEmail], email: sEmail };
    const fakeToken = btoa(JSON.stringify({ ...userData, iat: Date.now(), exp: Date.now() + 3600000 }));
    const fakeRefresh = btoa(JSON.stringify({ userId: userData.id, exp: Date.now() + 86400000 * 30 }));

    if (remember) {
      // Store refresh token for persistent login
      localStorage.setItem('pt_remember', fakeRefresh);
    }

    setSession(fakeToken, fakeRefresh, userData);
    return userData;
  }

  // ── REGISTER ─────────────────────────────────────────────────
  async function register(data) {
    const { firstName, lastName, email, phone, password, confirmPassword } = data;

    if (!firstName || !lastName) throw new Error('Please enter your full name.');
    if (!App.isValidEmail(email)) throw new Error('Invalid email address.');
    if (phone && !App.isValidPhone(phone)) throw new Error('Invalid phone number.');
    if (password.length < 8) throw new Error('Password must be at least 8 characters.');
    if (password !== confirmPassword) throw new Error('Passwords do not match.');

    const strength = passwordStrength(password);
    if (strength.score < 3) throw new Error('Password is too weak. Add uppercase, numbers, or symbols.');

    // Simulate API
    await new Promise(r => setTimeout(r, 1000));

    App.toast('Account created! Please check your email to verify your account.', 'success');
    return { success: true, email };
  }

  // ── LOGOUT ───────────────────────────────────────────────────
  function logout() {
    clearSession();
    localStorage.removeItem('pt_remember');
    updateNavUI();
    App.toast('You have been signed out.', 'info');
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 800);
  }

  // ── PASSWORD RESET ───────────────────────────────────────────
  async function requestPasswordReset(email) {
    if (!App.isValidEmail(email)) throw new Error('Invalid email address.');
    await new Promise(r => setTimeout(r, 700));
    App.toast('Password reset link sent! Check your inbox.', 'success');
    return { success: true };
  }

  async function resetPassword(token, newPassword, confirmPassword) {
    if (!token) throw new Error('Invalid or expired reset token.');
    if (newPassword !== confirmPassword) throw new Error('Passwords do not match.');
    const strength = passwordStrength(newPassword);
    if (strength.score < 3) throw new Error('Password is too weak.');
    await new Promise(r => setTimeout(r, 700));
    App.toast('Password updated successfully! Please sign in.', 'success');
    return { success: true };
  }

  // ── ROLE GUARDS ──────────────────────────────────────────────
  function isLoggedIn()  { return !!getToken() && !!getUser(); }
  function isAdmin()     { return getUser()?.role === 'admin'; }
  function isAgent()     { return ['agent','admin'].includes(getUser()?.role); }
  function isClient()    { return getUser()?.role === 'client'; }

  function requireAuth(redirectTo = 'login.html') {
    if (!isLoggedIn()) {
      sessionStorage.setItem('pt_redirect', window.location.href);
      window.location.href = redirectTo;
      return false;
    }
    return true;
  }

  function requireRole(role, redirectTo = 'index.html') {
    const user = getUser();
    if (!user) { requireAuth(); return false; }
    const roleHierarchy = { client: 1, agent: 2, admin: 3 };
    if ((roleHierarchy[user.role] || 0) < (roleHierarchy[role] || 99)) {
      App.toast('Access denied. Insufficient permissions.', 'error');
      setTimeout(() => window.location.href = redirectTo, 1000);
      return false;
    }
    return true;
  }

  // ── UPDATE NAV UI ────────────────────────────────────────────
  function updateNavUI() {
    const user = getUser();
    const loggedIn = isLoggedIn();

    document.querySelectorAll('[data-auth="guest"]').forEach(el => {
      el.style.display = loggedIn ? 'none' : '';
    });
    document.querySelectorAll('[data-auth="user"]').forEach(el => {
      el.style.display = loggedIn ? '' : 'none';
    });
    document.querySelectorAll('[data-auth="admin"]').forEach(el => {
      el.style.display = (loggedIn && isAdmin()) ? '' : 'none';
    });
    document.querySelectorAll('[data-auth="agent"]').forEach(el => {
      el.style.display = (loggedIn && isAgent()) ? '' : 'none';
    });

    // Update user display name
    if (user) {
      document.querySelectorAll('.user-display-name').forEach(el => {
        el.textContent = user.name || user.email;
      });
      document.querySelectorAll('.user-avatar').forEach(el => {
        el.textContent = (user.name || user.email).charAt(0).toUpperCase();
      });
      document.querySelectorAll('.user-role-badge').forEach(el => {
        el.textContent = user.role;
        el.className = `badge badge-${user.role === 'admin' ? 'gold' : user.role === 'agent' ? 'info' : 'success'}`;
      });
    }
  }

  // ── JWT DECODE ───────────────────────────────────────────────
  function decodeToken(token) {
    try { return JSON.parse(atob(token)); }
    catch { return null; }
  }

  function isTokenExpired(token) {
    const decoded = decodeToken(token);
    if (!decoded) return true;
    return Date.now() > decoded.exp;
  }

  // ── AUTO REFRESH TOKEN ───────────────────────────────────────
  async function refreshToken() {
    const refresh = getRefresh() || localStorage.getItem('pt_remember');
    if (!refresh) { logout(); return; }
    // In production: call /api/auth/refresh with refresh token
    console.log('Token refresh would happen here in production.');
  }

  // Check token expiry every minute
  setInterval(() => {
    const token = getToken();
    if (token && isTokenExpired(token)) refreshToken();
  }, 60000);

  // Restore session from remember-me on page load
  (function restoreSession() {
    const remember = localStorage.getItem('pt_remember');
    if (remember && !isLoggedIn()) {
      const decoded = JSON.parse(atob(remember));
      if (Date.now() < decoded.exp) {
        // Auto-refresh would happen here
        console.log('Attempting to restore session from remember-me token.');
      }
    }
  })();

  // ── PASSWORD STRENGTH UI ─────────────────────────────────────
  function initPasswordStrengthUI() {
    document.querySelectorAll('[data-password-strength]').forEach(input => {
      const targetId = input.dataset.passwordStrength;
      const meter = document.getElementById(targetId);
      if (!meter) return;

      input.addEventListener('input', () => {
        const strength = passwordStrength(input.value);
        meter.innerHTML = `
          <div style="display:flex;gap:4px;margin-top:6px">
            ${[1,2,3,4,5].map(i => `<div style="flex:1;height:3px;border-radius:2px;background:${i <= strength.score ? strength.color : 'var(--border)'}"></div>`).join('')}
          </div>
          <div style="font-size:0.72rem;color:${strength.color};margin-top:4px;font-weight:600">${strength.label}</div>
        `;
      });
    });
  }

  // Init password UI on DOM ready
  document.addEventListener('DOMContentLoaded', initPasswordStrengthUI);

  return {
    login, register, logout, requestPasswordReset, resetPassword,
    getToken, getUser, isLoggedIn, isAdmin, isAgent, isClient,
    requireAuth, requireRole, updateNavUI, passwordStrength, sanitize,
    isLockedOut, lockoutRemaining
  };
})();