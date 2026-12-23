/* ==========================================================
   Products page: add items to the Bake Box and see the earliest
   pickup day update. Needs bake-box.js.
   ========================================================== */

const boxSection = document.getElementById("bake-box");
const boxHeading = document.getElementById("bake-box-heading");
const boxEmpty = document.getElementById("box-empty");
const boxContents = document.getElementById("box-contents");
const boxList = document.getElementById("box-list");
const boxPickup = document.getElementById("box-pickup");
const boxWait = document.getElementById("box-wait");
const boxEstimate = document.getElementById("box-estimate");
const boxBar = document.getElementById("box-bar");
const boxBarText = document.getElementById("box-bar-text");

let box = loadBox();
let boxInView = false; // true while the full Bake Box is on screen
const controls = {}; // item id -> the buttons built for that item

/* ---------- Changing the box ---------- */

function setQuantity(id, quantity) {
  box = loadBox(); // start from the latest copy in case another tab changed it
  box[id] = Math.max(0, Math.min(quantity, MAX_PER_ITEM));
  box = cleanBox(box);
  saveBox(box);
  render();
}

function changeQuantity(id, amount) {
  setQuantity(id, (box[id] || 0) + amount);
  keepFocus(id, amount);
}

// Buttons hide or turn off as quantities change. Move keyboard focus to
// the next useful button so it isn't lost.
function keepFocus(id, amount) {
  const control = controls[id];
  const quantity = box[id] || 0;
  if (quantity === 0) {
    control.add.focus();
  } else if (quantity === MAX_PER_ITEM) {
    control.minus.focus();
  } else if (amount > 0) {
    control.plus.focus();
  }
}

/* ---------- Building the buttons ---------- */

function createButton(text, label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = text;
  button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

function buildControl(item) {
  const container = document.querySelector('[data-item="' + item.id + '"]');
  const stepper = document.createElement("div");
  const count = document.createElement("span");
  stepper.className = "stepper";

  const add = createButton("Add to Bake Box", "Add to Bake Box: " + item.name, "button button-small",
    function () { changeQuantity(item.id, 1); });
  const minus = createButton("\u2212", "One fewer: " + item.name, "button button-small",
    function () { changeQuantity(item.id, -1); });
  const plus = createButton("+", "One more: " + item.name, "button button-small",
    function () { changeQuantity(item.id, 1); });

  stepper.append(minus, count, plus);
  container.append(add, stepper);
  controls[item.id] = { add: add, minus: minus, plus: plus, count: count, stepper: stepper };
}

/* ---------- Updating the page ---------- */

function renderControls() {
  CATALOG.forEach(function (item) {
    const control = controls[item.id];
    const quantity = box[item.id] || 0;
    control.add.hidden = quantity > 0;
    control.stepper.hidden = quantity === 0;
    control.count.textContent = quantity + " in box";
    control.plus.disabled = quantity >= MAX_PER_ITEM;
  });
}

function createBoxRow(line) {
  const row = document.createElement("li");
  const text = document.createElement("span");
  text.textContent = line.quantity + " \u00d7 " + line.item.name;

  const remove = createButton("Remove", "Remove " + line.item.name, "link-button", function () {
    setQuantity(line.item.id, 0);
    boxHeading.focus(); // the clicked button no longer exists
  });

  row.append(text, remove);
  return row;
}

// The bar is a shortcut to the full box, so it isn't needed when the box
// is empty or already on screen
function renderBar() {
  boxBar.hidden = countItems(getBoxLines(box)) === 0 || boxInView;
}

function renderBox(lines) {
  const isEmpty = lines.length === 0;
  boxEmpty.hidden = !isEmpty;
  boxContents.hidden = isEmpty;
  renderBar();
  boxList.replaceChildren(...lines.map(createBoxRow));

  if (isEmpty) {
    boxBarText.textContent = "";
    return;
  }

  const pickup = formatDate(getEarliestPickup(getLeadDays(lines)));
  boxPickup.textContent = pickup;
  boxWait.textContent = describeWait(lines);
  boxEstimate.textContent = formatRange(getEstimate(lines));
  boxBarText.textContent = formatCount(countItems(lines)) + " in your box. Earliest pickup: " + pickup + ".";
}

function render() {
  renderControls();
  renderBox(getBoxLines(box));
}

function refreshFromStorage() {
  box = loadBox();
  render();
}

/* ---------- Start ---------- */

CATALOG.forEach(buildControl);
boxSection.hidden = false;
render();

document.getElementById("empty-box").addEventListener("click", function () {
  box = {};
  saveBox(box);
  render();
  boxHeading.focus();
});

// Hide the bar once at least 100px of the full box has scrolled into view
new IntersectionObserver(function (entries) {
  boxInView = entries[entries.length - 1].isIntersecting;
  renderBar();
}, { rootMargin: "0px 0px -100px 0px" }).observe(boxSection);

// Stay in step with other tabs, and with the browser's Back button
window.addEventListener("storage", refreshFromStorage);
window.addEventListener("pageshow", refreshFromStorage);
