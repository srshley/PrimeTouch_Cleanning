/* ============================================================
   PRIMETOUCH CLEANING — SERVICES
   Catalog, Booking flow, Pricing calculator
   ============================================================ */

'use strict';

const Services = (() => {
  // ── Service Data ─────────────────────────────────────────────
  const catalog = [
    {
      id: 1, category: 'residential', name: 'Standard Home Cleaning',
      short: 'Perfect for regular upkeep',
      desc: 'Our most popular service — a thorough cleaning of all rooms, surfaces, and fixtures.',
      icon: '🏠', price: 45, priceType: 'hourly', duration: 2,
      includes: ['All rooms dusted & vacuumed','Kitchen surfaces wiped','Bathrooms scrubbed','Floors mopped','Trash removed','Beds made'],
      featured: true, popular: false
    },
    {
      id: 2, category: 'residential', name: 'Premium Home Cleaning',
      short: 'Top-to-bottom deep attention',
      desc: 'An enhanced residential clean — every corner, every surface, every detail.',
      icon: '✨', price: 65, priceType: 'hourly', duration: 3,
      includes: ['Everything in Standard','Inside microwave','Window sills & blinds','Baseboards wiped','Light switches','Door frames'],
      featured: true, popular: true
    },
    {
      id: 3, category: 'commercial', name: 'Office Cleaning',
      short: 'Keep your workspace professional',
      desc: 'Scheduled or one-time office cleaning service for businesses of all sizes.',
      icon: '🏢', price: 0.15, priceType: 'sqft',
      includes: ['Desks & surfaces','Restrooms sanitized','Kitchen/break room','Floors vacuumed/mopped','Trash & recycling','Glass & mirrors'],
      featured: true, popular: false
    },
    {
      id: 4, category: 'deep', name: 'Deep Clean Package',
      short: 'Full sanitization from top to bottom',
      desc: 'A comprehensive deep-cleaning service recommended every 3–6 months.',
      icon: '🔬', price: 199, priceType: 'fixed', duration: 5,
      includes: ['Grout & tile scrubbing','Inside oven & fridge','Cabinet interiors','Ceiling fans & fixtures','Behind appliances','Wall spot-cleaning'],
      featured: true, popular: true
    },
    {
      id: 5, category: 'move', name: 'Move-Out Cleaning',
      short: 'Leave your old home spotless',
      desc: 'Comprehensive cleaning for your old home — get your security deposit back.',
      icon: '📦', price: 249, priceType: 'fixed', duration: 6,
      includes: ['Full deep clean','Inside all appliances','All cabinets & drawers','Carpets vacuumed','Walls spot-cleaned','Receipt provided'],
      featured: false, popular: false
    },
    {
      id: 6, category: 'move', name: 'Move-In Cleaning',
      short: 'Fresh start in your new home',
      desc: 'Start your new chapter in a sparkling clean home.',
      icon: '🏡', price: 179, priceType: 'fixed', duration: 4,
      includes: ['All rooms deep-cleaned','Bathrooms sanitized','Kitchen full clean','Floors polished','Windows wiped','Ready for you'],
      featured: false, popular: false
    },
    {
      id: 7, category: 'carpet', name: 'Carpet Deep Clean',
      short: 'Steam clean & stain removal',
      desc: 'Hot water extraction method for deeply embedded dirt and stains.',
      icon: '🛋️', price: 89, priceType: 'fixed', duration: 2,
      includes: ['Pre-treatment spray','Hot steam extraction','Stain treatment','Deodorizing','Fast drying','Pet-safe products'],
      featured: false, popular: false
    },
    {
      id: 8, category: 'eco', name: 'Eco-Green Cleaning',
      short: '100% non-toxic, family-safe',
      desc: 'All the quality of our standard service using only certified eco-friendly products.',
      icon: '🌿', price: 55, priceType: 'hourly', duration: 2.5,
      includes: ['Non-toxic products','HEPA filtration vacuums','Microfiber cloths','Pet & child safe','Allergy-friendly','Green certified'],
      featured: true, popular: false
    }
  ];

  const addOns = [
    { id: 1, name: 'Inside Oven',         price: 30, icon: '♨️' },
    { id: 2, name: 'Inside Fridge',        price: 25, icon: '🧊' },
    { id: 3, name: 'Cabinet Interiors',    price: 20, icon: '🚪' },
    { id: 4, name: 'Laundry Wash & Fold',  price: 35, icon: '👕' },
    { id: 5, name: 'Dish Washing',         price: 15, icon: '🍽️' },
    { id: 6, name: 'Garage Sweep',         price: 40, icon: '🚗' },
    { id: 7, name: 'Pet Hair Removal',     price: 20, icon: '🐾' },
    { id: 8, name: 'Same-Day Service',     price: 50, icon: '⚡', highlight: true }
  ];

  // ── Booking State ────────────────────────────────────────────
  const booking = {
    step: 1,
    serviceId:    null,
    date:         null,
    time:         null,
    address:      {},
    bedrooms:     2,
    bathrooms:    1,
    sqft:         null,
    addOnIds:     [],
    couponCode:   null,
    discount:     0,
    notes:        '',
    paymentMethod:'stripe'
  };

  const TAX_RATE = 0.085; // 8.5%

  // ── Price Calculator ─────────────────────────────────────────
  function calculatePrice(serviceId = booking.serviceId, beds = booking.bedrooms, baths = booking.bathrooms, sqft = booking.sqft, selectedAddOns = booking.addOnIds) {
    const service = catalog.find(s => s.id === serviceId);
    if (!service) return { subtotal: 0, addons: 0, tax: 0, total: 0 };

    let subtotal = 0;
    if (service.priceType === 'fixed') {
      subtotal = service.price;
    } else if (service.priceType === 'hourly') {
      const hours = service.duration + (beds - 2) * 0.5 + (baths - 1) * 0.25;
      subtotal = service.price * Math.max(hours, service.duration);
    } else if (service.priceType === 'sqft') {
      subtotal = (sqft || 1000) * service.price;
    } else {
      subtotal = 0; // Quote required
    }

    const addonTotal = selectedAddOns.reduce((sum, id) => {
      const addon = addOns.find(a => a.id === id);
      return sum + (addon?.price || 0);
    }, 0);

    const discount = booking.discount || 0;
    const discountedSubtotal = Math.max(0, subtotal - discount);
    const tax = (discountedSubtotal + addonTotal) * TAX_RATE;
    const total = discountedSubtotal + addonTotal + tax;

    return {
      subtotal:    parseFloat(subtotal.toFixed(2)),
      discount:    parseFloat(discount.toFixed(2)),
      addons:      parseFloat(addonTotal.toFixed(2)),
      tax:         parseFloat(tax.toFixed(2)),
      total:       parseFloat(total.toFixed(2)),
      priceType:   service.priceType
    };
  }

  // ── Render Service Cards ─────────────────────────────────────
  function renderServiceCards(containerSelector, filter = null) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    const filtered = filter ? catalog.filter(s => s.category === filter || s.featured) : catalog;

    container.innerHTML = filtered.map(service => `
      <div class="card card-hover service-card" data-reveal style="position:relative;overflow:hidden">
        ${service.popular ? `<div style="position:absolute;top:16px;right:16px"><span class="badge badge-gold">Popular</span></div>` : ''}
        <div class="card-icon">${service.icon}</div>
        <h3 style="font-size:1.2rem;margin-bottom:8px">${service.name}</h3>
        <p class="body-sm text-muted" style="margin-bottom:var(--space-md);line-height:1.6">${service.short}</p>
        <div style="margin-bottom:var(--space-md)">
          <ul style="display:flex;flex-direction:column;gap:6px">
            ${service.includes.slice(0, 4).map(item => `
              <li style="display:flex;align-items:center;gap:8px;font-size:0.82rem;color:var(--text-secondary)">
                <span style="color:var(--gold);font-size:0.75rem">✓</span> ${item}
              </li>
            `).join('')}
          </ul>
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;padding-top:var(--space-md);border-top:1px solid var(--border)">
          <div>
            ${service.priceType === 'quote' ? `
              <div style="font-family:'Cormorant Garamond',serif;font-size:1.3rem;font-weight:700;color:var(--gold)">Get Quote</div>
            ` : `
              <div class="price" style="font-family:'Cormorant Garamond',serif;font-size:1.6rem;font-weight:700;color:var(--gold)">
                ${App.formatCurrency(service.price)}
                <span style="font-size:0.8rem;color:var(--text-muted);font-family:'DM Sans',sans-serif;font-weight:400">
                  ${service.priceType === 'hourly' ? '/hr' : service.priceType === 'sqft' ? '/sqft' : ''}
                </span>
              </div>
              ${service.duration ? `<div style="font-size:0.75rem;color:var(--text-muted)">~${service.duration} hrs</div>` : ''}
            `}
          </div>
          <button class="btn btn-gold btn-sm" onclick="Services.selectService(${service.id})">
            Book Now
          </button>
        </div>
      </div>
    `).join('');
  }

  // ── Select Service → Start Booking ──────────────────────────
  function selectService(serviceId) {
    booking.serviceId = serviceId;
    booking.step = 1;
    const service = catalog.find(s => s.id === serviceId);
    if (!service) return;

    // Redirect to booking page or open booking modal
    window.location.href = `booking.html?service=${serviceId}`;
  }

  // ── Available Time Slots ─────────────────────────────────────
  function getTimeSlots(date) {
    const slots = [];
    const d = new Date(date);
    const day = d.getDay();
    const isWeekend = day === 0 || day === 6;

    const start = 8; // 8 AM
    const end   = isWeekend ? 16 : 18; // end hour

    for (let h = start; h <= end; h++) {
      ['00', '30'].forEach(m => {
        if (h === end && m === '30') return;
        const time = `${h.toString().padStart(2, '0')}:${m}`;
        // Simulate some taken slots
        const taken = ['09:00', '10:30', '14:00'].includes(time) && Math.random() > 0.5;
        slots.push({ time, label: App.formatTime(time), available: !taken });
      });
    }
    return slots;
  }

  // ── Coupon Validation ────────────────────────────────────────
  async function validateCoupon(code, subtotal) {
    const demoCoupons = {
      'WELCOME20': { type: 'percent', value: 20, min: 50 },
      'SAVE30':    { type: 'fixed',   value: 30, min: 100 },
      'PRIME10':   { type: 'percent', value: 10, min: 0 }
    };

    await new Promise(r => setTimeout(r, 500));
    const coupon = demoCoupons[code.toUpperCase()];

    if (!coupon) throw new Error('Invalid coupon code.');
    if (subtotal < coupon.min) throw new Error(`Minimum order of ${App.formatCurrency(coupon.min)} required.`);

    const discount = coupon.type === 'percent'
      ? parseFloat((subtotal * coupon.value / 100).toFixed(2))
      : coupon.value;

    booking.couponCode = code.toUpperCase();
    booking.discount   = discount;

    return { ...coupon, discount, code: code.toUpperCase() };
  }

  // ── Render Price Summary ─────────────────────────────────────
  function renderPriceSummary(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const pricing = calculatePrice();
    const service = catalog.find(s => s.id === booking.serviceId);

    container.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px">
        ${service ? `
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span class="body-sm text-secondary">${service.name}
              ${service.priceType === 'hourly' ? `<span class="text-muted">(${service.duration}+ hrs)</span>` : ''}
            </span>
            <span class="body-sm" style="font-weight:600">${App.formatCurrency(pricing.subtotal)}</span>
          </div>
        ` : ''}
        ${pricing.addons > 0 ? `
          <div style="display:flex;justify-content:space-between">
            <span class="body-sm text-secondary">Add-ons</span>
            <span class="body-sm" style="font-weight:600">${App.formatCurrency(pricing.addons)}</span>
          </div>
        ` : ''}
        ${pricing.discount > 0 ? `
          <div style="display:flex;justify-content:space-between;color:var(--success)">
            <span class="body-sm">Discount (${booking.couponCode})</span>
            <span class="body-sm" style="font-weight:600">−${App.formatCurrency(pricing.discount)}</span>
          </div>
        ` : ''}
        <div style="display:flex;justify-content:space-between">
          <span class="body-sm text-secondary">Tax (${(TAX_RATE * 100).toFixed(1)}%)</span>
          <span class="body-sm" style="font-weight:600">${App.formatCurrency(pricing.tax)}</span>
        </div>
        <div style="border-top:1px solid var(--border);padding-top:12px;display:flex;justify-content:space-between;align-items:center">
          <span style="font-weight:700">Total</span>
          <span style="font-family:'Cormorant Garamond',serif;font-size:1.8rem;font-weight:700;color:var(--gold)">
            ${App.formatCurrency(pricing.total)}
          </span>
        </div>
      </div>
    `;
  }

  // ── Submit Booking ───────────────────────────────────────────
  async function submitBooking(btn) {
    if (!Auth.isLoggedIn()) {
      sessionStorage.setItem('pt_redirect', window.location.href);
      App.toast('Please sign in to complete your booking.', 'info');
      setTimeout(() => window.location.href = 'login.html', 1200);
      return;
    }

    App.setLoading(btn, true);

    try {
      const pricing = calculatePrice();
      const ref = App.generateRef();

      const bookingData = {
        booking_ref:     ref,
        service_id:      booking.serviceId,
        scheduled_date:  booking.date,
        scheduled_time:  booking.time,
        address:         booking.address,
        bedrooms:        booking.bedrooms,
        bathrooms:       booking.bathrooms,
        notes:           booking.notes,
        add_on_ids:      booking.addOnIds,
        coupon:          booking.couponCode,
        ...pricing
      };

      // In production: POST to /api/bookings
      await new Promise(r => setTimeout(r, 1000));

      // Move to payment step
      booking.ref = ref;
      showPaymentStep(bookingData);

    } catch (err) {
      App.toast(err.message || 'Booking failed. Please try again.', 'error');
    } finally {
      App.setLoading(btn, false);
    }
  }

  function showPaymentStep(bookingData) {
    const paymentSection = document.getElementById('payment-section');
    if (paymentSection) {
      paymentSection.classList.remove('hidden');
      paymentSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    App.toast(`Booking ${bookingData.booking_ref} created! Complete payment to confirm.`, 'success');
  }

  function onPaymentSuccess(bookingId, method) {
    App.toast('🎉 Your cleaning is confirmed! Check your email for details.', 'success');
    setTimeout(() => window.location.href = `dashboard.html#bookings`, 2000);
  }

  // ── Init Services Page ───────────────────────────────────────
  function init() {
    renderServiceCards('#services-grid');

    // Category filter
    document.querySelectorAll('[data-category-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-category-filter]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderServiceCards('#services-grid', btn.dataset.categoryFilter === 'all' ? null : btn.dataset.categoryFilter);
      });
    });

    // Price calculator
    const calcBeds  = document.getElementById('calc-bedrooms');
    const calcBaths = document.getElementById('calc-bathrooms');
    const calcSvc   = document.getElementById('calc-service');
    if (calcBeds && calcBaths && calcSvc) {
      const recalc = () => {
        const id  = parseInt(calcSvc.value);
        const beds = parseInt(calcBeds.value);
        const baths = parseInt(calcBaths.value);
        const price = calculatePrice(id, beds, baths);
        const el = document.getElementById('calc-total');
        if (el) el.innerHTML = price.priceType === 'quote'
          ? '<span class="text-gold">Request Quote</span>'
          : `${App.formatCurrency(price.total)} <span style="font-size:0.75rem;color:var(--text-muted)">incl. tax</span>`;
      };
      [calcBeds, calcBaths, calcSvc].forEach(el => el.addEventListener('change', recalc));
      recalc();
    }
  }

  return {
    catalog, addOns, booking,
    calculatePrice, renderServiceCards, renderPriceSummary,
    selectService, getTimeSlots, validateCoupon,
    submitBooking, onPaymentSuccess, init
  };
})();

// Auto-init on services page
document.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('services-grid')) Services.init();
});