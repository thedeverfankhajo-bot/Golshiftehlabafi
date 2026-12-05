import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
const cfg = window.SITE_CONFIG || {};
const configured = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
const sb = configured ? createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
const $ = id => document.getElementById(id);
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
let currentItems = [];
let toastTimer;
function notify(message, error=false) {
  const el=$("toast"); el.textContent=message; el.className="toast show"+(error?" error":"");
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>el.className="toast",4200);
}
function setLoginMessage(message, error=false) { $("loginNotice").textContent=message; $("loginNotice").classList.toggle("error-text",error); }
let dashboardUserId = null;
let authCheckSerial = 0;
function showLoggedOut() {
  authCheckSerial++;
  dashboardUserId = null;
  loginPanel.hidden = false;
  dashboard.hidden = true;
}
async function showDashboard(user) {
  const serial = ++authCheckSerial;
  const { data, error } = await sb.rpc("is_site_admin");
  if (serial !== authCheckSerial) return;
  if (error || data !== true) {
    dashboardUserId = null;
    await sb.auth.signOut();
    showLoggedOut();
    setLoginMessage("این حساب در فهرست مدیران مجاز نیست. دسترسی باید در جدول site_admins توسط مالک سایت ثبت شود.", true);
    return;
  }
  if (dashboardUserId === user?.id) return;
  dashboardUserId = user?.id || null;
  loginPanel.hidden = true;
  dashboard.hidden = false;
  $("signedInAs").textContent = user?.email || "";
  await loadDashboard();
}
function safeHttpUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch { return ""; }
}

