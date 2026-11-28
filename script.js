const CONFIG = {
  STORAGE_KEY: "paradise_bookings_v2",
  CUSTOMER_KEY: "paradise_customer",
  ADMIN_KEY: "paradise_admin",

  ADMIN_PASSWORD: "admin123",

  OPEN_HOUR: 8,
  CLOSE_HOUR: 22,
  MAX_DURATION: 4,
  CURRENCY: "\u20B1"
};

const SPORTS = {
  Basketball: {
    photo: "assets/images/basketball-indoor.jpg",
    rate: 450,
    courts: ["Indoor Court", "Outdoor Court"],
    courtPhotos: {
      "Indoor Court": "assets/images/basketball-indoor.jpg",
      "Outdoor Court": "assets/images/basketball-outdoor.jpg"
    },
    description: "Indoor Full-size hardwood courts with pro hoops and scoreboard. Outdoor courts with adjustable hoops and night lighting."
  },
  Volleyball: {
    photo: "assets/images/volleyball-outdoor.jpg",
    rate: 350,
    courts: ["Indoor Court", "Outdoor Court"],
    courtPhotos: {
      "Indoor Court": "assets/images/volleyball-outdoor.jpg",
      "Outdoor Court": "assets/images/volleyball-outdoor.jpg"
    },
    description: "Indoor and outdoor courts with adjustable nets for different styles of play. Outdoor beach volleyball with sand courts."
  },
  Pickleball: {
    photo: "assets/images/pickleball-indoor.jpg",
    rate: 300,
    courts: ["Indoor Court", "Outdoor Court"],
    courtPhotos: {
      "Indoor Court": "assets/images/pickleball-indoor.jpg",
      "Outdoor Court": "assets/images/pickleball-outdoor.jpg"
    },
    description: "luxury indoor and outdoor courts with rental paddles. Outdoor courts 2 courts with night lighting for evening play."
  },
  Badminton: {
    photo: "assets/images/badminton-indoor.jpg",
    rate: 250,
    courts: ["Indoor Court", "Outdoor Court"],
    courtPhotos: {
      "Indoor Court": "assets/images/badminton-indoor.jpg",
      "Outdoor Court": "assets/images/badminton-outdoor.jpg"
    },
    description: "Outer space like design with high ceilings and proper lighting. Outdoor garden courts with adjustable nets and night lighting for evening play."
  }
};

const LEGACY_COURT_ALIASES = {
  Basketball: {
    "Court A (Indoor)": "Indoor Court",
    "Court B (Indoor)": "Indoor Court",
    "Court C (Outdoor)": "Outdoor Court"
  },
  Volleyball: { "Hall 1": "Indoor Court", "Hall 2": "Indoor Court" },
  Pickleball: {
    "Pickle 1": "Indoor Court",
    "Pickle 2": "Indoor Court",
    "Pickle 3": "Indoor Court",
    "Pickle 4": "Indoor Court"
  },
  Badminton: {
    "Badminton 1": "Indoor Court",
    "Badminton 2": "Indoor Court",
    "Badminton 3": "Indoor Court"
  }
};

function canonicalCourtName(sport, court) {
  if (!SPORTS[sport]) return "";
  if (SPORTS[sport].courts.includes(court)) return court;
  return LEGACY_COURT_ALIASES[sport][court] || "";
}

const PAYMENT_METHODS = ["Cash", "GCash", "Pay at the venue"];

function drawCourt(surround, floor, lines, label) {
  return '<svg viewBox="0 0 200 120" role="img" aria-label="' + label + '">' +
    '<rect width="200" height="120" fill="' + surround + '"/>' +
    '<rect x="6" y="6" width="188" height="108" fill="' + floor + '"/>' +
    '<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round">' + lines +
    '<rect x="6" y="6" width="188" height="108"/></g></svg>';
}

const COURT_DIAGRAMS = {
  Basketball: drawCourt("#1a2f4d", "#c98a4b",
    '<path d="M100 6v108"/><circle cx="100" cy="60" r="16"/>' +
    '<rect x="6" y="38" width="36" height="44"/><rect x="158" y="38" width="36" height="44"/>' +
    '<path d="M6 18h20a46 42 0 0 1 0 84H6M194 18h-20a46 42 0 0 0 0 84h20"/>',
    "Basketball court diagram"),
  Volleyball: drawCourt("#1a2f4d", "#2f7fbf",
    '<path d="M100 2v116" stroke-width="4" stroke-dasharray="4 3"/><path d="M67 6v108M133 6v108"/>',
    "Volleyball court diagram"),
  Pickleball: drawCourt("#1a2f4d", "#2e8b57",
    '<path d="M100 2v116" stroke-width="4" stroke-dasharray="4 3"/><path d="M72 6v108M128 6v108M6 60h66M128 60h66"/>',
    "Pickleball court diagram"),
  Badminton: drawCourt("#1a2f4d", "#1f8a70",
    '<path d="M100 2v116" stroke-width="4" stroke-dasharray="4 3"/><path d="M6 15h188M6 105h188M80 15v90M120 15v90M6 60h74M120 60h74"/>',
    "Badminton court diagram")
};

