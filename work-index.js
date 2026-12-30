const menu = document.querySelector("#project-list");
const toggle = document.querySelector("button[aria-controls='project-list']");
const language = document.querySelector(".language-switch");
const items = [...menu.querySelectorAll("a")];
function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
document.addEventListener("click", event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menu.classList.contains("open")) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener("focusin", event => {
  if (!menu.contains(event.target) && event.target !== toggle) setMenu(false);
});
function mark(id) {
  for (const item of items) {
    if ((item.dataset.project || item.hash.slice(1)) === id) item.setAttribute("aria-current", "location");
    else item.removeAttribute("aria-current");
  }
}
function syncHash() {
  const id = location.hash.slice(1);
  mark(id || (document.body.classList.contains("profile") ? "profile" : "home"));
  language.hash = document.body.classList.contains("profile") ? "" : id;
}
window.addEventListener("hashchange", syncHash);
syncHash();
document.querySelectorAll(".work,.row").forEach(link => {
  for (const event of ["pointerenter","focus"]) link.addEventListener(event, () => mark(link.id));
  for (const event of ["pointerleave","blur"]) link.addEventListener(event, syncHash);
});

const balance = document.querySelector("#practice-balance");
const notes = [...document.querySelectorAll(".observations a")];
const poles = document.querySelectorAll("[data-step]");
function setPractice(step) {
  balance.value = step;
  notes.forEach((note, i) => note.hidden = i !== step);
  balance.setAttribute("aria-valuetext", notes[step].querySelector("small").textContent);
  poles.forEach(pole => pole.setAttribute("aria-pressed", String(Number(pole.dataset.step) === step)));
}
balance?.addEventListener("input", () => setPractice(balance.valueAsNumber));
poles.forEach(pole => pole.addEventListener("click", () => setPractice(Number(pole.dataset.step))));
if (balance) setPractice(balance.valueAsNumber);
