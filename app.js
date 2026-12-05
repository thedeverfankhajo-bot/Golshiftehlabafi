const CFG = window.SITE_CONFIG || {};
const INSTAGRAM_FALLBACK = "https://www.instagram.com/golshifteh.labafi.hairstylist";
const $ = (selector, root = document) => root.querySelector(selector);
const safeUrl = (value) => {
  try {
    const url = new URL(String(value || "").trim());
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
};
const safePhone = (value) => String(value || "").replace(/[^+\d]/g, "");
const safeMediaPath = (value) => /^uploads\/[\w.-]+$/.test(String(value || "")) ? String(value) : "";
const text = (selector, value) => document.querySelectorAll(selector).forEach(node => { node.textContent = value ?? ""; });

function applyProfile(profile = {}) {
  const name = profile.name || CFG.name || "گلشیفته لبافی";
  const tagline = profile.tagline || CFG.tagline || "آرایشگر و استایلیست مو";
  const bio = profile.bio || CFG.bio || "برای دیدن نمونه‌کارها و هماهنگی نوبت از راه‌های ارتباطی زیر استفاده کنید.";
  const phone = profile.phone || CFG.phone || "09134049592";
  const instagram = safeUrl(profile.instagram || CFG.instagram || INSTAGRAM_FALLBACK);
  const threads = safeUrl(profile.threads || CFG.threads || "");
  text("[data-name]", name);
  text("[data-tagline]", tagline);
  text("[data-bio]", bio);
  text("[data-phone]", phone);
  document.querySelectorAll("[data-phone-link]").forEach(a => { a.href = "tel:" + safePhone(phone); });
  document.querySelectorAll("[data-instagram-link]").forEach(a => {
    if (instagram) { a.href = instagram; a.hidden = false; }
    else a.hidden = true;
  });
  const threadsLink = $("#threadsContact");
  if (threadsLink) {
    if (threads) { threadsLink.href = threads; threadsLink.hidden = false; }
    else threadsLink.hidden = true;
  }
}
function emptyGallery(grid) {
  const box = document.createElement("div");
  box.className = "gallery-empty";
  const icon = document.createElement("span");
  icon.className = "empty-icon";
  icon.innerHTML = '<i class="fa-regular fa-images" aria-hidden="true"></i>';
  const heading = document.createElement("h3");
  heading.textContent = "نمونه‌کارها به‌زودی اینجا قرار می‌گیرند";
  const paragraph = document.createElement("p");
  paragraph.textContent = "برای دیدن کارهای منتشرشده، صفحه اینستاگرام گلشیفته را ببینید. نمونه‌کارهای منتخب نیز از طریق پنل مدیریت به این گالری اضافه می‌شوند.";
  const link = document.createElement("a");
  link.className = "button button-light";
  link.href = safeUrl(CFG.instagram) || INSTAGRAM_FALLBACK;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = "مشاهده اینستاگرام";
  const linkIcon = document.createElement("i");
  linkIcon.className = "fa-brands fa-instagram";
  link.append(" ", linkIcon);
  box.append(icon, heading, paragraph, link);
  grid.append(box);
}
function renderGallery(items = []) {
  const grid = $("#galleryGrid");
  if (!grid) return;
  grid.replaceChildren();
  const published = items.filter(item => item && item.published === true)
    .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
  if (!published.length) { emptyGallery(grid); $("#galleryFilters").hidden = true; return; }
  for (const item of published) {
    const card = document.createElement("article");
    card.className = "gallery-item";
    card.dataset.type = item.type;
    const media = document.createElement("div");
    media.className = "gallery-media";
    if (item.type === "image" || item.type === "video") {
      const path = safeMediaPath(item.src);
      if (!path) continue;
      if (item.type === "image") {
        const image = document.createElement("img");
        image.src = "./" + path;
        image.alt = item.title || "نمونه‌کار گلشیفته لبافی";
        image.loading = "lazy";
        image.decoding = "async";
        media.append(image);
      } else {
        const video = document.createElement("video");
        video.src = "./" + path;
        video.controls = true;
        video.preload = "metadata";
        video.playsInline = true;
        video.setAttribute("aria-label", item.title || "ویدیوی نمونه‌کار");
        media.append(video);
      }
    } else if (item.type === "link") {
      const href = safeUrl(item.src);
      if (!href) continue;
      const link = document.createElement("a");
      link.href = href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "gallery-link-tile";
      const icon = document.createElement("i");
      icon.className = "fa-solid fa-arrow-up-right-from-square";
      const label = document.createElement("span");
      label.textContent = "مشاهده محتوا";
      link.append(icon, label);
      media.append(link);
    } else continue;
    const meta = document.createElement("div");
    meta.className = "gallery-meta";
    const title = document.createElement("h3");
    title.textContent = item.title || "نمونه‌کار";
    meta.append(title);
    if (item.description) {
      const description = document.createElement("p");
      description.textContent = item.description;
      meta.append(description);
    }
    if (item.category) {
      const category = document.createElement("small");
      category.className = "gallery-category";
      category.textContent = item.category;
      meta.append(category);
    }
    card.append(media, meta);
    grid.append(card);
  }
  $("#galleryFilters").hidden = !grid.querySelector(".gallery-item");
}
function setupFilters() {
  const holder = $("#galleryFilters");
  holder?.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    holder.querySelectorAll("[data-filter]").forEach(el => el.classList.toggle("active", el === button));
    const key = button.dataset.filter;
    document.querySelectorAll(".gallery-item").forEach(card => {
      card.hidden = key !== "all" && card.dataset.type !== key;
    });
  });
}
async function loadSiteData() {
  try {
    const response = await fetch("./data/site.json", { cache: "no-store" });
    if (!response.ok) throw new Error("site data unavailable");
    const payload = await response.json();
    applyProfile(payload.profile || {});
    renderGallery(Array.isArray(payload.items) ? payload.items : []);
  } catch (error) {
    console.warn("Site content is using its default profile.", error);
    applyProfile();
    renderGallery([]);
  }
}
const menuButton = $("#menuToggle");
const nav = $("#mainNav");
menuButton?.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(opened));
  menuButton.innerHTML = opened ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
}));
setupFilters();
loadSiteData();