function courtPicture(sport) {
  return '<img class="court-img" src="' + SPORTS[sport].photo + '" alt="' + sport + ' court" loading="lazy" ' +
         'onerror="this.outerHTML = COURT_DIAGRAMS[\'' + sport + '\']">';
}

function courtOptionPhoto(sport, type) {
  const photo = SPORTS[sport].courtPhotos[type];
  if (!photo) return '<span class="court-option-photo court-option-placeholder">Court photo coming soon</span>';
  return '<img class="court-option-photo" src="' + photo + '" alt="' + sport + ' ' + type.toLowerCase() + '" loading="lazy" onerror="courtPhotoFallback(this)">';
}

function courtPhotoFallback(img) {
  const placeholder = document.createElement("span");
  placeholder.className = "court-option-photo court-option-placeholder";
  placeholder.textContent = "Court photo coming soon";
  img.replaceWith(placeholder);
}

function openCourtPhoto(img) {
  const src = img.currentSrc || img.src;
  modal(
    '<div class="photo-viewer"><img src="' + esc(src) + '" alt="' + esc(img.alt || "Court photo") + '">' +
    '<button class="btn g" onclick="closeModal()">Close</button></div>',
    "wide"
  );
}

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const pad = (n) => String(n).padStart(2, "0");
const peso = (n) => CONFIG.CURRENCY + n.toLocaleString("en-PH");

const formatHour = (h) => (h % 12 || 12) + ":00 " + (h < 12 ? "AM" : "PM");

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function dateString(d) {
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}
const todayStr = () => dateString(new Date());
function addDays(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return dateString(d);
}

function scrollToTop() {
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  window.scrollTo({ top: 0, behavior });
}

function toast(message) {
  const t = $("#toast");
  t.textContent = message;
  t.classList.add("on");
  setTimeout(() => t.classList.remove("on"), 2800);
}

function modal(html, size) {
  $("#mbox").classList.toggle("wide", size === "wide");
  $("#mbox").innerHTML = html;
  $("#modal").classList.add("on");
  const first = $("#mbox input, #mbox button");
  if (first) first.focus();
}
function closeModal() {
  $("#modal").classList.remove("on");
  $("#mbox").classList.remove("wide");
}

function askConfirm(message, onYes, yesLabel) {
  modal(
    "<h3>Please confirm</h3><p>" + message + "</p>" +
    '<div class="nav2">' +
    '<button class="btn g" onclick="closeModal()">Go back</button>' +
    '<button class="btn d" id="yes">' + (yesLabel || "Yes, continue") + "</button></div>"
  );
  $("#yes").onclick = () => { closeModal(); onYes(); };
}

function isValidBooking(o) {
  return !!o &&
    typeof o.ref === "string" &&
    typeof o.name === "string" &&
    typeof o.email === "string" &&
    !!SPORTS[o.sport] &&
    canonicalCourtName(o.sport, o.court) &&
    /^\d{4}-\d{2}-\d{2}$/.test(o.date) &&
    Number.isInteger(o.start) && o.start >= CONFIG.OPEN_HOUR &&
    Number.isInteger(o.dur) && o.dur >= 1 && o.dur <= CONFIG.MAX_DURATION &&
    o.start + o.dur <= CONFIG.CLOSE_HOUR &&
    ["Confirmed", "Cancelled", "Completed"].includes(o.status);
}

function loadBookings() {
  try {
    const raw = localStorage.getItem(CONFIG.STORAGE_KEY);
    if (raw === null) return null;
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isValidBooking) : [];
  } catch (e) {
    return [];
  }
}

function saveBookings() {
  try {
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(BOOKINGS));
  } catch (e) {
    toast("Could not save to this browser.");
  }
}

function getCustomer() {
  try { return localStorage.getItem(CONFIG.CUSTOMER_KEY) || ""; } catch (e) { return ""; }
}
function setCustomer(email) {
  try { localStorage.setItem(CONFIG.CUSTOMER_KEY, email.trim().toLowerCase()); } catch (e) {}
}
function clearCustomer() {
  try { localStorage.removeItem(CONFIG.CUSTOMER_KEY); } catch (e) {}
}

