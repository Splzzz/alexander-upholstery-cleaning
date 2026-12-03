const range = document.getElementById("split");
const compare = document.getElementById("compare");
const beforeLabel = compare.querySelector(".left");
const afterLabel = compare.querySelector(".right");

function updateComparison() {
  const value = Number(range.value);
  compare.style.setProperty("--split", value + "%");
  range.setAttribute("aria-valuetext", `До — ${value}%, после — ${100 - value}%`);
  // Keep each label inside the visible portion of its own photo.
  const split = compare.clientWidth * value / 100;
  beforeLabel.style.visibility = split < beforeLabel.offsetLeft + beforeLabel.offsetWidth ? "hidden" : "";
  afterLabel.style.visibility = split > afterLabel.offsetLeft ? "hidden" : "";
}
range.addEventListener("input", updateComparison);
new ResizeObserver(updateComparison).observe(compare);
updateComparison();

function setFromPointer(event) {
  const box = compare.getBoundingClientRect();
  range.value = Math.round(100 * (event.clientX - box.left - compare.clientLeft) / compare.clientWidth);
  updateComparison();
}

// Wait for a horizontal gesture so scrolling through the photo keeps the split in place.
let start = null;
compare.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  event.preventDefault();
  compare.setPointerCapture(event.pointerId);
  start = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: event.pointerType === "mouse" };
  if (start.dragging) {
    range.focus({ preventScroll: true });
    setFromPointer(event);
  }
});
compare.addEventListener("pointermove", event => {
  if (start?.id !== event.pointerId) return;
  if (!start.dragging) {
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    if (Math.max(dx, dy) < 6) return;
    if (dy > dx) {
      start = null;
      return;
    }
    start.dragging = true;
  }
  setFromPointer(event);
});
compare.addEventListener("pointerup", event => {
  if (start?.id !== event.pointerId) return;
  range.focus({ preventScroll: true });
  setFromPointer(event);
  start = null;
});
compare.addEventListener("lostpointercapture", event => {
  if (start?.id === event.pointerId) start = null;
});

const menu = document.querySelector(".menu");
const nav = document.getElementById("nav");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
nav.addEventListener("click", () => setMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener("click", event => {
  if (!event.target.closest("header")) setMenu(false);
});
matchMedia("(min-width: 761px)").addEventListener("change", () => setMenu(false));
