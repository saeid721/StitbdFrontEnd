/* ==========================================================================
   STITBD — Free AI Assistant  (js/chatbot.js)
   - 100% free: no API key, no server, no third-party calls
   - Reads your existing data.js (company, services, products, domains, stats)
   - English + Bangla (বাংলা) + Banglish keywords, typo tolerant
   - Lead capture -> WhatsApp / email hand-off
   Load AFTER js/data.js and js/app.js
   ========================================================================== */
(function() {
        'use strict';

        if (window.__stitbdChatbot) return;
        if (typeof COMPANY_INFO === 'undefined' || typeof READY_SOFTWARE_PRODUCTS === 'undefined') {
            console.warn('[STITBD Chatbot] data.js must be loaded before chatbot.js');
            return;
        }
        window.__stitbdChatbot = true;

        /* ------------------------------------------------------------------------
           Config + data handles
           ------------------------------------------------------------------------ */
        const CFG = {
            storageKey: 'stitbd_chat_v1',
            maxStored: 40,
            teaserDelay: 7000,
            teaserLife: 11000,
        };

        const CO = COMPANY_INFO;
        const SVC = typeof SERVICES !== 'undefined' ? SERVICES : [];
        const PRODUCTS = READY_SOFTWARE_PRODUCTS;
        const DOMAINS = typeof DOMAIN_PRICING !== 'undefined' ? DOMAIN_PRICING : [];
        const STATS = typeof COMPANY_STATS !== 'undefined' ? COMPANY_STATS : [];
        const INDS = typeof INDUSTRIES !== 'undefined' ? INDUSTRIES : [];
        const TECH = typeof TECH_STACK !== 'undefined' ? TECH_STACK : [];

        /* Product id -> dedicated page (all exist in your project) */
        const PRODUCT_PAGE = {
            hrms: 'hr-and-payroll-management-software.html',
            courier: 'courier-management-system.html',
            pos: 'inventory-pos-software.html',
            edu: 'education-management-system.html',
            website: 'dynamic-website-development.html',
            'restaurant-pos': 'restaurant-point-of-sale-system.html',
            ecommerce: 'e-commerce-solution.html',
            crm: 'customer-relationship-management.html',
            'real-estate': 'real-estate-management-system.html',
            'agro-erp': 'agro-business-erp.html',
            'accounts-erp': 'accounting-software.html',
            'garments-erp': 'garment-management-system.html',
            hospital: 'hospital-management.html',
            'rental-erp': 'rental-management-erp.html',
            'rice-mill': 'auto-rice-mill-management.html',
            'furniture-mfg': 'furniture-manufacturing-management.html',
            'dairy-farm': 'dairy-farm-management.html',
            'isp-dish': 'isp-and-dish-billing-software.html',
            'digital-up-sheba': 'digital-up-word-sheba.html',
            'launch-ticket': 'launch-ticket-management-system.html',
            'medicine-delivery': 'medicine-delivery-system.html',
            'cheque-printing': 'cheque-printing-software.html',
            'hardware-shop': 'hardware-shop-management-software.html',
            lms: 'learning-management-system.html',
        };

        /* Extra words people use for each product / service (EN, Banglish, বাংলা) */
        const PRODUCT_ALIAS = {
            hrms: ['hr', 'hrm', 'payroll', 'salary', 'employee', 'attendance', 'বেতন', 'এইচআর', 'কর্মচারী'],
            courier: ['courier', 'parcel', 'logistics', 'delivery rider', 'কুরিয়ার', 'পার্সেল'],
            pos: ['pos', 'point of sale', 'inventory', 'barcode', 'super shop', 'retail', 'shop software', 'পিওএস', 'ইনভেন্টরি', 'দোকান'],
            edu: ['education', 'school', 'college', 'university', 'student', 'coaching', 'madrasa', 'স্কুল', 'কলেজ', 'শিক্ষা', 'মাদ্রাসা'],
            website: ['dynamic website', 'company website', 'ওয়েবসাইট'],
            'restaurant-pos': ['restaurant', 'cafe', 'food', 'kitchen', 'bakery', 'রেস্টুরেন্ট', 'রেস্তোরাঁ'],
            ecommerce: ['ecommerce', 'e commerce', 'online store', 'online shop', 'online shopping', 'ই কমার্স', 'ইকমার্স'],
            crm: ['crm', 'lead', 'leads', 'customer relationship', 'sales pipeline'],
            'real-estate': ['real estate', 'property', 'flat', 'apartment', 'builder', 'রিয়েল এস্টেট', 'প্রপার্টি'],
            'agro-erp': ['agro', 'agriculture', 'farm', 'কৃষি', 'এগ্রো'],
            'accounts-erp': ['accounting', 'accounts', 'bookkeeping', 'ledger', 'tally', 'হিসাব', 'একাউন্টস', 'অ্যাকাউন্টিং'],
            'garments-erp': ['garment', 'garments', 'rmg', 'apparel', 'textile', 'factory', 'গার্মেন্টস', 'পোশাক'],
            hospital: ['hospital', 'clinic', 'diagnostic', 'patient', 'doctor', 'হাসপাতাল', 'ক্লিনিক'],
            'rental-erp': ['rental', 'rent', 'lease', 'ভাড়া'],
            'rice-mill': ['rice mill', 'rice', 'paddy', 'চালকল', 'ধান'],
            'furniture-mfg': ['furniture', 'ফার্নিচার'],
            'dairy-farm': ['dairy', 'milk', 'livestock', 'cattle', 'ডেইরি', 'দুধ', 'গরু'],
            'isp-dish': ['isp', 'dish', 'broadband', 'internet billing', 'cable', 'subscriber', 'আইএসপি', 'ডিশ'],
            'digital-up-sheba': ['union parishad', 'up sheba', 'ward', 'digital up', 'citizen service', 'certificate', 'ইউনিয়ন', 'ইউপি'],
            'launch-ticket': ['launch', 'ferry', 'ticket', 'লঞ্চ', 'টিকিট'],
            'medicine-delivery': ['medicine', 'pharmacy', 'prescription', 'ঔষধ', 'ফার্মেসি'],
            'cheque-printing': ['cheque', 'check printing', 'চেক'],
            'hardware-shop': ['hardware', 'building material', 'sanitary', 'হার্ডওয়্যার'],
            lms: ['lms', 'learning management', 'online course', 'e learning', 'elearning', 'online class'],
        };

        const SERVICE_ALIAS = {
            'software-dev': ['custom software', 'software development', 'erp development', 'develop software', 'build software', 'software company', 'কাস্টম সফটওয়্যার'],
            'web-dev': ['website', 'web design', 'web development', 'web app', 'web application', 'ওয়েব ডিজাইন', 'ওয়েবসাইট'],
            'app-dev': ['mobile app', 'android', 'ios', 'app development', 'flutter', 'react native', 'অ্যাপ', 'মোবাইল অ্যাপ'],
            'domain-hosting': ['hosting', 'domain', 'server', 'cpanel', 'vps', 'ssl', 'হোস্টিং', 'ডোমেইন'],
            'cctv-solutions': ['cctv', 'camera', 'surveillance', 'security camera', 'সিসিটিভি', 'ক্যামেরা'],
            'access-control': ['access control', 'biometric', 'fingerprint', 'attendance device', 'door lock', 'rfid', 'বায়োমেট্রিক'],
        };

        const NAME_STOP = new Set(['management', 'system', 'software', 'solution', 'solutions', 'service', 'services', 'and', 'for', 'the', 'point', 'sale', 'development', 'digital']);

        /* ------------------------------------------------------------------------
           Small utilities
           ------------------------------------------------------------------------ */
        const BN_RE = /[\u0980-\u09FF]/;
        const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

        const E = (s) =>
            String(s ? ? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

        function norm(s) {
            return String(s || '')
                .normalize('NFC')
                .replace(/[০-৯]/g, (d) => BN_DIGITS.indexOf(d))
                .toLowerCase()
                .replace(/[^\p{L}\p{N}\p{M}\s]/gu, ' ')
                .replace(/\s+/g, ' ')
                .trim();
        }

        function lev(a, b) {
            if (a === b) return 0;
            if (Math.abs(a.length - b.length) > 2) return 3;
            const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
            for (let i = 1; i <= a.length; i++) {
                let diag = prev[0];
                prev[0] = i;
                for (let j = 1; j <= b.length; j++) {
                    const tmp = prev[j];
                    prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
                    diag = tmp;
                }
            }
            return prev[b.length];
        }

        function safeUrl(u) {
            return /^(https?:\/\/|tel:|mailto:|[A-Za-z0-9_\-./#?=&%]+$)/i.test(u) && !/^javascript:/i.test(u);
        }

        /* Tiny markdown: **bold**, [label](url), "- " lists, blank line = paragraph */
        function md(text) {
            let h = E(text);
            h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) =>
                safeUrl(url) ?
                `<a href="${url}"${/^https?:/i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>` :
                label
            );
            h = h.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
            return h
                .split(/\n{2,}/)
                .map((block) => {
                    const lines = block.split('\n');
                    if (lines.every((l) => /^\s*[-•]\s+/.test(l))) {
                        return '<ul>' + lines.map((l) => '<li>' + l.replace(/^\s*[-•]\s+/, '') + '</li>').join('') + '</ul>';
                    }
                    return '<p>' + lines.join('<br>') + '</p>';
                })
                .join('');
        }

        const stripHtml = (html) => {
            const d = document.createElement('div');
            d.innerHTML = html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|li|div)>/gi, '\n');
            return (d.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
        };

        const plainToHtml = (t) => E(t).replace(/\n/g, '<br>');
        const truncate = (s, n) => (s.length > n ? s.slice(0, n - 1).trim() + '…' : s);
        const clock = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const isMobile = () => window.matchMedia('(max-width: 575.98px)').matches;

        const digitsOf = (s) => String(s || '').replace(/[^\d+]/g, '');
        const waUrl = (msg) => {
                const d = String(CO.whatsapp || '').replace(/[^0-9]/g, '');
                return `https://wa.me/${d}${msg ? `?text=${encodeURIComponent(msg)}` : ''}`;
  };
  const telUrl = (n) => 'tel:' + digitsOf(n);
  const stat = (id, fallback) => (STATS.find((s) => s.id === id) || {}).value || fallback;

  /* Bilingual picker */
  let LANG = 'en';
  const T = (en, bn) => (LANG === 'bn' && bn ? bn : en);

  /* ------------------------------------------------------------------------
     HTML builders for rich blocks
     ------------------------------------------------------------------------ */
  const btn = (label, act, arg, cls = '') =>
    `<button type="button" class="stbot-btn ${cls}" data-act="${E(act)}" data-arg="${E(arg || '')}">${label}</button>`;

  const anchor = (label, href, cls = '') =>
    `<a class="stbot-btn ${cls}" href="${E(href)}"${/^https?:/i.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;

  const actions = (...items) => `<div class="stbot-actions">${items.filter(Boolean).join('')}</div>`;

  function productCard(p) {
    const page = PRODUCT_PAGE[p.id];
    return `<div class="stbot-card">
      <img class="stbot-card__img" src="${E(p.image)}" alt="" width="58" height="58" loading="lazy">
      <div class="stbot-card__body">
        <div class="stbot-card__title"><span>${E(p.name)}</span>${p.badge ? `<span class="stbot-tag">${E(p.badge)}</span>` : ''}</div>
        <p class="stbot-card__desc">${E(truncate(p.shortDescription || '', 105))}</p>
        <div class="stbot-card__meta">★ ${E(p.rating)} · ${E(p.category)}</div>
        ${actions(
          page ? anchor(T('Details', 'বিস্তারিত'), page, 'stbot-btn--ghost stbot-btn--sm') : '',
          btn(T('Get demo', 'ডেমো নিন'), 'quote', p.name, 'stbot-btn--sm')
        )}
      </div></div>`;
  }

  function serviceCard(s) {
    return `<div class="stbot-card">
      ${s.image ? `<img class="stbot-card__img" src="${E(s.image)}" alt="" width="58" height="58" loading="lazy">` : `<span class="stbot-card__img stbot-card__img--icon"><i class="${E(s.iconName || 'fa-solid fa-code')}"></i></span>`}
      <div class="stbot-card__body">
        <div class="stbot-card__title"><span>${E(s.title)}</span>${s.badge ? `<span class="stbot-tag">${E(s.badge)}</span>` : ''}</div>
        <p class="stbot-card__desc">${E(truncate(s.description || '', 105))}</p>
        ${actions(
          btn(T('Request service', 'সেবা নিন'), 'quote', 'Service Request: ' + s.title, 'stbot-btn--sm'),
          anchor(T('All services', 'সব সেবা'), 'services.html', 'stbot-btn--ghost stbot-btn--sm')
        )}
      </div></div>`;
  }

  /* ------------------------------------------------------------------------
     Intent engine
     ------------------------------------------------------------------------ */
  /* Order matters: earlier intents win ties. */
  const INTENTS = [
    ['human', ['human', 'real person', 'live agent', 'human agent', 'expert', 'consultant', 'talk to', 'speak to', 'call me', 'callback', 'call back', 'sales team', 'representative', 'এক্সপার্ট', 'প্রতিনিধি', 'কথা বলতে', 'কথা বলব', 'মানুষ', 'কল করুন', 'ফোন করুন']],
    ['quote', ['quote', 'quotation', 'estimate', 'proposal', 'hire', 'start project', 'new project', 'get started', 'কোটেশন', 'প্রপোজাল', 'প্রজেক্ট শুরু']],
    ['demo', ['demo', 'trial', 'live demo', 'see it live', 'presentation', 'ডেমো', 'ট্রায়াল']],
    ['pricing', ['price', 'prices', 'pricing', 'cost', 'costs', 'rate', 'rates', 'charge', 'charges', 'fee', 'fees', 'how much', 'package', 'packages', 'budget', 'affordable', 'cheap', 'dam', 'dam koto', 'koto taka', 'taka', 'দাম', 'মূল্য', 'খরচ', 'কত টাকা', 'রেট', 'প্রাইস', 'প্যাকেজ', 'বাজেট', 'টাকা']],
    ['domain', ['domain', 'domains', 'dotcom', 'com bd', 'domain name', 'ডোমেইন', 'ডোমেন']],
    ['contact', ['contact', 'phone', 'call', 'number', 'email', 'mail', 'whatsapp', 'reach', 'hotline', 'mobile number', 'jogajog', 'যোগাযোগ', 'ফোন', 'নম্বর', 'নাম্বার', 'ইমেইল', 'হোয়াটসঅ্যাপ', 'মোবাইল']],
    ['location', ['address', 'office', 'location', 'where are you', 'where is', 'map', 'visit', 'directions', 'thikana', 'kothay', 'ঠিকানা', 'অফিস', 'কোথায়', 'লোকেশন']],
    ['support', ['support', 'hours', 'opening', 'open time', 'working hours', 'office hours', '24 7', 'help desk', 'maintenance', 'after sales', 'সাপোর্ট', 'সময়', 'খোলা', 'রক্ষণাবেক্ষণ']],
    ['timeline', ['how long', 'timeline', 'delivery time', 'how many days', 'duration', 'deadline', 'turnaround', 'কতদিন', 'কত দিন', 'সময় লাগবে']],
    ['custom', ['customize', 'customise', 'customization', 'customisation', 'modify', 'source code', 'ownership', 'tailor', 'tailored', 'বিশেষায়িত', 'কাস্টমাইজ', 'সোর্স কোড']],
    ['products', ['products', 'product', 'ready software', 'ready made', 'readymade', 'software list', 'catalog', 'catalogue', 'packages list', 'all software', 'রেডিমেড', 'সফটওয়্যার', 'প্রোডাক্ট']],
    ['services', ['services', 'service', 'what do you do', 'what you do', 'what you offer', 'offer', 'offerings', 'solutions', 'capabilities', 'সেবা', 'সার্ভিস', 'কি করেন', 'কী করেন']],
    ['clients', ['clients', 'customers', 'portfolio', 'trusted', 'references', 'reviews', 'testimonials', 'past work', 'ক্লায়েন্ট', 'গ্রাহক', 'পোর্টফোলিও']],
    ['team', ['team', 'developers', 'engineers', 'career', 'careers', 'job', 'jobs', 'vacancy', 'internship', 'intern', 'hiring', 'recruit', 'টিম', 'চাকরি', 'ক্যারিয়ার', 'ক্যারিয়ার']],
    ['industries', ['industries', 'industry', 'sectors', 'which businesses', 'who do you serve', 'ইন্ডাস্ট্রি', 'শিল্প']],
    ['tech', ['technology', 'technologies', 'tech stack', 'stack', 'laravel', 'php', 'node', 'react', 'python', 'database', 'framework', 'programming', 'প্রযুক্তি', 'টেকনোলজি']],
    ['about', ['about', 'about us', 'who are you', 'who r u', 'company', 'stitbd', 'since', 'experience', 'history', 'কোম্পানি', 'আপনারা কারা', 'আপনাদের সম্পর্কে', 'অভিজ্ঞতা']],
    ['language', ['bangla', 'bengali', 'বাংলায় কথা', 'বাংলায় বলুন', 'বাংলা ভাষা']],
    ['thanks', ['thanks', 'thank you', 'thx', 'thankyou', 'tnx', 'appreciate', 'ধন্যবাদ', 'শুকরিয়া', 'থ্যাংক']],
    ['bye', ['bye', 'goodbye', 'see you', 'allah hafez', 'khoda hafez', 'বিদায়', 'আল্লাহ হাফেজ', 'খোদা হাফেজ']],
    ['greeting', ['hi', 'hello', 'hey', 'hola', 'yo', 'salam', 'assalamu alaikum', 'assalamualaikum', 'good morning', 'good afternoon', 'good evening', 'sup', 'আসসালামু আলাইকুম', 'সালাম', 'হ্যালো', 'হাই', 'নমস্কার', 'হেলো']],
  ];

  function hit(n, padded, toks, kw) {
    const k = norm(kw);
    if (!k) return 0;
    if (BN_RE.test(k)) return n.includes(k) ? (k.includes(' ') ? 3 : 2.5) : 0;
    if (padded.includes(' ' + k + ' ')) return k.includes(' ') ? 3 : 2;
    if (k.length >= 5 && !k.includes(' ')) {
      const tol = k.length >= 8 ? 2 : 1;
      for (const t of toks) {
        if (t.length >= 4 && Math.abs(t.length - k.length) <= tol && lev(t, k) <= tol) return 1.2;
      }
    }
    return 0;
  }

  function scoreIntents(n, toks) {
    const padded = ' ' + n + ' ';
    const scored = INTENTS.map(([id, kws], order) => {
      let s = 0;
      kws.forEach((kw) => (s += hit(n, padded, toks, kw)));
      if ((id === 'greeting' || id === 'thanks' || id === 'bye') && toks.length > 5) s *= 0.4;
      return { id, score: s, order };
    });
    return scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score || a.order - b.order);
  }

  function matchEntities(list, aliasMap, nameOf, n, toks) {
    const padded = ' ' + n + ' ';
    const scored = list.map((item) => {
      let s = 0;
      (aliasMap[item.id] || []).forEach((a) => {
        const k = norm(a);
        if (!k) return;
        if (BN_RE.test(k)) {
          if (n.includes(k)) s += 3.5;
        } else if (padded.includes(' ' + k + ' ')) {
          s += k.includes(' ') ? 4 : 3;
        } else if (k.length >= 5 && !k.includes(' ')) {
          // typo tolerance: "hospitl", "garmnts", "resturant"
          const tol = k.length >= 8 ? 2 : 1;
          if (toks.some((t) => t.length >= 4 && Math.abs(t.length - k.length) <= tol && lev(t, k) <= tol)) s += 3;
        }
      });
      norm(nameOf(item))
        .split(' ')
        .filter((w) => w.length >= 4 && !NAME_STOP.has(w))
        .forEach((w) => {
          if (toks.includes(w)) s += 2;
        });
      return { item, score: s };
    });
    return scored.filter((x) => x.score >= 3).sort((a, b) => b.score - a.score);
  }

  /* ------------------------------------------------------------------------
     Reply helpers
     ------------------------------------------------------------------------ */
  const C = (en, bn, extra) => ({ l: T(en, bn), ...(extra || {}) });

  const defaultChips = () => [
    C('Our services', 'আমাদের সেবা'),
    C('Ready software', 'রেডিমেড সফটওয়্যার'),
    C('Pricing', 'মূল্য জানতে চাই'),
    C('Get free quote', 'ফ্রি কোটেশন'),
    C('Talk to an expert', 'এক্সপার্টের সাথে কথা'),
  ];

  const R = (text, blocks, chips) => ({ html: (text ? md(text) : '') + (blocks || []).join(''), chips: chips || null });

  const expertBtns = () =>
    actions(
      btn('<i class="fa-solid fa-headset"></i> ' + T('Talk to an expert', 'এক্সপার্টের সাথে কথা'), 'lead', '', ''),
      anchor('<i class="fa-brands fa-whatsapp"></i> WhatsApp', waUrl(T('Hello STITBD, I need some help.', 'হ্যালো STITBD, আমার একটু সাহায্য দরকার।')), 'stbot-btn--wa')
    );

  const H = {
    welcome() {
      const tiles = [
        ['fa-solid fa-code', T('Custom software', 'কাস্টম সফটওয়্যার'), T('Custom software development', 'কাস্টম সফটওয়্যার ডেভেলপমেন্ট')],
        ['fa-solid fa-boxes-stacked', T('Ready software', 'রেডিমেড সফটওয়্যার'), T('Ready software', 'রেডিমেড সফটওয়্যার')],
        ['fa-solid fa-tags', T('Pricing & quote', 'মূল্য ও কোটেশন'), T('Pricing', 'মূল্য জানতে চাই')],
        ['fa-solid fa-headset', T('Talk to a human', 'এক্সপার্টের সাথে কথা'), T('Talk to an expert', 'এক্সপার্টের সাথে কথা')],
      ];
      const html =
        md(
          T(
            `Hi there! 👋 I'm the **STITBD Assistant**.\n\nI can help you explore our services and ready-made software, check pricing, request a demo — or connect you with our team. What are you looking for?`,
            `আসসালামু আলাইকুম! 👋 আমি **STITBD অ্যাসিস্ট্যান্ট**।\n\nআমাদের সেবা, রেডিমেড সফটওয়্যার, মূল্য ও ডেমো সম্পর্কে জানতে বা আমাদের টিমের সাথে কথা বলতে আমি সাহায্য করতে পারি। আপনি কী খুঁজছেন?`
          )
        ) +
        `<div class="stbot-tiles">${tiles
          .map((t) => `<button type="button" class="stbot-tile" data-act="ask" data-arg="${E(t[2])}"><i class="${t[0]}"></i><span>${E(t[1])}</span></button>`)
          .join('')}</div>`;
      return { html, chips: defaultChips() };
    },

    greeting() {
      return R(T('Hello! 👋 How can I help you today?', 'আসসালামু আলাইকুম! 👋 আজ আমি কীভাবে সাহায্য করতে পারি?'));
    },

    thanks() {
      return R(T("You're welcome! 😊 Anything else I can help you with?", 'আপনাকেও ধন্যবাদ! 😊 আর কিছু জানতে চাইলে বলুন।'));
    },

    bye() {
      return R(T('Thanks for visiting STITBD! Come back anytime — we are here 24/7. 👋', 'STITBD-তে আসার জন্য ধন্যবাদ! যেকোনো সময় আবার আসবেন। 👋'), [], []);
    },

    language() {
      return R('আপনি বাংলায় লিখতে পারেন — আমি বাংলায় উত্তর দেব। 😊\n\nYou can also continue in English anytime.');
    },

    about() {
      const years = CO.yearsOfExcellence || new Date().getFullYear() - (CO.sinceYear || 2014);
      return R(
        T(
          `**${CO.fullName || CO.name}** (${CO.name}) has been building software and IT solutions since **${CO.sinceYear}** — over ${years} years of experience.\n\n- **${stat('projects', '1200+')}** projects completed\n- **${stat('clients', '1000+')}** satisfied clients\n- **${stat('employees', '24+')}** expert team members\n- **24/7** technical support`,
          `**${CO.fullName || CO.name}** (${CO.name}) **${CO.sinceYear}** সাল থেকে সফটওয়্যার ও আইটি সলিউশন তৈরি করছে — ${years} বছরেরও বেশি অভিজ্ঞতা।\n\n- **${stat('projects', '1200+')}** প্রজেক্ট সম্পন্ন\n- **${stat('clients', '1000+')}** সন্তুষ্ট ক্লায়েন্ট\n- **${stat('employees', '24+')}** দক্ষ টিম মেম্বার\n- **২৪/৭** টেকনিক্যাল সাপোর্ট`
        ),
        [actions(anchor(T('About us', 'আমাদের সম্পর্কে'), 'about.html', 'stbot-btn--ghost'), btn(T('Get free quote', 'ফ্রি কোটেশন'), 'quote', ''))]
      );
    },

    clients() {
      return R(
        T(
          `We are trusted by **${stat('clients', '1000+')}** enterprises, institutions, hospitals, schools and factories across Bangladesh, with **${stat('projects', '1200+')}** projects delivered.`,
          `বাংলাদেশজুড়ে **${stat('clients', '1000+')}** প্রতিষ্ঠান, হাসপাতাল, স্কুল ও কারখানা আমাদের উপর আস্থা রেখেছে — সম্পন্ন প্রজেক্ট **${stat('projects', '1200+')}**।`
        ),
        [actions(anchor(T('See our clients', 'ক্লায়েন্টদের দেখুন'), 'clients.html', 'stbot-btn--ghost'))]
      );
    },

    team() {
      return R(
        T(
          `Our team of **${stat('employees', '24+')}** engineers, designers and support specialists is based in Dhaka.\n\nInterested in joining us? Send your CV to **${CO.email}**.`,
          `আমাদের **${stat('employees', '24+')}** জন ইঞ্জিনিয়ার, ডিজাইনার ও সাপোর্ট স্পেশালিস্টের টিম ঢাকায় কাজ করছে।\n\nআমাদের সাথে যুক্ত হতে চান? আপনার সিভি পাঠান **${CO.email}** ঠিকানায়।`
        ),
        [actions(anchor(T('Meet the team', 'টিম দেখুন'), 'team.html', 'stbot-btn--ghost'), anchor('<i class="fa-solid fa-envelope"></i> ' + T('Send CV', 'সিভি পাঠান'), 'mailto:' + CO.email))]
      );
    },

    industries() {
      const names = INDS.filter((i) => !/many more/i.test(i.name)).map((i) => '- ' + i.name);
      return R(
        T('We build solutions for many industries:\n\n' + names.join('\n') + '\n\n…and more. Tell me your business type and I will suggest the right software.', 'আমরা যেসব ইন্ডাস্ট্রির জন্য সমাধান তৈরি করি:\n\n' + names.join('\n') + '\n\n…এবং আরও অনেক। আপনার ব্যবসার ধরন জানালে আমি উপযুক্ত সফটওয়্যার সাজেস্ট করব।')
      );
    },

    tech() {
      const groups = {};
      TECH.forEach((t) => {
        (groups[t.category] = groups[t.category] || []).push(t.name);
      });
      const lines = Object.keys(groups)
        .slice(0, 6)
        .map((k) => `- **${k}:** ${groups[k].slice(0, 5).join(', ')}`);
      return R(T('Here is a snapshot of our technology stack:\n\n' + lines.join('\n') + '\n\nWe pick the right tools for your project’s scale and budget.', 'আমাদের টেকনোলজি স্ট্যাকের একটি ঝলক:\n\n' + lines.join('\n') + '\n\nআপনার প্রজেক্টের আকার ও বাজেট অনুযায়ী আমরা সঠিক টুল বেছে নিই।'), [
        actions(btn(T('Discuss my project', 'প্রজেক্ট নিয়ে কথা বলুন'), 'lead', '')),
      ]);
    },

    services() {
      return R(
        T('Here is what we offer — tap any service for details:', 'আমরা যে সেবাগুলো দিই — বিস্তারিত দেখতে ট্যাপ করুন:'),
        SVC.slice(0, 3).map(serviceCard).concat([actions(anchor(T('View all services', 'সব সেবা দেখুন'), 'services.html', 'stbot-btn--ghost'))]),
        [C('Mobile app development', 'মোবাইল অ্যাপ'), C('CCTV & security', 'সিসিটিভি'), C('Domain & hosting', 'ডোমেইন ও হোস্টিং'), C('Get free quote', 'ফ্রি কোটেশন')]
      );
    },

    serviceDetail(s, wantsPrice) {
      const feats = (s.features || []).slice(0, 4).map((f) => '- ' + f).join('\n');
      const intro = wantsPrice
        ? T(`Pricing for **${s.title}** depends on scope, so we prepare a tailored free quote.`, `**${s.title}**-এর মূল্য কাজের পরিধির ওপর নির্ভর করে, তাই আমরা আপনার জন্য ফ্রি কাস্টম কোটেশন তৈরি করি।`)
        : T(`**${s.title}** — ${truncate(s.description || '', 160)}`, `**${s.title}** — ${truncate(s.description || '', 160)}`);
      return R(intro + (feats ? '\n\n' + feats : ''), [serviceCard(s)], [C('Get free quote', 'ফ্রি কোটেশন'), C('Pricing', 'মূল্য জানতে চাই'), C('Talk to an expert', 'এক্সপার্টের সাথে কথা')]);
    },

    products() {
      const picks = PRODUCTS.filter((p) => p.popular).slice(0, 4);
      return R(
        T(`We have **${PRODUCTS.length}+ ready-made software products**. Here are some popular ones:`, `আমাদের **${PRODUCTS.length}+ রেডিমেড সফটওয়্যার** আছে। জনপ্রিয় কয়েকটি দেখুন:`),
        picks.map(productCard).concat([
          actions(anchor(T('Browse all products', 'সব প্রোডাক্ট দেখুন'), 'products.html', 'stbot-btn--ghost'), btn(T('Help me choose', 'বাছাই করতে সাহায্য করুন'), 'lead', '')),
        ]),
        [C('Hospital software', 'হাসপাতাল সফটওয়্যার'), C('POS & inventory', 'পিওএস ও ইনভেন্টরি'), C('School management', 'স্কুল ম্যানেজমেন্ট'), C('Garments ERP', 'গার্মেন্টস')]
      );
    },

    productDetail(list, intent) {
      const main = list[0];
      const cards = list.slice(0, 2).map(productCard);
      let text;
      if (intent === 'pricing') {
        text = T(`The price of **${main.name}** depends on users, branches and customization, so we share a tailored quote after a quick requirement chat.`, `**${main.name}**-এর মূল্য ইউজার, ব্রাঞ্চ ও কাস্টমাইজেশনের ওপর নির্ভর করে। সংক্ষিপ্ত আলোচনার পর আমরা আপনাকে নির্দিষ্ট কোটেশন দিই।`);
      } else if (intent === 'demo' || intent === 'quote') {
        text = T(`Great choice! You can request a demo / quote for **${main.name}** right here:`, `চমৎকার! **${main.name}**-এর ডেমো/কোটেশন এখান থেকেই অনুরোধ করতে পারেন:`);
      } else {
        const mods = (main.modules || []).slice(0, 5).map((m) => '- ' + m).join('\n');
        text = T(`**${main.name}** — ${main.shortDescription || ''}\n\nKey modules:\n${mods}\n\nBest for: ${main.targetUsers || ''}.`, `**${main.name}** — ${main.shortDescription || ''}\n\nপ্রধান মডিউল:\n${mods}\n\nউপযুক্ত: ${main.targetUsers || ''}।`);
      }
      const extra = intent === 'demo' || intent === 'quote' ? [actions(btn(T('Open quote form', 'কোটেশন ফর্ম খুলুন'), 'quote', main.name))] : [];
      return R(text, cards.concat(extra), [C('Pricing', 'মূল্য জানতে চাই'), C('Book a demo', 'ডেমো'), C('Talk to an expert', 'এক্সপার্টের সাথে কথা'), C('Ready software', 'রেডিমেড সফটওয়্যার')]);
    },

    pricing() {
      return R(
        T(
          `Our pricing depends on the **modules, number of users/branches and customization** you need, so we prepare a **free, tailored quote** instead of a one-size-fits-all price.\n\nTell me which software or service you are interested in and I will point you to the right option — or request a quote now.`,
          `আমাদের মূল্য নির্ভর করে আপনার প্রয়োজনীয় **মডিউল, ইউজার/ব্রাঞ্চ সংখ্যা ও কাস্টমাইজেশনের** ওপর। তাই সবার জন্য একই দাম না দিয়ে আমরা আপনার জন্য **ফ্রি কাস্টম কোটেশন** তৈরি করি।\n\nকোন সফটওয়্যার বা সেবা নিয়ে আগ্রহী জানালে আমি সঠিকটি দেখিয়ে দেব — অথবা এখনই কোটেশন চান।`
        ),
        [
          actions(
            btn('<i class="fa-solid fa-calculator"></i> ' + T('Get free quote', 'ফ্রি কোটেশন নিন'), 'quote', ''),
            btn(T('Domain prices', 'ডোমেইন মূল্য'), 'ask', T('Domain prices', 'ডোমেইন মূল্য'), 'stbot-btn--ghost')
          ),
        ],
        [C('Ready software', 'রেডিমেড সফটওয়্যার'), C('Book a demo', 'ডেমো'), C('Talk to an expert', 'এক্সপার্টের সাথে কথা')]
      );
    },

    domain() {
      const rows = DOMAINS.slice(0, 7).map((d) => `- **${d.tld}** — ${d.priceBdt}${d.period}`).join('\n');
      const host = SVC.find((s) => s.id === 'domain-hosting');
      return R(
        T(`Popular domain prices:\n\n${rows}\n\nWe also provide web hosting and set everything up for you.`, `জনপ্রিয় ডোমেইনের মূল্য:\n\n${rows}\n\nআমরা ওয়েব হোস্টিংও দিই এবং পুরো সেটআপ করে দিই।`),
        [actions(btn(T('Search a domain', 'ডোমেইন খুঁজুন'), 'scroll', '#domain-search'), btn(T('Hosting quote', 'হোস্টিং কোটেশন'), 'quote', 'Service Request: ' + (host ? host.title : 'Domain & Hosting'), 'stbot-btn--ghost'))],
        [C('Get free quote', 'ফ্রি কোটেশন'), C('Our services', 'আমাদের সেবা'), C('Talk to an expert', 'এক্সপার্টের সাথে কথা')]
      );
    },

    demo() {
      return R(
        T('You can request a demo for any of our ready-made software. Which one would you like to see? (e.g. “hospital”, “POS”, “school”, “garments”)', 'আমাদের যেকোনো রেডিমেড সফটওয়্যারের ডেমো অনুরোধ করতে পারেন। কোনটি দেখতে চান? (যেমন: “হাসপাতাল”, “পিওএস”, “স্কুল”, “গার্মেন্টস”)'),
        [actions(btn(T('Request a demo', 'ডেমো অনুরোধ করুন'), 'quote', ''), btn(T('Browse software', 'সফটওয়্যার দেখুন'), 'ask', T('Ready software', 'রেডিমেড সফটওয়্যার'), 'stbot-btn--ghost'))],
        [C('Hospital software', 'হাসপাতাল সফটওয়্যার'), C('POS & inventory', 'পিওএস ও ইনভেন্টরি'), C('School management', 'স্কুল ম্যানেজমেন্ট'), C('Garments ERP', 'গার্মেন্টস')]
      );
    },

    quote() {
      return R(
        T('Happy to help! Share your requirements and our senior engineer will get back to you within 1–2 hours.', 'অবশ্যই! আপনার প্রয়োজনীয়তা জানান — আমাদের সিনিয়র ইঞ্জিনিয়ার ১–২ ঘণ্টার মধ্যে যোগাযোগ করবেন।'),
        [actions(btn('<i class="fa-solid fa-calculator"></i> ' + T('Open quote form', 'কোটেশন ফর্ম খুলুন'), 'quote', ''), btn(T('Share details here', 'এখানেই জানান'), 'lead', '', 'stbot-btn--ghost'))]
      );
    },

    contact() {
      const wa = waUrl(T('Hello STITBD, I would like to know more about your services.', 'হ্যালো STITBD, আপনাদের সেবা সম্পর্কে জানতে চাই।'));
      return R(
        T(
          `You can reach us here:\n\n- **Phone:** [${CO.phonePrimary}](${telUrl(CO.phonePrimary)}) / [${CO.phoneSecondary}](${telUrl(CO.phoneSecondary)})\n- **Email:** [${CO.email}](mailto:${CO.email})\n- **WhatsApp:** [${CO.whatsapp}](${wa})\n- **Support:** ${CO.officeHours}`,
          `আমাদের সাথে যোগাযোগ করুন:\n\n- **ফোন:** [${CO.phonePrimary}](${telUrl(CO.phonePrimary)}) / [${CO.phoneSecondary}](${telUrl(CO.phoneSecondary)})\n- **ইমেইল:** [${CO.email}](mailto:${CO.email})\n- **হোয়াটসঅ্যাপ:** [${CO.whatsapp}](${wa})\n- **সাপোর্ট:** ${CO.officeHours}`
        ),
        [actions(anchor('<i class="fa-solid fa-phone"></i> ' + T('Call now', 'কল করুন'), telUrl(CO.phonePrimary)), anchor('<i class="fa-brands fa-whatsapp"></i> WhatsApp', wa, 'stbot-btn--wa'))],
        [C('Where is your office?', 'অফিসের ঠিকানা'), C('Get free quote', 'ফ্রি কোটেশন'), C('Talk to an expert', 'এক্সপার্টের সাথে কথা')]
      );
    },

    location() {
      const map = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(CO.address);
      return R(T(`Our office is at:\n\n**${CO.address}**`, `আমাদের অফিসের ঠিকানা:\n\n**${CO.address}**`), [actions(anchor('<i class="fa-solid fa-location-dot"></i> ' + T('Open in Maps', 'ম্যাপে দেখুন'), map), anchor('<i class="fa-solid fa-phone"></i> ' + T('Call', 'কল'), telUrl(CO.phonePrimary), 'stbot-btn--ghost'))]);
    },

    support() {
      return R(T(`We provide **${CO.officeHours}**.\n\nFor urgent help, call [${CO.phonePrimary}](${telUrl(CO.phonePrimary)}) or message us on WhatsApp.`, `আমরা দিই **${CO.officeHours}**।\n\nজরুরি সহায়তার জন্য কল করুন [${CO.phonePrimary}](${telUrl(CO.phonePrimary)}) অথবা হোয়াটসঅ্যাপে মেসেজ দিন।`), [expertBtns()]);
    },

    timeline() {
      return R(
        T('Delivery time depends on the scope. Ready-made software can usually be set up much faster than a fully custom build. After a short requirement review, our team shares a clear timeline with you.', 'ডেলিভারির সময় কাজের পরিধির ওপর নির্ভর করে। রেডিমেড সফটওয়্যার সাধারণত কাস্টম বিল্ডের চেয়ে অনেক দ্রুত চালু করা যায়। সংক্ষিপ্ত রিকোয়ারমেন্ট রিভিউয়ের পর আমাদের টিম আপনাকে স্পষ্ট সময়সীমা জানিয়ে দেবে।'),
        [actions(btn(T('Discuss my project', 'প্রজেক্ট নিয়ে কথা বলুন'), 'lead', ''))]
      );
    },

    custom() {
      return R(
        T('Yes — our ready-made software can be tailored to your workflow, and we also build fully custom software from scratch. Ownership and source-code terms are agreed in the project contract.', 'হ্যাঁ — আমাদের রেডিমেড সফটওয়্যার আপনার ওয়ার্কফ্লো অনুযায়ী কাস্টমাইজ করা যায়, এবং আমরা শুরু থেকে সম্পূর্ণ কাস্টম সফটওয়্যারও তৈরি করি। মালিকানা ও সোর্স কোডের শর্ত প্রজেক্ট চুক্তিতে নির্ধারিত হয়।'),
        [actions(btn(T('Get free quote', 'ফ্রি কোটেশন নিন'), 'quote', ''), btn(T('Talk to an expert', 'এক্সপার্টের সাথে কথা'), 'lead', '', 'stbot-btn--ghost'))]
      );
    },

    fallback(fails) {
      const base = T(
        "I'm not sure I got that — but I can help with our **services**, **ready-made software**, **pricing**, **demos** and **contact details**. You can also describe your business (e.g. “I run a pharmacy”).",
        'দুঃখিত, আমি ঠিক বুঝতে পারিনি। আমি আমাদের **সেবা**, **রেডিমেড সফটওয়্যার**, **মূল্য**, **ডেমো** ও **যোগাযোগের তথ্য** নিয়ে সাহায্য করতে পারি। আপনার ব্যবসার কথাও লিখতে পারেন (যেমন: “আমার একটি ফার্মেসি আছে”)।'
      );
      return R(base, fails >= 2 ? [expertBtns()] : [], defaultChips());
    },
  };

  /* ------------------------------------------------------------------------
     Router
     ------------------------------------------------------------------------ */
  function route(raw) {
    LANG = BN_RE.test(raw) ? 'bn' : 'en';
    const n = norm(raw);
    const toks = n.split(' ').filter(Boolean);
    const intents = scoreIntents(n, toks);
    const top = intents[0] || { id: null, score: 0 };
    const prods = matchEntities(PRODUCTS, PRODUCT_ALIAS, (p) => p.name, n, toks);
    const svcs = matchEntities(SVC, SERVICE_ALIAS, (s) => s.title, n, toks);
    const pTop = prods[0] ? prods[0].score : 0;
    const sTop = svcs[0] ? svcs[0].score : 0;
    const entScore = Math.max(pTop, sTop);

    const prodList = () => prods.filter((x) => x.score >= pTop * 0.7).slice(0, 2).map((x) => x.item);
    const intentIs = (...ids) => ids.includes(top.id);

    if (intentIs('human') && top.score >= 2) return { type: 'lead' };

    // Domain questions ("domain price") beat the generic pricing / hosting-service match
    const dom = intents.find((i) => i.id === 'domain');
    if (dom && dom.score >= 2) return { type: 'reply', reply: H.domain() };

    // "price / demo / quote" + something specific (only when the intent is a clear match)
    if (top.score >= 2 && pTop >= 3 && intentIs('pricing', 'demo', 'quote')) return { type: 'reply', reply: H.productDetail(prodList(), top.id) };
    if (top.score >= 2 && sTop >= 3 && intentIs('pricing', 'quote')) return { type: 'reply', reply: H.serviceDetail(svcs[0].item, true) };

    // Specific product / service mentioned and no stronger intent
    if (entScore >= 3 && entScore >= top.score) {
      if (pTop >= sTop) return { type: 'reply', reply: H.productDetail(prodList(), null) };
      return { type: 'reply', reply: H.serviceDetail(svcs[0].item, false) };
    }

    if (top.score >= 2) {
      const fn = H[top.id];
      if (fn) return { type: 'reply', reply: fn.call(H) };
    }

    if (entScore >= 3) {
      return pTop >= sTop ? { type: 'reply', reply: H.productDetail(prodList(), null) } : { type: 'reply', reply: H.serviceDetail(svcs[0].item, false) };
    }

    if (top.score >= 1.2 && H[top.id] && top.id !== 'greeting' && top.id !== 'thanks' && top.id !== 'bye') {
      return { type: 'reply', reply: H[top.id].call(H) };
    }

    return { type: 'fallback' };
  }

  /* ------------------------------------------------------------------------
     Lead capture flow  (name -> phone -> need -> WhatsApp / email hand-off)
     ------------------------------------------------------------------------ */
  const lead = { active: false, step: '', name: '', phone: '', need: '', tries: 0 };

  const cancelChip = () => [C('Cancel', 'বাতিল', { alert: true })];

  function leadStart(prefill) {
    lead.active = true;
    lead.step = 'name';
    lead.name = lead.phone = '';
    lead.need = prefill || '';
    lead.tries = 0;
    return R(T("Happy to connect you with our team. First, what's your **name**?", 'অবশ্যই! আমাদের টিমের সাথে যুক্ত করে দিচ্ছি। প্রথমে আপনার **নাম** কী?'), [], cancelChip());
  }

  function leadStop() {
    lead.active = false;
    lead.step = '';
  }

  function leadStep(raw) {
    const text = raw.trim();
    const n = norm(text);
    if (/^(cancel|stop|exit|quit|no|nope|skip|বাতিল|না)$/.test(n)) {
      leadStop();
      return R(T('No problem — I cancelled that. What else can I help you with?', 'ঠিক আছে, বাতিল করেছি। আর কীভাবে সাহায্য করতে পারি?'), [], defaultChips());
    }

    if (lead.step === 'name') {
      const looksLikeQuestion = /\?/.test(text) || n.split(' ').length > 5;
      if (looksLikeQuestion) {
        leadStop();
        return null; // let the normal router answer
      }
      if (text.length < 2) return R(T('Could you share your name, please?', 'অনুগ্রহ করে আপনার নামটি লিখুন।'), [], cancelChip());
      lead.name = truncate(text.replace(/\s+/g, ' '), 60);
      lead.step = 'phone';
      return R(T(`Nice to meet you, **${lead.name}**! What's the best **phone / WhatsApp number** to reach you?`, `আপনার সাথে পরিচিত হয়ে ভালো লাগল, **${lead.name}**! যোগাযোগের জন্য আপনার **ফোন/হোয়াটসঅ্যাপ নম্বর** দিন।`), [], cancelChip());
    }

    if (lead.step === 'phone') {
      const num = digitsOf(norm(text).replace(/\s/g, ''));
      const ok = /^\+?\d{10,15}$/.test(num) && !/^(\+?)(\d)\2+$/.test(num);
      if (!ok) {
        lead.tries++;
        return R(T('That number doesn’t look right. Please enter a valid mobile number (e.g. 01XXXXXXXXX or +8801XXXXXXXXX).', 'নম্বরটি সঠিক মনে হচ্ছে না। অনুগ্রহ করে সঠিক মোবাইল নম্বর দিন (যেমন 01XXXXXXXXX)।'), [], cancelChip());
      }
      lead.phone = num;
      if (lead.need) return leadFinish();
      lead.step = 'need';
      return R(T('Thanks! Finally, briefly tell me what you need (e.g. “POS for 3 branches” or “hospital software”).', 'ধন্যবাদ! শেষে সংক্ষেপে লিখুন আপনার কী প্রয়োজন (যেমন: “৩টি ব্রাঞ্চের জন্য পিওএস” বা “হাসপাতাল সফটওয়্যার”)।'), [], cancelChip());
    }

    if (lead.step === 'need') {
      if (text.length < 3) return R(T('Could you add a few more words about your requirement?', 'আপনার প্রয়োজনীয়তা সম্পর্কে আরেকটু লিখবেন?'), [], cancelChip());
      lead.need = truncate(text, 300);
      return leadFinish();
    }
    return null;
  }

  function leadFinish() {
    const msg = `Hello STITBD, I'm ${lead.name}. Phone: ${lead.phone}. I need: ${lead.need}`;
    const detail = { name: lead.name, phone: lead.phone, need: lead.need };
    leadStop();
    try {
      window.dispatchEvent(new CustomEvent('stbot:lead', { detail }));
    } catch (e) {}
    const summary = `<div class="stbot-summary">
      <div><b>${T('Name', 'নাম')}</b><span>${E(detail.name)}</span></div>
      <div><b>${T('Phone', 'ফোন')}</b><span>${E(detail.phone)}</span></div>
      <div><b>${T('Need', 'প্রয়োজন')}</b><span>${E(detail.need)}</span></div></div>`;
    return R(
      T('Perfect — I have everything. Tap **Send on WhatsApp** and our team will reply shortly (usually within 1–2 hours).', 'দারুণ — সব তথ্য পেয়েছি। নিচের **WhatsApp-এ পাঠান** বাটনে ট্যাপ করুন, আমাদের টিম দ্রুত উত্তর দেবে (সাধারণত ১–২ ঘণ্টার মধ্যে)।'),
      [
        summary,
        actions(
          anchor('<i class="fa-brands fa-whatsapp"></i> ' + T('Send on WhatsApp', 'WhatsApp-এ পাঠান'), waUrl(msg), 'stbot-btn--wa'),
          anchor('<i class="fa-solid fa-envelope"></i> Email', `mailto:${CO.email}?subject=${encodeURIComponent('Inquiry from website chat')}&body=${encodeURIComponent(msg)}`, 'stbot-btn--ghost')
        ),
      ],
      defaultChips()
    );
  }

  /* ------------------------------------------------------------------------
     UI
     ------------------------------------------------------------------------ */
  const state = { open: false, busy: false, started: false, fails: 0, history: [], token: 0 };
  let root, panel, bodyEl, chipsEl, form, input, sendBtn, fab, badge, teaser, lastFocus;

  function build() {
    root = document.createElement('div');
    root.className = 'stbot';
    root.id = 'stbot';
    root.innerHTML = `
      <div class="stbot-teaser" id="stbotTeaser" role="status" hidden>
        <button type="button" class="stbot-teaser__txt" data-stbot="open">👋 Need help choosing software?<small>Ask our assistant — it replies instantly</small></button>
        <button type="button" class="stbot-teaser__x" data-stbot="dismiss" aria-label="Dismiss"><i class="fa-solid fa-xmark"></i></button>
      </div>
      <section class="stbot-panel" id="stbotPanel" role="dialog" aria-label="STITBD Assistant" aria-hidden="true" tabindex="-1">
        <header class="stbot-head">
          <div class="stbot-head__avatar"><i class="fa-solid fa-headset"></i><span class="stbot-dot"></span></div>
          <div class="stbot-head__txt"><strong>STITBD Assistant</strong><span>Online · Replies instantly</span></div>
          <div class="stbot-head__act">
            <a class="stbot-iconbtn" href="${E(waUrl())}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" title="WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
            <button type="button" class="stbot-iconbtn" data-stbot="reset" aria-label="Restart conversation" title="Restart"><i class="fa-solid fa-rotate-right"></i></button>
            <button type="button" class="stbot-iconbtn" data-stbot="close" aria-label="Close chat"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </header>
        <div class="stbot-body" id="stbotBody" role="log" aria-live="polite" aria-relevant="additions"></div>
        <div class="stbot-chips" id="stbotChips" aria-label="Suggested replies"></div>
        <form class="stbot-form" id="stbotForm" autocomplete="off" novalidate>
          <label class="stbot-sr" for="stbotInput">Type your message</label>
          <textarea id="stbotInput" rows="1" maxlength="500" placeholder="Type your question…" enterkeyhint="send" autocapitalize="sentences"></textarea>
          <button type="submit" class="stbot-send" aria-label="Send message" disabled><i class="fa-solid fa-paper-plane"></i></button>
        </form>
        <p class="stbot-foot">Automated assistant · For a binding quote, talk to our team</p>
      </section>
      <button type="button" class="stbot-fab" id="stbotFab" aria-label="Open chat assistant" aria-expanded="false" aria-controls="stbotPanel">
        <i class="fa-solid fa-comment-dots stbot-fab__icon stbot-fab__chat"></i>
        <i class="fa-solid fa-xmark stbot-fab__icon stbot-fab__close"></i>
        <span class="stbot-fab__badge" hidden>1</span>
      </button>`;
    document.body.appendChild(root);

    panel = root.querySelector('#stbotPanel');
    bodyEl = root.querySelector('#stbotBody');
    chipsEl = root.querySelector('#stbotChips');
    form = root.querySelector('#stbotForm');
    input = root.querySelector('#stbotInput');
    sendBtn = root.querySelector('.stbot-send');
    fab = root.querySelector('#stbotFab');
    badge = root.querySelector('.stbot-fab__badge');
    teaser = root.querySelector('#stbotTeaser');
  }

  /* ---- storage ---- */
  function save() {
    try {
      sessionStorage.setItem(CFG.storageKey, JSON.stringify(state.history.slice(-CFG.maxStored)));
    } catch (e) {}
  }

  function load() {
    try {
      const a = JSON.parse(sessionStorage.getItem(CFG.storageKey) || '[]');
      return Array.isArray(a) ? a.filter((m) => m && (m.r === 'u' || m.r === 'b') && typeof m.t === 'string').slice(-CFG.maxStored) : [];
    } catch (e) {
      return [];
    }
  }

  /* ---- rendering ---- */
  function scrollDown(smooth) {
    requestAnimationFrame(() => {
      bodyEl.scrollTo({ top: bodyEl.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
    });
  }

  function addMsg(role, html, plain, restored, ts) {
    const when = ts || Date.now();
    const row = document.createElement('div');
    row.className = `stbot-msg stbot-msg--${role === 'u' ? 'user' : 'bot'}${restored ? ' stbot-msg--restored' : ''}`;
    row.innerHTML =
      (role === 'b' ? '<span class="stbot-mini" aria-hidden="true"><i class="fa-solid fa-headset"></i></span>' : '') +
      `<div class="stbot-col"><div class="stbot-bubble">${html}</div><time class="stbot-time" datetime="${new Date(when).toISOString()}">${clock(when)}</time></div>`;
    bodyEl.appendChild(row);
    if (!restored) {
      state.history.push({ r: role, t: plain, ts: when });
      save();
      scrollDown(true);
    }
    return row;
  }

  function showTyping() {
    const row = document.createElement('div');
    row.className = 'stbot-msg stbot-msg--bot';
    row.innerHTML = '<span class="stbot-mini" aria-hidden="true"><i class="fa-solid fa-headset"></i></span><div class="stbot-col"><div class="stbot-bubble" aria-label="Assistant is typing"><span class="stbot-typing"><i></i><i></i><i></i></span></div></div>';
    bodyEl.appendChild(row);
    scrollDown(true);
    return row;
  }

  function setChips(list) {
    chipsEl.innerHTML = '';
    (list || []).forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'stbot-chip' + (c.alert ? ' stbot-chip--alert' : '');
      b.textContent = c.l;
      b.addEventListener('click', () => send(c.l));
      chipsEl.appendChild(b);
    });
    chipsEl.scrollLeft = 0;
  }

  function botSay(reply, delay) {
    state.busy = true;
    sendBtn.disabled = true;
    const typing = showTyping();
    const token = state.token;
    const plain = stripHtml(reply.html);
    const wait = delay != null ? delay : Math.min(1000, 380 + plain.length * 3);
    setTimeout(() => {
      typing.remove();
      if (token !== state.token) return; // conversation was reset meanwhile
      addMsg('b', reply.html, plain);
      setChips(reply.chips || (lead.active ? cancelChip() : defaultChips()));
      state.busy = false;
      sendBtn.disabled = !input.value.trim();
      if (!state.open) {
        badge.hidden = false;
      }
    }, wait);
  }

  /* ---- conversation ---- */
  function send(text) {
    text = String(text || '').trim().slice(0, 500);
    if (!text || state.busy) return;
    addMsg('u', plainToHtml(text), text);
    input.value = '';
    autoGrow();
    sendBtn.disabled = true;
    setChips([]);

    let result = null;
    if (lead.active) {
      LANG = BN_RE.test(text) ? 'bn' : LANG;
      const r = leadStep(text);
      if (r) result = { type: 'reply', reply: r };
    }
    if (!result) result = route(text);

    if (result.type === 'lead') {
      state.fails = 0;
      return botSay(leadStart());
    }
    if (result.type === 'fallback') {
      state.fails++;
      return botSay(H.fallback(state.fails));
    }
    state.fails = 0;
    botSay(result.reply);
  }

  function welcome() {
    LANG = /^bn/i.test(document.documentElement.lang || navigator.language || '') ? 'bn' : 'en';
    botSay(H.welcome(), 500);
  }

  function restore() {
    state.history = load();
    state.history.forEach((m) => addMsg(m.r, m.r === 'u' ? plainToHtml(m.t) : plainToHtml(m.t), m.t, true, m.ts));
    if (state.history.length) {
      setChips(defaultChips());
      scrollDown(false);
    }
  }

  function reset() {
    state.token++;
    state.history = [];
    save();
    bodyEl.innerHTML = '';
    chipsEl.innerHTML = '';
    leadStop();
    state.fails = 0;
    state.busy = false;
    welcome();
  }

  /* ---- open / close ---- */
  function open() {
    if (state.open) return;
    state.open = true;
    lastFocus = document.activeElement;
    root.classList.add('is-open');
    panel.setAttribute('aria-hidden', 'false');
    panel.setAttribute('aria-modal', isMobile() ? 'true' : 'false');
    fab.setAttribute('aria-expanded', 'true');
    fab.setAttribute('aria-label', 'Close chat assistant');
    badge.hidden = true;
    teaser.hidden = true;
    try { sessionStorage.setItem('stbot_teaser', '1'); } catch (e) {}
    if (isMobile()) document.documentElement.classList.add('stbot-lock');
    if (!state.started) {
      state.started = true;
      if (!state.history.length) welcome();
    }
    syncViewport();
    scrollDown(false);
    setTimeout(() => (isMobile() ? panel.focus({ preventScroll: true }) : input.focus({ preventScroll: true })), 330);
  }

  function close(skipFocus) {
    if (!state.open) return;
    state.open = false;
    root.classList.remove('is-open');
    panel.setAttribute('aria-hidden', 'true');
    fab.setAttribute('aria-expanded', 'false');
    fab.setAttribute('aria-label', 'Open chat assistant');
    document.documentElement.classList.remove('stbot-lock');
    panel.classList.remove('has-vv');
    if (!skipFocus && lastFocus && lastFocus.focus) {
      try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  /* Keep the sheet above the on-screen keyboard on phones */
  function syncViewport() {
    const vv = window.visualViewport;
    if (!vv || !state.open || !isMobile()) {
      panel.classList.remove('has-vv');
      return;
    }
    panel.style.setProperty('--stbot-h', vv.height + 'px');
    panel.style.setProperty('--stbot-top', vv.offsetTop + 'px');
    panel.classList.add('has-vv');
    scrollDown(false);
  }

  function autoGrow() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 110) + 'px';
  }

  /* ---- actions from buttons inside messages ---- */
  function openQuote(prefill) {
    if (typeof QuoteModal !== 'undefined' && QuoteModal.el) {
      if (isMobile()) close(true);
      QuoteModal.open(prefill || '');
      return;
    }
    // No quote modal on this page -> capture the lead here instead
    botSay(leadStart(prefill ? prefill.replace(/^Service Request:\s*/i, '') : ''));
  }

  const ACT = {
    ask: (arg) => send(arg),
    quote: (arg) => openQuote(arg),
    lead: () => {
      if (state.busy) return;
      addMsg('u', plainToHtml(T('Talk to an expert', 'এক্সপার্টের সাথে কথা')), T('Talk to an expert', 'এক্সপার্টের সাথে কথা'));
      botSay(leadStart());
    },
    scroll: (arg) => {
      const el = document.querySelector(arg);
      if (el) {
        if (isMobile()) close(true);
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.location.href = 'index.html' + arg;
      }
    },
  };

  /* ---- events ---- */
  function bind() {
    fab.addEventListener('click', () => (state.open ? close() : open()));

    root.addEventListener('click', (e) => {
      const ctl = e.target.closest('[data-stbot]');
      if (ctl) {
        const a = ctl.dataset.stbot;
        if (a === 'close') close();
        else if (a === 'open') open();
        else if (a === 'reset') reset();
        else if (a === 'dismiss') {
          teaser.hidden = true;
          try { sessionStorage.setItem('stbot_teaser', '1'); } catch (er) {}
        }
        return;
      }
      const act = e.target.closest('[data-act]');
      if (act && ACT[act.dataset.act]) ACT[act.dataset.act](act.dataset.arg || '', act);
    });

    /* A product thumbnail that fails to load should never look broken */
    bodyEl.addEventListener('error', (e) => {
      if (e.target && e.target.tagName === 'IMG') e.target.style.visibility = 'hidden';
    }, true);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      send(input.value);
    });

    input.addEventListener('input', () => {
      sendBtn.disabled = state.busy || !input.value.trim();
      autoGrow();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        send(input.value);
      }
    });

    input.addEventListener('focus', () => setTimeout(() => { syncViewport(); scrollDown(false); }, 250));

    document.addEventListener('keydown', (e) => {
      if (!state.open) return;
      if (e.key === 'Escape') {
        // let Bootstrap modals handle their own Escape first
        if (document.querySelector('.modal.show')) return;
        close();
        fab.focus({ preventScroll: true });
      } else if (e.key === 'Tab') {
        const f = [...panel.querySelectorAll('a[href],button:not([disabled]),textarea')].filter((x) => x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncViewport);
      window.visualViewport.addEventListener('scroll', syncViewport);
    }
    window.addEventListener('orientationchange', () => setTimeout(syncViewport, 250));
    window.addEventListener('resize', () => {
      if (!isMobile()) document.documentElement.classList.remove('stbot-lock');
      else if (state.open) document.documentElement.classList.add('stbot-lock');
      syncViewport();
    });

    /* Public hook:  window.STITBDChat.open('hospital software')  */
    window.STITBDChat = {
      open: (q) => {
        open();
        if (q) setTimeout(() => send(q), 450);
      },
      close,
    };

    // Any element with data-open-chat opens the assistant
    document.querySelectorAll('[data-open-chat]').forEach((el) =>
      el.addEventListener('click', (e) => {
        e.preventDefault();
        open();
      })
    );
  }

  /* ---- teaser ---- */
  function scheduleTeaser() {
    let seen = false;
    try { seen = sessionStorage.getItem('stbot_teaser') === '1'; } catch (e) {}
    if (seen) return;
    setTimeout(() => {
      if (state.open) return;
      teaser.hidden = false;
      badge.hidden = false;
      setTimeout(() => { teaser.hidden = true; }, CFG.teaserLife);
    }, CFG.teaserDelay);
  }

  /* ---- boot ---- */
  function init() {
    build();
    restore();
    bind();
    scheduleTeaser();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();