function isAdmin() {
  try { return sessionStorage.getItem(CONFIG.ADMIN_KEY) === "1"; } catch (e) { return false; }
}
function setAdmin(on) {
  try {
    if (on) sessionStorage.setItem(CONFIG.ADMIN_KEY, "1");
    else sessionStorage.removeItem(CONFIG.ADMIN_KEY);
  } catch (e) {}
}

function sampleBooking(ref, name, email, sport, courtIndex, date, start, dur, status, pay) {
  return {
    ref: ref, name: name, email: email, phone: "09171234567", notes: "",
    sport: sport, court: SPORTS[sport].courts[courtIndex],
    date: date, start: start, dur: dur,
    total: SPORTS[sport].rate * dur, pay: pay, status: status,
    created: new Date().toISOString()
  };
}

let BOOKINGS = loadBookings();
if (BOOKINGS === null) {
  BOOKINGS = [
    sampleBooking("SCB-DEMO01", "Maria Santos", "maria@example.com", "Basketball", 0, addDays(1), 18, 2, "Confirmed", "GCash"),
    sampleBooking("SCB-DEMO02", "Jon Reyes", "jon@example.com", "Pickleball", 0, addDays(2), 9, 1, "Confirmed", "Pay at the venue"),
    sampleBooking("SCB-DEMO03", "Ana Cruz", "ana@example.com", "Badminton", 0, addDays(-3), 16, 2, "Completed", "Cash")
  ];
  saveBookings();
}

(function autoComplete() {
  const now = new Date();
  const today = todayStr();
  let changed = false;
  BOOKINGS.forEach((b) => {
    const over = b.date < today || (b.date === today && b.start + b.dur <= now.getHours());
    if (b.status === "Confirmed" && over) { b.status = "Completed"; changed = true; }
  });
  if (changed) saveBookings();
})();

const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

const isValidPhone = (v) => /^(\+?63|0)9\d{9}$/.test(v.replace(/[\s-]/g, ""));

function isPastSlot(date, hour) {
  const today = todayStr();
  return date < today || (date === today && hour <= new Date().getHours());
}

function hasConflict(sport, court, date, start, dur, ignoreRef) {
  const courtName = canonicalCourtName(sport, court);
  return BOOKINGS.some((b) =>
    b.ref !== ignoreRef &&
    b.status === "Confirmed" &&
    b.sport === sport &&
    canonicalCourtName(b.sport, b.court) === courtName &&
    b.date === date &&
    start < b.start + b.dur &&
    b.start < start + dur
  );
}

function makeReference() {
  let ref;
  do {
    ref = "SCB-" +
      Date.now().toString(36).toUpperCase().slice(-4) +
      Math.random().toString(36).toUpperCase().slice(2, 4);
  } while (BOOKINGS.some((b) => b.ref === ref));
  return ref;
}

function findBooking(ref) {
  return BOOKINGS.find((b) => b.ref === ref);
}

function showReceipt(b, isNew) {
  modal(
    (isNew ? '<div class="ok">&#10003;</div>' : "") +
    "<h3>" + (isNew ? "Booking confirmed" : "Booking details") + "</h3>" +
    '<div class="ref">' + b.ref + "</div>" +
    "<dl>" +
    "<dt>Customer</dt><dd>" + esc(b.name) + "</dd>" +
    "<dt>Sport</dt><dd>" + b.sport + "</dd>" +
    "<dt>Court</dt><dd>" + b.court + "</dd>" +
    "<dt>Date</dt><dd>" + b.date + "</dd>" +
    "<dt>Time</dt><dd>" + formatHour(b.start) + " to " + formatHour(b.start + b.dur) + " (" + b.dur + "h)</dd>" +
    "<dt>Total</dt><dd>" + peso(b.total) + "</dd>" +
    "<dt>Payment</dt><dd>" + b.pay + "</dd>" +
    "<dt>Status</dt><dd>" + b.status + "</dd>" +
    "<dt>Contact</dt><dd>" + esc(b.email) + ", " + esc(b.phone) + "</dd>" +
    "<dt>Notes</dt><dd>" + (esc(b.notes) || "None") + "</dd>" +
    "<dt>Created</dt><dd>" + new Date(b.created).toLocaleString() + "</dd>" +
    "</dl>" +
    '<div class="nav2">' +
    '<button class="btn g" onclick="window.print()">Print</button>' +
    '<button class="btn o" onclick="downloadReceiptPDF(findBooking(\'' + b.ref + '\'))">Download PDF</button>' +
    '<button class="btn" onclick="closeModal()">Close</button></div>'
  );
}

