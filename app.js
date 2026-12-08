(() => {
"use strict";
const cfg=window.SITE_CONFIG||{},$=s=>document.querySelector(s),safeUrl=v=>{try{const u=new URL(String(v||"").trim());return u.protocol==="https:"&&u.hostname&&!u.username&&!u.password?u.href:""}catch{return""}},safePath=v=>/^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif|mp4|webm|mov)$/i.test(String(v||""))?v:"";
function normalizeItem(item){
 if(!item||typeof item!=="object"||Array.isArray(item)||typeof item.id!=="string"||!item.id.trim())return null;
 const type=["image","video","link"].includes(item.type)?item.type:"";
 const src=type==="link"?safeUrl(item.src):safePath(item.src);
 if(!type||!src)return null;
 const validImage=/^uploads\/[\w.-]+\.(?:jpg|jpeg|png|webp|gif|avif)$/i.test(src);
 const validVideo=/^uploads\/[\w.-]+\.(?:mp4|webm|mov)$/i.test(src);
 if((type==="image"&&!validImage)||(type==="video"&&!validVideo))return null;
 return {id:item.id.slice(0,100),title:typeof item.title==="string"?item.title.slice(0,200):"",type,src,
 category:typeof item.category==="string"?item.category.slice(0,100):"",
 description:typeof item.description==="string"?item.description.slice(0,1000):"",
 sortOrder:Number.isFinite(Number(item.sortOrder))?Number(item.sortOrder):0,published:item.published===true};
}
let items=[],filter="all",query="";
function profile(p={}) {
 const name=p.name||cfg.name||"گلشیفته لبافی",phone=p.phone||cfg.phone||"09134049592",ig=safeUrl(p.instagram||cfg.instagram);
 document.querySelectorAll("[data-name]").forEach(n=>n.textContent=name);
 if((window.SITE_I18N?.getLanguage()||"fa")==="fa")document.querySelectorAll("[data-tagline]").forEach(n=>n.textContent=p.tagline||cfg.tagline||"آرایشگر و استایلیست مو");
 if((window.SITE_I18N?.getLanguage()||"fa")==="fa")document.querySelectorAll("[data-bio]").forEach(n=>n.textContent=p.bio||cfg.bio||"برای آشنایی با خدمات و هماهنگی نوبت تماس بگیرید.");
 document.querySelectorAll("[data-phone]").forEach(n=>n.textContent=phone);
 document.querySelectorAll("[data-phone-link]").forEach(n=>n.href="tel:"+phone.replace(/[^+\d]/g,""));
 document.querySelectorAll("[data-instagram-link]").forEach(n=>{n.href=ig||"https://www.instagram.com/golshifteh.labafi.hairstylist";n.hidden=!ig;});
 const wa=$("#whatsappLink");if(wa){let num=phone.replace(/\D/g,"");if(num.startsWith("0"))num="98"+num.slice(1);wa.href="https://wa.me/"+num;}
 const th=$("#threadsButton"),tu=safeUrl(p.threads);if(th){th.hidden=!tu;if(tu)th.href=tu;}
 const services=$("#servicesGrid");if(services){services.replaceChildren();(Array.isArray(p.services)?p.services:[]).filter(x=>typeof x==="string"&&x.trim()).slice(0,12).forEach((s,i)=>{const a=document.createElement("article");a.className="service-card";const no=document.createElement("span");no.className="service-index";no.textContent=String(i+1).padStart(2,"0");const h=document.createElement("h3");h.textContent=s;const d=document.createElement("p");d.textContent=window.SITE_I18N?.t("serviceContact")||"برای جزئیات و هماهنگی تماس بگیرید.";a.append(no,h,d);services.append(a);});if(!services.children.length){const d=document.createElement("div");d.className="service-placeholder";d.textContent="جزئیات خدمات از طریق تماس قابل پرس‌وجو است.";services.append(d);}}
 const language=window.SITE_I18N?.getLanguage()||"fa";
 if(language==="fa"){
  const title=String(p.seoTitle||name+" | آرایشگر و استایلیست مو").slice(0,70);
  const description=String(p.seoDescription||p.bio||"معرفی خدمات زیبایی و نمونه‌کارهای گلشیفته لبافی.").slice(0,160);
  document.title=title;
  const meta=$('meta[name="description"]'),ogTitle=$('meta[property="og:title"]'),ogDescription=$('meta[property="og:description"]'),twTitle=$('meta[name="twitter:title"]'),twDescription=$('meta[name="twitter:description"]');
  if(meta)meta.content=description;if(ogTitle)ogTitle.content=title;if(ogDescription)ogDescription.content=description;
  if(twTitle)twTitle.content=title;if(twDescription)twDescription.content=description;
  const structured=$("#structuredData");
  if(structured){try{const schema=JSON.parse(structured.textContent),person=schema["@graph"]?.find(node=>node["@type"]==="Person");if(person){person.name=name;person.jobTitle=String(p.tagline||cfg.tagline||"آرایشگر و استایلیست مو");person.telephone=phone;person.description=String(p.bio||"").slice(0,500);person.sameAs=ig?[ig]:[];structured.textContent=JSON.stringify(schema);}}catch{/* Leave the static structured data intact. */}}
 }
}
function empty(title){const b=document.createElement("div");b.className="gallery-empty";const i=document.createElement("span");i.className="empty-icon";i.textContent="✳";const h=document.createElement("h3");h.textContent=title;const p=document.createElement("p");p.textContent=window.SITE_I18N?.t("emptyDesc")||"برای دیدن تازه‌ترین کارها، صفحه اینستاگرام گلشیفته را ببینید.";const a=document.createElement("a");a.className="button button-outline";a.href=cfg.instagram||"https://www.instagram.com/golshifteh.labafi.hairstylist";a.target="_blank";a.rel="noopener noreferrer";a.textContent=(window.SITE_I18N?.t("instagramView")||"مشاهده اینستاگرام")+" ↗";b.append(i,h,p,a);return b;}
function drawFilters(){const host=$("#galleryFilters");if(!host)return;host.replaceChildren();const t=k=>window.SITE_I18N?.t(k)||k;const fs=[[t("filterAll"),"all"],[t("filterImages"),"image"],[t("filterVideos"),"video"],[t("filterLinks"),"link"]];[...new Set(items.filter(x=>x.published).map(x=>x.category).filter(Boolean))].slice(0,10).forEach(x=>fs.push([x,"cat:"+x]));fs.forEach(([label,key])=>{const b=document.createElement("button");b.type="button";b.className="filter-chip"+(filter===key?" active":"");b.dataset.filter=key;b.textContent=label;b.setAttribute("aria-pressed",String(filter===key));host.append(b);});host.hidden=!items.some(x=>x.published);}
function draw(){const grid=$("#galleryGrid");if(!grid)return;drawFilters();grid.replaceChildren();const list=items.filter(x=>x.published===true&&(filter==="all"||(filter.startsWith("cat:")?x.category===filter.slice(4):x.type===filter))&&[x.title,x.description,x.category].join(" ").toLowerCase().includes(query)).sort((a,b)=>(a.sortOrder||0)-(b.sortOrder||0));if(!list.length){grid.append(empty(items.some(x=>x.published)?(window.SITE_I18N?.t("noResults")||"نمونه‌کاری پیدا نشد"):(window.SITE_I18N?.t("emptyTitle")||"گالری در انتظار نمونه‌کارهای واقعی است")));return;}
 list.forEach(x=>{const card=document.createElement("article");card.className="gallery-item";const media=document.createElement("div");media.className="gallery-media";if(x.type==="image"||x.type==="video"){const path=safePath(x.src);if(!path)return;if(x.type==="image"){const btn=document.createElement("button");btn.type="button";btn.className="gallery-image-button";btn.dataset.preview=path;btn.dataset.caption=x.title||"نمونه‌کار";const img=document.createElement("img");img.src="./"+path;img.alt=x.title||"نمونه‌کار";img.loading="lazy";btn.append(img);media.append(btn);}else{const v=document.createElement("video");v.src="./"+path;v.controls=true;v.preload="metadata";v.playsInline=true;media.append(v);}}else if(x.type==="link"){const u=safeUrl(x.src);if(!u)return;const a=document.createElement("a");a.className="gallery-link-tile";a.href=u;a.target="_blank";a.rel="noopener noreferrer";a.textContent=(window.SITE_I18N?.t("externalLink")||"مشاهده محتوای پیوندشده")+" ↗";media.append(a);}else return;const meta=document.createElement("div");meta.className="gallery-meta";const h=document.createElement("h3");h.textContent=x.title||window.SITE_I18N?.t("sampleWork")||"نمونه‌کار";meta.append(h);if(x.description){const p=document.createElement("p");p.textContent=x.description;meta.append(p);}if(x.category){const c=document.createElement("small");c.className="gallery-category";c.textContent=x.category;meta.append(c);}card.append(media,meta);grid.append(card);});
}
$("#galleryFilters")?.addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(b){filter=b.dataset.filter;draw();}});
$("#gallerySearch")?.addEventListener("input",e=>{query=e.target.value.trim().toLowerCase();draw();});
$("#galleryGrid")?.addEventListener("click",e=>{const b=e.target.closest("[data-preview]");if(!b)return;const d=$("#mediaDialog"),img=$("#dialogImage");if(!d||!img||!d.showModal)return;img.src="./"+b.dataset.preview;img.alt=b.dataset.caption||"نمونه‌کار";$("#dialogCaption").textContent=b.dataset.caption||"";d.showModal();});
$("#mediaDialog")?.addEventListener("click",e=>{if(e.target===e.currentTarget)e.currentTarget.close();});
$("#mediaDialog")?.addEventListener("close",()=>{$("#dialogImage").src="";});
const toggle=$("#menuToggle"),nav=$("#mainNav");toggle?.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"×":"☰";});nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle?.setAttribute("aria-expanded","false");if(toggle)toggle.textContent="☰";}));
$("#currentYear").textContent=String(new Date().getFullYear());
document.addEventListener("site-language-change",()=>{draw();});
fetch("./data/site.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("data");return r.json();}).then(d=>{profile(d.profile&&typeof d.profile==="object"?d.profile:{});items=Array.isArray(d.items)?d.items.map(normalizeItem).filter(Boolean):[];draw();}).catch(()=>{profile();items=[];draw();});
})();