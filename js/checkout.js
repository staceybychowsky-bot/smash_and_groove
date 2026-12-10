/**
 * Smash & Groove — checkout page.
 *
 * IMPORTANT: this is a frontend simulation. "Place order" validates the form,
 * generates a reference and shows a confirmation — nothing is sent to a
 * restaurant system and no payment is processed. To go live, replace
 * `submitOrder()` with a call to a real order API + payment provider.
 */
(function () {
  "use strict";

  const HJ = window.HJ;
  const { $, $$, icons, escapeHTML, cart } = HJ;
  const LAST_ORDER_KEY = "hj-last-order";

  /** Simulated API call. Swap this for a real `fetch()` to an order backend. */
  const submitOrder = async (order) => {
    await HJ.wait(1400);
    HJ.storage.set(LAST_ORDER_KEY, order);
    return { ok: true, ref: order.ref };
  };

  const digitsOnly = (s) => String(s).replace(/\D/g, "");

  const customValidators = {
    name: (f) => (f.value.trim().split(/\s+/).length < 2 ? "Please enter your first and last name." : ""),
    phone: (f) => {
      const n = digitsOnly(f.value).length;
      return n < 7 || n > 15 ? "Please enter a valid phone number (7–15 digits)." : "";
    },
  };

  const summaryItemHTML = (line) => `
    <li class="summary-item" data-key="${escapeHTML(line.key)}">
      <img src="${HJ.imageUrl(line.product.image, 120)}" alt="" width="56" height="56" />
      <div>
        <p class="summary-item__name">${escapeHTML(line.product.name)}</p>
        <p class="summary-item__meta">${line.product.sizes.length > 1 ? `${escapeHTML(line.size.label)} · ` : ""}${HJ.formatPrice(line.unitPrice)}</p>
        ${line.notes ? `<p class="cart-item__note">“${escapeHTML(line.notes)}”</p>` : ""}
        <div class="stepper stepper--sm" role="group" aria-label="Quantity for ${escapeHTML(line.product.name)}">
          <button type="button" data-action="dec" aria-label="Decrease quantity">${icons.minus}</button>
          <output>${line.qty}</output>
          <button type="button" data-action="inc" aria-label="Increase quantity" ${line.qty >= cart.MAX_QTY ? "disabled" : ""}>${icons.plus}</button>
        </div>
      </div>
      <span class="summary-item__price">${HJ.formatPrice(line.lineTotal)}</span>
    </li>`;

  const confirmationHTML = (order) => {
    const t = order.totals;
    const when = new Date(order.createdAt).toLocaleString(HJ.config.locale, { dateStyle: "medium", timeStyle: "short" });
    return `
      <div class="confirmation">
        <div class="confirmation__icon">${icons.check}</div>
        <h1>Thanks, ${escapeHTML(order.customer.name.split(" ")[0])}! Order received.</h1>
        <p>Your ${order.fulfillment === "pickup" ? "pickup" : "delivery"} order has been placed in this demo. Keep your reference handy.</p>
        <div class="ref-badge" aria-label="Order reference ${order.ref}">
          <span>Order reference</span>
          <strong>${order.ref}</strong>
        </div>

        <ol class="timeline" role="list" aria-label="Order status (simulated)">
          <li class="is-done">Received</li>
          <li>Preparing</li>
          <li>${order.fulfillment === "pickup" ? "Ready" : "On the way"}</li>
          <li>${order.fulfillment === "pickup" ? "Collected" : "Delivered"}</li>
        </ol>

        <div class="panel confirmation__details">
          <h2 class="panel__title">Order details</h2>
          <p class="panel__lead">${when} · ${order.fulfillment === "pickup" ? `Pickup from ${escapeHTML(HJ.config.address.line1)}` : `Delivery to ${escapeHTML(order.customer.address)}, ${escapeHTML(order.customer.city)}`}</p>
          <ul class="summary-items" role="list">
            ${order.items
              .map(
                (i) => `
              <li class="summary-item">
                <img src="${HJ.imageUrl(i.image, 120)}" alt="" width="56" height="56" loading="lazy" />
                <div>
                  <p class="summary-item__name">${i.qty} × ${escapeHTML(i.name)}</p>
                  <p class="summary-item__meta">${escapeHTML(i.size)}${i.notes ? ` · “${escapeHTML(i.notes)}”` : ""}</p>
                </div>
                <span class="summary-item__price">${HJ.formatPrice(i.lineTotal)}</span>
              </li>`
              )
              .join("")}
          </ul>
          <div class="totals">${HJ.renderTotals(t)}</div>
        </div>

        <p class="demo-note">${icons.info}
          <span><strong>This was a frontend demonstration.</strong> No order was sent to the restaurant and no payment was taken.
          To place a real order, please call us on <a class="link-btn" href="tel:${HJ.config.phoneHref}">${HJ.config.phone}</a>.</span>
        </p>

        <div class="confirmation__actions">
          <a class="btn btn--primary" href="menu.html">${icons.bag} Order something else</a>
          <button type="button" class="btn btn--ghost" data-print>Print receipt</button>
          <a class="btn btn--ghost" href="index.html">Back to home</a>
        </div>
      </div>`;
  };

  document.addEventListener("DOMContentLoaded", () => {
    const root = $("[data-checkout-root]");
    if (!root) return;

    const views = {
      checkout: $('[data-view="checkout"]', root),
      empty: $('[data-view="empty"]', root),
      confirmation: $('[data-view="confirmation"]', root),
    };
    const form = $("[data-checkout-form]");
    const summary = $(".order-summary");
    const addressSection = $("[data-address-section]");
    const pickupSection = $("[data-pickup-section]");
    const placeBtn = $("[data-place-order]");
    let confirmed = false;

    const showView = (name) => Object.entries(views).forEach(([key, el]) => (el.hidden = key !== name));

    /* --- Fulfillment toggle: hide + disable address fields for pickup --- */
    const applyFulfillment = (mode) => {
      const isPickup = mode === "pickup";
      addressSection.hidden = isPickup;
      pickupSection.hidden = !isPickup;
      $$("input, textarea", addressSection).forEach((f) => {
        f.disabled = isPickup;
        if (isPickup) HJ.forms.setFieldError(f, "");
      });
      const radio = $(`input[name="fulfillment"][value="${mode}"]`, form);
      if (radio) radio.checked = true;
    };

    form.addEventListener("change", (event) => {
      if (event.target.name === "fulfillment") cart.setFulfillment(event.target.value);
    });

    /* --- Order summary --- */
    const render = () => {
      if (confirmed) return;
      if (cart.isEmpty()) {
        showView("empty");
        return;
      }
      showView("checkout");
      const t = cart.totals();
      applyFulfillment(cart.fulfillment);
      $("[data-summary-count]").textContent = `${t.count} item${t.count === 1 ? "" : "s"} in your order`;
      $("[data-summary-items]").innerHTML = cart.items().map(summaryItemHTML).join("");
      $("[data-summary-promo]").innerHTML = HJ.renderPromo(t, "checkout");
      $("[data-summary-totals]").innerHTML = HJ.renderTotals(t);
      $("[data-place-total]").textContent = HJ.formatPrice(t.total);
      $("[data-delivery-copy]").textContent =
        t.subtotal >= HJ.config.delivery.freeThreshold || (t.promoValid && t.promo.type === "freeDelivery")
          ? "To your door · Free delivery"
          : `To your door · ${HJ.formatPrice(HJ.config.delivery.fee)}`;
    };

    HJ.bindCartControls(summary);
    cart.subscribe(render);
    render();

    /* --- Submit --- */
    HJ.forms.attach(form, {
      custom: customValidators,
      onSubmit: async (data) => {
        if (cart.isEmpty()) {
          HJ.toast("Your cart is empty.", { type: "error" });
          return;
        }
        HJ.setLoading(placeBtn, true);
        try {
          const t = cart.totals();
          const order = {
            ref: HJ.generateRef("HJ"),
            createdAt: new Date().toISOString(),
            fulfillment: cart.fulfillment,
            customer: {
              name: String(data.get("name")).trim(),
              phone: String(data.get("phone")).trim(),
              email: String(data.get("email")).trim(),
              address: String(data.get("address") || "").trim(),
              city: String(data.get("city") || "").trim(),
              zip: String(data.get("zip") || "").trim(),
            },
            notes: String(data.get("notes") || "").trim(),
            items: cart.items().map((l) => ({
              id: l.id,
              name: l.product.name,
              image: l.product.image,
              size: l.size.label,
              qty: l.qty,
              notes: l.notes,
              unitPrice: l.unitPrice,
              lineTotal: l.lineTotal,
            })),
            totals: t,
            simulated: true,
          };

          const result = await submitOrder(order);
          if (!result.ok) throw new Error("Order could not be placed");

          confirmed = true;
          cart.clear();
          views.confirmation.innerHTML = confirmationHTML(order);
          showView("confirmation");
          document.title = `Order ${order.ref} confirmed | Smash & Groove`;
          window.scrollTo({ top: 0 });
          views.confirmation.focus();
          HJ.toast("Demo order placed!", { type: "success" });
        } catch (err) {
          console.error("[HJ] Checkout failed:", err);
          HJ.toast("Something went wrong placing your order. Please try again.", { type: "error" });
        } finally {
          HJ.setLoading(placeBtn, false);
        }
      },
    });

    views.confirmation.addEventListener("click", (event) => {
      if (event.target.closest("[data-print]")) window.print();
    });
  });
})();