function downloadReceiptPDF(b) {
  if (!b) return;
  if (!window.jspdf || !window.qrcode) {
    toast("PDF tools did not load. Check your internet connection and refresh.");
    return;
  }

  const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a5" });
  const money = "PHP " + b.total.toLocaleString("en-PH");

  doc.setFillColor(11, 31, 58);
  doc.rect(0, 0, 148, 30, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Paradise Islands Courts", 12, 14);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Booking receipt)", 12, 22);

  doc.setTextColor(31, 157, 91);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text(b.ref, 12, 44);

  const rows = [
    ["Customer", b.name],
    ["Sport", b.sport],
    ["Court", b.court],
    ["Date", b.date],
    ["Time", formatHour(b.start) + " to " + formatHour(b.start + b.dur) + " (" + b.dur + "h)"],
    ["Payment", b.pay],
    ["Status", b.status],
    ["Contact", b.email + " / " + b.phone],
    ["Total", money]
  ];
  doc.setFontSize(11);
  let y = 58;
  rows.forEach((r) => {
    doc.setTextColor(90, 107, 130);
    doc.setFont("helvetica", "normal");
    doc.text(r[0], 12, y);
    doc.setTextColor(11, 31, 58);
    doc.setFont("helvetica", "bold");
    doc.text(String(r[1]), 45, y, { maxWidth: 90 });
    y += 9;
  });

  const qr = window.qrcode(0, "M");
  qr.addData(b.ref);
  qr.make();
  const count = qr.getModuleCount();
  const size = 36;
  const cell = size / count;
  const x0 = 12, y0 = y + 6;
  doc.setFillColor(11, 31, 58);
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (qr.isDark(r, c)) doc.rect(x0 + c * cell, y0 + r * cell, cell, cell, "F");
    }
  }
  doc.setTextColor(90, 107, 130);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Scan to read your booking reference.", x0 + size + 6, y0 + 8);
  doc.text("Please arrive 10 minutes early.", x0 + size + 6, y0 + 14);
  doc.text("12 Riverside Ave., Sample City", x0 + size + 6, y0 + 20);

  doc.save("Receipt-" + b.ref + ".pdf");
  toast("Receipt downloaded");
}

let W;
let step;

const STEP_TITLES = ["Select sport", "Select court", "Choose schedule", "Your details", "Payment method", "Review and confirm"];

function resetWizard() {
  W = { sport: "", court: "", date: "", start: null, dur: 1, name: "", email: "", phone: "", notes: "", pay: "" };
  step = 1;
  renderWizard();
}

const wizardTotal = () => (W.sport ? SPORTS[W.sport].rate * W.dur : 0);

function slotsHTML() {
  if (!W.date) return '<p class="muted">Pick a date to see open slots.</p>';
  let html = "";
  for (let s = CONFIG.OPEN_HOUR; s + W.dur <= CONFIG.CLOSE_HOUR; s++) {
    const unavailable = isPastSlot(W.date, s) || hasConflict(W.sport, W.court, W.date, s, W.dur);
    html += '<button class="opt ' + (W.start === s ? "sel" : "") + '" data-slot="' + s + '"' + (unavailable ? " disabled" : "") + ">" +
      formatHour(s) + "<small>" + (unavailable ? "Unavailable" : "to " + formatHour(s + W.dur)) + "</small></button>";
  }
  return html;
}

