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

  const fallbackData = () => ({
    schemaVersion: 1,
    profile: {
      name: "گلشیفته لبافی",
      tagline: "آرایشگر و استایلیست مو",
      bio: "برای دیدن نمونه‌کارها، آشنایی با سبک کار و هماهنگی نوبت، از راه‌های ارتباطی زیر استفاده کنید.",
      phone: "09134049592",
      instagram: "https://www.instagram.com/golshifteh.labafi.hairstylist",
      threads: ""
    },
    items: []
  });
  function toast(message, error = false) {
    const el = $("toast");
    el.textContent = message;
    el.className = "toast show" + (error ? " error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.className = "toast"; }, 4800);
  }
  function setLoginMessage(message, error = false) {
    $("loginNotice").textContent = message;
    $("loginNotice").classList.toggle("error-text", error);
  }
  function safeUrl(value) {
    try {
      const url = new URL(String(value || "").trim());
      return ["https:", "http:"].includes(url.protocol) ? url.href : "";
    } catch { return ""; }
  }
  function encodeBase64Bytes(bytes) {
    let binary = "";
    const chunk = 0x8000;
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
  async function github(path, options = {}) {
    const response = await fetch(API + path, {
      ...options,
      headers: {
        "Accept": "application/vnd.github+json",
        "Authorization": "Bearer " + token,
        "X-GitHub-Api-Version": "2022-11-28",
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(options.headers || {})
      }
    });
    let payload = {};
    try { payload = await response.json(); } catch { /* empty response */ }
    if (!response.ok) {
      const message = payload.message || ("GitHub API error " + response.status);
      throw new Error(message);
    }
    return payload;
  }
  async function readSiteData() {
    const payload = await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(DATA_PATH) + "?ref=" + BRANCH);
    if (!payload.content || !payload.sha) throw new Error("فایل داده سایت قابل خواندن نیست.");
    siteData = JSON.parse(decodeBase64Text(payload.content));
    dataSha = payload.sha;
    if (!siteData || !siteData.profile || !Array.isArray(siteData.items)) throw new Error("ساختار داده سایت معتبر نیست.");
    return siteData;
  }
  async function writeSiteData(message) {
    const current = await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(DATA_PATH) + "?ref=" + BRANCH);
    const latest = JSON.parse(decodeBase64Text(current.content));
    // Keep an up-to-date SHA and avoid silently overwriting a commit made by another editor.
    const expected = dataSha;
    if (expected && current.sha !== expected) {
      siteData = latest;
      dataSha = current.sha;
      throw new Error("محتوای سایت در مخزن تغییر کرده است. تازه‌سازی کنید و دوباره تغییرتان را اعمال کنید.");
    }
    const result = await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(DATA_PATH), {
      method: "PUT",
      body: JSON.stringify({
        message,
        content: encodeTextBase64(JSON.stringify(siteData, null, 2) + "\n"),
        branch: BRANCH,
        sha: current.sha
      })
    });
    dataSha = result.content?.sha || "";
    return result;
  }
  async function commitMedia(file, type) {
    const imageMimes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);
    const videoMimes = new Set(["video/mp4", "video/webm", "video/quicktime"]);
    const allowed = type === "video" ? videoMimes : imageMimes;
    if (!allowed.has(file.type)) throw new Error("فرمت فایل پشتیبانی نمی‌شود.");
    const maxBytes = type === "video" ? 20 * 1024 * 1024 : 8 * 1024 * 1024;
    if (file.size > maxBytes) throw new Error(type === "video" ? "حجم ویدیو باید کمتر از ۲۰ مگابایت باشد." : "حجم تصویر باید کمتر از ۸ مگابایت باشد.");
    const ext = ({
      "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif",
      "image/avif": "avif", "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov"
    })[file.type];
    const clean = String(file.name || "media").normalize("NFKD").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 55) || "media";
    const path = "uploads/" + Date.now() + "-" + crypto.randomUUID() + "-" + clean.replace(/\.[^.]+$/, "") + "." + ext;
    const bytes = new Uint8Array(await file.arrayBuffer());
    await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path), {
      method: "PUT",
      body: JSON.stringify({
        message: "Add portfolio media: " + clean,
        content: encodeBase64Bytes(bytes),
        branch: BRANCH
      })
    });
    return path;
  }
  async function deleteRepoFile(path) {
    if (!/^uploads\/[\w.-]+$/.test(String(path || ""))) return;
    const file = await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path) + "?ref=" + BRANCH);
    await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path), {
      method: "DELETE",
      body: JSON.stringify({
        message: "Remove unused portfolio media",
        sha: file.sha,
        branch: BRANCH
      })
    });
  }
  function setBusy(value) {
    busy = value;
    document.querySelectorAll("button").forEach(button => {
      if (button.id !== "logoutButton") button.disabled = value;
    });
  }
  function fillProfile() {
    const p = siteData.profile;
    $("profileName").value = p.name || "";
    $("profileTagline").value = p.tagline || "";
    $("profileBio").value = p.bio || "";
    $("profilePhone").value = p.phone || "";
    $("profileInstagram").value = p.instagram || "";
    $("profileThreads").value = p.threads || "";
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
    const items = [...siteData.items].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
    const filtered = items.filter(item => [item.title, item.category, item.description].join(" ").toLocaleLowerCase().includes(search));
    if (!filtered.length) {
      const p = document.createElement("p");
      p.className = "muted empty-list";
      p.textContent = search ? "موردی با این عبارت پیدا نشد." : "هنوز نمونه‌کاری اضافه نشده است.";
      list.append(p);
      return;
    }
    for (const item of filtered) {
      const row = document.createElement("article");
      row.className = "item-row";
      const thumb = document.createElement("div");
      thumb.className = "item-thumb";
      if (item.type === "image" && /^uploads\/[\w.-]+$/.test(item.src || "")) {
        const img = document.createElement("img");
        img.src = "./" + item.src;
        img.alt = "";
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
    $("editorHeading").textContent = "افزودن نمونه‌کار جدید";
    $("saveItemButton").innerHTML = 'ذخیره نمونه‌کار <i class="fa-solid fa-plus"></i>';
    $("cancelEditButton").hidden = true;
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
    $("editorHeading").textContent = "ویرایش نمونه‌کار";
    $("saveItemButton").innerHTML = 'ذخیره تغییرات <i class="fa-solid fa-check"></i>';
    $("cancelEditButton").hidden = false;
    $("itemTitle").focus();
    window.scrollTo({ top: $("itemForm").getBoundingClientRect().top + window.scrollY - 90, behavior: "smooth" });
  }
  function updateTypeFields() {
    const isLink = $("itemType").value === "link";
    $("linkField").hidden = !isLink;
    $("uploadField").hidden = isLink;
    $("itemUrl").required = isLink;
    $("itemFile").required = !isLink && !$("itemId").value;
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
      toast("اتصال برقرار شد. توکن فقط در حافظه همین صفحه است.");
    } catch (error) {
      token = "";
      setLoginMessage("اتصال برقرار نشد: " + error.message + " — مجوز Contents: Read and write را بررسی کنید.", true);
    } finally {
      $("connectButton").disabled = false;
      $("connectButton").innerHTML = '<i class="fa-solid fa-lock"></i> اتصال و ورود';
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
    siteData.profile = {
      name: $("profileName").value.trim(),
      tagline: $("profileTagline").value.trim(),
      bio: $("profileBio").value.trim(),
      phone: $("profilePhone").value.trim(),
      instagram,
      threads
    };
    setBusy(true);
    try {
      await writeSiteData("Update website profile and contact links");
      toast("اطلاعات پروفایل ذخیره شد.");
    } catch (error) { toast("ذخیره پروفایل انجام نشد: " + error.message, true); }
    finally { setBusy(false); }
  }
  async function saveItem(event) {
    event.preventDefault();
    if (busy) return;
    const id = $("itemId").value;
    const previous = siteData.items.find(entry => entry.id === id);
    const type = $("itemType").value;
    const file = $("itemFile").files[0];
    const title = $("itemTitle").value.trim();
    if (!title) { toast("عنوان نمونه‌کار را وارد کنید.", true); return; }
    const linkInput = $("itemUrl").value.trim();
    const link = safeUrl(linkInput);
    if (type === "link" && (!link || linkInput !== link)) {
      toast("لینک باید یک آدرس معتبر HTTP یا HTTPS باشد.", true);
      return;
    }
    if (type !== "link" && !file && (!previous || previous.type !== type)) {
      toast("یک فایل انتخاب کنید.", true);
      return;
    }
    const previousSrc = previous?.src || "";
    setBusy(true);
    try {
      let src = type === "link" ? link : previousSrc;
      if (file) src = await commitMedia(file, type);
      const record = {
        id: previous?.id || crypto.randomUUID(),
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
      await writeSiteData(previous ? "Update portfolio item" : "Add portfolio item");
      if (file && previousSrc && previousSrc !== src && /^uploads\/[\w.-]+$/.test(previousSrc)) {
        try { await deleteRepoFile(previousSrc); } catch (e) { toast("نمونه‌کار ذخیره شد؛ پاک‌سازی فایل قبلی انجام نشد: " + e.message, true); }
      }
      renderItems();
      resetEditor();
      toast(previous ? "نمونه‌کار ویرایش شد." : "نمونه‌کار اضافه شد.");
    } catch (error) {
      toast("ذخیره نمونه‌کار انجام نشد: " + error.message, true);
    } finally { setBusy(false); }
  }
  async function togglePublish(id) {
    if (busy) return;
    const item = siteData.items.find(entry => entry.id === id);
    if (!item) return;
    item.published = !item.published;
    setBusy(true);
    try { await writeSiteData(item.published ? "Publish portfolio item" : "Unpublish portfolio item"); renderItems(); toast(item.published ? "نمونه‌کار منتشر شد." : "نمونه‌کار به پیش‌نویس منتقل شد."); }
    catch (error) { item.published = !item.published; toast("تغییر وضعیت انجام نشد: " + error.message, true); }
    finally { setBusy(false); }
  }
  async function removeItem(id) {
    if (busy) return;
    const item = siteData.items.find(entry => entry.id === id);
    if (!item || !confirm("این نمونه‌کار از سایت حذف شود؟")) return;
    const old = siteData.items;
    siteData.items = old.filter(entry => entry.id !== id);
    setBusy(true);
    try {
      await writeSiteData("Delete portfolio item");
      renderItems();
      if (item.type !== "link" && /^uploads\/[\w.-]+$/.test(item.src || "")) {
        try { await deleteRepoFile(item.src); }
        catch (error) { toast("محتوا حذف شد، اما فایل رسانه‌ای قدیمی پاک نشد: " + error.message, true); return; }
      }
      toast("نمونه‌کار حذف شد.");
    } catch (error) {
      siteData.items = old;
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
    URL.revokeObjectURL(url);
    toast("فایل پشتیبان آماده شد.");
  }
  function logout() {
    token = "";
    siteData = null;
    dataSha = "";
    $("dashboard").hidden = true;
    $("loginPanel").hidden = false;
    $("githubToken").value = "";
    setLoginMessage("اتصال قطع شد. توکن از حافظه صفحه پاک شد.");
    resetEditor();
  }
  $("connectForm").addEventListener("submit", connect);
  $("profileForm").addEventListener("submit", saveProfile);
  $("itemForm").addEventListener("submit", saveItem);
  $("itemType").addEventListener("change", updateTypeFields);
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
})();
