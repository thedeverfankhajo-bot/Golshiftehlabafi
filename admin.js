(() => {
  "use strict";
  const OWNER = "thedeverfankhajo-bot";
  const REPO = "Golshiftehlabafi";
  const BRANCH = "main";
  const DATA_PATH = "data/site.json";
  const API = "https://api.github.com";
  const $ = id => document.getElementById(id);
  let token = "";
  let siteData = null;
  let dataSha = "";
  let toastTimer = 0;
  let busy = false;
  let previewUrl = "";

  const DEFAULT_PROFILE = {
    name: "گلشیفته لبافی",
    tagline: "آرایشگر و استایلیست مو",
    bio: "برای دیدن نمونه‌کارها، آشنایی با سبک کار و هماهنگی نوبت، از راه‌های ارتباطی زیر استفاده کنید.",
    phone: "09134049592",
    instagram: "https://www.instagram.com/golshifteh.labafi.hairstylist",
    threads: "",
    services: [],
    seoTitle: "گلشیفته لبافی | آرایشگر و استایلیست مو",
    seoDescription: "گلشیفته لبافی، آرایشگر و استایلیست مو. مشاهده نمونه‌کارها و هماهنگی نوبت."
  };

  function toast(message, error = false) {
    const el = $("toast");
    el.textContent = message;
    el.className = "toast show" + (error ? " error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "toast"; }, 6000);
  }
  function setLoginMessage(message, error = false) {
    $("loginNotice").textContent = message;
    $("loginNotice").classList.toggle("error-text", error);
  }
  function setProgress(percent, label) {
    const value = Math.max(0, Math.min(100, Number(percent) || 0));
    $("uploadProgressWrap").hidden = false;
    $("uploadProgress").value = value;
    $("uploadProgressPercent").textContent = value.toLocaleString("fa-IR") + "٪";
    $("uploadProgressLabel").textContent = label;
  }
  function hideProgress() {
    $("uploadProgressWrap").hidden = true;
    $("uploadProgress").value = 0;
  }
  function safeUrl(value) {
    try {
      const url = new URL(String(value || "").trim());
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  function encodeBase64Bytes(bytes) {
    let binary = "";
    const chunk = 0x4000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode(...bytes.subarray(i, Math.min(i + chunk, bytes.length)));
    }
    return btoa(binary);
  }
  function encodeTextBase64(value) {
    return encodeBase64Bytes(new TextEncoder().encode(value));
  }
  function decodeBase64Text(value) {
    const binary = atob(String(value || "").replace(/\s/g, ""));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  function apiPath(path) {
    return path.split("/").map(encodeURIComponent).join("/");
  }
  function explainApiError(status, message) {
    if (status === 401) return "توکن نامعتبر یا منقضی شده است. یک توکن جدید بسازید.";
    if (status === 403) return "دسترسی کافی نیست یا محدودیت درخواست GitHub فعال شده است. مجوز Contents: Read and write را بررسی کنید.";
    if (status === 404) return "مخزن یا فایل پیدا نشد. مطمئن شوید توکن به همین مخزن دسترسی دارد.";
    if (status === 409 || status === 422) return "محتوای مخزن هم‌زمان تغییر کرده یا مسیر فایل تکراری است. تازه‌سازی کنید و دوباره تلاش کنید.";
    if (status === 413) return "فایل برای ارسال به GitHub بزرگ است. عکس را کوچک‌تر یا ویدیو را فشرده کنید.";
    if (status === 429) return "محدودیت موقت درخواست GitHub؛ کمی بعد دوباره تلاش کنید.";
    return message || ("خطای GitHub با کد " + status);
  }
  async function github(path, options = {}) {
    let response;
    try {
      response = await fetch(API + path, {
        ...options,
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": "Bearer " + token,
          "X-GitHub-Api-Version": "2022-11-28",
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...(options.headers || {})
        }
      });
    } catch (error) {
      throw new Error("ارتباط با GitHub برقرار نشد. اینترنت، VPN یا مسدودبودن api.github.com را بررسی کنید.");
    }
    let payload = {};
    try { payload = await response.json(); } catch { /* پاسخ بدون JSON */ }
    if (!response.ok) throw new Error(explainApiError(response.status, payload.message));
    return payload;
  }
  async function getFile(path) {
    return github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path) + "?ref=" + BRANCH);
  }
  async function readSiteData() {
    const payload = await getFile(DATA_PATH);
    if (!payload || !payload.sha || typeof payload.content !== "string") {
      throw new Error("فایل data/site.json خالی یا غیرقابل خواندن است.");
    }
    const parsed = JSON.parse(decodeBase64Text(payload.content));
    if (!parsed || typeof parsed !== "object" || !parsed.profile || !Array.isArray(parsed.items)) {
      throw new Error("ساختار فایل داده سایت معتبر نیست.");
    }
    parsed.profile = { ...DEFAULT_PROFILE, ...parsed.profile };
    siteData = parsed;
    dataSha = payload.sha;
    return siteData;
  }
  async function writeSiteData(message) {
    const current = await getFile(DATA_PATH);
    if (dataSha && current.sha !== dataSha) {
      const latest = JSON.parse(decodeBase64Text(current.content || ""));
      siteData = { ...latest, profile: { ...DEFAULT_PROFILE, ...(latest.profile || {}) }, items: Array.isArray(latest.items) ? latest.items : [] };
      dataSha = current.sha;
      throw new Error("فایل سایت در یک نشست دیگر تغییر کرده است. تازه‌سازی کنید و تغییر را دوباره اعمال کنید.");
    }
    const content = encodeTextBase64(JSON.stringify(siteData, null, 2) + "\n");
    const result = await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(DATA_PATH), {
      method: "PUT",
      body: JSON.stringify({
        message,
        content,
        branch: BRANCH,
        sha: current.sha
      })
    });
    if (!result.content?.sha) throw new Error("GitHub تغییرات را تأیید نکرد؛ فایل داده را دوباره بررسی کنید.");
    dataSha = result.content.sha;
    return result;
  }

  function detectedMime(file) {
    if (file.type) return file.type.toLowerCase();
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    const byExt = {
      jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
      gif: "image/gif", avif: "image/avif", mp4: "video/mp4", webm: "video/webm", mov: "video/quicktime"
    };
    return byExt[ext] || "";
  }
  async function imageBitmapFromFile(file) {
    if ("createImageBitmap" in window) {
      try { return await createImageBitmap(file); } catch { /* fallback to Image element */ }
    }
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error("مرورگر نتوانست این عکس را بخواند. فایل را به JPG یا PNG تبدیل کنید."));
      });
      const canvas = document.createElement("canvas");
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("امکان آماده‌سازی تصویر در این مرورگر وجود ندارد.");
      ctx.drawImage(img, 0, 0);
      return canvas;
    } finally { URL.revokeObjectURL(url); }
  }
  async function blobFromCanvas(canvas, type, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("تبدیل تصویر ناموفق بود.")), type, quality);
    });
  }
  async function prepareImage(file) {
    const mime = detectedMime(file);
    const isImage = mime.startsWith("image/") || (!mime && /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i.test(file.name));
    if (!isImage) throw new Error("فایل انتخاب‌شده تصویر نیست.");
    if (file.size > 30 * 1024 * 1024) throw new Error("حجم عکس اصلی بیشتر از ۳۰ مگابایت است.");
    if (mime === "image/gif") {
      if (file.size > 3 * 1024 * 1024) throw new Error("برای حفظ انیمیشن GIF، حجم آن باید کمتر از ۳ مگابایت باشد.");
      return { file, label: "GIF بدون تغییر" };
    }
    const source = await imageBitmapFromFile(file);
    const width = source.width || source.naturalWidth;
    const height = source.height || source.naturalHeight;
    if (!width || !height) throw new Error("ابعاد تصویر قابل خواندن نیست.");
    const maxSide = 2000;
    const scale = Math.min(1, maxSide / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("امکان پردازش تصویر وجود ندارد.");
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    if (typeof source.close === "function") source.close();
    let blob;
    try { blob = await blobFromCanvas(canvas, "image/webp", 0.84); }
    catch { blob = await blobFromCanvas(canvas, "image/jpeg", 0.84); }
    if (blob.size > 4 * 1024 * 1024) {
      blob = await blobFromCanvas(canvas, "image/webp", 0.70);
    }
    if (blob.size > 4 * 1024 * 1024) throw new Error("بعد از فشرده‌سازی هم عکس بزرگ است؛ لطفاً عکس دیگری انتخاب کنید.");
    const ext = blob.type === "image/webp" ? "webp" : "jpg";
    const cleanName = (file.name.replace(/\.[^.]+$/, "").replace(/[^\p{L}\p{N}-]+/gu, "-").slice(0, 45) || "portfolio");
    const optimized = new File([blob], cleanName + "." + ext, { type: blob.type, lastModified: Date.now() });
    return { file: optimized, label: "بهینه‌شده " + Math.round((1 - blob.size / Math.max(1, file.size)) * 100) + "٪" };
  }
  function randomId() {
    return "item-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }
  async function commitMedia(file, type) {
    let uploadFile = file;
    if (type === "image") {
      setProgress(5, "در حال بهینه‌سازی تصویر...");
      const optimized = await prepareImage(file);
      uploadFile = optimized.file;
      $("selectedFileInfo").textContent = formatSize(file.size) + " ← " + formatSize(uploadFile.size) + " · " + optimized.label;
    } else {
      const mime = detectedMime(file);
      const allowed = new Set(["video/mp4", "video/webm", "video/quicktime"]);
      if (!allowed.has(mime)) throw new Error("فرمت ویدیو پشتیبانی نمی‌شود. از MP4، WebM یا MOV استفاده کنید.");
      if (file.size > 12 * 1024 * 1024) throw new Error("حجم ویدیو باید کمتر از ۱۲ مگابایت باشد.");
      if (!file.size) throw new Error("فایل انتخاب‌شده خالی است.");
    }
    const mime = detectedMime(uploadFile);
    const extensions = {
      "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
      "image/gif": "gif", "image/avif": "avif",
      "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov"
    };
    const ext = extensions[mime];
    if (!ext) throw new Error("نوع فایل قابل ارسال به مخزن نیست.");
    const clean = (uploadFile.name.replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 45) || "portfolio");
    const path = "uploads/" + randomId() + "-" + clean + "." + ext;
    const bytes = new Uint8Array(await uploadFile.arrayBuffer());
    if (!bytes.length) throw new Error("فایل انتخاب‌شده خالی است.");
    if (bytes.length > 12 * 1024 * 1024) throw new Error("فایل آماده‌شده از حد مجاز ۱۲ مگابایت بیشتر است.");
    setProgress(25, "در حال ارسال فایل به GitHub...");
    const result = await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path), {
      method: "PUT",
      body: JSON.stringify({
        message: "Add portfolio media: " + clean,
        content: encodeBase64Bytes(bytes),
        branch: BRANCH
      })
    });
    if (!result.content?.path) throw new Error("فایل در مخزن ایجاد نشد.");
    setProgress(100, "فایل با موفقیت در مخزن ذخیره شد.");
    return path;
  }
  function formatSize(bytes) {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }
  async function deleteRepoFile(path) {
    if (!/^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif|mp4|webm|mov)$/i.test(String(path || ""))) return;
    const file = await getFile(path);
    await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path), {
      method: "DELETE",
      body: JSON.stringify({ message: "Remove unused portfolio media", sha: file.sha, branch: BRANCH })
    });
  }
  function setBusy(value) {
    busy = value;
    document.querySelectorAll("[data-busy-disable]").forEach(button => { button.disabled = value; });
    $("saveProfileButton").disabled = value;
    $("saveItemButton").disabled = value;
    $("refreshButton").disabled = value;
  }
  function fillProfile() {
    const p = siteData.profile;
    $("profileName").value = p.name || "";
    $("profileTagline").value = p.tagline || "";
    $("profileBio").value = p.bio || "";
    $("profilePhone").value = p.phone || "";
    $("profileInstagram").value = p.instagram || "";
    $("profileThreads").value = p.threads || "";
    $("profileServices").value = Array.isArray(p.services) ? p.services.join("\n") : "";
    $("profileSeoTitle").value = p.seoTitle || "";
    $("profileSeoDescription").value = p.seoDescription || "";
  }
  function updateStats() {
    const all = siteData.items;
    $("totalCount").textContent = all.length.toLocaleString("fa-IR");
    $("publishedCount").textContent = all.filter(x => x.published).length.toLocaleString("fa-IR");
    $("draftCount").textContent = all.filter(x => !x.published).length.toLocaleString("fa-IR");
  }
  function renderItems() {
    updateStats();
    const list = $("itemsList");
    list.replaceChildren();
    const search = $("searchItems").value.trim().toLocaleLowerCase();
    const filtered = [...siteData.items]
      .sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0))
      .filter(item => [item.title, item.category, item.description].join(" ").toLocaleLowerCase().includes(search));
    if (!filtered.length) {
      const p = document.createElement("p");
      p.className = "muted empty-list";
      p.textContent = search ? "موردی با این عبارت پیدا نشد." : "هنوز نمونه‌کاری اضافه نشده است.";
      list.append(p);
      return;
    }
    filtered.forEach(item => {
      const row = document.createElement("article");
      row.className = "item-row";
      const thumb = document.createElement("div");
      thumb.className = "item-thumb";
      if (item.type === "image" && /^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif)$/i.test(item.src || "")) {
        const img = document.createElement("img");
        img.src = "./" + item.src;
        img.alt = "";
        img.loading = "lazy";
        thumb.append(img);
      } else {
        const icon = document.createElement("i");
        icon.className = item.type === "video" ? "fa-solid fa-circle-play" : item.type === "link" ? "fa-solid fa-link" : "fa-regular fa-image";
        thumb.append(icon);
      }
      const info = document.createElement("div");
      info.className = "item-info";
      const title = document.createElement("strong");
      title.textContent = item.title || "بدون عنوان";
      const details = document.createElement("small");
      details.textContent = [item.category || "بدون دسته‌بندی", item.type === "image" ? "تصویر" : item.type === "video" ? "ویدیو" : "لینک"].join(" · ");
      const status = document.createElement("span");
      status.className = "status " + (item.published ? "published" : "draft");
      status.textContent = item.published ? "منتشرشده" : "پیش‌نویس";
      info.append(title, details, status);
      const actions = document.createElement("div");
      actions.className = "item-actions";
      const edit = document.createElement("button");
      edit.className = "icon-btn";
      edit.type = "button";
      edit.title = "ویرایش";
      edit.setAttribute("aria-label", "ویرایش " + (item.title || "نمونه‌کار"));
      edit.innerHTML = '<i class="fa-solid fa-pen"></i>';
      edit.addEventListener("click", () => beginEdit(item.id));
      const publish = document.createElement("button");
      publish.className = "icon-btn";
      publish.type = "button";
      publish.title = item.published ? "انتقال به پیش‌نویس" : "انتشار";
      publish.setAttribute("aria-label", publish.title);
      publish.innerHTML = item.published ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
      publish.addEventListener("click", () => togglePublish(item.id));
      const remove = document.createElement("button");
      remove.className = "icon-btn danger";
      remove.type = "button";
      remove.title = "حذف";
      remove.setAttribute("aria-label", "حذف نمونه‌کار");
      remove.innerHTML = '<i class="fa-solid fa-trash"></i>';
      remove.addEventListener("click", () => removeItem(item.id));
      actions.append(edit, publish, remove);
      row.append(thumb, info, actions);
      list.append(row);
    });
  }
  function releasePreview() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = "";
    $("previewImage").hidden = true;
    $("previewImage").removeAttribute("src");
    $("uploadPreview").hidden = true;
    $("selectedFileName").textContent = "فایلی انتخاب نشده";
    $("selectedFileInfo").textContent = "";
  }
  function showSelectedFile(file) {
    releasePreview();
    if (!file) return;
    $("uploadPreview").hidden = false;
    $("selectedFileName").textContent = file.name;
    $("selectedFileInfo").textContent = formatSize(file.size) + " · " + (detectedMime(file) || "نوع ناشناخته");
    if (detectedMime(file).startsWith("image/")) {
      previewUrl = URL.createObjectURL(file);
      $("previewImage").src = previewUrl;
      $("previewImage").hidden = false;
    }
  }
  function resetEditor() {
    $("itemForm").reset();
    $("itemId").value = "";
    $("itemOrder").value = (siteData?.items?.length || 0) * 10;
    $("itemType").value = "image";
    $("itemPublished").checked = true;
    $("itemFile").value = "";
    $("linkField").hidden = true;
    $("uploadField").hidden = false;
    $("itemUrl").required = false;
    $("itemFile").required = true;
    $("editorHeading").textContent = "افزودن نمونه‌کار";
    $("saveItemButton").innerHTML = 'ذخیره نمونه‌کار <i class="fa-solid fa-plus"></i>';
    $("cancelEditButton").hidden = true;
    releasePreview();
    hideProgress();
  }
  function beginEdit(id) {
    const item = siteData.items.find(entry => entry.id === id);
    if (!item) return;
    $("itemId").value = item.id;
    $("itemTitle").value = item.title || "";
    $("itemType").value = item.type;
    $("itemCategory").value = item.category || "";
    $("itemOrder").value = Number(item.sortOrder || 0);
    $("itemDescription").value = item.description || "";
    $("itemPublished").checked = Boolean(item.published);
    $("itemFile").value = "";
    $("itemUrl").value = item.type === "link" ? item.src : "";
    const isLink = item.type === "link";
    $("linkField").hidden = !isLink;
    $("uploadField").hidden = isLink;
    $("itemUrl").required = isLink;
    $("itemFile").required = !isLink && !item.src;
    $("editorHeading").textContent = "ویرایش نمونه‌کار";
    $("saveItemButton").innerHTML = 'ذخیره تغییرات <i class="fa-solid fa-check"></i>';
    $("cancelEditButton").hidden = false;
    releasePreview();
    $("itemTitle").focus();
    window.scrollTo({ top: $("itemForm").getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
  }
  function updateTypeFields() {
    const isLink = $("itemType").value === "link";
    $("linkField").hidden = !isLink;
    $("uploadField").hidden = isLink;
    $("itemUrl").required = isLink;
    const old = siteData?.items?.find(x => x.id === $("itemId").value);
    $("itemFile").required = !isLink && !old?.src;
    if (isLink) {
      $("itemFile").value = "";
      releasePreview();
    }
  }
  async function refreshAll() {
    await readSiteData();
    fillProfile();
    renderItems();
    $("connectionStatus").textContent = "متصل به مخزن " + OWNER + "/" + REPO + " · شاخه " + BRANCH;
  }
  async function connect(event) {
    event.preventDefault();
    const input = $("githubToken");
    const candidate = input.value.trim();
    if (!candidate) return;
    $("connectButton").disabled = true;
    $("connectButton").textContent = "در حال بررسی دسترسی...";
    token = candidate;
    try {
      const repoInfo = await github("/repos/" + OWNER + "/" + REPO);
      if (repoInfo.full_name?.toLowerCase() !== (OWNER + "/" + REPO).toLowerCase()) throw new Error("مخزن مورد انتظار پیدا نشد.");
      await refreshAll();
      input.value = "";
      $("loginPanel").hidden = true;
      $("dashboard").hidden = false;
      toast("اتصال برقرار شد؛ می‌توانید محتوا را مدیریت کنید.");
    } catch (error) {
      token = "";
      setLoginMessage("اتصال برقرار نشد: " + error.message, true);
    } finally {
      $("connectButton").disabled = false;
      $("connectButton").innerHTML = '<i class="fa-solid fa-lock"></i> اتصال امن';
    }
  }
  async function saveProfile(event) {
    event.preventDefault();
    if (busy) return;
    const instagramInput = $("profileInstagram").value.trim();
    const threadsInput = $("profileThreads").value.trim();
    const instagram = safeUrl(instagramInput);
    const threads = safeUrl(threadsInput);
    if ((instagramInput && !instagram) || (threadsInput && !threads)) {
      toast("لینک شبکه اجتماعی معتبر نیست.", true);
      return;
    }
    // Preserve unedited profile properties so the editor never silently drops SEO or other settings.
    siteData.profile = {
      ...siteData.profile,
      name: $("profileName").value.trim(),
      tagline: $("profileTagline").value.trim(),
      bio: $("profileBio").value.trim(),
      phone: $("profilePhone").value.trim(),
      instagram,
      threads,
      services: $("profileServices").value.split(/\r?\n/).map(x => x.trim()).filter(Boolean).slice(0, 12),
      seoTitle: $("profileSeoTitle").value.trim(),
      seoDescription: $("profileSeoDescription").value.trim()
    };
    setBusy(true);
    try {
      await writeSiteData("Update website profile and contact links");
      toast("اطلاعات پروفایل ذخیره شد.");
    } catch (error) { toast("ذخیره پروفایل ناموفق بود: " + error.message, true); }
    finally { setBusy(false); }
  }
  async function saveItem(event) {
    event.preventDefault();
    if (busy) return;
    const id = $("itemId").value;
    const previous = siteData.items.find(entry => entry.id === id);
    const type = $("itemType").value;
    const selectedFile = $("itemFile").files[0] || null;
    const title = $("itemTitle").value.trim();
    if (!title) { toast("عنوان نمونه‌کار را وارد کنید.", true); return; }
    const linkInput = $("itemUrl").value.trim();
    const link = safeUrl(linkInput);
    if (type === "link" && (!link || linkInput !== link)) {
      toast("لینک باید یک آدرس معتبر HTTP یا HTTPS باشد.", true);
      return;
    }
    if (type !== "link" && !selectedFile && (!previous || previous.type !== type || !previous.src)) {
      toast("برای این نمونه‌کار یک فایل انتخاب کنید.", true);
      return;
    }
    const previousSrc = previous?.src || "";
    let uploadedPath = "";
    setBusy(true);
    try {
      let src = type === "link" ? link : previousSrc;
      if (selectedFile) {
        setProgress(1, "در حال آماده‌سازی فایل...");
        uploadedPath = await commitMedia(selectedFile, type);
        src = uploadedPath;
      }
      const record = {
        id: previous?.id || randomId(),
        title,
        type,
        src,
        category: $("itemCategory").value.trim(),
        description: $("itemDescription").value.trim(),
        sortOrder: Math.max(0, Math.min(9999, Number($("itemOrder").value) || 0)),
        published: $("itemPublished").checked,
        updatedAt: new Date().toISOString(),
        createdAt: previous?.createdAt || new Date().toISOString()
      };
      if (!src) throw new Error("نشانی رسانه خالی است.");
      if (previous) siteData.items = siteData.items.map(entry => entry.id === id ? record : entry);
      else siteData.items.push(record);
      try {
        await writeSiteData(previous ? "Update portfolio item" : "Add portfolio item");
      } catch (error) {
        if (uploadedPath) {
          try { await deleteRepoFile(uploadedPath); } catch { /* best-effort cleanup */ }
        }
        throw error;
      }
      if (selectedFile && previousSrc && previousSrc !== src && /^uploads\/[\w.-]+\./.test(previousSrc)) {
        try {
          const stillUsed = siteData.items.some(entry => entry.id !== record.id && entry.src === previousSrc);
          if (!stillUsed) await deleteRepoFile(previousSrc);
        } catch (error) { toast("نمونه‌کار ذخیره شد؛ پاک‌سازی فایل قبلی انجام نشد: " + error.message, true); }
      }
      renderItems();
      resetEditor();
      toast(previous ? "نمونه‌کار ویرایش شد." : "نمونه‌کار اضافه شد.");
    } catch (error) {
      toast("ذخیره نمونه‌کار انجام نشد: " + error.message, true);
    } finally {
      setBusy(false);
      if ($("uploadProgress").value === 100) setTimeout(hideProgress, 1400);
    }
  }
  async function togglePublish(id) {
    if (busy) return;
    const item = siteData.items.find(entry => entry.id === id);
    if (!item) return;
    const oldValue = item.published;
    item.published = !oldValue;
    setBusy(true);
    try {
      await writeSiteData(item.published ? "Publish portfolio item" : "Unpublish portfolio item");
      renderItems();
      toast(item.published ? "نمونه‌کار منتشر شد." : "نمونه‌کار به پیش‌نویس منتقل شد.");
    } catch (error) {
      item.published = oldValue;
      toast("تغییر وضعیت انجام نشد: " + error.message, true);
    } finally { setBusy(false); }
  }
  async function removeItem(id) {
    if (busy) return;
    const item = siteData.items.find(entry => entry.id === id);
    if (!item || !confirm("این نمونه‌کار از سایت حذف شود؟")) return;
    const previousItems = siteData.items;
    siteData.items = previousItems.filter(entry => entry.id !== id);
    setBusy(true);
    try {
      await writeSiteData("Delete portfolio item");
      renderItems();
      if (item.type !== "link" && item.src && !siteData.items.some(entry => entry.src === item.src)) {
        try { await deleteRepoFile(item.src); }
        catch (error) { toast("محتوا حذف شد، اما فایل رسانه‌ای قدیمی پاک نشد: " + error.message, true); return; }
      }
      toast("نمونه‌کار حذف شد.");
    } catch (error) {
      siteData.items = previousItems;
      toast("حذف انجام نشد: " + error.message, true);
    } finally { setBusy(false); }
  }
  function exportBackup() {
    const blob = new Blob([JSON.stringify(siteData, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "golshifteh-site-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function logout() {
    token = "";
    siteData = null;
    dataSha = "";
    $("dashboard").hidden = true;
    $("loginPanel").hidden = false;
    $("githubToken").value = "";
    resetEditor();
    setLoginMessage("اتصال قطع شد. توکن از حافظه صفحه پاک شد.");
  }

  $("connectForm").addEventListener("submit", connect);
  $("profileForm").addEventListener("submit", saveProfile);
  $("itemForm").addEventListener("submit", saveItem);
  $("itemType").addEventListener("change", updateTypeFields);
  $("itemFile").addEventListener("change", () => showSelectedFile($("itemFile").files[0]));
  $("clearFileButton").addEventListener("click", () => { $("itemFile").value = ""; releasePreview(); });
  $("cancelEditButton").addEventListener("click", resetEditor);
  $("refreshButton").addEventListener("click", async () => {
    if (busy) return;
    setBusy(true);
    try { await refreshAll(); toast("محتوا تازه‌سازی شد."); }
    catch (error) { toast("تازه‌سازی انجام نشد: " + error.message, true); }
    finally { setBusy(false); }
  });
  $("searchItems").addEventListener("input", renderItems);
  $("exportButton").addEventListener("click", exportBackup);
  $("logoutButton").addEventListener("click", logout);
  window.addEventListener("pagehide", () => { token = ""; });
  resetEditor();
})();