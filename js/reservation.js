/**
 * Smash & Groove — table reservation page.
 *
 * Frontend demonstration only: bookings are validated and stored in this
 * browser, but NOT sent to a reservation system, so no table is held.
 * Replace `submitReservation()` with a real API call to go live.
 */
(function () {
  "use strict";

  const HJ = window.HJ;
  const { $, $$, icons, escapeHTML } = HJ;

  const MIN_GUESTS = 1;
  const MAX_GUESTS = 12;
  const MAX_DAYS_AHEAD = 60;
  const SLOT_MINUTES = 30;
  const LAST_SEATING_BEFORE_CLOSE = 60; // minutes
  const LEAD_TIME = 30; // minutes notice required for same-day bookings
  const STORAGE_KEY = "hj-reservations";

  const submitReservation = async (booking) => {
    await HJ.wait(1100);
    const all = HJ.storage.get(STORAGE_KEY, []);
    HJ.storage.set(STORAGE_KEY, all.concat(booking).slice(-20));
    return { ok: true };
  };

  const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };

  const maxDate = () => {
    const d = startOfToday();
    d.setDate(d.getDate() + MAX_DAYS_AHEAD);
    return d;
  };

  const minutesToHHMM = (mins) => `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;

  /** Bookable slots for a date, honouring opening hours and same-day lead time. */
  const slotsFor = (date) => {
    const hours = HJ.hours.forDay(date.getDay());
    const open = HJ.hours.toMinutes(hours.open);
    const lastSeating = HJ.hours.toMinutes(hours.close) - LAST_SEATING_BEFORE_CLOSE;
    const isToday = date.getTime() === startOfToday().getTime();
    const now = new Date();
    const earliest = isToday ? now.getHours() * 60 + now.getMinutes() + LEAD_TIME : 0;

    const slots = [];
    for (let m = open; m <= lastSeating; m += SLOT_MINUTES) {
      if (m >= earliest) slots.push(minutesToHHMM(m));
    }
    return slots;
  };

  const validators = {
    date: (field) => {
      const date = HJ.parseDateInput(field.value);
      if (!date || Number.isNaN(date.getTime())) return "Please choose a valid date.";
      if (date < startOfToday()) return "That date has passed — please pick today or a future date.";
      if (date > maxDate()) return `We take bookings up to ${MAX_DAYS_AHEAD} days ahead.`;
      if (!slotsFor(date).length) return "No tables left for today — please choose another date.";
      return "";
    },
    name: (f) => (f.value.trim().length < 2 ? "Please enter the name for the booking." : ""),
    phone: (f) => {
      const n = f.value.replace(/\D/g, "").length;
      return n < 7 || n > 15 ? "Please enter a valid phone number (7–15 digits)." : "";
    },
    guests: (f) => {
      const n = Number(f.value);
      return n < MIN_GUESTS || n > MAX_GUESTS ? `Online bookings are for ${MIN_GUESTS}–${MAX_GUESTS} guests.` : "";
    },
  };

  const confirmationHTML = (b) => {
    const dateText = HJ.parseDateInput(b.date).toLocaleDateString(HJ.config.locale, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    return `
      <div class="confirmation__icon">${icons.calendar}</div>
      <h2 id="res-modal-title">You're on the list, ${escapeHTML(b.name.split(" ")[0])}!</h2>
      <p>Here's a summary of your reservation request.</p>
      <div class="ref-badge"><span>Reservation reference</span><strong>${b.ref}</strong></div>
      <div class="panel confirmation__details">
        <ul class="check-list" role="list">
          <li><span>${icons.calendar}</span><div><strong>${dateText}</strong><p>at ${HJ.formatTime(b.time)}</p></div></li>
          <li><span>${icons.users}</span><div><strong>${b.guests} guest${b.guests > 1 ? "s" : ""}</strong><p>${escapeHTML(b.seating)} seating${b.occasion ? ` · ${escapeHTML(b.occasion)}` : ""}</p></div></li>
          <li><span>${icons.mail}</span><div><strong>${escapeHTML(b.email)}</strong><p>${escapeHTML(b.phone)}</p></div></li>
          ${b.requests ? `<li><span>${icons.info}</span><div><strong>Special requests</strong><p>${escapeHTML(b.requests)}</p></div></li>` : ""}
        </ul>
      </div>
      <p class="demo-note">${icons.info}
        <span><strong>Demo only — no table has been booked.</strong> This site isn't connected to a reservation system yet.
        Please call <a class="link-btn" href="tel:${HJ.config.phoneHref}">${HJ.config.phone}</a> to confirm a real booking.</span>
      </p>
      <div class="confirmation__actions">
        <button type="button" class="btn btn--primary" data-close-modal>Done</button>
        <a class="btn btn--ghost" href="menu.html">Preview the menu</a>
      </div>`;
  };

  document.addEventListener("DOMContentLoaded", () => {
    const form = $("[data-reservation-form]");
    if (!form) return;

    const dateInput = form.elements.date;
    const timeSelect = form.elements.time;
    const guestsInput = form.elements.guests;
    const guestsOutput = $("[data-guests-output]", form);
    const guestsHint = $("[data-guests-hint]", form);
    const errorBox = $("[data-res-error]", form);
    const modal = $("#reservation-modal");
    HJ.modal.enhance(modal);

    // Date limits: today → +60 days (prevents selecting past dates in the picker)
    dateInput.min = HJ.toDateInputValue(startOfToday());
    dateInput.max = HJ.toDateInputValue(maxDate());

    /* --- Time slots depend on the chosen date --- */
    const populateTimes = () => {
      const date = HJ.parseDateInput(dateInput.value);
      const previous = timeSelect.value;
      if (!date || validators.date(dateInput)) {
        timeSelect.innerHTML = `<option value="">Choose a valid date first</option>`;
        timeSelect.disabled = true;
        return;
      }
      const slots = slotsFor(date);
      timeSelect.disabled = false;
      timeSelect.innerHTML =
        `<option value="">Select a time</option>` +
        slots.map((s) => `<option value="${s}" ${s === previous ? "selected" : ""}>${HJ.formatTime(s)}</option>`).join("");
      const hours = HJ.hours.forDay(date.getDay());
      $("[data-date-hint]", form).textContent = `${hours.day}: open ${HJ.formatTime(hours.open)} – ${HJ.formatTime(hours.close)}`;
    };

    dateInput.addEventListener("change", populateTimes);
    dateInput.addEventListener("input", populateTimes);

    /* --- Guest stepper --- */
    const setGuests = (n) => {
      const value = Math.max(MIN_GUESTS, Math.min(MAX_GUESTS, n));
      guestsInput.value = value;
      guestsOutput.textContent = value;
      $('[data-guests="-1"]', form).disabled = value <= MIN_GUESTS;
      $('[data-guests="1"]', form).disabled = value >= MAX_GUESTS;
      guestsHint.textContent =
        value >= MAX_GUESTS
          ? `Booking for more than ${MAX_GUESTS}? Call us on ${HJ.config.phone} for group dining.`
          : "Up to 12 guests online. Larger groups — please call us.";
    };
    form.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-guests]");
      if (btn) setGuests(Number(guestsInput.value) + Number(btn.dataset.guests));
    });
    setGuests(Number(guestsInput.value));

    /* --- Submit --- */
    HJ.forms.attach(form, {
      custom: validators,
      onSubmit: async (data) => {
        const submitBtn = $("button[type=submit]", form);
        errorBox.hidden = true;

        // Re-check the slot: time may have passed while the form was open.
        const date = HJ.parseDateInput(data.get("date"));
        if (!slotsFor(date).includes(data.get("time"))) {
          populateTimes();
          errorBox.hidden = false;
          errorBox.textContent = "Sorry, that time is no longer available. Please pick another slot.";
          timeSelect.focus();
          return;
        }

        HJ.setLoading(submitBtn, true);
        try {
          const booking = {
            ref: HJ.generateRef("HJR"),
            createdAt: new Date().toISOString(),
            date: data.get("date"),
            time: data.get("time"),
            guests: Number(data.get("guests")),
            seating: data.get("seating"),
            name: String(data.get("name")).trim(),
            phone: String(data.get("phone")).trim(),
            email: String(data.get("email")).trim(),
            occasion: data.get("occasion"),
            requests: String(data.get("requests") || "").trim(),
            simulated: true,
          };
          const result = await submitReservation(booking);
          if (!result.ok) throw new Error("Reservation failed");

          $("[data-res-modal-body]", modal).innerHTML = confirmationHTML(booking);
          HJ.modal.open(modal);
          HJ.toast(`Reservation request ${booking.ref} saved (demo).`, { type: "success" });
          form.reset();
          HJ.forms.clear(form);
          HJ.$$("[data-touched]", form).forEach((f) => delete f.dataset.touched);
          setGuests(2);
          populateTimes();
        } catch (err) {
          console.error("[HJ] Reservation failed:", err);
          errorBox.hidden = false;
          errorBox.textContent = "We couldn't save your reservation. Please try again or call us.";
        } finally {
          HJ.setLoading(submitBtn, false);
        }
      },
    });
  });
})();
