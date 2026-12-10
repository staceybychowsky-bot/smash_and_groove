/**
 * Smash & Groove — shared utilities.
 *
 * Everything lives on a single `HJ` namespace so the site exposes exactly one
 * global. Scripts are classic (non-module) so the site also works when opened
 * straight from the file system, without a local server.
 */
(function () {
  "use strict";

  const HJ = (window.HJ = window.HJ || {});

  /* ------------------------------------------------------------------------
   * Business configuration
   * PLACEHOLDER DATA — replace with the real restaurant details before launch.
   * ---------------------------------------------------------------------- */
  HJ.config = {
    name: "Smash & Groove",
    currency: "USD",
    locale: "en-US",
    address: {
      line1: "123 Placeholder Avenue",
      line2: "Your City, ST 00000",
      // Used for the map embed + directions link. Swap for the real address.
      mapQuery: "Times Square, New York, NY",
    },
    phone: "(555) 010-0199",
    phoneHref: "+15550100199",
    email: "hello@smashandgroove.example",
    // Day 0 = Sunday. Times are 24h "HH:MM".
    hours: [
      { day: "Sunday", open: "12:00", close: "21:00" },
      { day: "Monday", open: "11:00", close: "22:00" },
      { day: "Tuesday", open: "11:00", close: "22:00" },
      { day: "Wednesday", open: "11:00", close: "22:00" },
      { day: "Thursday", open: "11:00", close: "22:00" },
      { day: "Friday", open: "11:00", close: "23:30" },
      { day: "Saturday", open: "11:00", close: "23:30" },
    ],
    delivery: {
      fee: 3.99,
      freeThreshold: 40,
    },
    social: [
      { name: "Instagram", icon: "instagram", href: "#" },
      { name: "TikTok", icon: "tiktok", href: "#" },
      { name: "Facebook", icon: "facebook", href: "#" },
      { name: "X (Twitter)", icon: "x", href: "#" },
    ],
  };

  HJ.config.mapEmbedUrl =
    "https://www.google.com/maps?q=" + encodeURIComponent(HJ.config.address.mapQuery) + "&output=embed";
  HJ.config.directionsUrl =
    "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(HJ.config.address.mapQuery);

  /* ------------------------------------------------------------------------
   * DOM helpers
   * ---------------------------------------------------------------------- */
  HJ.$ = (selector, root = document) => root.querySelector(selector);
  HJ.$$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  /** Escape user-provided text before inserting it as HTML. */
  HJ.escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  HJ.debounce = (fn, wait = 200) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  };

  HJ.prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
   * Formatting
   * ---------------------------------------------------------------------- */
  const priceFormatter = new Intl.NumberFormat(HJ.config.locale, {
    style: "currency",
    currency: HJ.config.currency,
  });

  HJ.formatPrice = (amount) => priceFormatter.format(Math.max(0, Number(amount) || 0));

  /** Round money to cents to avoid floating point drift. */
  HJ.roundMoney = (amount) => Math.round((Number(amount) + Number.EPSILON) * 100) / 100;

  /** Human-friendly reference, e.g. "HJ-7K2M9Q". Avoids look-alike characters. */
  HJ.generateRef = (prefix = "HJ") => {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const values = new Uint32Array(6);
    (window.crypto || window.msCrypto).getRandomValues(values);
    const body = Array.from(values, (v) => chars[v % chars.length]).join("");
    return `${prefix}-${body}`;
  };

  /** "18:30" -> "6:30 PM" */
  HJ.formatTime = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    const date = new Date();
    date.setHours(h, m, 0, 0);
    return date.toLocaleTimeString(HJ.config.locale, { hour: "numeric", minute: "2-digit" });
  };

  /** Local YYYY-MM-DD (avoids UTC shift of toISOString). */
  HJ.toDateInputValue = (date) => {
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };

  HJ.parseDateInput = (value) => {
    const [y, m, d] = String(value).split("-").map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  };

  /* ------------------------------------------------------------------------
   * Safe localStorage (private mode / quota errors never break the page)
   * ---------------------------------------------------------------------- */
  HJ.storage = {
    get(key, fallback = null) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (err) {
        console.warn("[HJ] Could not read from storage:", err);
        return fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        console.warn("[HJ] Could not write to storage:", err);
        return false;
      }
    },
    remove(key) {
      try {
        window.localStorage.removeItem(key);
      } catch (err) {
        /* ignore */
      }
    },
  };

  /* ------------------------------------------------------------------------
   * Opening hours
   * ---------------------------------------------------------------------- */
  const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
  };

  HJ.hours = {
    toMinutes,
    forDay(dayIndex) {
      return HJ.config.hours[dayIndex];
    },
    isOpenNow(now = new Date()) {
      const today = HJ.config.hours[now.getDay()];
      const mins = now.getHours() * 60 + now.getMinutes();
      return mins >= toMinutes(today.open) && mins < toMinutes(today.close);
    },
    /** Status text, e.g. "Open now · closes 10:00 PM" */
    statusText(now = new Date()) {
      const today = HJ.config.hours[now.getDay()];
      if (HJ.hours.isOpenNow(now)) return `Open now · closes ${HJ.formatTime(today.close)}`;
      const mins = now.getHours() * 60 + now.getMinutes();
      if (mins < toMinutes(today.open)) return `Closed · opens ${HJ.formatTime(today.open)}`;
      const tomorrow = HJ.config.hours[(now.getDay() + 1) % 7];
      return `Closed · opens tomorrow ${HJ.formatTime(tomorrow.open)}`;
    },
  };

  /* ------------------------------------------------------------------------
   * Images
   * Food photography is served from Unsplash's CDN with on-the-fly resizing.
   * Replace with self-hosted, optimised assets in /assets/images for launch.
   * ---------------------------------------------------------------------- */
  HJ.imageUrl = (photoId, width = 800) =>
    `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=${width}&q=70`;

  HJ.imageSrcset = (photoId, widths = [400, 640, 960]) =>
    widths.map((w) => `${HJ.imageUrl(photoId, w)} ${w}w`).join(", ");

  HJ.placeholderImage = "assets/images/placeholder.svg";

  /** Swap any broken image for the branded placeholder (capture-phase listener). */
  document.addEventListener(
    "error",
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement) || img.dataset.fallback === "done") return;
      img.dataset.fallback = "done";
      img.removeAttribute("srcset");
      img.src = HJ.placeholderImage;
    },
    true
  );

  /** Hydrate <img data-photo="photo-…" data-width="…"> elements authored in HTML. */
  HJ.hydratePhotos = (root = document) => {
    HJ.$$("img[data-photo]", root).forEach((img) => {
      const id = img.dataset.photo;
      const width = Number(img.dataset.width) || 800;
      img.src = HJ.imageUrl(id, width);
      img.srcset = HJ.imageSrcset(id, [Math.round(width / 2), width, Math.round(width * 1.5)]);
      if (!img.sizes) img.sizes = img.dataset.sizes || "100vw";
      img.removeAttribute("data-photo");
    });
  };

  /* ------------------------------------------------------------------------
   * Icons (inline SVG — no icon font / extra requests)
   * ---------------------------------------------------------------------- */
  const svg = (paths, opts = "") =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" ${opts}>${paths}</svg>`;

  HJ.icons = {
    cart: svg('<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/>'),
    bag: svg('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    close: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    trash: svg('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
    star: svg('<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" fill="currentColor" stroke="none"/>'),
    arrowRight: svg('<path d="M5 12h14M12 5l7 7-7 7"/>'),
    arrowUp: svg('<path d="M12 19V5M5 12l7-7 7 7"/>'),
    search: svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    pin: svg('<path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>'),
    phone: svg('<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>'),
    mail: svg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>'),
    clock: svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    calendar: svg('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
    users: svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>'),
    leaf: svg('<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.1-6"/>'),
    award: svg('<circle cx="12" cy="8" r="7"/><path d="M8.2 13.9 7 23l5-3 5 3-1.2-9.1"/>'),
    bike: svg('<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM12 17.5V14l-3-3 4-3 2 3h2"/>'),
    flame: svg('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.3.4 1.5 1.5 2.8 2.5 2.8z"/>'),
    info: svg('<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>'),
    alert: svg('<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>'),
    copy: svg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'),
    tag: svg('<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1.5"/>'),
    store: svg('<path d="M3 9 4.5 3h15L21 9"/><path d="M3 9v11a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M9 21v-6h6v6"/>'),
    navigation: svg('<path d="m3 11 19-9-9 19-2-8-8-2z"/>'),
    chef: svg('<path d="M6 13.9A4 4 0 0 1 7.2 6a5 5 0 0 1 9.6 0A4 4 0 0 1 18 13.9V21H6z"/><path d="M6 17h12"/>'),
    heart: svg('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.3l7.8-7.8 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'),
    send: svg('<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>'),
    instagram: svg('<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'),
    facebook: svg('<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>'),
    tiktok: svg('<path d="M16 3a5 5 0 0 0 5 5v3.5a8.5 8.5 0 0 1-5-1.6V16a6 6 0 1 1-6-6v3.5a2.5 2.5 0 1 0 2.5 2.5V3z"/>'),
    x: svg('<path d="M4 4l16 16M20 4 4 20"/>'),
  };

  HJ.icon = (name) => HJ.icons[name] || "";

  /** Replace <span data-icon="name"></span> placeholders authored in HTML. */
  HJ.hydrateIcons = (root = document) => {
    HJ.$$("[data-icon]", root).forEach((el) => {
      el.innerHTML = HJ.icon(el.dataset.icon);
      el.removeAttribute("data-icon");
    });
  };

  HJ.starsHTML = (rating, label = true) => {
    const full = Math.round(rating);
    const stars = Array.from({ length: 5 }, (_, i) =>
      i < full ? HJ.icons.star : HJ.icons.star.replace("<svg", '<svg class="is-empty"')
    ).join("");
    return `<span class="stars" ${label ? `role="img" aria-label="Rated ${rating} out of 5"` : 'aria-hidden="true"'}>${stars}</span>`;
  };

  /* ------------------------------------------------------------------------
   * Toast notifications
   * ---------------------------------------------------------------------- */
  const TOAST_ICON = { success: "check", error: "alert", info: "info" };

  /**
   * @param {string} message
   * @param {{type?: "success"|"error"|"info", duration?: number, action?: {label: string, onClick: Function}}} options
   */
  HJ.toast = (message, { type = "info", duration = 3200, action } = {}) => {
    let region = HJ.$(".toast-region");
    if (!region) {
      region = document.createElement("div");
      region.className = "toast-region";
      region.setAttribute("aria-live", "polite");
      region.setAttribute("aria-atomic", "false");
      document.body.appendChild(region);
    }

    const toast = document.createElement("div");
    toast.className = `toast toast--${type}`;
    toast.setAttribute("role", type === "error" ? "alert" : "status");
    toast.innerHTML = `
      <span class="toast__icon">${HJ.icon(TOAST_ICON[type])}</span>
      <p class="toast__msg">${HJ.escapeHTML(message)}</p>
      ${action ? `<button type="button" class="toast__action">${HJ.escapeHTML(action.label)}</button>` : ""}
      <button type="button" class="toast__close" aria-label="Dismiss notification">${HJ.icons.close}</button>`;

    const dismiss = () => {
      if (toast.classList.contains("is-leaving")) return;
      toast.classList.add("is-leaving");
      toast.addEventListener("animationend", () => toast.remove(), { once: true });
      // Fallback if animations are disabled
      setTimeout(() => toast.remove(), 400);
    };

    toast.querySelector(".toast__close").addEventListener("click", dismiss);
    if (action) {
      toast.querySelector(".toast__action").addEventListener("click", () => {
        action.onClick();
        dismiss();
      });
    }

    // Keep at most 3 toasts on screen
    while (region.children.length >= 3) region.firstElementChild.remove();
    region.appendChild(toast);

    // Open <dialog>s live in the browser's top layer and would cover the toasts.
    // Re-showing the region as a manual popover lifts it above them.
    if (typeof region.showPopover === "function") {
      if (!region.hasAttribute("popover")) region.setAttribute("popover", "manual");
      try {
        if (region.matches(":popover-open")) region.hidePopover();
        region.showPopover();
      } catch (err) {
        /* popover unsupported or detached — toasts still render normally */
      }
    }

    let timer = setTimeout(dismiss, duration);
    toast.addEventListener("mouseenter", () => clearTimeout(timer));
    toast.addEventListener("mouseleave", () => (timer = setTimeout(dismiss, 1500)));
    return dismiss;
  };

  /* ------------------------------------------------------------------------
   * Buttons
   * ---------------------------------------------------------------------- */
  HJ.setLoading = (button, isLoading) => {
    if (!button) return;
    button.classList.toggle("is-loading", isLoading);
    button.disabled = isLoading;
    button.setAttribute("aria-busy", String(isLoading));
  };

  /** Simulated network latency for frontend-only demo flows. */
  HJ.wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  HJ.copyText = async (text) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (err) {
      /* fall through to legacy method */
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.className = "visually-hidden";
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    area.remove();
    return ok;
  };

  /* ------------------------------------------------------------------------
   * Form validation
   * Uses native constraint attributes (required, type, pattern, min, …) plus
   * optional custom validators, and renders accessible inline errors.
   * ---------------------------------------------------------------------- */
  const DEFAULT_MESSAGES = {
    valueMissing: "This field is required.",
    typeMismatch: "Please enter a valid value.",
    patternMismatch: "Please match the requested format.",
    tooShort: (el) => `Please use at least ${el.minLength} characters.`,
    tooLong: (el) => `Please use no more than ${el.maxLength} characters.`,
    rangeUnderflow: (el) => `Value must be ${el.min} or more.`,
    rangeOverflow: (el) => `Value must be ${el.max} or less.`,
  };

  const getErrorEl = (field) => {
    const wrapper = field.closest(".field");
    if (!wrapper) return null;
    let error = wrapper.querySelector(".field__error");
    if (!error) {
      error = document.createElement("p");
      error.className = "field__error";
      wrapper.appendChild(error);
    }
    if (!error.id) error.id = `${field.id || field.name}-error`;
    return error;
  };

  const linkDescribedBy = (field, id) => {
    const ids = new Set((field.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean));
    ids.add(id);
    field.setAttribute("aria-describedby", Array.from(ids).join(" "));
  };

  HJ.forms = {
    /**
     * Validate a single field. Returns true when valid.
     * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} field
     * @param {Record<string, (field) => string>} custom name -> fn returning an error message or ""
     */
    validateField(field, custom = {}) {
      if (field.disabled || field.closest("[hidden]")) return true;

      // Trim whitespace-only text input so "   " doesn't pass `required`.
      if (field.type !== "password" && typeof field.value === "string" && field.value.trim() === "" && field.value !== "") {
        field.value = "";
      }

      let message = "";
      const validity = field.validity;
      if (!validity.valid) {
        const key = Object.keys(DEFAULT_MESSAGES).find((k) => validity[k]);
        const datasetKey = key ? `msg${key.charAt(0).toUpperCase()}${key.slice(1)}` : "";
        const fromData = datasetKey && field.dataset[datasetKey];
        const fallback = key ? DEFAULT_MESSAGES[key] : "Please check this field.";
        message = fromData || (typeof fallback === "function" ? fallback(field) : fallback);
        if (key === "typeMismatch" && field.type === "email" && !fromData) message = "Please enter a valid email address.";
      }

      if (!message && custom[field.name]) message = custom[field.name](field) || "";

      HJ.forms.setFieldError(field, message);
      return !message;
    },

    setFieldError(field, message) {
      const wrapper = field.closest(".field");
      const error = getErrorEl(field);
      if (error) {
        error.textContent = message;
        linkDescribedBy(field, error.id);
      }
      field.setAttribute("aria-invalid", message ? "true" : "false");
      if (wrapper) {
        wrapper.classList.toggle("is-invalid", Boolean(message));
        wrapper.classList.toggle("is-valid", !message && field.value !== "" && field.type !== "radio");
      }
    },

    clear(form) {
      HJ.$$(".field", form).forEach((w) => w.classList.remove("is-invalid", "is-valid"));
      HJ.$$(".field__error", form).forEach((e) => (e.textContent = ""));
      HJ.$$("[aria-invalid]", form).forEach((f) => f.setAttribute("aria-invalid", "false"));
    },

    /**
     * Wire up validation on a form.
     * - validates on blur, re-validates on input once a field has been touched
     * - on submit validates everything, focuses the first invalid field
     * @param {HTMLFormElement} form
     * @param {{custom?: object, onSubmit: (data: FormData, form: HTMLFormElement) => void}} options
     */
    attach(form, { custom = {}, onSubmit }) {
      if (!form) return;
      form.noValidate = true;
      const fields = () => HJ.$$("input, select, textarea", form).filter((f) => f.name && f.type !== "hidden");

      form.addEventListener(
        "blur",
        (event) => {
          const field = event.target;
          if (!field.name || !("validity" in field)) return;
          field.dataset.touched = "true";
          HJ.forms.validateField(field, custom);
        },
        true
      );

      form.addEventListener("input", (event) => {
        const field = event.target;
        if (field.dataset.touched === "true") HJ.forms.validateField(field, custom);
      });

      form.addEventListener("change", (event) => {
        const field = event.target;
        if (field.tagName === "SELECT" || field.type === "radio" || field.type === "checkbox" || field.type === "date") {
          field.dataset.touched = "true";
          HJ.forms.validateField(field, custom);
        }
      });

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        const results = fields().map((f) => {
          f.dataset.touched = "true";
          return HJ.forms.validateField(f, custom);
        });
        const firstInvalid = fields().find((f) => f.getAttribute("aria-invalid") === "true");
        if (results.includes(false) && firstInvalid) {
          firstInvalid.focus();
          const count = results.filter((r) => !r).length;
          HJ.toast(`Please fix ${count} highlighted field${count > 1 ? "s" : ""}.`, { type: "error" });
          return;
        }
        onSubmit(new FormData(form), form);
      });
    },
  };

  /* ------------------------------------------------------------------------
   * Modal helpers (native <dialog>)
   * ---------------------------------------------------------------------- */
  HJ.modal = {
    open(dialog) {
      if (!dialog || dialog.open) return;
      dialog._returnFocus = document.activeElement;
      dialog.showModal();
      document.body.classList.add("is-locked");
    },
    close(dialog) {
      if (!dialog || !dialog.open) return;
      dialog.close();
    },
    /** Shared behaviour: close on backdrop click, unlock scroll, restore focus. */
    enhance(dialog) {
      if (!dialog || dialog.dataset.enhanced) return;
      dialog.dataset.enhanced = "true";
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
        if (event.target.closest("[data-close-modal]")) dialog.close();
      });
      dialog.addEventListener("close", () => {
        if (!HJ.$$("dialog[open]").length) document.body.classList.remove("is-locked");
        const target = dialog._returnFocus;
        if (target && typeof target.focus === "function" && document.contains(target)) target.focus();
      });
    },
  };
})();