async function loadProfile() {
  const {data,error}=await sb.from("site_profile").select("*").eq("id",1).maybeSingle();
  if(error) throw error;
  const d=data||{};
  $("profileName").value=d.name||cfg.name||"گلشیفته لبافی";
  $("profileTagline").value=d.tagline||cfg.tagline||"آرایشگر و استایلیست مو";
  $("profileBio").value=d.bio||cfg.bio||"";
  $("profilePhone").value=d.phone||cfg.phone||"";
  $("profileInstagram").value=d.instagram||cfg.instagram||"";
  $("profileThreads").value=d.threads||cfg.threads||"";
}
async function loadItems() {
  const {data,error}=await sb.from("gallery_items").select("*").order("created_at",{ascending:false});
  if(error) throw error; currentItems=data||[]; renderItems();
}
function renderItems() {
  $("totalCount").textContent=currentItems.length.toLocaleString("fa-IR");
  $("publishedCount").textContent=currentItems.filter(x=>x.is_published).length.toLocaleString("fa-IR");
  $("draftCount").textContent=currentItems.filter(x=>!x.is_published).length.toLocaleString("fa-IR");
  const list=$("itemsList"); list.replaceChildren();
  if(!currentItems.length){const p=document.createElement("p");p.className="muted empty-list";p.textContent="هنوز محتوایی اضافه نشده است.";list.append(p);return;}
  currentItems.forEach(item=>{
    const row=document.createElement("article");row.className="item-row";
    const thumb=document.createElement("div");thumb.className="item-thumb";
    if(item.media_type==="image"){const img=document.createElement("img");img.src=item.media_url;img.alt="";thumb.append(img);}
    else {const ic=document.createElement("i");ic.className=item.media_type==="video"?"fa-solid fa-circle-play":"fa-solid fa-link";thumb.append(ic);}
    const info=document.createElement("div");info.className="item-info";
    const h=document.createElement("strong");h.textContent=item.title;
    const desc=document.createElement("small");desc.textContent=item.description||({image:"عکس",video:"ویدیو",link:"لینک"}[item.media_type]||"محتوا");
    const status=document.createElement("span");status.className="status "+(item.is_published?"published":"draft");status.textContent=item.is_published?"منتشرشده":"پیش‌نویس";
    info.append(h,desc,status);
    const actions=document.createElement("div");actions.className="item-actions";
    const edit=document.createElement("button");edit.className="icon-btn";edit.title="ویرایش";edit.innerHTML='<i class="fa-solid fa-pen"></i>';edit.addEventListener("click",()=>beginEdit(item));
    const pub=document.createElement("button");pub.className="icon-btn";pub.title=item.is_published?"برداشتن از انتشار":"انتشار";pub.innerHTML=item.is_published?'<i class="fa-solid fa-eye-slash"></i>':'<i class="fa-solid fa-eye"></i>';pub.addEventListener("click",()=>togglePublish(item));
    const del=document.createElement("button");del.className="icon-btn danger";del.title="حذف";del.innerHTML='<i class="fa-solid fa-trash"></i>';del.addEventListener("click",()=>deleteItem(item));
    actions.append(edit,pub,del);row.append(thumb,info,actions);list.append(row);
  });
}
async function loadDashboard() {
  try { await Promise.all([loadProfile(),loadItems()]); }
  catch(e){notify("بارگذاری اطلاعات انجام نشد: "+(e.message||"خطای ناشناخته"),true);}
}
$("loginForm").addEventListener("submit",async e=>{
  e.preventDefault(); if(!sb){setLoginMessage("تنظیمات Supabase کامل نیست. فایل config.js را طبق راهنما تکمیل کنید.",true);return;}
  const {data,error}=await sb.auth.signInWithPassword({email:$("loginEmail").value.trim(),password:$("loginPassword").value});
  if(error){setLoginMessage("ورود انجام نشد. ایمیل و رمز عبور را بررسی کنید.",true);return;}
  await showDashboard(data.user);
});
$("logoutBtn").addEventListener("click",async()=>{await sb.auth.signOut();showLoggedOut();});
$("profileForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const instagramInput = $("profileInstagram").value.trim();
  const threadsInput = $("profileThreads").value.trim();
  const instagram = safeHttpUrl(instagramInput);
  const threads = safeHttpUrl(threadsInput);
  if ((instagramInput && !instagram) || (threadsInput && !threads)) {
    notify("لینک شبکه اجتماعی باید با http:// یا https:// شروع شود.", true);
    return;
  }
  const profile={id:1,name:$("profileName").value.trim(),tagline:$("profileTagline").value.trim(),bio:$("profileBio").value.trim(),phone:$("profilePhone").value.trim(),instagram,threads,updated_at:new Date().toISOString()};
  const {error}=await sb.from("site_profile").upsert(profile,{onConflict:"id"});
  if(error){notify("ذخیره اطلاعات ناموفق بود: "+error.message,true);return;}
  notify("اطلاعات سایت ذخیره شد.");
});
function setEditor(item=null) {
  $("itemId").value=item?.id||"";$("itemTitle").value=item?.title||"";$("itemType").value=item?.media_type||"image";
  $("itemDescription").value=item?.description||"";$("itemPublished").checked=item?.is_published??true;
  $("itemFile").value="";$("itemUrl").value=item?.media_type==="link"?item.media_url:"";
  $("itemUrl").required=$("itemType").value==="link";
  $("urlField").hidden=$("itemType").value!=="link";$("fileField").hidden=$("itemType").value==="link";
  $("editorTitle").textContent=item?"ویرایش محتوا":"افزودن نمونه‌کار";
  $("saveItemBtn").innerHTML=item?'ذخیره تغییرات <i class="fa-solid fa-check"></i>':'ذخیره نمونه‌کار <i class="fa-solid fa-plus"></i>';
  $("cancelEditBtn").hidden=!item;
}
function beginEdit(item){setEditor(item);$("itemTitle").focus();window.scrollTo({top:$("itemForm").getBoundingClientRect().top+window.scrollY-100,behavior:"smooth"});}
$("itemType").addEventListener("change",()=>{const link=$("itemType").value==="link";$("urlField").hidden=!link;$("fileField").hidden=link;$("itemUrl").required=link;});
$("cancelEditBtn").addEventListener("click",()=>setEditor());
async function deleteOldUploadedFile(url) {
  if(!url || !url.includes("/storage/v1/object/public/"+(cfg.storageBucket||"portfolio")+"/")) return;
  const marker="/storage/v1/object/public/"+(cfg.storageBucket||"portfolio")+"/";
  const path=decodeURIComponent(url.split(marker)[1]||"");
  if(path) await sb.storage.from(cfg.storageBucket||"portfolio").remove([path]);
}
async function saveUploadedFile(file,type) {
  const imageTypes = new Set(["image/jpeg","image/png","image/webp","image/gif"]);
  const videoTypes = new Set(["video/mp4","video/webm","video/quicktime"]);
  const allowed = type === "video" ? videoTypes : imageTypes;
  if (!allowed.has(file.type)) throw new Error("فرمت فایل پشتیبانی نمی‌شود. از JPEG، PNG، WebP، GIF یا MP4، WebM، MOV استفاده کنید.");
  const max = type === "video" ? 100*1024*1024 : 15*1024*1024;
  if (file.size > max) throw new Error(type==="video" ? "حجم ویدیو باید کمتر از ۱۰۰ مگابایت باشد." : "حجم عکس باید کمتر از ۱۵ مگابایت باشد.");
  const extensions = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif","video/mp4":"mp4","video/webm":"webm","video/quicktime":"mov"};
  const path = "portfolio/" + Date.now() + "-" + crypto.randomUUID() + "." + extensions[file.type];
  const {error} = await sb.storage.from(cfg.storageBucket||"portfolio").upload(path,file,{upsert:false,contentType:file.type,cacheControl:"3600"});
  if(error) throw error;
  const {data} = sb.storage.from(cfg.storageBucket||"portfolio").getPublicUrl(path);
  return data.publicUrl;
}
$("itemForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const id=$("itemId").value, type=$("itemType").value, file=$("itemFile").files[0], old=currentItems.find(x=>x.id===id);
  const title=$("itemTitle").value.trim(); if(!title){notify("عنوان محتوا را وارد کنید.",true);return;}
  let mediaUrl=type==="link"?safeHttpUrl($("itemUrl").value):(old?.media_type===type?old.media_url:"");
  if (type === "link" && !mediaUrl) { notify("لینک باید یک نشانی معتبر با http:// یا https:// باشد.", true); return; }
  try{
    $("saveItemBtn").disabled=true;$("saveItemBtn").textContent="در حال ذخیره...";
    if(file){if(type==="link") throw new Error("برای لینک فایل انتخاب نکنید.");mediaUrl=await saveUploadedFile(file,type);}
    if(!mediaUrl) throw new Error(type==="link"?"آدرس لینک را وارد کنید.":"یک فایل عکس یا ویدیو انتخاب کنید.");
    const record={title,media_type:type,media_url:mediaUrl,description:$("itemDescription").value.trim(),is_published:$("itemPublished").checked,updated_at:new Date().toISOString()};
    const result=id?await sb.from("gallery_items").update(record).eq("id",id):await sb.from("gallery_items").insert(record);
    if(result.error) throw result.error;
    if(file&&old?.media_url&&old.media_url!==mediaUrl) await deleteOldUploadedFile(old.media_url);
    notify(id?"محتوا ویرایش شد.":"نمونه‌کار اضافه شد.");setEditor();await loadItems();
  }catch(err){notify("ذخیره انجام نشد: "+(err.message||"خطا"),true);}
  finally{$("saveItemBtn").disabled=false;if(!$("itemId").value)setEditor();}
});
async function togglePublish(item){const {error}=await sb.from("gallery_items").update({is_published:!item.is_published,updated_at:new Date().toISOString()}).eq("id",item.id);if(error)notify(error.message,true);else{notify("وضعیت انتشار تغییر کرد.");await loadItems();}}
async function deleteItem(item){if(!confirm("این محتوا برای همیشه حذف شود؟"))return;const {error}=await sb.from("gallery_items").delete().eq("id",item.id);if(error){notify("حذف انجام نشد: "+error.message,true);return;}await deleteOldUploadedFile(item.media_url);notify("محتوا حذف شد.");await loadItems();}
$("refreshBtn").addEventListener("click",loadDashboard);

if(!configured){setLoginMessage("برای فعال‌شدن پنل، Project URL و anon/publishable key را در config.js تنظیم کنید.",true);}
else{
  const {data:{session}}=await sb.auth.getSession();
  if(session) await showDashboard(session.user); else showLoggedOut();
  sb.auth.onAuthStateChange((_event,session)=>{
    if (session) setTimeout(() => { void showDashboard(session.user); }, 0);
    else showLoggedOut();
  });
}