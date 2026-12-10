(() => {
  "use strict";

  const cfg = window.SITE_CONFIG || {};
  const $ = selector => document.querySelector(selector);
  const DEFAULT_INSTAGRAM = "https://www.instagram.com/golshifteh.labafi.hairstylist";
  const UI_COPY = {
    fa: { themeDark:"حالت تیره",themeLight:"حالت روشن",share:"اشتراک‌گذاری",shareTitle:"وب‌سایت گلشیفته لبافی",shareText:"مشاهده خدمات و نمونه‌کارهای گلشیفته لبافی",sort:"مرتب‌سازی",featured:"ترتیب دستی",newest:"جدیدترین",oldest:"قدیمی‌ترین",title:"عنوان",results:"نمونه‌کار نمایش داده شد",previous:"قبلی",next:"بعدی",backTop:"بازگشت به بالا",filters:"فیلتر نمونه‌کارها",copyFallback:"نشانی سایت را کپی کنید:" },
    en: { themeDark:"Dark mode",themeLight:"Light mode",share:"Share",shareTitle:"Golshifteh Labafi website",shareText:"Explore services and selected portfolio work",sort:"Sort by",featured:"Featured order",newest:"Newest",oldest:"Oldest",title:"Title",results:"portfolio items shown",previous:"Previous",next:"Next",backTop:"Back to top",filters:"Portfolio filters",copyFallback:"Copy the website address:" },
    ar: { themeDark:"الوضع الداكن",themeLight:"الوضع الفاتح",share:"مشاركة",shareTitle:"موقع كلشيفته لابافي",shareText:"اكتشف الخدمات وأعمال التصفيف",sort:"ترتيب حسب",featured:"الترتيب المميز",newest:"الأحدث",oldest:"الأقدم",title:"العنوان",results:"عنصر معروض",previous:"السابق",next:"التالي",backTop:"العودة للأعلى",filters:"تصفية الأعمال",copyFallback:"انسخ عنوان الموقع:" },
    tr: { themeDark:"Koyu mod",themeLight:"Açık mod",share:"Paylaş",shareTitle:"Golshifteh Labafi web sitesi",shareText:"Hizmetleri ve seçili portföy çalışmalarını keşfedin",sort:"Sırala",featured:"Öne çıkan sıra",newest:"En yeni",oldest:"En eski",title:"Başlık",results:"portföy öğesi gösteriliyor",previous:"Önceki",next:"Sonraki",backTop:"Yukarı dön",filters:"Portföy filtreleri",copyFallback:"Web sitesi adresini kopyalayın:" },
    hi: { themeDark:"डार्क मोड",themeLight:"लाइट मोड",share:"साझा करें",shareTitle:"गोलशिफ्तेह लबाफी वेबसाइट",shareText:"सेवाएँ और चुनिंदा पोर्टफोलियो देखें",sort:"क्रमबद्ध करें",featured:"विशेष क्रम",newest:"नवीनतम",oldest:"सबसे पुराना",title:"शीर्षक",results:"पोर्टफोलियो आइटम दिखाए गए",previous:"पिछला",next:"अगला",backTop:"ऊपर जाएँ",filters:"पोर्टफोलियो फ़िल्टर",copyFallback:"वेबसाइट का पता कॉपी करें:" },
    ur: { themeDark:"ڈارک موڈ",themeLight:"لائٹ موڈ",share:"شیئر کریں",shareTitle:"گلشیفتہ لبافی ویب سائٹ",shareText:"خدمات اور منتخب کام دیکھیں",sort:"ترتیب دیں",featured:"نمایاں ترتیب",newest:"تازہ ترین",oldest:"قدیم ترین",title:"عنوان",results:"نمونے دکھائے گئے",previous:"پچھلا",next:"اگلا",backTop:"اوپر جائیں",filters:"نمونوں کے فلٹر",copyFallback:"ویب سائٹ کا پتہ نقل کریں:" },
    ru: { themeDark:"Тёмная тема",themeLight:"Светлая тема",share:"Поделиться",shareTitle:"Сайт Голшифте Лабафи",shareText:"Услуги и избранные работы",sort:"Сортировка",featured:"Ручной порядок",newest:"Сначала новые",oldest:"Сначала старые",title:"Название",results:"работ показано",previous:"Назад",next:"Далее",backTop:"Наверх",filters:"Фильтры портфолио",copyFallback:"Скопируйте адрес сайта:" },
    uk: { themeDark:"Темна тема",themeLight:"Світла тема",share:"Поділитися",shareTitle:"Сайт Голшіфте Лабафи",shareText:"Послуги та вибрані роботи",sort:"Сортувати",featured:"Ручний порядок",newest:"Найновіші",oldest:"Найстаріші",title:"Назва",results:"робіт показано",previous:"Назад",next:"Далі",backTop:"Нагору",filters:"Фільтри портфоліо",copyFallback:"Скопіюйте адресу сайту:" },
    fr: { themeDark:"Mode sombre",themeLight:"Mode clair",share:"Partager",shareTitle:"Site de Golshifteh Labafi",shareText:"Découvrez les services et les réalisations",sort:"Trier par",featured:"Ordre sélectionné",newest:"Plus récents",oldest:"Plus anciens",title:"Titre",results:"éléments affichés",previous:"Précédent",next:"Suivant",backTop:"Retour en haut",filters:"Filtres du portfolio",copyFallback:"Copiez l’adresse du site :" },
    de: { themeDark:"Dunkler Modus",themeLight:"Heller Modus",share:"Teilen",shareTitle:"Website von Golshifteh Labafi",shareText:"Services und ausgewählte Arbeiten entdecken",sort:"Sortieren nach",featured:"Ausgewählte Reihenfolge",newest:"Neueste",oldest:"Älteste",title:"Titel",results:"Portfolioelemente angezeigt",previous:"Zurück",next:"Weiter",backTop:"Nach oben",filters:"Portfoliofilter",copyFallback:"Website-Adresse kopieren:" },
    es: { themeDark:"Modo oscuro",themeLight:"Modo claro",share:"Compartir",shareTitle:"Sitio web de Golshifteh Labafi",shareText:"Descubre servicios y trabajos seleccionados",sort:"Ordenar por",featured:"Orden destacado",newest:"Más recientes",oldest:"Más antiguos",title:"Título",results:"elementos mostrados",previous:"Anterior",next:"Siguiente",backTop:"Volver arriba",filters:"Filtros del portafolio",copyFallback:"Copia la dirección del sitio:" },
    it: { themeDark:"Tema scuro",themeLight:"Tema chiaro",share:"Condividi",shareTitle:"Sito web di Golshifteh Labafi",shareText:"Scopri servizi e lavori selezionati",sort:"Ordina per",featured:"Ordine in evidenza",newest:"Più recenti",oldest:"Più vecchi",title:"Titolo",results:"elementi mostrati",previous:"Precedente",next:"Successivo",backTop:"Torna in alto",filters:"Filtri portfolio",copyFallback:"Copia l’indirizzo del sito:" },
    pt: { themeDark:"Modo escuro",themeLight:"Modo claro",share:"Partilhar",shareTitle:"Site de Golshifteh Labafi",shareText:"Descubra serviços e trabalhos selecionados",sort:"Ordenar por",featured:"Ordem em destaque",newest:"Mais recentes",oldest:"Mais antigos",title:"Título",results:"itens apresentados",previous:"Anterior",next:"Seguinte",backTop:"Voltar ao topo",filters:"Filtros do portfólio",copyFallback:"Copie o endereço do site:" },
    zh: { themeDark:"深色模式",themeLight:"浅色模式",share:"分享",shareTitle:"Golshifteh Labafi 网站",shareText:"查看服务与精选作品",sort:"排序方式",featured:"精选顺序",newest:"最新",oldest:"最早",title:"标题",results:"项作品已显示",previous:"上一项",next:"下一项",backTop:"回到顶部",filters:"作品筛选",copyFallback:"复制网站地址：" },
    ja: { themeDark:"ダークモード",themeLight:"ライトモード",share:"共有",shareTitle:"Golshifteh Labafi のウェブサイト",shareText:"サービスとポートフォリオをご覧ください",sort:"並べ替え",featured:"おすすめ順",newest:"新しい順",oldest:"古い順",title:"タイトル",results:"件を表示中",previous:"前へ",next:"次へ",backTop:"ページ上部へ",filters:"作品フィルター",copyFallback:"ウェブサイトのアドレスをコピー:" },
    ko: { themeDark:"다크 모드",themeLight:"라이트 모드",share:"공유",shareTitle:"Golshifteh Labafi 웹사이트",shareText:"서비스와 대표 작업을 확인하세요",sort:"정렬",featured:"추천 순서",newest:"최신순",oldest:"오래된순",title:"제목",results:"개 항목 표시",previous:"이전",next:"다음",backTop:"맨 위로",filters:"포트폴리오 필터",copyFallback:"웹사이트 주소 복사:" },
    id: { themeDark:"Mode gelap",themeLight:"Mode terang",share:"Bagikan",shareTitle:"Situs Golshifteh Labafi",shareText:"Lihat layanan dan karya pilihan",sort:"Urutkan",featured:"Urutan pilihan",newest:"Terbaru",oldest:"Terlama",title:"Judul",results:"item ditampilkan",previous:"Sebelumnya",next:"Berikutnya",backTop:"Kembali ke atas",filters:"Filter portofolio",copyFallback:"Salin alamat situs:" }
  };

  const state = {
    items: [],
    profile: {},
    filter: "all",
    query: "",
    sort: "featured",
    visibleItems: [],
    visibleImages: [],
    imageIndex: -1,
    activeTheme: "light"
  };

  const text = key => (UI_COPY[window.SITE_I18N?.getLanguage() || "fa"] || UI_COPY.en)[key] || UI_COPY.en[key] || key;
  const safeUrl = value => {
    try {
      const url = new URL(String(value || "").trim());
      return url.protocol === "https:" && url.hostname && !url.username && !url.password ? url.href : "";
    } catch {
      return "";
    }
  };
  const safePath = value => /^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif|mp4|webm|mov)$/i.test(String(value || "")) ? value : "";
  const safePhone = value => {
    const raw = String(value || "").trim();
    const digits = raw.replace(/\D/g, "");
    return /^[+\d\s().-]+$/.test(raw) && digits.length >= 7 && digits.length <= 15 ? raw : "";
  };
  const dateValue = value => {
    const timestamp = Date.parse(String(value || ""));
    return Number.isFinite(timestamp) ? timestamp : 0;
  };

  function normalizeItem(item) {
    if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.id !== "string" || !item.id.trim()) return null;
    const type = ["image", "video", "link"].includes(item.type) ? item.type : "";
    const src = type === "link" ? safeUrl(item.src) : safePath(item.src);
    if (!type || !src) return null;
    const validImage = /^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif)$/i.test(src);
    const validVideo = /^uploads\/[\w.-]+\.(?:mp4|webm|mov)$/i.test(src);
    if ((type === "image" && !validImage) || (type === "video" && !validVideo)) return null;
    return {
      id: item.id.slice(0, 100),
      title: typeof item.title === "string" ? item.title.slice(0, 200) : "",
      type,
      src,
      category: typeof item.category === "string" ? item.category.slice(0, 100) : "",
      description: typeof item.description === "string" ? item.description.slice(0, 1000) : "",
      sortOrder: Number.isFinite(Number(item.sortOrder)) ? Number(item.sortOrder) : 0,
      published: item.published === true,
      createdAt: typeof item.createdAt === "string" ? item.createdAt : "",
      updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : ""
    };
  }

  function setTheme(theme, persist = true) {
    state.activeTheme = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = state.activeTheme;
    const button = $("#themeToggle");
    const label = $("#themeToggleLabel");
    const nextLabel = state.activeTheme === "dark" ? text("themeLight") : text("themeDark");
    if (label) label.textContent = nextLabel;
    if (button) {
      button.setAttribute("aria-label", nextLabel);
      button.title = nextLabel;
      button.setAttribute("aria-pressed", String(state.activeTheme === "dark"));
    }
    if (persist) {
      try { localStorage.setItem("golshifteh.theme", state.activeTheme); } catch { /* Storage may be disabled. */ }
    }
  }

  function initializeTheme() {
    let saved = "";
    try { saved = localStorage.getItem("golshifteh.theme") || ""; } catch { /* Storage may be disabled. */ }
    const systemDark = window.matchMedia?.("(prefers-color-scheme: dark)")?.matches === true;
    setTheme(saved === "dark" || saved === "light" ? saved : (systemDark ? "dark" : "light"), false);
    $("#themeToggle")?.addEventListener("click", () => setTheme(state.activeTheme === "dark" ? "light" : "dark"));
  }

  function updateLanguageControls() {
    const button = $("#themeToggle");
    const themeLabel = $("#themeToggleLabel");
    const shareLabel = $("#shareButtonLabel");
    const sortLabel = $("#gallerySortLabel");
    const sortSelect = $("#gallerySort");
    if (themeLabel) themeLabel.textContent = state.activeTheme === "dark" ? text("themeLight") : text("themeDark");
    if (button) {
      const label = state.activeTheme === "dark" ? text("themeLight") : text("themeDark");
      button.setAttribute("aria-label", label);
      button.title = label;
    }
    if (shareLabel) shareLabel.textContent = text("share");
    const shareButton = $("#shareButton");
    if (shareButton) {
      shareButton.setAttribute("aria-label", text("share"));
      shareButton.title = text("share");
    }
    if (sortLabel) sortLabel.textContent = text("sort");
    if (sortSelect) {
      const options = [
        ["featured", text("featured")],
        ["newest", text("newest")],
        ["oldest", text("oldest")],
        ["title", text("title")]
      ];
      sortSelect.replaceChildren();
      options.forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        sortSelect.append(option);
      });
      sortSelect.value = state.sort;
    }
    const previous = $("#dialogPrevious");
    const next = $("#dialogNext");
    if (previous) { previous.textContent = "→ " + text("previous"); previous.setAttribute("aria-label", text("previous")); }
    if (next) { next.textContent = text("next") + " ←"; next.setAttribute("aria-label", text("next")); }
    const top = $("#backToTop");
    if (top) { top.setAttribute("aria-label", text("backTop")); top.title = text("backTop"); }
    const filters = $("#galleryFilters");
    if (filters) filters.setAttribute("aria-label", text("filters"));
  }

  function profile(data = {}) {
    const p = data && typeof data === "object" ? data : {};
    state.profile = p;
    const name = typeof p.name === "string" && p.name.trim() ? p.name.trim() : (cfg.name || "گلشیفته لبافی");
    const phone = safePhone(p.phone || cfg.phone);
    const instagram = safeUrl(p.instagram || cfg.instagram);
    const tagline = typeof p.tagline === "string" ? p.tagline : (cfg.tagline || "آرایشگر و استایلیست مو");
    const bio = typeof p.bio === "string" ? p.bio : (cfg.bio || "برای آشنایی با خدمات و هماهنگی نوبت تماس بگیرید.");

    document.querySelectorAll("[data-name]").forEach(node => { node.textContent = name; });
    if ((window.SITE_I18N?.getLanguage() || "fa") === "fa") {
      document.querySelectorAll("[data-tagline]").forEach(node => { node.textContent = tagline; });
      document.querySelectorAll("[data-bio]").forEach(node => { node.textContent = bio; });
    }
    document.querySelectorAll("[data-phone]").forEach(node => { node.textContent = phone || "—"; });
    document.querySelectorAll("[data-phone-link]").forEach(node => {
      node.href = phone ? "tel:" + phone.replace(/[^\d+]/g, "") : "#contact";
      node.setAttribute("aria-disabled", String(!phone));
    });
    document.querySelectorAll("[data-instagram-link]").forEach(node => {
      node.href = instagram || DEFAULT_INSTAGRAM;
      node.hidden = !instagram;
    });

    const whatsapp = $("#whatsappLink");
    if (whatsapp) {
      const digits = (phone || "").replace(/\D/g, "");
      const international = digits.startsWith("0") ? "98" + digits.slice(1) : digits;
      whatsapp.href = international.length >= 7 && international.length <= 15 ? "https://wa.me/" + international : "#contact";
      whatsapp.hidden = !(international.length >= 7 && international.length <= 15);
    }
    const threads = $("#threadsButton");
    const threadsUrl = safeUrl(p.threads);
    if (threads) { threads.hidden = !threadsUrl; if (threadsUrl) threads.href = threadsUrl; }

    const services = $("#servicesGrid");
    if (services) {
      services.replaceChildren();
      (Array.isArray(p.services) ? p.services : []).filter(item => typeof item === "string" && item.trim()).slice(0, 12).forEach((service, index) => {
        const article = document.createElement("article");
        article.className = "service-card";
        const number = document.createElement("span");
        number.className = "service-index";
        number.textContent = String(index + 1).padStart(2, "0");
        const heading = document.createElement("h3");
        heading.textContent = service.slice(0, 120);
        const description = document.createElement("p");
        description.textContent = window.SITE_I18N?.t("serviceContact") || "برای جزئیات و هماهنگی تماس بگیرید.";
        article.append(number, heading, description);
        services.append(article);
      });
      if (!services.children.length) {
        const placeholder = document.createElement("div");
        placeholder.className = "service-placeholder";
        placeholder.textContent = window.SITE_I18N?.t("servicesEmpty") || "برای اطلاع از خدمات قابل ارائه تماس بگیرید.";
        services.append(placeholder);
      }
    }

    if ((window.SITE_I18N?.getLanguage() || "fa") === "fa") {
      const title = String(p.seoTitle || name + " | آرایشگر و استایلیست مو").slice(0, 70);
      const description = String(p.seoDescription || bio || "معرفی خدمات زیبایی و نمونه‌کارها.").slice(0, 160);
      document.title = title;
      const meta = $('meta[name="description"]');
      const ogTitle = $('meta[property="og:title"]');
      const ogDescription = $('meta[property="og:description"]');
      const twitterTitle = $('meta[name="twitter:title"]');
      const twitterDescription = $('meta[name="twitter:description"]');
      if (meta) meta.content = description;
      if (ogTitle) ogTitle.content = title;
      if (ogDescription) ogDescription.content = description;
      if (twitterTitle) twitterTitle.content = title;
      if (twitterDescription) twitterDescription.content = description;
      const structured = $("#structuredData");
      if (structured) {
        try {
          const schema = JSON.parse(structured.textContent);
          const person = schema["@graph"]?.find(node => node["@type"] === "Person");
          if (person) {
            person.name = name;
            person.jobTitle = tagline;
            person.telephone = phone || "";
            person.description = bio.slice(0, 500);
            person.sameAs = instagram ? [instagram] : [];
            structured.textContent = JSON.stringify(schema);
          }
        } catch { /* Leave static structured data intact if it cannot be parsed. */ }
      }
    }
  }

  function emptyState(message) {
    const panel = document.createElement("div");
    panel.className = "gallery-empty";
    const icon = document.createElement("span");
    icon.className = "empty-icon";
    icon.textContent = "✳";
    icon.setAttribute("aria-hidden", "true");
    const heading = document.createElement("h3");
    heading.textContent = message;
    const paragraph = document.createElement("p");
    paragraph.textContent = window.SITE_I18N?.t("emptyDesc") || "برای دیدن تازه‌ترین کارها، صفحه اینستاگرام را ببینید.";
    const link = document.createElement("a");
    link.className = "button button-outline";
    link.href = safeUrl(state.profile.instagram || cfg.instagram) || DEFAULT_INSTAGRAM;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = (window.SITE_I18N?.t("instagramView") || "مشاهده اینستاگرام") + " ↗";
    panel.append(icon, heading, paragraph, link);
    return panel;
  }

  function sortItems(list) {
    const copy = list.slice();
    if (state.sort === "newest") {
      copy.sort((a, b) => dateValue(b.updatedAt || b.createdAt) - dateValue(a.updatedAt || a.createdAt));
    } else if (state.sort === "oldest") {
      copy.sort((a, b) => dateValue(a.createdAt || a.updatedAt) - dateValue(b.createdAt || b.updatedAt));
    } else if (state.sort === "title") {
      const locale = window.SITE_I18N?.getLanguage() || "fa";
      copy.sort((a, b) => a.title.localeCompare(b.title, locale, { sensitivity: "base" }));
    } else {
      copy.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    }
    return copy;
  }

  function getVisibleItems() {
    const locale = window.SITE_I18N?.getLanguage() || "fa";
    const needle = state.query.toLocaleLowerCase(locale);
    const filtered = state.items.filter(item => {
      if (item.published !== true) return false;
      const matchesFilter = state.filter === "all" ||
        (state.filter.startsWith("cat:") ? item.category === state.filter.slice(4) : item.type === state.filter);
      const haystack = [item.title, item.description, item.category].join(" ").toLocaleLowerCase(locale);
      return matchesFilter && haystack.includes(needle);
    });
    return sortItems(filtered);
  }

  function drawFilters() {
    const host = $("#galleryFilters");
    if (!host) return;
    host.replaceChildren();
    const t = key => window.SITE_I18N?.t(key) || key;
    const filters = [[t("filterAll"), "all"], [t("filterImages"), "image"], [t("filterVideos"), "video"], [t("filterLinks"), "link"]];
    [...new Set(state.items.filter(item => item.published).map(item => item.category).filter(Boolean))].slice(0, 10)
      .forEach(category => filters.push([category, "cat:" + category]));
    filters.forEach(([label, key]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter-chip" + (state.filter === key ? " active" : "");
      button.dataset.filter = key;
      button.textContent = label;
      button.setAttribute("aria-pressed", String(state.filter === key));
      host.append(button);
    });
    host.hidden = !state.items.some(item => item.published);
  }

  function updateResultCount(count) {
    const node = $("#galleryResults");
    if (!node) return;
    const locale = window.SITE_I18N?.getLanguage() || "fa";
    const formatted = new Intl.NumberFormat(locale).format(count);
    if (locale === "fa") node.textContent = formatted + " نمونه‌کار نمایش داده شد";
    else if (locale === "ar") node.textContent = formatted + " عنصر معروض";
    else if (locale === "de") node.textContent = formatted + " Portfolioelemente angezeigt";
    else node.textContent = formatted + " " + text("results");
  }

  function draw() {
    const grid = $("#galleryGrid");
    if (!grid) return;
    drawFilters();
    grid.replaceChildren();
    state.visibleItems = getVisibleItems();
    state.visibleImages = state.visibleItems.filter(item => item.type === "image");
    updateResultCount(state.visibleItems.length);

    if (!state.visibleItems.length) {
      const message = state.items.some(item => item.published)
        ? (window.SITE_I18N?.t("noResults") || "نمونه‌کاری پیدا نشد")
        : (window.SITE_I18N?.t("emptyTitle") || "گالری در انتظار نمونه‌کارهای واقعی است");
      grid.append(emptyState(message));
      return;
    }

    state.visibleItems.forEach(item => {
      const card = document.createElement("article");
      card.className = "gallery-item";
      card.dataset.itemId = item.id;
      const media = document.createElement("div");
      media.className = "gallery-media";

      if (item.type === "image") {
        const path = safePath(item.src);
        if (!path) return;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "gallery-image-button";
        button.dataset.itemId = item.id;
        button.setAttribute("aria-label", (item.title || (window.SITE_I18N?.t("sampleWork") || "نمونه‌کار")) + " — " + (window.SITE_I18N?.t("closeImage") || "نمایش بزرگ"));
        const image = document.createElement("img");
        image.src = "./" + path;
        image.alt = item.title || "نمونه‌کار";
        image.loading = "lazy";
        image.decoding = "async";
        button.append(image);
        media.append(button);
      } else if (item.type === "video") {
        const path = safePath(item.src);
        if (!path) return;
        const video = document.createElement("video");
        video.src = "./" + path;
        video.controls = true;
        video.preload = "metadata";
        video.playsInline = true;
        video.setAttribute("aria-label", item.title || "ویدیوی نمونه‌کار");
        media.append(video);
      } else if (item.type === "link") {
        const url = safeUrl(item.src);
        if (!url) return;
        const link = document.createElement("a");
        link.className = "gallery-link-tile";
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = (window.SITE_I18N?.t("externalLink") || "مشاهده محتوای پیوندشده") + " ↗";
        media.append(link);
      } else {
        return;
      }

      const meta = document.createElement("div");
      meta.className = "gallery-meta";
      const heading = document.createElement("h3");
      heading.textContent = item.title || window.SITE_I18N?.t("sampleWork") || "نمونه‌کار";
      meta.append(heading);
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
    });
  }

  function renderDialog() {
    const dialog = $("#mediaDialog");
    const item = state.visibleImages[state.imageIndex];
    const image = $("#dialogImage");
    if (!dialog || !item || !image) return;
    image.src = "./" + item.src;
    image.alt = item.title || "نمونه‌کار";
    $("#dialogCaption").textContent = item.title || "";
    $("#dialogCount").textContent = new Intl.NumberFormat(window.SITE_I18N?.getLanguage() || "fa").format(state.imageIndex + 1) +
      " / " + new Intl.NumberFormat(window.SITE_I18N?.getLanguage() || "fa").format(state.visibleImages.length);
    $("#dialogPrevious").disabled = state.imageIndex <= 0;
    $("#dialogNext").disabled = state.imageIndex >= state.visibleImages.length - 1;
    updateLanguageControls();
  }

  function openPreview(id) {
    const dialog = $("#mediaDialog");
    if (!dialog || typeof dialog.showModal !== "function") return;
    const index = state.visibleImages.findIndex(item => item.id === id);
    if (index < 0) return;
    state.imageIndex = index;
    renderDialog();
    if (!dialog.open) dialog.showModal();
  }

  function movePreview(direction) {
    const nextIndex = state.imageIndex + direction;
    if (nextIndex < 0 || nextIndex >= state.visibleImages.length) return;
    state.imageIndex = nextIndex;
    renderDialog();
  }

  function initializeGallery() {
    $("#galleryFilters")?.addEventListener("click", event => {
      const button = event.target.closest("[data-filter]");
      if (button) { state.filter = button.dataset.filter; draw(); }
    });
    $("#gallerySearch")?.addEventListener("input", event => {
      state.query = event.target.value.trim();
      draw();
    });
    $("#gallerySort")?.addEventListener("change", event => {
      state.sort = ["featured", "newest", "oldest", "title"].includes(event.target.value) ? event.target.value : "featured";
      draw();
    });
    $("#galleryGrid")?.addEventListener("click", event => {
      const button = event.target.closest("[data-item-id]");
      if (button && button.classList.contains("gallery-image-button")) openPreview(button.dataset.itemId);
    });
    $("#dialogPrevious")?.addEventListener("click", () => movePreview(-1));
    $("#dialogNext")?.addEventListener("click", () => movePreview(1));
    $("#mediaDialog")?.addEventListener("click", event => {
      if (event.target === event.currentTarget) event.currentTarget.close();
    });
    $("#mediaDialog")?.addEventListener("keydown", event => {
      const rtl = document.documentElement.dir === "rtl";
      if ((rtl && event.key === "ArrowRight") || (!rtl && event.key === "ArrowLeft")) {
        event.preventDefault();
        movePreview(-1);
      } else if ((rtl && event.key === "ArrowLeft") || (!rtl && event.key === "ArrowRight")) {
        event.preventDefault();
        movePreview(1);
      }
    });
    $("#mediaDialog")?.addEventListener("close", () => {
      const image = $("#dialogImage");
      if (image) image.src = "";
      state.imageIndex = -1;
    });
  }

  async function sharePage() {
    const url = new URL("./", window.location.href).href;
    const payload = { title: text("shareTitle"), text: text("shareText"), url };
    try {
      if (navigator.share) {
        await navigator.share(payload);
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        const label = $("#shareButtonLabel");
        if (label) label.textContent = (window.SITE_I18N?.getLanguage() || "fa") === "fa" ? "پیوند کپی شد" : "Link copied";
        window.setTimeout(updateLanguageControls, 2200);
        return;
      }
      window.prompt(text("copyFallback"), url);
    } catch (error) {
      if (error?.name !== "AbortError") window.prompt(text("copyFallback"), url);
    }
  }

  function initializeShare() {
    $("#shareButton")?.addEventListener("click", sharePage);
  }

  function initializePageProgress() {
    const progress = $("#scrollProgress");
    const backToTop = $("#backToTop");
    let scheduled = false;
    const update = () => {
      scheduled = false;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      const value = height > 0 ? Math.min(100, Math.max(0, Math.round((window.scrollY / height) * 100))) : 0;
      if (progress) {
        progress.style.width = value + "%";
        progress.setAttribute("aria-valuenow", String(value));
      }
      if (backToTop) backToTop.hidden = window.scrollY < 450;
    };
    window.addEventListener("scroll", () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    backToTop?.addEventListener("click", () => {
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
    update();
  }

  function initializeMenu() {
    const toggle = $("#menuToggle");
    const nav = $("#mainNav");
    toggle?.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      toggle.textContent = open ? "×" : "☰";
    });
    nav?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle?.setAttribute("aria-expanded", "false");
      if (toggle) toggle.textContent = "☰";
    }));
  }

  function initialize() {
    initializeTheme();
    initializeGallery();
    initializeShare();
    initializePageProgress();
    initializeMenu();
    updateLanguageControls();
    $("#currentYear") && ($("#currentYear").textContent = String(new Date().getFullYear()));
    document.addEventListener("site-language-change", () => {
      updateLanguageControls();
      draw();
    });

    fetch("./data/site.json", { cache: "no-store", credentials: "same-origin" })
      .then(response => { if (!response.ok) throw new Error("site data unavailable"); return response.json(); })
      .then(data => {
        profile(data.profile && typeof data.profile === "object" ? data.profile : {});
        state.items = Array.isArray(data.items) ? data.items.map(normalizeItem).filter(Boolean) : [];
        draw();
      })
      .catch(() => {
        profile({});
        state.items = [];
        draw();
      });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();
})();