/**
 * Smash & Groove — product cards, product details modal and the menu page
 * (category filter + search). Loaded on the home page (featured dishes) and
 * the menu page.
 */
(function () {
  "use strict";

  const HJ = window.HJ;
  const { $, $$, icons, escapeHTML } = HJ;

  const categoryLabel = (id) => (HJ.categories.find((c) => c.id === id) || { label: "Combo" }).label;

  /* ------------------------------------------------------------------------
   * Product card
   * ---------------------------------------------------------------------- */
  const badgesHTML = (product) =>
    product.badges
      .map((b) => HJ.badgeLabels[b])
      .filter(Boolean)
      .map((b) => `<span class="badge ${b.className}">${b.label}</span>`)
      .join("");

  HJ.productCardHTML = (product, { eager = false } = {}) => {
    const hasSizes = product.sizes.length > 1;
    return `
      <article class="product-card reveal" data-product="${product.id}">
        <div class="product-card__media">
          <img src="${HJ.imageUrl(product.image, 640)}"
               srcset="${HJ.imageSrcset(product.image, [400, 640, 900])}"
               sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
               alt="${escapeHTML(product.name)}" width="640" height="480"
               ${eager ? "" : 'loading="lazy"'} decoding="async" />
          <div class="product-card__badges">${badgesHTML(product)}</div>
        </div>
        <div class="product-card__body">
          <span class="product-card__cat">${escapeHTML(categoryLabel(product.category))}</span>
          <h3 class="product-card__title">
            <button type="button" class="product-card__open" data-open-product="${product.id}" aria-haspopup="dialog">${escapeHTML(product.name)}</button>
          </h3>
          <p class="product-card__desc">${escapeHTML(product.description)}</p>
          <div class="product-card__footer">
            <span class="price">${hasSizes ? "<small>from</small>" : ""}${HJ.formatPrice(product.price)}</span>
            <button type="button" class="btn btn--primary btn--sm add-btn" data-add-product="${product.id}" aria-label="Add ${escapeHTML(product.name)} to cart">
              ${icons.plus} Add
            </button>
          </div>
        </div>
      </article>`;
  };

  /** Brief "Added ✓" feedback on a card's add button. */
  const flashAdded = (btn) => {
    if (!btn) return;
    clearTimeout(btn._flash);
    btn.classList.add("is-added");
    btn.innerHTML = `${icons.check} Added`;
    btn._flash = setTimeout(() => {
      btn.classList.remove("is-added");
      btn.innerHTML = `${icons.plus} Add`;
    }, 1400);
  };

  const addedToast = (line) =>
    HJ.toast(
      `${line.qty > 1 ? `${line.qty} × ` : ""}${line.product.name}${line.product.sizes.length > 1 ? ` (${line.size.label})` : ""} in your cart.`,
      { type: "success", action: { label: "View cart", onClick: HJ.cartUI.open } }
    );

  /* ------------------------------------------------------------------------
   * Product details modal
   * ---------------------------------------------------------------------- */
  let modal = null;

  const ensureModal = () => {
    if (modal) return modal;
    modal = document.createElement("dialog");
    modal.className = "modal";
    modal.id = "product-modal";
    modal.setAttribute("aria-labelledby", "product-modal-title");
    document.body.appendChild(modal);
    HJ.modal.enhance(modal);
    return modal;
  };

  const modalHTML = (p) => {
    const sizes = p.sizes.length > 1
      ? `<fieldset>
           <legend class="option-title">Choose a size</legend>
           <div class="size-options">
             ${p.sizes
               .map(
                 (s, i) => `
               <label class="size-option">
                 <input type="radio" name="size" value="${s.id}" ${i === 0 ? "checked" : ""} />
                 <span>${escapeHTML(s.label)}<small>${s.delta ? `+${HJ.formatPrice(s.delta)}` : HJ.formatPrice(p.price)}</small></span>
               </label>`
               )
               .join("")}
           </div>
         </fieldset>`
      : `<input type="hidden" name="size" value="${p.sizes[0].id}" />`;

    return `
      <button type="button" class="icon-btn modal__close" data-close-modal aria-label="Close">${icons.close}</button>
      <div class="modal__scroll modal__scroll--split">
        <div class="product-modal">
          <div class="product-modal__media">
            <img src="${HJ.imageUrl(p.image, 900)}" srcset="${HJ.imageSrcset(p.image, [600, 900, 1200])}"
                 sizes="(min-width: 768px) 460px, 100vw" alt="${escapeHTML(p.name)}" width="900" height="900" />
            <div class="product-card__badges">${badgesHTML(p)}</div>
          </div>

          <form class="product-modal__content" data-product-form novalidate>
            <div class="product-modal__head">
              <span class="product-card__cat">${escapeHTML(categoryLabel(p.category))}</span>
              <h2 id="product-modal-title">${escapeHTML(p.name)}</h2>
              <p>${escapeHTML(p.details)}</p>
            </div>

            <div class="product-modal__meta">
              <span>${icons.flame} ${p.calories} kcal</span>
              <span>${icons.clock} Ready in ~${escapeHTML(p.prepTime)}</span>
              <span>${icons.leaf} Made fresh to order</span>
            </div>

            ${sizes}

            <div>
              <span class="option-title" id="qty-label">Quantity</span>
              <div class="stepper stepper--lg" role="group" aria-labelledby="qty-label">
                <button type="button" data-qty="-1" aria-label="Decrease quantity">${icons.minus}</button>
                <output name="qtyDisplay" aria-live="polite">1</output>
                <button type="button" data-qty="1" aria-label="Increase quantity">${icons.plus}</button>
              </div>
              <input type="hidden" name="qty" value="1" />
            </div>

            <div class="field">
              <label class="field__label" for="product-notes">Special instructions <span class="field__hint">(optional)</span></label>
              <textarea class="textarea" id="product-notes" name="notes" maxlength="200" rows="3"
                placeholder="e.g. no onions, extra sauce, allergy info…"></textarea>
              <p class="field__hint"><span data-notes-count>0</span>/200</p>
            </div>

            <div class="product-modal__footer">
              <button type="submit" class="btn btn--primary btn--lg">
                ${icons.bag} Add to cart · <span data-modal-price>${HJ.formatPrice(p.price)}</span>
              </button>
            </div>
          </form>
        </div>
      </div>`;
  };

  HJ.openProduct = (id) => {
    const product = HJ.getProduct(id);
    if (!product) {
      HJ.toast("Sorry, that item couldn't be found.", { type: "error" });
      return;
    }
    const dialog = ensureModal();
    dialog.innerHTML = modalHTML(product);
    const form = $("[data-product-form]", dialog);
    const qtyInput = form.elements.qty;
    const qtyOutput = form.elements.qtyDisplay;
    const priceEl = $("[data-modal-price]", dialog);
    const decBtn = $('[data-qty="-1"]', dialog);
    const incBtn = $('[data-qty="1"]', dialog);

    const update = () => {
      const sizeId = form.elements.size.value;
      const size = product.sizes.find((s) => s.id === sizeId) || product.sizes[0];
      const qty = Number(qtyInput.value);
      qtyOutput.value = qty;
      qtyOutput.textContent = qty;
      decBtn.disabled = qty <= 1;
      incBtn.disabled = qty >= HJ.cart.MAX_QTY;
      priceEl.textContent = HJ.formatPrice(HJ.roundMoney((product.price + size.delta) * qty));
    };

    form.addEventListener("click", (event) => {
      const step = event.target.closest("[data-qty]");
      if (!step) return;
      const next = Number(qtyInput.value) + Number(step.dataset.qty);
      qtyInput.value = Math.max(1, Math.min(HJ.cart.MAX_QTY, next));
      update();
    });
    form.addEventListener("change", update);
    form.elements.notes.addEventListener("input", (e) => {
      $("[data-notes-count]", dialog).textContent = e.target.value.length;
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const line = HJ.cart.add(product.id, {
        sizeId: form.elements.size.value,
        qty: Number(qtyInput.value),
        notes: form.elements.notes.value,
      });
      if (!line) return;
      HJ.modal.close(dialog);
      HJ.toast(
        `${Number(qtyInput.value)} × ${product.name}${product.sizes.length > 1 ? ` (${line.size.label})` : ""} added.`,
        { type: "success", action: { label: "View cart", onClick: HJ.cartUI.open } }
      );
    });

    update();
    HJ.modal.open(dialog);
  };

  /* Delegated card interactions — works for any rendered product grid */
  document.addEventListener("click", (event) => {
    const addBtn = event.target.closest("[data-add-product]");
    if (addBtn) {
      const line = HJ.cart.add(addBtn.dataset.addProduct);
      if (line) {
        flashAdded(addBtn);
        addedToast(line);
      }
      return;
    }
    const openBtn = event.target.closest("[data-open-product]");
    if (openBtn) HJ.openProduct(openBtn.dataset.openProduct);
  });

  /* ------------------------------------------------------------------------
   * Home: featured dishes
   * ---------------------------------------------------------------------- */
  const initFeatured = () => {
    const grid = $("[data-featured-grid]");
    if (!grid) return;
    const featured = HJ.products.filter((p) => p.popular && !p.hidden).slice(0, 6);
    grid.innerHTML = featured.map((p) => HJ.productCardHTML(p)).join("");
    HJ.observeReveals(grid);
  };

  /* ------------------------------------------------------------------------
   * Menu page: category tabs + search, synced to the URL
   * ---------------------------------------------------------------------- */
  const initMenuPage = () => {
    const grid = $("[data-menu-grid]");
    if (!grid) return;

    const tabs = $("[data-category-tabs]");
    const search = $("[data-menu-search]");
    const clearBtn = $("[data-clear-search]");
    const count = $("[data-results-count]");
    const heading = $("[data-results-heading]");
    const menuItems = HJ.products.filter((p) => !p.hidden);

    const params = new URLSearchParams(window.location.search);
    const state = {
      category: HJ.categories.some((c) => c.id === params.get("category")) ? params.get("category") : "all",
      query: (params.get("q") || "").slice(0, 60),
    };
    search.value = state.query;

    const countFor = (catId) => (catId === "all" ? menuItems.length : menuItems.filter((p) => p.category === catId).length);

    tabs.innerHTML = HJ.categories
      .map(
        (c) => `<button type="button" class="chip" data-category="${c.id}" aria-pressed="${c.id === state.category}">
                  ${escapeHTML(c.label)} <span class="chip__count">${countFor(c.id)}</span>
                </button>`
      )
      .join("");

    const normalize = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

    const filtered = () => {
      const q = normalize(state.query.trim());
      return menuItems.filter((p) => {
        if (state.category !== "all" && p.category !== state.category) return false;
        if (!q) return true;
        const haystack = normalize(`${p.name} ${p.description} ${categoryLabel(p.category)} ${p.badges.join(" ")}`);
        return q.split(/\s+/).every((term) => haystack.includes(term));
      });
    };

    const syncUrl = () => {
      const next = new URLSearchParams();
      if (state.category !== "all") next.set("category", state.category);
      if (state.query.trim()) next.set("q", state.query.trim());
      const qs = next.toString();
      history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
    };

    const render = () => {
      const results = filtered();
      $$("[data-category]", tabs).forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.category === state.category)));
      clearBtn.hidden = !state.query;
      heading.textContent = state.category === "all" ? "Full menu" : categoryLabel(state.category);
      count.textContent = `${results.length} dish${results.length === 1 ? "" : "es"}${state.query.trim() ? ` matching “${state.query.trim()}”` : ""}`;

      if (!results.length) {
        grid.innerHTML = `
          <div class="empty-state">
            <div class="empty-state__icon">${icons.search}</div>
            <h3>No dishes found</h3>
            <p>We couldn't find anything for “${escapeHTML(state.query.trim())}”${state.category !== "all" ? ` in ${escapeHTML(categoryLabel(state.category))}` : ""}. Try another search or category.</p>
            <button type="button" class="btn btn--primary" data-reset-filters>Show all dishes</button>
          </div>`;
      } else {
        grid.innerHTML = results.map((p, i) => HJ.productCardHTML(p, { eager: i < 3 })).join("");
      }
      grid.setAttribute("aria-busy", "false");
      HJ.observeReveals(grid);
      syncUrl();
    };

    tabs.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-category]");
      if (!tab || tab.dataset.category === state.category) return;
      state.category = tab.dataset.category;
      render();
      tab.scrollIntoView({ behavior: HJ.prefersReducedMotion() ? "auto" : "smooth", inline: "center", block: "nearest" });
    });

    // Arrow-key navigation between category chips
    tabs.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      const chips = $$("[data-category]", tabs);
      const index = chips.indexOf(document.activeElement);
      if (index === -1) return;
      event.preventDefault();
      const next = chips[(index + (event.key === "ArrowRight" ? 1 : -1) + chips.length) % chips.length];
      next.focus();
    });

    search.addEventListener(
      "input",
      HJ.debounce(() => {
        state.query = search.value.slice(0, 60);
        render();
      }, 180)
    );
    search.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && search.value) {
        search.value = "";
        state.query = "";
        render();
      }
    });
    $("[data-menu-search-form]")?.addEventListener("submit", (event) => event.preventDefault());

    clearBtn.addEventListener("click", () => {
      search.value = "";
      state.query = "";
      render();
      search.focus();
    });

    grid.addEventListener("click", (event) => {
      if (!event.target.closest("[data-reset-filters]")) return;
      search.value = "";
      state.query = "";
      state.category = "all";
      render();
    });

    render();

    // Deep link: menu.html?item=classic-jam-burger opens that dish
    const itemParam = params.get("item");
    if (itemParam && HJ.getProduct(itemParam)) HJ.openProduct(itemParam);
  };

  document.addEventListener("DOMContentLoaded", () => {
    try {
      initFeatured();
      initMenuPage();
    } catch (err) {
      console.error("[HJ] Menu failed to initialize:", err);
      const grid = $("[data-menu-grid]") || $("[data-featured-grid]");
      if (grid) grid.innerHTML = `<p class="form-alert form-alert--error">Sorry — the menu couldn't load. Please refresh the page.</p>`;
    }
  });
})();