function renderWizard() {
  $("#steps").innerHTML = [1, 2, 3, 4, 5, 6].map((i) => '<span class="' + (i <= step ? "on" : "") + '"></span>').join("");
  $("#bBack").style.visibility = step > 1 ? "visible" : "hidden";
  $("#bNext").textContent = step === 6 ? "Confirm booking" : "Next";

  let h = "<h3>Step " + step + " of 6: " + STEP_TITLES[step - 1] + "</h3>";

  if (step === 1) {
    h += '<div class="opts">' + Object.keys(SPORTS).map((n) =>
      '<button class="opt ' + (W.sport === n ? "sel" : "") + '" data-sport="' + n + '"><b>' + n + "</b><small>" + peso(SPORTS[n].rate) + " / hour</small></button>"
    ).join("") + "</div>";
  }

  if (step === 2) {
    h += '<div class="opts court-options">' + SPORTS[W.sport].courts.map((c) =>
        '<button class="opt court-option ' + (W.court === c ? "sel" : "") + '" data-court="' + c + '">' +
        courtOptionPhoto(W.sport, c) + "<b>" + esc(c) + "</b></button>"
      ).join("") + "</div>";
  }

  if (step === 3) {
    h += '<div class="row"><div><label for="wd">Date</label><input type="date" id="wd" min="' + todayStr() + '" value="' + W.date + '"></div>' +
      '<div><label for="wu">Duration</label><select id="wu">' +
      [1, 2, 3, 4].filter((d) => d <= CONFIG.MAX_DURATION).map((d) => '<option value="' + d + '"' + (W.dur === d ? " selected" : "") + ">" + d + " hour" + (d > 1 ? "s" : "") + "</option>").join("") +
      "</select></div></div>" +
      "<label>Available time slots</label><div class=\"opts\">" + slotsHTML() + "</div>" +
      '<p class="rate">Total: ' + peso(wizardTotal()) + "</p>";
  }

  if (step === 4) {
    h += '<label for="wn">Full name</label><input id="wn" value="' + esc(W.name) + '" autocomplete="name"><span class="err" id="en"></span>' +
      '<div class="row"><div><label for="we">Email</label><input id="we" type="email" value="' + esc(W.email) + '" autocomplete="email"><span class="err" id="ee"></span></div>' +
      '<div><label for="wp">Contact number</label><input id="wp" value="' + esc(W.phone) + '" placeholder="09171234567" autocomplete="tel"><span class="err" id="ep"></span></div></div>' +
      '<label for="wt">Notes (optional)</label><textarea id="wt" rows="2">' + esc(W.notes) + "</textarea>";
  }

  if (step === 5) {
    h += '<div class="opts">' + PAYMENT_METHODS.map((p) =>
      '<button class="opt ' + (W.pay === p ? "sel" : "") + '" data-pay="' + p + '"><b>' + p + "</b></button>"
    ).join("") + '</div><p class="note">Thank you for your booking!</p>';
  }

  if (step === 6) {
    h += "<dl><dt>Sport</dt><dd>" + W.sport + "</dd><dt>Court</dt><dd>" + W.court + "</dd><dt>Date</dt><dd>" + W.date + "</dd>" +
      "<dt>Time</dt><dd>" + formatHour(W.start) + " to " + formatHour(W.start + W.dur) + " (" + W.dur + "h)</dd>" +
      "<dt>Name</dt><dd>" + esc(W.name) + "</dd><dt>Email</dt><dd>" + esc(W.email) + "</dd><dt>Contact</dt><dd>" + esc(W.phone) + "</dd>" +
      "<dt>Payment</dt><dd>" + W.pay + "</dd><dt>Total</dt><dd>" + peso(wizardTotal()) + "</dd></dl>";
  }

  h += '<span class="err" id="eg"></span>';
  $("#wiz").innerHTML = h;
}

function validateStep() {
  const fail = (msg) => { $("#eg").textContent = msg; return false; };

  if (step === 1 && !W.sport) return fail("Choose a sport to continue.");
  if (step === 2 && !W.court) return fail("Choose a court to continue.");

  if (step === 3) {
    if (!W.date) return fail("Choose a reservation date.");
    if (W.date < todayStr()) return fail("Dates in the past are not allowed.");
    if (W.dur < 1 || W.dur > CONFIG.MAX_DURATION) return fail("Duration must be 1 to " + CONFIG.MAX_DURATION + " hours.");
    if (W.start === null) return fail("Choose an available time slot.");
  }

  if (step === 4) {
    W.name = $("#wn").value.trim();
    W.email = $("#we").value.trim();
    W.phone = $("#wp").value.trim();
    W.notes = $("#wt").value.trim();
    let ok = true;
    $("#en").textContent = W.name.length < 2 ? (ok = false, "Enter your full name.") : "";
    $("#ee").textContent = !isValidEmail(W.email) ? (ok = false, "Enter a valid email, like name@example.com.") : "";
    $("#ep").textContent = !isValidPhone(W.phone) ? (ok = false, "Enter a PH mobile number, like 09171234567.") : "";
    return ok;
  }

  if (step === 5 && !W.pay) return fail("Choose a payment method.");
  return true;
}

function confirmBooking() {
  if (hasConflict(W.sport, W.court, W.date, W.start, W.dur) || isPastSlot(W.date, W.start)) {
    $("#eg").textContent = "That slot was just taken. Go back and pick another.";
    return;
  }
  const booking = {
    ref: makeReference(), name: W.name, email: W.email, phone: W.phone, notes: W.notes,
    sport: W.sport, court: W.court, date: W.date, start: W.start, dur: W.dur,
    total: wizardTotal(), pay: W.pay, status: "Confirmed", created: new Date().toISOString()
  };
  BOOKINGS.push(booking);
  saveBookings();
  setCustomer(booking.email);
  showReceipt(booking, true);
  resetWizard();
  toast("Booking confirmed!");
}

