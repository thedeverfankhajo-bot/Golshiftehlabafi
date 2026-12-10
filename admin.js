(() => {
  "use strict";

  const OWNER = "thedeverfankhajo-bot";
  const REPO = "Golshiftehlabafi";
  const BRANCH = "main";
  const DATA_PATH = "data/site.json";
  const API = "https://api.github.com";
  const $ = id => document.getElementById(id);

  let token = "";
  let authIdleTimer = 0;
  const AUTH_IDLE_MS = 15 * 60 * 1000;
  let siteData = null;
  let dataSha = "";
  let busy = false;
  let toastTimer = 0;
  let previewUrl = "";
  let selectedFileSnapshot = null;
  let selectedFileSnapshotPromise = Promise.resolve(null);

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

  function refreshAuthIdle() {
    if (!token) return;
    clearTimeout(authIdleTimer);
    authIdleTimer = window.setTimeout(() => {
      logout();
      toast("به دلیل ۱۵ دقیقه عدم فعالیت، اتصال پنل به‌صورت خودکار قطع شد.");
    }, AUTH_IDLE_MS);
  }

  function toast(message, error = false) {
    const node = $("toast");
    node.textContent = message;
    node.className = "toast show" + (error ? " error" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { node.className = "toast"; }, 6500);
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
      return url.protocol === "https:" && url.hostname && !url.username && !url.password ? url.href : "";
    } catch {
      return "";
    }
  }

  function apiPath(path) {
    return path.split("/").map(encodeURIComponent).join("/");
  }

  function readBlobAsArrayBuffer(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result instanceof ArrayBuffer) resolve(reader.result);
        else reject(new Error("محتوای رسانه به حافظه مرورگر منتقل نشد."));
      };
      reader.onerror = () => reject(new Error("مرورگر اجازه خواندن محتوای فایل را نداد. فایل را از حافظه داخلی گوشی انتخاب کنید، نه پیش‌نمایش موقت برنامه دیگر."));
      reader.onabort = () => reject(new Error("خواندن فایل لغو شد."));
      reader.readAsArrayBuffer(blob);
    });
  }

  function encodeBase64Bytes(bytes) {
    let binary = "";
    const chunkSize = 0x4000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(offset, Math.min(offset + chunkSize, bytes.length)));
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

  function apiError(status, message, headers) {
    const detail = String(message || "").slice(0, 260);
    if (status === 403) {
      const remaining = headers?.get("X-RateLimit-Remaining");
      const reset = Number(headers?.get("X-RateLimit-Reset") || 0);
      const rateLimited = remaining === "0" ||
        /rate limit|secondary rate limit|abuse detection/i.test(detail);
      if (rateLimited) {
        const wait = reset > 0 ? Math.max(1, reset - Math.floor(Date.now() / 1000)) : 60;
        return "محدودیت درخواست GitHub فعال شده است؛ حدود " + wait +
          " ثانیه صبر کنید و دوباره تلاش کنید. جزئیات: " + detail;
      }
      return "GitHub نوشتن در مخزن را رد کرد. توکن فعلی باید Fine-grained و فقط برای همین مخزن باشد و مجوز Contents روی Read and write تنظیم شده باشد. " +
        (detail ? "پاسخ GitHub: " + detail : "توکن ممکن است فقط دسترسی خواندن داشته باشد یا منقضی شده باشد.");
    }
    const errors = {
      401: "توکن نامعتبر یا منقضی شده است. یک توکن جدید بسازید.",
      404: "مخزن یا فایل پیدا نشد. نام مخزن و دسترسی توکن را بررسی کنید.",
      409: "محتوای مخزن هم‌زمان تغییر کرده است. تازه‌سازی کنید و دوباره تلاش کنید.",
      413: "درخواست برای GitHub بیش از حد بزرگ است. حجم رسانه را کاهش دهید.",
      422: "GitHub فایل را نپذیرفت. مسیر، اندازه یا ساختار درخواست را بررسی کنید.",
      429: "محدودیت موقت درخواست GitHub فعال شده است. کمی بعد دوباره تلاش کنید."
    };
    return errors[status] || detail || ("خطای GitHub با کد " + status);
  }

  async function github(path, options = {}) {
    let response;
    try {
      response = await fetch(API + path, {
        ...options,
        cache: "no-store",
        credentials: "omit",
        redirect: "error",
        headers: {
          "Accept": "application/vnd.github+json",
          "Authorization": "Bearer " + token,
          "X-GitHub-Api-Version": "2022-11-28",
          ...(options.body ? { "Content-Type": "application/json" } : {}),
          ...(options.headers || {})
        }
      });
    } catch {
      throw new Error("ارتباط با api.github.com برقرار نشد. اینترنت، VPN یا محدودیت شبکه را بررسی کنید.");
    }

    let payload = {};
    try { payload = await response.json(); } catch { /* پاسخ بدون بدنه JSON */ }
    if (!response.ok) {
      const error = new Error(apiError(response.status, payload.message, response.headers));
      error.status = response.status;
      throw error;
    }
    return payload;
  }

  // XHR is used only for media upload because fetch does not expose upload progress.
  function githubUpload(path, payload, onProgress) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", API + path, true);
      xhr.withCredentials = false;
      xhr.timeout = 120000;
      xhr.setRequestHeader("Accept", "application/vnd.github+json");
      xhr.setRequestHeader("Authorization", "Bearer " + token);
      xhr.setRequestHeader("X-GitHub-Api-Version", "2022-11-28");
      xhr.setRequestHeader("Content-Type", "application/json");

      xhr.upload.addEventListener("progress", event => {
        if (event.lengthComputable && typeof onProgress === "function") {
          onProgress(event.loaded / event.total);
        }
      });

      xhr.onload = () => {
        let response = {};
        try { response = JSON.parse(xhr.responseText || "{}"); } catch { /* پاسخ غیر JSON */ }
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(response);
          return;
        }
        const error = new Error(apiError(xhr.status, response.message, { get: name => xhr.getResponseHeader(name) }));
        error.status = xhr.status;
        reject(error);
      };
      xhr.onerror = () => reject(new Error("ارتباط هنگام آپلود قطع شد. اتصال اینترنت را بررسی کنید."));
      xhr.ontimeout = () => reject(new Error("زمان آپلود تمام شد. فایل کوچک‌تر یا اتصال پایدارتر را امتحان کنید."));
      xhr.onabort = () => reject(new Error("آپلود لغو شد."));
      xhr.send(JSON.stringify(payload));
    });
  }

  async function getFile(path) {
    return github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path) + "?ref=" + BRANCH);
  }

  function normalizeSiteData(parsed, sha) {
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed) ||
        parsed.schemaVersion !== 1 || !parsed.profile || typeof parsed.profile !== "object" ||
        Array.isArray(parsed.profile) || !Array.isArray(parsed.items) || parsed.items.length > 500) {
      throw new Error("ساختار فایل data/site.json معتبر نیست یا نسخه پشتیبانی نمی‌شود.");
    }
    for (const field of ["name", "tagline", "bio", "phone", "instagram", "threads", "seoTitle", "seoDescription"]) {
      if (parsed.profile[field] != null && typeof parsed.profile[field] !== "string") {
        throw new Error("فیلد پروفایل «" + field + "» باید متن باشد.");
      }
    }
    if (parsed.profile.services != null &&
        (!Array.isArray(parsed.profile.services) || parsed.profile.services.length > 12 ||
         parsed.profile.services.some(value => typeof value !== "string"))) {
      throw new Error("فهرست خدمات معتبر نیست.");
    }
    const ids = new Set();
    parsed.items.forEach((item, index) => {
      const label = "نمونه‌کار شماره " + (index + 1);
      if (!item || typeof item !== "object" || Array.isArray(item) ||
          typeof item.id !== "string" || !item.id.trim() || ids.has(item.id)) {
        throw new Error(label + ": شناسه نامعتبر یا تکراری است.");
      }
      ids.add(item.id);
      if (!["image", "video", "link"].includes(item.type) ||
          typeof item.title !== "string" || item.title.length > 200 ||
          typeof item.src !== "string" || typeof item.published !== "boolean" ||
          !Number.isFinite(Number(item.sortOrder)) || Number(item.sortOrder) < 0) {
        throw new Error(label + ": ساختار اصلی معتبر نیست.");
      }
      const imagePath = /^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif)$/i;
      const videoPath = /^uploads\/[\w.-]+\.(?:mp4|webm|mov)$/i;
      if ((item.type === "image" && !imagePath.test(item.src)) ||
          (item.type === "video" && !videoPath.test(item.src)) ||
          (item.type === "link" && !safeUrl(item.src))) {
        throw new Error(label + ": مسیر رسانه یا پیوند معتبر نیست.");
      }
      for (const field of ["category", "description"]) {
        if (item[field] != null && typeof item[field] !== "string") {
          throw new Error(label + ": فیلد " + field + " باید متن باشد.");
        }
      }
    });
    parsed.profile = { ...DEFAULT_PROFILE, ...parsed.profile };
    siteData = parsed;
    dataSha = sha;
    return siteData;
  }

  async function readSiteData() {
    const payload = await getFile(DATA_PATH);
    if (!payload?.sha || typeof payload.content !== "string" || !payload.content.trim()) {
      throw new Error("فایل data/site.json خالی یا غیرقابل خواندن است.");
    }
    return normalizeSiteData(JSON.parse(decodeBase64Text(payload.content)), payload.sha);
  }

  function conflictError() {
    const error = new Error("فایل سایت در یک نشست دیگر تغییر کرده است. اطلاعات تازه بارگیری شد؛ تغییر موردنظر را دوباره اعمال کنید.");
    error.code = "CONFLICT";
    return error;
  }

  function adoptLatest(payload) {
    const latest = JSON.parse(decodeBase64Text(payload.content || ""));
    normalizeSiteData(latest, payload.sha);
    if (!$("dashboard").hidden) {
      fillProfile();
      renderItems();
    }
  }

  async function writeSiteData(message) {
    // Keep crawler-facing sitemap lastmod metadata aligned with every content edit.
    siteData.updatedAt = new Date().toISOString();
    const current = await getFile(DATA_PATH);

    if (dataSha && current.sha !== dataSha) {
      adoptLatest(current);
      throw conflictError();
    }

    const desiredText = JSON.stringify(siteData, null, 2) + "\n";
    const body = {
      message,
      content: encodeTextBase64(desiredText),
      branch: BRANCH,
      sha: current.sha
    };

    try {
      const result = await github(
        "/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(DATA_PATH),
        { method: "PUT", body: JSON.stringify(body) }
      );
      if (!result.content?.sha) throw new Error("GitHub تغییرات را تأیید نکرد.");
      dataSha = result.content.sha;
      return result;
    } catch (writeError) {
      // A network interruption can happen after GitHub has committed the update.
      // Read the file back before reporting failure or deleting the uploaded media.
      let latest;
      try {
        latest = await getFile(DATA_PATH);
        const latestText = decodeBase64Text(latest.content || "");
        if (latestText === desiredText) {
          dataSha = latest.sha;
          return { content: { sha: latest.sha }, verifiedAfterRetry: true };
        }
        if (latest.sha !== current.sha) {
          adoptLatest(latest);
          throw conflictError();
        }
      } catch (verifyError) {
        if (verifyError?.code === "CONFLICT") throw verifyError;
        // A failed read-back leaves the write outcome unknown. Never delete media
        // that may already be referenced by a successfully committed JSON update.
        if (!writeError.status) {
          const ambiguous = new Error("پاسخ ذخیره‌سازی نامشخص است؛ ممکن است GitHub تغییر را ثبت کرده باشد. برای جلوگیری از حذف رسانهٔ سالم، فایل جدید حفظ شد. ابتدا تازه‌سازی کنید.");
          ambiguous.code = "AMBIGUOUS";
          throw ambiguous;
        }
      }
      throw writeError;
    }
  }

  function extensionOf(file) {
    return (String(file?.name || "").split(".").pop() || "").toLowerCase();
  }

  function detectedMime(file) {
    const declared = String(file?.type || "").toLowerCase().trim();
    const generic = !declared || declared === "application/octet-stream" ||
      declared === "binary/octet-stream" || declared === "application/x-unknown";
    if (!generic) return declared;

    const byExtension = {
      jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png",
      webp: "image/webp", gif: "image/gif", avif: "image/avif",
      heic: "image/heic", heif: "image/heif",
      mp4: "video/mp4", m4v: "video/mp4", webm: "video/webm",
      mov: "video/quicktime"
    };
    return byExtension[extensionOf(file)] || declared;
  }

  async function hasFileSignature(file, type) {
    const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
    if (type === "gif") {
      const header = new TextDecoder().decode(bytes.slice(0, 6));
      return header === "GIF87a" || header === "GIF89a";
    }
    if (type === "webm") return bytes.length >= 4 && bytes[0] === 0x1A && bytes[1] === 0x45 && bytes[2] === 0xDF && bytes[3] === 0xA3;
    if (type === "mp4" || type === "mov") {
      return bytes.length >= 8 && new TextDecoder().decode(bytes.slice(4, 8)) === "ftyp";
    }
    return true;
  }

  function loadImageFromSource(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      // Install handlers before setting src: cached/local Android images may
      // complete immediately, otherwise the load event can be missed.
      image.onload = () => {
        if (image.naturalWidth > 0 && image.naturalHeight > 0) resolve(image);
        else reject(new Error("تصویر باز شد اما ابعاد قابل خواندن ندارد."));
      };
      image.onerror = () => reject(new Error("مرورگر نتوانست دادهٔ تصویر را رمزگشایی کند."));
      image.src = source;
      if (image.complete && image.naturalWidth > 0 && image.naturalHeight > 0) {
        resolve(image);
      }
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("خواندن فایل تصویر ناموفق بود."));
      reader.onerror = () => reject(new Error("خواندن فایل تصویر از حافظه گوشی ناموفق بود."));
      reader.onabort = () => reject(new Error("خواندن فایل تصویر لغو شد."));
      reader.readAsDataURL(file);
    });
  }

  async function decodeImageFile(file) {
    if (typeof createImageBitmap === "function") {
      try {
        const bitmap = await createImageBitmap(file);
        return {
          image: bitmap,
          release() { if (typeof bitmap.close === "function") bitmap.close(); }
        };
      } catch {
        // Some mobile browser / camera file providers do not support
        // createImageBitmap for every JPEG encoding. Continue with Image().
      }
    }

    let objectUrl = "";
    try {
      objectUrl = URL.createObjectURL(file);
      const image = await loadImageFromSource(objectUrl);
      return {
        image,
        release() {
          if (objectUrl) URL.revokeObjectURL(objectUrl);
          objectUrl = "";
        }
      };
    } catch (objectUrlError) {
      if (objectUrl) URL.revokeObjectURL(objectUrl);

      // FileReader data URL fallback helps with Android document/gallery
      // providers that return an unusual Blob URL implementation.
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const image = await loadImageFromSource(dataUrl);
        return { image, release() {} };
      } catch {
        const mime = detectedMime(file);
        if (mime === "image/heic" || mime === "image/heif" ||
            /\.(heic|heif)$/i.test(String(file.name || ""))) {
          throw new Error("مرورگر این فرمت HEIC/HEIF را پشتیبانی نمی‌کند. عکس را از گالری گوشی به‌صورت JPG یا PNG خروجی بگیرید.");
        }
        throw new Error("مرورگر نتوانست عکس را برای فشرده‌سازی باز کند. پیش‌نمایش فایل ممکن است نمایش داده شود، اما رمزگشایی آن در Canvas شکست خورده است. یک نسخه JPG/PNG دیگر از گالری انتخاب کنید.");
      }
    }
  }

  function canvasBlob(canvas, mime, quality) {
    return new Promise((resolve, reject) => {
      canvas.toBlob(
        blob => blob ? resolve(blob) : reject(new Error("تبدیل تصویر ناموفق بود.")),
        mime,
        quality
      );
    });
  }

  async function sniffImageMime(file) {
    const bytes = new Uint8Array(await readBlobAsArrayBuffer(file.slice(0, 32)));
    const ascii = (from, to) => String.fromCharCode(...bytes.slice(from, to));

    // Verify the binary signature instead of trusting the browser's MIME label
    // or Android's often unusual gallery filename.
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return "image/jpeg";
    }
    if (bytes.length >= 8 &&
        bytes[0] === 0x89 && ascii(1, 4) === "PNG" &&
        bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) {
      return "image/png";
    }
    if (bytes.length >= 12 && (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a")) {
      return "image/gif";
    }
    if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") {
      return "image/webp";
    }
    if (bytes.length >= 12 && ascii(4, 8) === "ftyp") {
      const brand = ascii(8, 12);
      if (["avif", "avis"].includes(brand)) return "image/avif";
      if (["heic", "heix", "hevc", "hevx", "mif1", "msf1"].includes(brand)) return "image/heic";
    }
    return "";
  }

  async function makeOriginalImageFile(file, mime) {
    const extensionByMime = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
      "image/avif": "avif",
      "image/gif": "gif"
    };
    const extension = extensionByMime[mime];
    if (!extension) throw new Error("فرمت واقعی عکس قابل تشخیص نیست.");
    const baseName = String(file.name || "portfolio")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 45) || "portfolio";

    // Copy bytes into a fresh browser-owned Blob. Wrapping the original Android
    // File in new File([file]) keeps the external file reference alive and can
    // later throw NotReadableError while uploadMedia calls arrayBuffer().
    const bytes = await readBlobAsArrayBuffer(file);
    const copiedBlob = new Blob([bytes], { type: mime });
    return new File([copiedBlob], baseName + "." + extension, {
      type: mime,
      lastModified: file.lastModified || Date.now()
    });
  }
  async function copyImageThroughCanvas(file, mime, resize) {
    const decoded = await decodeImageFile(file);
    try {
      const source = decoded.image;
      const width = source.width || source.naturalWidth;
      const height = source.height || source.naturalHeight;
      if (!width || !height) throw new Error("ابعاد عکس برای ذخیره قابل خواندن نیست.");

      const scale = resize
        ? Math.min(1, 1920 / Math.max(width, height))
        : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const context = canvas.getContext("2d", { alpha: mime !== "image/jpeg" });
      if (!context) throw new Error("Canvas در این مرورگر در دسترس نیست.");

      if (mime === "image/jpeg") {
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
      context.drawImage(source, 0, 0, canvas.width, canvas.height);

      const outputMime = mime === "image/png" ? "image/png" :
        mime === "image/webp" ? "image/webp" : "image/jpeg";
      let blob = await canvasBlob(
        canvas,
        outputMime,
        outputMime === "image/jpeg" ? 0.92 : undefined
      );

      // Some old Android browsers ignore WebP and return PNG/JPEG instead.
      if (!blob.type || blob.size === 0) {
        blob = await canvasBlob(canvas, "image/jpeg", 0.9);
      }
      if (!blob.size) throw new Error("مرورگر نتوانست نسخه مستقل عکس بسازد.");

      const ext = blob.type === "image/png" ? "png" :
        blob.type === "image/webp" ? "webp" : "jpg";
      const base = String(file.name || "portfolio")
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9._-]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 45) || "portfolio";
      return new File([blob], base + "." + ext, {
        type: blob.type,
        lastModified: Date.now()
      });
    } finally {
      decoded.release();
    }
  }

  async function prepareImage(file) {
    if (!file || !file.size) throw new Error("فایل عکس خالی است.");
    if (file.size > 40 * 1024 * 1024) throw new Error("حجم عکس اصلی بیشتر از ۴۰ مگابایت است.");

    const signatureMime = await sniffImageMime(file);
    const declaredMime = detectedMime(file);
    const mime = signatureMime || declaredMime;

    if (!mime.startsWith("image/")) {
      throw new Error("فرمت واقعی فایل عکس تشخیص داده نشد. یک عکس JPG، PNG یا WebP از گالری انتخاب کنید.");
    }
    if (signatureMime && declaredMime.startsWith("image/") &&
        declaredMime !== signatureMime && !(signatureMime === "image/heic" && declaredMime === "image/heif")) {
      // Prefer the binary signature; Android providers sometimes set the wrong
      // or generic MIME type for a perfectly valid photo.
    }

    if (mime === "image/gif") {
      if (!signatureMime) throw new Error("امضای فایل GIF معتبر نیست.");
      if (file.size > 2.5 * 1024 * 1024) {
        throw new Error("برای حفظ انیمیشن GIF، حجم آن باید کمتر از ۲٫۵ مگابایت باشد.");
      }
      return { file: await makeOriginalImageFile(file, mime), label: "GIF متحرک؛ کپی امن در حافظه مرورگر" };
    }

    if (mime === "image/heic" || mime === "image/heif") {
      throw new Error("این فایل HEIC/HEIF است و مرورگر فعلی نمی‌تواند آن را به‌صورت مطمئن تبدیل کند. از گالری گوشی نسخه JPG انتخاب کنید.");
    }

    // Small, signature-verified images do not need Canvas at all. This is
    // especially important for Android gallery files around 100–500 KB.
    // Uploading the original also preserves their original quality.
    if (signatureMime && file.size <= 1024 * 1024) {
      // The picker File was already snapshotted into browser-owned memory
      // immediately on selection. Copy its bytes directly; no image decoder,
      // Canvas, or object URL is needed for small JPEG/PNG/WebP files.
      const copied = await makeOriginalImageFile(file, mime);
      return { file: copied, label: "عکس کوچک؛ کپی مستقیم و امن، بدون Canvas" };
    }

    let decoded;
    try {
      decoded = await decodeImageFile(file);
    } catch (error) {
      // If a valid small/medium photo cannot be decoded by a mobile Canvas,
      // upload the verified original rather than rejecting a usable picture.
      if (signatureMime && file.size <= 4 * 1024 * 1024) {
        return {
          file: await copyImageThroughCanvas(file, mime, false),
          label: "نسخه مستقل؛ فشرده‌سازی پیشرفته در این مرورگر در دسترس نبود"
        };
      }
      throw error;
    }

    const source = decoded.image;
    try {
      const width = source.width || source.naturalWidth;
      const height = source.height || source.naturalHeight;
      if (!width || !height) throw new Error("ابعاد تصویر قابل خواندن نیست.");

      const maxSide = 1920;
      const scale = Math.min(1, maxSide / Math.max(width, height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));

      const ctx = canvas.getContext("2d", { alpha: true });
      if (!ctx) {
        if (signatureMime && file.size <= 4 * 1024 * 1024) {
          return { file: await copyImageThroughCanvas(file, mime, false), label: "نسخه مستقل؛ Canvas کامل در دسترس نبود" };
        }
        throw new Error("امکان پردازش تصویر در این مرورگر وجود ندارد.");
      }
      ctx.drawImage(source, 0, 0, canvas.width, canvas.height);

      let blob = await canvasBlob(canvas, "image/webp", 0.82);
      if (blob.type === "image/webp" && blob.size <= 4 * 1024 * 1024) {
        return makeOptimizedFile(blob, file);
      }
      if (blob.type === "image/png" && blob.size <= 4 * 1024 * 1024) {
        return makeOptimizedFile(blob, file);
      }

      const jpegCanvas = document.createElement("canvas");
      jpegCanvas.width = canvas.width;
      jpegCanvas.height = canvas.height;
      const jpegContext = jpegCanvas.getContext("2d", { alpha: false });
      if (!jpegContext) throw new Error("امکان آماده‌سازی نسخه JPG وجود ندارد.");
      jpegContext.fillStyle = "#ffffff";
      jpegContext.fillRect(0, 0, jpegCanvas.width, jpegCanvas.height);
      jpegContext.drawImage(canvas, 0, 0);

      blob = await canvasBlob(jpegCanvas, "image/jpeg", 0.78);
      if (blob.type !== "image/jpeg" || blob.size > 4 * 1024 * 1024) {
        blob = await canvasBlob(jpegCanvas, "image/jpeg", 0.66);
      }
      if (blob.type !== "image/jpeg" || blob.size > 4 * 1024 * 1024) {
        if (signatureMime && file.size <= 4 * 1024 * 1024) {
          return { file: await copyImageThroughCanvas(file, mime, false), label: "نسخه مستقل؛ خروجی فشرده در دسترس نبود" };
        }
        throw new Error("پس از فشرده‌سازی، عکس هنوز بزرگ است. تصویر دیگری با کیفیت/ابعاد کمتر انتخاب کنید.");
      }
      return makeOptimizedFile(blob, file);
    } catch (error) {
      if (signatureMime && file.size <= 4 * 1024 * 1024) {
        return {
          file: await copyImageThroughCanvas(file, mime, false),
          label: "نسخه مستقل؛ پردازش پیشرفته با خطا مواجه شد"
        };
      }
      throw error;
    } finally {
      decoded.release();
    }
  }

  function makeOptimizedFile(blob, original) {
    const mime = blob.type;
    const extension = mime === "image/webp" ? "webp" : mime === "image/png" ? "png" : "jpg";
    const name = String(original.name || "portfolio")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 45) || "portfolio";
    const file = new File([blob], name + "." + extension, { type: mime, lastModified: Date.now() });
    const reduction = Math.max(0, Math.round((1 - file.size / Math.max(1, original.size)) * 100));
    return { file, label: reduction + "٪ کاهش حجم" };
  }

  function secureId() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");
  }

  function formatSize(bytes) {
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  async function deleteRepoFile(path) {
    if (!/^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif|mp4|webm|mov)$/i.test(String(path || ""))) return;
    let file;
    try { file = await getFile(path); }
    catch (error) {
      if (error.status === 404) return; // It was already removed.
      throw error;
    }
    await github("/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path), {
      method: "DELETE",
      body: JSON.stringify({
        message: "Remove unused portfolio media",
        sha: file.sha,
        branch: BRANCH
      })
    });
  }

  async function commitMedia(file, type) {
    let uploadFile = file;

    if (type === "image") {
      setProgress(3, "در حال آماده‌سازی و فشرده‌سازی عکس...");
      const optimized = await prepareImage(file);
      uploadFile = optimized.file;
      $("selectedFileInfo").textContent =
        formatSize(file.size) + " ← " + formatSize(uploadFile.size) + " · " + optimized.label;
    } else {
      const mime = detectedMime(file);
      const kindByMime = {
        "video/mp4": "mp4",
        "video/webm": "webm",
        "video/quicktime": "mov"
      };
      const kind = kindByMime[mime];
      if (!kind) {
        throw new Error("فرمت ویدیو پشتیبانی نمی‌شود. از MP4، WebM یا MOV استفاده کنید.");
      }
      if (!file.size) throw new Error("فایل ویدیو خالی است.");
      if (file.size > 10 * 1024 * 1024) throw new Error("حجم ویدیو باید کمتر از ۱۰ مگابایت باشد.");
      if (!(await hasFileSignature(file, kind === "mov" ? "mov" : kind))) {
        throw new Error("ساختار فایل ویدیو معتبر نیست. فایل اصلی MP4، WebM یا MOV را انتخاب کنید.");
      }
    }

    const mime = detectedMime(uploadFile);
    const extensions = {
      "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
      "image/gif": "gif", "image/avif": "avif",
      "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov"
    };
    const extension = extensions[mime];
    if (!extension) throw new Error("نوع فایل نهایی قابل ارسال به مخزن نیست.");
    if (uploadFile.size > 4 * 1024 * 1024 && type === "image" && mime !== "image/gif") {
      throw new Error("حجم عکس آماده‌شده از ۴ مگابایت بیشتر است.");
    }
    if (uploadFile.size > 10 * 1024 * 1024) {
      throw new Error("حجم فایل آماده‌شده از ۱۰ مگابایت بیشتر است.");
    }

    const clean = String(uploadFile.name || "portfolio")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9._-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 45) || "portfolio";
    const path = "uploads/" + secureId() + "-" + clean + "." + extension;
    let bytes;
    try {
      bytes = new Uint8Array(await readBlobAsArrayBuffer(uploadFile));
    } catch (error) {
      throw new Error("فایل آماده شد اما مرورگر نتوانست نسخهٔ مستقل آن را بخواند: " + error.message);
    }
    if (!bytes.length) throw new Error("فایل انتخاب‌شده خالی است.");

    const body = {
      message: "Add portfolio media: " + clean,
      content: encodeBase64Bytes(bytes),
      branch: BRANCH
    };

    setProgress(10, "فایل آماده شد؛ در حال اتصال به GitHub...");
    try {
      const result = await githubUpload(
        "/repos/" + OWNER + "/" + REPO + "/contents/" + apiPath(path),
        body,
        fraction => setProgress(10 + fraction * 85, "در حال آپلود فایل به GitHub...")
      );
      if (!result.content?.path) throw new Error("GitHub ایجاد فایل را تأیید نکرد.");
      setProgress(100, "آپلود کامل شد؛ در حال ثبت نمونه‌کار...");
      return path;
    } catch (error) {
      // A connection can drop after GitHub has accepted the PUT. Check whether
      // the unique path exists and remove it so failed uploads do not litter the repo.
      try { await deleteRepoFile(path); } catch { /* Best effort only. */ }
      throw error;
    }
  }

  function setBusy(value) {
    busy = value;
    document.querySelectorAll(
      "#profileForm input, #profileForm textarea, #profileForm button, " +
      "#itemForm input, #itemForm textarea, #itemForm select, #itemForm button, " +
      "#itemsList button, #refreshButton, #exportButton"
    ).forEach(control => { control.disabled = value; });
    $("logoutButton").disabled = value;
  }

  function fillProfile() {
    const profile = siteData.profile;
    $("profileName").value = profile.name || "";
    $("profileTagline").value = profile.tagline || "";
    $("profileBio").value = profile.bio || "";
    $("profilePhone").value = profile.phone || "";
    $("profileInstagram").value = profile.instagram || "";
    $("profileThreads").value = profile.threads || "";
    $("profileServices").value = Array.isArray(profile.services) ? profile.services.join("\n") : "";
    $("profileSeoTitle").value = profile.seoTitle || "";
    $("profileSeoDescription").value = profile.seoDescription || "";
  }

  function updateStats() {
    const all = siteData.items;
    $("totalCount").textContent = all.length.toLocaleString("fa-IR");
    $("publishedCount").textContent = all.filter(item => item.published === true).length.toLocaleString("fa-IR");
    $("draftCount").textContent = all.filter(item => item.published !== true).length.toLocaleString("fa-IR");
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
      const message = document.createElement("p");
      message.className = "muted empty-list";
      message.textContent = search ? "موردی با این عبارت پیدا نشد." : "هنوز نمونه‌کاری اضافه نشده است.";
      list.append(message);
      return;
    }

    filtered.forEach(item => {
      const row = document.createElement("article");
      row.className = "item-row";

      const thumb = document.createElement("div");
      thumb.className = "item-thumb";
      if (item.type === "image" && /^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif)$/i.test(item.src || "")) {
        const image = document.createElement("img");
        image.src = "./" + item.src;
        image.alt = "";
        image.loading = "lazy";
        thumb.append(image);
      } else {
        const icon = document.createElement("i");
        icon.className = item.type === "video"
          ? "fa-solid fa-circle-play"
          : item.type === "link" ? "fa-solid fa-link" : "fa-regular fa-image";
        thumb.append(icon);
      }

      const info = document.createElement("div");
      info.className = "item-info";
      const title = document.createElement("strong");
      title.textContent = item.title || "بدون عنوان";
      const details = document.createElement("small");
      details.textContent = [
        item.category || "بدون دسته‌بندی",
        item.type === "image" ? "تصویر" : item.type === "video" ? "ویدیو" : "لینک"
      ].join(" · ");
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
      publish.innerHTML = item.published
        ? '<i class="fa-solid fa-eye-slash"></i>'
        : '<i class="fa-solid fa-eye"></i>';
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
    $("selectedFileInfo").textContent =
      formatSize(file.size) + " · " + (detectedMime(file) || "نوع ناشناخته");

    if (detectedMime(file).startsWith("image/")) {
      previewUrl = URL.createObjectURL(file);
      $("previewImage").src = previewUrl;
      $("previewImage").hidden = false;
      $("previewImage").onerror = () => {
        $("previewImage").hidden = true;
        $("selectedFileInfo").textContent += " · پیش‌نمایش در این مرورگر پشتیبانی نمی‌شود، اما هنگام ذخیره بررسی خواهد شد.";
      };
    }
  }

  function resetEditor() {
    $("itemForm").reset();
    $("itemId").value = "";
    $("itemOrder").value = (siteData?.items?.length || 0) * 10;
    $("itemType").value = "image";
    $("itemPublished").checked = true;
    $("itemFile").value = "";
    selectedFileSnapshot = null;
    selectedFileSnapshotPromise = Promise.resolve(null);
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
    window.scrollTo({
      top: $("itemForm").getBoundingClientRect().top + window.scrollY - 90,
      behavior: "smooth"
    });
  }

  function updateTypeFields() {
    const isLink = $("itemType").value === "link";
    $("linkField").hidden = !isLink;
    $("uploadField").hidden = isLink;
    $("itemUrl").required = isLink;

    const old = siteData?.items?.find(item => item.id === $("itemId").value);
    $("itemFile").required = !isLink && (!old?.src || old.type !== $("itemType").value);

    if (isLink) {
      $("itemFile").value = "";
      releasePreview();
    }
  }

  async function refreshAll() {
    await readSiteData();
    fillProfile();
    renderItems();
    $("connectionStatus").textContent =
      "متصل به مخزن " + OWNER + "/" + REPO + " · شاخه " + BRANCH;
  }

  async function connect(event) {
    event.preventDefault();
    const input = $("githubToken");
    const candidate = input.value.trim();
    input.value = "";
    if (!candidate) return;

    $("connectButton").disabled = true;
    $("connectButton").textContent = "در حال بررسی دسترسی...";
    token = candidate;

    try {
      const repoInfo = await github("/repos/" + OWNER + "/" + REPO);
      if (repoInfo.full_name?.toLowerCase() !== (OWNER + "/" + REPO).toLowerCase()) {
        throw new Error("مخزن مورد انتظار پیدا نشد.");
      }
      if (repoInfo.default_branch !== BRANCH || repoInfo.archived === true) {
        throw new Error("پنل فقط برای مخزن فعال با شاخه پیش‌فرض main پیکربندی شده است.");
      }
      if (repoInfo.permissions && repoInfo.permissions.push !== true) {
        throw new Error("این توکن مجوز نوشتن ندارد. Contents: Read and write را فعال کنید.");
      }
      await refreshAll();
      input.value = "";
      $("loginPanel").hidden = true;
      $("dashboard").hidden = false;
      refreshAuthIdle();
      toast("اتصال برقرار شد؛ می‌توانید محتوا را مدیریت کنید.");
    } catch (error) {
      token = "";
      setLoginMessage("اتصال برقرار نشد: " + error.message, true);
    } finally {
      $("connectButton").disabled = false;
      $("connectButton").innerHTML = '<i class="fa-solid fa-lock"></i> اتصال به گیت‌هاب';
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (busy) return;

    const instagramInput = $("profileInstagram").value.trim();
    const threadsInput = $("profileThreads").value.trim();
    const phone = $("profilePhone").value.trim();
    const phoneDigits = phone.replace(/\D/g, "");
    const instagram = safeUrl(instagramInput);
    const threads = safeUrl(threadsInput);
    if ((instagramInput && !instagram) || (threadsInput && !threads)) {
      toast("لینک شبکه اجتماعی معتبر نیست.", true);
      return;
    }
    if (phone && (!/^[+\d\s().-]+$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15)) {
      toast("شماره تماس باید ۷ تا ۱۵ رقم معتبر داشته باشد.", true);
      return;
    }

    siteData.profile = {
      ...siteData.profile,
      name: $("profileName").value.trim(),
      tagline: $("profileTagline").value.trim(),
      bio: $("profileBio").value.trim(),
      phone,
      instagram,
      threads,
      services: $("profileServices").value.split(/\r?\n/).map(value => value.trim()).filter(Boolean).slice(0, 12),
      seoTitle: $("profileSeoTitle").value.trim(),
      seoDescription: $("profileSeoDescription").value.trim()
    };

    setBusy(true);
    try {
      await writeSiteData("Update website profile and contact links");
      toast("اطلاعات پروفایل ذخیره شد.");
    } catch (error) {
      if (error.code === "CONFLICT") fillProfile();
      toast("ذخیره پروفایل انجام نشد: " + error.message, true);
    } finally {
      setBusy(false);
    }
  }

  async function cleanupUploaded(path) {
    if (!path) return;
    try { await deleteRepoFile(path); }
    catch (error) { toast("فایل اضافه در مخزن باقی ماند و باید دستی پاک شود: " + path + " · " + error.message, true); }
  }

  async function saveItem(event) {
    event.preventDefault();
    if (busy) return;

    const id = $("itemId").value;
    const previous = siteData.items.find(item => item.id === id);
    const type = $("itemType").value;
    const selectedFile = selectedFileSnapshot || $("itemFile").files[0] || null;
    const title = $("itemTitle").value.trim();

    if (!title) {
      toast("عنوان نمونه‌کار را وارد کنید.", true);
      return;
    }

    const linkInput = $("itemUrl").value.trim();
    const link = safeUrl(linkInput);
    if (type === "link" && !link) {
      toast("لینک باید یک آدرس معتبر HTTPS باشد.", true);
      return;
    }

    if (type !== "link" && !selectedFile &&
        (!previous || previous.type !== type || !previous.src)) {
      toast("برای این نمونه‌کار یک فایل انتخاب کنید.", true);
      return;
    }

    const previousSrc = previous?.src || "";
    const previousItems = siteData.items.slice();
    let uploadedPath = "";
    setBusy(true);

    try {
      if (selectedFile && selectedFileSnapshotPromise) {
        await selectedFileSnapshotPromise;
      }
      const safeSelectedFile = selectedFileSnapshot || selectedFile;
      if (selectedFile && !safeSelectedFile) {
        throw new Error("گوشی اجازه خواندن فایل انتخاب‌شده را نداد. فایل را از حافظه داخلی دوباره انتخاب کنید.");
      }
      let src = type === "link" ? link : previousSrc;
      if (safeSelectedFile) {
        setProgress(1, "در حال آماده‌سازی فایل...");
        uploadedPath = await commitMedia(safeSelectedFile, type);
        src = uploadedPath;
      }

      const record = {
        id: previous?.id || secureId(),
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
      if (previous) siteData.items = siteData.items.map(item => item.id === id ? record : item);
      else siteData.items.push(record);

      try {
        await writeSiteData(previous ? "Update portfolio item" : "Add portfolio item");
      } catch (error) {
        if (error.code !== "CONFLICT" && error.code !== "AMBIGUOUS") siteData.items = previousItems;
        if (uploadedPath && error.code !== "AMBIGUOUS") await cleanupUploaded(uploadedPath);
        if (error.code === "CONFLICT") renderItems();
        throw error;
      }

      // Remove the previous local media if its reference changed, including when
      // converting an uploaded image/video entry into an external link.
      if (previousSrc && previousSrc !== src &&
          /^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif|mp4|webm|mov)$/i.test(previousSrc)) {
        const stillUsed = siteData.items.some(item => item.src === previousSrc);
        if (!stillUsed) {
          try { await deleteRepoFile(previousSrc); }
          catch (error) { toast("نمونه‌کار ذخیره شد؛ پاک‌سازی فایل قبلی انجام نشد: " + error.message, true); }
        }
      }

      renderItems();
      resetEditor();
      toast(previous ? "نمونه‌کار ویرایش شد." : "نمونه‌کار اضافه شد.");
    } catch (error) {
      if (error.code === "AMBIGUOUS") {
        try { await refreshAll(); } catch { /* Keep the uncertain item and its media for manual refresh. */ }
      }
      toast("ذخیره نمونه‌کار ناموفق بود: " + error.message, true);
    } finally {
      setBusy(false);
      if (!$("uploadProgressWrap").hidden) setTimeout(hideProgress, 3000);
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
      if (error.code === "CONFLICT") {
        renderItems();
      } else {
        item.published = oldValue;
        renderItems();
      }
      toast("تغییر وضعیت انجام نشد: " + error.message, true);
    } finally {
      setBusy(false);
    }
  }

  async function removeItem(id) {
    if (busy) return;
    const item = siteData.items.find(entry => entry.id === id);
    if (!item || !confirm("این نمونه‌کار از سایت حذف شود؟")) return;

    const previousItems = siteData.items.slice();
    siteData.items = siteData.items.filter(entry => entry.id !== id);
    setBusy(true);

    try {
      await writeSiteData("Delete portfolio item");
      renderItems();

      if (item.type !== "link" && item.src &&
          !siteData.items.some(entry => entry.src === item.src)) {
        try { await deleteRepoFile(item.src); }
        catch (error) {
          toast("محتوا حذف شد، اما فایل رسانه‌ای قدیمی پاک نشد: " + error.message, true);
          return;
        }
      }
      toast("نمونه‌کار حذف شد.");
    } catch (error) {
      if (error.code !== "CONFLICT") siteData.items = previousItems;
      renderItems();
      toast("حذف انجام نشد: " + error.message, true);
    } finally {
      setBusy(false);
    }
  }

  function exportBackup() {
    if (!siteData) return;
    const blob = new Blob([JSON.stringify(siteData, null, 2)], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "golshifteh-site-backup.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function logout() {
    clearTimeout(authIdleTimer);
    authIdleTimer = 0;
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
  $("itemFile").addEventListener("change", () => {
    const picked = $("itemFile").files[0] || null;
    selectedFileSnapshot = null;
    showSelectedFile(picked);
    if (!picked) {
      selectedFileSnapshotPromise = Promise.resolve(null);
      return;
    }

    // Snapshot Android's temporary document-provider handle immediately when
    // the picker closes, before the user edits fields or presses Save.
    selectedFileSnapshotPromise = readBlobAsArrayBuffer(picked).then(buffer => {
      const mime = detectedMime(picked);
      const stableBlob = new Blob([buffer], { type: mime || picked.type || "application/octet-stream" });
      selectedFileSnapshot = new File([stableBlob], picked.name || "selected-media", {
        type: stableBlob.type,
        lastModified: picked.lastModified || Date.now()
      });
      $("selectedFileInfo").textContent =
        formatSize(picked.size) + " · نسخه مستقل در حافظه آماده شد";
      return selectedFileSnapshot;
    }).catch(error => {
      selectedFileSnapshot = null;
      $("selectedFileInfo").textContent =
        formatSize(picked.size) + " · کپی فوری ناموفق بود؛ " + error.message;
      return null;
    });
  });
  $("clearFileButton").addEventListener("click", () => {
    $("itemFile").value = "";
    releasePreview();
    const old = siteData?.items?.find(item => item.id === $("itemId").value);
    $("itemFile").required = $("itemType").value !== "link" && !old?.src;
  });
  $("cancelEditButton").addEventListener("click", resetEditor);
  $("refreshButton").addEventListener("click", async () => {
    if (busy) return;
    setBusy(true);
    try {
      await refreshAll();
      toast("محتوا تازه‌سازی شد.");
    } catch (error) {
      toast("تازه‌سازی انجام نشد: " + error.message, true);
    } finally {
      setBusy(false);
    }
  });
  $("searchItems").addEventListener("input", renderItems);
  $("exportButton").addEventListener("click", exportBackup);
  $("logoutButton").addEventListener("click", logout);
  ["pointerdown", "keydown", "input", "change"].forEach(type => {
    document.addEventListener(type, event => {
      const dashboard = $("dashboard");
      if (token && dashboard && !dashboard.hidden && dashboard.contains(event.target)) refreshAuthIdle();
    }, { passive: true });
  });
  window.addEventListener("pagehide", () => {
    clearTimeout(authIdleTimer);
    token = "";
    $("githubToken").value = "";
  });

  resetEditor();
})();