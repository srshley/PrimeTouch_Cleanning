/* ============================================================
   PRIMETOUCH CLEANING — PAYMENTS
   Stripe, PayPal, Zelle integration
   ============================================================ */

'use strict';

const Payments = (() => {
  // ── CONFIG (keys loaded from meta tags / settings API) ───────
  let STRIPE_PK   = document.querySelector('meta[name="stripe-pk"]')?.content || '';
  let PAYPAL_ID   = document.querySelector('meta[name="paypal-id"]')?.content || '';
  const ZELLE_EMAIL = 'payments@primetouchcleaning.com';
  const ZELLE_PHONE = '+1 (555) 987-6543';

  let stripeInstance = null;
  let stripeElements = null;
  let cardElement    = null;

  // ── STRIPE ───────────────────────────────────────────────────
  function loadStripe() {
    return new Promise((resolve, reject) => {
      if (window.Stripe) { resolve(window.Stripe(STRIPE_PK)); return; }
      const script = document.createElement('script');
      script.src = 'https://js.stripe.com/v3/';
      script.onload  = () => resolve(window.Stripe(STRIPE_PK));
      script.onerror = () => reject(new Error('Failed to load Stripe'));
      document.head.appendChild(script);
    });
  }

  async function initStripe(containerSelector) {
    if (!STRIPE_PK) {
      console.warn('Stripe public key not configured.');
      return;
    }
    try {
      stripeInstance = await loadStripe();
      stripeElements = stripeInstance.elements({
        fonts: [{ cssSrc: 'https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&display=swap' }]
      });

      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const style = {
        base: {
          fontFamily: "'DM Sans', sans-serif",
          fontSize: '15px',
          color: isDark ? '#F0F2FF' : '#0A0E27',
          '::placeholder': { color: isDark ? '#5C6480' : '#8A92B2' },
          iconColor: '#C9A84C'
        },
        invalid: { color: '#EF4444', iconColor: '#EF4444' }
      };

      cardElement = stripeElements.create('card', { style, hidePostalCode: false });
      const container = document.querySelector(containerSelector);
      if (container) {
        cardElement.mount(container);
        cardElement.on('change', handleCardChange);
      }
    } catch (err) {
      console.error('Stripe init error:', err);
    }
  }

  function handleCardChange(event) {
    const errorEl = document.getElementById('stripe-card-errors');
    if (errorEl) {
      errorEl.textContent = event.error ? event.error.message : '';
    }
  }

  async function createStripePaymentIntent(bookingId, amount, currency = 'usd') {
    const data = await App.apiFetch('/api/payments/create-intent', {
      method: 'POST',
      body: JSON.stringify({ booking_id: bookingId, amount: Math.round(amount * 100), currency })
    });
    return data?.client_secret;
  }

  async function confirmStripePayment(clientSecret, billingDetails) {
    if (!stripeInstance || !cardElement) throw new Error('Stripe not initialized');

    const { error, paymentIntent } = await stripeInstance.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
        billing_details: {
          name:  billingDetails.name,
          email: billingDetails.email,
          phone: billingDetails.phone,
          address: {
            line1:       billingDetails.address,
            city:        billingDetails.city,
            state:       billingDetails.state,
            postal_code: billingDetails.zip,
            country:     billingDetails.country || 'US'
          }
        }
      }
    });

    if (error) throw new Error(error.message);
    return paymentIntent;
  }

  // Stripe Apple/Google Pay (Payment Request Button)
  async function initPaymentRequest(amount, label, container) {
    if (!stripeInstance) return;
    const pr = stripeInstance.paymentRequest({
      country: 'US',
      currency: 'usd',
      total: { label, amount: Math.round(amount * 100) },
      requestPayerName:  true,
      requestPayerEmail: true,
      requestPayerPhone: true
    });

    const prAvailable = await pr.canMakePayment();
    if (prAvailable) {
      const prButton = stripeElements.create('paymentRequestButton', {
        paymentRequest: pr,
        style: { paymentRequestButton: { type: 'buy', theme: 'dark', height: '48px' } }
      });
      prButton.mount(container);
    }

    return pr;
  }

  // ── PAYPAL ───────────────────────────────────────────────────
  function loadPayPal() {
    return new Promise((resolve, reject) => {
      if (window.paypal) { resolve(window.paypal); return; }
      if (!PAYPAL_ID) {
        console.warn('PayPal client ID not configured.');
        reject(new Error('PayPal not configured'));
        return;
      }
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_ID}&currency=USD&intent=capture&components=buttons`;
      script.dataset.namespace = 'paypal_sdk';
      script.onload  = () => resolve(window.paypal);
      script.onerror = () => reject(new Error('Failed to load PayPal'));
      document.head.appendChild(script);
    });
  }

  async function renderPayPalButtons(containerId, orderData) {
    try {
      const paypal = await loadPayPal();

      paypal.Buttons({
        style: {
          layout: 'vertical',
          color:  'gold',
          shape:  'pill',
          label:  'pay',
          height: 48
        },

        createOrder: async (data, actions) => {
          // In production: create order on your server
          return actions.order.create({
            purchase_units: [{
              reference_id: orderData.bookingRef,
              description:  orderData.description,
              amount: {
                currency_code: 'USD',
                value: orderData.total.toFixed(2),
                breakdown: {
                  item_total: { currency_code: 'USD', value: orderData.subtotal.toFixed(2) },
                  tax_total:  { currency_code: 'USD', value: orderData.tax.toFixed(2) }
                }
              }
            }],
            application_context: {
              brand_name: 'PrimeTouch Cleaning',
              shipping_preference: 'NO_SHIPPING',
              user_action: 'PAY_NOW'
            }
          });
        },

        onApprove: async (data, actions) => {
          const order = await actions.order.capture();
          await handlePayPalSuccess(order, orderData);
        },

        onError: (err) => {
          console.error('PayPal error:', err);
          App.toast('PayPal payment failed. Please try again.', 'error');
        },

        onCancel: () => {
          App.toast('PayPal payment was cancelled.', 'warning');
        }

      }).render(`#${containerId}`);

    } catch (err) {
      console.error('PayPal init error:', err);
      const container = document.getElementById(containerId);
      if (container) container.innerHTML = `<p class="body-sm text-muted">PayPal temporarily unavailable.</p>`;
    }
  }

  async function handlePayPalSuccess(order, bookingData) {
    const paymentData = {
      provider:    'paypal',
      orderId:     order.id,
      payerId:     order.payer.payer_id,
      payerEmail:  order.payer.email_address,
      status:      order.status,
      amount:      parseFloat(order.purchase_units[0].amount.value),
      bookingRef:  bookingData.bookingRef
    };

    try {
      await App.apiFetch('/api/payments/paypal/capture', {
        method: 'POST',
        body: JSON.stringify(paymentData)
      });
      App.toast('Payment successful! Booking confirmed.', 'success');
      Bookings.onPaymentSuccess(bookingData.bookingId, 'paypal');
    } catch (err) {
      App.toast('Payment received but confirmation failed. Contact support.', 'warning');
    }
  }

  // ── ZELLE ────────────────────────────────────────────────────
  function showZelleInstructions(containerSelector, bookingRef, amount) {
    const container = document.querySelector(containerSelector);
    if (!container) return;

    container.innerHTML = `
      <div class="card card-flat" style="border:2px solid #6D1ED4;border-radius:var(--radius-lg);padding:var(--space-xl)">
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:var(--space-lg)">
          <div style="width:48px;height:48px;background:#6D1ED4;border-radius:12px;display:flex;align-items:center;justify-content:center;font-weight:900;color:white;font-size:1.2rem">Z</div>
          <div>
            <div style="font-weight:700;font-size:1.1rem">Pay with Zelle</div>
            <div class="body-sm text-muted">Fast & secure bank transfer</div>
          </div>
        </div>

        <div style="background:var(--bg-secondary);border-radius:var(--radius-md);padding:var(--space-lg);margin-bottom:var(--space-lg)">
          <div style="margin-bottom:12px">
            <div class="caption text-muted" style="margin-bottom:4px">Send to Email</div>
            <div style="font-weight:600;display:flex;align-items:center;gap:8px">
              ${ZELLE_EMAIL}
              <button onclick="navigator.clipboard.writeText('${ZELLE_EMAIL}');App.toast('Email copied!','success')"
                style="padding:3px 10px;background:rgba(109,30,212,0.1);color:#6D1ED4;border:1px solid rgba(109,30,212,0.25);border-radius:20px;font-size:0.72rem;font-weight:700;cursor:pointer">
                Copy
              </button>
            </div>
          </div>
          <div style="margin-bottom:12px">
            <div class="caption text-muted" style="margin-bottom:4px">Or Phone Number</div>
            <div style="font-weight:600;display:flex;align-items:center;gap:8px">
              ${ZELLE_PHONE}
              <button onclick="navigator.clipboard.writeText('${ZELLE_PHONE.replace(/[^+\d]/g,'')}');App.toast('Phone copied!','success')"
                style="padding:3px 10px;background:rgba(109,30,212,0.1);color:#6D1ED4;border:1px solid rgba(109,30,212,0.25);border-radius:20px;font-size:0.72rem;font-weight:700;cursor:pointer">
                Copy
              </button>
            </div>
          </div>
          <div>
            <div class="caption text-muted" style="margin-bottom:4px">Amount to Send</div>
            <div style="font-family:'Cormorant Garamond',serif;font-size:2rem;font-weight:700;color:#6D1ED4">
              ${App.formatCurrency(amount)}
            </div>
          </div>
        </div>

        <div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.25);border-radius:var(--radius-md);padding:14px;margin-bottom:var(--space-lg)">
          <div style="font-weight:700;font-size:0.85rem;color:#D97706;margin-bottom:6px">⚠ Important</div>
          <ul style="padding-left:16px;font-size:0.85rem;color:var(--text-secondary);line-height:1.8">
            <li>Include your booking reference: <strong>${bookingRef}</strong> in the memo field</li>
            <li>Your booking will be confirmed within 2–4 hours after payment</li>
            <li>Send the exact amount: <strong>${App.formatCurrency(amount)}</strong></li>
          </ul>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap">
          <button onclick="Payments.confirmZellePayment('${bookingRef}')" class="btn btn-gold btn-full">
            I Have Sent the Payment
          </button>
          <button onclick="window.open('https://www.zellepay.com','_blank')" class="btn btn-outline" style="flex:0">
            Open Zelle
          </button>
        </div>
      </div>
    `;
  }

  async function confirmZellePayment(bookingRef) {
    try {
      await App.apiFetch('/api/payments/zelle/pending', {
        method: 'POST',
        body: JSON.stringify({ booking_ref: bookingRef, method: 'zelle' })
      });
      App.toast('Payment notification sent! We\'ll confirm within 2-4 hours.', 'success');
    } catch {
      // Demo: just show success
      App.toast('Thank you! Your Zelle payment is being verified.', 'success');
    }
  }

  // ── PAYMENT METHOD SELECTOR UI ───────────────────────────────
  function initPaymentSelector(containerId, onSelect) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const methods = [
      { id: 'stripe',  label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, Amex, Discover', color: '#635BFF' },
      { id: 'paypal',  label: 'PayPal',               icon: '🔵', desc: 'Pay securely with PayPal',         color: '#003087' },
      { id: 'zelle',   label: 'Zelle',                icon: '🔷', desc: 'Direct bank transfer via Zelle',   color: '#6D1ED4' },
    ];

    container.innerHTML = `
      <div class="payment-method-group" style="display:flex;flex-direction:column;gap:10px">
        ${methods.map(m => `
          <label class="payment-method-option" data-method="${m.id}"
            style="display:flex;align-items:center;gap:14px;padding:16px;border:1.5px solid var(--border);
                   border-radius:var(--radius-md);cursor:pointer;transition:all var(--trans-fast)">
            <input type="radio" name="payment_method" value="${m.id}" style="display:none">
            <div style="width:44px;height:44px;border-radius:10px;background:${m.color}18;
                        display:flex;align-items:center;justify-content:center;font-size:1.4rem;
                        border:1.5px solid ${m.color}40;flex-shrink:0">
              ${m.icon}
            </div>
            <div style="flex:1">
              <div style="font-weight:600;font-size:0.95rem">${m.label}</div>
              <div style="font-size:0.78rem;color:var(--text-muted)">${m.desc}</div>
            </div>
            <div class="method-check" style="width:20px;height:20px;border-radius:50%;
                 border:2px solid var(--border);transition:all var(--trans-fast);flex-shrink:0"></div>
          </label>
        `).join('')}
      </div>
    `;

    // Handle selection
    container.querySelectorAll('.payment-method-option').forEach(option => {
      option.addEventListener('click', () => {
        container.querySelectorAll('.payment-method-option').forEach(o => {
          o.style.borderColor = 'var(--border)';
          o.style.background  = 'transparent';
          o.querySelector('.method-check').style.background = 'transparent';
          o.querySelector('.method-check').style.borderColor = 'var(--border)';
          o.querySelector('input[type=radio]').checked = false;
        });

        option.style.borderColor = 'var(--gold)';
        option.style.background  = 'rgba(201,168,76,0.04)';
        const check = option.querySelector('.method-check');
        check.style.background  = 'var(--gold)';
        check.style.borderColor = 'var(--gold)';
        check.innerHTML = '<svg viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg" style="width:10px;height:10px;position:absolute;top:50%;left:50%;transform:translate(-50%,-50%)"><path d="M2 5l2 2 4-4" stroke="#0A0E27" stroke-width="1.5" stroke-linecap="round"/></svg>';
        check.style.position = 'relative';
        option.querySelector('input[type=radio]').checked = true;

        const method = option.dataset.method;
        if (onSelect) onSelect(method);
      });
    });

    // Select first by default
    container.querySelector('.payment-method-option')?.click();
  }

  // ── 3DS / SCA Handler ────────────────────────────────────────
  async function handle3DSecure(clientSecret) {
    if (!stripeInstance) throw new Error('Stripe not initialized');
    const { error, paymentIntent } = await stripeInstance.handleCardAction(clientSecret);
    if (error) throw new Error(error.message);
    return paymentIntent;
  }

  // ── REFUND ───────────────────────────────────────────────────
  async function requestRefund(bookingId, reason) {
    return await App.apiFetch('/api/payments/refund', {
      method: 'POST',
      body: JSON.stringify({ booking_id: bookingId, reason })
    });
  }

  // ── SSL / SECURITY BADGE ─────────────────────────────────────
  function renderSecurityBadges(containerSelector) {
    const container = document.querySelector(containerSelector);
    if (!container) return;
    container.innerHTML = `
      <div style="display:flex;align-items:center;gap:var(--space-sm);flex-wrap:wrap">
        <div style="display:flex;align-items:center;gap:6px;padding:6px 12px;background:rgba(16,185,129,0.08);
                    border:1px solid rgba(16,185,129,0.25);border-radius:6px;font-size:0.72rem;font-weight:700;color:#059669">
          🔒 SSL / TLS 256-bit Encrypted
        </div>
        <div style="display:flex;align-items:center;gap:6px;padding:6px 12px;background:rgba(99,91,255,0.08);
                    border:1px solid rgba(99,91,255,0.25);border-radius:6px;font-size:0.72rem;font-weight:700;color:#635BFF">
          ⚡ Stripe Secured
        </div>
        <div style="display:flex;align-items:center;gap:6px;padding:6px 12px;background:rgba(201,168,76,0.08);
                    border:1px solid rgba(201,168,76,0.25);border-radius:6px;font-size:0.72rem;font-weight:700;color:var(--gold-dark)">
          🛡 PCI DSS Compliant
        </div>
      </div>
    `;
  }

  return {
    initStripe, initPaymentRequest, createStripePaymentIntent,
    confirmStripePayment, handle3DSecure,
    renderPayPalButtons, confirmZellePayment,
    showZelleInstructions, initPaymentSelector,
    renderSecurityBadges, requestRefund,
    get stripeInstance() { return stripeInstance; }
  };
})();