function initWizard() {
   
  $("#wiz").addEventListener("click", (e) => {
    const photo = e.target.closest("img.court-option-photo");
    if (photo) {
      e.preventDefault();
      e.stopPropagation();
      openCourtPhoto(photo);
      return;
    }
    const b = e.target.closest("button");
    if (!b) return;
    const d = b.dataset;
    if (d.sport) { if (W.sport !== d.sport) { W.sport = d.sport; W.court = ""; W.start = null; } renderWizard(); }
    if (d.court) { W.court = d.court; W.start = null; renderWizard(); }
    if (d.slot) { W.start = +d.slot; renderWizard(); }
    if (d.pay) { W.pay = d.pay; renderWizard(); }
  });

  $("#wiz").addEventListener("change", (e) => {
    if (e.target.id === "wd") { W.date = e.target.value; W.start = null; renderWizard(); }
    if (e.target.id === "wu") { W.dur = +e.target.value; W.start = null; renderWizard(); }
  });

  $("#bNext").onclick = () => {
    if (!validateStep()) return;
    if (step < 6) { step++; renderWizard(); scrollToTop(); }
    else confirmBooking();
  };
  $("#bBack").onclick = () => { if (step > 1) { step--; renderWizard(); } };
  $("#bCancel").onclick = () => askConfirm("Discard this booking and start over?", resetWizard, "Discard");

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-book]");
    if (!b) return;
    resetWizard();
    W.sport = b.dataset.book;
    step = 2;
    renderWizard();
    location.hash = "#book";
  });
}

function visibleBookings() {
  if (isAdmin()) return BOOKINGS;
  const email = getCustomer();
  return email ? BOOKINGS.filter((b) => b.email.toLowerCase() === email) : [];
}

function renderStats() {
  const today = todayStr();
  const earning = BOOKINGS.filter((b) => b.status !== "Cancelled");
  const cards = [
    [BOOKINGS.length, "Total bookings"],
    [BOOKINGS.filter((b) => b.date === today && b.status === "Confirmed").length, "Playing today"],
    [BOOKINGS.filter((b) => b.status === "Cancelled").length, "Cancelled"],
    [peso(earning.reduce((sum, b) => sum + b.total, 0)), "Estimated revenue"]
  ];
  $("#stats").innerHTML = cards.map((c) => '<div class="stat"><b>' + c[0] + "</b><span>" + c[1] + "</span></div>").join("");
}

function renderRecords() {
  const admin = isAdmin();
  const email = getCustomer();
  const showTable = admin || !!email;

  $("#gate").hidden = showTable;
  $("#recordsPanel").hidden = !showTable;
  if (!showTable) return;

  $("#who").innerHTML = admin
    ? "Admin view: all bookings."
    : "Showing bookings for <b>" + esc(email) + '</b>. <a href="#bookings" id="switchUser">Not you? Switch email</a>';
  if (admin) renderStats();

  const q = $("#q").value.trim().toLowerCase();
  const sport = $("#fs").value;
  const status = $("#fst").value;

  const list = visibleBookings()
    .filter((b) =>
      (!q || b.ref.toLowerCase().includes(q) || b.name.toLowerCase().includes(q)) &&
      (!sport || b.sport === sport) &&
      (!status || b.status === status))
    .sort((a, b) => (b.date + pad(b.start)).localeCompare(a.date + pad(a.start)));

  $("#empty").hidden = list.length > 0;
  $("#tb").innerHTML = list.map((b) => {
    const canEdit = admin || b.status === "Confirmed";
    return "<tr>" +
      '<td data-label="Reference">' + b.ref + "</td>" +
      '<td data-label="Customer">' + esc(b.name) + "</td>" +
      '<td data-label="Sport">' + b.sport + "</td>" +
      '<td data-label="Court">' + b.court + "</td>" +
      '<td data-label="Date">' + b.date + "</td>" +
      '<td data-label="Time">' + formatHour(b.start) + " - " + formatHour(b.start + b.dur) + "</td>" +
      '<td data-label="Total">' + peso(b.total) + "</td>" +
      '<td data-label="Status"><span class="tag ' + b.status + '">' + b.status + "</span></td>" +
      '<td class="acts">' +
      '<button class="btn g s" data-a="view" data-r="' + b.ref + '">View</button>' +
      '<button class="btn g s" data-a="pdf" data-r="' + b.ref + '">PDF</button>' +
      (canEdit ? '<button class="btn g s" data-a="edit" data-r="' + b.ref + '">Edit</button>' : "") +
      (b.status === "Confirmed" ? '<button class="btn g s" data-a="cancel" data-r="' + b.ref + '">Cancel</button>' : "") +
      (admin ? '<button class="btn d s" data-a="del" data-r="' + b.ref + '">Delete</button>' : "") +
      "</td></tr>";
  }).join("");
}

