/* ============================================================
   PRIMETOUCH CLEANING — CORE APP
   Theme, Navigation, Language, Global Utils
   ============================================================ */

'use strict';

const App = (() => {
  // ── State ──────────────────────────────────────────────────
  let currentTheme = localStorage.getItem('pt_theme') || 'light';
  let currentLang  = localStorage.getItem('pt_lang')  || 'en';
  let isMenuOpen   = false;

  // ── i18n ────────────────────────────────────────────────────
  const translations = {
    en: {
      nav_home:        'Home',
      nav_services:    'Services',
      nav_booking:     'Book Now',
      nav_about:       'About',
      nav_contact:     'Contact',
      nav_login:       'Sign In',
      nav_dashboard:   'Dashboard',
      nav_logout:      'Sign Out',
      hero_badge:      'Premium Cleaning Service',
      hero_title:      'Your Home Deserves the <em>Best Care</em>',
      hero_subtitle:   'Professional, bonded and insured cleaning services. Satisfaction guaranteed on every visit.',
      hero_book:       'Book a Cleaning',
      hero_learn:      'Our Services',
      book_now:        'Book Now',
      get_quote:       'Get a Free Quote',
      learn_more:      'Learn More',
      footer_rights:   '© 2024 PrimeTouch Cleaning. All rights reserved.',
      ssl_secure:      '🔒 SSL Secured',
      toggle_dark:     'Dark Mode',
      toggle_light:    'Light Mode',
    },
    fr: {
      nav_home:        'Accueil',
      nav_services:    'Services',
      nav_booking:     'Réserver',
      nav_about:       'À Propos',
      nav_contact:     'Contact',
      nav_login:       'Connexion',
      nav_dashboard:   'Tableau de Bord',
      nav_logout:      'Déconnexion',
      hero_badge:      'Service de Nettoyage Premium',
      hero_title:      'Votre Maison Mérite le <em>Meilleur Soin</em>',
      hero_subtitle:   'Services de nettoyage professionnels, certifiés et assurés. Satisfaction garantie.',
      hero_book:       'Réserver un Nettoyage',
      hero_learn:      'Nos Services',
      book_now:        'Réserver',
      get_quote:       'Devis Gratuit',
      learn_more:      'En Savoir Plus',
      footer_rights:   '© 2024 PrimeTouch Cleaning. Tous droits réservés.',
      ssl_secure:      '🔒 SSL Sécurisé',
      toggle_dark:     'Mode Sombre',
      toggle_light:    'Mode Clair',
    },
    es: {
      nav_home:        'Inicio',
      nav_services:    'Servicios',
      nav_booking:     'Reservar',
      nav_about:       'Acerca de',
      nav_contact:     'Contacto',
      nav_login:       'Iniciar Sesión',
      nav_dashboard:   'Panel',
      nav_logout:      'Cerrar Sesión',
      hero_badge:      'Servicio de Limpieza Premium',
      hero_title:      'Tu Hogar Merece el <em>Mejor Cuidado</em>',
      hero_subtitle:   'Servicios de limpieza profesionales, seguros y certificados. Satisfacción garantizada.',
      hero_book:       'Reservar Limpieza',
      hero_learn:      'Nuestros Servicios',
      book_now:        'Reservar',
      get_quote:       'Cotización Gratis',
      learn_more:      'Más Información',
      footer_rights:   '© 2024 PrimeTouch Cleaning. Todos los derechos reservados.',
      ssl_secure:      '🔒 SSL Seguro',
      toggle_dark:     'Modo Oscuro',
      toggle_light:    'Modo Claro',
    }
  };

  // ── THEME ────────────────────────────────────────────────────
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pt_theme', theme);
    currentTheme = theme;
    // Update toggle button icon
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('title', t(theme === 'dark' ? 'toggle_light' : 'toggle_dark'));
    });
  }

  function toggleTheme() {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
  }

  // ── LANGUAGE ─────────────────────────────────────────────────
  function t(key) {
    return (translations[currentLang] || translations['en'])[key] || key;
  }

  function applyLanguage(lang) {
    if (!translations[lang]) return;
    currentLang = lang;
    localStorage.setItem('pt_lang', lang);
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      const val = t(key);
      if (val.includes('<')) el.innerHTML = val;
      else el.textContent = val;
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });
  }

  // ── NAVBAR SCROLL ────────────────────────────────────────────
  function initNavbar() {
    const navbar = document.querySelector('.navbar');
    if (!navbar) return;

    const onScroll = () => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Hamburger
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    if (hamburger && mobileMenu) {
      hamburger.addEventListener('click', () => {
        isMenuOpen = !isMenuOpen;
        hamburger.classList.toggle('open', isMenuOpen);
        mobileMenu.classList.toggle('open', isMenuOpen);
        document.body.style.overflow = isMenuOpen ? 'hidden' : '';
      });
    }

    // Close mobile menu on link click
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        isMenuOpen = false;
        hamburger?.classList.remove('open');
        mobileMenu?.classList.remove('open');
        document.body.style.overflow = '';
      });
    });

    // Active link detection
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
      const href = link.getAttribute('href')?.split('/').pop();
      if (href === currentPath) link.classList.add('active');
    });
  }

  // ── BACK TO TOP ──────────────────────────────────────────────
  function initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    window.addEventListener('scroll', () => {
      btn.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
  }

  // ── INTERSECTION OBSERVER (Scroll Reveal) ────────────────────
  function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.style.animationPlayState = 'running';
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('[data-reveal]').forEach((el, i) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`;
      el.style.animationPlayState = 'paused';
      observer.observe(el);
    });

    // Once in-view
    document.querySelectorAll('[data-reveal].in-view').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });

    // Watch for in-view mutation
    const styleObserver = new MutationObserver((mutations) => {
      mutations.forEach(m => {
        if (m.target.classList.contains('in-view')) {
          m.target.style.opacity = '1';
          m.target.style.transform = 'none';
        }
      });
    });
    document.querySelectorAll('[data-reveal]').forEach(el => styleObserver.observe(el, { attributes: true }));
  }

  // ── COUNTER ANIMATION ────────────────────────────────────────
  function animateCounter(el, target, duration = 1800) {
    let start = 0;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);
      const suffix = el.dataset.suffix || '';
      const prefix = el.dataset.prefix || '';
      el.textContent = prefix + Math.floor(ease * target).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function initCounters() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseFloat(el.dataset.count);
          animateCounter(el, target);
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    document.querySelectorAll('[data-count]').forEach(el => observer.observe(el));
  }

  // ── ACCORDION ────────────────────────────────────────────────
  function initAccordions() {
    document.querySelectorAll('.accordion-header').forEach(header => {
      header.addEventListener('click', () => {
        const item = header.closest('.accordion-item');
        const isOpen = item.classList.contains('open');
        // Close all others in same group
        const group = item.closest('.accordion');
        group?.querySelectorAll('.accordion-item.open').forEach(i => i.classList.remove('open'));
        if (!isOpen) item.classList.add('open');
      });
    });
  }

  // ── DROPDOWNS ────────────────────────────────────────────────
  function initDropdowns() {
    document.querySelectorAll('.dropdown').forEach(dd => {
      const trigger = dd.querySelector('[data-dropdown-trigger]');
      trigger?.addEventListener('click', e => {
        e.stopPropagation();
        document.querySelectorAll('.dropdown.open').forEach(d => {
          if (d !== dd) d.classList.remove('open');
        });
        dd.classList.toggle('open');
      });
    });
    document.addEventListener('click', () => {
      document.querySelectorAll('.dropdown.open').forEach(d => d.classList.remove('open'));
    });
  }

  // ── TABS ─────────────────────────────────────────────────────
  function initTabs() {
    document.querySelectorAll('.tabs').forEach(tabGroup => {
      tabGroup.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.tab;
          tabGroup.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const panel = document.querySelector(target);
          const container = panel?.closest('[data-tab-panels]') || document.body;
          container.querySelectorAll('[data-tab-panel]').forEach(p => p.classList.add('hidden'));
          panel?.classList.remove('hidden');
        });
      });
    });
  }

  // ── MODALS ───────────────────────────────────────────────────
  function openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    setTimeout(() => modal.classList.add('open'), 10);
  }

  function closeModal(id) {
    const modal = id ? document.getElementById(id) : document.querySelector('.modal-backdrop.open');
    if (!modal) return;
    modal.classList.remove('open');
    setTimeout(() => {
      modal.style.display = 'none';
      document.body.style.overflow = '';
    }, 300);
  }

  function initModals() {
    document.querySelectorAll('[data-modal-open]').forEach(btn => {
      btn.addEventListener('click', () => openModal(btn.dataset.modalOpen));
    });
    document.querySelectorAll('.modal-close, [data-modal-close]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.modalClose || btn.closest('.modal-backdrop')?.id;
        closeModal(id);
      });
    });
    document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', e => {
        if (e.target === backdrop) closeModal(backdrop.id);
      });
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const open = document.querySelector('.modal-backdrop[style*="flex"]');
        if (open) closeModal(open.id);
      }
    });
  }

  // ── TOAST ────────────────────────────────────────────────────
  function toast(message, type = 'success', duration = 4000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }

    const icons = { success: '✓', error: '✕', warning: '⚠', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `toast ${type !== 'success' ? type : ''}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || '✓'}</span>
      <span class="toast-msg">${message}</span>
      <span class="toast-close">✕</span>
    `;

    container.appendChild(toast);

    toast.querySelector('.toast-close').addEventListener('click', () => removeToast(toast));

    const timer = setTimeout(() => removeToast(toast), duration);
    toast._timer = timer;
  }

  function removeToast(toast) {
    clearTimeout(toast._timer);
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(20px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }

  // ── LOADING STATE ────────────────────────────────────────────
  function setLoading(btn, state) {
    if (state) {
      btn.classList.add('loading');
      btn.disabled = true;
      const text = btn.querySelector('.btn-text') || btn;
      btn._originalText = text.innerHTML;
    } else {
      btn.classList.remove('loading');
      btn.disabled = false;
      const text = btn.querySelector('.btn-text') || btn;
      if (btn._originalText) text.innerHTML = btn._originalText;
    }
  }

  // ── FORM VALIDATION ──────────────────────────────────────────
  function validateForm(form) {
    let isValid = true;
    form.querySelectorAll('[required]').forEach(field => {
      const error = field.parentNode.querySelector('.form-error');
      if (!field.value.trim()) {
        field.classList.add('error');
        if (error) error.textContent = 'This field is required';
        isValid = false;
      } else if (field.type === 'email' && !isValidEmail(field.value)) {
        field.classList.add('error');
        if (error) error.textContent = 'Please enter a valid email address';
        isValid = false;
      } else {
        field.classList.remove('error');
        if (error) error.textContent = '';
      }
    });
    return isValid;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function isValidPhone(phone) {
    return /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(phone);
  }

  // ── FORMAT HELPERS ───────────────────────────────────────────
  function formatCurrency(amount, currency = 'USD') {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount);
  }

  function formatDate(date, opts = {}) {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric', month: 'long', day: 'numeric', ...opts
    }).format(new Date(date));
  }

  function formatTime(time) {
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    return `${hour > 12 ? hour - 12 : hour || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
  }

  function generateRef() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    return 'PT' + Array.from({length: 8}, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  }

  // ── COOKIE HELPERS ───────────────────────────────────────────
  function setCookie(name, value, days) {
    const d = new Date();
    d.setTime(d.getTime() + days * 24 * 60 * 60 * 1000);
    document.cookie = `${name}=${encodeURIComponent(value)};expires=${d.toUTCString()};path=/;SameSite=Strict${location.protocol === 'https:' ? ';Secure' : ''}`;
  }

  function getCookie(name) {
    const v = document.cookie.split(';').find(c => c.trim().startsWith(name + '='));
    return v ? decodeURIComponent(v.split('=')[1]) : null;
  }

  function deleteCookie(name) {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/`;
  }

  // ── CSRF TOKEN ───────────────────────────────────────────────
  function getCSRFToken() {
    let token = getCookie('csrf_token');
    if (!token) {
      token = Array.from(crypto.getRandomValues(new Uint8Array(32)))
        .map(b => b.toString(16).padStart(2, '0')).join('');
      setCookie('csrf_token', token, 1);
    }
    return token;
  }

  // ── SECURE FETCH WRAPPER ─────────────────────────────────────
  async function apiFetch(url, options = {}) {
    const token = Auth.getToken();
    const headers = {
      'Content-Type': 'application/json',
      'X-CSRF-Token': getCSRFToken(),
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
      ...(options.headers || {})
    };

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'same-origin'
    });

    if (response.status === 401) {
      Auth.logout();
      return null;
    }

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // ── SCROLL TO ELEMENT ────────────────────────────────────────
  function scrollTo(selector, offset = 80) {
    const el = document.querySelector(selector);
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  }

  // ── DEBOUNCE / THROTTLE ──────────────────────────────────────
  function debounce(fn, delay) {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), delay); };
  }

  function throttle(fn, limit) {
    let last = 0;
    return (...args) => { const now = Date.now(); if (now - last > limit) { last = now; fn(...args); } };
  }

  // ── INIT ─────────────────────────────────────────────────────
  function init() {
    applyTheme(currentTheme);
    applyLanguage(currentLang);
    initNavbar();
    initBackToTop();
    initScrollReveal();
    initCounters();
    initAccordions();
    initDropdowns();
    initTabs();
    initModals();

    // Theme toggle listeners
    document.querySelectorAll('.theme-toggle').forEach(btn => {
      btn.addEventListener('click', toggleTheme);
    });

    // Language selector
    document.querySelectorAll('[data-lang]').forEach(el => {
      el.addEventListener('click', () => applyLanguage(el.dataset.lang));
    });

    // Auth-dependent UI
    Auth.updateNavUI();

    console.log('🌟 PrimeTouch Cleaning — App Initialized');
  }

  // Auto-init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // ── Public API ───────────────────────────────────────────────
  return {
    t, toast, openModal, closeModal, setLoading, validateForm,
    formatCurrency, formatDate, formatTime, generateRef,
    setCookie, getCookie, deleteCookie, getCSRFToken,
    apiFetch, scrollTo, debounce, throttle,
    isValidEmail, isValidPhone, toggleTheme, applyTheme, applyLanguage,
    get theme() { return currentTheme; },
    get lang()  { return currentLang; }
  };
})();