# Smash & Groove — Restaurant Website

A premium, responsive restaurant website built with **HTML5, CSS3 and vanilla JavaScript (ES6+)**. No frameworks, no build step.

> **Frontend demo.** Ordering, payment, reservations, newsletter and contact forms are **simulated in the browser**. Nothing is sent to a restaurant system and no payment is taken. Every confirmation screen says so.

## Run it

Open `index.html` directly in a browser. It works from the file system, because the scripts are classic deferred scripts, not ES modules.

For the best experience (clipboard access, consistent `localStorage`), serve the folder:

```bash
python -m http.server 5520
```

Then visit http://localhost:5520.

## Pages

| Page | What's on it |
| --- | --- |
| `index.html` | Hero, featured dishes, why choose us, offers and combos, reviews, location and map, newsletter |
| `menu.html` | Category filter, live search, product cards, product details modal (sizes, quantity, special instructions) |
| `checkout.html` | Delivery/pickup, validated customer form, live order summary, promo codes, confirmation with order reference |
| `reservation.html` | Date (no past dates, 60 days ahead), time slots from opening hours, guest stepper, confirmation modal with reference |
| `about.html` | Story, philosophy, quality commitment, mission, gallery |
| `contact.html` | Contact details, hours with live open/closed status, contact form, map, directions |

## Project structure

```
css/
  style.css        design tokens, base, layout, page sections
  components.css   buttons, forms, cards, modal, drawer, toasts
  responsive.css   mobile-first breakpoints (768 / 1024 / 1440)
js/
  utils.js         HJ namespace: config, formatting, storage, icons, toasts, form validation, modal helpers
  data.js          menu catalogue, categories, promo codes
  cart.js          cart store (localStorage, cross-tab sync) and cart drawer UI
  main.js          shared header/footer/drawer, nav, smooth scroll, reveal, back-to-top, newsletter, contact
  menu.js          product cards, product modal, menu filtering and search
  checkout.js      checkout form and simulated order submission
  reservation.js   reservation form and simulated booking
assets/
  logo/logo.svg, icons/favicon.svg, images/placeholder.svg
```

The site exposes a single global, `window.HJ`. The header, footer and cart drawer are rendered by `main.js`, so each one is defined in a single place.

## Demo promo codes

| Code | Effect |
| --- | --- |
| `GROOVE10` | 10% off |
| `WELCOME5` | $5 off orders of $25+ |
| `FREESHIP` | Free delivery |

Delivery is $3.99, free over $40, and free for pickup. These values are set in `HJ.config.delivery`.

## Replace before launch

All of these are **placeholders**:

- **Business details** (`js/utils.js` → `HJ.config`): address, map query, phone, email, opening hours, social links.
- **Menu and prices** (`js/data.js`).
- **Testimonials, ratings and stats** (`index.html`, `about.html`). These are marked as sample content.
- **Brand story** (`about.html`).
- **Photography**: food images are hot-linked from Unsplash's CDN with on-the-fly resizing. For production, download licensed images into `assets/images/` and update the IDs. A branded placeholder shows automatically if an image fails to load.

## Going live (backend integration points)

- `submitOrder()` in `js/checkout.js`: replace with a `fetch()` to your order API, and add a payment provider (for example Stripe Checkout). Never handle card data in this frontend.
- `submitReservation()` in `js/reservation.js`: replace with your booking system's API.
- The newsletter and contact handlers in `js/main.js`: connect to your email or form service.
- Promo codes must be validated **server-side**. Client-side codes are visible to anyone.

## Accessibility and performance notes

- Semantic landmarks, skip link, labelled forms with inline `aria-describedby` errors, focus moves to the first invalid field.
- Native `<dialog>` for the modal and cart drawer (focus containment, Esc to close, focus restored on close); toasts sit above open dialogs.
- Keyboard: arrow keys move between menu categories, Esc clears search and closes the mobile nav, visible focus rings throughout.
- `prefers-reduced-motion` disables animations.
- Lazy-loaded below-the-fold images, responsive `srcset`/`sizes`, preconnects, deferred scripts, no third-party JS.