function openEdit(r) {
  const admin = isAdmin();
  let hours = "";
  for (let h = CONFIG.OPEN_HOUR; h < CONFIG.CLOSE_HOUR; h++) {
    hours += '<option value="' + h + '"' + (h === r.start ? " selected" : "") + ">" + formatHour(h) + "</option>";
  }
  const statusField = admin
    ? '<div><label for="et">Status</label><select id="et">' +
      ["Confirmed", "Cancelled", "Completed"].map((s) => "<option" + (s === r.status ? " selected" : "") + ">" + s + "</option>").join("") +
      "</select></div>"
    : "";

  modal(
    "<h3>Edit " + r.ref + "</h3>" +
    '<label for="ec">Court</label><select id="ec">' +
    SPORTS[r.sport].courts.map((c) => "<option" + (c === canonicalCourtName(r.sport, r.court) ? " selected" : "") + ">" + c + "</option>").join("") + "</select>" +
    '<div class="row"><div><label for="ed">Date</label><input type="date" id="ed" value="' + r.date + '"></div>' +
    '<div><label for="es">Start time</label><select id="es">' + hours + "</select></div></div>" +
    '<div class="row"><div><label for="eu">Duration</label><select id="eu">' +
    [1, 2, 3, 4].map((d) => '<option value="' + d + '"' + (d === r.dur ? " selected" : "") + ">" + d + " hour" + (d > 1 ? "s" : "") + "</option>").join("") +
    "</select></div>" + statusField + "</div>" +
    '<label for="en2">Name</label><input id="en2" value="' + esc(r.name) + '">' +
    '<label for="ep2">Contact number</label><input id="ep2" value="' + esc(r.phone) + '">' +
    '<label for="eo">Notes</label><textarea id="eo" rows="2">' + esc(r.notes) + "</textarea>" +
    '<span class="err" id="ex"></span>' +
    '<div class="nav2"><button class="btn g" onclick="closeModal()">Close</button><button class="btn" id="sv">Save changes</button></div>'
  );

  $("#sv").onclick = () => {
    const n = {
      court: $("#ec").value,
      date: $("#ed").value,
      start: +$("#es").value,
      dur: +$("#eu").value,
      status: admin ? $("#et").value : r.status,
      name: $("#en2").value.trim(),
      phone: $("#ep2").value.trim(),
      notes: $("#eo").value.trim()
    };
    const say = (m) => { $("#ex").textContent = m; };

    if (n.name.length < 2) return say("Enter the customer name.");
    if (!isValidPhone(n.phone)) return say("Enter a valid PH mobile number.");
    if (!n.date) return say("Choose a date.");
    if (n.start + n.dur > CONFIG.CLOSE_HOUR) return say("Booking must end by " + formatHour(CONFIG.CLOSE_HOUR) + ".");
    if (n.status === "Confirmed") {
      if (n.date < todayStr()) return say("Confirmed bookings cannot be in the past.");
      if (hasConflict(r.sport, n.court, n.date, n.start, n.dur, r.ref)) return say("That court is already booked at this time. Choose another slot.");
    }
    Object.assign(r, n, { total: SPORTS[r.sport].rate * n.dur });
    saveBookings();
    closeModal();
    renderRecords();
    toast("Booking updated");
  };
}

function exportBookings() {
  const url = URL.createObjectURL(new Blob([JSON.stringify(BOOKINGS, null, 2)], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "bookings.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
  toast("Exported " + BOOKINGS.length + " bookings");
}

function importBookings(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data)) throw new Error("not a list");
      let added = 0;
      data.filter(isValidBooking).forEach((b) => {
        const duplicate = BOOKINGS.some((x) => x.ref === b.ref);
        const clash = b.status === "Confirmed" && hasConflict(b.sport, b.court, b.date, b.start, b.dur);
        if (!duplicate && !clash) { BOOKINGS.push(b); added++; }
      });
      saveBookings();
      renderRecords();
      toast("Imported " + added + " of " + data.length + " records");
    } catch (e) {
      toast("Import failed: not a valid bookings file.");
    }
  };
  reader.readAsText(file);
}

