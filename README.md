# PrimeTouch Cleaning - Professional Cleaning Service Platform

A complete web application for managing a professional cleaning service business with booking system, payment integration, and multi-role dashboards.

## 🎯 Features

### User Features
- **Multi-language support** (English, French, Spanish)
- **Dark/Light theme** toggle
- **Service Catalog** with pricing calculator
- **Online Booking** with date/time selection
- **Payment Integration** (Stripe, PayPal, Zelle)
- **User Dashboard** to manage bookings
- **Review System** for completed services

### Admin Features
- **Dashboard Analytics** with charts
- **Booking Management** 
- **Agent Assignment**
- **Customer Management**
- **Revenue Reports**
- **Settings Panel**

### Agent Features
- **Daily Schedule** view
- **Job Management**
- **Client Information** access
- **Completion Tracking**

## 📁 Project Structure

```
PrimeTouch-Cleaning/
├── index.html              # Landing page
├── services.html           # Services catalog
├── login.html              # Authentication
├── dashboard.html          # Multi-role dashboard
│
├── css/
│   ├── theme.css           # CSS variables (dark/light)
│   ├── base.css            # Reset & typography
│   ├── components.css      # UI components
│   ├── layout.css          # Navigation & layout
│   └── dashboard.css       # Dashboard styles
│
├── js/
│   ├── app.js              # Core app (theme, i18n, utils)
│   ├── auth.js             # Authentication
│   ├── services.js         # Service catalog & booking
│   ├── payments.js         # Payment integration
│   └── dashboard/
│       └── index.js        # Dashboard logic (all roles)
│
├── database/
│   └── schema.sql          # MySQL database schema
│
└── assets/
    └── logo.svg            # Logo
```

## 🚀 Quick Start

### 1. Setup Files

Extract all files maintaining the directory structure shown above.

### 2. Configure Payment Keys

Edit the HTML files and add your API keys:

**In `index.html`, `services.html`, etc.:**
```html
<meta name="stripe-pk" content="pk_test_YOUR_STRIPE_KEY">
<meta name="paypal-id" content="YOUR_PAYPAL_CLIENT_ID">
```

**In `js/payments.js`:**
```javascript
// Update these lines:
let STRIPE_PK = 'pk_test_YOUR_STRIPE_KEY';
let PAYPAL_ID = 'YOUR_PAYPAL_CLIENT_ID';
```

### 3. Setup Database

Import the database schema:

```bash
mysql -u your_username -p primetouch_cleaning < database/schema.sql
```

### 4. Configure Backend (Optional)

For production, you'll need to:
- Set up a backend API (Node.js, PHP, Python, etc.)
- Configure actual authentication endpoints
- Implement real payment processing
- Connect to your database

### 5. Run Locally

For development, use a local server:

```bash
# Using Python
python -m http.server 8000

# Using Node.js (with http-server)
npx http-server -p 8000

# Using PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

## 🔑 Demo Accounts

The application includes demo authentication with these accounts:

| Role   | Email                              | Password     |
|--------|-----------------------------------|--------------|
| Admin  | admin@primetouchcleaning.com      | password123  |
| Agent  | agent@primetouchcleaning.com      | password123  |
| Client | client@example.com                | password123  |

## 🎨 Customization

### Colors & Branding

Edit `css/theme.css` to change colors:

```css
:root {
    --gold: #C9A84C;        /* Primary brand color */
    --navy: #0A0E27;        /* Secondary color */
    /* ... more variables */
}
```

### Language

Add new languages in `js/app.js`:

```javascript
const translations = {
    en: { /* English */ },
    fr: { /* French */ },
    es: { /* Spanish */ },
    de: { /* Add German */ }
};
```

### Services

Modify the service catalog in `js/services.js`:

```javascript
const catalog = [
    {
        id: 1,
        name: 'Your Service Name',
        price: 99,
        // ... more properties
    }
];
```

## 📱 Features Breakdown

### Authentication (`js/auth.js`)
- JWT token-based authentication
- Rate limiting (5 failed attempts = 15 min lockout)
- Password strength validation
- Remember me functionality
- Role-based access control

### Payment Integration (`js/payments.js`)
- **Stripe**: Credit/debit cards with 3D Secure
- **PayPal**: One-click checkout
- **Zelle**: Bank transfer instructions
- Secure payment processing
- Refund handling

### Booking Flow (`js/services.js`)
- Service selection
- Date/time picker
- Add-ons selection
- Price calculation
- Coupon codes
- Address management

### Dashboard (`js/dashboard/index.js`)
- **Client Dashboard**: View bookings, upcoming appointments
- **Agent Dashboard**: Daily schedule, job tracking
- **Admin Dashboard**: Analytics, booking management, reports

## 🔒 Security Features

- CSRF token protection
- Input sanitization
- SQL injection prevention (prepared statements)
- XSS protection
- Secure session management
- HTTPS enforcement ready
- Rate limiting on login
- Password hashing (bcrypt)

## 📊 Database Schema

The MySQL schema includes:
- Users (with role-based permissions)
- Services & Categories
- Bookings
- Payments
- Reviews
- Coupons
- Activity Logs
- And more...

See `database/schema.sql` for full details.

## 🌐 Browser Support

- Chrome/Edge (latest 2 versions)
- Firefox (latest 2 versions)
- Safari (latest 2 versions)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 📝 To-Do for Production

- [ ] Implement actual backend API
- [ ] Connect to real payment processors
- [ ] Set up email notifications
- [ ] Add file upload for profile pictures
- [ ] Implement actual booking confirmation emails
- [ ] Add SMS notifications
- [ ] Set up proper authentication backend
- [ ] Configure production database
- [ ] Add analytics tracking
- [ ] Set up SSL certificate

## 🤝 Support

For questions or issues:
- Email: hello@primetouchcleaning.com
- Phone: +1 (555) 987-6543

## 📄 License

© 2024 PrimeTouch Cleaning. All rights reserved.

---

