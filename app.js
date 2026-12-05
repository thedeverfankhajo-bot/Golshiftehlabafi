import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const config = window.SITE_CONFIG || {};
const ready = Boolean(config.supabaseUrl && config.supabaseAnonKey);
const supabase = ready ? createClient(config.supabaseUrl, config.supabaseAnonKey) : null;

const setText = (selector, value) => document.querySelectorAll(selector).forEach(el => { el.textContent = value || ""; });
const normalizePhone = value => String(value || "").replace(/[^+\d]/g, "");
const safeHttpUrl = value => {
  try {
    const url = new URL(String(value || "").trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch { return ""; }
};

function applyProfile(profile = {}) {
  const name = profile.name || config.name || "گلشیفته لبافی";
  const tagline = profile.tagline || config.tagline || "آرایشگر و استایلیست مو";
  const bio = profile.bio || config.bio || "";
  const phone = profile.phone || config.phone || "";
  const instagram = safeHttpUrl(profile.instagram || config.instagram || "");
  const threads = safeHttpUrl(profile.threads || config.threads || "");
  setText("[data-name]", name);
  setText("[data-tagline]", tagline);
  setText("[data-bio]", bio);
  setText("[data-phone]", phone);
  document.querySelectorAll("[data-phone-link]").forEach(el => el.href = "tel:" + normalizePhone(phone));
  document.querySelectorAll("[data-instagram-link]").forEach(el => {
    if (instagram) el.href = instagram;
    else el.hidden = true;
  });
  const threadsLink = document.getElementById("threadsContact");
  if (threadsLink) {
    if (threads) { threadsLink.href = threads; threadsLink.hidden = false; }
    else threadsLink.hidden = true;
  }
}

function renderGallery(items) {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;
  grid.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("div");
    empty.className = "gallery-empty";
    const icon = document.createElement("span"); icon.className = "empty-icon"; icon.innerHTML = '<i class="fa-regular fa-images"></i>';
    const heading = document.createElement("h3"); heading.textContent = "گالری به‌زودی کامل می‌شود";
    const text = document.createElement("p"); text.textContent = "برای دیدن نمونه‌کارهای منتشرشده، صفحه اینستاگرام را ببینید. عکس‌ها و ویدیوهای منتخب را هم می‌توان از پنل مدیریت به این قسمت اضافه کرد.";
    const link = document.createElement("a"); link.className = "button button-light"; link.href = config.instagram || "#"; link.target = "_blank"; link.rel = "noopener noreferrer"; link.textContent = "مشاهده اینستاگرام"; link.insertAdjacentHTML("beforeend", ' <i class="fa-brands fa-instagram"></i>');
    empty.append(icon, heading, text, link); grid.append(empty); return;
  }
  items.forEach(item => {
    const mediaUrl = safeHttpUrl(item.media_url);
    if (!mediaUrl) return;
    const card = document.createElement("article"); card.className = "gallery-item";
    const media = document.createElement("div"); media.className = "gallery-media";
    if (item.media_type === "image") {
      const img = document.createElement("img"); img.src = mediaUrl; img.alt = item.title || "نمونه‌کار گلشیفته لبافی"; img.loading = "lazy"; media.append(img);
    } else if (item.media_type === "video") {
      const video = document.createElement("video"); video.src = mediaUrl; video.controls = true; video.preload = "metadata"; video.playsInline = true; media.append(video);
    } else {
      const link = document.createElement("a"); link.href = mediaUrl; link.target = "_blank"; link.rel = "noopener noreferrer"; link.className = "gallery-link-tile";
      link.innerHTML = '<i class="fa-solid fa-arrow-up-right-from-square"></i><span>مشاهده محتوا</span>'; media.append(link);
    }
    const meta = document.createElement("div"); meta.className = "gallery-meta";
    const title = document.createElement("h3"); title.textContent = item.title || "نمونه‌کار";
    const description = document.createElement("p"); description.textContent = item.description || "";
    meta.append(title); if (item.description) meta.append(description);
    card.append(media, meta); grid.append(card);
  });
}

function setupFilters() {
  const holder = document.getElementById("galleryFilters");
  if (!holder) return;
  holder.addEventListener("click", event => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    holder.querySelectorAll("button").forEach(el => el.classList.toggle("active", el === button));
    const key = button.dataset.filter;
    document.querySelectorAll(".gallery-item").forEach(card => {
      const type = card.querySelector("img") ? "image" : card.querySelector("video") ? "video" : "link";
      card.hidden = key !== "all" && key !== type;
    });
  });
}

async function init() {
  applyProfile();
  setupFilters();
  if (!supabase) { renderGallery([]); return; }
  const [{ data: profile }, { data: items, error }] = await Promise.all([
    supabase.from("site_profile").select("*").eq("id", 1).maybeSingle(),
    supabase.from("gallery_items").select("*").eq("is_published", true).order("sort_order", { ascending: true }).order("created_at", { ascending: false })
  ]);
  if (profile) applyProfile(profile);
  if (!error) {
    renderGallery(items || []);
    const filters = document.getElementById("galleryFilters");
    if (filters && items?.length) filters.hidden = false;
  }
}

const toggle = document.getElementById("menuToggle");
const nav = document.getElementById("mainNav");
toggle?.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(opened));
  toggle.innerHTML = opened ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
});
nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => nav.classList.remove("open")));

init().catch(error => console.error("Site initialization failed:", error));