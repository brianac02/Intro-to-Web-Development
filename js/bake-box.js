/* ==========================================================
   Bake Box: shared data and logic
   Used by products.html and contact.html (load this file first).

   The box is stored as a small object of item ids and quantities,
   for example { sourdough: 2, croissants: 6 }. Names, prices, and
   lead times are looked up in CATALOG instead of being saved, so an
   old saved box can never show an outdated price.
   ========================================================== */

// GitHub Pages shares localStorage between all of a user's projects,
// so the key is prefixed to avoid clashing with another site.
const STORAGE_KEY = "northStar.bakeBox";
const MAX_PER_ITEM = 12;
const MIN_LEAD_DAYS = 2;
const CLOSED_WEEKDAY = 1; // Date.getDay(): 0 = Sunday, 1 = Monday
const HOLIDAYS = ["1/1", "12/25"]; // month/day, closed every year

// low/high match the price ranges on products.html.
// reason is only given for items whose process sets the wait.
const CATALOG = [
  { id: "sourdough", name: "Signature Country Sourdough", low: 8, high: 11, leadDays: 2, reason: "the dough ferments for 36 hours" },
  { id: "whole-wheat", name: "Seeded Whole Wheat", low: 7, high: 9, leadDays: 2 },
  { id: "baguette", name: "Classic Baguette", low: 4, high: 5, leadDays: 2 },
  { id: "sandwich", name: "Sandwich Loaves", low: 6, high: 8, leadDays: 2 },
  { id: "croissants", name: "Butter Croissants", low: 3.5, high: 5, leadDays: 3, reason: "the dough is laminated by hand over three days" },
  { id: "cinnamon-rolls", name: "Cinnamon Rolls", low: 4, high: 5, leadDays: 2 },
  { id: "danishes", name: "Seasonal Danishes and Scones", low: 3.5, high: 4.75, leadDays: 2 },
  { id: "cookies", name: "Cookies", low: 2.5, high: 30, leadDays: 2 },
  { id: "everyday-cakes", name: "Everyday Cakes", low: 5, high: 38, leadDays: 2 }
];

/* ---------- Storage ---------- */

// Keeps only known items with whole quantities from 1 to MAX_PER_ITEM,
// because saved data can be edited or left over from an older version.
function cleanBox(saved) {
  const box = {};
  CATALOG.forEach(function (item) {
    const quantity = saved ? saved[item.id] : 0;
    if (Number.isInteger(quantity) && quantity > 0) {
      box[item.id] = Math.min(quantity, MAX_PER_ITEM);
    }
  });
  return box;
}

function loadBox() {
  try {
    return cleanBox(JSON.parse(localStorage.getItem(STORAGE_KEY)));
  } catch (error) {
    return {}; // storage is blocked or the saved text isn't valid JSON
  }
}

function saveBox(box) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(box));
  } catch (error) {
    console.warn("The Bake Box could not be saved in this browser.", error);
  }
}

/* ---------- Box calculations ---------- */

// Joins the saved quantities with the catalog details
function getBoxLines(box) {
  return CATALOG
    .filter(function (item) { return box[item.id] > 0; })
    .map(function (item) { return { item: item, quantity: box[item.id] }; });
}

function countItems(lines) {
  return lines.reduce(function (total, line) { return total + line.quantity; }, 0);
}

function getEstimate(lines) {
  return lines.reduce(function (total, line) {
    return {
      low: total.low + line.item.low * line.quantity,
      high: total.high + line.item.high * line.quantity
    };
  }, { low: 0, high: 0 });
}

// The whole box is picked up together, so its slowest item sets the wait
function getSlowestItem(lines) {
  return lines.reduce(function (slowest, line) {
    return !slowest || line.item.leadDays > slowest.leadDays ? line.item : slowest;
  }, null);
}

function getLeadDays(lines) {
  const slowest = getSlowestItem(lines);
  return slowest ? slowest.leadDays : MIN_LEAD_DAYS;
}

/* ---------- Dates ---------- */

function isClosed(date) {
  const monthAndDay = (date.getMonth() + 1) + "/" + date.getDate();
  return date.getDay() === CLOSED_WEEKDAY || HOLIDAYS.includes(monthAndDay);
}

// First open day that is at least leadDays away from today
function getEarliestPickup(leadDays) {
  const today = new Date();
  const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + leadDays);
  while (isClosed(date)) {
    date.setDate(date.getDate() + 1);
  }
  return date;
}

function formatDate(date) {
  return date.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
}

/* ---------- Text helpers ---------- */

function formatMoney(amount) {
  return "$" + (Number.isInteger(amount) ? amount : amount.toFixed(2));
}

function formatRange(range) {
  return formatMoney(range.low) + " - " + formatMoney(range.high);
}

function formatCount(count) {
  return count + (count === 1 ? " item" : " items");
}

function describeWait(lines) {
  const slowest = getSlowestItem(lines);
  if (slowest.reason) {
    return "We need " + slowest.leadDays + " days for " + slowest.name + ": " + slowest.reason + ".";
  }
  return "Every pre-order needs at least " + MIN_LEAD_DAYS + " days' notice.";
}
