/**
 * Smash & Groove — cart store + cart drawer UI.
 *
 * The store is the single source of truth for the cart. It persists to
 * localStorage, syncs across tabs, and notifies subscribers on every change so
 * the header badge, drawer and checkout summary always stay in step.
 *
 * Prices are never stored in the cart — they're resolved from the catalogue
 * on read, so a stale localStorage entry can't change what an item costs.
 */
(function () {
  "use strict";

  const HJ = window.HJ;
  const STORAGE_KEY = "hj-cart-v1";
  const MAX_QTY = 20;

  /* ------------------------------------------------------------------------
   * Store
   * ---------------------------------------------------------------------- */
  const emptyState = () => ({ items: [], promo: null, fulfillment: "delivery" });

  /** Drop anything that no longer exists in the catalogue or is malformed. */
  const sanitize = (raw) => {
    const state = Object.assign(emptyState(), raw && typeof raw === "object" ? raw : {});
    state.items = (Array.isArray(state.items) ? state.items : []).filter((item) => {
      const product = item && HJ.getProduct(item.id);
      return product && product.sizes.some((s) => s.id === item.sizeId) && Number.isInteger(item.qty) && item.qty > 0;
    });
    state.items.forEach((item) => (item.qty = Math.min(item.qty, MAX_QTY)));
    if (state.promo && !HJ.promoCodes[state.promo]) state.promo = null;
    if (!["delivery", "pickup"].includes(state.fulfillment)) state.fulfillment = "delivery";
    return state;
  };

  let state = sanitize(HJ.storage.get(STORAGE_KEY));
  const listeners = new Set();

  const persist = () => HJ.storage.set(STORAGE_KEY, state);
  const notify = (change) => listeners.forEach((fn) => fn(cart, change));
  const commit = (change) => {
    persist();
    notify(change);
  };

  const makeKey = (id, sizeId, notes) => `${id}|${sizeId}|${(notes || "").trim().toLowerCase()}`;

  const resolveItem = (item) => {
    const product = HJ.getProduct(item.id);
    const size = product.sizes.find((s) => s.id === item.sizeId) || product.sizes[0];
    const unitPrice = HJ.roundMoney(product.price + size.delta);
    return {
      ...item,
      product,
      size,
      unitPrice,
      lineTotal: HJ.roundMoney(unitPrice * item.qty),
    };
  };

  const cart = {
    MAX_QTY,

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    items() {
      return state.items.map(resolveItem);
    },

    count() {
      return state.items.reduce((sum, item) => sum + item.qty, 0);
    },

    isEmpty() {
      return state.items.length === 0;
    },

    get fulfillment() {
      return state.fulfillment;
    },

    get promo() {
      return state.promo;
    },

    /**
     * Add a product. Identical product + size + notes lines are merged.
     * @returns {object|null} the resolved line
     */
    add(id, { sizeId, qty = 1, notes = "" } = {}) {
      const product = HJ.getProduct(id);
      if (!product) {
        console.error(`[HJ] Unknown product "${id}"`);
        return null;
      }
      const size = product.sizes.find((s) => s.id === sizeId) || product.sizes[0];
      const cleanNotes = String(notes).trim().slice(0, 200);
      const key = makeKey(id, size.id, cleanNotes);
      const existing = state.items.find((item) => item.key === key);
      const amount = Math.max(1, Math.min(MAX_QTY, Number(qty) || 1));

      if (existing) {
        existing.qty = Math.min(MAX_QTY, existing.qty + amount);
      } else {
        state.items.push({ key, id, sizeId: size.id, qty: amount, notes: cleanNotes });
      }
      commit({ type: "add", key });
      return resolveItem(state.items.find((item) => item.key === key));
    },

    setQty(key, qty) {
      const item = state.items.find((i) => i.key === key);
      if (!item) return;
      const next = Math.min(MAX_QTY, Math.floor(Number(qty)));
      if (next <= 0) {
        cart.remove(key);
        return;
      }
      item.qty = next;
      commit({ type: "qty", key });
    },

    /** Removes a line and returns it, so callers can offer "Undo". */
    remove(key) {
      const index = state.items.findIndex((i) => i.key === key);
      if (index === -1) return null;
      const [removed] = state.items.splice(index, 1);
      commit({ type: "remove", key, removed, index });
      return { removed, index };
    },

    restore({ removed, index }) {
      if (!removed || state.items.some((i) => i.key === removed.key)) return;
      state.items.splice(Math.min(index, state.items.length), 0, removed);
      commit({ type: "add", key: removed.key });
    },

    clear() {
      state = { ...emptyState(), fulfillment: state.fulfillment };
      commit({ type: "clear" });
    },

    setFulfillment(mode) {
      if (!["delivery", "pickup"].includes(mode) || mode === state.fulfillment) return;
      state.fulfillment = mode;
      commit({ type: "fulfillment" });
    },

    /** @returns {{ok: boolean, message: string}} */
    applyPromo(rawCode) {
      const code = String(rawCode || "").trim().toUpperCase();
      if (!code) return { ok: false, message: "Enter a promo code." };
      const promo = HJ.promoCodes[code];
      if (!promo) return { ok: false, message: `"${code}" isn't a valid code.` };
      const subtotal = cart.totals().subtotal;
      if (promo.minSubtotal && subtotal < promo.minSubtotal) {
        return { ok: false, message: `${code} needs a subtotal of ${HJ.formatPrice(promo.minSubtotal)} or more.` };
      }
      state.promo = code;
      commit({ type: "promo" });
      return { ok: true, message: `${code} applied — ${promo.label}.` };
    },

    removePromo() {
      state.promo = null;
      commit({ type: "promo" });
    },

    /**
     * All money maths in one place.
     * Delivery is free for pickup, over the threshold, or with FREESHIP.
     */
    totals() {
      const { fee, freeThreshold } = HJ.config.delivery;
      const lines = cart.items();
      const subtotal = HJ.roundMoney(lines.reduce((sum, l) => sum + l.lineTotal, 0));
      const promo = state.promo ? HJ.promoCodes[state.promo] : null;
      const promoValid = Boolean(promo) && (!promo.minSubtotal || subtotal >= promo.minSubtotal);

      let discount = 0;
      if (promoValid && promo.type === "percent") discount = subtotal * (promo.value / 100);
      if (promoValid && promo.type === "fixed") discount = Math.min(promo.value, subtotal);
      discount = HJ.roundMoney(discount);

      const isPickup = state.fulfillment === "pickup";
      const qualifiesFree = subtotal >= freeThreshold || (promoValid && promo.type === "freeDelivery");
      const delivery = lines.length === 0 || isPickup || qualifiesFree ? 0 : fee;

      return {
        subtotal,
        discount,
        delivery,
        total: HJ.roundMoney(Math.max(0, subtotal - discount + delivery)),
        count: cart.count(),
        promoCode: state.promo,
        promo,
        promoValid,
        isPickup,
        freeDeliveryRemaining: isPickup ? 0 : Math.max(0, HJ.roundMoney(freeThreshold - subtotal)),
      };
    },
  };

  /* Keep multiple open tabs in sync */
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;
    state = sanitize(HJ.storage.get(STORAGE_KEY));
    notify({ type: "sync" });
  });

  HJ.cart = cart;

  /* ------------------------------------------------------------------------
   * Shared renderers (used by the drawer and the checkout summary)
   * ---------------------------------------------------------------------- */
  HJ.renderTotals = (t) => `
    <div class="totals__row"><span>Subtotal</span><span>${HJ.formatPrice(t.subtotal)}</span></div>
    ${
      t.discount > 0
        ? `<div class="totals__row totals__row--discount"><span>Discount (${HJ.escapeHTML(t.promoCode)})</span><span>−${HJ.formatPrice(t.discount)}</span></div>`
        : ""
    }
    <div class="totals__row">
      <span>${t.isPickup ? "Pickup" : "Delivery"}</span>
      <span>${t.delivery === 0 ? (t.count ? "Free" : HJ.formatPrice(0)) : HJ.formatPrice(t.delivery)}</span>
    </div>
    <div class="totals__row totals__row--total"><span>Total</span><span>${HJ.formatPrice(t.total)}</span></div>`;

  /** Promo area: either the applied code, or a form to enter one. */
  HJ.renderPromo = (t, idPrefix) => {
    if (t.promoCode) {
      const note = t.promoValid ? HJ.escapeHTML(t.promo.label) : `Add ${HJ.formatPrice(t.promo.minSubtotal - t.subtotal)} more to use this code`;
      return `
        <div class="promo-applied">
          <span><strong>${HJ.escapeHTML(t.promoCode)}</strong> · ${note}</span>
          <button type="button" class="link-btn" data-action="remove-promo">Remove</button>
        </div>`;
    }
    return `
      <form class="promo-form" data-promo-form novalidate>
        <label class="visually-hidden" for="${idPrefix}-promo">Promo code</label>
        <input class="input" id="${idPrefix}-promo" name="promo" type="text" placeholder="Promo code" autocomplete="off" maxlength="20" />
        <button type="submit" class="btn btn--ghost btn--sm">Apply</button>
      </form>
      <p class="promo-hint">Try <strong>GROOVE10</strong>, <strong>WELCOME5</strong> or <strong>FREESHIP</strong> (demo codes).</p>`;
  };

  /* ------------------------------------------------------------------------
   * Cart drawer UI
   * ---------------------------------------------------------------------- */
  const lineHTML = (line) => `
    <li class="cart-item" data-key="${HJ.escapeHTML(line.key)}">
      <img class="cart-item__img" src="${HJ.imageUrl(line.product.image, 160)}" alt="" width="72" height="72" loading="lazy" />
      <div>
        <div class="cart-item__top">
          <div>
            <p class="cart-item__name">${HJ.escapeHTML(line.product.name)}</p>
            <p class="cart-item__meta">${line.product.sizes.length > 1 ? `${HJ.escapeHTML(line.size.label)} · ` : ""}${HJ.formatPrice(line.unitPrice)} each</p>
            ${line.notes ? `<p class="cart-item__note">“${HJ.escapeHTML(line.notes)}”</p>` : ""}
          </div>
          <button type="button" class="remove-btn" data-action="remove" aria-label="Remove ${HJ.escapeHTML(line.product.name)} from cart">${HJ.icons.trash}</button>
        </div>
        <div class="cart-item__bottom">
          <div class="stepper stepper--sm" role="group" aria-label="Quantity for ${HJ.escapeHTML(line.product.name)}">
            <button type="button" data-action="dec" aria-label="Decrease quantity">${HJ.icons.minus}</button>
            <output aria-live="polite">${line.qty}</output>
            <button type="button" data-action="inc" aria-label="Increase quantity" ${line.qty >= MAX_QTY ? "disabled" : ""}>${HJ.icons.plus}</button>
          </div>
          <span class="cart-item__price">${HJ.formatPrice(line.lineTotal)}</span>
        </div>
      </div>
    </li>`;

  const emptyHTML = () => `
    <div class="empty-state">
      <div class="empty-state__icon">${HJ.icons.bag}</div>
      <h3>Your cart is hungry</h3>
      <p>Nothing here yet. Explore the menu and add something delicious.</p>
      <a class="btn btn--primary" href="menu.html">Browse the menu ${HJ.icons.arrowRight}</a>
    </div>`;

  /** Handle remove with an Undo toast — shared by drawer and checkout. */
  HJ.removeWithUndo = (key) => {
    const line = cart.items().find((l) => l.key === key);
    const snapshot = cart.remove(key);
    if (!snapshot || !line) return;
    HJ.toast(`${line.product.name} removed.`, {
      action: { label: "Undo", onClick: () => cart.restore(snapshot) },
      duration: 5000,
    });
  };

  /** Delegated handler for stepper / remove / promo controls inside `root`. */
  HJ.bindCartControls = (root) => {
    root.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-action]");
      if (!btn || !root.contains(btn)) return;
      const key = btn.closest("[data-key]")?.dataset.key;
      const line = key && cart.items().find((l) => l.key === key);

      switch (btn.dataset.action) {
        case "inc":
          if (line) cart.setQty(key, line.qty + 1);
          break;
        case "dec":
          if (line && line.qty <= 1) HJ.removeWithUndo(key);
          else if (line) cart.setQty(key, line.qty - 1);
          break;
        case "remove":
          HJ.removeWithUndo(key);
          break;
        case "remove-promo":
          cart.removePromo();
          HJ.toast("Promo code removed.");
          break;
        default:
      }
    });

    root.addEventListener("submit", (event) => {
      const form = event.target.closest("[data-promo-form]");
      if (!form) return;
      event.preventDefault();
      const result = cart.applyPromo(form.elements.promo.value);
      HJ.toast(result.message, { type: result.ok ? "success" : "error" });
      if (!result.ok) form.elements.promo.focus();
    });
  };

  HJ.cartUI = {
    init() {
      const drawer = HJ.$("#cart-drawer");
      if (!drawer) return;
      HJ.modal.enhance(drawer);

      const body = HJ.$("[data-cart-body]", drawer);
      const foot = HJ.$("[data-cart-foot]", drawer);
      const countLabel = HJ.$("[data-cart-heading-count]", drawer);

      const render = (_, change = {}) => {
        const t = cart.totals();
        const count = t.count;

        // Header badges + floating mobile bar
        HJ.$$("[data-cart-count]").forEach((badge) => {
          badge.textContent = count > 99 ? "99+" : String(count);
          badge.classList.toggle("has-items", count > 0);
          if (change.type === "add") {
            badge.classList.remove("is-bumped");
            void badge.offsetWidth; // restart animation
            badge.classList.add("is-bumped");
          }
        });
        HJ.$$("[data-cart-button]").forEach((btn) =>
          btn.setAttribute("aria-label", `Open cart, ${count} item${count === 1 ? "" : "s"}`)
        );
        const bar = HJ.$(".mobile-cart-bar");
        if (bar) {
          const hide = count === 0 || document.body.dataset.page === "checkout";
          bar.classList.toggle("is-visible", !hide);
          bar.setAttribute("aria-hidden", String(hide));
          bar.tabIndex = hide ? -1 : 0;
          HJ.$("[data-bar-count]", bar).textContent = `${count} item${count === 1 ? "" : "s"}`;
          HJ.$("[data-bar-total]", bar).textContent = HJ.formatPrice(t.total);
        }

        countLabel.textContent = count ? `(${count})` : "";

        if (cart.isEmpty()) {
          body.innerHTML = emptyHTML();
          foot.hidden = true;
          return;
        }

        body.innerHTML = `<ul class="cart-list" role="list">${cart.items().map(lineHTML).join("")}</ul>`;
        foot.hidden = false;

        const progress = t.isPickup
          ? `<p class="free-delivery">Pickup selected — no delivery fee.</p>`
          : t.delivery === 0
          ? `<p class="free-delivery">🎉 You've unlocked <strong>free delivery</strong>.</p>`
          : `<div class="free-delivery">Add <strong>${HJ.formatPrice(t.freeDeliveryRemaining)}</strong> more for free delivery
               <div class="free-delivery__bar"><span data-progress></span></div>
             </div>`;

        foot.innerHTML = `
          ${progress}
          ${HJ.renderPromo(t, "drawer")}
          <div class="totals">${HJ.renderTotals(t)}</div>
          <a class="btn btn--primary btn--lg btn--block" href="checkout.html">Checkout · ${HJ.formatPrice(t.total)}</a>
          <button type="button" class="link-btn" data-close-modal>Continue shopping</button>`;

        const progressBar = HJ.$("[data-progress]", foot);
        if (progressBar) progressBar.style.width = `${Math.min(100, (t.subtotal / HJ.config.delivery.freeThreshold) * 100)}%`;
      };

      HJ.bindCartControls(drawer);
      cart.subscribe(render);
      render(cart);

      // Any element with [data-cart-button] opens the drawer
      document.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-cart-button]");
        if (!trigger) return;
        event.preventDefault();
        HJ.cartUI.open();
      });
    },

    open() {
      HJ.modal.open(HJ.$("#cart-drawer"));
    },

    close() {
      HJ.modal.close(HJ.$("#cart-drawer"));
    },
  };
})();
