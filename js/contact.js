/* ==========================================================
   Contact page: attach the saved Bake Box to the request and
   validate the form. Needs bake-box.js.
   ========================================================== */

const form = document.getElementById("request-form");
const fields = {
  name: document.getElementById("name"),
  email: document.getElementById("email"),
  type: document.getElementById("request-type"),
  pickup: document.getElementById("pickup-date"),
  details: document.getElementById("details"),
  allergies: document.getElementById("allergies")
};
const summary = document.getElementById("box-summary");
const summaryList = document.getElementById("box-summary-list");
const summaryNote = document.getElementById("box-summary-note");
const boxField = document.getElementById("bake-box-field");
const pickupHint = document.getElementById("pickup-hint");
const detailsStatus = document.getElementById("details-status");
const confirmation = document.getElementById("confirmation");
const confirmationText = document.getElementById("confirmation-text");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DETAILS_MIN = 10;
const DETAILS_MAX = 500;
const ALLERGIES_MAX = 300;
const CAKE_LEAD_DAYS = 3;

let boxLines = getBoxLines(loadBox());

/* ---------- What the current request needs ---------- */

function isQuestion() {
  return fields.type.value === "general-question";
}

// A general question isn't an order, so the box is left out of it
function includesBox() {
  return boxLines.length > 0 && !isQuestion();
}

function getRequiredNotice() {
  if (isQuestion()) {
    return 0;
  }
  const boxDays = getLeadDays(boxLines);
  return fields.type.value === "custom-cake" ? Math.max(boxDays, CAKE_LEAD_DAYS) : boxDays;
}

/* ---------- Validation rules: each returns a message, or "" if valid ---------- */

function checkName(value) {
  return value ? "" : "Please tell us your name so we can label your order.";
}

function checkEmail(value) {
  if (!value) {
    return "Please enter your email so we can reply.";
  }
  return EMAIL_PATTERN.test(value) ? "" : "That email doesn't look complete. Try the format name@example.com.";
}

function checkType(value) {
  return value ? "" : "Please choose what you're contacting us about.";
}

function checkPickup(value) {
  if (fields.pickup.validity.badInput) {
    return "Please enter a complete, real date.";
  }
  if (!value) {
    return isQuestion() || !fields.type.value ? "" : "Please choose a pickup date.";
  }
  const date = new Date(value + "T00:00"); // the time makes this local, not UTC
  if (isClosed(date)) {
    return "We're closed on " + formatDate(date) + ". Please choose another day.";
  }
  const earliest = getEarliestPickup(getRequiredNotice());
  return date < earliest ? "The earliest pickup for this request is " + formatDate(earliest) + "." : "";
}

function checkDetails(value) {
  if (!value) {
    return includesBox() ? "" : "Please tell us what you'd like, or type your question.";
  }
  if (!includesBox() && value.length < DETAILS_MIN) {
    return "Please add a little more detail (at least " + DETAILS_MIN + " characters).";
  }
  return checkMaxLength(value, DETAILS_MAX);
}

function checkAllergies(value) {
  return checkMaxLength(value, ALLERGIES_MAX);
}

function checkMaxLength(value, max) {
  return value.length > max ? "Please shorten this to " + max + " characters (now " + value.length + ")." : "";
}

const rules = {
  name: checkName,
  email: checkEmail,
  type: checkType,
  pickup: checkPickup,
  details: checkDetails,
  allergies: checkAllergies
};

/* ---------- Showing feedback ---------- */

function showError(field, message) {
  document.getElementById(field.id + "-error").textContent = message;
  if (message) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
}

function hasError(key) {
  return fields[key].getAttribute("aria-invalid") === "true";
}

function validateField(key) {
  const message = rules[key](fields[key].value.trim());
  showError(fields[key], message);
  return message === "";
}

// Checks every field (not just the first bad one) and returns the invalid keys
function validateForm() {
  return Object.keys(rules).filter(function (key) { return !validateField(key); });
}

/* ---------- Keeping the form in step with the box and request type ---------- */

function renderSummary() {
  summary.hidden = !includesBox();
  summaryList.replaceChildren(...boxLines.map(function (line) {
    const row = document.createElement("li");
    row.textContent = line.quantity + " \u00d7 " + line.item.name;
    return row;
  }));
  if (includesBox()) {
    summaryNote.textContent = "Estimate: " + formatRange(getEstimate(boxLines)) + ". " + describeWait(boxLines);
  }
  boxField.value = includesBox() ? describeBox() : "";
}

function describeBox() {
  return boxLines.map(function (line) { return line.quantity + " x " + line.item.name; }).join("; ");
}

function renderHints() {
  const earliest = getEarliestPickup(getRequiredNotice());
  fields.pickup.min = toInputDate(earliest);
  pickupHint.textContent = isQuestion()
    ? "Optional for questions. We're closed Mondays."
    : "Required for orders. Earliest: " + formatDate(earliest) + ". We're closed Mondays.";
  detailsStatus.textContent = includesBox() ? "(optional)" : "(required)";
}

// Date inputs need YYYY-MM-DD. toISOString() would convert to UTC and
// could give the wrong day in the evening.
function toInputDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

function updateRequest() {
  renderSummary();
  renderHints();
  // The request type changes these rules, so refresh any message on screen
  ["pickup", "details"].filter(hasError).forEach(validateField);
}

function refreshFromStorage() {
  boxLines = getBoxLines(loadBox());
  if (boxLines.length > 0 && !fields.type.value) {
    fields.type.value = "pre-order";
  }
  updateRequest();
}

/* ---------- Submitting ---------- */

function showConfirmation() {
  const reply = " We'd reply to " + fields.email.value.trim() + " within one business day.";
  const order = includesBox() ? " Your box: " + describeBox() + "." : "";
  confirmationText.textContent = "Thank you, " + fields.name.value.trim() + "!" + order + reply;
  confirmation.hidden = false;
  confirmation.focus();
}

function handleSubmit(event) {
  event.preventDefault(); // this static site has no server to send to
  confirmation.hidden = true;

  const invalidKeys = validateForm();
  if (invalidKeys.length > 0) {
    fields[invalidKeys[0]].focus();
    return;
  }

  showConfirmation();
  if (includesBox()) {
    saveBox({}); // the order is finished, so the next visit starts fresh
  }
  form.reset();
  refreshFromStorage();
}

/* ---------- Start ---------- */

// Turn off the browser's own pop-ups only when this script is running,
// so visitors without JavaScript still get the built-in checks.
form.noValidate = true;
form.addEventListener("submit", handleSubmit);
fields.type.addEventListener("change", updateRequest);

Object.keys(fields).forEach(function (key) {
  // Check a field once the visitor has filled it in and moved on...
  fields[key].addEventListener("change", function () { validateField(key); });
  // ...then clear its message as soon as it is corrected.
  fields[key].addEventListener("input", function () {
    if (hasError(key)) {
      validateField(key);
    }
  });
});

refreshFromStorage();
window.addEventListener("storage", refreshFromStorage);
window.addEventListener("pageshow", refreshFromStorage);
