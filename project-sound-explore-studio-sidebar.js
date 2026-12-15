const stageButtons = [...document.querySelectorAll("[data-stage-target]")];
const stagePanels = [...document.querySelectorAll("[data-stage-panel]")];
const stageCopies = [...document.querySelectorAll("[data-stage-copy]")];
const chapterLinks = [...document.querySelectorAll("[data-chapter-link]")];
// The AI Zhihui pages mark their sections with data-zh-chapter while the other
// cases use data-chapter; accept both so the directory tracks them all.
const chapters = [...document.querySelectorAll("[data-chapter], [data-zh-chapter]")];
const chapterKey = (element) => element.dataset.chapter || element.dataset.zhChapter;
const progress = document.querySelector("[data-progress]");
const indexToggle = document.querySelector("[data-index-toggle]");
const indexStack = document.querySelector("[data-index-stack]");

function showStage(target) {
  stageButtons.forEach((button) => {
    const active = button.dataset.stageTarget === target;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  stagePanels.forEach((panel) => { panel.hidden = panel.dataset.stagePanel !== target; });
  stageCopies.forEach((copy) => { copy.hidden = copy.dataset.stageCopy !== target; });
}

stageButtons.forEach((button) => {
  button.addEventListener("click", () => showStage(button.dataset.stageTarget));
  button.addEventListener("keydown", (event) => {
    const currentIndex = stageButtons.indexOf(button);
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % stageButtons.length;
    if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + stageButtons.length) % stageButtons.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = stageButtons.length - 1;
    if (nextIndex === currentIndex && !["Enter", " "].includes(event.key)) return;
    if (["ArrowRight", "ArrowLeft", "Home", "End", "Enter", " "].includes(event.key)) event.preventDefault();
    const nextButton = stageButtons[nextIndex];
    showStage(nextButton.dataset.stageTarget);
    nextButton.focus();
  });
});

indexToggle?.addEventListener("click", () => {
  const open = indexToggle.getAttribute("aria-expanded") !== "true";
  indexToggle.setAttribute("aria-expanded", String(open));
  indexStack?.classList.toggle("is-open", open);
});

// The sticky bar shows "project · current chapter" so readers mid-scroll know
// where they are and can open the directory in one tap.
const projectName = document.querySelector(".project-card h1")?.textContent.replace(/\s+/g, " ").trim() || "";

function chapterLabel(id) {
  const link = chapterLinks.find((candidate) => candidate.dataset.chapterLink === id);
  if (!link) return "";
  const clone = link.cloneNode(true);
  clone.querySelector("span")?.remove();
  return clone.textContent.replace(/\s+/g, " ").trim();
}

function refreshIndexLabel() {
  if (!indexToggle) return;
  const current = chapterLinks.find((link) => link.classList.contains("is-active"))?.dataset.chapterLink
    || chapterLinks[0]?.dataset.chapterLink;
  const label = chapterLabel(current);
  const text = label || projectName;
  if (text && indexToggle.textContent !== text) {
    indexToggle.textContent = text;
    indexToggle.setAttribute("aria-label", [projectName, text, document.documentElement.lang === "en" ? "Contents" : "目录"].join(" · "));
  }
}

if (indexToggle && indexStack) {
  if (!indexStack.id) indexStack.id = "case-index-stack";
  indexToggle.setAttribute("aria-controls", indexStack.id);
}

function closeIndex() {
  if (indexToggle?.getAttribute("aria-expanded") !== "true") return false;
  indexToggle.setAttribute("aria-expanded", "false");
  indexStack?.classList.remove("is-open");
  indexToggle.focus();
  return true;
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeIndex();
});

// The directory is a fixed panel over the page, so tapping outside it should
// dismiss it rather than leave the reader stuck behind it.
document.addEventListener("click", (event) => {
  if (indexToggle?.getAttribute("aria-expanded") !== "true") return;
  if (indexStack?.contains(event.target) || indexToggle.contains(event.target)) return;
  closeIndex();
});

chapterLinks.forEach((link) => {
  link.addEventListener("click", () => {
    indexToggle?.setAttribute("aria-expanded", "false");
    indexStack?.classList.remove("is-open");
  });
});

// One owner for "which chapter am I in": it drives the highlight, aria-current
// and the sticky bar label together. A position read cannot miss the way an
// intersection band can, and a second updater elsewhere would fight this one.
let chapterFrame = 0;

function updateCurrentChapter() {
  chapterFrame = 0;
  if (!chapters.length) return;
  const readingLine = window.innerHeight * 0.3;
  let current = chapters[0];
  for (const section of chapters) {
    if (section.getBoundingClientRect().top <= readingLine) current = section;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = chapters.at(-1);
  }
  const key = chapterKey(current);
  chapterLinks.forEach((link) => {
    const active = link.dataset.chapterLink === key;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  refreshIndexLabel();
}

function scheduleChapterUpdate() {
  if (!chapterFrame) chapterFrame = requestAnimationFrame(updateCurrentChapter);
}

window.addEventListener("scroll", scheduleChapterUpdate, { passive: true });
window.addEventListener("resize", scheduleChapterUpdate);
window.addEventListener("load", updateCurrentChapter);
updateCurrentChapter();

function updateProgress() {
  if (!progress) return;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

// Keep the reading position, with a full-resolution link for fine detail.
const imageLinks = [...document.querySelectorAll('.publication a[href]')]
  .filter(link => /\.(png|jpe?g|webp)$/i.test(link.pathname));
if (imageLinks.length && typeof HTMLDialogElement !== "undefined") {
  const english = document.documentElement.lang === "en";
  const viewer = document.createElement("dialog");
  viewer.className = "proof-view";
  viewer.setAttribute("aria-label", english ? "Image preview" : "图片预览");
  viewer.innerHTML = '<header><span></span><a target="_blank" rel="noopener"></a><button type="button" autofocus>×</button></header><img alt="">';
  const close = viewer.querySelector("button");
  const full = viewer.querySelector("a");
  const preview = viewer.querySelector("img");
  close.setAttribute("aria-label", english ? "Close" : "关闭预览");
  full.textContent = english ? "Open original ↗" : "查看原图 ↗";
  close.onclick = () => viewer.close();
  viewer.addEventListener("click", event => {
    if (event.target === viewer) viewer.close();
  });
  document.body.append(viewer);
  for (const link of imageLinks) {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      event.preventDefault();
      const image = link.querySelector("img") || link.closest("figure")?.querySelector("img");
      const label = image?.alt || link.textContent.replace("↗", "").trim();
      viewer.querySelector("span").textContent = label;
      preview.alt = label;
      preview.src = full.href = link.href;
      viewer.showModal();
    });
  }
}