function initRecords() {
  $("#fs").innerHTML = '<option value="">All sports</option>' + Object.keys(SPORTS).map((s) => "<option>" + s + "</option>").join("");
  ["#q", "#fs", "#fst"].forEach((s) => $(s).addEventListener("input", renderRecords));

  $("#gateBtn").onclick = () => {
    const email = $("#gateEmail").value.trim();
    if (!isValidEmail(email)) { $("#gateErr").textContent = "Enter a valid email address."; return; }
    $("#gateErr").textContent = "";
    setCustomer(email);
    renderRecords();
  };
  $("#who").addEventListener("click", (e) => {
    if (e.target.id === "switchUser") { clearCustomer(); $("#gateEmail").value = ""; renderRecords(); }
  });

  $("#tb").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const r = findBooking(btn.dataset.r);
    if (!r) return;
    const action = btn.dataset.a;

    if (action === "view") showReceipt(r, false);
    if (action === "pdf") downloadReceiptPDF(r);
    if (action === "edit") openEdit(r);
    if (action === "cancel") {
      askConfirm("Cancel booking " + r.ref + "? The time slot will be released.", () => {
        r.status = "Cancelled"; saveBookings(); renderRecords(); toast("Booking cancelled");
      }, "Cancel booking");
    }
    if (action === "del" && isAdmin()) {
      askConfirm("Delete booking " + r.ref + " permanently? This cannot be undone.", () => {
        BOOKINGS = BOOKINGS.filter((x) => x !== r); saveBookings(); renderRecords(); toast("Record deleted");
      }, "Delete record");
    }
  });

  $("#exp").onclick = exportBookings;
  $("#imp").onclick = () => $("#file").click();
  $("#file").onchange = (e) => { if (e.target.files[0]) importBookings(e.target.files[0]); e.target.value = ""; };
}

function renderCards() {
  const html = Object.keys(SPORTS).map((name) => {
    const s = SPORTS[name];
    return '<article class="card">' + courtPicture(name) +
      '<div class="in"><h3>' + name + "</h3><p>" + s.description + "</p>" +
      '<div class="rate">' + peso(s.rate) + "<small> / hour</small></div>" +
      '<div class="chips">' + s.courts.map((c) => '<span class="chip">' + c + "</span>").join("") + "</div>" +
      '<div style="flex:1"></div>' +
      '<button class="btn" data-book="' + name + '">Book ' + name + "</button></div></article>";
  }).join("");
  $("#homeCards").innerHTML = html;
  $("#courtCards").innerHTML = html;
  $("#heroPic").innerHTML = courtPicture("Basketball");
}

const PAGES = ["home", "courts", "book", "bookings", "about"];

function route() {
  const name = (location.hash || "#home").slice(1);
  const id = PAGES.includes(name) ? name : "home";
  $$(".page").forEach((p) => p.classList.toggle("on", p.id === id));
  $$("#nav a").forEach((a) => a.classList.toggle("on", a.hash === "#" + id));
  $("#nav").classList.remove("open");
  if (id === "bookings") renderRecords();
  scrollToTop();
}

function toggleTheme() {
  const root = document.documentElement;
  const isDark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = isDark ? "light" : "dark";
}

function applyAdminState() {
  const on = isAdmin();
  document.body.classList.toggle("is-admin", on);
  $("#adminBtn").textContent = on ? "Admin logout" : "Admin login";
  $("#adminBtn").classList.toggle("admin-on", on);
}

function openAdminLogin() {
  modal(
    "<h3>Admin login</h3>" +
    '<p class="note">Only admin users can access this feature. Demo password: <b>admin123</b></p>' +
    '<label for="apw">Password</label><input id="apw" type="password" autocomplete="off">' +
    '<span class="err" id="aerr"></span>' +
    '<div class="nav2"><button class="btn g" onclick="closeModal()">Cancel</button><button class="btn" id="aok">Log in</button></div>'
  );
  const attempt = () => {
    if ($("#apw").value === CONFIG.ADMIN_PASSWORD) {
      setAdmin(true);
      closeModal();
      applyAdminState();
      renderRecords();
      toast("Admin mode on");
      location.hash = "#bookings";
    } else {
      $("#aerr").textContent = "Wrong password.";
    }
  };
  $("#aok").onclick = attempt;
  $("#apw").addEventListener("keydown", (e) => { if (e.key === "Enter") attempt(); });
}

function handleAdminButton() {
  if (isAdmin()) {
    setAdmin(false);
    applyAdminState();
    renderRecords();
    toast("Logged out of admin mode");
  } else {
    openAdminLogin();
  }
}

function init() {
  renderCards();
  initWizard();
  initRecords();
  resetWizard();
  applyAdminState();

  window.addEventListener("hashchange", route);
  $("#burger").onclick = () => $("#nav").classList.toggle("open");
  $("#theme").onclick = toggleTheme;
  $("#adminBtn").onclick = handleAdminButton;

  document.addEventListener("click", (e) => {
    const photo = e.target.closest("img.court-img");
    if (photo) openCourtPhoto(photo);
  });

  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

  route();
}

init();
