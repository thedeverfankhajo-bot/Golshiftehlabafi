(() => {
  "use strict";

  const LANGUAGES = [
    { code: "fa", name: "فارسی", native: "فارسی", dir: "rtl" },
    { code: "en", name: "English", native: "English", dir: "ltr" },
    { code: "ar", name: "العربية", native: "العربية", dir: "rtl" },
    { code: "tr", name: "Türkçe", native: "Türkçe", dir: "ltr" },
    { code: "hi", name: "Hindi", native: "हिन्दी", dir: "ltr" },
    { code: "ur", name: "Urdu (Pakistan)", native: "اردو (پاکستان)", dir: "rtl" },
    { code: "ru", name: "Russian", native: "Русский", dir: "ltr" },
    { code: "uk", name: "Ukrainian", native: "Українська", dir: "ltr" },
    { code: "fr", name: "French", native: "Français", dir: "ltr" },
    { code: "de", name: "German", native: "Deutsch", dir: "ltr" },
    { code: "es", name: "Spanish", native: "Español", dir: "ltr" },
    { code: "it", name: "Italian", native: "Italiano", dir: "ltr" },
    { code: "pt", name: "Portuguese", native: "Português", dir: "ltr" },
    { code: "zh", name: "Chinese", native: "简体中文", dir: "ltr" },
    { code: "ja", name: "Japanese", native: "日本語", dir: "ltr" },
    { code: "ko", name: "Korean", native: "한국어", dir: "ltr" },
    { code: "id", name: "Indonesian", native: "Bahasa Indonesia", dir: "ltr" },
  ];

  const EN = {
    gateTitle:"Welcome to Golshifteh Labafi",
    gateIntro:"Choose your language and complete the entry check to visit the hair artist portfolio.",
    gateLanguage:"Choose your language",
    gateContinue:"Continue to website",
    gateSecurityTitle:"Visitor security check",
    gateSecurityNote:"Basic browser check is active. For verified bot protection, configure Cloudflare Turnstile with the included server Worker.",
    gateHuman:"I understand that verified CAPTCHA is not configured and this version only provides a basic check.",
    gateBotPending:"Complete the check to continue.",
    navAbout:"About", navServices:"Services", navPortfolio:"Portfolio", navContact:"Contact",
    book:"Book an appointment",
    heroEyebrow:"Hair beauty shaped around your style",
    heroTitleA:"Your style,", heroTitleB:"your signature.",
    heroBio:"Explore the services, browse selected work and contact Golshifteh to arrange an appointment.",
    portfolioBtn:"View portfolio", callBtn:"Call now", heroFollow:"Follow Instagram for the latest work.",
    quickA:"Selected work", quickADesc:"A portfolio that can be updated",
    quickB:"Direct contact", quickBDesc:"Phone and social channels",
    quickC:"Personal profile", quickCDesc:"Editable details and services",
    aboutLabel:"Meet the artist", aboutTitle:"Beauty lives in the details;", aboutSubtitle:"from the first choice to the final look.",
    aboutCopy:"Discover the services, explore selected work and get in touch to discuss an appointment.",
    contactLink:"Contact details",
    servicesLabel:"What is offered", servicesTitle:"Services", servicesSub:"and specialties",
    servicesCopy:"Services can be updated from the management panel. Contact Golshifteh for details and appointments.",
    servicesEmpty:"Contact Golshifteh to ask about available services.",
    galleryLabel:"Selected gallery", galleryTitle:"Portfolio", gallerySubtitle:"and inspiration",
    galleryIntro:"Photos and videos can be added, arranged and published from the management panel.",
    search:"Search the portfolio…", emptyTitle:"The gallery is waiting for more work",
    emptyDesc:"Visit Instagram to see the latest posts. Selected real work can also be added to this website.",
    instagramView:"View Instagram", socialTitle:"See the latest work on Instagram.",
    socialDesc:"Visit the official Instagram profile to browse published photos and videos.",
    instagramGo:"Open Instagram", threads:"Threads",
    faqLabel:"Helpful information", faqTitle:"Frequently asked questions",
    faqIntro:"For exact service details, prices and availability, direct contact is the best way to ask.",
    faq1Q:"How can I arrange an appointment?", faq1A:"Call or send a WhatsApp message to discuss a suitable time.",
    faq2Q:"Where can I see the latest work?", faq2A:"Visit Golshifteh's Instagram profile. Selected work is also displayed in this website gallery.",
    faq3Q:"How are service prices determined?", faq3A:"Prices depend on the service and its details. Please contact Golshifteh before your visit.",
    contactLabel:"Contact and appointments", contactTitle:"Let's start", contactSubtitle:"a conversation.",
    contactDesc:"Use the contact details below to ask about services and arrange a visit.",
    phoneLabel:"Phone", whatsappLabel:"WhatsApp", whatsappAction:"Send a message to arrange a visit",
    instagramLabel:"Instagram",
    footerTagline:"Hair beauty shaped around your style.", footerAbout:"About",
    footerGallery:"Portfolio", footerAdmin:"Site management", footerTop:"Back to top ↑",
    footerBottom:"Designed to showcase hair artistry and selected work.",
    filterAll:"All", filterImages:"Photos", filterVideos:"Videos", filterLinks:"Links",
    externalLink:"Open linked content", sampleWork:"Portfolio item",
    serviceContact:"Contact for details and appointments",
    hairArtist:"Hair stylist and hair artist",
    noResults:"No matching portfolio items were found.",
    skip:"Skip to main content", closeImage:"Close image"
  };

  const TEXT = {
    fa: {
      gateTitle:"به وب‌سایت گلشیفته لبافی خوش آمدید",gateIntro:"زبان خود را انتخاب کنید و بررسی ورود را انجام دهید تا وارد نمونه‌کارهای آرایشگر شوید.",
      gateLanguage:"انتخاب زبان",gateContinue:"ورود به وب‌سایت",gateSecurityTitle:"بررسی امنیت بازدیدکننده",
      gateSecurityNote:"بررسی اولیه مرورگر فعال است. برای محافظت معتبر در برابر ربات‌ها، Cloudflare Turnstile را با Worker همراه پروژه پیکربندی کنید.",
      gateHuman:"من انسان هستم و ربات خودکار نیستم",gateBotPending:"برای ادامه، بررسی را تکمیل کنید.",
      navAbout:"درباره",navServices:"خدمات",navPortfolio:"نمونه‌کارها",navContact:"ارتباط و نوبت",book:"هماهنگی نوبت",
      heroEyebrow:"زیبایی مو، با نگاه و سلیقه شما",heroTitleA:"استایل شما،",heroTitleB:"امضای شماست.",
      heroBio:"برای آشنایی با خدمات، دیدن نمونه‌کارها و هماهنگی نوبت با گلشیفته ارتباط بگیرید.",
      portfolioBtn:"مشاهده نمونه‌کارها",callBtn:"تماس مستقیم",heroFollow:"برای دیدن تازه‌ترین کارها، اینستاگرام را دنبال کنید.",
      quickA:"نمونه‌کارهای منتخب",quickADesc:"گالری قابل به‌روزرسانی",quickB:"راه ارتباط مستقیم",quickBDesc:"تلفن و شبکه‌های اجتماعی",
      quickC:"معرفی اختصاصی",quickCDesc:"اطلاعات و خدمات قابل ویرایش",
      aboutLabel:"آشنایی بیشتر",aboutTitle:"زیبایی در جزئیات است؛",aboutSubtitle:"از انتخاب تا نتیجه.",
      aboutCopy:"برای آشنایی با خدمات، دیدن نمونه‌کارها و هماهنگی نوبت با گلشیفته ارتباط بگیرید.",contactLink:"راه‌های ارتباطی",
      servicesLabel:"آنچه ارائه می‌شود",servicesTitle:"خدمات",servicesSub:"و تخصص‌ها",
      servicesCopy:"فهرست خدمات از پنل مدیریت قابل ویرایش است. برای جزئیات و هماهنگی نوبت تماس بگیرید.",
      servicesEmpty:"برای اطلاع از خدمات قابل ارائه با گلشیفته تماس بگیرید.",
      galleryLabel:"گالری منتخب",galleryTitle:"نمونه‌کارها",gallerySubtitle:"و ایده‌ها",
      galleryIntro:"عکس‌ها و ویدیوها از پنل مدیریت قابل افزودن، مرتب‌سازی و انتشار هستند.",
      search:"جستجو در نمونه‌کارها…",emptyTitle:"گالری در انتظار نمونه‌کارهای بیشتر است",
      emptyDesc:"برای دیدن تازه‌ترین کارها به اینستاگرام سر بزنید. نمونه‌کارهای منتخب را می‌توان در همین سایت نیز منتشر کرد.",
      instagramView:"مشاهده اینستاگرام",socialTitle:"کارهای تازه را در اینستاگرام ببینید.",
      socialDesc:"برای مشاهده عکس‌ها و ویدیوهای منتشرشده وارد صفحه رسمی اینستاگرام شوید.",instagramGo:"رفتن به اینستاگرام",threads:"تردز",
      faqLabel:"پاسخ به پرسش‌ها",faqTitle:"پرسش‌های متداول",faqIntro:"برای اطلاع دقیق از خدمات، قیمت و زمان مراجعه، ارتباط مستقیم بهترین راه است.",
      faq1Q:"چطور برای نوبت هماهنگ کنم؟",faq1A:"از طریق تماس یا پیام واتساپ درباره زمان مناسب هماهنگ کنید.",
      faq2Q:"نمونه‌کارهای جدید را کجا ببینم؟",faq2A:"به صفحه اینستاگرام گلشیفته سر بزنید. نمونه‌کارهای منتخب در گالری این سایت نیز نمایش داده می‌شوند.",
      faq3Q:"هزینه خدمات چطور مشخص می‌شود؟",faq3A:"هزینه به نوع خدمت و جزئیات آن بستگی دارد. پیش از مراجعه تماس بگیرید.",
      contactLabel:"ارتباط و هماهنگی",contactTitle:"برای شروع،",contactSubtitle:"گفت‌وگو کنیم.",
      contactDesc:"برای پرسیدن جزئیات خدمات و هماهنگی زمان مراجعه از راه‌های زیر استفاده کنید.",
      phoneLabel:"تماس مستقیم",whatsappLabel:"پیام واتساپ",whatsappAction:"ارسال پیام برای هماهنگی",instagramLabel:"اینستاگرام",
      footerTagline:"زیبایی مو، با نگاه و سلیقه شما.",footerAbout:"درباره",footerGallery:"نمونه‌کارها",
      footerAdmin:"مدیریت سایت",footerTop:"بازگشت به بالا ↑",footerBottom:"طراحی‌شده برای معرفی هنر و نمونه‌کارها",
      filterAll:"همه",filterImages:"تصاویر",filterVideos:"ویدیوها",filterLinks:"لینک‌ها",
      externalLink:"مشاهده محتوای پیوندشده",sampleWork:"نمونه‌کار",serviceContact:"برای جزئیات و هماهنگی تماس بگیرید.",
      hairArtist:"آرایشگر و استایلیست مو",noResults:"نمونه‌کاری با این مشخصات پیدا نشد.",
      skip:"رفتن به محتوای اصلی",closeImage:"بستن تصویر"
    },
    en: EN,
    ar: {
      gateTitle:"مرحباً بك في موقع كلشيفته لابافي",gateIntro:"اختر لغتك وأكمل فحص الدخول لعرض أعمال مصففة الشعر.",
      gateLanguage:"اختر اللغة",gateContinue:"الدخول إلى الموقع",gateSecurityTitle:"فحص أمان الزائر",
      gateSecurityNote:"فحص أساسي للمتصفح مفعّل. للحماية الموثوقة من الروبوتات، أعدّ Cloudflare Turnstile مع Worker المرفق.",
      gateHuman:"أنا شخص حقيقي ولست برنامجاً آلياً",gateBotPending:"أكمل الفحص للمتابعة.",
      navAbout:"نبذة",navServices:"الخدمات",navPortfolio:"الأعمال",navContact:"التواصل والحجز",book:"حجز موعد",
      heroEyebrow:"جمال الشعر بأسلوبك وذوقك",heroTitleA:"أسلوبك،",heroTitleB:"هو توقيعك.",
      heroBio:"تعرّف على الخدمات وشاهد الأعمال المختارة وتواصل مع كلشيفته لترتيب موعد.",
      portfolioBtn:"عرض الأعمال",callBtn:"اتصال مباشر",heroFollow:"تابع إنستغرام لمشاهدة أحدث الأعمال.",
      quickA:"أعمال مختارة",quickADesc:"معرض قابل للتحديث",quickB:"تواصل مباشر",quickBDesc:"الهاتف والشبكات الاجتماعية",
      quickC:"ملف شخصي",quickCDesc:"معلومات وخدمات قابلة للتعديل",
      aboutLabel:"تعرّف على خبيرة الشعر",aboutTitle:"الجمال يكمن في التفاصيل؛",aboutSubtitle:"من الاختيار إلى النتيجة.",
      aboutCopy:"تعرّف على الخدمات وشاهد الأعمال المختارة وتواصل لترتيب موعد.",contactLink:"معلومات التواصل",
      servicesLabel:"الخدمات المتاحة",servicesTitle:"الخدمات",servicesSub:"والتخصصات",
      servicesCopy:"يمكن تعديل قائمة الخدمات من لوحة الإدارة. تواصل لمعرفة التفاصيل وحجز موعد.",
      servicesEmpty:"تواصل مع كلشيفته للاستفسار عن الخدمات المتاحة.",
      galleryLabel:"معرض مختار",galleryTitle:"الأعمال",gallerySubtitle:"والإلهام",
      galleryIntro:"يمكن إضافة الصور ومقاطع الفيديو وترتيبها ونشرها من لوحة الإدارة.",
      search:"ابحث في الأعمال…",emptyTitle:"المعرض بانتظار المزيد من الأعمال",
      emptyDesc:"زر إنستغرام لمشاهدة أحدث المنشورات. ويمكن أيضاً إضافة الأعمال المختارة إلى هذا الموقع.",
      instagramView:"عرض إنستغرام",socialTitle:"شاهد أحدث الأعمال على إنستغرام.",
      socialDesc:"انتقل إلى حساب إنستغرام الرسمي لمشاهدة الصور ومقاطع الفيديو المنشورة.",instagramGo:"فتح إنستغرام",threads:"ثريدز",
      faqLabel:"معلومات مفيدة",faqTitle:"الأسئلة الشائعة",faqIntro:"للحصول على تفاصيل دقيقة حول الخدمات والأسعار والمواعيد، يُفضّل التواصل المباشر.",
      faq1Q:"كيف يمكنني حجز موعد؟",faq1A:"اتصل أو أرسل رسالة عبر واتساب للاتفاق على وقت مناسب.",
      faq2Q:"أين يمكنني مشاهدة أحدث الأعمال؟",faq2A:"زر حساب كلشيفته على إنستغرام. وتُعرض الأعمال المختارة أيضاً في معرض الموقع.",
      faq3Q:"كيف تُحدّد أسعار الخدمات؟",faq3A:"تعتمد الأسعار على نوع الخدمة وتفاصيلها. يرجى التواصل قبل الزيارة.",
      contactLabel:"التواصل وحجز المواعيد",contactTitle:"لنبدأ",contactSubtitle:"بالتواصل.",
      contactDesc:"استخدم معلومات الاتصال أدناه للسؤال عن الخدمات وترتيب الزيارة.",
      phoneLabel:"اتصال هاتفي",whatsappLabel:"واتساب",whatsappAction:"أرسل رسالة لترتيب موعد",instagramLabel:"إنستغرام",
      footerTagline:"جمال الشعر بأسلوبك وذوقك.",footerAbout:"نبذة",footerGallery:"الأعمال",footerAdmin:"إدارة الموقع",
      footerTop:"العودة إلى الأعلى ↑",footerBottom:"صُمّم للتعريف بفن الشعر والأعمال المختارة.",
      filterAll:"الكل",filterImages:"الصور",filterVideos:"الفيديو",filterLinks:"الروابط",
      externalLink:"عرض المحتوى المرتبط",sampleWork:"عمل",serviceContact:"تواصل لمعرفة التفاصيل وحجز موعد.",
      hairArtist:"مصففة شعر وفنانة تسريحات",noResults:"لم يتم العثور على أعمال مطابقة.",
      skip:"انتقل إلى المحتوى الرئيسي",closeImage:"إغلاق الصورة"
    },
    tr: {
      gateTitle:"Golshifteh Labafi web sitesine hoş geldiniz",gateIntro:"Dilini seç ve saç tasarımcısının çalışmalarını görmek için giriş kontrolünü tamamla.",
      gateLanguage:"Dil seçin",gateContinue:"Web sitesine devam et",gateSecurityTitle:"Ziyaretçi güvenlik kontrolü",
      gateSecurityNote:"Temel tarayıcı kontrolü etkin. Gerçek bot koruması için birlikte gelen Worker ile Cloudflare Turnstile kurun.",
      gateHuman:"Ben bir insanım, otomatik bir program değilim",gateBotPending:"Devam etmek için kontrolü tamamlayın.",
      navAbout:"Hakkında",navServices:"Hizmetler",navPortfolio:"Portfolyo",navContact:"İletişim ve randevu",book:"Randevu al",
      heroEyebrow:"Tarzınıza göre şekillenen saç güzelliği",heroTitleA:"Tarzınız,",heroTitleB:"imzanızdır.",
      heroBio:"Hizmetleri keşfedin, seçili çalışmalara göz atın ve randevu için Golshifteh ile iletişime geçin.",
      portfolioBtn:"Portfolyoyu görüntüle",callBtn:"Hemen ara",heroFollow:"En yeni çalışmalar için Instagram'ı takip edin.",
      quickA:"Seçili çalışmalar",quickADesc:"Güncellenebilir galeri",quickB:"Doğrudan iletişim",quickBDesc:"Telefon ve sosyal kanallar",
      quickC:"Kişisel profil",quickCDesc:"Düzenlenebilir bilgiler ve hizmetler",
      aboutLabel:"Sanatçıyı tanıyın",aboutTitle:"Güzellik ayrıntılarda saklıdır;",aboutSubtitle:"ilk seçimden son görünüme.",
      aboutCopy:"Hizmetleri keşfedin, seçili çalışmaları görün ve randevu için iletişime geçin.",contactLink:"İletişim bilgileri",
      servicesLabel:"Sunulan hizmetler",servicesTitle:"Hizmetler",servicesSub:"ve uzmanlıklar",
      servicesCopy:"Hizmet listesi yönetim panelinden güncellenebilir. Ayrıntılar ve randevu için iletişime geçin.",
      servicesEmpty:"Sunulan hizmetleri öğrenmek için Golshifteh ile iletişime geçin.",
      galleryLabel:"Seçili galeri",galleryTitle:"Çalışmalar",gallerySubtitle:"ve ilham",
      galleryIntro:"Fotoğraf ve videolar yönetim panelinden eklenebilir, sıralanabilir ve yayınlanabilir.",
      search:"Portfolyoda ara…",emptyTitle:"Galeri yeni çalışmaları bekliyor",
      emptyDesc:"En yeni paylaşımlar için Instagram'ı ziyaret edin. Seçili çalışmalar bu web sitesine de eklenebilir.",
      instagramView:"Instagram'ı görüntüle",socialTitle:"En yeni çalışmaları Instagram'da görün.",
      socialDesc:"Yayınlanan fotoğraf ve videolar için resmi Instagram profiline gidin.",instagramGo:"Instagram'a git",threads:"Threads",
      faqLabel:"Yardımcı bilgiler",faqTitle:"Sık sorulan sorular",faqIntro:"Hizmetler, fiyatlar ve uygunluk hakkında kesin bilgi için doğrudan iletişim kurun.",
      faq1Q:"Nasıl randevu alabilirim?",faq1A:"Uygun bir saat belirlemek için arayın veya WhatsApp mesajı gönderin.",
      faq2Q:"Yeni çalışmaları nerede görebilirim?",faq2A:"Golshifteh'in Instagram profilini ziyaret edin. Seçili çalışmalar site galerisinde de yer alır.",
      faq3Q:"Hizmet fiyatları nasıl belirlenir?",faq3A:"Fiyatlar hizmetin türüne ve ayrıntılarına bağlıdır. Ziyaret öncesinde iletişime geçin.",
      contactLabel:"İletişim ve randevular",contactTitle:"Haydi",contactSubtitle:"konuşalım.",
      contactDesc:"Hizmetleri sormak ve ziyaret zamanını ayarlamak için aşağıdaki bilgileri kullanın.",
      phoneLabel:"Telefon",whatsappLabel:"WhatsApp",whatsappAction:"Randevu için mesaj gönderin",instagramLabel:"Instagram",
      footerTagline:"Tarzınıza göre şekillenen saç güzelliği.",footerAbout:"Hakkında",footerGallery:"Portfolyo",footerAdmin:"Site yönetimi",
      footerTop:"Başa dön ↑",footerBottom:"Saç sanatını ve seçili çalışmaları tanıtmak için tasarlandı.",
      filterAll:"Tümü",filterImages:"Fotoğraflar",filterVideos:"Videolar",filterLinks:"Bağlantılar",
      externalLink:"Bağlantılı içeriği aç",sampleWork:"Portfolyo çalışması",serviceContact:"Ayrıntılar ve randevu için iletişime geçin.",
      hairArtist:"Saç stilisti ve saç tasarımcısı",noResults:"Eşleşen portfolyo çalışması bulunamadı.",
      skip:"Ana içeriğe geç",closeImage:"Görseli kapat"
    },
    hi: {
      gateTitle:"गोलशिफ्तेह लबाफी की वेबसाइट में आपका स्वागत है",gateIntro:"अपनी भाषा चुनें और हेयर स्टाइलिस्ट का पोर्टफोलियो देखने के लिए प्रवेश जाँच पूरी करें।",
      gateLanguage:"भाषा चुनें",gateContinue:"वेबसाइट पर जाएँ",gateSecurityTitle:"आगंतुक सुरक्षा जाँच",
      gateSecurityNote:"बुनियादी ब्राउज़र जाँच सक्रिय है। वास्तविक बॉट सुरक्षा के लिए शामिल Worker के साथ Cloudflare Turnstile सेट करें।",
      gateHuman:"मैं इंसान हूँ, स्वचालित प्रोग्राम नहीं",gateBotPending:"आगे बढ़ने के लिए जाँच पूरी करें।",
      navAbout:"परिचय",navServices:"सेवाएँ",navPortfolio:"पोर्टफोलियो",navContact:"संपर्क और अपॉइंटमेंट",book:"अपॉइंटमेंट लें",
      heroEyebrow:"आपकी पसंद के अनुसार बालों की खूबसूरती",heroTitleA:"आपका अंदाज़,",heroTitleB:"आपकी पहचान।",
      heroBio:"सेवाएँ जानें, चुने हुए काम देखें और अपॉइंटमेंट के लिए गोलशिफ्तेह से संपर्क करें।",
      portfolioBtn:"पोर्टफोलियो देखें",callBtn:"अभी कॉल करें",heroFollow:"नए काम देखने के लिए Instagram फ़ॉलो करें।",
      quickA:"चुने हुए काम",quickADesc:"अपडेट होने वाली गैलरी",quickB:"सीधा संपर्क",quickBDesc:"फ़ोन और सोशल चैनल",
      quickC:"व्यक्तिगत परिचय",quickCDesc:"बदली जा सकने वाली जानकारी और सेवाएँ",
      aboutLabel:"कलाकार से मिलें",aboutTitle:"खूबसूरती बारीकियों में है;",aboutSubtitle:"पहली पसंद से अंतिम रूप तक।",
      aboutCopy:"सेवाओं के बारे में जानें, चुने हुए काम देखें और अपॉइंटमेंट के लिए संपर्क करें।",contactLink:"संपर्क जानकारी",
      servicesLabel:"उपलब्ध सेवाएँ",servicesTitle:"सेवाएँ",servicesSub:"और विशेषज्ञताएँ",
      servicesCopy:"सेवाओं की सूची प्रबंधन पैनल से बदली जा सकती है। जानकारी और अपॉइंटमेंट के लिए संपर्क करें।",
      servicesEmpty:"उपलब्ध सेवाओं के बारे में पूछने के लिए गोलशिफ्तेह से संपर्क करें।",
      galleryLabel:"चुनी हुई गैलरी",galleryTitle:"काम",gallerySubtitle:"और प्रेरणा",
      galleryIntro:"फ़ोटो और वीडियो प्रबंधन पैनल से जोड़े, व्यवस्थित और प्रकाशित किए जा सकते हैं।",
      search:"पोर्टफोलियो में खोजें…",emptyTitle:"गैलरी नए कामों की प्रतीक्षा में है",
      emptyDesc:"नवीनतम पोस्ट के लिए Instagram देखें। चुने हुए वास्तविक काम इस वेबसाइट पर भी जोड़े जा सकते हैं।",
      instagramView:"Instagram देखें",socialTitle:"नए काम Instagram पर देखें।",
      socialDesc:"प्रकाशित फ़ोटो और वीडियो देखने के लिए आधिकारिक Instagram प्रोफ़ाइल खोलें।",instagramGo:"Instagram खोलें",threads:"Threads",
      faqLabel:"उपयोगी जानकारी",faqTitle:"अक्सर पूछे जाने वाले सवाल",faqIntro:"सेवाओं, कीमतों और उपलब्ध समय की सही जानकारी के लिए सीधे संपर्क करें।",
      faq1Q:"अपॉइंटमेंट कैसे लें?",faq1A:"उपयुक्त समय तय करने के लिए कॉल करें या WhatsApp संदेश भेजें।",
      faq2Q:"नए काम कहाँ देख सकते हैं?",faq2A:"गोलशिफ्तेह की Instagram प्रोफ़ाइल देखें। चुने हुए काम वेबसाइट गैलरी में भी दिखते हैं।",
      faq3Q:"सेवाओं की कीमत कैसे तय होती है?",faq3A:"कीमत सेवा और उसके विवरण पर निर्भर करती है। आने से पहले संपर्क करें।",
      contactLabel:"संपर्क और अपॉइंटमेंट",contactTitle:"आइए",contactSubtitle:"बात करें।",
      contactDesc:"सेवाओं के बारे में पूछने और आने का समय तय करने के लिए नीचे दी गई जानकारी का उपयोग करें।",
      phoneLabel:"फ़ोन",whatsappLabel:"WhatsApp",whatsappAction:"अपॉइंटमेंट के लिए संदेश भेजें",instagramLabel:"Instagram",
      footerTagline:"आपकी पसंद के अनुसार बालों की खूबसूरती।",footerAbout:"परिचय",footerGallery:"पोर्टफोलियो",footerAdmin:"साइट प्रबंधन",
      footerTop:"ऊपर जाएँ ↑",footerBottom:"हेयर आर्ट और चुने हुए कामों का परिचय देने के लिए बनाया गया।",
      filterAll:"सभी",filterImages:"फ़ोटो",filterVideos:"वीडियो",filterLinks:"लिंक",
      externalLink:"लिंक की गई सामग्री खोलें",sampleWork:"पोर्टफोलियो आइटम",serviceContact:"जानकारी और अपॉइंटमेंट के लिए संपर्क करें।",
      hairArtist:"हेयर स्टाइलिस्ट और हेयर आर्टिस्ट",noResults:"मिलता-जुलता पोर्टफोलियो आइटम नहीं मिला।",
      skip:"मुख्य सामग्री पर जाएँ",closeImage:"चित्र बंद करें"
    },
    ur: {
      gateTitle:"گلشیفتہ لبافی کی ویب سائٹ میں خوش آمدید",gateIntro:"اپنی زبان منتخب کریں اور ہیئر اسٹائلسٹ کا پورٹ فولیو دیکھنے کے لیے داخلے کی جانچ مکمل کریں۔",
      gateLanguage:"زبان منتخب کریں",gateContinue:"ویب سائٹ میں داخل ہوں",gateSecurityTitle:"وزیٹر کی حفاظتی جانچ",
      gateSecurityNote:"بنیادی براؤزر جانچ فعال ہے۔ حقیقی بوٹ تحفظ کے لیے ساتھ موجود Worker کے ساتھ Cloudflare Turnstile ترتیب دیں۔",
      gateHuman:"میں انسان ہوں، خودکار پروگرام نہیں",gateBotPending:"آگے بڑھنے کے لیے جانچ مکمل کریں۔",
      navAbout:"تعارف",navServices:"خدمات",navPortfolio:"نمونہ کام",navContact:"رابطہ اور وقت",book:"وقت طے کریں",
      heroEyebrow:"آپ کے انداز کے مطابق بالوں کی خوبصورتی",heroTitleA:"آپ کا انداز،",heroTitleB:"آپ کی پہچان۔",
      heroBio:"خدمات جانیں، منتخب کام دیکھیں اور وقت طے کرنے کے لیے گلشیفتہ سے رابطہ کریں۔",
      portfolioBtn:"نمونہ کام دیکھیں",callBtn:"براہ راست کال",heroFollow:"نئے کام دیکھنے کے لیے Instagram فالو کریں۔",
      quickA:"منتخب کام",quickADesc:"اپ ڈیٹ ہونے والی گیلری",quickB:"براہ راست رابطہ",quickBDesc:"فون اور سوشل چینلز",
      quickC:"ذاتی تعارف",quickCDesc:"قابلِ ترمیم معلومات اور خدمات",
      aboutLabel:"آرٹسٹ سے ملیے",aboutTitle:"خوبصورتی تفصیلات میں ہے؛",aboutSubtitle:"انتخاب سے آخری نتیجے تک۔",
      aboutCopy:"خدمات جانیں، منتخب کام دیکھیں اور وقت طے کرنے کے لیے رابطہ کریں۔",contactLink:"رابطے کی معلومات",
      servicesLabel:"پیش کردہ خدمات",servicesTitle:"خدمات",servicesSub:"اور مہارتیں",
      servicesCopy:"خدمات کی فہرست مینجمنٹ پینل سے تبدیل کی جا سکتی ہے۔ تفصیلات اور وقت کے لیے رابطہ کریں۔",
      servicesEmpty:"دستیاب خدمات کے بارے میں پوچھنے کے لیے گلشیفتہ سے رابطہ کریں۔",
      galleryLabel:"منتخب گیلری",galleryTitle:"نمونہ کام",gallerySubtitle:"اور آئیڈیاز",
      galleryIntro:"تصاویر اور ویڈیوز مینجمنٹ پینل سے شامل، ترتیب اور شائع کی جا سکتی ہیں۔",
      search:"نمونہ کام تلاش کریں…",emptyTitle:"گیلری مزید کاموں کی منتظر ہے",
      emptyDesc:"تازہ پوسٹس کے لیے Instagram دیکھیں۔ منتخب حقیقی کام اس ویب سائٹ پر بھی شامل کیے جا سکتے ہیں۔",
      instagramView:"Instagram دیکھیں",socialTitle:"تازہ کام Instagram پر دیکھیں۔",
      socialDesc:"شائع شدہ تصاویر اور ویڈیوز کے لیے آفیشل Instagram پروفائل کھولیں۔",instagramGo:"Instagram کھولیں",threads:"Threads",
      faqLabel:"مفید معلومات",faqTitle:"عام سوالات",faqIntro:"خدمات، قیمتوں اور دستیابی کی درست معلومات کے لیے براہ راست رابطہ کریں۔",
      faq1Q:"وقت کیسے طے کروں؟",faq1A:"مناسب وقت طے کرنے کے لیے کال کریں یا WhatsApp پیغام بھیجیں۔",
      faq2Q:"نئے کام کہاں دیکھ سکتا ہوں؟",faq2A:"گلشیفتہ کا Instagram پروفائل دیکھیں۔ منتخب کام ویب سائٹ کی گیلری میں بھی دکھائے جاتے ہیں۔",
      faq3Q:"خدمات کی قیمت کیسے طے ہوتی ہے؟",faq3A:"قیمت خدمت کی قسم اور تفصیلات پر منحصر ہے۔ آنے سے پہلے رابطہ کریں۔",
      contactLabel:"رابطہ اور وقت",contactTitle:"آئیے",contactSubtitle:"بات کرتے ہیں۔",
      contactDesc:"خدمات کے بارے میں پوچھنے اور آنے کا وقت طے کرنے کے لیے نیچے دی گئی معلومات استعمال کریں۔",
      phoneLabel:"فون",whatsappLabel:"WhatsApp",whatsappAction:"وقت طے کرنے کے لیے پیغام بھیجیں",instagramLabel:"Instagram",
      footerTagline:"آپ کے انداز کے مطابق بالوں کی خوبصورتی۔",footerAbout:"تعارف",footerGallery:"نمونہ کام",footerAdmin:"سائٹ مینجمنٹ",
      footerTop:"اوپر جائیں ↑",footerBottom:"ہیئر آرٹ اور منتخب کاموں کے تعارف کے لیے بنایا گیا۔",
      filterAll:"سب",filterImages:"تصاویر",filterVideos:"ویڈیوز",filterLinks:"لنکس",
      externalLink:"منسلک مواد کھولیں",sampleWork:"نمونہ کام",serviceContact:"تفصیلات اور وقت کے لیے رابطہ کریں۔",
      hairArtist:"ہیئر اسٹائلسٹ اور ہیئر آرٹسٹ",noResults:"مطابق نمونہ کام نہیں ملا۔",
      skip:"مرکزی مواد پر جائیں",closeImage:"تصویر بند کریں"
    },
    ru: {
      gateTitle:"Добро пожаловать на сайт Голшифте Лабафи",gateIntro:"Выберите язык и пройдите проверку, чтобы посмотреть портфолио парикмахера.",
      gateLanguage:"Выберите язык",gateContinue:"Перейти на сайт",gateSecurityTitle:"Проверка безопасности посетителя",
      gateSecurityNote:"Работает базовая проверка браузера. Для подтверждённой защиты от ботов настройте Cloudflare Turnstile с Worker из проекта.",
      gateHuman:"Я человек, а не автоматическая программа",gateBotPending:"Пройдите проверку, чтобы продолжить.",
      navAbout:"О мастере",navServices:"Услуги",navPortfolio:"Портфолио",navContact:"Контакты и запись",book:"Записаться",
      heroEyebrow:"Красота волос в вашем стиле",heroTitleA:"Ваш стиль —",heroTitleB:"ваша подпись.",
      heroBio:"Узнайте об услугах, посмотрите избранные работы и свяжитесь с Голшифте, чтобы записаться.",
      portfolioBtn:"Смотреть портфолио",callBtn:"Позвонить",heroFollow:"Следите за Instagram, чтобы видеть новые работы.",
      quickA:"Избранные работы",quickADesc:"Обновляемая галерея",quickB:"Прямая связь",quickBDesc:"Телефон и соцсети",
      quickC:"Персональная страница",quickCDesc:"Редактируемая информация и услуги",
      aboutLabel:"Знакомство с мастером",aboutTitle:"Красота — в деталях;",aboutSubtitle:"от выбора до результата.",
      aboutCopy:"Узнайте об услугах, посмотрите избранные работы и свяжитесь для записи.",contactLink:"Контактная информация",
      servicesLabel:"Что предлагается",servicesTitle:"Услуги",servicesSub:"и специализации",
      servicesCopy:"Список услуг можно изменить в панели управления. Для подробностей и записи свяжитесь с мастером.",
      servicesEmpty:"Свяжитесь с Голшифте, чтобы узнать о доступных услугах.",
      galleryLabel:"Избранная галерея",galleryTitle:"Работы",gallerySubtitle:"и идеи",
      galleryIntro:"Фотографии и видео можно добавлять, сортировать и публиковать через панель управления.",
      search:"Поиск по портфолио…",emptyTitle:"Галерея ждёт новые работы",
      emptyDesc:"Посетите Instagram, чтобы увидеть последние публикации. Избранные работы можно добавить и на этот сайт.",
      instagramView:"Открыть Instagram",socialTitle:"Смотрите новые работы в Instagram.",
      socialDesc:"Перейдите в официальный профиль Instagram, чтобы увидеть опубликованные фото и видео.",instagramGo:"Перейти в Instagram",threads:"Threads",
      faqLabel:"Полезная информация",faqTitle:"Частые вопросы",faqIntro:"За точной информацией об услугах, ценах и времени лучше обращаться напрямую.",
      faq1Q:"Как записаться?",faq1A:"Позвоните или отправьте сообщение в WhatsApp, чтобы согласовать удобное время.",
      faq2Q:"Где посмотреть новые работы?",faq2A:"Посетите профиль Голшифте в Instagram. Избранные работы также представлены в галерее сайта.",
      faq3Q:"Как формируются цены?",faq3A:"Стоимость зависит от вида услуги и её особенностей. Свяжитесь с мастером до визита.",
      contactLabel:"Контакты и запись",contactTitle:"Давайте",contactSubtitle:"обсудим детали.",
      contactDesc:"Используйте контакты ниже, чтобы узнать об услугах и согласовать визит.",
      phoneLabel:"Телефон",whatsappLabel:"WhatsApp",whatsappAction:"Отправить сообщение для записи",instagramLabel:"Instagram",
      footerTagline:"Красота волос в вашем стиле.",footerAbout:"О мастере",footerGallery:"Портфолио",footerAdmin:"Управление сайтом",
      footerTop:"Наверх ↑",footerBottom:"Сайт создан для знакомства с искусством укладки и работами мастера.",
      filterAll:"Все",filterImages:"Фото",filterVideos:"Видео",filterLinks:"Ссылки",
      externalLink:"Открыть связанный материал",sampleWork:"Работа",serviceContact:"Свяжитесь для подробностей и записи.",
      hairArtist:"Парикмахер и стилист по волосам",noResults:"Подходящие работы не найдены.",
      skip:"Перейти к основному содержимому",closeImage:"Закрыть изображение"
    },
    uk: {
      gateTitle:"Вітаємо на сайті Голшіфте Лабафі",gateIntro:"Оберіть мову та пройдіть перевірку, щоб переглянути портфоліо майстрині.",
      gateLanguage:"Оберіть мову",gateContinue:"Перейти на сайт",gateSecurityTitle:"Перевірка безпеки відвідувача",
      gateSecurityNote:"Працює базова перевірка браузера. Для підтвердженого захисту від ботів налаштуйте Cloudflare Turnstile з Worker у проєкті.",
      gateHuman:"Я людина, а не автоматизована програма",gateBotPending:"Пройдіть перевірку, щоб продовжити.",
      navAbout:"Про майстриню",navServices:"Послуги",navPortfolio:"Портфоліо",navContact:"Контакти та запис",book:"Записатися",
      heroEyebrow:"Краса волосся у вашому стилі",heroTitleA:"Ваш стиль —",heroTitleB:"ваш підпис.",
      heroBio:"Дізнайтеся про послуги, перегляньте вибрані роботи та зв’яжіться з Голшіфте, щоб домовитися про візит.",
      portfolioBtn:"Переглянути портфоліо",callBtn:"Зателефонувати",heroFollow:"Стежте за Instagram, щоб бачити нові роботи.",
      quickA:"Вибрані роботи",quickADesc:"Галерея, яку можна оновлювати",quickB:"Прямий зв’язок",quickBDesc:"Телефон і соцмережі",
      quickC:"Персональна сторінка",quickCDesc:"Інформація та послуги, які можна змінювати",
      aboutLabel:"Знайомство з майстринею",aboutTitle:"Краса — у деталях;",aboutSubtitle:"від вибору до результату.",
      aboutCopy:"Дізнайтеся про послуги, перегляньте роботи та зв’яжіться для запису.",contactLink:"Контактна інформація",
      servicesLabel:"Що пропонується",servicesTitle:"Послуги",servicesSub:"та спеціалізації",
      servicesCopy:"Список послуг можна змінювати в панелі керування. Для деталей і запису зв’яжіться з майстринею.",
      servicesEmpty:"Зв’яжіться з Голшіфте, щоб дізнатися про доступні послуги.",
      galleryLabel:"Вибрана галерея",galleryTitle:"Роботи",gallerySubtitle:"та натхнення",
      galleryIntro:"Фото й відео можна додавати, упорядковувати та публікувати з панелі керування.",
      search:"Пошук у портфоліо…",emptyTitle:"Галерея чекає на нові роботи",
      emptyDesc:"Відвідайте Instagram, щоб побачити останні публікації. Вибрані роботи можна додати й на цей сайт.",
      instagramView:"Переглянути Instagram",socialTitle:"Дивіться нові роботи в Instagram.",
      socialDesc:"Відкрийте офіційний профіль Instagram, щоб переглянути опубліковані фото й відео.",instagramGo:"Відкрити Instagram",threads:"Threads",
      faqLabel:"Корисна інформація",faqTitle:"Поширені запитання",faqIntro:"Щоб дізнатися точні умови послуг, ціни та доступний час, краще зв’язатися напряму.",
      faq1Q:"Як записатися?",faq1A:"Зателефонуйте або надішліть повідомлення у WhatsApp, щоб узгодити зручний час.",
      faq2Q:"Де подивитися нові роботи?",faq2A:"Відвідайте Instagram Голшіфте. Вибрані роботи також показані в галереї сайту.",
      faq3Q:"Як визначається вартість послуг?",faq3A:"Ціна залежить від виду послуги та її деталей. Зв’яжіться з майстринею до візиту.",
      contactLabel:"Контакти та запис",contactTitle:"Почнімо",contactSubtitle:"розмову.",
      contactDesc:"Скористайтеся контактами нижче, щоб запитати про послуги та домовитися про візит.",
      phoneLabel:"Телефон",whatsappLabel:"WhatsApp",whatsappAction:"Надіслати повідомлення для запису",instagramLabel:"Instagram",
      footerTagline:"Краса волосся у вашому стилі.",footerAbout:"Про майстриню",footerGallery:"Портфоліо",footerAdmin:"Керування сайтом",
      footerTop:"Нагору ↑",footerBottom:"Створено для представлення перукарського мистецтва та вибраних робіт.",
      filterAll:"Усі",filterImages:"Фото",filterVideos:"Відео",filterLinks:"Посилання",
      externalLink:"Відкрити пов’язаний матеріал",sampleWork:"Робота",serviceContact:"Зв’яжіться для деталей і запису.",
      hairArtist:"Перукарка та стилістка волосся",noResults:"Відповідних робіт не знайдено.",
      skip:"Перейти до основного вмісту",closeImage:"Закрити зображення"
    },
    fr: {
      gateTitle:"Bienvenue sur le site de Golshifteh Labafi",gateIntro:"Choisissez votre langue et effectuez le contrôle d’accès pour découvrir le portfolio de la coiffeuse.",
      gateLanguage:"Choisir une langue",gateContinue:"Entrer sur le site",gateSecurityTitle:"Vérification de sécurité du visiteur",
      gateSecurityNote:"Un contrôle de base du navigateur est actif. Pour une protection anti-bot vérifiée, configurez Cloudflare Turnstile avec le Worker fourni.",
      gateHuman:"Je suis une personne, pas un programme automatisé",gateBotPending:"Terminez la vérification pour continuer.",
      navAbout:"À propos",navServices:"Services",navPortfolio:"Portfolio",navContact:"Contact et rendez-vous",book:"Prendre rendez-vous",
      heroEyebrow:"La beauté des cheveux selon votre style",heroTitleA:"Votre style,",heroTitleB:"votre signature.",
      heroBio:"Découvrez les services, parcourez les réalisations et contactez Golshifteh pour prendre rendez-vous.",
      portfolioBtn:"Voir le portfolio",callBtn:"Appeler",heroFollow:"Suivez Instagram pour découvrir les dernières réalisations.",
      quickA:"Réalisations choisies",quickADesc:"Galerie actualisable",quickB:"Contact direct",quickBDesc:"Téléphone et réseaux sociaux",
      quickC:"Profil personnel",quickCDesc:"Informations et services modifiables",
      aboutLabel:"Rencontrer l’artiste",aboutTitle:"La beauté est dans les détails ;",aboutSubtitle:"du premier choix au résultat final.",
      aboutCopy:"Découvrez les services, parcourez les réalisations et contactez-nous pour un rendez-vous.",contactLink:"Coordonnées",
      servicesLabel:"Prestations proposées",servicesTitle:"Services",servicesSub:"et spécialités",
      servicesCopy:"La liste des services peut être modifiée depuis le panneau d’administration. Contactez Golshifteh pour plus de détails.",
      servicesEmpty:"Contactez Golshifteh pour connaître les services disponibles.",
      galleryLabel:"Galerie sélectionnée",galleryTitle:"Réalisations",gallerySubtitle:"et inspiration",
      galleryIntro:"Les photos et vidéos peuvent être ajoutées, organisées et publiées depuis le panneau d’administration.",
      search:"Rechercher dans le portfolio…",emptyTitle:"La galerie attend de nouvelles réalisations",
      emptyDesc:"Consultez Instagram pour voir les dernières publications. Des réalisations sélectionnées peuvent aussi être ajoutées ici.",
      instagramView:"Voir Instagram",socialTitle:"Découvrez les dernières réalisations sur Instagram.",
      socialDesc:"Ouvrez le profil Instagram officiel pour voir les photos et vidéos publiées.",instagramGo:"Ouvrir Instagram",threads:"Threads",
      faqLabel:"Informations utiles",faqTitle:"Questions fréquentes",faqIntro:"Pour connaître précisément les services, les tarifs et les disponibilités, contactez directement la coiffeuse.",
      faq1Q:"Comment prendre rendez-vous ?",faq1A:"Appelez ou envoyez un message WhatsApp pour convenir d’un horaire.",
      faq2Q:"Où voir les nouvelles réalisations ?",faq2A:"Consultez le profil Instagram de Golshifteh. Une sélection est également présentée dans la galerie du site.",
      faq3Q:"Comment les tarifs sont-ils fixés ?",faq3A:"Le prix dépend du service et de ses détails. Contactez Golshifteh avant votre visite.",
      contactLabel:"Contact et rendez-vous",contactTitle:"Commençons",contactSubtitle:"par échanger.",
      contactDesc:"Utilisez les coordonnées ci-dessous pour poser vos questions et organiser une visite.",
      phoneLabel:"Téléphone",whatsappLabel:"WhatsApp",whatsappAction:"Envoyer un message pour un rendez-vous",instagramLabel:"Instagram",
      footerTagline:"La beauté des cheveux selon votre style.",footerAbout:"À propos",footerGallery:"Portfolio",footerAdmin:"Administration du site",
      footerTop:"Retour en haut ↑",footerBottom:"Créé pour présenter l’art de la coiffure et les réalisations sélectionnées.",
      filterAll:"Tout",filterImages:"Photos",filterVideos:"Vidéos",filterLinks:"Liens",
      externalLink:"Ouvrir le contenu lié",sampleWork:"Réalisation",serviceContact:"Contactez-nous pour les détails et les rendez-vous.",
      hairArtist:"Coiffeuse et styliste capillaire",noResults:"Aucune réalisation correspondante.",
      skip:"Aller au contenu principal",closeImage:"Fermer l’image"
    },
    de: {
      gateTitle:"Willkommen auf der Website von Golshifteh Labafi",gateIntro:"Wählen Sie Ihre Sprache und schließen Sie die Eingangsprüfung ab, um das Portfolio der Haarstylistin anzusehen.",
      gateLanguage:"Sprache auswählen",gateContinue:"Website öffnen",gateSecurityTitle:"Sicherheitsprüfung für Besucher",
      gateSecurityNote:"Eine grundlegende Browserprüfung ist aktiv. Für verifizierten Bot-Schutz richten Sie Cloudflare Turnstile mit dem enthaltenen Worker ein.",
      gateHuman:"Ich bin ein Mensch und kein automatisiertes Programm",gateBotPending:"Bitte schließen Sie die Prüfung ab, um fortzufahren.",
      navAbout:"Über mich",navServices:"Leistungen",navPortfolio:"Portfolio",navContact:"Kontakt und Termin",book:"Termin vereinbaren",
      heroEyebrow:"Haarschönheit passend zu Ihrem Stil",heroTitleA:"Ihr Stil,",heroTitleB:"Ihre Signatur.",
      heroBio:"Entdecken Sie die Leistungen, sehen Sie ausgewählte Arbeiten und kontaktieren Sie Golshifteh für einen Termin.",
      portfolioBtn:"Portfolio ansehen",callBtn:"Jetzt anrufen",heroFollow:"Folgen Sie Instagram für die neuesten Arbeiten.",
      quickA:"Ausgewählte Arbeiten",quickADesc:"Aktualisierbare Galerie",quickB:"Direkter Kontakt",quickBDesc:"Telefon und soziale Netzwerke",
      quickC:"Persönliches Profil",quickCDesc:"Bearbeitbare Angaben und Leistungen",
      aboutLabel:"Die Stylistin kennenlernen",aboutTitle:"Schönheit steckt im Detail;",aboutSubtitle:"von der ersten Wahl bis zum Ergebnis.",
      aboutCopy:"Informieren Sie sich über Leistungen, sehen Sie ausgewählte Arbeiten und nehmen Sie Kontakt auf.",contactLink:"Kontaktinformationen",
      servicesLabel:"Angebot",servicesTitle:"Leistungen",servicesSub:"und Schwerpunkte",
      servicesCopy:"Die Leistungsliste kann im Verwaltungsbereich bearbeitet werden. Für Details und Termine kontaktieren Sie Golshifteh.",
      servicesEmpty:"Kontaktieren Sie Golshifteh, um verfügbare Leistungen zu erfragen.",
      galleryLabel:"Ausgewählte Galerie",galleryTitle:"Arbeiten",gallerySubtitle:"und Inspiration",
      galleryIntro:"Fotos und Videos können im Verwaltungsbereich hinzugefügt, sortiert und veröffentlicht werden.",
      search:"Portfolio durchsuchen…",emptyTitle:"Die Galerie wartet auf weitere Arbeiten",
      emptyDesc:"Besuchen Sie Instagram für die neuesten Beiträge. Ausgewählte Arbeiten können auch auf dieser Website erscheinen.",
      instagramView:"Instagram ansehen",socialTitle:"Entdecken Sie neue Arbeiten auf Instagram.",
      socialDesc:"Öffnen Sie das offizielle Instagram-Profil für veröffentlichte Fotos und Videos.",instagramGo:"Instagram öffnen",threads:"Threads",
      faqLabel:"Nützliche Informationen",faqTitle:"Häufige Fragen",faqIntro:"Für genaue Angaben zu Leistungen, Preisen und Terminen ist eine direkte Anfrage am besten.",
      faq1Q:"Wie vereinbare ich einen Termin?",faq1A:"Rufen Sie an oder senden Sie eine WhatsApp-Nachricht, um eine passende Zeit abzustimmen.",
      faq2Q:"Wo finde ich neue Arbeiten?",faq2A:"Besuchen Sie Golshiftehs Instagram-Profil. Ausgewählte Arbeiten werden auch in der Website-Galerie gezeigt.",
      faq3Q:"Wie werden die Preise festgelegt?",faq3A:"Der Preis hängt von der Leistung und ihren Einzelheiten ab. Kontaktieren Sie Golshifteh vor Ihrem Besuch.",
      contactLabel:"Kontakt und Termine",contactTitle:"Lassen Sie uns",contactSubtitle:"ins Gespräch kommen.",
      contactDesc:"Nutzen Sie die folgenden Kontaktdaten, um Fragen zu stellen und einen Besuch zu vereinbaren.",
      phoneLabel:"Telefon",whatsappLabel:"WhatsApp",whatsappAction:"Nachricht zur Terminvereinbarung senden",instagramLabel:"Instagram",
      footerTagline:"Haarschönheit passend zu Ihrem Stil.",footerAbout:"Über mich",footerGallery:"Portfolio",footerAdmin:"Website-Verwaltung",
      footerTop:"Nach oben ↑",footerBottom:"Gestaltet, um Haarkunst und ausgewählte Arbeiten vorzustellen.",
      filterAll:"Alle",filterImages:"Fotos",filterVideos:"Videos",filterLinks:"Links",
      externalLink:"Verknüpften Inhalt öffnen",sampleWork:"Portfolio-Arbeit",serviceContact:"Für Details und Termine kontaktieren.",
      hairArtist:"Friseurin und Haarstylistin",noResults:"Keine passenden Arbeiten gefunden.",
      skip:"Zum Hauptinhalt springen",closeImage:"Bild schließen"
    },
    es: {
      gateTitle:"Bienvenido al sitio de Golshifteh Labafi",gateIntro:"Elige tu idioma y completa la verificación de acceso para ver el portafolio de la estilista.",
      gateLanguage:"Elige un idioma",gateContinue:"Entrar al sitio",gateSecurityTitle:"Verificación de seguridad del visitante",
      gateSecurityNote:"La comprobación básica del navegador está activa. Para una protección verificada contra bots, configura Cloudflare Turnstile con el Worker incluido.",
      gateHuman:"Soy una persona, no un programa automatizado",gateBotPending:"Completa la verificación para continuar.",
      navAbout:"Sobre mí",navServices:"Servicios",navPortfolio:"Portafolio",navContact:"Contacto y citas",book:"Reservar cita",
      heroEyebrow:"Belleza capilar con tu propio estilo",heroTitleA:"Tu estilo,",heroTitleB:"tu sello personal.",
      heroBio:"Conoce los servicios, descubre trabajos seleccionados y contacta con Golshifteh para concertar una cita.",
      portfolioBtn:"Ver portafolio",callBtn:"Llamar ahora",heroFollow:"Sigue Instagram para ver los últimos trabajos.",
      quickA:"Trabajos seleccionados",quickADesc:"Galería actualizable",quickB:"Contacto directo",quickBDesc:"Teléfono y redes sociales",
      quickC:"Perfil personal",quickCDesc:"Información y servicios editables",
      aboutLabel:"Conoce a la artista",aboutTitle:"La belleza está en los detalles;",aboutSubtitle:"desde la elección hasta el resultado.",
      aboutCopy:"Conoce los servicios, explora los trabajos y contacta para concertar una cita.",contactLink:"Datos de contacto",
      servicesLabel:"Qué se ofrece",servicesTitle:"Servicios",servicesSub:"y especialidades",
      servicesCopy:"La lista de servicios se puede editar desde el panel de administración. Contacta para más información y citas.",
      servicesEmpty:"Contacta con Golshifteh para consultar los servicios disponibles.",
      galleryLabel:"Galería seleccionada",galleryTitle:"Trabajos",gallerySubtitle:"e inspiración",
      galleryIntro:"Puedes añadir, ordenar y publicar fotos y vídeos desde el panel de administración.",
      search:"Buscar en el portafolio…",emptyTitle:"La galería espera nuevos trabajos",
      emptyDesc:"Visita Instagram para ver las publicaciones recientes. También se pueden añadir aquí trabajos seleccionados.",
      instagramView:"Ver Instagram",socialTitle:"Descubre los últimos trabajos en Instagram.",
      socialDesc:"Abre el perfil oficial de Instagram para ver fotos y vídeos publicados.",instagramGo:"Ir a Instagram",threads:"Threads",
      faqLabel:"Información útil",faqTitle:"Preguntas frecuentes",faqIntro:"Para conocer con exactitud los servicios, precios y disponibilidad, lo mejor es contactar directamente.",
      faq1Q:"¿Cómo puedo reservar una cita?",faq1A:"Llama o envía un mensaje por WhatsApp para acordar una hora.",
      faq2Q:"¿Dónde puedo ver los trabajos recientes?",faq2A:"Visita el perfil de Instagram de Golshifteh. También hay trabajos seleccionados en la galería del sitio.",
      faq3Q:"¿Cómo se determinan los precios?",faq3A:"El precio depende del servicio y de sus detalles. Contacta antes de tu visita.",
      contactLabel:"Contacto y citas",contactTitle:"Empecemos",contactSubtitle:"a conversar.",
      contactDesc:"Usa los datos de contacto para preguntar por los servicios y concertar una visita.",
      phoneLabel:"Teléfono",whatsappLabel:"WhatsApp",whatsappAction:"Enviar mensaje para concertar una cita",instagramLabel:"Instagram",
      footerTagline:"Belleza capilar con tu propio estilo.",footerAbout:"Sobre mí",footerGallery:"Portafolio",footerAdmin:"Administración del sitio",
      footerTop:"Volver arriba ↑",footerBottom:"Diseñado para presentar el arte del cabello y trabajos seleccionados.",
      filterAll:"Todo",filterImages:"Fotos",filterVideos:"Vídeos",filterLinks:"Enlaces",
      externalLink:"Abrir contenido enlazado",sampleWork:"Trabajo del portafolio",serviceContact:"Contacta para más detalles y citas.",
      hairArtist:"Peluquera y estilista capilar",noResults:"No se encontraron trabajos coincidentes.",
      skip:"Ir al contenido principal",closeImage:"Cerrar imagen"
    },
    it: {
      gateTitle:"Benvenuti sul sito di Golshifteh Labafi",gateIntro:"Scegli la lingua e completa il controllo d’ingresso per vedere il portfolio della hairstylist.",
      gateLanguage:"Scegli la lingua",gateContinue:"Entra nel sito",gateSecurityTitle:"Controllo di sicurezza del visitatore",
      gateSecurityNote:"È attivo un controllo di base del browser. Per una protezione verificata dai bot, configura Cloudflare Turnstile con il Worker incluso.",
      gateHuman:"Sono una persona, non un programma automatico",gateBotPending:"Completa il controllo per continuare.",
      navAbout:"Chi sono",navServices:"Servizi",navPortfolio:"Portfolio",navContact:"Contatti e appuntamenti",book:"Prenota un appuntamento",
      heroEyebrow:"La bellezza dei capelli secondo il tuo stile",heroTitleA:"Il tuo stile,",heroTitleB:"la tua firma.",
      heroBio:"Scopri i servizi, guarda i lavori selezionati e contatta Golshifteh per fissare un appuntamento.",
      portfolioBtn:"Guarda il portfolio",callBtn:"Chiama ora",heroFollow:"Segui Instagram per vedere gli ultimi lavori.",
      quickA:"Lavori selezionati",quickADesc:"Galleria aggiornabile",quickB:"Contatto diretto",quickBDesc:"Telefono e social network",
      quickC:"Profilo personale",quickCDesc:"Informazioni e servizi modificabili",
      aboutLabel:"Conosci l’artista",aboutTitle:"La bellezza è nei dettagli;",aboutSubtitle:"dalla scelta iniziale al risultato.",
      aboutCopy:"Scopri i servizi, guarda i lavori selezionati e contatta Golshifteh per un appuntamento.",contactLink:"Informazioni di contatto",
      servicesLabel:"Cosa viene offerto",servicesTitle:"Servizi",servicesSub:"e specializzazioni",
      servicesCopy:"L’elenco dei servizi è modificabile dal pannello di gestione. Contatta Golshifteh per dettagli e appuntamenti.",
      servicesEmpty:"Contatta Golshifteh per conoscere i servizi disponibili.",
      galleryLabel:"Galleria selezionata",galleryTitle:"Lavori",gallerySubtitle:"e ispirazione",
      galleryIntro:"Foto e video possono essere aggiunti, ordinati e pubblicati dal pannello di gestione.",
      search:"Cerca nel portfolio…",emptyTitle:"La galleria attende nuovi lavori",
      emptyDesc:"Visita Instagram per vedere i post più recenti. I lavori selezionati possono essere aggiunti anche a questo sito.",
      instagramView:"Guarda Instagram",socialTitle:"Scopri gli ultimi lavori su Instagram.",
      socialDesc:"Apri il profilo Instagram ufficiale per vedere foto e video pubblicati.",instagramGo:"Apri Instagram",threads:"Threads",
      faqLabel:"Informazioni utili",faqTitle:"Domande frequenti",faqIntro:"Per dettagli precisi su servizi, prezzi e disponibilità, il contatto diretto è la scelta migliore.",
      faq1Q:"Come posso fissare un appuntamento?",faq1A:"Chiama o invia un messaggio WhatsApp per concordare un orario.",
      faq2Q:"Dove posso vedere i lavori recenti?",faq2A:"Visita il profilo Instagram di Golshifteh. Alcuni lavori sono mostrati anche nella galleria del sito.",
      faq3Q:"Come vengono stabiliti i prezzi?",faq3A:"Il prezzo dipende dal servizio e dai suoi dettagli. Contatta Golshifteh prima della visita.",
      contactLabel:"Contatti e appuntamenti",contactTitle:"Iniziamo",contactSubtitle:"a parlarne.",
      contactDesc:"Usa i recapiti qui sotto per chiedere informazioni e fissare una visita.",
      phoneLabel:"Telefono",whatsappLabel:"WhatsApp",whatsappAction:"Invia un messaggio per fissare un appuntamento",instagramLabel:"Instagram",
      footerTagline:"La bellezza dei capelli secondo il tuo stile.",footerAbout:"Chi sono",footerGallery:"Portfolio",footerAdmin:"Gestione sito",
      footerTop:"Torna in alto ↑",footerBottom:"Creato per presentare l’arte dei capelli e i lavori selezionati.",
      filterAll:"Tutti",filterImages:"Foto",filterVideos:"Video",filterLinks:"Link",
      externalLink:"Apri il contenuto collegato",sampleWork:"Lavoro del portfolio",serviceContact:"Contatta per dettagli e appuntamenti.",
      hairArtist:"Parrucchiera e hair stylist",noResults:"Nessun lavoro corrispondente trovato.",
      skip:"Vai al contenuto principale",closeImage:"Chiudi immagine"
    },
    pt: {
      gateTitle:"Bem-vindo ao site de Golshifteh Labafi",gateIntro:"Escolha o seu idioma e conclua a verificação de entrada para ver o portfólio da cabeleireira.",
      gateLanguage:"Escolha o idioma",gateContinue:"Entrar no site",gateSecurityTitle:"Verificação de segurança do visitante",
      gateSecurityNote:"A verificação básica do navegador está ativa. Para proteção verificada contra bots, configure o Cloudflare Turnstile com o Worker incluído.",
      gateHuman:"Sou uma pessoa, não um programa automatizado",gateBotPending:"Conclua a verificação para continuar.",
      navAbout:"Sobre",navServices:"Serviços",navPortfolio:"Portfólio",navContact:"Contato e agendamento",book:"Agendar horário",
      heroEyebrow:"Beleza dos cabelos com o seu estilo",heroTitleA:"Seu estilo,",heroTitleB:"sua assinatura.",
      heroBio:"Conheça os serviços, veja trabalhos selecionados e entre em contato com Golshifteh para agendar.",
      portfolioBtn:"Ver portfólio",callBtn:"Ligar agora",heroFollow:"Siga o Instagram para ver os trabalhos mais recentes.",
      quickA:"Trabalhos selecionados",quickADesc:"Galeria atualizável",quickB:"Contato direto",quickBDesc:"Telefone e redes sociais",
      quickC:"Perfil pessoal",quickCDesc:"Informações e serviços editáveis",
      aboutLabel:"Conheça a artista",aboutTitle:"A beleza está nos detalhes;",aboutSubtitle:"da escolha ao resultado final.",
      aboutCopy:"Conheça os serviços, explore os trabalhos e entre em contato para agendar.",contactLink:"Informações de contato",
      servicesLabel:"O que é oferecido",servicesTitle:"Serviços",servicesSub:"e especialidades",
      servicesCopy:"A lista de serviços pode ser editada no painel de gestão. Entre em contato para detalhes e agendamentos.",
      servicesEmpty:"Entre em contato com Golshifteh para saber quais serviços estão disponíveis.",
      galleryLabel:"Galeria selecionada",galleryTitle:"Trabalhos",gallerySubtitle:"e inspiração",
      galleryIntro:"Fotos e vídeos podem ser adicionados, organizados e publicados no painel de gestão.",
      search:"Pesquisar no portfólio…",emptyTitle:"A galeria aguarda novos trabalhos",
      emptyDesc:"Visite o Instagram para ver as publicações mais recentes. Trabalhos selecionados também podem ser adicionados aqui.",
      instagramView:"Ver Instagram",socialTitle:"Veja os trabalhos mais recentes no Instagram.",
      socialDesc:"Acesse o perfil oficial do Instagram para ver fotos e vídeos publicados.",instagramGo:"Abrir Instagram",threads:"Threads",
      faqLabel:"Informações úteis",faqTitle:"Perguntas frequentes",faqIntro:"Para informações exatas sobre serviços, preços e horários, entre em contato diretamente.",
      faq1Q:"Como posso agendar um horário?",faq1A:"Ligue ou envie uma mensagem pelo WhatsApp para combinar um horário.",
      faq2Q:"Onde posso ver os trabalhos recentes?",faq2A:"Visite o perfil de Instagram de Golshifteh. Alguns trabalhos também aparecem na galeria do site.",
      faq3Q:"Como os preços são definidos?",faq3A:"O preço depende do serviço e dos seus detalhes. Entre em contato antes da visita.",
      contactLabel:"Contato e agendamentos",contactTitle:"Vamos começar",contactSubtitle:"uma conversa.",
      contactDesc:"Use os contatos abaixo para perguntar sobre os serviços e combinar uma visita.",
      phoneLabel:"Telefone",whatsappLabel:"WhatsApp",whatsappAction:"Enviar mensagem para agendar",instagramLabel:"Instagram",
      footerTagline:"Beleza dos cabelos com o seu estilo.",footerAbout:"Sobre",footerGallery:"Portfólio",footerAdmin:"Gestão do site",
      footerTop:"Voltar ao topo ↑",footerBottom:"Criado para apresentar a arte dos cabelos e trabalhos selecionados.",
      filterAll:"Todos",filterImages:"Fotos",filterVideos:"Vídeos",filterLinks:"Links",
      externalLink:"Abrir conteúdo vinculado",sampleWork:"Trabalho do portfólio",serviceContact:"Entre em contato para detalhes e agendamentos.",
      hairArtist:"Cabeleireira e hairstylist",noResults:"Nenhum trabalho correspondente foi encontrado.",
      skip:"Ir para o conteúdo principal",closeImage:"Fechar imagem"
    },
    zh: {
      gateTitle:"欢迎访问 Golshifteh Labafi 网站",gateIntro:"请选择语言并完成进入检查，查看发型师作品集。",
      gateLanguage:"选择语言",gateContinue:"进入网站",gateSecurityTitle:"访客安全检查",
      gateSecurityNote:"基础浏览器检查已启用。若要获得经过验证的机器人防护，请使用项目附带的 Worker 配置 Cloudflare Turnstile。",
      gateHuman:"我是用户，不是自动化程序",gateBotPending:"请完成检查后继续。",
      navAbout:"关于",navServices:"服务",navPortfolio:"作品集",navContact:"联系与预约",book:"预约时间",
      heroEyebrow:"贴合个人风格的秀发之美",heroTitleA:"你的风格，",heroTitleB:"你的标志。",
      heroBio:"了解服务、浏览精选作品，并联系 Golshifteh 预约。",
      portfolioBtn:"查看作品",callBtn:"立即致电",heroFollow:"关注 Instagram，查看最新作品。",
      quickA:"精选作品",quickADesc:"可更新的作品画廊",quickB:"直接联系",quickBDesc:"电话与社交平台",
      quickC:"个人介绍",quickCDesc:"可编辑的资料与服务",
      aboutLabel:"认识发型师",aboutTitle:"美在细节之中；",aboutSubtitle:"从选择到最终效果。",
      aboutCopy:"了解服务、浏览精选作品，并联系我们安排预约。",contactLink:"联系方式",
      servicesLabel:"服务项目",servicesTitle:"服务",servicesSub:"与专长",
      servicesCopy:"服务列表可在管理面板中编辑。详情及预约请联系 Golshifteh。",
      servicesEmpty:"请联系 Golshifteh 咨询可提供的服务。",
      galleryLabel:"精选画廊",galleryTitle:"作品",gallerySubtitle:"与灵感",
      galleryIntro:"可通过管理面板添加、排序和发布照片及视频。",
      search:"搜索作品…",emptyTitle:"画廊正在等待更多作品",
      emptyDesc:"访问 Instagram 查看最新动态。精选作品也可以添加到本网站。",
      instagramView:"查看 Instagram",socialTitle:"在 Instagram 查看最新作品。",
      socialDesc:"打开官方 Instagram 主页，浏览已发布的照片和视频。",instagramGo:"打开 Instagram",threads:"Threads",
      faqLabel:"实用信息",faqTitle:"常见问题",faqIntro:"如需了解服务、价格和时间安排，请直接联系。",
      faq1Q:"如何预约？",faq1A:"请致电或发送 WhatsApp 消息，协商合适的时间。",
      faq2Q:"在哪里查看最新作品？",faq2A:"请访问 Golshifteh 的 Instagram 主页。精选作品也会展示在网站画廊中。",
      faq3Q:"服务价格如何确定？",faq3A:"价格取决于服务类型及具体要求。到访前请先联系。",
      contactLabel:"联系与预约",contactTitle:"让我们",contactSubtitle:"开始交流。",
      contactDesc:"请使用以下联系方式咨询服务并安排到访时间。",
      phoneLabel:"电话",whatsappLabel:"WhatsApp",whatsappAction:"发送消息预约",instagramLabel:"Instagram",
      footerTagline:"贴合个人风格的秀发之美。",footerAbout:"关于",footerGallery:"作品集",footerAdmin:"网站管理",
      footerTop:"返回顶部 ↑",footerBottom:"用于展示发型艺术与精选作品。",
      filterAll:"全部",filterImages:"照片",filterVideos:"视频",filterLinks:"链接",
      externalLink:"打开外部内容",sampleWork:"作品",serviceContact:"联系以了解详情和预约。",
      hairArtist:"发型师",noResults:"没有找到符合条件的作品。",
      skip:"跳转到主要内容",closeImage:"关闭图片"
    },
    ja: {
      gateTitle:"Golshifteh Labafi のウェブサイトへようこそ",gateIntro:"言語を選択し、入場チェックを完了してヘアスタイリストの作品をご覧ください。",
      gateLanguage:"言語を選択",gateContinue:"サイトに入る",gateSecurityTitle:"訪問者のセキュリティ確認",
      gateSecurityNote:"基本的なブラウザ確認が有効です。検証済みのボット対策には、付属の Worker と Cloudflare Turnstile を設定してください。",
      gateHuman:"私は人間であり、自動プログラムではありません",gateBotPending:"続行するには確認を完了してください。",
      navAbout:"プロフィール",navServices:"サービス",navPortfolio:"作品",navContact:"連絡・予約",book:"予約する",
      heroEyebrow:"あなたのスタイルに合わせたヘアの美しさ",heroTitleA:"あなたのスタイル、",heroTitleB:"あなたの個性。",
      heroBio:"サービスを確認し、作品をご覧になり、予約について Golshifteh までご連絡ください。",
      portfolioBtn:"作品を見る",callBtn:"電話する",heroFollow:"最新の作品は Instagram をフォローしてご覧ください。",
      quickA:"おすすめの作品",quickADesc:"更新可能なギャラリー",quickB:"直接連絡",quickBDesc:"電話とSNS",
      quickC:"プロフィール",quickCDesc:"編集可能な情報とサービス",
      aboutLabel:"スタイリスト紹介",aboutTitle:"美しさは細部に宿る。",aboutSubtitle:"最初の選択から仕上がりまで。",
      aboutCopy:"サービスや作品をご覧になり、予約についてお問い合わせください。",contactLink:"連絡先",
      servicesLabel:"提供サービス",servicesTitle:"サービス",servicesSub:"と専門分野",
      servicesCopy:"サービス一覧は管理パネルから編集できます。詳細や予約についてはお問い合わせください。",
      servicesEmpty:"提供可能なサービスについて Golshifteh までお問い合わせください。",
      galleryLabel:"おすすめギャラリー",galleryTitle:"作品",gallerySubtitle:"とアイデア",
      galleryIntro:"写真や動画は管理パネルから追加、並べ替え、公開できます。",
      search:"作品を検索…",emptyTitle:"新しい作品をお待ちしています",
      emptyDesc:"最新の投稿は Instagram でご覧ください。選んだ作品はこのサイトにも追加できます。",
      instagramView:"Instagramを見る",socialTitle:"最新の作品を Instagram でご覧ください。",
      socialDesc:"公式 Instagram プロフィールで公開済みの写真や動画をご覧ください。",instagramGo:"Instagramへ",threads:"Threads",
      faqLabel:"ご案内",faqTitle:"よくある質問",faqIntro:"サービス、料金、予約可能時間の詳細は直接お問い合わせください。",
      faq1Q:"予約するには？",faq1A:"電話または WhatsApp でご連絡いただき、ご都合のよい時間をお決めください。",
      faq2Q:"最新の作品はどこで見られますか？",faq2A:"Golshifteh の Instagram をご覧ください。選ばれた作品はサイトのギャラリーにも掲載されます。",
      faq3Q:"料金はどのように決まりますか？",faq3A:"料金はサービスの種類や内容によって異なります。ご来店前にお問い合わせください。",
      contactLabel:"お問い合わせ・予約",contactTitle:"まずは",contactSubtitle:"お話ししましょう。",
      contactDesc:"サービスについての質問やご来店予約には、以下の連絡先をご利用ください。",
      phoneLabel:"電話",whatsappLabel:"WhatsApp",whatsappAction:"予約についてメッセージを送る",instagramLabel:"Instagram",
      footerTagline:"あなたのスタイルに合わせたヘアの美しさ。",footerAbout:"プロフィール",footerGallery:"作品",footerAdmin:"サイト管理",
      footerTop:"ページ上部へ ↑",footerBottom:"ヘアアートと選りすぐりの作品を紹介するために制作されました。",
      filterAll:"すべて",filterImages:"写真",filterVideos:"動画",filterLinks:"リンク",
      externalLink:"リンク先を開く",sampleWork:"作品",serviceContact:"詳細と予約はお問い合わせください。",
      hairArtist:"ヘアスタイリスト",noResults:"該当する作品が見つかりませんでした。",
      skip:"メインコンテンツへ移動",closeImage:"画像を閉じる"
    },
    ko: {
      gateTitle:"Golshifteh Labafi 웹사이트에 오신 것을 환영합니다",gateIntro:"언어를 선택하고 입장 확인을 완료한 뒤 헤어 스타일리스트의 포트폴리오를 둘러보세요.",
      gateLanguage:"언어 선택",gateContinue:"웹사이트로 이동",gateSecurityTitle:"방문자 보안 확인",
      gateSecurityNote:"기본 브라우저 확인이 활성화되어 있습니다. 검증된 봇 방지를 위해 포함된 Worker와 Cloudflare Turnstile을 설정하세요.",
      gateHuman:"저는 자동 프로그램이 아닌 사람입니다",gateBotPending:"계속하려면 확인을 완료하세요.",
      navAbout:"소개",navServices:"서비스",navPortfolio:"포트폴리오",navContact:"연락 및 예약",book:"예약하기",
      heroEyebrow:"나만의 스타일을 담은 헤어 아름다움",heroTitleA:"나만의 스타일,",heroTitleB:"나만의 시그니처.",
      heroBio:"서비스를 확인하고, 엄선된 작품을 둘러본 뒤 예약을 위해 Golshifteh에게 연락하세요.",
      portfolioBtn:"포트폴리오 보기",callBtn:"전화하기",heroFollow:"최신 작품은 Instagram에서 확인하세요.",
      quickA:"엄선된 작품",quickADesc:"업데이트 가능한 갤러리",quickB:"직접 연락",quickBDesc:"전화 및 소셜 채널",
      quickC:"개인 프로필",quickCDesc:"수정 가능한 정보와 서비스",
      aboutLabel:"스타일리스트 소개",aboutTitle:"아름다움은 디테일에 있습니다;",aboutSubtitle:"첫 선택부터 완성까지.",
      aboutCopy:"서비스와 작품을 확인하고 예약을 위해 연락해 주세요.",contactLink:"연락처 정보",
      servicesLabel:"제공 서비스",servicesTitle:"서비스",servicesSub:"및 전문 분야",
      servicesCopy:"서비스 목록은 관리 패널에서 수정할 수 있습니다. 자세한 내용과 예약은 문의해 주세요.",
      servicesEmpty:"이용 가능한 서비스는 Golshifteh에게 문의해 주세요.",
      galleryLabel:"추천 갤러리",galleryTitle:"작품",gallerySubtitle:"과 영감",
      galleryIntro:"사진과 동영상은 관리 패널에서 추가, 정렬 및 게시할 수 있습니다.",
      search:"포트폴리오 검색…",emptyTitle:"갤러리에 새로운 작품을 기다리고 있습니다",
      emptyDesc:"최신 게시물은 Instagram에서 확인하세요. 엄선된 작품은 이 웹사이트에도 추가할 수 있습니다.",
      instagramView:"Instagram 보기",socialTitle:"Instagram에서 최신 작품을 확인하세요.",
      socialDesc:"공식 Instagram 프로필에서 게시된 사진과 동영상을 확인하세요.",instagramGo:"Instagram 열기",threads:"Threads",
      faqLabel:"유용한 정보",faqTitle:"자주 묻는 질문",faqIntro:"서비스, 가격 및 예약 가능 시간은 직접 문의하는 것이 가장 정확합니다.",
      faq1Q:"예약은 어떻게 하나요?",faq1A:"전화하거나 WhatsApp 메시지를 보내 편한 시간을 조율하세요.",
      faq2Q:"최신 작품은 어디에서 볼 수 있나요?",faq2A:"Golshifteh의 Instagram을 방문하세요. 엄선된 작품은 사이트 갤러리에도 게시됩니다.",
      faq3Q:"서비스 가격은 어떻게 정해지나요?",faq3A:"가격은 서비스 종류와 세부 내용에 따라 달라집니다. 방문 전에 문의해 주세요.",
      contactLabel:"연락 및 예약",contactTitle:"함께",contactSubtitle:"이야기해요.",
      contactDesc:"서비스 문의와 방문 일정 조율은 아래 연락처를 이용해 주세요.",
      phoneLabel:"전화",whatsappLabel:"WhatsApp",whatsappAction:"예약 문의 메시지 보내기",instagramLabel:"Instagram",
      footerTagline:"나만의 스타일을 담은 헤어 아름다움.",footerAbout:"소개",footerGallery:"포트폴리오",footerAdmin:"사이트 관리",
      footerTop:"맨 위로 ↑",footerBottom:"헤어 아트와 엄선된 작품을 소개하기 위해 제작되었습니다.",
      filterAll:"전체",filterImages:"사진",filterVideos:"동영상",filterLinks:"링크",
      externalLink:"연결된 콘텐츠 열기",sampleWork:"포트폴리오 작품",serviceContact:"자세한 내용과 예약은 문의해 주세요.",
      hairArtist:"헤어 스타일리스트",noResults:"일치하는 작품을 찾을 수 없습니다.",
      skip:"주요 콘텐츠로 이동",closeImage:"이미지 닫기"
    },
    id: {
      gateTitle:"Selamat datang di situs Golshifteh Labafi",gateIntro:"Pilih bahasa dan selesaikan pemeriksaan masuk untuk melihat portofolio penata rambut.",
      gateLanguage:"Pilih bahasa",gateContinue:"Masuk ke situs",gateSecurityTitle:"Pemeriksaan keamanan pengunjung",
      gateSecurityNote:"Pemeriksaan dasar browser aktif. Untuk perlindungan bot terverifikasi, siapkan Cloudflare Turnstile dengan Worker yang disertakan.",
      gateHuman:"Saya manusia, bukan program otomatis",gateBotPending:"Selesaikan pemeriksaan untuk melanjutkan.",
      navAbout:"Tentang",navServices:"Layanan",navPortfolio:"Portofolio",navContact:"Kontak dan janji",book:"Buat janji",
      heroEyebrow:"Keindahan rambut sesuai gaya Anda",heroTitleA:"Gaya Anda,",heroTitleB:"ciri khas Anda.",
      heroBio:"Kenali layanan, lihat karya pilihan, dan hubungi Golshifteh untuk mengatur janji.",
      portfolioBtn:"Lihat portofolio",callBtn:"Telepon sekarang",heroFollow:"Ikuti Instagram untuk melihat karya terbaru.",
      quickA:"Karya pilihan",quickADesc:"Galeri yang dapat diperbarui",quickB:"Kontak langsung",quickBDesc:"Telepon dan media sosial",
      quickC:"Profil pribadi",quickCDesc:"Informasi dan layanan yang dapat diedit",
      aboutLabel:"Kenali penata rambut",aboutTitle:"Keindahan ada pada detail;",aboutSubtitle:"dari pilihan awal hingga hasil akhir.",
      aboutCopy:"Kenali layanan, lihat karya pilihan, dan hubungi kami untuk membuat janji.",contactLink:"Informasi kontak",
      servicesLabel:"Layanan yang tersedia",servicesTitle:"Layanan",servicesSub:"dan keahlian",
      servicesCopy:"Daftar layanan dapat diubah dari panel pengelola. Hubungi Golshifteh untuk detail dan janji.",
      servicesEmpty:"Hubungi Golshifteh untuk menanyakan layanan yang tersedia.",
      galleryLabel:"Galeri pilihan",galleryTitle:"Karya",gallerySubtitle:"dan inspirasi",
      galleryIntro:"Foto dan video dapat ditambahkan, diatur, dan diterbitkan melalui panel pengelola.",
      search:"Cari di portofolio…",emptyTitle:"Galeri menunggu karya berikutnya",
      emptyDesc:"Kunjungi Instagram untuk melihat unggahan terbaru. Karya pilihan juga dapat ditambahkan ke situs ini.",
      instagramView:"Lihat Instagram",socialTitle:"Lihat karya terbaru di Instagram.",
      socialDesc:"Buka profil Instagram resmi untuk melihat foto dan video yang diterbitkan.",instagramGo:"Buka Instagram",threads:"Threads",
      faqLabel:"Informasi berguna",faqTitle:"Pertanyaan umum",faqIntro:"Untuk informasi tepat tentang layanan, harga, dan jadwal, silakan hubungi secara langsung.",
      faq1Q:"Bagaimana cara membuat janji?",faq1A:"Telepon atau kirim pesan WhatsApp untuk menyepakati waktu yang sesuai.",
      faq2Q:"Di mana saya bisa melihat karya terbaru?",faq2A:"Kunjungi Instagram Golshifteh. Karya pilihan juga ditampilkan di galeri situs ini.",
      faq3Q:"Bagaimana harga layanan ditentukan?",faq3A:"Harga bergantung pada jenis layanan dan detailnya. Hubungi sebelum berkunjung.",
      contactLabel:"Kontak dan janji",contactTitle:"Mari kita",contactSubtitle:"mulai berbincang.",
      contactDesc:"Gunakan informasi kontak berikut untuk bertanya tentang layanan dan mengatur kunjungan.",
      phoneLabel:"Telepon",whatsappLabel:"WhatsApp",whatsappAction:"Kirim pesan untuk membuat janji",instagramLabel:"Instagram",
      footerTagline:"Keindahan rambut sesuai gaya Anda.",footerAbout:"Tentang",footerGallery:"Portofolio",footerAdmin:"Pengelolaan situs",
      footerTop:"Kembali ke atas ↑",footerBottom:"Dibuat untuk memperkenalkan seni rambut dan karya pilihan.",
      filterAll:"Semua",filterImages:"Foto",filterVideos:"Video",filterLinks:"Tautan",
      externalLink:"Buka konten tertaut",sampleWork:"Karya portofolio",serviceContact:"Hubungi untuk detail dan janji.",
      hairArtist:"Penata rambut dan hair stylist",noResults:"Tidak ada karya yang cocok.",
      skip:"Lewati ke konten utama",closeImage:"Tutup gambar"
    }
  };

  const EXTRA_TRANSLATIONS = {
    fa: { gateIntro:"زبان دلخواهتان را انتخاب کنید و بررسی ورود را تکمیل کنید تا وب‌سایت را ببینید.",gateContinue:"ادامه و ورود به سایت",gateSecurityTitle:"بررسی اولیه بازدیدکننده",gateBotPending:"بررسی ورود کامل نشد؛ اطلاعات را بررسی و دوباره تلاش کنید.",book:"درخواست هماهنگی نوبت",heroTitleA:"زیبایی مو،",quickB:"تماس و پشتیبانی",contactLink:"مشاهده راه‌های تماس",instagramGo:"مشاهده صفحه اینستاگرام",faqIntro:"برای اطلاع از خدمات، قیمت‌ها و زمان‌های خالی، لطفاً مستقیم تماس بگیرید.",instagramLabel:"صفحه اینستاگرام",footerGallery:"گالری نمونه‌کارها",footerBottom:"ارائه نمونه‌کارها، خدمات و راه‌های ارتباط با گلشیفته لبافی.",serviceContact:"برای جزئیات بیشتر و رزرو نوبت تماس بگیرید.",noResults:"موردی مطابق جستجوی شما پیدا نشد.",gateHuman:"می‌پذیرم که CAPTCHA تأییدشده فعال نیست و این نسخه فقط بررسی پایه دارد." },
    ar: { gateIntro:"اختر لغتك المفضلة وأكمل فحص الدخول لزيارة الموقع.",gateContinue:"متابعة إلى الموقع",gateSecurityTitle:"فحص أولي للزائر",gateBotPending:"تعذّر إكمال فحص الدخول. تحقّق من البيانات وحاول مجدداً.",book:"طلب موعد",heroTitleA:"جمال شعرك،",quickB:"تواصل مباشر",contactLink:"عرض معلومات التواصل",instagramGo:"عرض حساب إنستغرام",faqIntro:"للاستفسار عن الخدمات والأسعار والمواعيد المتاحة، يرجى التواصل مباشرة.",instagramLabel:"حساب إنستغرام",footerGallery:"معرض الأعمال",footerBottom:"موقع للتعريف بأعمال وخدمات ووسائل التواصل مع كلشيفته لابافي.",serviceContact:"تواصل لمعرفة التفاصيل وحجز موعد.",noResults:"لم يتم العثور على نتائج مطابقة لبحثك.",gateHuman:"أقرّ بأن اختبار CAPTCHA الموثّق غير مفعّل حالياً وأن المتاح هو فحص أساسي فقط." },
    tr: { gateIntro:"Tercih ettiğiniz dili seçin ve siteye giriş kontrolünü tamamlayın.",gateContinue:"Siteye devam et",gateSecurityTitle:"Temel ziyaretçi kontrolü",gateBotPending:"Giriş kontrolü tamamlanamadı. Bilgileri kontrol edip tekrar deneyin.",book:"Randevu talebi",heroTitleA:"Saçınızın güzelliği,",quickB:"Doğrudan iletişim",contactLink:"İletişim bilgilerini görüntüle",instagramGo:"Instagram profilini görüntüle",faqIntro:"Hizmetler, fiyatlar ve uygun saatler hakkında bilgi almak için doğrudan iletişime geçin.",instagramLabel:"Instagram profili",footerGallery:"Çalışma galerisi",footerBottom:"Golshifteh Labafi'nin çalışmalarını, hizmetlerini ve iletişim bilgilerini tanıtan web sitesi.",serviceContact:"Ayrıntılar ve randevu için iletişime geçin.",noResults:"Aramanızla eşleşen bir çalışma bulunamadı.",gateHuman:"Doğrulanmış CAPTCHA'nın etkin olmadığını ve bu sürümde yalnızca temel kontrol bulunduğunu kabul ediyorum." },
    hi: { gateIntro:"अपनी पसंदीदा भाषा चुनें और वेबसाइट देखने के लिए प्रवेश जाँच पूरी करें।",gateContinue:"वेबसाइट पर आगे बढ़ें",gateSecurityTitle:"आगंतुक की बुनियादी जाँच",gateBotPending:"प्रवेश जाँच पूरी नहीं हुई। जानकारी जाँचकर फिर प्रयास करें।",book:"अपॉइंटमेंट का अनुरोध",heroTitleA:"बालों की खूबसूरती,",quickB:"सीधा संपर्क",contactLink:"संपर्क जानकारी देखें",instagramGo:"Instagram प्रोफ़ाइल देखें",faqIntro:"सेवाओं, कीमतों और उपलब्ध समय के बारे में जानने के लिए सीधे संपर्क करें।",instagramLabel:"Instagram प्रोफ़ाइल",footerGallery:"कामों की गैलरी",footerBottom:"गोलशिफ्तेह लबाफी के काम, सेवाएँ और संपर्क जानकारी प्रस्तुत करने वाली वेबसाइट।",serviceContact:"जानकारी और अपॉइंटमेंट के लिए संपर्क करें।",noResults:"आपकी खोज से मेल खाता कोई काम नहीं मिला।",gateHuman:"मैं समझता/समझती हूँ कि सत्यापित CAPTCHA सक्रिय नहीं है और इस संस्करण में केवल बुनियादी जाँच है।" },
    ur: { gateIntro:"اپنی پسندیدہ زبان منتخب کریں اور ویب سائٹ دیکھنے کے لیے داخلے کی جانچ مکمل کریں۔",gateContinue:"ویب سائٹ میں آگے بڑھیں",gateSecurityTitle:"وزیٹر کی بنیادی جانچ",gateBotPending:"داخلے کی جانچ مکمل نہیں ہوئی۔ معلومات دیکھ کر دوبارہ کوشش کریں۔",book:"وقت لینے کی درخواست",heroTitleA:"بالوں کی خوبصورتی،",quickB:"براہ راست رابطہ",contactLink:"رابطے کی معلومات دیکھیں",instagramGo:"Instagram پروفائل دیکھیں",faqIntro:"خدمات، قیمتوں اور دستیاب اوقات کے بارے میں جاننے کے لیے براہ راست رابطہ کریں۔",instagramLabel:"Instagram پروفائل",footerGallery:"نمونہ کاموں کی گیلری",footerBottom:"گلشیفتہ لبافی کے کام، خدمات اور رابطے کی معلومات متعارف کرانے والی ویب سائٹ۔",serviceContact:"تفصیلات اور وقت کے لیے رابطہ کریں۔",noResults:"آپ کی تلاش سے ملتا جلتا کوئی کام نہیں ملا۔",gateHuman:"میں سمجھتا/سمجھتی ہوں کہ تصدیق شدہ CAPTCHA فعال نہیں اور اس ورژن میں صرف بنیادی جانچ ہے۔" },
    ru: { gateIntro:"Выберите удобный язык и завершите проверку входа, чтобы открыть сайт.",gateContinue:"Продолжить на сайт",gateSecurityTitle:"Базовая проверка посетителя",gateBotPending:"Не удалось завершить проверку. Проверьте данные и повторите попытку.",book:"Запросить запись",heroTitleA:"Красота ваших волос —",quickB:"Прямая связь",contactLink:"Контактная информация",instagramGo:"Открыть профиль Instagram",faqIntro:"Чтобы уточнить услуги, цены и свободное время, свяжитесь напрямую.",instagramLabel:"Профиль Instagram",footerGallery:"Галерея работ",footerBottom:"Сайт представляет работы, услуги и контакты Голшифте Лабафи.",serviceContact:"Свяжитесь для уточнения деталей и записи.",noResults:"По вашему запросу ничего не найдено.",gateHuman:"Я понимаю, что проверенная CAPTCHA не настроена и в этой версии доступна только базовая проверка." },
    uk: { gateIntro:"Оберіть зручну мову та завершіть перевірку входу, щоб переглянути сайт.",gateContinue:"Продовжити на сайт",gateSecurityTitle:"Базова перевірка відвідувача",gateBotPending:"Не вдалося завершити перевірку. Перевірте дані й спробуйте ще раз.",book:"Запит на запис",heroTitleA:"Краса вашого волосся —",quickB:"Прямий зв’язок",contactLink:"Контактна інформація",instagramGo:"Відкрити профіль Instagram",faqIntro:"Щоб уточнити послуги, ціни та вільний час, зв’яжіться напряму.",instagramLabel:"Профіль Instagram",footerGallery:"Галерея робіт",footerBottom:"Сайт представляє роботи, послуги та контакти Голшіфте Лабафі.",serviceContact:"Зв’яжіться для уточнення деталей і запису.",noResults:"За вашим запитом нічого не знайдено.",gateHuman:"Я розумію, що перевірену CAPTCHA не налаштовано й у цій версії доступна лише базова перевірка." },
    fr: { gateIntro:"Choisissez votre langue préférée et terminez le contrôle d’accès pour visiter le site.",gateContinue:"Continuer vers le site",gateSecurityTitle:"Contrôle de base du visiteur",gateBotPending:"Le contrôle d’accès n’a pas abouti. Vérifiez les informations et réessayez.",book:"Demander un rendez-vous",heroTitleA:"La beauté de vos cheveux,",quickB:"Contact direct",contactLink:"Voir les coordonnées",instagramGo:"Voir le profil Instagram",faqIntro:"Pour connaître les prestations, les tarifs et les disponibilités, contactez directement la coiffeuse.",instagramLabel:"Profil Instagram",footerGallery:"Galerie des réalisations",footerBottom:"Un site pour présenter les réalisations, les services et les coordonnées de Golshifteh Labafi.",serviceContact:"Contactez-nous pour plus de détails et un rendez-vous.",noResults:"Aucune réalisation ne correspond à votre recherche.",gateHuman:"Je comprends qu’aucun CAPTCHA vérifié n’est activé et que seule une vérification de base est disponible." },
    de: { gateIntro:"Wählen Sie Ihre bevorzugte Sprache und schließen Sie die Eingangsprüfung ab.",gateContinue:"Zur Website",gateSecurityTitle:"Grundlegende Besucherprüfung",gateBotPending:"Die Eingangsprüfung ist fehlgeschlagen. Prüfen Sie Ihre Angaben und versuchen Sie es erneut.",book:"Termin anfragen",heroTitleA:"Die Schönheit Ihres Haars,",quickB:"Direkter Kontakt",contactLink:"Kontaktdaten anzeigen",instagramGo:"Instagram-Profil ansehen",faqIntro:"Für Informationen zu Leistungen, Preisen und freien Terminen kontaktieren Sie die Stylistin direkt.",instagramLabel:"Instagram-Profil",footerGallery:"Arbeitsgalerie",footerBottom:"Eine Website zur Vorstellung der Arbeiten, Leistungen und Kontaktdaten von Golshifteh Labafi.",serviceContact:"Kontaktieren Sie uns für Details und Termine.",noResults:"Es wurden keine passenden Arbeiten gefunden.",gateHuman:"Ich verstehe, dass kein verifiziertes CAPTCHA aktiviert ist und nur eine grundlegende Prüfung verfügbar ist." },
    es: { gateIntro:"Elige tu idioma preferido y completa la comprobación de entrada para visitar el sitio.",gateContinue:"Continuar al sitio",gateSecurityTitle:"Comprobación básica del visitante",gateBotPending:"No se pudo completar la comprobación. Revisa los datos e inténtalo de nuevo.",book:"Solicitar una cita",heroTitleA:"La belleza de tu cabello,",quickB:"Contacto directo",contactLink:"Ver datos de contacto",instagramGo:"Ver perfil de Instagram",faqIntro:"Para consultar servicios, precios y horarios disponibles, contacta directamente.",instagramLabel:"Perfil de Instagram",footerGallery:"Galería de trabajos",footerBottom:"Sitio para presentar los trabajos, servicios y datos de contacto de Golshifteh Labafi.",serviceContact:"Contacta para más detalles y para concertar una cita.",noResults:"No se encontraron trabajos que coincidan con tu búsqueda.",gateHuman:"Entiendo que no hay un CAPTCHA verificado activo y que esta versión solo ofrece una comprobación básica." },
    it: { gateIntro:"Scegli la lingua che preferisci e completa il controllo di accesso per visitare il sito.",gateContinue:"Continua al sito",gateSecurityTitle:"Controllo di base del visitatore",gateBotPending:"Impossibile completare il controllo. Verifica i dati e riprova.",book:"Richiedi un appuntamento",heroTitleA:"La bellezza dei tuoi capelli,",quickB:"Contatto diretto",contactLink:"Visualizza i contatti",instagramGo:"Visualizza il profilo Instagram",faqIntro:"Per informazioni su servizi, prezzi e disponibilità, contatta direttamente la stylist.",instagramLabel:"Profilo Instagram",footerGallery:"Galleria dei lavori",footerBottom:"Sito creato per presentare lavori, servizi e contatti di Golshifteh Labafi.",serviceContact:"Contatta per dettagli e appuntamenti.",noResults:"Nessun lavoro corrisponde alla ricerca.",gateHuman:"Comprendo che non è attivo un CAPTCHA verificato e che questa versione offre solo un controllo di base." },
    pt: { gateIntro:"Escolha o idioma de sua preferência e conclua a verificação de entrada para visitar o site.",gateContinue:"Continuar para o site",gateSecurityTitle:"Verificação básica do visitante",gateBotPending:"Não foi possível concluir a verificação. Confira os dados e tente novamente.",book:"Solicitar um horário",heroTitleA:"A beleza do seu cabelo,",quickB:"Contato direto",contactLink:"Ver informações de contato",instagramGo:"Ver perfil do Instagram",faqIntro:"Para consultar serviços, preços e horários disponíveis, entre em contato diretamente.",instagramLabel:"Perfil do Instagram",footerGallery:"Galeria de trabalhos",footerBottom:"Site criado para apresentar os trabalhos, serviços e contatos de Golshifteh Labafi.",serviceContact:"Entre em contato para detalhes e agendamentos.",noResults:"Nenhum trabalho corresponde à sua pesquisa.",gateHuman:"Entendo que não há um CAPTCHA verificado ativo e que esta versão oferece apenas uma verificação básica." },
    zh: { gateIntro:"请选择您偏好的语言，并完成进入检查以访问网站。",gateContinue:"继续访问网站",gateSecurityTitle:"访客基础检查",gateBotPending:"未能完成进入检查。请检查信息后重试。",book:"预约咨询",heroTitleA:"秀发之美，",quickB:"直接联系",contactLink:"查看联系方式",instagramGo:"查看 Instagram 主页",faqIntro:"如需了解服务项目、价格和可预约时间，请直接联系。",instagramLabel:"Instagram 主页",footerGallery:"作品画廊",footerBottom:"用于展示 Golshifteh Labafi 的作品、服务和联系方式。",serviceContact:"请联系以了解详情并预约。",noResults:"没有找到符合搜索条件的作品。",gateHuman:"我了解目前尚未启用经过验证的 CAPTCHA，本版本仅提供基础检查。" },
    ja: { gateIntro:"ご希望の言語を選び、入場チェックを完了してウェブサイトをご覧ください。",gateContinue:"サイトへ進む",gateSecurityTitle:"訪問者の基本確認",gateBotPending:"入場チェックを完了できませんでした。入力内容を確認して再試行してください。",book:"予約を申し込む",heroTitleA:"髪の美しさ、",quickB:"直接連絡",contactLink:"連絡先を見る",instagramGo:"Instagramプロフィールを見る",faqIntro:"サービス、料金、予約可能時間については直接お問い合わせください。",instagramLabel:"Instagramプロフィール",footerGallery:"作品ギャラリー",footerBottom:"Golshifteh Labafi の作品、サービス、連絡先を紹介するウェブサイトです。",serviceContact:"詳細と予約についてお問い合わせください。",noResults:"一致する作品が見つかりませんでした。",gateHuman:"検証済み CAPTCHA は有効化されておらず、このバージョンでは基本確認のみであることを理解しました。" },
    ko: { gateIntro:"원하는 언어를 선택하고 입장 확인을 완료한 뒤 웹사이트를 방문하세요.",gateContinue:"웹사이트로 이동",gateSecurityTitle:"기본 방문자 확인",gateBotPending:"입장 확인을 완료하지 못했습니다. 정보를 확인하고 다시 시도하세요.",book:"예약 문의",heroTitleA:"당신의 헤어 아름다움,",quickB:"직접 연락",contactLink:"연락처 보기",instagramGo:"Instagram 프로필 보기",faqIntro:"서비스, 가격 및 예약 가능 시간은 직접 문의해 주세요.",instagramLabel:"Instagram 프로필",footerGallery:"작품 갤러리",footerBottom:"Golshifteh Labafi의 작품, 서비스 및 연락처를 소개하는 웹사이트입니다.",serviceContact:"자세한 내용과 예약은 문의해 주세요.",noResults:"검색과 일치하는 작품이 없습니다.",gateHuman:"검증된 CAPTCHA가 활성화되지 않았으며 이 버전에는 기본 확인만 제공됨을 이해했습니다." },
    id: { gateIntro:"Pilih bahasa yang Anda inginkan dan selesaikan pemeriksaan masuk untuk mengunjungi situs.",gateContinue:"Lanjutkan ke situs",gateSecurityTitle:"Pemeriksaan dasar pengunjung",gateBotPending:"Pemeriksaan masuk belum selesai. Periksa informasi lalu coba lagi.",book:"Minta janji temu",heroTitleA:"Keindahan rambut Anda,",quickB:"Kontak langsung",contactLink:"Lihat informasi kontak",instagramGo:"Lihat profil Instagram",faqIntro:"Untuk informasi layanan, harga, dan jadwal yang tersedia, silakan hubungi secara langsung.",instagramLabel:"Profil Instagram",footerGallery:"Galeri karya",footerBottom:"Situs untuk memperkenalkan karya, layanan, dan informasi kontak Golshifteh Labafi.",serviceContact:"Hubungi untuk detail dan janji temu.",noResults:"Tidak ada karya yang sesuai dengan pencarian Anda.",gateHuman:"Saya memahami CAPTCHA terverifikasi belum diaktifkan dan versi ini hanya menyediakan pemeriksaan dasar." }
  };
  Object.entries(EXTRA_TRANSLATIONS).forEach(([code, values]) => Object.assign(TEXT[code], values));

  // Complete common fallbacks for languages whose visitor-facing copy is authored above.
  const COMMON = ["gateTitle","gateIntro","gateLanguage","gateContinue","gateSecurityTitle","gateSecurityNote","gateHuman","gateBotPending",
    "navAbout","navServices","navPortfolio","navContact","book","heroEyebrow","heroTitleA","heroTitleB","heroBio",
    "portfolioBtn","callBtn","heroFollow","quickA","quickADesc","quickB","quickBDesc","quickC","quickCDesc",
    "aboutLabel","aboutTitle","aboutSubtitle","aboutCopy","contactLink","servicesLabel","servicesTitle","servicesSub",
    "servicesCopy","servicesEmpty","galleryLabel","galleryTitle","gallerySubtitle","galleryIntro","search","emptyTitle",
    "emptyDesc","instagramView","socialTitle","socialDesc","instagramGo","threads","faqLabel","faqTitle","faqIntro",
    "faq1Q","faq1A","faq2Q","faq2A","faq3Q","faq3A","contactLabel","contactTitle","contactSubtitle","contactDesc",
    "phoneLabel","whatsappLabel","whatsappAction","instagramLabel","footerTagline","footerAbout","footerGallery",
    "footerAdmin","footerTop","footerBottom","filterAll","filterImages","filterVideos","filterLinks","externalLink",
    "sampleWork","serviceContact","hairArtist","noResults","skip","closeImage"];

  const DIR = new Set(["fa","ar","ur"]);
  const $ = (selector, root = document) => root.querySelector(selector);
  const t = key => (TEXT[current]?.[key] || EN[key] || key);
  let current = "fa";
  let gateOpenedAt = Date.now();
  let turnstileToken = "";
  let turnstileWidgetId = null;
  let turnstileReady = false;

  function getPreferredLanguage() {
    const browser = String(navigator.language || "en").toLowerCase().split("-")[0];
    return LANGUAGES.some(item => item.code === browser) ? browser : "en";
  }

  function applyLanguage(code, persist = true) {
    current = LANGUAGES.some(item => item.code === code) ? code : "en";
    const lang = LANGUAGES.find(item => item.code === current);
    document.documentElement.lang = current;
    document.documentElement.dir = lang.dir;
    document.body.classList.toggle("is-rtl", DIR.has(current));
    document.querySelectorAll("[data-i18n]").forEach(node => {
      const value = t(node.dataset.i18n);
      node.textContent = value;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(node => {
      node.setAttribute("placeholder", t(node.dataset.i18nPlaceholder));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(node => {
      node.setAttribute("aria-label", t(node.dataset.i18nAria));
    });
    const picker = $("#languageMenu");
    if (picker) picker.value = current;
    const gatePicker = $("#gateLanguage");
    if (gatePicker) gatePicker.value = current;
    document.title = "Golshifteh Labafi | " + t("hairArtist");
    const desc = $('meta[name="description"]');
    if (desc) desc.content = t("heroBio");
    const og = $('meta[property="og:description"]');
    if (og) og.content = t("heroBio");
    if (persist) {
      try { sessionStorage.setItem("golshifteh.language", current); } catch { /* Private browsing may disable storage. */ }
    }
    document.dispatchEvent(new CustomEvent("site-language-change", { detail: { code: current } }));
  }

  function fillLanguagePickers() {
    const selects = [$("#gateLanguage"), $("#languageMenu")].filter(Boolean);
    selects.forEach(select => {
      select.replaceChildren();
      LANGUAGES.forEach(lang => {
        const option = document.createElement("option");
        option.value = lang.code;
        option.textContent = lang.native;
        select.append(option);
      });
    });
  }

  function showGate(message) {
    const gate = $("#languageGate");
    if (!gate) return;
    gate.hidden = false;
    document.body.classList.add("gate-open");
    const note = $("#gateStatus");
    if (note && message) note.textContent = message;
  }

  function enterSite() {
    const gate = $("#languageGate");
    if (gate) gate.hidden = true;
    document.body.classList.remove("gate-open");
    try { sessionStorage.setItem("golshifteh.gate-passed", "1"); sessionStorage.setItem("golshifteh.language", current); } catch { /* Ignore storage errors. */ }
    const main = $("#main");
    if (main) main.setAttribute("tabindex", "-1");
    if (main) main.focus({ preventScroll: true });
  }

  async function verifyWithWorker(token) {
    const endpoint = String(window.SITE_CONFIG?.turnstileVerifyUrl || "").trim();
    if (!endpoint) throw new Error(t("gateBotPending"));
    let url;
    try { url = new URL(endpoint); } catch { throw new Error("The verification endpoint is not a valid HTTPS URL."); }
    if (url.protocol !== "https:") throw new Error("The verification endpoint must use HTTPS.");
    const response = await fetch(url.href, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, action: "site_entry" }),
      credentials: "omit",
      cache: "no-store"
    });
    if (!response.ok) throw new Error(t("gateBotPending"));
    const result = await response.json();
    if (result?.success !== true) throw new Error(t("gateBotPending"));
    return true;
  }

  function setupTurnstile() {
    const siteKey = String(window.SITE_CONFIG?.turnstileSiteKey || "").trim();
    const endpoint = String(window.SITE_CONFIG?.turnstileVerifyUrl || "").trim();
    const widget = $("#turnstileWidget");
    const fallback = $("#basicHumanCheck");
    const note = $("#gateSecurityNote");
    if (!siteKey || !endpoint || !widget || !fallback) {
      if (widget) widget.hidden = true;
      if (fallback) fallback.hidden = false;
      return;
    }
    fallback.hidden = true;
    widget.hidden = false;
    if (note) note.textContent = "Cloudflare Turnstile is configured. Complete its check to continue.";
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      if (!window.turnstile) return;
      turnstileReady = true;
      turnstileWidgetId = window.turnstile.render(widget, {
        sitekey: siteKey,
        action: "site_entry",
        theme: "auto",
        language: current,
        callback: token => { turnstileToken = token; },
        "expired-callback": () => { turnstileToken = ""; },
        "error-callback": () => { turnstileToken = ""; }
      });
    };
    script.onerror = () => {
      if (note) note.textContent = "Security verification could not load. Please check your connection and try again.";
    };
    document.head.append(script);
  }

  async function submitGate(event) {
    event.preventDefault();
    const selected = $("#gateLanguage")?.value || getPreferredLanguage();
    applyLanguage(selected, false);
    const status = $("#gateStatus");
    const button = $("#enterSiteButton");
    const honeypot = $("#websiteField");
    if (honeypot && honeypot.value.trim()) {
      if (status) status.textContent = t("gateBotPending");
      return;
    }
    if (navigator.webdriver === true) {
      if (status) status.textContent = t("gateBotPending");
      return;
    }
    if (Date.now() - gateOpenedAt < 700) {
      if (status) status.textContent = t("gateBotPending");
      return;
    }
    const configured = Boolean(window.SITE_CONFIG?.turnstileSiteKey && window.SITE_CONFIG?.turnstileVerifyUrl);
    if (configured) {
      if (!turnstileToken) {
        if (status) status.textContent = t("gateBotPending");
        return;
      }
    } else {
      const human = $("#humanConfirm");
      if (!human?.checked) {
        if (status) status.textContent = t("gateBotPending");
        return;
      }
    }
    if (button) button.disabled = true;
    if (status) status.textContent = t("gateBotPending");
    try {
      if (configured) {
        await verifyWithWorker(turnstileToken);
      }
      enterSite();
    } catch (error) {
      if (status) status.textContent = error.message || t("gateBotPending");
      turnstileToken = "";
      if (turnstileReady && turnstileWidgetId !== null) {
        try { window.turnstile.reset(turnstileWidgetId); } catch { /* Ignore widget reset errors. */ }
      }
    } finally {
      if (button) button.disabled = false;
    }
  }

  function init() {
    fillLanguagePickers();
    const saved = (() => { try { return sessionStorage.getItem("golshifteh.language"); } catch { return ""; } })();
    const preferred = LANGUAGES.some(item => item.code === saved) ? saved : getPreferredLanguage();
    applyLanguage(preferred, false);
    const menu = $("#languageMenu");
    if (menu) menu.addEventListener("change", () => applyLanguage(menu.value));
    const gatePicker = $("#gateLanguage");
    if (gatePicker) gatePicker.addEventListener("change", () => applyLanguage(gatePicker.value, false));
    const form = $("#languageGateForm");
    if (form) form.addEventListener("submit", submitGate);
    const passed = (() => { try { return sessionStorage.getItem("golshifteh.gate-passed") === "1"; } catch { return false; } })();
    if (passed) {
      enterSite();
    } else {
      gateOpenedAt = Date.now();
      showGate();
      setupTurnstile();
    }
  }

  window.SITE_I18N = {
    t,
    getLanguage: () => current,
    getLanguages: () => LANGUAGES.slice(),
    setLanguage: code => applyLanguage(code)
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();