/**
 * Smash & Groove — site shell & global behaviour.
 *
 * Renders the shared header, footer, cart drawer and utility buttons into each
 * page (one source of truth instead of copy-pasted markup), then wires up:
 * sticky header, mobile nav, smooth scroll, scroll reveal, back-to-top,
 * newsletter + contact forms, offers, opening hours and map info.
 */
(function () {
  "use strict";

  const HJ = window.HJ;
  const { $, $$, icons, config } = HJ;

  const NAV_LINKS = [
    { href: "index.html", label: "Home", page: "home" },
    { href: "menu.html", label: "Menu", page: "menu" },
    { href: "about.html", label: "About Us", page: "about" },
    { href: "contact.html#location", label: "Locations", page: "locations" },
    { href: "contact.html", label: "Contact", page: "contact" },
    { href: "reservation.html", label: "Reservations", page: "reservation" },
  ];

  /* ------------------------------------------------------------------------
   * Layout templates
   * ---------------------------------------------------------------------- */
  const headerHTML = (page) => `
    <a class="skip-link" href="#main">Skip to main content</a>
    <header class="site-header ${page === "home" ? "" : "is-solid"}" data-header>
      <div class="container site-header__inner">
        <a class="logo" href="index.html" aria-label="Smash &amp; Groove — home">
          <img src="assets/logo/logo.svg" alt="" width="40" height="40" />
          Smash <span>&amp; Groove</span>
        </a>

        <nav class="nav" id="site-nav" aria-label="Main" data-nav>
          <ul class="nav__list" role="list">
            ${NAV_LINKS.map(
              (l) =>
                `<li><a class="nav__link" href="${l.href}" ${l.page === page ? 'aria-current="page"' : ""}>${l.label}</a></li>`
            ).join("")}
          </ul>
          <div class="nav__cta">
            <a class="btn btn--primary btn--lg btn--block" href="menu.html">${icons.bag} Order Now</a>
            <a class="btn btn--ghost btn--lg btn--block" href="reservation.html">${icons.calendar} Book a Table</a>
          </div>
        </nav>

        <div class="header-actions">
          <a class="btn btn--primary btn--sm btn--order" href="menu.html">Order Now</a>
          <button type="button" class="icon-btn" data-cart-button aria-haspopup="dialog" aria-controls="cart-drawer" aria-label="Open cart">
            ${icons.cart}
            <span class="cart-count" data-cart-count aria-hidden="true">0</span>
          </button>
          <button type="button" class="icon-btn nav-toggle" aria-expanded="false" aria-controls="site-nav" data-nav-toggle>
            <span class="nav-toggle__bars" aria-hidden="true"></span>
            <span class="visually-hidden">Menu</span>
          </button>
        </div>
      </div>
    </header>`;

  const hoursRows = () => {
    const todayIndex = new Date().getDay();
    // Display Monday-first
    return [1, 2, 3, 4, 5, 6, 0]
      .map((i) => {
        const h = config.hours[i];
        return `<tr class="${i === todayIndex ? "is-today" : ""}"><th scope="row">${h.day}</th><td>${HJ.formatTime(h.open)} – ${HJ.formatTime(h.close)}</td></tr>`;
      })
      .join("");
  };

  const socialHTML = () =>
    config.social
      .map(
        (s) =>
          `<a class="social-link" href="${s.href}" aria-label="Smash &amp; Groove on ${s.name} (placeholder link)" data-placeholder-link>${HJ.icon(s.icon)}</a>`
      )
      .join("");

  const footerHTML = () => `
    <footer class="site-footer">
      <div class="container">
        <div class="footer__grid">
          <div class="footer__brand">
            <a class="logo" href="index.html" aria-label="Smash &amp; Groove — home">
              <img src="assets/logo/logo.svg" alt="" width="40" height="40" loading="lazy" />
              Smash <span>&amp; Groove</span>
            </a>
            <p>Smashed burgers, crispy chicken, stone-baked pizza and shakes worth the trip. Good food, great vibes — every single day.</p>
            <div class="social-row">${socialHTML()}</div>
          </div>

          <div class="footer__col">
            <h3>Explore</h3>
            <ul class="footer__links" role="list">
              ${NAV_LINKS.map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join("")}
              <li><a href="checkout.html">Checkout</a></li>
            </ul>
          </div>

          <div class="footer__col">
            <h3>Menu</h3>
            <ul class="footer__links" role="list">
              ${HJ.categories
                .filter((c) => c.id !== "all")
                .map((c) => `<li><a href="menu.html?category=${c.id}">${c.label}</a></li>`)
                .join("")}
            </ul>
          </div>

          <div class="footer__col">
            <h3>Visit us</h3>
            <address>
              ${config.address.line1}<br />${config.address.line2}<br />
              <a href="tel:${config.phoneHref}">${config.phone}</a><br />
              <a href="mailto:${config.email}">${config.email}</a>
            </address>
            <table class="hours" aria-label="Opening hours">
              <tbody>${hoursRows()}</tbody>
            </table>
          </div>
        </div>

        <div class="footer__bottom">
          <p>© ${new Date().getFullYear()} Smash &amp; Groove. All rights reserved.</p>
          <p>Frontend demo — orders and reservations are simulated. Contact details are placeholders.</p>
        </div>
      </div>
    </footer>`;

  const drawerHTML = () => `
    <dialog class="drawer" id="cart-drawer" aria-labelledby="cart-title">
      <div class="drawer__head">
        <h2 id="cart-title">Your order <span data-cart-heading-count></span></h2>
        <button type="button" class="icon-btn" data-close-modal aria-label="Close cart">${icons.close}</button>
      </div>
      <div class="drawer__body" data-cart-body></div>
      <div class="drawer__foot" data-cart-foot hidden></div>
    </dialog>

    <a class="mobile-cart-bar" href="checkout.html" data-cart-button aria-hidden="true" tabindex="-1">
      <span>${icons.bag} <span data-bar-count>0 items</span></span>
      <span>View cart · <span data-bar-total>$0.00</span></span>
    </a>

    <button type="button" class="back-to-top" aria-label="Back to top" data-back-to-top>${icons.arrowUp}</button>
    <div class="toast-region" aria-live="polite"></div>`;

  const renderLayout = () => {
    const page = document.body.dataset.page || "";
    document.body.insertAdjacentHTML("afterbegin", headerHTML(page));
    document.body.insertAdjacentHTML("beforeend", footerHTML() + drawerHTML());
  };

  /* ------------------------------------------------------------------------
   * Header: sticky state + mobile navigation
   * ---------------------------------------------------------------------- */
  const initHeader = () => {
    const header = $("[data-header]");
    const nav = $("[data-nav]");
    const toggle = $("[data-nav-toggle]");
    const desktop = window.matchMedia("(min-width: 1024px)");

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const setOpen = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("is-locked", open);
      header.classList.toggle("is-solid", open || document.body.dataset.page !== "home");
      if (open) $(".nav__link", nav)?.focus();
    };

    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));

    // Close on link click, Escape, or when resizing to desktop
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    desktop.addEventListener("change", (e) => e.matches && setOpen(false));

    // Keep focus inside the open mobile menu
    nav.addEventListener("keydown", (event) => {
      if (event.key !== "Tab" || desktop.matches || !nav.classList.contains("is-open")) return;
      const focusables = $$("a, button", nav).concat(toggle);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        toggle.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        toggle.focus();
      }
    });
  };

  /* ------------------------------------------------------------------------
   * Smooth scrolling for same-page anchors (respects reduced motion)
   * ---------------------------------------------------------------------- */
  const initSmoothScroll = () => {
    document.addEventListener("click", (event) => {
      const link = event.target.closest('a[href*="#"]');
      if (!link) return;
      const url = new URL(link.href, window.location.href);
      if (url.pathname !== window.location.pathname || !url.hash || url.hash === "#") return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: HJ.prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      history.pushState(null, "", url.hash);
      // Move focus for keyboard / screen reader users
      if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    });
  };

  /* ------------------------------------------------------------------------
   * Scroll-triggered reveal animations
   * ---------------------------------------------------------------------- */
  let revealObserver = null;

  HJ.observeReveals = (root = document) => {
    const items = $$(".reveal:not(.is-visible)", root);
    if (!("IntersectionObserver" in window) || HJ.prefersReducedMotion()) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
      );
    }
    items.forEach((el) => {
      // Stagger siblings that share a [data-stagger] parent
      const parent = el.parentElement;
      if (parent && parent.hasAttribute("data-stagger")) {
        const index = Array.from(parent.children).indexOf(el);
        el.style.setProperty("--reveal-delay", `${Math.min(index, 6) * 80}ms`);
      }
      revealObserver.observe(el);
    });
  };

  /* ------------------------------------------------------------------------
   * Back-to-top button
   * ---------------------------------------------------------------------- */
  const initBackToTop = () => {
    const btn = $("[data-back-to-top]");
    const toggle = () => btn.classList.toggle("is-visible", window.scrollY > 700);
    toggle();
    window.addEventListener("scroll", toggle, { passive: true });
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: HJ.prefersReducedMotion() ? "auto" : "smooth" });
      $("#main")?.focus({ preventScroll: true });
    });
  };

  /* ------------------------------------------------------------------------
   * Business info: open/closed status, hours tables, map, directions
   * ---------------------------------------------------------------------- */
  const initBusinessInfo = () => {
    $$("[data-open-status]").forEach((el) => {
      el.textContent = HJ.hours.statusText();
      el.classList.add(HJ.hours.isOpenNow() ? "is-open" : "is-closed");
    });
    $$("[data-hours-table]").forEach((el) => (el.innerHTML = `<tbody>${hoursRows()}</tbody>`));
    $$("[data-address]").forEach((el) => (el.innerHTML = `${config.address.line1}<br />${config.address.line2}`));
    $$("[data-phone]").forEach((el) => {
      el.textContent = config.phone;
      el.href = `tel:${config.phoneHref}`;
    });
    $$("[data-email]").forEach((el) => {
      el.textContent = config.email;
      el.href = `mailto:${config.email}`;
    });
    $$("[data-directions]").forEach((el) => {
      el.href = config.directionsUrl;
      el.target = "_blank";
      el.rel = "noopener";
    });
    $$("[data-map]").forEach((frame) => (frame.src = config.mapEmbedUrl));
    $$("[data-social]").forEach((el) => (el.innerHTML = socialHTML()));

    // Social links are placeholders until real profiles exist — say so instead of jumping to "#".
    document.addEventListener("click", (event) => {
      const link = event.target.closest("[data-placeholder-link]");
      if (!link || link.getAttribute("href") !== "#") return;
      event.preventDefault();
      HJ.toast("Social profiles aren't connected yet — this is a placeholder link.");
    });
  };

  /* ------------------------------------------------------------------------
   * Offers: copy promo codes, add combos
   * ---------------------------------------------------------------------- */
  const initOffers = () => {
    document.addEventListener("click", async (event) => {
      const copyBtn = event.target.closest("[data-copy-code]");
      if (copyBtn) {
        const code = copyBtn.dataset.copyCode;
        const ok = await HJ.copyText(code);
        HJ.toast(ok ? `Code ${code} copied — paste it at checkout.` : `Your code is ${code}.`, { type: "success" });
        return;
      }

      const quickAdd = event.target.closest("[data-quick-add]");
      if (quickAdd) {
        const line = HJ.cart.add(quickAdd.dataset.quickAdd);
        if (line) {
          HJ.toast(`${line.product.name} added to your cart.`, {
            type: "success",
            action: { label: "View cart", onClick: HJ.cartUI.open },
          });
        }
      }
    });
  };

  /* ------------------------------------------------------------------------
   * Newsletter (frontend demo only)
   * ---------------------------------------------------------------------- */
  const initNewsletter = () => {
    $$("[data-newsletter]").forEach((form) => {
      HJ.forms.attach(form, {
        onSubmit: async (data, el) => {
          const btn = $("button[type=submit]", el);
          HJ.setLoading(btn, true);
          await HJ.wait(700);
          HJ.setLoading(btn, false);
          const subs = HJ.storage.get("hj-newsletter", []);
          const email = String(data.get("email")).toLowerCase();
          if (subs.includes(email)) {
            HJ.toast("You're already on the list — thanks!", { type: "info" });
          } else {
            HJ.storage.set("hj-newsletter", subs.concat(email));
            HJ.toast("You're in! (Demo: no email was actually sent.)", { type: "success" });
          }
          el.reset();
          HJ.forms.clear(el);
        },
      });
    });
  };

  /* ------------------------------------------------------------------------
   * Contact form (frontend demo only)
   * ---------------------------------------------------------------------- */
  const initContactForm = () => {
    const form = $("[data-contact-form]");
    if (!form) return;
    const status = $("[data-contact-status]");
    HJ.forms.attach(form, {
      onSubmit: async (data, el) => {
        const btn = $("button[type=submit]", el);
        HJ.setLoading(btn, true);
        await HJ.wait(900);
        HJ.setLoading(btn, false);
        const ref = HJ.generateRef("MSG");
        status.hidden = false;
        status.className = "form-alert form-alert--success";
        status.innerHTML = `${icons.check}<span>Thanks, ${HJ.escapeHTML(data.get("name"))}! Your message was captured with reference <strong>${ref}</strong>. <em>Demo only — it hasn't been sent to the restaurant yet.</em></span>`;
        HJ.toast("Message captured (demo).", { type: "success" });
        el.reset();
        HJ.forms.clear(el);
        status.focus();
      },
    });
  };

  /* ------------------------------------------------------------------------
   * Boot
   * ---------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", () => {
    try {
      renderLayout();
      HJ.hydrateIcons();
      HJ.hydratePhotos();
      initHeader();
      initSmoothScroll();
      initBackToTop();
      initBusinessInfo();
      initOffers();
      initNewsletter();
      initContactForm();
      HJ.cartUI.init();
      HJ.observeReveals();
    } catch (err) {
      console.error("[HJ] Failed to initialise the page:", err);
    }
  });
})();
