import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { I18N_DICT } from './i18n.js';

const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true } });
const $app = document.getElementById('app');
const WA = '201068222064';
const PAY = {
  number: '01016667714',
  bank: { name: 'Commercial International Bank (CIB Egypt)', holder: 'Abdalla Moshref Elgareb Abdelrazak', iban: 'EG760010021700000100067288267', swift: 'CIBEEGCXXXX' },
};
const maskName = s => String(s || '').split(/\s+/).filter(Boolean).map((w, i) => { const k = i === 0 ? 2 : 1; return w.slice(0, k) + '*'.repeat(Math.max(w.length - k, 0)); }).join(' ');
const MARGIN = 50;
const ST = ['تمام', 'تحت الإجراء', 'مرفوض'];
const SL = s => (s === 'تمام' ? 'تم الدفع' : s);
const stCls = s => (s === 'تمام' ? 'ok' : s === 'مرفوض' ? 'no' : 'wip');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }

let CAT = { dests: {}, byNat: {}, nats: [] }, FEES = {}, STATS = { lists: {}, stats: {} };
let DATA_READY = false, LOAD_P = null;
const state = { nat: ls.get('gm_nat', 'مصري'), q: '' };

/* ---------- icons ---------- */
const I = {
  home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z"/></svg>',
  plane: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 12.2 21.5 3l-4.8 18-5.6-6.2z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm2 5h8v2H8zm0 4h8v2H8zm0 4h5v2H8z"/></svg>',
  trips: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.5 3h5A1.5 1.5 0 0116 4.5V6h3a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h3V4.5A1.5 1.5 0 019.5 3zm.5 3h4V5h-4v1z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a8 8 0 00-8 8c0 1.6.5 3.1 1.3 4.4L4 20l5.8-1.2c.7.2 1.4.2 2.2.2a8 8 0 100-16z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5" stroke-linecap="round"/><circle cx="12" cy="8" r="1.2" fill="currentColor" stroke="none"/></svg>',
};

/* ---------- data ---------- */
async function load() {
  const [c, f, s] = await Promise.all([
    fetch('catalog.json').then(r => r.json()),
    fetch('fees.json').then(r => r.json()).catch(() => ({})),
    fetch('stats.json').then(r => r.json()).catch(() => null),
  ]);
  CAT = c; FEES = f; STATS = s;
  await loadOV(); applyOV(); applyApprovedEntries(); removeIraq(); normalizeSriLanka(); applyAudit();
  loadFX().then(() => { if (FXR) route(); });
  I18N_ALL = 0;
}
// Iraq is removed at the owner's instruction: destination, lists and page.
// The Iraqi nationality stays in the selector.
function removeIraq() {
  delete CAT.dests.Iraq;
  Object.keys(CAT.byNat || {}).forEach(n => { CAT.byNat[n] = (CAT.byNat[n] || []).filter(d => d.en !== 'Iraq'); });
  const lists = STATS && STATS.lists ? STATS.lists : {};
  Object.keys(lists).forEach(n => {
    const L = lists[n] || {};
    Object.keys(L).forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(r => r[0] !== 'Iraq'); });
    if (STATS.stats && STATS.stats[n]) Object.keys(CATS).forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
  });
}
// Sri Lanka runs an ETA, not a visa: keep it in the ETA bucket for every nationality we list.
function normalizeSriLanka() {
  const lists = (STATS && STATS.lists) ? STATS.lists : {};
  const info = CAT.dests['Sri Lanka'] || {};
  Object.keys(lists).forEach(n => {
    const L = lists[n] || {};
    let row = null;
    ['evisa', 'voa', 'free'].forEach(k => {
      if (!Array.isArray(L[k])) return;
      const hit = L[k].find(r => r[0] === 'Sri Lanka');
      if (hit) { row = hit; L[k] = L[k].filter(r => r[0] !== 'Sri Lanka'); }
    });
    if (!row) return;
    (L.eta ||= []).push(row);
    const b = (CAT.byNat[n] || []).find(d => d.en === 'Sri Lanka');
    if (b) b.st = 'تصريح ETA';
    if (STATS.stats && STATS.stats[n]) Object.keys(CATS).forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
  });
}
function applyAudit() {
  const NAMES = {
    Oman: ['عُمان', 'om', 'آسيا'],
    'Hong Kong': ['هونغ كونغ الصينية (منطقة إدارية خاصة)', 'hk', 'آسيا'],
    Macao: ['منطقة ماكاو الإدارية الخاصة', 'mo', 'آسيا'],
    'Cape Verde': ['الرأس الأخضر', 'cv', 'أفريقيا'],
    Haiti: ['هايتي', 'ht', 'أمريكا الشمالية والكاريبي'],
    'Timor-Leste': ['تيمور - ليشتي', 'tl', 'آسيا'],
    'DR Congo': ['الكونغو - كينشاسا', 'cd', 'أفريقيا'],
    Ghana: ['غانا', 'gh', 'أفريقيا'],
    Senegal: ['السنغال', 'sn', 'أفريقيا']
  };
  Object.keys(NAMES).forEach(en => { if (!CAT.dests[en]) CAT.dests[en] = { ar: NAMES[en][0], cc: NAMES[en][1], region: NAMES[en][2] }; });

  const move = (nat, en, to) => {
    const L = (STATS && STATS.lists) ? STATS.lists[nat] : null; if (!L) return false;
    let row = null;
    Object.keys(CATS).forEach(k => { if (Array.isArray(L[k])) { const h = L[k].find(r => r[0] === en); if (h) { row = h; L[k] = L[k].filter(r => r[0] !== en); } } });
    if (!row) return false;
    (L[to] ||= []).push(row);
    if (STATS.stats && STATS.stats[nat]) Object.keys(CATS).forEach(k => { STATS.stats[nat][k] = (L[k] || []).length; });
    const b = (CAT.byNat[nat] || []).find(d => d.en === en);
    if (b) { b.st = 'تتطلب تأشيرة'; b.cond = true; }
    return true;
  };
  // Haiti: Syria and Yemen need a visa in advance, not visa-free.
  move('سوري', 'Haiti', 'req'); move('يمني', 'Haiti', 'req');
  // Senegal: Egypt and Palestine go through the consulate, not visa on arrival.
  move('مصري', 'Senegal', 'req'); move('فلسطيني', 'Senegal', 'req');
  ['يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني'].forEach(n => move(n, 'Ghana', 'req'));

  const AUDIT_FEE = { Oman: 102.02, 'Hong Kong': 92.12, Macao: 74.79, 'Cape Verde': 143.38, Haiti: 60, 'Timor-Leste': 80, 'DR Congo': 350, Guinea: 150 };
  Object.keys(AUDIT_FEE).forEach(en => {
    const nats = Object.keys(STATS.lists || {}).filter(n => !((STATS.lists[n].free || []).some(r => r[0] === en)));
    FEES[en] = { usd: AUDIT_FEE[en], total: AUDIT_FEE[en], nats };
  });
  // Cape Verde: Morocco pays the airport security tax only.
  RETAIL_NAT['Cape Verde'] = { nats: ['مغربي'], usd: 83.38 };
  DETAILS.Ghana = { time: '', docs: [], docs_en: [], note: 'غانا: المصريون معفيون من الرسوم عند الوصول. المغرب وتونس داخل بند الاتحاد الأفريقي: التأشيرة مطلوبة وتُمنح عند الوصول لمدة 60 يومًا. اليمن وسوريا ولبنان وفلسطين تحتاج تأشيرة مسبقة من السفارة.' };
}
// Approved service additions, kept separate from the audit snapshot.
function applyApprovedEntries() {
  const add = (nat, en, ar, cc) => {
    CAT.dests[en] = Object.assign({}, CAT.dests[en], {ar, cc, region:'آسيا'});
    const rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    const old = rows.find(d => d.en === en);
    if (old) old.st = 'تأشيرة إلكترونية';
    else rows.push({en, st:'تأشيرة إلكترونية', stay:'', cond:en === 'Thailand'});
    if (!STATS?.lists?.[nat]) return;
    for (const k of Object.keys(CATS)) if (Array.isArray(STATS.lists[nat][k])) STATS.lists[nat][k] = STATS.lists[nat][k].filter(r => r[0] !== en);
    (STATS.lists[nat].evisa ||= []).push([en, ar, cc]);
    if (STATS.stats?.[nat]) for (const k of Object.keys(CATS)) STATS.stats[nat][k] = (STATS.lists[nat][k] || []).length;
  };
  if (CAT.dests.Rwanda && (!CAT.dests.Rwanda.ar || CAT.dests.Rwanda.ar === 'Rwanda')) CAT.dests.Rwanda.ar = 'رواندا';
  add('مصري','Singapore','سنغافورة','sg');
  add('مصري','Philippines','الفلبين','ph');
  for (const nat of Object.keys(CAT.byNat)) add(nat,'Thailand','تايلاند','th');
}
const flagUrl = cc => (cc ? ((OV.images && OV.images.flags && OV.images.flags[cc]) || `https://flagcdn.com/w80/${cc}.png`) : '');
const flagImg = cc => `<img class="flag" loading="lazy" alt="" src="${flagUrl(cc)}" onerror="this.style.visibility='hidden'">`;
const destList = () => ((CAT && CAT.byNat && CAT.byNat[state.nat]) || []);
const natCat = en => { const L = (STATS && STATS.lists && STATS.lists[state.nat]) || {}; for (const k of ['free', 'voa', 'eta', 'evisa', 'req']) if ((L[k] || []).some(r => r[0] === en)) return k; return null; };
const DEST_AR = { Palestine: 'الأراضي الفلسطينية', Burundi: 'بوروندي' };
const destInfo = en => (CAT && CAT.dests && CAT.dests[en]) || { ar: DEST_AR[en] || en, region: '' };
// Single blended total: official fee + 100. Null when official fee is not confirmed.
const feeOf = en => { const f = FEES[en]; if (!f || typeof f.usd !== 'number') return null; if (f.nats && !f.nats.includes(state.nat)) return null; return f; };
const RETAIL = { Moldova: 370, Serbia: 150, Montenegro: 300, Philippines: 90, Taiwan: 100, Rwanda: 100 };
const RETAIL_NAT = { India: { nats: ['مغربي', 'فلسطيني'], usd: 75 }, 'Cape Verde': { nats: ['مغربي'], usd: 83.38 } };
// Destinations whose visa is free of charge for a nationality: say so instead of asking for a price.
const ZERO_FEE = { Ghana: ['مصري'] };
const RETAIL_EGP = { Singapore: 5040, Thailand: 4700 };
const RETAIL_EUR = { Serbia: 150, Montenegro: 300 };
const totalOf = en => { const rn = RETAIL_NAT[en]; if (rn && rn.nats.includes(state.nat)) return rn.usd; if (RETAIL_EGP[en] != null) return RETAIL_EGP[en]; if (RETAIL_EUR[en] != null) return RETAIL_EUR[en]; if (RETAIL[en] != null) return RETAIL[en]; const f = feeOf(en); return f ? (typeof f.total === 'number' ? f.total : f.usd + MARGIN) : null; };
// Price text: single blended total, or a from-to range when the official fee itself is a range (usd..usd_max).
const tiersOf = en => { const rn = RETAIL_NAT[en]; if (rn && rn.nats.includes(state.nat)) return null; const f = RETAIL_EGP[en] == null && RETAIL[en] == null ? feeOf(en) : null; return f && Array.isArray(f.tiers) ? f.tiers : null; };
const tierName = x => (LANG === 'en' && x && x.en) ? x.en : (x ? x.ar : '');
const defTier = en => { const f = RETAIL[en] == null ? feeOf(en) : null; const tt = f && Array.isArray(f.tiers) ? f.tiers : null; if (!tt) return null; return (f.def && tt.find(y => y.k === f.def)) || tt[tt.length - 1]; };
const priceStr = en => { const rn = RETAIL_NAT[en]; if (rn && rn.nats.includes(state.nat)) return '$' + rn.usd; if (RETAIL_EGP[en] != null) return RETAIL_EGP[en].toLocaleString('en') + (LANG === 'en' ? ' EGP' : ' جنيه'); if (RETAIL_EUR[en] != null) return RETAIL_EUR[en] + ' EUR'; const t = totalOf(en); if (t == null) return null; const tr_ = tiersOf(en); if (tr_) { const a = tr_.map(x => x.usd + MARGIN); return 'من $' + Math.min(...a) + ' إلى $' + Math.max(...a); } const f = RETAIL[en] == null ? feeOf(en) : null; return f && typeof f.usd_max === 'number' ? 'من $' + t + ' إلى $' + (f.usd_max + MARGIN) : '$' + t; };
const euFlag = (w = 54) => { const st = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, cx = 24 + 10 * Math.sin(a), cy = 16 - 10 * Math.cos(a); let p = ''; for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.5 : 3.1, b = k * Math.PI / 5; p += (cx + r * Math.sin(b)).toFixed(2) + ',' + (cy - r * Math.cos(b)).toFixed(2) + ' '; } st.push('<polygon points="' + p + '" fill="#FFCC00"/>'); } return '<svg viewBox="0 0 48 32" width="' + w + '" height="' + Math.round(w * 2 / 3) + '" style="border-radius:4px;flex:none" aria-label="EU"><rect width="48" height="32" fill="#003399"/>' + st.join('') + '</svg>'; };

const ALB = {
  inv: { id: 'inv', title: 'دعوة ألبانيا سياحية', usd: 50, sub: 'خطاب دعوة رسمي من جوميا ترافيل', docs: [['passport', 'صورة الجواز', true]], travel: true },
  tour: {
    id: 'tour', title: 'تأشيرة ألبانيا السياحية الإلكترونية', usd: 80, sub: 'الدعوة + تقديم الطلب على التأشيرة الإلكترونية',
    docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية 47×36 مم', true], ['bank', 'كشف حساب بنكي آخر 12 شهر', true], ['salary', 'تعريف راتب', true], ['biz', 'سجل تجاري + بطاقة ضريبية (لأصحاب الأعمال)', false], ['student', 'شهادة قيد (للطلاب)', false]], travel: true,
  },
  tr45: { id: 'tr45', title: 'تأشيرة تركيا الإلكترونية (للمصريين فوق 45 سنة)', egp: 3000, tag: 'للمصريين', cc: 'tr', dest_en: 'Turkey', dest_ar: 'تركيا', sub: 'فوق 45 سنة (وتحت 15) من غير تأشيرة داعمة. من 15 لـ 45 سنة لازم تأشيرة شنجن/أمريكا/بريطانيا/أيرلندا سارية أو إقامة.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true]], travel: false },
  bh14: { id: 'bh14', title: 'تأشيرة البحرين 14 يوم', egp: 4500, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب: صورة الجواز وصورة شخصية والإيميل', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true], ['bank', 'كشف حساب بنكي إذا كان متوفراً (لمدة ثلاثة أو ستة أشهر)', false]], travel: false },
  bh3m: { id: 'bh3m', title: 'تأشيرة البحرين 3 شهور', egp: 7500, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب: صورة الجواز وصورة شخصية والإيميل', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true], ['bank', 'كشف حساب بنكي إذا كان متوفراً (لمدة ثلاثة أو ستة أشهر)', false]], travel: false },
  bh1y: { id: 'bh1y', title: 'تأشيرة البحرين سنة', egp: 10000, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب: صورة الجواز وصورة شخصية والإيميل', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true], ['bank', 'كشف حساب بنكي إذا كان متوفراً (لمدة ثلاثة أو ستة أشهر)', false]], travel: false },
  qa: { id: 'qa', title: 'تأشيرة قطر (هيّا)', usd: 77, tag: 'قطر', cc: 'qa', dest_en: 'Qatar', dest_ar: 'قطر', sub: 'تأشيرة سياحية إلكترونية عبر هيّا، دخول واحد وإقامة 30 يومًا. المعالجة عادة خلال أسبوع تقريبًا أو أقل. عليك: جواز ساري 3 أشهر وصورة شخصية رقمية. علينا: حجز الفندق وتفاصيل السفر.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية رقمية', true]], travel: false },
  inves: { id: 'inves', title: 'تأشيرة ألبانيا المستثمر', eur: 5000, sub: 'تأسيس شركة وتصريح إقامة', docs: [['other', 'مستندات أخرى (إن وجدت)', false]], travel: false },
};
const FXN = '<div class="fxn" style="font-size:10.5px;color:#6B7899;font-weight:400;margin-top:2px;line-height:1.5">أو ما يعادلها بعملة بلدك بسعر صرف اليوم</div>';
const fx = x => (/\$/.test(String(x ?? '')) ? FXN : '');
// Approximate USD equivalent for EGP-priced products, from an hourly cached free rate.
let FXR = null;
const loadFX = async () => { try { const c = JSON.parse(localStorage.getItem('gm_fx') || 'null'); if (c && c.usd && c.eur && Date.now() - c.ts < 36e5) { FXR = c; return; } const j = await (await fetch('https://open.er-api.com/v6/latest/EGP')).json(); const usd = j && j.rates && j.rates.USD, eur = j && j.rates && j.rates.EUR; if (usd) { FXR = { usd, eur, ts: Date.now() }; localStorage.setItem('gm_fx', JSON.stringify(FXR)); } } catch { } };
const usdTxt = egp => { if (!FXR || !FXR.usd || !egp) return ''; const v = Math.round(egp * FXR.usd).toLocaleString('en'); return LANG === 'en' ? 'USD ' + v + ' (approx.)' : v + ' دولار (تقريبي)'; };
const usdEq = egp => { const t = usdTxt(egp); return t ? `<div class="muted" style="font-size:11px;font-weight:600">≈ ${t}</div>` : ''; };
// Price in its own currency, plus the approximate equivalent in the client's currency (EGP).
const curLine = p => {
  if (!FXR) return '';
  const r = c => (c === 'EUR' ? FXR.eur : FXR.usd);
  const near = v => Math.round(v / 100) * 100;
  const b = p.eur ? [p.eur, 'EUR'] : p.usd ? [p.usd, 'USD'] : null;
  if (!b) return '';
  const l = near(b[0] / r(b[1]));
  if (!l) return '';
  return LANG === 'en' ? '≈ EGP ' + l.toLocaleString('en') + " in your country's currency (approx.)" : '≈ ' + l.toLocaleString('en') + ' جنيه بعملة بلدك (تقريبي)';
};
const priceText = p => (p.egp ? `${p.egp.toLocaleString('en')} جنيه` : p.usd ? `$${p.usd}` : p.eur ? `€${p.eur.toLocaleString('en')}` : '');

/* ---------- layout ---------- */
function topbar(title, sub, { back = true, owner = false } = {}) {
  return `<div class="hdr"><div class="toprow">
    ${back ? `<a class="icobtn" href="javascript:history.back()" aria-label="رجوع">${I.back}</a>` : `<span class="icobtn" style="opacity:0"></span>`}
    <div class="hdr-title">${title}</div>
    ${owner ? `<a class="icobtn" href="#/owner/orders">${I.doc}</a>` : `<a class="icobtn" href="#/">${I.home}</a>`}
  </div>${sub ? `<div class="hdr-sub">${sub}</div>` : ''}</div>`;
}
function nav(active) {
  const it = (h, k, ic, t) => `<a class="navitem ${active === k ? 'active' : ''}" href="${h}">${I[ic]}<span>${t}</span></a>`;
  return `<div class="navbar">${it('#/', 'home', 'home', 'الرئيسية')}${it('#/visas', 'visas', 'doc', 'التأشيرات')}${it('#/flights', 'flights', 'plane', 'الطيران')}${it('#/orders', 'orders', 'search', 'قسم الطلبات')}${it('#/about', 'about', 'info', 'نبذة عننا')}${it('#/support', 'support', 'chat', 'الدعم')}</div>`;
}
const NAT_LABEL = {'مصري':['جنسية مصرية','Egyptian nationality'],'يمني':['جنسية يمنية','Yemeni nationality'],'عراقي':['جنسية عراقية','Iraqi nationality'],'سوري':['جنسية سورية','Syrian nationality'],'لبناني':['جنسية لبنانية','Lebanese nationality'],'فلسطيني':['جنسية فلسطينية','Palestinian nationality'],'مغربي':['جنسية مغربية','Moroccan nationality'],'تونسي':['جنسية تونسية','Tunisian nationality']};
const NAT_CC = { 'مصري': 'eg', 'يمني': 'ye', 'عراقي': 'iq', 'سوري': 'sy', 'لبناني': 'lb', 'فلسطيني': 'ps', 'مغربي': 'ma', 'تونسي': 'tn' };
Object.assign(NAT_CC, { 'جزائري': 'dz', 'سوداني': 'sd', 'ليبي': 'ly' });
Object.assign(NAT_CC, { 'بنغلاديش': 'bd' });
function natChips() {
  return `<div class="chips nationality-grid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;overflow:visible;white-space:normal;margin-bottom:12px">${CAT.nats.map(n => `<button style="width:100%;min-height:29px;padding:0 5px;font-family:inherit;font-size:11.5px;font-weight:700;letter-spacing:0;border-radius:9px;box-shadow:0 1px 3px #07164408;display:flex;align-items:center;justify-content:center;gap:6px" class="chip ${n === state.nat ? 'on' : ''}" data-nat="${n}">${NAT_CC[n] ? `<img src="${flagUrl(NAT_CC[n])}" alt="" style="width:18px;height:13px;object-fit:cover;border-radius:2px;flex:none">` : ''}<span>${natLabel(n)}</span></button>`).join('')}</div>`;
}
Object.assign(NAT_LABEL, { 'جزائري': ['جنسية جزائرية', 'Algerian nationality'], 'سوداني': ['جنسية سودانية', 'Sudanese nationality'], 'ليبي': ['جنسية ليبية', 'Libyan nationality'] });
Object.assign(NAT_LABEL, { 'بنغلاديش': ['جنسية بنغلاديش', 'Bangladeshi nationality'] });
const natLabel = n => (NAT_LABEL[n] || [n, n])[LANG === 'en' ? 1 : 0];
function destCard(d) {
  const info = destInfo(d.en), t = totalOf(d.en);
  return `<a class="item" href="#/dest/${encodeURIComponent(d.en)}">
    ${flagImg(info.cc)}
    <div class="info"><div class="dname">${esc(info.ar)} <span style="font-size:10.5px;color:#6B7899;font-weight:600">${esc(d.en)}</span>${d.cond ? '<span class="tag warn">بشروط</span>' : ''}${d.en === 'Serbia' ? '<span class="tag warn">لجنسيات محددة</span>' : ''}${d.en === 'Philippines' && state.nat === 'مصري' ? '<span class="tag">جديد</span>' : ''}</div>
    <div class="muted">${esc(d.st)}${d.stay ? ' · ' + esc(d.stay) : ''}</div></div>
    <div style="text-align:left">${t != null ? `<div class="price">${priceStr(d.en)}</div>${fx(priceStr(d.en))}` : `<div class="price-pending">يتأكد السعر قبل الدفع</div>`}</div></a>`;
}
function investorCard() {
  const p = ALB.inves;
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:#fff">
    <a href="#/investor" style="display:block;text-decoration:none;color:inherit"><div class="drow">${flagImg('al')}<div class="info"><div class="dname">${p.title}<span class="tag">${p.tag || 'خدمة كاملة'}</span></div><div class="muted">${p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div>${fx(priceText(p))}</div><span class="sbtn">التفاصيل</span></div></a></div>`;
}
function vInvestor() {
  const p = ALB.inves;
  return `${topbar(p.title, 'جوميا ترافيل · تيرانا')}
  <div class="screen">
    <div class="dest-hero"><div class="drow">${flagImg('al')}<h2>${p.title}</h2></div>
      <p>تأسيس شركة في ألبانيا والحصول على إقامة مستثمر بدون قيود، مع إمكانية ضم العائلة على نفس الإقامة.</p>
      <div class="pricebox"><span>شامل كل الرسوم</span><b>€5,000 للفرد</b></div>
      <div class="small" style="margin-top:6px">+ €1,000 لكل فرد إضافي من العائلة على نفس الإقامة</div></div>
    <div class="card"><div class="sec-title" style="margin-top:0">الرسوم تشمل</div><ul class="list"><li>تأسيس الشركة</li><li>تصريح العمل</li><li>التأشيرة</li><li>مقر فعلي لمدة سنة</li></ul></div>
    <div class="card"><div class="sec-title" style="margin-top:0">الأوراق المطلوبة</div><ul class="list"><li>تحديد نوع النشاط (حتى 3 أنشطة)</li></ul></div>
    <div class="card"><div class="sec-title" style="margin-top:0">مدة الإنجاز</div><div class="small">من 90 إلى 120 يوم. أوراق الشركة تكون جاهزة خلال شهر، وباقي المدة لتصريح العمل والتأشيرة.</div></div>
    <div class="note">ألبانيا مرشحة لدخول الاتحاد الأوروبي قريبًا جدًا، انتهز الفرصة.</div>
    <a class="bigbtn" href="#/apply/inves">قدم الآن</a><div class="small" style="text-align:center;margin-top:8px">التقديم كامل من داخل التطبيق</div>
  </div>${nav('visas')}`;
}
function albaniaCard(p) {
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:#fff">
    <div class="drow">${flagImg(p.cc || 'al')}<div class="info"><div class="dname">${p.title}<span class="tag">${p.tag || 'خدمة كاملة'}</span></div><div class="muted">${p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div>${(p.usd || p.eur) && curLine(p) ? `<div class="fxn" style="font-size:10.5px;color:#6B7899;font-weight:400;margin-top:2px;line-height:1.5">${curLine(p)}</div>` : fx(priceText(p))}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div></div>`;
}

function bahrainCard(noHead) {
  const r = ['bh14', 'bh3m', 'bh1y'].map(k => ALB[k]);
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:#fff">
    ${noHead ? '' : `<div class="drow">${flagImg('bh')}<div class="info"><div class="dname">تأشيرة البحرين</div><div class="muted">المطلوب: صورة الجواز وصورة شخصية والإيميل</div></div></div>`}
    ${r.map(p => `<div class="orow" style="margin-top:10px"><div><div style="font-weight:700;font-size:13px">${p.title.replace('تأشيرة البحرين ', '')}</div><div class="price">${priceText(p)}</div>${fx(priceText(p))}${usdEq(p.egp)}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div>`).join('')}</div>`;
}

/* ---------- views ---------- */
const WHERE_FIRST = ['Albania', 'Turkey', 'Serbia', 'Montenegro', 'Moldova'];
function whereHref(en) { return en === 'Albania' ? '#/albania' : '#/dest/' + encodeURIComponent(en); }
function vWhere() {
  const nm = en => en === 'Albania' ? { ar: 'ألبانيا', cc: 'al' } : destInfo(en);
  const rest = Object.keys((CAT && CAT.dests) || {}).filter(en => !WHERE_FIRST.includes(en)).sort((a, b) => destInfo(a).ar.localeCompare(destInfo(b).ar, 'ar'));
  const row = en => { const i = nm(en); return `<a class="item" href="${whereHref(en)}">${flagImg(i.cc)}<div class="info"><div class="dname">${esc(i.ar)} <span style="font-size:10.5px;color:#6B7899;font-weight:600">${esc(en)}</span></div></div></a>`; };
  return `${topbar('قول لنا عايز تسافر فين؟', 'اختر الدولة')}<div class="screen"><div class="card"><div class="items">${WHERE_FIRST.concat(rest).map(row).join('')}</div></div></div>${nav('home')}`;
}

function homeDestCard(en) {
  const i = destInfo(en), t = totalOf(en);
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:#fff">
    <div class="drow">${flagImg(i.cc)}<div class="info"><div class="dname">تأشيرة ${esc(i.ar)}</div><div class="muted">${esc(en)}</div></div></div>${en === 'Serbia' ? '<div style="margin-top:8px"><span class="tag warn">لجنسيات محددة</span></div>' : ''}
    <div class="orow" style="margin-top:10px"><div class="${t != null ? 'price' : 'price-pending'}">${t != null ? priceStr(en) : 'السعر يتأكد قبل الدفع'}</div><a class="sbtn" href="#/apply/dest/${encodeURIComponent(en)}">قدم الآن</a></div></div>`;
}
function vHome() {
  return `${`<div class="hdr"><div class="toprow"><span class="icobtn" style="opacity:0"></span>
    <div class="brand"><div class="logo-badge"><img src="logo.png" alt="Gomia Travel"></div><div><div class="brandname-en">Gomia Travel</div><div class="brandname" style="margin-top:2px">جوميا ترافيل</div></div></div>
    <a class="icobtn" href="#/owner">${'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 12a4.4 4.4 0 100-8.8A4.4 4.4 0 0012 12zm0 2.2c-3 0-8.8 1.5-8.8 4.4V21h17.6v-2.4c0-2.9-5.8-4.4-8.8-4.4z"/></svg>'}</a></div>

    <div class="hdr-sub"><span class="hdr-pill">للتأشيرات السياحية والدعوات وحجز الطيران والفنادق</span></div></div>`}
  <div class="screen">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px"><a class="hero" href="#/apply/inv" style="margin:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;background:#fff;border:1.5px solid #0B3EDF;color:#12224A"><img src="${flagUrl('al')}" alt="" style="width:54px;height:36px;object-fit:cover;border-radius:4px"><div style="font-size:11.5px;font-weight:700;line-height:1.5;color:#12224A">دعوات ألبانيا للتقديم على التأشيرة السياحية</div><span class="cta">اضغط لطلب دعوة</span></a>
    <a class="card" href="#/eu" style="margin:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;border:1.5px solid #0B3EDF;background:#fff">${euFlag(54)}<div class="dname" style="font-size:13.5px;line-height:1.5">حجز مواعيد الاتحاد الأوروبي</div><span class="sbtn">احجز موعدك</span></a></div>
    <a class="card" href="#/exh" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;border:1.5px solid #0B3EDF;background:#fff;margin:0 auto 12px;width:82%"><svg viewBox="0 0 64 64" width="54" height="54" aria-label="globe"><circle cx="32" cy="32" r="26" fill="#fff" stroke="#0B3EDF" stroke-width="2.6"/><g fill="none" stroke="#0B3EDF" stroke-opacity=".55" stroke-width="1.6"><ellipse cx="32" cy="32" rx="11" ry="26"/><path d="M6 32h52M9.5 20h45M9.5 44h45"/></g><path d="M44 12l14-5-5 14-3-5-5-2z" fill="#FFCC00" stroke="#0B3EDF" stroke-width="1.2" stroke-linejoin="round"/></svg><div class="dname" style="font-size:14px;line-height:1.6">دعوات معارض ومؤتمرات لدول الاتحاد الأوروبي وجميع دول العالم</div><span class="sbtn">اضغط لطلب دعوة</span></a>
    <div class="squares">
      <a class="sq" href="#/visas">${I.doc}<span>قسم التأشيرات</span></a>
      <a class="sq" href="#/flights">${I.plane}<span>قسم حجز الطيران</span></a>
      <a class="sq" href="#/trips">${I.trips}<span>قسم الرحلات الكاملة</span></a>
    </div>
    <a class="card" href="#/where" style="display:block;text-align:center;border:1.5px solid #0B3EDF;padding:11px 14px;margin:0 0 12px"><div class="dname" style="font-size:16px;line-height:1.5">سافر انت لست شجرة <span>😄</span></div></a>
    <div class="sec-title">التأشيرات المتاحة</div>
    ${albaniaCard(ALB.tour)}${investorCard()}${['Serbia', 'Moldova', 'Montenegro'].map(homeDestCard).join('')}${state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${bahrainCard()}${albaniaCard(ALB.qa)}
  </div>${nav('home')}`;
}

function vAlbania() {
  return `${topbar('دعوات ألبانيا سياحة', 'جوميا ترافيل · تيرانا')}
  <div class="screen">
    <div class="dest-hero"><h2>دعوة ألبانيا السياحية</h2><p>دعوة رسمية من شركة جوميا ترافيل المسجلة في تيرانا، ترفع فيها صورة الجواز وتحدد موعد السفر.</p>
      <div class="pricebox"><span>سعر الدعوة</span><b>${priceText(ALB.inv)}</b>${curLine(ALB.inv) ? `<div class="fxn" style="font-size:10.5px;color:#6B7899;font-weight:400;margin-top:2px;line-height:1.5">${curLine(ALB.inv)}</div>` : ''}</div></div>
    <a class="bigbtn" href="#/apply/inv" style="margin-bottom:14px">اطلب الدعوة الآن</a>
    <div class="card"><div class="sec-title" style="margin-top:0">خطوات الطلب</div><ol class="steps">
      <li><b>١</b>املأ بياناتك وارفع صورة الجواز وحدد موعد السفر</li><li><b>٢</b>ادفع بتحويل بنكي أو فودافون كاش أو إنستا باي وارفع إيصال التحويل</li><li><b>٣</b>جوميا تراجع الدفع وتؤكد طلبك، وتتابع الحالة من التطبيق</li></ol></div>
    <div class="sec-title">خدمات ألبانيا الأخرى</div>
    ${albaniaCard(ALB.tour)}${albaniaCard(ALB.inves)}
    <div class="note">مدة دراسة التأشيرة الإلكترونية 15 يوم عمل كحد أدنى بعد الدفع، وقد تصل إلى 30 يوم عمل في حالات استثنائية. رسوم السفارة الرسمية تُدفع بشكل منفصل وتختلف حسب الجنسية (35 يورو للمصريين).</div>
  </div>${nav('visas')}`;
}

const CATS = { free: 'بدون تأشيرة', voa: 'عند الوصول', eta: 'تصريح ETA', evisa: 'تأشيرة إلكترونية', req: 'تتطلب تأشيرة' };
function catBoxes(s) {
  s = s || STATS?.stats?.[state.nat]; if (!s) return '';
  const b = k => `<a href="#/cat/${k}"><b>${s[k]}</b><span>${CATS[k]}</span></a>`;
  return `<div class="statbox">${b('free')}${b('voa')}${b('eta')}</div><div class="statbox">${b('evisa')}</div>`;
}
const CAT_ORDER = ['free', 'voa', 'eta', 'evisa', 'req'];
const CAT_LABEL = { evisa: ['تأشيرة إلكترونية', 'E-visa'], eta: ['تصريح ETA', 'ETA permit'], voa: ['عند الوصول', 'Visa on arrival'], free: ['بدون تأشيرة', 'Visa-free'], req: ['تتطلب تأشيرة', 'Visa required'] };
const catLabel = k => (CAT_LABEL[k] || [CATS[k] || k, CATS[k] || k])[LANG === 'en' ? 1 : 0];
function visaRow(r, online, k) {
  const en = r[0], ar = r[1], cc = r[2];
  const paid = k === 'evisa' || k === 'eta';
  const pr = paid ? priceStr(en) : null;
  const canApply = paid && (online.has(en) || en === 'Albania' || totalOf(en) != null);
  return `<div style="display:flex;align-items:center;gap:8px;direction:${LANG === 'en' ? 'ltr' : 'rtl'};box-sizing:border-box;width:100%;background:#fff;border:1px solid #E4E9F5;border-radius:12px;padding:8px 8px;margin-bottom:7px"><a href="#/dest/${encodeURIComponent(en)}" style="display:flex;align-items:center;gap:9px;flex:1;min-width:0;direction:${LANG === 'en' ? 'ltr' : 'rtl'};color:inherit;text-decoration:none">${cc ? flagImg(cc) : ''}<div class="info" style="min-width:0"><div class="dname" style="line-height:1.25">${esc(LANG === 'en' ? en : ar)}</div>${LANG === 'en' ? '' : `<div style="font-size:10px;color:#6B7899;font-weight:600;line-height:1.2">${esc(en)}</div>`}${pr ? `<div style="font-size:11.5px;font-weight:800;color:#0B3EDF;margin-top:2px">${pr}</div>` : ''}</div></a>${canApply ? `<a href="${en === 'Albania' ? '#/albania' : '#/apply/dest/' + encodeURIComponent(en)}" style="flex:0 0 100px;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;border:1.5px solid #0B3EDF;border-radius:9px;padding:5px 3px;margin:0 2px;color:#0B3EDF;font-size:10px;font-weight:800;line-height:1.2;text-align:center;text-decoration:none;background:#F7F9FF"><span style="flex:0 0 auto;font-size:12px">${LANG === 'en' ? '&larr;' : '&rarr;'}</span><span style="flex:1;min-width:0">${LANG === 'en' ? 'Apply for this visa here' : 'قدم لطلب التأشيرة من هنا'}</span></a>` : ''}</div>`;
}
function vCat() { return vVisas(); }
function vVisas() {
  const raw = state.q.trim();
  const q = raw.toLowerCase();
  const lists = STATS?.lists?.[state.nat] || {};
  const online = new Set(destList().map(d => d.en));
  const groups = CAT_ORDER.map(k => ({ k, rows: (lists[k] || []).filter(r => !q || String(r[0]).toLowerCase().includes(q) || String(r[1]).includes(raw)) })).filter(g => g.rows.length);
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    <div class="search">${I.search}<input id="q" placeholder="ابحث عن دولة" value="${esc(state.q)}" autocomplete="off"></div>
    ${q ? `<div class="sec-title">${total} وجهة بجواز ${esc(state.nat)}</div>` : ''}
    ${groups.map((g, i) => `${i ? '<div style="height:1px;background:#D6DEEE;margin:18px 0 2px"></div>' : ''}
      <div class="sec-title" style="margin-top:${i ? 14 : 2}px;display:flex;align-items:center;justify-content:space-between"><span>${catLabel(g.k)}</span><span class="muted" style="font-size:12px">${g.rows.length}</span></div>
      <div class="items" style="margin-bottom:4px">${g.rows.map(r => visaRow(r, online, g.k)).join('')}</div>`).join('')}
    <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'All prices include every fee' : 'الأسعار شاملة كل الرسوم'}</div>
  </div>${nav('visas')}`;
}

const DETAILS = {
  Philippines: {"time": "", "docs": ["نموذج طلب موقع، والأسماء مطابقة لجواز السفر", "صورة جواز السفر، ساري 6 أشهر على الأقل بعد مدة الإقامة المخططة", "كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة"], "docs_en": ["Signed application form with names matching the passport", "Passport copy valid for at least 6 months beyond the planned stay", "Bank statement showing at least USD 3,000 or its equivalent, with the account holder name, number, balance and currency"], "note": "", "src": "https://www.philippines-egypt.com/e-visa", "client_note_ar": "لرحلات الأعمال: خطاب من الشركة يوضح طبيعة الرحلة.", "client_note_en": "Business trips: a company letter stating the nature of the trip.", "form": [["application", "نموذج طلب موقع، والأسماء مطابقة لجواز السفر", true], ["passport", "صورة جواز السفر، ساري 6 أشهر على الأقل بعد مدة الإقامة المخططة", true], ["bank", "كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة", true]]},
  Thailand: {"time": "", "docs": ["جواز السفر", "صورة شخصية ملتقطة خلال آخر 6 أشهر", "كشف حساب بنكي أصلي مختوم باللغة الإنجليزية لآخر 3 أشهر متتالية، برصيد لا يقل عن 35,000 جنيه للفرد أو 70,000 جنيه للأسرة", "إثبات العمل أو الدراسة أو المعاش حسب الحالة"], "docs_en": ["Passport", "Personal photo taken within the last 6 months", "Original bank statement stamped in English for the last 3 consecutive months, with a balance of at least EGP 35,000 for one person or EGP 70,000 for a family", "Proof of employment, study or pension, as applicable"], "note": "", "src": "https://cairo.thaiembassy.org/en/publicservice/68399-tourist-visa-2", "client_note_ar": "الموظف: خطاب HR على ورق الشركة بختمها وتأمينات اجتماعية، مع الترجمة. التاجر: سجل تجاري وبطاقة ضريبية مترجمان. الطالب: شهادة مدرسة أو جامعة مترجمة. صاحب المعاش: بيان معاش مترجم. القاصر المسافر بمفرده: موافقة موقعة من الوالدين وصور هويتيهما، مع الترجمة.", "client_note_en": "Employed: stamped HR letter on company letterhead and social insurance, translated. Trader: translated commercial registration and tax card. Student: translated school or university certificate. Pensioner: translated pension statement. Minors travelling alone: authorisation signed by both parents with copies of both parents' IDs, translated.", "form": [["passport", "جواز السفر", true], ["photo", "صورة شخصية ملتقطة خلال آخر 6 أشهر", true], ["bank", "كشف حساب بنكي أصلي مختوم باللغة الإنجليزية لآخر 3 أشهر متتالية، برصيد لا يقل عن 35,000 جنيه للفرد أو 70,000 جنيه للأسرة", true], ["employment", "إثبات العمل أو الدراسة أو المعاش حسب الحالة", true]]},
  Singapore: {"time": "3-5 working days", "docs": ["نموذج 14A", "صورة ملونة من جواز السفر، ساري لمدة 6 أشهر على الأقل", "صورتان حديثتان بخلفية بيضاء", "صورة سيلفي حديثة", "خطاب من جهة العمل (HR)", "خطاب تعريف / دعوة (LOI)"], "docs_en": ["Form 14A", "Colour passport scan, valid for at least 6 months", "Two recent white-background photos", "A recent selfie", "HR letter", "Letter of Introduction / Invitation (LOI)"], "note": "", "src": "", "form": [["form14a", "نموذج 14A", true], ["passport", "صورة ملونة من جواز السفر، ساري لمدة 6 أشهر على الأقل", true], ["photo", "صورتان حديثتان بخلفية بيضاء", true], ["selfie", "صورة سيلفي حديثة", true], ["hr", "خطاب من جهة العمل (HR)", true], ["loi", "خطاب تعريف / دعوة (LOI)", true]]},
  Kazakhstan: { time: "صلاحية التأشيرة حتى 90 يومًا، والإقامة حتى 30 يومًا", docs: ["جواز سفر سليم لا ينتهي قبل 3 أشهر على الأقل من انتهاء التأشيرة المطلوبة، وبه صفحتان فارغتان على الأقل"], note: "تأشيرة سياحية إلكترونية لدخول واحد، رسومها القنصلية الرسمية 60 دولارًا حسب بوابة وزارة الخارجية الكازاخستانية. لا تصدر إلا بدعوة رسمية من الجانب الكازاخستاني، ويجب طباعتها وإبرازها عند الدخول.", src: 'https://www.gov.kz/org/mfa/activities/34748?lang=en' },
  Mauritania: { time: "السعر لتأشيرة 30 يوم فقط، ولا يشمل باقات 90 أو 360 يومًا", docs: [], note: "الرسوم الرسمية 40 يورو للدول العربية والأفريقية حسب بوابة الإجراءات الحكومية الموريتانية. التأشيرة الإلكترونية تُقدَّم بباقات 30 و90 و360 يومًا، والسعر المعروض هنا لباقة 30 يومًا فقط.", src: 'https://www.procedures.gov.mr/fr/procedure/1621' },
  Fiji: { time: '', docs: ['نسخة موثقة من صفحة بيانات الجواز', 'صورتان شخصيتان حديثتان خلال آخر 6 أشهر، ملونتان بجودة جيدة وخلفية سادة أو فاتحة', 'إثبات القدرة المالية للإقامة (كشف حساب حديث أو بطاقات ائتمان)', 'خطاب كفالة من مضيف محلي ونسخة من هويته أو جوازه (عند الإقامة لدى عائلة أو أصدقاء)', 'خطاب موافقة من الزوج أو الزوجة عند السفر بمفرد، وموافقة الوالدين لمن عمره 18 سنة فأقل يسافر بمفرده'], note: 'مستندات تأشيرة العطلات (حتى 4 أشهر) حسب إدارة الهجرة الرسمية في فيجي.', src: 'https://www.immigration.gov.fj/visa-application/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Djibouti: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل', 'بطاقة ائتمان (فيزا أو ماستركارد أو أمريكان إكسبريس) لدفع الرسوم'], note: 'المتطلبات حسب منصة التأشيرة الإلكترونية الرسمية لجيبوتي.', src: 'https://www.evisa.gouv.dj/applicant-api/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Gabon: { time: '', docs: ['نسخة من صفحة بيانات الجواز، ساري 6 أشهر على الأقل', 'صورة ملونة بمقاس 35x45 مم ملتقطة خلال آخر 6 أشهر، بدون ظلال أو زيادة أو نقص في الإضاءة'], note: 'المستندات حسب بوابة التأشيرة الإلكترونية الرسمية لغابون. تُدفع الرسوم عند الوصول عند تسليم ملصق التأشيرة.', src: 'https://evisa.dgdi.ga/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Botswana: { time: '', docs: ['نسخة موثقة من الصفحتين 1 و2 من الجواز، صالح 6 أشهر على الأقل', 'صورتان شخصيتان حديثتان ملونتان بمقاس الجواز', 'تصريح إعادة دخول إلى بلد الإقامة المعتادة إن كان مطلوبًا', 'إقرار بنية مغادرة بوتسوانا بعد الرحلة'], note: 'مستندات تأشيرة السياحة حسب بوابة حكومة بوتسوانا الرسمية.', src: 'https://www.gov.bw/visa-applications/visa-application-tourism-visa', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Zimbabwe: { time: '', docs: ['صورة شخصية', 'صورة ممسوحة من صفحة بيانات الجواز', 'إثبات إقامة المضيف أو هويته'], note: 'متطلبات تأشيرة العطلات حسب إدارة الهجرة الرسمية في زيمبابوي.', src: 'https://www.zimimmigration.gov.zw/?p=7259', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Laos: { time: '', docs: ['صورة شخصية بمقاس 4x6 سم ملتقطة خلال آخر 6 أشهر وفق معايير ICAO (JPG أو JPEG أو PNG بحد أقصى 2 ميغابايت)', 'صورة صفحة بيانات الجواز كاملة بما فيها سطرا MRZ (حد أقصى 2 ميغابايت)', 'جواز سفر ساري 6 أشهر على الأقل من تاريخ الوصول إلى لاوس'], note: 'المستندات المطلوبة للتأشيرة الإلكترونية حسب بوابة لاوس الرسمية. الرسوم غير قابلة للاسترداد.', src: 'https://laoevisa.gov.la/info/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Canada: { time: '', docs: ['نموذج معلومات الأسرة IMM 5707 (لمن عمره 18 سنة فأكثر)', 'إثبات سداد الرسوم مع صورة من الإيصال', 'نسخة من صفحات الجواز: رقم الجواز وتاريخ الإصدار والانتهاء والصورة والاسم وتاريخ ومكان الميلاد، مع صفحة فارغة تمامًا غير الأخيرة', 'صورتان تطابقان مواصفات صورة التأشيرة، مكتوب خلفهما الاسم وتاريخ الميلاد', 'إثبات الدعم المالي لك ولمرافقيك أثناء الإقامة في كندا'], note: 'قائمة المستندات الرسمية لتأشيرة الزيارة (IMM 5484) من وزارة الهجرة الكندية. تفاصيل بعض البنود تختلف حسب مكتب التأشيرة المسؤول.', src: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/imm5484.html', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Jordan: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل', 'صورة شخصية بحجم صورة الجواز'], note: 'المستندات المطلوبة حسب بوابة التأشيرة الإلكترونية الأردنية الرسمية. يُنصح بالتأكد من السفارة الأردنية قبل السفر.', src: 'https://jordan.gov.jo/EN/Pages/Travel_Visas', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Ecuador: { time: '', docs: ['صورة ملونة حديثة بصيغة JPG بحد أقصى 1 ميغابايت، مقاس 5x5 سم، بخلفية بيضاء', 'جواز سفر ساري 6 أشهر على الأقل', 'شهادة السوابق الجنائية الأصلية من بلد الجنسية أو الإقامة خلال آخر 5 سنوات، مترجمة ومصدقة بالأبوستيل أو موثقة (صالحة 180 يومًا)', 'إثبات وسائل عيش مشروعة حسب الاتفاق الوزاري رقم 70 لسنة 2024', 'سداد الرسوم (طلب 50 دولارًا + إصدار 30 دولارًا)'], note: 'تأشيرة زائر سياحي 90 يومًا حسب بوابة الحكومة الإكوادورية الرسمية. قد تطلب السلطة مستندات أخرى.', src: 'https://www.gob.ec/mremh/tramites/concesion-visa-visitante-temporal-turista-90-dias', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Bolivia: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل', 'نموذج الإقرار المشفوع بيمين لطلب التأشيرة', 'شهادة تطعيم الحمى الصفراء عند زيارة مناطق عالية الخطورة', 'إثبات القدرة المالية بكشف حساب بنكي أو بطاقة ائتمان', 'صورة حديثة 4x4 بخلفية حمراء'], note: 'متطلبات التأشيرة السياحية حسب سفارة بوليفيا الرسمية في القاهرة.', src: 'https://embajadas.cancilleria.gob.bo/egipto/visas/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Nepal: { time: '', docs: ['جواز سفر ساري', 'صورة شخصية بحجم صورة الجواز بخلفية فاتحة', 'رسوم التأشيرة بالدولار الأمريكي أو عملة قابلة للتحويل'], note: 'متطلبات تأشيرة السياحة حسب هيئة سياحة نيبال الرسمية.', src: 'https://ntb.gov.np/en/plan-your-trip/before-you-come/tourist-visa', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Colombia: { time: '', docs: ['جواز سفر ساري بحالة جيدة وبه صفحتان فارغتان على الأقل', 'صورتان شخصيتان حديثتان 3x3 ملونتان بخلفية بيضاء', 'مستندات تثبت قدرة مالية كافية للإقامة كسائح', 'إذا كانت هناك دعوة: خطاب أو مستند يثبت الملاءة المالية للداعي', 'إيصال سداد رسم دراسة الطلب 56 دولارًا'], note: 'متطلبات تأشيرة السياحة حسب وزارة الخارجية الكولومبية.', src: 'https://www.cancilleria.gov.co/en/tourist-visa', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Togo: { time: '', docs: ['نسخة ممسوحة من أول ثلاث صفحات من الجواز، صالحة أكثر من 3 أشهر بعد التأشيرة المطلوبة (إلزامي)', 'صورة شخصية حديثة (إلزامي)', 'تأمين سفر (موصى به، اختياري)', 'كشف حساب أو شهادة بنكية تثبت موارد مالية كافية (اختياري)'], note: 'مستندات تأشيرة السياحة والأعمال حسب بوابة توغو الرسمية.', src: 'https://neo.voyage.gouv.tg/about', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Ethiopia: { time: '', docs: ['صورة شخصية حديثة بحجم صورة الجواز', 'نسخة من جواز السفر ساري 6 أشهر على الأقل من تاريخ الدخول المتوقع'], note: 'تأشيرة سياحة إلكترونية دخول واحد حسب بوابة إثيوبيا الرسمية.', src: 'https://www.evisa.gov.et/information/tourist', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Pakistan: { time: '', docs: ['صورة شخصية', 'جواز السفر'], note: 'تأشيرة سياحة فردية حتى 3 أشهر حسب بوابة باكستان الرسمية للتأشيرة الإلكترونية.', src: 'https://visa.nadra.gov.pk/tourist-visa/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Zambia: { time: '', docs: ['صورة شخصية بحجم صورة الجواز', 'نسخة من جواز سفر مقدم الطلب', 'خطاب من مقدم الطلب موجه إلى المدير العام وموقّع منه'], note: 'تأشيرة سياحة حسب جدول المتطلبات الرسمي. يجب أن تكون كل المستندات بصيغة JPG أو PNG أو TIFF.', src: 'https://www.zambiaimmigration.gov.zm/for-visitors/visa-requirements-by-purpose-of-visit/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Seychelles: { time: '', docs: ['مسح أو رفع صفحة صورة جواز السفر', 'صورة المسافر', 'بيانات الرحلة', 'الإجابة على أسئلة الصحة والجمارك المطلوبة', 'نسخة من تصريح إقامة ساري (للمقيمين غير المواطنين)', 'سداد رسم التصريح'], note: 'تصريح سفر إلكتروني (Travel Authorisation) حسب صفحة المتطلبات الرسمية.', src: 'https://seychelles.govtas.com/en/FAQ/30b8e2aa-7154-4927-9653-9f0d57f65ca4', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Angola: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل ونسخة من صفحة البيانات والصورة بصيغة JPEG بحد أقصى 70 كيلوبايت', 'صورة شخصية بخلفية بيضاء بعرض 381-571 بكسل وارتفاع 496-744 بكسل بصيغة JPEG بحد أقصى 200 كيلوبايت', 'شهادة تطعيم دولية سارية', 'رسم التأشيرة 36,600 كوانزا يُدفع نقدًا عند الحدود'], note: 'متطلبات تأشيرة السياحة حسب بوابة SME الرسمية (المرسوم الرئاسي 189/23).', src: 'https://www.sme.gov.ao/ao/perguntas-frequentes/evisa-english-version/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Kenya: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل وبه صفحة فارغة واحدة على الأقل', 'صورة شخصية (سيلفي أو صورة بمواصفات الجواز)', 'بيانات التواصل: بريد إلكتروني ورقم هاتف', 'وسيلة دفع: بطاقة ائتمان أو خصم'], note: 'المطلوب حسب صفحة كيف تقدم الرسمية. رسم ETA القياسي 30 دولارًا لدخول واحد، والسعر المعروض يشمل الرسوم وخدمتنا.', src: 'https://evisa.go.ke/how-to-apply', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  'Sri Lanka': { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل من تاريخ الوصول', 'أموال كافية لتغطية نفقات الإقامة'], note: 'هذه متطلبات منفذ الوصول حسب موقع ETA الرسمي. الـ ETA صالحة 30 يومًا من الوصول وقابلة للتمديد حتى 6 أشهر، ويجب حمل نسخة من الموافقة.', src: 'https://www.eta.gov.lk/slvisa/visainfo/apply.jsp?locale=en_US', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['bank','كشف حساب بنكي',false]] },
  Tanzania: { time: '', docs: ['نسخة من صفحة بيانات جواز السفر ساري 6 أشهر على الأقل وبه صفحة تأشيرة فارغة واحدة على الأقل', 'صورة شخصية ملونة بخلفية سادة، لا تزيد عن 45×35 مم، بصيغة JPG وحجم لا يزيد عن 500 كيلوبايت', 'سداد رسم التأشيرة'], note: 'تأشيرة الدخول الواحد للسياحة (Ordinary Visa) حسب دليل التأشيرات الرسمي. يجب إظهار تذكرة العودة عند الوصول.', src: 'https://visa.immigration.go.tz/guidelines', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Uzbekistan: { time: '', docs: ['صورة شخصية بمواصفات ICAO DOC9303', 'نسخة واضحة من صفحة بيانات جواز السفر بحجم لا يزيد عن 500 كيلوبايت', 'بطاقة Visa لسداد الرسم القنصلي 20 دولارًا'], note: 'التأشيرة الإلكترونية تُرسل PDF على البريد ويجب تقديمها مطبوعة أو إلكترونيًا عند الحدود مع جواز السفر المطابق للبيانات.', src: 'https://e-visa.gov.uz/what-you-need-to-know', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Uganda: { time: '', docs: ['نسخة من صفحة بيانات جواز السفر ساري 6 أشهر على الأقل', 'صورة شخصية حديثة بمواصفات جواز السفر (خلال آخر 6 أشهر)'], note: 'تأشيرة سياحة دخول واحد حتى 3 أشهر. الموافقة صالحة 90 يومًا من الإصدار ويجب السفر خلالها.', src: 'https://immigration.go.ug/services/tourist-visa', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Serbia: { time: '30 يوم', docs: ['كشف حساب بنكي ٦ شهور', 'جواز سفر ساري', 'إثبات وظيفة', 'تأمين طبي', 'صورة شخصية'], note: 'تأشيرة سياحية فقط، والعمل غير مسموح بها. الموافقة أو الرفض قرار السفارة وحدها، ومفيش أي ضمان للحصول على التأشيرة.', src: '' },
  Armenia: { time: 'معالجة الطلب عادة 3 أيام عمل (البوابة الرسمية)', docs: ['صورة صفحة بيانات جواز السفر', 'صورة شخصية حديثة بخلفية بيضاء', 'تأمين طبي للسفر', 'كشف حساب بنكي'], note: 'عليك: جواز السفر والصورة والتأمين الطبي وكشف الحساب البنكي. علينا: حجز الطيران وإثبات الإقامة. تتطلب أرمينيا للمصريين شروطًا خاصة وقد تطلب مستندات إضافية قبل القرار.', src: 'https://www.mfa.am/en/visa', form: [['passport', 'صورة الجواز (صفحة البيانات)', true], ['photo', 'صورة شخصية حديثة بخلفية بيضاء', true], ['insurance', 'تأمين طبي للسفر', true], ['bank', 'كشف حساب بنكي', true]] },
  Moldova: { time: 'فحص الطلب حتى 10 أيام تقويمية وقد يمتد إلى 20 يومًا', docs: ['جواز سفر ساري', 'صورة شخصية حديثة', 'تأمين طبي للسفر يغطي كامل مدة الإقامة', 'كشف حساب بنكي (لا يقل عن 30 يورو يوميًا وبحد أدنى 300 يورو)'], note: 'الرسوم القنصلية الرسمية لتأشيرة الإقامة القصيرة (C) هي 60 يورو حسب بوابة التأشيرة الإلكترونية المولدوفية (evisa.gov.md)، وهي مشمولة في السعر الإجمالي المعروض أعلاه، ولا يُدفع أي مبلغ آخر.', src: 'https://www.mfa.gov.md/en/content/types-visas-requirements' },
  Georgia: { time: 'لا يقل عن 5 أيام عمل لاتخاذ القرار', docs: ['جواز سفر ساري 3 أشهر بعد انتهاء التأشيرة وبه صفحتان فارغتان', 'صورة شخصية خلال آخر 6 أشهر', 'بطاقة فيزا أو ماستر للدفع'], note: 'الرسوم 20 دولارًا + 2% رسوم بوابة الدفع. التقديم بالإنجليزية.', src: 'https://www.evisa.gov.ge/GeoVisa/en/Home/FAQ' },
  Azerbaijan: { time: 'التأشيرة الإلكترونية العادية خلال 3 أيام عمل (أو 3 ساعات للمستعجلة)', docs: ['جواز سفر ساري 3 أشهر بعد انتهاء التأشيرة', 'بطاقة فيزا أو ماستر أو UnionPay أو JCB للدفع'], note: 'الرسم الرسمي 20 دولارًا + 9 دولارات رسوم خدمة. لم نتأكد بعد أن جواز المصريين مؤهل للتأشيرة الإلكترونية، لذلك لا يظهر سعر وتُؤكد الأهلية قبل الدفع.', src: 'https://evisa.gov.az/information' },
  Bhutan: { time: '', docs: [], note: 'رسوم التأشيرة الرسمية 40 دولارًا للشخص (غير قابلة للاسترداد). رسوم التنمية المستدامة (SDF) إلزامية ومنفصلة ويدفعها المسافر: 200 دولار للشخص في الليلة، وبخصم 50% للمدفوعين بالدولار الأمريكي تصبح 100 دولار للشخص في الليلة (ساري حتى 31 أغسطس 2027)، حسب الموقع الرسمي. السعر المعروض يشمل رسوم التأشيرة وخدمتنا فقط.', src: 'https://www.visit.doi.gov.bt/help/faq' },
  Montenegro: { time: '', docs: ["جواز سفر ساري وصورة منه", "صورة شخصية 3.5×4.5 سم", "كشف حساب بنكي لآخر 3 شهور", "إثبات وظيفة باللغة الإنجليزية أو شهادة قيد جامعي للطلاب", "سجل تجاري وبطاقة ضريبية مترجمان إلى الإنجليزية من مكتب ترجمة معتمد لأصحاب الأعمال", "تأمين سفر دولي ساري أثناء الإقامة في مونتينيجرو"], note: 'متطلبات ورسوم مونتينيجرو للمصريين لم تُؤكد بعد من مصدر رسمي، وتُؤكد قبل الدفع.', src: '' }
};
window.keConfirm = () => confirm(LANG === 'en' ? "Egyptians are exempt from the Kenya eTA for stays up to 60 days. Continue only if you will stay longer than 60 days. Continue?" : "المصريون معفون من تصريح السفر الإلكتروني لكينيا للإقامة حتى 60 يومًا. تابع فقط إذا كنت ستقيم أكثر من 60 يومًا. هل تريد المتابعة؟");
const stripUrl = x => String(x == null ? '' : x).replace(/https?:\/\/\S+/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,،])/g, '$1').trim();
function vDest(en) {
  if (en === 'Iraq') return vVisas();
  const ncat = natCat(en);
  if (ncat === 'req' && totalOf(en) == null) {
    const inf3 = destInfo(en), ttl3 = 'تأشيرة ' + inf3.ar;
    return `${topbar(ttl3, 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(inf3.cc)}<h2>${esc(ttl3)}</h2></div>
    <div class="pricebox"><span>${LANG === 'en' ? 'Applied for at the embassy' : 'تُطلب من السفارة'}</span><b>${LANG === 'en' ? 'No fixed price' : 'بدون سعر ثابت'}</b></div>
    <div class="note">${LANG === 'en' ? 'This visa is applied for at the embassy for your nationality. We can help with an official invitation where one is available, and we confirm the requirements and the price before anything is paid.' : 'التأشيرة دي بتتطلب من السفارة لجنسيتك. نقدر نساعدك بدعوة رسمية لو متاحة، وبنأكد المتطلبات والسعر قبل أي دفع.'}</div></div>
  <div class="card"><div class="small">${LANG === 'en' ? 'The airline and the border officer confirm the conditions at travel time.' : 'الشروط تُؤكدها شركة الطيران وضابط الحدود وقت السفر.'}</div></div>
  </div>${nav('visas')}`;
  }
  if (ncat === 'free' || ncat === 'voa') {
    const inf2 = destInfo(en), ttl = 'تأشيرة ' + inf2.ar;
    const msg = ncat === 'free'
      ? (LANG === 'en' ? 'Visa-free for your nationality. No visa fee and no application through us.' + (en === 'Kenya' ? ' The exemption covers stays up to 60 days; a longer stay needs the eTA. Since 5 October 2026 inbound travellers also need travel health insurance.' : '') : 'من غير تأشيرة لجنسيتك. مفيش رسوم تأشيرة ولا تقديم من خلالنا.' + (en === 'Kenya' ? ' الإعفاء لحد 60 يوم، ولو هتقعد أكتر لازم eTA. ومن 5 أكتوبر 2026 لازم تأمين صحي للسفر للدخول.' : ''))
      : (LANG === 'en' ? 'Visa on arrival for your nationality. It is issued at the border; no application through us.' : 'تأشيرة عند الوصول لجنسيتك. تُستخرج عند الوصول، ومفيش تقديم من خلالنا.');
    return `${topbar(ttl, 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(inf2.cc)}<h2>${esc(ttl)}</h2></div>
    <div class="pricebox"><span>${ncat === 'free' ? (LANG === 'en' ? 'Visa-free' : 'بدون تأشيرة') : (LANG === 'en' ? 'Visa on arrival' : 'تأشيرة عند الوصول')}</span><b>${LANG === 'en' ? 'No fee' : 'بدون رسوم'}</b></div>
    <div class="note">${msg}</div></div>
  <div class="card"><div class="small">${LANG === 'en' ? 'The airline and the border officer confirm the conditions at travel time.' : 'الشروط تُؤكدها شركة الطيران وضابط الحدود وقت السفر.'}</div></div>
  </div>${nav('visas')}`;
  }
  const dDocs = (DETAILS[en] && LANG === 'en' && DETAILS[en].docs_en) ? DETAILS[en].docs_en : (DETAILS[en] ? DETAILS[en].docs : []);
  const d = destList().find(x => x.en === en) || { en, st: 'تأشيرة إلكترونية', stay: '' };
  const info = destInfo(en), t = totalOf(en), ke = en === 'Kenya' && state.nat === 'مصري';
  return `${topbar('تأشيرة ' + esc(info.ar), 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>تأشيرة ${esc(info.ar)}</h2></div>

    ${ke ? `<div class="note" style="border:2px solid #F5B301;background:#FFF8E1;color:#071644;font-weight:700;margin-bottom:10px">${"المصري مش محتاج eTA لكينيا لحد 60 يوم"}</div>` : ''}${t != null ? `<div class="pricebox"><span>${ke ? "للإقامة أكثر من 60 يومًا فقط، شامل كل الرسوم" : 'شامل كل الرسوم'}</span><b>${priceStr(en)}</b></div>${fx(priceStr(en))}${RETAIL_EUR[en] != null ? `<div class="fxn" style="font-size:10.5px;color:#6B7899;font-weight:400;margin-top:2px;line-height:1.5">${curLine({ eur: RETAIL_EUR[en] }) || (LANG === 'en' ? 'Or the equivalent in your currency at today\'s rate' : 'أو ما يعادلها بعملة بلدك بسعر صرف اليوم')}</div>` : ''}` : en === 'Bahrain' ? '' : (ZERO_FEE[en] && ZERO_FEE[en].includes(state.nat) ? `<div class="pricebox"><span>${LANG === 'en' ? 'No visa fee applies for your nationality' : 'لا توجد رسوم تأشيرة لهذه الجنسية'}</span></div>` : `<div class="pricebox"><span>يتأكد السعر قبل الدفع</span></div>`)}</div>
    ${en === 'Bahrain' ? bahrainCard(1) : ''}
    ${DETAILS[en] && !dDocs.length && !['Bhutan','Mauritania','Ghana'].includes(en) ? '' : DETAILS[en] ? `<div class="card"><div class="sec-title" style="margin-top:0">المستندات</div>${dDocs.length ? `<ul class="list">${dDocs.map(x => `<li>${esc(stripUrl(x))}</li>`).join('')}</ul>` : ''}${['Bhutan','Mauritania','Ghana'].includes(en) ? `<div class="small">${esc(stripUrl(DETAILS[en].note))}</div>` : ''}</div>` : `<div class="card"><div class="sec-title" style="margin-top:0">المستندات</div><ul class="list"><li>صورة جواز السفر (صفحة البيانات)</li><li>صورة شخصية حديثة بخلفية بيضاء</li></ul><div class="small">قد تُطلب مستندات إضافية حسب الوجهة، وسنبلغك بها بعد مراجعة طلبك.</div></div>`}
    ${['Singapore','Philippines','Thailand'].includes(en) ? `<div class="note">${en === 'Singapore' ? (LANG==='en'?'Filed through an authorised visa agent. Processing: 3-5 working days.':'يتم التقديم من خلال وكيل تأشيرات معتمد. المعالجة: 3-5 أيام عمل.') : en === 'Philippines' ? (LANG==='en'?'E-visa for Egyptian and Sudanese nationals through the Cairo mission, including permanent residents in Egypt. Other nationalities retain their current route. Single entry. Processing: 7-12 working days.':'تأشيرة إلكترونية للمصريين والسودانيين من خلال بعثة القاهرة، بما في ذلك المقيمون إقامة دائمة في مصر. باقي الجنسيات حسب مسارها الحالي. دخول واحد. المعالجة: 7-12 يوم عمل.') : (LANG==='en'?'Single-entry tourist e-visa, stay up to 60 days. Available through Cairo to Egyptian, Sudanese, Djibouti and Eritrean nationals, and other nationalities holding Egyptian residency. Proof of Egyptian residency is required for other nationalities.':'تأشيرة سياحية إلكترونية لدخول واحد وإقامة حتى 60 يومًا. متاحة من خلال القاهرة للمصريين والسودانيين وجيبوتي وإريتريا، وللجنسيات الأخرى الحاملة لإقامة مصرية. إثبات الإقامة المصرية مطلوب للجنسيات الأخرى.')}</div>` : ''}
    ${en === 'Turkey' && state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${en === 'Morocco' ? `<div class="note">${LANG === 'en' ? "The Morocco e-visa is open only to a fixed list of nationalities, and to residents holding a valid residence permit in the EU, USA, Canada, UK, Japan, Norway, New Zealand, UAE or Switzerland. An Egyptian resident in Egypt applies at the Moroccan embassy in Cairo. A trade-fair registration opens the event e-visa track (fee shown at payment)." : "التأشيرة الإلكترونية للمغرب متاحة لقائمة جنسيات محددة فقط، وللمقيمين إقامة سارية في الاتحاد الأوروبي أو أمريكا أو كندا أو بريطانيا أو اليابان أو النرويج أو نيوزيلندا أو الإمارات أو سويسرا. المصري المقيم في مصر يقدم من سفارة المغرب في القاهرة. تسجيلك في معرض تجاري يفتح لك مسار تأشيرة المعرض الإلكترونية (الرسوم تظهر عند الدفع)."}</div>` : ''}
    ${en === 'Serbia' ? `<div class="note">${LANG === 'en' ? 'Tourist visa only; work is not permitted. Approval or refusal is the embassy\'s decision alone, with no guarantee of a visa.' : 'تأشيرة سياحية فقط، والعمل غير مسموح بها. الموافقة أو الرفض قرار السفارة وحدها، ومفيش أي ضمان للحصول على التأشيرة.'}</div>` : ''}
    <div class="note">${d.cond ? 'هذه الوجهة لها شروط خاصة لجنسيتك. ' : ''}السعر والمتطلبات تُؤكد لجنسيتك من الموقع الرسمي قبل الدفع.</div>
    ${en === 'Bahrain' ? '' : `<a class="bigbtn" href="#/apply/dest/${encodeURIComponent(en)}"${ke ? ' onclick="return window.keConfirm()"' : ''}>${ke ? "قدم الآن (لأكثر من 60 يومًا فقط)" : 'قدم الآن'}</a>`}
  </div>${nav('visas')}`;
}

/* ----- EU embassy appointments ----- */
const EU_C = [['ألمانيا', 'Germany'], ['فرنسا', 'France'], ['إيطاليا', 'Italy'], ['إسبانيا', 'Spain'], ['هولندا', 'Netherlands'], ['اليونان', 'Greece'], ['النمسا', 'Austria'], ['بلجيكا', 'Belgium'], ['سويسرا', 'Switzerland'], ['السويد', 'Sweden'], ['الدنمارك', 'Denmark'], ['النرويج', 'Norway'], ['فنلندا', 'Finland'], ['بولندا', 'Poland'], ['التشيك', 'Czechia'], ['المجر', 'Hungary'], ['البرتغال', 'Portugal'], ['رومانيا', 'Romania'], ['بلغاريا', 'Bulgaria'], ['كرواتيا', 'Croatia'], ['سلوفاكيا', 'Slovakia'], ['سلوفينيا', 'Slovenia'], ['ليتوانيا', 'Lithuania'], ['لاتفيا', 'Latvia'], ['إستونيا', 'Estonia'], ['مالطا', 'Malta'], ['لوكسمبورج', 'Luxembourg'], ['أيسلندا', 'Iceland']];
function euMonths() { const out = [], d = new Date(); d.setDate(1); for (let i = 0; i < 18; i++) { out.push([d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), d.toLocaleDateString(LANG === 'en' ? 'en-US' : 'ar-EG', { month: 'long', year: 'numeric' })]); d.setMonth(d.getMonth() + 1); } return out; }
function vEU() {
  const tr = (a, e) => (LANG === 'en' ? e : a);
  delete draft.files.eupass;
  const mo = euMonths().map(([v, x]) => `<option value="${v}">${x}</option>`).join('');
  const em = EU_C.map(([a, e]) => `<option value="${a}">${tr(a, e)}</option>`).join('');
  return `${topbar(tr('حجز مواعيد الاتحاد الأوروبي', 'EU embassy appointments'), tr('مواعيد سفارات الشنجن فقط', 'Schengen embassy appointments only'))}
  <div class="screen"><div class="card" style="display:flex;justify-content:center">${euFlag(84)}</div>
  <form id="feu">
    <label class="f"><span>${tr('السفارة *', 'Embassy *')}</span><select class="in" name="embassy" required><option value="">${tr('اختر السفارة', 'Choose an embassy')}</option>${em}</select></label>
    <label class="f"><span>${tr('مكان الموعد *', 'Appointment city *')}</span><select class="in" name="city" required><option value="Cairo">${tr('القاهرة', 'Cairo')}</option><option value="Alexandria">${tr('الإسكندرية', 'Alexandria')}</option></select></label>
    <label class="f"><span>${tr('أقرب شهر مناسب لك *', 'Earliest month that suits you *')}</span><select class="in" name="mfrom" required>${mo}</select></label>
    <label class="f"><span>${tr('أبعد شهر مناسب لك *', 'Latest month that suits you *')}</span><select class="in" name="mto" required>${mo}</select></label>
    <label class="f"><span>${tr('نوع الموعد *', 'Appointment type *')}</span><select class="in" name="atype" required><option value="business">${tr('بيزنس', 'Business')}</option><option value="tourism">${tr('سياحة', 'Tourism')}</option><option value="family">${tr('عائلة', 'Family')}</option></select></label>
    <div class="upl"><div class="t"><span>${tr('صورة الجواز', 'Passport photo')}</span><span class="req">${tr('مطلوب', 'Required')}</span></div><input type="file" data-k="eupass" accept="image/*,application/pdf"><div class="ok" id="ok-eupass"></div></div>
    <label class="f"><span>${tr('رقم الواتساب *', 'WhatsApp number *')}</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('البريد الإلكتروني *', 'Email *')}</span><input class="in ltr" name="email" type="email" required></label>
    <div class="note">${tr('سعر حجز الموعد بيتحدد حسب الدولة ونوع التأشيرة والمواعيد المتاحة، ومفيش سعر ثابت لأي سفارة. ابعتلنا طلبك وهنبلغك بالسعر والموعد المتاح على واتساب.', 'The appointment price depends on the country, the visa type and the appointments available. There is no fixed price per embassy. Send your request and we tell you the price and the available slot on WhatsApp.')}</div>
    <button class="bigbtn" type="submit" id="send">${tr('إرسال طلب الموعد', 'Submit appointment request')}</button></form></div>${nav('home')}`;
}

function minTravel() { const d = new Date(); d.setMonth(d.getMonth() + 1); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function travelHint() { return LANG === 'en' ? 'The earliest travel date is one month after today (the invitation issue date), because the embassy takes 21 to 30 working days to process the visa.' : 'أقرب تاريخ سفر بعد شهر من اليوم (تاريخ إصدار الدعوة)، لأن السفارة تحتاج من 21 إلى 30 يوم عمل لإصدار التأشيرة.'; }
/* ----- exhibition / conference invitations ----- */
const EXH_USD = 200;
function vExh() {
  const tr = (a, e) => (LANG === 'en' ? e : a);
  delete draft.files.exhpass;
  const mo = euMonths().map(([v, x]) => `<option value="${v}">${x}</option>`).join('');
  const grp = (lab, labEn, arr) => `<optgroup label="${LANG === 'en' ? labEn : lab}">${arr.map(([a, e]) => `<option value="${a}">${LANG === 'en' ? e : a}</option>`).join('')}</optgroup>`;
  const opts = grp('دول الاتحاد الأوروبي', 'EU countries', [['النمسا', 'Austria'], ['بلجيكا', 'Belgium'], ['بلغاريا', 'Bulgaria'], ['كرواتيا', 'Croatia'], ['قبرص', 'Cyprus'], ['التشيك', 'Czechia'], ['الدنمارك', 'Denmark'], ['إستونيا', 'Estonia'], ['فنلندا', 'Finland'], ['فرنسا', 'France'], ['ألمانيا', 'Germany'], ['اليونان', 'Greece'], ['المجر', 'Hungary'], ['أيرلندا', 'Ireland'], ['إيطاليا', 'Italy'], ['لاتفيا', 'Latvia'], ['ليتوانيا', 'Lithuania'], ['لوكسمبورج', 'Luxembourg'], ['مالطا', 'Malta'], ['هولندا', 'Netherlands'], ['بولندا', 'Poland'], ['البرتغال', 'Portugal'], ['رومانيا', 'Romania'], ['سلوفاكيا', 'Slovakia'], ['سلوفينيا', 'Slovenia'], ['إسبانيا', 'Spain'], ['السويد', 'Sweden']]) +
    grp('كندا', 'Canada', [['كندا', 'Canada']]) + grp('أستراليا', 'Australia', [['أستراليا', 'Australia']]) +
    grp('دول البلقان', 'Balkans', [['ألبانيا', 'Albania'], ['البوسنة والهرسك', 'Bosnia and Herzegovina'], ['كوسوفو', 'Kosovo'], ['مقدونيا الشمالية', 'North Macedonia'], ['الجبل الأسود (مونتينيجرو)', 'Montenegro'], ['صربيا', 'Serbia']]) +
    grp('أمريكا الشمالية', 'North America', [['الولايات المتحدة', 'United States'], ['المكسيك', 'Mexico']]) +
    grp('أمريكا الجنوبية', 'South America', [['الأرجنتين', 'Argentina'], ['بوليفيا', 'Bolivia'], ['البرازيل', 'Brazil'], ['تشيلي', 'Chile'], ['كولومبيا', 'Colombia'], ['الإكوادور', 'Ecuador'], ['غيانا', 'Guyana'], ['باراجواي', 'Paraguay'], ['بيرو', 'Peru'], ['سورينام', 'Suriname'], ['أوروجواي', 'Uruguay'], ['فنزويلا', 'Venezuela']]);
  return `${topbar(tr('دعوات معارض ومؤتمرات', 'Exhibition & conference invitations'), tr('الاتحاد الأوروبي وجميع دول العالم', 'EU and all countries worldwide'))}
  <div class="screen"><form id="fexh">
    <label class="f"><span>${tr('الدولة المطلوبة *', 'Country *')}</span><select class="in" name="country" required><option value="">${tr('اختر الدولة', 'Choose a country')}</option>${opts}</select></label>
    <label class="f"><span>${tr('نوع الدعوة *', 'Invitation type *')}</span><select class="in" name="etype" required><option value="معرض">${tr('معرض', 'Exhibition')}</option><option value="مؤتمر">${tr('مؤتمر', 'Conference')}</option></select></label>
    <div class="upl"><div class="t"><span>${tr('صورة الجواز', 'Passport photo')}</span><span class="req">${tr('مطلوب', 'Required')}</span></div><input type="file" data-k="exhpass" accept="image/*,application/pdf"><div class="ok" id="ok-exhpass"></div></div>
    <label class="f"><span>${tr('تاريخ السفر (من) *', 'Travel date (from) *')}</span><input class="in ltr" name="travel_from" type="date" required min="${minTravel()}"></label>
    <label class="f"><span>${tr('تاريخ السفر (إلى) *', 'Travel date (to) *')}</span><input class="in ltr" name="travel_to" type="date" required min="${minTravel()}"></label>
    <div class="note">${travelHint()}</div>
    <label class="f"><span>${tr('رقم الواتساب (هتوصلك عليه الدعوة) *', 'WhatsApp number (the invitation is sent here) *')}</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('رقم احتياطي *', 'Backup phone number *')}</span><input class="in ltr" name="emergency_phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('البريد الإلكتروني (هتوصلك عليه الدعوة) *', 'Email (the invitation is sent here) *')}</span><input class="in ltr" name="email" type="email" required></label>
    <div class="pricebox" style="margin-bottom:10px"><span>${tr('السعر', 'Price')}</span><b>$${EXH_USD}</b></div>${FXN}
    <div class="note">${tr('بعد الإرسال هتدفع، وبنجهز لك الدعوة ونبعتها لك.', 'After submitting you pay, then we prepare the invitation and send it to you.')}</div>
    <button class="bigbtn" type="submit" id="send">${tr('إرسال الطلب', 'Submit request')}</button></form></div>${nav('home')}`;
}

/* ----- apply wizard ----- */
const draft = { step: 1, data: {}, files: {} };
function productFor(kind, en) {
  if (ALB[kind]) { const p = ALB[kind]; return { title: p.title, docs: p.docs, travel: p.travel, usd: p.usd ?? null, eur: p.eur ?? null, egp: p.egp ?? null, ptext: priceText(p), dest_en: p.dest_en || 'Albania', dest_ar: p.dest_ar || 'ألبانيا', visa_kind: p.id }; }
  const info = destInfo(en), t = totalOf(en), tiers = tiersOf(en);
  if (tiers) { const k = (draft.en === en && draft.data.tier) || (defTier(en) || tiers[0]).k, x = tiers.find(y => y.k === k) || defTier(en) || tiers[0], tot = x.usd + MARGIN; return { title: 'تأشيرة ' + info.ar + ' - ' + tierName(x), docs: (DETAILS[en] && DETAILS[en].form) || [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true]], travel: false, usd: tot, ptext: '$' + tot, dest_en: en, dest_ar: info.ar, visa_kind: 'catalog' }; }
  return { title: 'تأشيرة ' + info.ar, docs: (DETAILS[en] && DETAILS[en].form) || [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true], ['other', 'مستندات أخرى (إن طُلبت)', false]], travel: false, usd: (t != null && priceStr(en) !== '$' + t) ? null : t, ptext: t != null ? priceStr(en) : '', dest_en: en, dest_ar: info.ar, visa_kind: 'catalog' };
}
function vApply(kind, en) {
  const key = kind + '|' + (en || '');
  draft.kind = kind; draft.en = en;
  if (draft.key !== key) { Object.assign(draft, { key, step: 1, data: { nationality: state.nat }, files: {} }); }
  const p = productFor(kind, en);
  const bar = kind === 'inv' ? '' : `<div class="steps-bar"><div class="${draft.step >= 1 ? 'on' : ''}">١ بياناتك</div><div class="${draft.step >= 2 ? 'on' : ''}">٢ المستندات</div><div class="">٣ دفع وتتبع</div></div>`;
  const d = draft.data;
  let body;
  if (kind === 'inv') {
    body = `<div class="note">دعوة سياحية من شركة سياحة ألبانية مسجلة</div><form id="finv">
      <div class="upl"><div class="t"><span>صورة الجواز</span><span class="req">مطلوب</span></div><input type="file" data-k="passport" accept="image/*,application/pdf"><div class="ok" id="ok-passport">${draft.files.passport ? '✓ ' + esc(draft.files.passport.name) : ''}</div></div>
      <label class="f"><span>تاريخ السفر (من) *</span><input class="in ltr" name="travel_from" type="date" required min="${minTravel()}" value="${esc(d.travel_from)}"></label>
      <label class="f"><span>تاريخ السفر (إلى) *</span><input class="in ltr" name="travel_to" type="date" required min="${minTravel()}" value="${esc(d.travel_to)}"></label>
      <div class="note">${travelHint()}</div>
      <label class="f"><span>رقم الواتساب لإرسال الدعوة عليه *</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.phone)}"></label>
      <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required value="${esc(d.email)}"></label>
      <button class="bigbtn" type="submit" id="send">إرسال الطلب والانتقال للدفع</button></form>`;
  } else if (draft.step === 1) {
    body = `<form id="f1">
      <label class="f"><span>الاسم الكامل *</span><input class="in" name="name" required value="${esc(d.name)}"></label>
      <label class="f"><span>رقم التواصل (واتساب) *</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.phone)}"></label>
      <label class="f"><span>رقم طوارئ *</span><input class="in ltr" name="emergency_phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.emergency_phone)}"></label>
      <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required value="${esc(d.email)}"></label>
      ${kind === 'dest' && tiersOf(en) ? `<label class="f"><span>مدة التأشيرة *</span><select class="in" name="tier" required>${tiersOf(en).map(x => `<option value="${x.k}" ${(d.tier || (defTier(en) || tiersOf(en)[0]).k) === x.k ? 'selected' : ''}>${tierName(x)} - $${x.usd + MARGIN}</option>`).join('')}</select></label>` : ''}
      ${kind === 'inves' ? `<label class="f"><span>نوع النشاط *</span><textarea class="in" name="activity" rows="3" required>${esc(d.activity)}</textarea></label><div class="note">يمكنك كتابة حتى 3 أنشطة (كل نشاط في سطر)</div>` : ''}
      <label class="f"><span>ملاحظات</span><textarea class="in" name="notes" rows="2">${esc(d.notes)}</textarea></label>
      <button class="bigbtn" type="submit">التالي</button></form>`;
  } else {
    body = `<form id="f2">${p.docs.map(([k, t, req]) => `<div class="upl"><div class="t"><span>${t}</span><span class="req ${req ? '' : 'opt'}">${req ? 'مطلوب' : 'اختياري'}</span></div>
      <input type="file" data-k="${k}" accept="image/*,application/pdf" ${k === 'passport' || k === 'photo' ? '' : ''}>
      <div class="ok" id="ok-${k}">${draft.files[k] ? '✓ ' + esc(draft.files[k].name) : ''}</div></div>`).join('')}
      <div class="small" style="margin-bottom:10px">الصور تُضغط تلقائيًا قبل الرفع. الملفات الأخرى بحد أقصى 8 ميجا.</div>
      <button class="bigbtn" type="submit" id="send">إرسال الطلب والانتقال للدفع</button>
      <button class="ghost" type="button" id="prev" style="margin-top:10px">رجوع للبيانات</button></form>`;
  }
  return `${topbar(p.title, p.ptext ? 'السعر: <bdi>' + p.ptext + '</bdi>' + (p.egp ? ' · ' + usdTxt(p.egp) : '') + (curLine(p) ? ' · ' + curLine(p) : '') + (kind === 'tour' ? ' (دعوة + تقديم)' : kind === 'inv' ? ' · مدة الإصدار: يوم عمل واحد' : '') : 'السعر يتأكد قبل الدفع')}
  <div class="screen">${bar}${kind === 'tour' ? '<div class="note">رسوم السفارة الرسمية تُدفع بشكل منفصل حسب الجنسية.</div>' : ''}${kind === 'tr45' ? `<div class="note">${ALB.tr45.sub}</div>` : ''}${kind === 'dest' && en === 'Kenya' && state.nat === 'مصري' ? `<div class="note" style="border:2px solid #F5B301;background:#FFF8E1;color:#071644;font-weight:700;margin-bottom:10px">${"المصري مش محتاج eTA لكينيا لحد 60 يوم"}</div>` : ''}${body}</div>${nav('visas')}`;
}

async function compress(file) {
  if (!file.type.startsWith('image/')) return { blob: file, ext: (file.name.split('.').pop() || 'pdf').toLowerCase(), type: file.type };
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const max = 1800, sc = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
    return { blob, ext: 'jpg', type: 'image/jpeg' };
  } catch { return { blob: file, ext: (file.name.split('.').pop() || 'jpg').toLowerCase(), type: file.type }; }
  finally { URL.revokeObjectURL(url); }
}
const rid = () => crypto.randomUUID();
async function upload(file, folder, kind) {
  if (file.size > 25 * 1024 * 1024) throw new Error('الملف كبير جدًا');
  const { blob, ext, type } = await compress(file);
  if (blob.size > 8 * 1024 * 1024) throw new Error('حجم الملف أكبر من 8 ميجا');
  const path = `${folder}/${kind}-${rid().slice(0, 8)}.${ext.replace(/[^a-z0-9]/g, '') || 'bin'}`;
  const { error } = await sb.storage.from('docs').upload(path, blob, { contentType: type || 'application/octet-stream', upsert: false });
  if (error) throw new Error('تعذر رفع الملف: ' + error.message);
  return path;
}
function saveLocal(code, phone) {
  const o = ls.get('gm_orders', []).filter(x => x.code !== code); o.unshift({ code, phone, at: Date.now() }); ls.set('gm_orders', o);
}

/* ----- payment ----- */
const EXPIRY_REASON = 'تم إلغاء الطلب لعدم تكملة الأوراق وسداد الرسوم';
const WARN_AR = 'طلبك رقم (…) لم يكتمل سداده ولم تكتمل أوراقه. برجاء تكميل الأوراق وسداد رسوم التأشيرة. في حالة عدم السداد وتكميل الأوراق، سيتم إلغاء طلبك خلال ٢٤ ساعة من تاريخ التقديم، ويمكنك تقديم طلب مرة أخرى حين تكمّل الأوراق.';
const WARN_EN = 'Your request (…) has not been paid and its documents are not complete. Please complete the documents and pay the visa fee. If payment and documents are not completed, your request will be cancelled within 24 hours of submission, and you can submit a new request once the documents are complete.';
const warnText = code => (LANG === 'en' ? WARN_EN : WARN_AR).replace('(…)', '(' + code + ')');
function orderHasPaymentEvidence(o) {
  return o.payment_status === 'تمام' || o.order_status === 'تمام' || !!o.receipt_path || !!o.has_receipt || !!o.paid_at || !!o.payment_reference;
}
const hoursOld = o => { const c = Date.parse(o.created_at); return Number.isFinite(c) ? (Date.now() - c) / 3600000 : 0; };
const orderArchived = o => o.order_status === 'محذوف';
const orderOpenUnpaid = o => !orderArchived(o) && !orderHasPaymentEvidence(o) && o.order_status !== 'مرفوض';
function orderExpired(o) { return orderOpenUnpaid(o) && hoursOld(o) >= 24; }
function orderWarn12(o) { const h = hoursOld(o); return orderOpenUnpaid(o) && h >= 12 && h < 24; }
function orderForDisplay(o) {
  if (!o) return o;
  if (orderExpired(o)) return { ...o, order_status: 'محذوف', owner_note: o.owner_note || EXPIRY_REASON, expired_unpaid: true };
  if (orderWarn12(o)) return { ...o, expired_warning: true };
  return o;
}
function cancellationNote(o) {
  const cancelled = o.expired_unpaid || (o.order_status === 'محذوف' && o.owner_note === EXPIRY_REASON);
  return cancelled ? `<div class="note" data-order-cancelled="true">${LANG === 'en' ? 'The request was cancelled because the documents were not completed and the fees were not paid.' : EXPIRY_REASON}</div>` : '';
}
function warningNote(o) {
  return o.expired_warning ? `<div class="note" data-order-warning="true" style="border:2px solid #F5B301;background:#FFF8E1;color:#071644;font-weight:700">${esc(warnText(o.code))}</div>` : '';
}

async function vPay(code) {
  const phone = ls.get('gm_orders', []).find(x => x.code === code)?.phone;
  if (!phone) return `${topbar('الدفع', '', { back: false })}<div class="screen"><div class="card">افتح صفحة تتبع الطلب وأدخل رقم الطلب ورقم موبايلك.<a class="bigbtn" style="margin-top:12px" href="#/track">تتبع الطلب</a></div></div>${nav('orders')}`;
  const { data: o, error } = await sb.rpc('get_order', { p_code: code, p_phone: phone });
  if (error || !o) return `${topbar('الدفع', '')}<div class="screen"><div class="card">تعذر تحميل الطلب.</div></div>${nav('orders')}`;
  return payView(o, phone);
}
function amountOf(o) {
  const saved = o.applicant?.price_text;
  if (saved && /EUR|€/.test(saved)) return saved;
  if (RETAIL_EUR[o.destination_en] != null && !orderHasPaymentEvidence(o)) return RETAIL_EUR[o.destination_en] + ' EUR';
  if (o.price_usd != null) return '$' + Number(o.price_usd);
  return o.applicant?.price_text || null;
}
function payView(o, phone) {
  o = orderForDisplay(o);
  if (o.order_status === 'محذوف') return `${topbar('طلب ' + o.code, esc(o.destination_ar || ''), {back:false})}<div class="screen"><div class="card"><b>${LANG==='en'?'Cancelled':'ملغي'}</b>${cancellationNote(o)}<div class="muted">${esc(o.code)}</div></div><a class="ghost" href="#/orders">${LANG==='en'?'Customer history':'سجل العميل'}</a></div>${nav('orders')}`;

  const amt = amountOf(o);
  const paid = o.payment_status === 'تمام', rej = o.payment_status === 'مرفوض';
  const method = state.method || o.pay_method || 'bank';
  const mdetail = method === 'bank' ? `
      <div class="kv"><span class="k">البنك</span><span class="v">${PAY.bank.name}</span></div>
      <div class="kv"><span class="k">اسم الحساب</span><span class="v">${maskName(PAY.bank.holder)}</span></div>
      <div class="kv"><span class="k">IBAN</span><span class="v">${PAY.bank.iban}</span><button class="copy" data-copy="${PAY.bank.iban}">نسخ</button></div>
      <div class="kv"><span class="k">SWIFT</span><span class="v">${PAY.bank.swift}</span><button class="copy" data-copy="${PAY.bank.swift}">نسخ</button></div>`
    : `<div class="kv"><span class="k">${method === 'vodafone' ? 'رقم فودافون كاش' : 'رقم إنستا باي'}</span><span class="v">${PAY.number}</span><button class="copy" data-copy="${PAY.number}">نسخ</button></div>
       <div class="kv"><span class="k">الاسم</span><span class="v">${maskName(PAY.bank.holder)}</span></div>`;
  const status = `<div class="card"><div class="orow"><b>حالة الدفع</b><span class="badge b-${stCls(o.payment_status)}">${paid ? 'تم الدفع' : rej ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء (الإيصال قيد التحقق)' : 'بانتظار الدفع'}</span></div>
    ${o.owner_note ? `<div class="small" style="margin-top:8px">ملاحظة من جوميا: ${esc(o.owner_note)}</div>` : ''}${warningNote(o)}</div>`;
  let pay = '';
  if (amt == null) pay = `<div class="note">سعر طلبك يتأكد من الموقع الرسمي. هنراجع الطلب ونحدد لك المبلغ النهائي هنا في التطبيق، وبعدها تدفع.</div>`;
  else if (!paid) pay = `<div class="sec-title" style="margin-top:4px">اختر وسيلة الدفع</div>
    <div class="methods">
      <button class="method ${method === 'bank' ? 'on' : ''}" data-method="bank"><span class="ic">🏦</span>تحويل بنكي</button>
      <button class="method ${method === 'vodafone' ? 'on' : ''}" data-method="vodafone"><span class="ic">📱</span>فودافون كاش</button>
      <button class="method ${method === 'instapay' ? 'on' : ''}" data-method="instapay"><span class="ic">⚡</span>إنستا باي</button></div>
    <div class="card"><div class="orow" style="margin-bottom:6px"><b>المبلغ المطلوب</b><span class="price" style="font-size:22px">${amt}</span></div>${fx(amt)}${mdetail}</div>
    <div class="card"><div class="sec-title" style="margin:0 0 8px">ارفع إيصال التحويل</div>
      <div class="upl" style="margin:0"><input type="file" id="rcpt" accept="image/*,application/pdf"><div class="ok" id="rcpt-ok"></div></div>
      <button class="bigbtn" id="subrcpt" style="margin-top:12px" ${o.has_receipt ? '' : ''}>${o.has_receipt ? 'استبدال الإيصال' : 'إرسال الإيصال'}</button>
      <div class="small" style="margin-top:8px">بعد الإرسال تراجع جوميا التحويل وتؤكد الدفع. حالة الطلب تتغير فقط بعد التأكد.</div></div>`;
  else pay = `<div class="note green">تم تأكيد الدفع. شكرًا لك.</div>`;
  return `${topbar('دفع وتتبع', 'طلب رقم ' + o.code)}<div class="screen" data-code="${o.code}" data-phone="${esc(phone)}">
    <div class="steps-bar"><div class="on">١ بياناتك</div><div class="on">٢ المستندات</div><div class="on">٣ دفع وتتبع</div></div>
    <div class="card"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${esc(o.applicant?.product_title || '')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      <div class="kv" style="margin-top:8px"><span class="k">رقم الطلب (احتفظ به)</span><span class="v">${o.code}</span><button class="copy" data-copy="${o.code}">نسخ</button></div></div>
    ${status}${pay}
    ${contactBtns('بخصوص طلبي رقم ' + o.code)}
  </div>${nav('orders')}`;
}

/* ----- track / orders ----- */
function vTrips() {
  const tr = (ar, en) => (LANG === 'en' ? en : ar);
  return `${topbar(tr('الرحلات الكاملة', 'Full trips'), tr('باقات الرحلات اللي بنوفرها', 'The trips we provide'))}
  <div class="screen">
    <a class="card" href="#/orders" style="display:flex;align-items:center;gap:10px;border:1.5px solid #0B3EDF"><span style="flex:0 0 auto;color:#0B3EDF;display:flex;width:22px">${I.search}</span><div style="flex:1"><div class="dname">${tr('قسم تتبع الطلبات', 'Order tracking')}</div><div class="muted" style="font-size:12px">${tr('تابع طلبك وحالته من هنا', 'Follow your order and its status here')}</div></div><span style="color:#0B3EDF;font-weight:800">${LANG === 'en' ? '&larr;' : '&rarr;'}</span></a>
    <div class="card"><div class="muted" style="font-size:13px;line-height:1.7">${tr('باقات الرحلات الكاملة هتظهر هنا.', 'Full trip packages will appear here.')}</div></div>
  </div>${nav('trips')}`;
}
function vTrack() {
  return `${topbar('تتبع الطلب', 'أدخل رقم الطلب ورقم الموبايل')}<div class="screen"><form id="ftrack">
    <label class="f"><span>رقم الطلب</span><input class="in ltr" name="code" placeholder="GM-XXXXXX" required style="text-transform:uppercase"></label>
    <label class="f"><span>رقم الموبايل المسجل في الطلب</span><input class="in ltr" name="phone" type="tel" required></label>
    <button class="bigbtn" type="submit">بحث</button></form></div>${nav('orders')}`;
}
async function vOrders() {
  const mine = ls.get('gm_orders', []);
  const res = await Promise.all(mine.map(async m => { const { data } = await sb.rpc('get_order', { p_code: m.code, p_phone: m.phone }); return data; }));
  const rows = res.filter(Boolean).map(orderForDisplay).filter(o => o.order_status !== 'محذوف');
  return `${topbar('طلباتي', '', { back: false })}<div class="screen">
    ${rows.length ? rows.map(o => `<a class="card" style="display:block" href="#/pay/${o.code}"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${o.code} · ${new Date(o.created_at).toLocaleDateString('ar-EG')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      ${cancellationNote(o)}${warningNote(o)}<div class="muted" style="margin-top:6px">الدفع: ${o.payment_status === 'تمام' ? 'تم الدفع' : o.payment_status === 'مرفوض' ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء' : 'بانتظار الدفع'}</div></a>`).join('') : `<div class="card" style="text-align:center"><div class="muted">لا توجد طلبات على هذا الجهاز بعد</div></div>`}
    <a class="ghost" href="#/track">تتبع طلب برقم الطلب</a></div>${nav('orders')}`;
}

/* ----- flights (price search, booking on partner sites) ----- */
const FL_TO = [["ألبانيا", "Albania", "TIA"], ["تركيا", "Turkey", "IST"], ["جورجيا", "Georgia", "TBS"], ["أوزبكستان", "Uzbekistan", "TAS"], ["كينيا", "Kenya", "NBO"], ["سريلانكا", "Sri Lanka", "CMB"], ["تنزانيا", "Tanzania", "DAR"], ["إندونيسيا", "Indonesia", "DPS"], ["الأردن", "Jordan", "AMM"], ["تايلاند", "Thailand", "BKK"], ["نيبال", "Nepal", "KTM"], ["فيتنام", "Vietnam", "SGN"], ["الفلبين", "Philippines", "MNL"], ["ماليزيا", "Malaysia", "KUL"], ["المغرب", "Morocco", "CMN"], ["تونس", "Tunisia", "TUN"], ["الجزائر", "Algeria", "ALG"], ["السعودية", "Saudi Arabia", "RUH"], ["الإمارات", "United Arab Emirates", "DXB"], ["قطر", "Qatar", "DOH"], ["الكويت", "Kuwait", "KWI"], ["البحرين", "Bahrain", "BAH"], ["عُمان", "Oman", "MCT"], ["لبنان", "Lebanon", "BEY"], ["أذربيجان", "Azerbaijan", "GYD"], ["أرمينيا", "Armenia", "EVN"], ["صربيا", "Serbia", "BEG"], ["البوسنة", "Bosnia and Herzegovina", "SJJ"], ["مالديف", "Maldives", "MLE"], ["موريشيوس", "Mauritius", "MRU"], ["سيشل", "Seychelles", "SEZ"], ["إثيوبيا", "Ethiopia", "ADD"], ["جنوب أفريقيا", "South Africa", "JNB"], ["كمبوديا", "Cambodia", "PNH"], ["كولومبيا", "Colombia", "BOG"], ["البهاما", "Bahamas", "NAS"], ["بوليفيا", "Bolivia", "LPB"], ["السودان", "Sudan", "KRT"], ["الهند", "India", "DEL"], ["الصين", "China", "PEK"], ["اليابان", "Japan", "TYO"], ["كوريا الجنوبية", "South Korea", "ICN"], ["سنغافورة", "Singapore", "SIN"], ["بريطانيا", "United Kingdom", "LON"], ["فرنسا", "France", "PAR"], ["ألمانيا", "Germany", "FRA"], ["إيطاليا", "Italy", "ROM"], ["إسبانيا", "Spain", "MAD"], ["اليونان", "Greece", "ATH"], ["قبرص", "Cyprus", "LCA"], ["هولندا", "Netherlands", "AMS"], ["سويسرا", "Switzerland", "ZRH"], ["النمسا", "Austria", "VIE"], ["روسيا", "Russia", "MOW"], ["أمريكا", "United States", "NYC"], ["كندا", "Canada", "YTO"], ["البرازيل", "Brazil", "SAO"], ["أستراليا", "Australia", "SYD"], ["نيجيريا", "Nigeria", "LOS"], ["غانا", "Ghana", "ACC"], ["السنغال", "Senegal", "DSS"], ["أوغندا", "Uganda", "EBB"], ["رواندا", "Rwanda", "KGL"], ["زنزيبار (تنزانيا)", "Tanzania", "ZNZ"]];
const FL_FROM = [["القاهرة", "Cairo", "CAI"], ["الإسكندرية", "Alexandria", "HBE"], ["شرم الشيخ", "Sharm El Sheikh", "SSH"], ["الغردقة", "Hurghada", "HRG"], ["الأقصر", "Luxor", "LXR"], ["أسوان", "Aswan", "ASW"], ["الرياض", "Riyadh", "RUH"], ["جدة", "Jeddah", "JED"], ["دبي", "Dubai", "DXB"], ["عمّان", "Amman", "AMM"], ["بغداد", "Baghdad", "BGW"], ["صنعاء", "Sanaa", "SAH"], ["تونس", "Tunis", "TUN"], ["الدار البيضاء", "Casablanca", "CMN"]];
const FL_AIR = [["مصر للطيران", "https://www.egyptair.com/ar"], ["إير كايرو", "https://www.aircairo.com/"], ["نايل إير", "https://www.nileair.com/"], ["الخطوط السعودية", "https://www.saudia.com/"], ["طيران ناس", "https://www.flynas.com/ar"], ["الخطوط التركية", "https://www.turkishairlines.com/ar-int/"], ["طيران الإمارات", "https://www.emirates.com/eg/arabic/"], ["القطرية", "https://www.qatarairways.com/ar-eg/homepage.html"], ["الاتحاد", "https://www.etihad.com/ar-eg"], ["فلاي دبي", "https://www.flydubai.com/ar/"], ["العربية للطيران", "https://www.airarabia.com/ar"], ["الملكية الأردنية", "https://www.rj.com/ar"], ["بيجاسوس", "https://www.flypgs.com/ar"], ["ويز إير", "https://wizzair.com/"], ["الخطوط الإثيوبية", "https://www.ethiopianairlines.com/"]];
function flLookup(list, v) { v = (v || '').trim(); return list.find(x => x[0] === v || x[1].toLowerCase() === v.toLowerCase()); }
const FL_NAMES = {"IA":"Iraqi Airways","CZ":"China Southern Airlines","0I":"Meraj Airlines","VR":"Cabo Verde Airlines","LS":"Jet2.com","XL":"LATAM Airlines Ecuador","SM":"Air Cairo","NW":"Northwest Airlines","IP":"Pelita Air","R0":"Sapsan","3E":"Electra Airways","CS":"Chair Airlines","OT":"Aeropelican Air Services","3D":"DoKaSch","PN":"West Air","UT":"Utair","УТ":"Turukhan","НИ":"Khabarovsk Avia","9F":"Eurostar","2O":"Redemption Inc.","X3":"TUI fly Deutschland","DM":"Arajet","DE":"Condor","Q8":"Trans Air Congo","RL":"Royal Flight","KS":"FlyJaya","TT":"Texel Air Ltd","HX":"Hong Kong Airlines","2М":"Moldavian Airlines","2N":"NG Eagle","VV":"Pattaya Airways","P5":"Wingo","UL":"SriLankan Airlines","AA":"American Airlines","5C":"Challenge Airlines IL","B4":"BeOnd","Q3":"Anguilla Air Services","VK":"ValueJet","ML":"Sky Mali","C1":"Tectimes Sudamerica","5J":"Cebu Pacific","OP":"PassionAir","Z4":"Fly Red Sea","MM":"Peach","TO":"Transavia France","4N":"Air North","SP":"SATA Air Azores","IV":"GP Aviation","CD":"Corendon Dutch Airlines","WB":"RwandAir","VU":"Vietravel Airlines","B6":"jetBlue","TC":"Air Tanzania","FJ":"Fiji Airways","BP":"Air Botswana","IW":"Wings Air","LY":"EL AL","7M":"MAYAir","ИГ":"Komiaviatrans","SV":"Saudia","ZV":"Aerus","4S":"Red Sea Airlines","6D":"SmartWings Slovakia","BC":"Skymark Airlines","N8":"National Airlines","TN":"Air Tahiti Nui","6V":"Levu","9R":"SATENA","L5":"Red Air","LK":"Lao Skyway","SW":"Air Namibia","I7":"IndiaOne Air","W7":"Wings of Lebanon","3C":"Air Chathams","H9":"Himalaya Airlines","C5":"CommutAir","N2":"aero","AF":"Air France","TS":"Air Transat","KZ":"Nippon Cargo Airlines","L6":"Mauritania Airlines","PR":"Philippine Airlines","D7":"AirAsia X","K4":"Kalitta Air","OE":"Fly One (Romania)","1Y":"Electronic Data Systems Corporation","F7":"iFly","IH":"Southern Sky Airlines","1F":"INFINI Travel Information, Inc.","VT":"Air Tahiti","SL":"Thai Lion Air","UR":"Uganda Airlines","6Y":"SmartLynx Airlines Estonia","O4":"Andes Lineas Aereas","ПЭ":"Sochitransaero","CR":"UBM Aviation - OAG","CJ":"BA Cityflyer","9K":"Cape Air","TI":"Tailwind Airlines","ZT":"Titan Airways Limited","G8":"Guyane Express Fly","4O":"Air Montenegro","W8":"Cargojet Airways Ltd.","P2":"AirKenya","GT":"Air Guilin","MA":"Elitavia Malta","8E":"Bering Air","ZK":"Great Lakes Airlines","WL":"World Atlantic Airlines","M6":"Amerijet International Inc.","IN":"NAM Air","WA":"KLM Cityhopper","MZ":"Amakusa Airlines","ZI":"Aigle Azur","0E":"Northwest","B2":"Belavia","SY":"Sun Country Airlines","EQ":"TAME","BX":"Air Busan","OU":"Croatia Airlines","PF":"Primera Air","RK":"Ryanair UK","SI":"Blue Islands","JA":"JetSmart","FM":"Shanghai Airlines","7K":"MetroJet","W5":"Mahan Air","Y4":"Volaris","OA":"Olympic Air","NP":"Nile Air","R4":"Rano Air","NI":"Portugalia Airlines","RB":"SyrianAir","J2":"Azerbaijan Airlines","U4":"Buddha Air","QC":"Camair-Co","PX":"Air Niugini","MT":"Thomas Cook Airlines","SD":"Sudan Airways","HP":"PopulAir","LH":"Lufthansa","I8":"Izhavia","UU":"Air Austral","7D":"Maluti Sky","XM":"Zimex Aviation","8N":"Regional Air","7U":"Alpha Air Transport","LV":"Airzena","JG":"Airline Container Leasing Inc.","Y2":"Air Century","ZW":"Air Wisconsin","3A":"CKS Ferry","GP":"APG Airlines","B0":"La Compagnie","J0":"Buffalo Airways Ltd.","9U":"Air Moldova","UV":"Universal Airways","NT":"Binter Canarias","HB":"Greater Bay Airlines","1T":"Airfast Indonesia","UJ":"AlMasria Universal Airlines","RR":"Buzz","Y1":"Travel Technology Interactive SA","XJ":"Thai AirAsia X","5Z":"CemAir","P9":"APA Guam","AK":"AirAsia","TY":"Air Caledonie","8S":"Galistair","B3":"Bhutan Airlines","GK":"Jetstar Japan","DB":"Brit Air","HN":"Heston Airlines","ZA":"Sky Angkor Airlines","DS":"easyJet","KA":"Aero Nomad Airlines","8T":"Air Tindi","XQ":"SunExpress","CU":"Cubana","UE":"Ultimate Jet","PO":"Polar Air Cargo Worldwide, Inc.","KE":"Korean Air","CL":"Lufthansa CityLine","K9":"TezJet","QU":"Skyline Express Airline","LE":"St Barth Executive","ДЕ":"Kamchatka Aviation Enterprise","K6":"Air Cambodia","V3":"Carpatair","TE":"SkyTaxi","Ж1":"Azerbaijan Railways","BA":"British Airways","1P":"Worldspan","XH":"Special Ground Handling Service -XH","MC":"Air Mobility Command","DL":"Delta","6I":"Air Alsie","HK":"Skippers Aviation","TJ":"Tradewind Aviation","JF":"Jet Asia Airways","VD":"Vieques Air Link","ЖВ":"Estonian Railways","8M":"Myanmar Airways International","HV":"Transavia","Z0":"Norse Atlantic UK","AI":"Air India","YQ":"TAR México","ЖА":"Uzbek railway","G6":"Fly Arna","EB":"Wamos Air","8H":"BH Air","WU":"Western Air (Bahamas)","JW":"Vanilla Air","6J":"Solaseed Air","R1":"Zapways, Inc.","KW":"AeroStan","KT":"AirAsia Cambodia","LT":"LongJiang Airlines","BE":"Flybe","ZN":"Zambia Airways","4Y":"Discover Airlines","P3":"Porter Airlines","0A":"Emetebe Airlines","VO":"Universal Air","8I":"Insel Air Aruba","7C":"Jeju Air","SG":"SpiceJet","DI":"Marabu","DP":"Pobeda","9S":"Air Samarkand","АЧ":"2nd Arkhangelsk United Aviation Division","RC":"Atlantic Airways","AD":"Azul Airlines","QT":"Tampa Cargo","MK":"Air Mauritius","2F":"Azul Conecta","HU":"Hainan Airlines","T4":"TRIP Linhas Aéreas","GG":"Sky Lease I, Inc.","XB":"IATA - Clearing HouseInternational Air Transport Association","KH":"Kyrgyz Air","U7":"Tashkent Air","FA":"FlySafair","6B":"TUIfly Nordiс","E3":"East Asia Airlines","Y7":"NordStar","0Q":"Hydro - Quebec","R6":"DAT LT","WS":"WestJet","N4":"Nordwind Airlines","BS":"US-Bangla Airlines","XK":"Air Corsica","0M":"Premier Airlines","6T":"Longtail Aviation","9T":"ACT Havayollari A.S.","LU":"LATAM Airlines Chile","6F":"Fox Air","XZ":"AeroItalia","F9":"Frontier Airlines","AH":"Air Algerie","S2":"JetLite","C2":"CEIBA Intercontinental","EN":"AirDolomiti","JT":"Lion Air","1V":"Galileo International","AM":"Aeromexico","EG":"Ernest Airlines","O7":"Orenburzhye","B7":"Uni Air","6A":"Armenia Airways","J1":"OneJet","5G":"Shirak Avia","OQ":"Chongqing Airlines","KJ":"Air Incheon","H6":"European Air Charter","ТФ":"Avia Traffic Company","BK":"Okay Airways","PE":"People's","4X":"Avion Express Malta","EE":"Enugu Air","PC":"Pegasus Airlines","QP":"Akasa Air","L9":"Lumiwings","N6":"Nomad Aviation (PTY) Ltd.","SZ":"Somon Air","KC":"Air Astana","RJ":"Royal Jordanian","AW":"Africa World Airlines","UF":"Petroleum Air Services","SU":"Aeroflot","EZ":"Sun-Air","N7":"NORRA","IB":"Iberia","WJ":"JetSmart Argentina","BB":"Seaborne Airlines","FN":"Fastjet Zimbabwe","7E":"Sylt Air GmbH","GW":"GetJet Airlines","KY":"Kunming Airlines","5M":"Hi Fly Ltd","IR":"Iran Air","BF":"French Bee","5F":"Fly One","MF":"Xiamen Airlines","0O":"Air Ocean Airlines","RF":"Aero K","JP":"Adria Airways","A7":"Air Niamey","K2":"Yute Commuter Services","9Q":"Caicos Express Airways","HM":"Air Seychelles","LN":"Libyan Airlines","O6":"Avianca Brazil","A2":"Animawings","5W":"Wizz Air Abu Dhabi","S5":"Star Air","XA":"ARINC(Aeronautical Radio, Inc.)","2L":"Helvetic Airways","QF":"Qantas","UH":"Silk Avia","M3":"North Flying","KU":"Kuwait Airways","FX":"FedEx","OR":"TUIfly Netherlands","WV":"FlyNamibia","GS":"Tianjin Airlines","SX":"SkyWork Airlines","7T":"Trenitalia","HJ":"Humo Air","Ж2":"Armenian Railway","IE":"Solomon Airlines","O9":"NOVA Airlines","LO":"LOT Polish","LP":"LATAM Airlines Peru","P4":"Air Peace","A3":"Aegean Airlines","YS":"Flightlink","D2":"Severstal Air Company","1L":"CitizenPlane","2G":"Angara Airlines","H5":"CM Airlines","MW":"Malta Air","WF":"Widerøe","BT":"airBaltic","K7":"Mingalar","HO":"Juneyao Airlines","T7":"Twin Jet","LD":"AHK Air Hong Kong Limited","Ж4":"Georgian Railway","4H":"Air Congo","7Y":"Mann Yadanarpon Airlines","7Q":"FlyOne Asia","VI":"Volga-Dnepr Airlines","E9":"Iberojet","UX":"Air Europa","JC":"Japan Air Commuter","WT":"Swiftair","LC":"La Costeña","YC":"Yamal Airlines","LR":"avianca airlines Costa Rica","P1":"Public Charters","YM":"Montenegro Airlines","ZJ":"Zambezi Airlines","Ж0":"Turkmen Railway","OI":"Hinterland Aviation","UO":"HK Express","VB":"Viva Aerobus","KQ":"Kenya Airways","TZ":"Scoot","AS":"Alaska Airlines","WR":"WestJet Encore","BO":"BB Airways","4J":"JetAir Caribbean","R2":"Transair Senegal","HC":"Air Senegal","PK":"PIA","Ж3":"Belarusian Railway","II":"IBC Airways","T8":"Terra Avia","T3":"Eastern Airways","QZ":"Indonesia AirAsia","YJ":"Asian Wings Airways","AY":"Finnair","EP":"Iran Aseman Airlines","MS":"Egyptair","AJ":"Aztec Airways","8W":"Fly All Ways","4G":"Gazpromavia","8F":"STP Airways","X1":"Hahn Air Technologies","VH":"Viva Air Colombia","J5":"Alaska Seaplanes","IL":"Trigana Air Service","F1":"Farelogix","ГК":"Kosmos","7Z":"Z Air","9N":"Tropic Air","JN":"J&M Alaska Air","MU":"China Eastern","9B":"AccesRail","АЯ":"Aeroservis","SQ":"Singapore Airlines","FH":"Freebird Airlines","4V":"SkyUp Nistru","YU":"EuroAtlantic Airways","ВГ":"Vologda Air Company","Y9":"Lynx Air","MI":"SilkAir","DG":"Cebgo","HH":"Qanot Sharq","WX":"Cityjet","E4":"Enter Air","QH":"Bamboo Airways","JY":"InterCaribbean Airways","3L":"Air Arabia Abu Dhabi","K3":"Taquan Air","XS":"SITA - Airlines WorldwideTelecommunications and Information Svcs","СЛ":"SiLA","AB":"Bonza","HA":"Hawaiian Airlines","SJ":"Sriwijaya Air","IM":"JSC Aircompany ATMA","YW":"Iberia Regional by Air Nostrum","S1":"Lufthansa Systems","NU":"Japan Transocean Air","7F":"First Air","D4":"Georgian Wings","NH":"All Nippon Airways","J3":"Northwestern Air","XP":"Avelo Airlines","9G":"Sun PhuQuoc Airways","OJ":"NyxAir","8Y":"Skybus UK","X8":"Airmax S.A.","S9":"Starbow","ZL":"Rex - Regional Express","2C":"SNCF","B9":"Iran Airtour","W3":"Arik Air","9H":"Air Changan","Q6":"Volaris Costa Rica","IC":"Fly91","XG":"SunExpress Deutschland","ГЭ":"Flybusteam","MJ":"Myway Airlines","UK":"Vistara","VF":"Ajet","2U":"FlyKhiva","JM":"Jambojet","G3":"Gol Transportes Aéreos","KF":"Blue1","VG":"VLM Airlines","DR":"Ruili Airlines","5U":"TAG Airlines","CF":"China Postal Airlines Ltd.","Q2":"Maldivian","Э2":"Transdir","AZ":"ITA Airways","U5":"SkyUp MT","QK":"Air Canada Express","WH":"Wingo (Panama)","PB":"PAL Airlines","UZ":"Buraq Air","PA":"airblue","EI":"Aer Lingus","LM":"Loganair","NN":"VIM Airlines","KV":"KrasAvia","YH":"Sunsplash Aviation, LLC.","NS":"Hebei Airlines","BD":"Budget Lines","FF":"Airshop B.V.","JQ":"Jetstar","ZD":"EWA Air","EF":"Fly CamInter","TQ":"Tandem Aero","GA":"Garuda Indonesia","H7":"HiSky","6N":"Niger Airlines","AR":"Aerolineas Argentinas","1X":"Fly Branson Travel dba Branson AirExpress","GC":"Global Feeder Services","NF":"Air Vanuatu","OO":"SkyWest Airlines","ID":"Batik Air","ZR":"Aviacon Zitotrans Air Company JSC","КБ":"Kostroma Air","O2":"Linear Air","P8":"SprintAir","OS":"Austrian Airlines","0S":"Sunday Airlines","БА":"Balkan","SK":"SAS Scandinavian","ZQ":"German Airways","9L":"West Link Airlines","X5":"Air Europa Express","R5":"Jordan Aviation","JS":"Air Koryo","V6":"Serve Air","0R":"Renegade Air","JO":"Jonika Airlines","Z6":"Dniproavia","BG":"Biman Bangladesh Airlines","4L":"OneClick","ET":"Ethiopian Airlines","QB":"Qeshm Air","8G":"Aero Dili","YN":"Air Creebec","XX":"Major Airline","M0":"Aero Mongolia","N0":"Norse Atlantic Airways","NY":"Air Iceland Connect","6Z":"Euro-Asia Air","АП":"Amur Avia","CN":"Grand China Air","0L":"Lodyssey","0X":"Air Excel","VJ":"Vietjet","HE":"Air Berlin","AT":"Royal Air Maroc","K1":"SkyFru","GY":"Colorful Guizhou Airlines","IZ":"Arkia","TL":"Airnorth","C7":"Cinnamon Air","ЖД":"Kyrgyz Railways","5B":"Bassaka Air","3F":"FLYONE Armenia","E2":"AirHaifa","KR":"Cambodia Airways","EC":"easyJet","9I":"Alliance Air","AL":"ALPAVIA","8B":"Transnusa","SN":"Brussels Airlines","HS":"Héli Sécurité Hélicopter Airline","GV":"Grant Aviation","YR":"Grand Canyon Scenic Airlines","FS":"FlyArystan","LJ":"Jin Air","SS":"Corsair International","GB":"ABX Air, Inc.","2I":"Star Peru","XU":"African Express Airways","7S":"Arctic Transportation Services, Inc Ryan Air","ZF":"AZUR Air","KG":"Denver Air Connection (DAC)","LW":"Lauda Europe","OW":"Skyward Airlines","A0":"BA Euroflyer","KB":"Drukair","NE":"flyplus","5Y":"Atlas Air","UD":"UR Airlines","TU":"Tunisair","ST":"Air Thanlwin","RI":"Tigerair Mandala","LX":"SWISS","J8":"Berjaya Air","1K":"MixVel","CC":"Air Atlanta Icelandic","QW":"Qingdao Airlines","WW":"WOW Air","YI":"Fly OYA","0H":"Uzbekistan Express","QS":"SmartWings Czechia","MH":"Malaysia Airlines","DF":"Condor","RG":"Rotana Jet","VA":"Virgin Australia","FR":"Ryanair","Q9":"Green Africa Airways","RO":"Tarom","7L":"Silk Way West Airlines","TR":"Scoot","3R":"Divi Divi Air","L8":"Lulutai Airlines","7P":"Air Panama","ZP":"Paranair","R7":"Aserca Airlines","9Z":"Siam Wings Airlines","ER":"Serene Air","44":"IHY Izmir Havayollari A.S.","XF":"Vladivostok Air","PU":"Plus Ultra Lineas Aereas","55":"Buta Airways","XR":"Corendon Airlines Europe","4R":"Star East Airlines","I5":"AIX Connect","DV":"SCAT","FG":"Ariana Afghan Airlines","PQ":"SkyUp Airlines","S7":"S7 Airlines","ZM":"Air Manas","QX":"Horizon Air","Q4":"Euroairlines","L3":"DHL de Guatemala","8A":"Panama Airways","Z7":"Amaszonas Uruguay","FL":"Fly Lili","7N":"PAWA Dominicana","2R":"Sunlight Air","AV":"avianca airlines","MQ":"Envoy Air","WK":"Edelweiss Air","VX":"Virgin America","UI":"Auric Air","Ж6":"Latvian Railways","EU":"Chengdu Airlines","MY":"AirBorneo","VW":"Aeromar","0D":"Finist'air","BL":"Pacific Airlines","KP":"ASKY Airlines","00":"LANHSA","NC":"Northern Air Cargo","X4":"SeaPort Airlines","GU":"avianca Guatemala","JE":"Mango","DJ":"Air Djibouti","ZU":"SUN-AIR","F0":"Fly Jordan","3G":"Gambia Bird Airlines","YX":"Republic Airways","1M":"JSC Transport Automated InformationSystems - TAIS","YT":"Yeti Airlines","QY":"European Air Transport","2A":"Deutsche Bahn AG","JI":"Armenian Airlines","H4":"HiSky Europe","G2":"GullivAir","R8":"Sky Fru","VY":"Vueling","TP":"TAP Air Portugal","AO":"Australian Airlines","HZ":"Aurora","IX":"Air India Express","F4":"Air Flamenco","9V":"Avior Airlines","I2":"Iberia Express","D5":"DHL Aero Expreso S.A.","RQ":"Kam Air","BI":"Royal Brunei Airlines","NJ":"Ghadames Air","VZ":"Thai Vietjet Air","5V":"Everts Air Cargo","C4":"Conquest Air, Inc.","EA":"Eastern Air Lines","MX":"Breeze Airways","UQ":"Urumqi Air","I9":"Central Airlines","RT":"UVT Aero","VM":"Max Air","NV":"Chingis Airlines","UC":"LAN Chile Cargo","XV":"BVI Airways","OG":"PLAY","4F":"Freedom Airline Express","OZ":"Asiana Airlines","6G":"Go2Sky","DW":"Shohin Airlines","OD":"Batik Air Malaysia","UB":"Myanmar National Airlines","VS":"Virgin Atlantic","9X":"Southern Airways Express","QA":"Cimber","QV":"Lao Airlines","СИ":"Arktika","FV":"Rossiya Airlines","NQ":"Air Japan","XT":"Aerlink","LQ":"Lanmei Airlines","U1":"Videcom International Limited","NM":"Air Moana","V5":"Aerovias DAP","XI":"Aeronautical Telecommunications Ltd.(AEROTEL)","FI":"Icelandair","T5":"Turkmenistan Airlines","3K":"Jetstar Asia","5L":"Liat Air","0C":"AIS Airlines","P6":"Pascan Aviation","TF":"BRA","KM":"KM Malta Airlines","6W":"FlyBosnia","BN":"Luxwing","RX":"Riyadh Air","PD":"Porter Airlines Canada","FU":"Fuzhou Airlines","C6":"Centrum Air","T0":"Avianca Peru","D6":"Sunrise Dominicana","JZ":"JetSmart Peru","IO":"IrAero","F8":"Flair Airlines","3P":"World2Fly (Portugal)","V0":"Conviasa","V9":"Van Air Europe","ЖБ":"Ukrainian Railways","N9":"Shree Airlines","WP":"Island Air","BZ":"Blue Bird Airways","МН":"Kulula","SA":"South African Airways","DC":"Volo","9D":"Tian Jiao Airlines","H8":"Sky Airline Peru","LA":"LATAM Airlines Group","Ж9":"Tajik Railway","AE":"Mandarin Airlines","MG":"Eznis Airways","HI":"Papillon Airways","KI":"SKS Airways","AU":"Austral Lineas Aereas","CO":"Cobalt Air","E8":"Tayaran Jet","GO":"ULS Airlines Cargo","9M":"Central Mountain Air","KN":"China United Airlines","GE":"LIFT Airline","RM":"Air Dilijans","ЕП":"Armenia Airways","YV":"Mesa Airlines","AX":"Air X Charter","1G":"Travelport Global Distribution SystemB.V.","JR":"Joy Air","IY":"Yemenia","0T":"Total Linhas Aereas","BJ":"Nouvelair","A8":"AeroLink","NZ":"Air New Zealand","7J":"Tajik Air","P0":"Proflight Zambia","EM":"Empire Airlines","FQ":"Crown Airlines","FW":"Ibex Airlines","MD":"Air Madagascar","0G":"Grumeti Air","HQ":"Thomas Cook Airlines Belgium","FE":"FAT Far Eastern Air Transport","QN":"Skytrans Australia","NG":"NovAir","DN":"Dan Air","0N":"Jonair","I4":"Island Air Express","9C":"Spring Airlines","UP":"Bahamasair","FP":"Fly Pro","TA":"avianca airlines El Salvador","AQ":"9 Air","2T":"BermudAir","1U":"ITA Software Inc.","5T":"Canadian North","U6":"Ural Airlines","9J":"Dana Air","M4":"Mistral Air","6R":"ALROSA","KD":"Kalstar Aviation","7W":"Windrose Airlines","5R":"Rutaca Airlines","VC":"Aleutian Airways","ЮЭ":"UTair","J9":"Jazeera Airways","YE":"YANAIR","ЛЩ":"LUKOIL AVIA","M8":"SkyJet Airlines","KK":"LEAV Aviation","5A":"Lanexang Airways International","1Z":"Bird Information Systems Pvt. Ltd.","4Q":"Safi Airways","U2":"easyJet","QD":"Dobrolet","1B":"Abacus International Pte. Ltd.","WO":"Swoop","C3":"Trade Air","CQ":"Coastal Aviation","1I":"Varesh Airlines","F5":"Aerotranscargo","H1":"Hahn Air","BM":"BMI regional","J6":"JetSMART Colombia","B1":"TAB - Transportes Aéreos Bolivianos","Z2":"Philippines AirAsia","S6":"Sunrise Airways","PZ":"LATAM Airlines Paraguay","ZZ":"American Eagle","2M":"Maya Island Air","EL":"Ellinair","Ж7":"Lithuanian Railways","2V":"Amtrak","ТГ":"Taiga","KL":"KLM","MR":"Hunnu Air","NO":"Neos","8P":"Pacific Coastal Airlines","XE":"JSX Air","X9":"Avion Express Lithuania","TK":"Turkish Airlines","TB":"TUI fly Belgium","TM":"Air Mozambique","1C":"A-ICE","6O":"Iberojet","IG":"Global Aviation (GEA)","W2":"FlexFlight","EO":"Ikar","HW":"North-Wright Airways","PT":"Piedmont Airlines","Z3":"Avion Express Brasil","Ж8":"Moldovan Railway","QL":"LASER Airlines","L2":"Lynden Air Cargo, LLC","RE":"Airhub Airlines","4W":"Warbelows Air","GJ":"Loong Air","8V":"Wright Air Service","N3":"Volaris El Salvador","ZE":"Eastar Jet","ZH":"Shenzhen Airlines","D9":"Daallo Airlines (Somalia)","DU":"Sky Jet","OM":"MIAT Mongolian Airlines","0P":"Silver Air","CB":"Trans Caribbean Air","BU":"flyCAA","RV":"Air Canada Rouge","7H":"New Pacific Airlines","0K":"GlobeAir","LZ":"Air Link","3T":"Tarco Aviation","G5":"China Express Airlines","TG":"THAI Airways","2Q":"Air Cargo Carriers, LLC.","ZS":"JSC Kazaviaspas","PP":"Jet Aviation Business","7V":"Federal Air","8U":"Afriqiyah Airways","6E":"IndiGo","3X":"Premier Trans Aire Inc.","OK":"CSA Czech Airlines","2H":"Eurostar","1N":"Navitaire","HF":"Air Cote D'Ivoire","IT":"Tigerair Taiwan","1A":"Amadeus IT Group SA","CA":"Air China","DD":"Nok Air","LL":"Level","D8":"Norwegian Air Sweden","9E":"Endeavor Air","YB":"Harbour Air Seaplanes","0U":"Speed train","EX":"avianca express","G7":"GoJet","VQ":"Novoair","0J":"Premium Jet AG","XD":"Air Transport Association of Americad\\b\\a Airlines for America","ZY":"Sky Airlines","O8":"Marathon Airlines","Y5":"Hayways","CM":"Copa Airlines","IS":"Sepehran Airlines","CH":"Bemidji Airlines","DQ":"Alexandria Airlines","PH":"Phoenix Air","LG":"Luxair","7B":"Bees Airline","9W":"Jet Airways","PG":"Bangkok Airways","GX":"GX Airlines","7O":"SmartWings Hungary","A6":"Air Travel","PV":"St Barth Commuter","3W":"Malawi Airlines","X6":"Challenge Air Cargo Ltd","3Y":"Kartika Airlines","SB":"Aircalin","6U":"Air Cargo Germany","EK":"Emirates","VP":"Villa Air","0W":"AS SALAAM AIR","L1":"E-Savtravel","6H":"Israir Airlines","G4":"Allegiant Air","G9":"Air Arabia","Z9":"Polaris","8Z":"Congo Airways","YK":"Avia Traffic Company","OH":"PSA Airlines","TX":"Air Caraibes","VL":"Lufthansa City Airlines","8J":"EcoJet","2W":"World2Fly","LB":"Bul Air","5Q":"BQB Lineas Aereas","NA":"Nomad Aviation","HG":"Niki","XO":"SEAir International","9P":"FlyJinnah","ME":"Middle East Airlines","YY":"Major Airline","GD":"Nexus Airlines","CW":"SkyWest Charter","F3":"flyadeal","CX":"Cathay Pacific","QR":"Qatar Airways","DX":"DAT","DK":"Sunclass Airlines","AN":"Advanced Air","JV":"Bearskin Airlines","2Y":"PT. My Indo Airlines","EW":"Eurowings","U9":"Tatarstan Airlines","RN":"Eswatini Air","4A":"ATSA Airlines","A4":"Azimuth","GF":"Gulf Air","BQ":"SkyAlps","J4":"Badr Airlines","MV":"Air Mediterranean","V2":"Avialeasing Aviation Company","6M":"Maximus Air","RU":"AirBridgeCargo","DT":"TAAG Angola","J7":"FlyGabon","CK":"China Cargo Airlines","UY":"Umza Air","5K":"Springjet","PL":"Southern Air Charter","MN":"Asman Airlines","ED":"AirExplore","OF":"Overland Airways","Q1":"Sqiva Sistem","XW":"NokScoot","T9":"Turpial Airlines","ES":"Aerolíneas Estelar","XN":"XpressAir","8R":"Amelia","M2":"MHS Aviation (Germany)","FD":"Thai AirAsia","FC":"Link Airways","W9":"Wizz Air UK","P7":"Small Planet Airlines Poland","W1":"World Ticket Ltd","5H":"ASL Airlines Ireland","W6":"Wizz Air","YO":"Heli Air Monaco","QO":"Quikjet Cargo Airlines Pvt. Ltd","SR":"SundAir","E6":"Eurowings (Malta)","5I":"Alsa Grupo SLU","PS":"UIA","WY":"Oman Air","VN":"Vietnam Airlines","ZB":"Air Albania","0Z":"Magnicharters","3V":"ASL Airways","SF":"Tassili Airlines","BV":"Toki Air","UM":"Air Zimbabwe","1D":"Radixx Solutions International, Inc.","A9":"Georgian Airways","M9":"Motor Sich Airlines","R3":"Yakutia Airlines","E7":"Equaflight","W4":"Wizz Air Malta","WE":"Parata Air","1H":"JSC \"Sirena-Travel\"","7A":"Express Airline","H2":"Sky Airline","4E":"Stabo Air Limited","TH":"Raya Airways Sdn. Bhd.dba Raya Airways","RY":"Jiangxi Air","2D":"Eastern Airlines, LLC","C8":"Cronos Airlines","PI":"Polar Airlines","A1":"A.P.G. Distribution System","F2":"Safarilink Aviation","0B":"Blue Air","I3":"InnoAviation","4K":"Kenn Borek Air","YP":"Air Premia","АД":"ChukotAVIA","RD":"French Armed Forces","1S":"Sabre Inc.","IF":"Fly Baghdad","ZG":"ZIPAIR","SC":"Shandong Airlines","8K":"K-Mile Air Co. Ltd","GZ":"Air Rarotonga","7I":"Air Libya","01":"JetHunter","ZX":"Air Canada Express","AP":"AlbaStar","GL":"Air Greenland","WC":"Islena de Inversiones S.A. de C.V.dba Islena Airlines","HY":"Uzbekistan Airways","MB":"MNG Airlines","BH":"Basra Airlines","K5":"Kalitta Charters II","GR":"Aurigny","JX":"STARLUX Airlines","DO":"Sky High Dominicana","Ж5":"Kazakh Railway","4U":"XEJet","DH":"FlyAden","BY":"TUI Airways","RS":"Air Seoul","NK":"Spirit Airlines","PJ":"Air Saint Pierre","S3":"SATCO","2P":"PAL Express","3M":"Silver Airways","JL":"Japan Airlines","PY":"Surinam Airways","WM":"Winair","AG":"Aruba Airlines","OV":"SalamAir","B8":"Eritrean Airlines","US":"Silk Avia","AC":"Air Canada","L7":"Linea Aerea Carguera de Colombia S.A.","YG":"YTO Cargo Airlines","I6":"IRYO","MP":"Martinair","RZ":"SANSA","4Z":"Airlink","JD":"Beijing Capital Airlines","RA":"Nepal Airlines","JH":"Fuji Dream Airlines","FT":"FlyEgypt","QI":"Ibom Air","H3":"Hello Jets","WG":"Sunwing Airlines","PW":"Precision Air","QJ":"Jet Airways Inc.","3O":"Air Arabia Maroc","JU":"Air Serbia","FO":"Flybondi","CV":"Cargolux","TV":"Xizang Airlines","RH":"Hong Kong Air Cargo Carrier Limited","CI":"China Airlines","GQ":"Sky Express Greece","M7":"Mas de Carga S.A. de C.V. dba Masair","JJ":"LATAM Airlines Brasil","1E":"Travelsky Technology Limited","ZO":"Zagros Airlines","4D":"FLYYO","YF":"Department of National Defence","M5":"Kenmore Air","FB":"Bulgaria Air","RW":"Royal Air Philippines","HT":"Air Horizont","QM":"Monacair","9A":"Eaglexpress Air Charter Sdn.Bhd.dbaEaglexpress Air","CE":"Chalair Aviation","5N":"Smartavia","YD":"Ascend Airways","UN":"United Nigeria Airlines","V7":"Volotea","RP":"BASe Airlines","2B":"Ak Bars Aero","PM":"Canaryfly","СД":"SKOL","L4":"The Landline Company","РЖ":"Russian Railways","4T":"Rise Air","OB":"Boliviana de Aviación","HD":"Air Do","UW":"Uni-Top Airlines","5P":"Pyramids Airlines","FZ":"Flydubai","MO":"Calm Air","4M":"Mavi Gok Airlines","ZC":"Korongo Airlines","S8":"Sounds Air","ON":"Nauru Airlines","OY":"Omni Air International","5X":"UPS","UA":"United Airlines","T2":"Nakina Air Service","EV":"ExpressJet","7R":"RusLine","D0":"DHL Air Limited","OL":"Samoa Airways","S4":"Azores Airlines","2S":"Southwind airlines","3H":"Air Inuit","2Z":"VOEPASS Linhas Aéreas","F6":"Fly2Sky","8D":"FitsAir","0F":"FlyALS","5D":"Aeromexico Connect","8L":"Lucky Air","CT":"Air Atlanta Europe","8C":"Air Transport International L.L.C.","CP":"Compass Airlines","DY":"Norwegian Air Shuttle","TD":"Tbilisi Airways","IJ":"Spring Japan","Q7":"SkyBahamas","HR":"Hahn Air","BW":"Caribbean Airlines","EH":"ANA Wings","4P":"Air Arabia Dammam","OC":"Oriental Air Bridge","O3":"SF Airlines Company Ltd","E5":"Air Arabia Egypt","S0":"Aerolineas Sosa","KX":"Cayman Airways","BR":"EVA Air","U8":"Tus Airways","1J":"Navios Evolusi Solusindo","XC":"Corendon Airlines","IK":"Air Kiribati","TW":"Trinity Airways","3Q":"KC International Airlines","GM":"Chair Airlines","GH":"Georgian Airlines","CG":"PNG Air","7G":"StarFlyer","EY":"Etihad Airways","6L":"Aklak Air","3N":"Airline Urga","NB":"Berniq Airways","EJ":"ECAir - Equatorial Congo Airlines","4C":"LATAM Airlines Colombia","Z8":"Amaszonas","CY":"Cyprus Airways","SE":"Sky Vision Airlines","НЯ":"Naryan-Mar Airlines","5E":"Aero","5S":"Global Aviation Services Group","VE":"Clic","B5":"BBN Airlines","2J":"Air Burkina","XY":"Flynas","NL":"Shaheen Air","8Q":"Onur Air","Q5":"40-Mile Air","IQ":"Vietjet Qazaqstan","QG":"Citilink","YL":"Libyan Wings","OX":"Orient Thai Airlines","SH":"Sharp Airlines","ND":"Sky Wings Airlines","WI":"White Airways","0V":"Heron Aviation","JB":"Helijet","5O":"ASL Airlines France","X7":"Challenge Airlines BE","ДА":"Dalnerechensk Avia","Y8":"Suparna Airlines","4I":"Air Antilles","K8":"Kan Air","D3":"Daallo Airlines","2E":"Smokey Bay Air, Inc.","UG":"Tunisair Express","2K":"avianca airlines Ecuador","NX":"Air Macau","NR":"Manta Air","T6":"AirSWIFT","N5":"Nolinor Aviation","IU":"Super Air Jet","T1":"TIK Systems","V1":"IBS Software Services Americas, Inc.","QQ":"Alliance Airlines","LF":"Contour Airlines","FY":"Firefly","A5":"HOP!","3U":"Sichuan Airlines","U3":"Sky Gates Airlines","1R":"Bird Information Systems Private Limited","GI":"Itek Air","3Z":"SmartWings Poland","V8":"Atran","6C":"Air Timor","WN":"Southwest Airlines","6K":"Air Anka","DZ":"Donghai Airlines","WZ":"Red Wings","4B":"Aviastar-TU"};
const FL_SITE = { MS: 'https://www.egyptair.com/ar', SM: 'https://www.aircairo.com/', NP: 'https://www.nileair.com/', SV: 'https://www.saudia.com/', XY: 'https://www.flynas.com/ar', TK: 'https://www.turkishairlines.com/ar-int/', EK: 'https://www.emirates.com/eg/arabic/', QR: 'https://www.qatarairways.com/ar-eg/homepage.html', EY: 'https://www.etihad.com/ar-eg', FZ: 'https://www.flydubai.com/ar/', G9: 'https://www.airarabia.com/ar', RJ: 'https://www.rj.com/ar', PC: 'https://www.flypgs.com/ar', W6: 'https://wizzair.com/', ET: 'https://www.ethiopianairlines.com/' };
async function loadFlightPrices() {
  const q = window.__fl, box = document.getElementById('flprices');
  if (!q || !box) return;
  const my = q.id = Date.now();
  const call = async (dep, ret) => { const { data } = await sb.rpc('flight_prices', { p_origin: q.f.c, p_dest: q.t.c, p_dep: dep, p_ret: ret || null }); return (data && data.data) || []; };
  let rows = [], near = false;
  try {
    rows = await call(q.date, q.ret);
    if (rows.length < 3) { const m = await call(q.date.slice(0, 7), q.ret ? q.ret.slice(0, 7) : null); const seen = new Set(rows.map(r => r.link)); rows = rows.concat(m.filter(r => !seen.has(r.link))); near = true; }
  } catch (e) { rows = []; }
  if (window.__fl !== q || q.id !== my) return;
  rows = rows.sort((a, b) => a.price - b.price).slice(0, 15);
  if (!rows.length) { box.innerHTML = '<div class="card muted" style="text-align:center">لا توجد أسعار محفوظة لهذا المسار حاليًا. جرّب مواقع المقارنة أدناه.</div>'; return; }
  const fmtd = s => new Date(s).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  const dur = m => Math.floor(m / 60) + 'س ' + (m % 60) + 'د';
  box.innerHTML = (near ? '<div class="muted" style="margin:4px 0 8px">أقرب أسعار متاحة حول تاريخك (الأسعار تقريبية وتتأكد عند الحجز)</div>' : '') + rows.map(r => {
    const href = FL_SITE[r.airline] || ('https://www.aviasales.com' + r.link);
    return `<a class="card" style="display:block" target="_blank" rel="noopener" href="${href}"><div class="orow"><div><div class="dname">${esc(FL_NAMES[r.airline] || r.airline)}</div><div class="muted">${fmtd(r.departure_at)} · ${r.transfers ? r.transfers + ' توقف' : 'مباشرة'} · ${dur(r.duration_to || r.duration)}</div></div><div style="text-align:left"><b style="color:#0B3EDF;font-size:16px">${Number(r.price).toLocaleString('en-US')} ج.م</b><div class="muted">احجز</div></div></div></a>`;
  }).join('');
}
function vFlights() {
  const q = window.__fl;
  const dl = (id, l) => `<datalist id="${id}">${l.map(x => `<option value="${x[0]}">`).join('')}</datalist>`;
  let res = '';
  if (q) {
    const f = q.f, t = q.t, d1 = q.date, d2 = q.ret;
    const M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const fmt = s => { const [y, m, d] = s.split('-').map(Number); return `${M[m - 1]} ${d} ${y}`; };
    const yymmdd = s => s.slice(2, 4) + s.slice(5, 7) + s.slice(8, 10);
    const words = `${q.travelers > 1 ? q.travelers + ' adults ' : ''}${d2 ? '' : 'One way '}flights from ${f.en} to ${t.en} on ${fmt(d1)}${d2 ? ' through ' + fmt(d2) : ''}`;
    const gf = 'https://www.google.com/travel/flights?hl=ar&curr=EGP&q=' + encodeURIComponent(words);
    const ss = `https://www.skyscanner.net/transport/flights/${f.c.toLowerCase()}/${t.c.toLowerCase()}/${yymmdd(d1)}/${d2 ? yymmdd(d2) + '/' : ''}?adultsv2=${q.travelers}&locale=ar-EG&currency=EGP`;
    const ky = `https://www.kayak.com/flights/${f.c}-${t.c}/${d1}${d2 ? '/' + d2 : ''}/${q.travelers}adults`;
    const wg = 'https://www.wego.com/flights';
    res = `<div class="card"><b>${esc(f.ar)} ← ${esc(t.ar)}</b><div class="muted">${d1}${d2 ? ' → ' + d2 : ''} · ${q.travelers} مسافر</div></div>
    <div class="sec-title">أسعار شركات الطيران</div><div id="flprices"><div class="card muted" style="text-align:center">جاري البحث عن الأسعار...</div></div>
    <div class="muted" style="margin:4px 0 8px;text-align:center">أسعار تقريبية من آخر عمليات بحث، والسعر النهائي يتأكد على موقع الحجز</div>
    <div class="sec-title">قارن الأسعار من مواقع المقارنة</div>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${gf}"><b>Google Flights</b><div class="muted">أسعار كل شركات الطيران بالجنيه المصري، الأرخص أولًا</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${ss}"><b>Skyscanner</b><div class="muted">مقارنة أسعار شركات الطيران ووكلاء السفر</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${ky}"><b>Kayak</b><div class="muted">مقارنة إضافية للأسعار</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${wg}"><b>Wego</b><div class="muted">افتح ويجو وأدخل رحلتك</div></a>
    <div class="sec-title">احجز مباشرة من موقع شركة الطيران</div>
    <div class="chips">${FL_AIR.map(a => `<a class="chip" target="_blank" rel="noopener" href="${a[1]}">${a[0]}</a>`).join('')}</div>
    <div class="muted" style="margin-top:10px;text-align:center">الأسعار تظهر على مواقع المقارنة وقت البحث، والحجز والدفع يتم على موقع شركة الطيران نفسها وليس داخل التطبيق.</div>`;
  }
  return `${topbar('حجز طيران', 'قارن الأسعار واحجز من موقع شركة الطيران', { back: false })}<div class="screen"><div class="card" style="border:1.5px solid #0B3EDF"><b>اطلب حجز طيران</b><div class="muted" style="margin:4px 0 8px">املأ البيانات وهيوصل طلبك لفريق الحجز على واتساب</div><form id="fbook">
    <label class="f"><span>مطار المغادرة *</span><input class="in" name="bfrom" list="fl-from" required value="القاهرة" placeholder="القاهرة"></label>
    <label class="f"><span>مطار الوصول *</span><input class="in" name="bto" list="fl-to" required placeholder="اختر الدولة أو اكتبها"></label>
    <label class="f"><span>تاريخ الذهاب *</span><input class="in" type="date" name="date" required></label>
    <label class="f"><span>تاريخ العودة (اختياري)</span><input class="in" type="date" name="return"></label>
    <label class="f"><span>رقم التواصل (واتساب) *</span><input class="in ltr" name="phone" required placeholder="01xxxxxxxxx"></label>
    ${dl('fl-from', FL_FROM)}${dl('fl-to', FL_TO)}
    <button class="bigbtn" type="submit">إرسال طلب الحجز على واتساب</button></form></div>
    ${res}</div>${nav('flights')}`;
}

/* ----- about ----- */
function vAbout() {
  return `${topbar('نبذة عننا', 'جوميا ترافيل', { back: false })}<div class="screen">
    <div class="card"><b>نبذة عن الشركة</b><ul class="list" style="margin-top:6px">
      <li>جوميا ترافيل تأسست عام 2021 (مسجلة رسميًا في أغسطس 2021)</li>
      <li>المقر الرئيسي: تيرانا، ألبانيا - Rruga e Barrikadave, Nr.2/3-N2</li>
      <li>رقم الترخيص (NUIS): M12030013O</li>
      <li>فرع مصر: محافظة دمياط</li>
      <li>وكلاء في المغرب والأردن واليمن والإمارات وتركيا</li>
      <li>المدير المسؤول: عبد الله عبد الرازق (Abdalla Abdelrazak)</li><li><span>البريد الإلكتروني</span>: <a href="mailto:info@gomiatravel.net" style="direction:ltr;unicode-bidi:embed">info@gomiatravel.net</a></li><li><span>الموقع الإلكتروني</span>: <a href="https://www.gomiatravel.net" target="_blank" rel="noopener" style="direction:ltr;unicode-bidi:embed">www.gomiatravel.net</a></li></ul></div>
    ${contactBtns()}
  </div>${nav('about')}`;
}

/* ----- privacy ----- */
function vPrivacy() {
  return `${topbar('سياسة الخصوصية', 'جوميا ترافيل')}<div class="screen">
    <div class="card"><b>سياسة الخصوصية</b><ul class="list" style="margin-top:6px">
      <li>نجمع فقط البيانات اللي بتدخلها بنفسك في الطلبات: الاسم ورقم الموبايل والبريد الإلكتروني ومستندات السفر اللي بترفعها.</li>
      <li>نستخدم البيانات دي لتنفيذ طلبك فقط: التقديم على التأشيرات والدعوات وحجز الطيران والتواصل معك.</li>
      <li>لا نبيع بياناتك ولا نشاركها مع أي طرف ثالث خارج تنفيذ الخدمة (السفارات والجهات الرسمية وشركات الطيران).</li>
      <li>الإحصائيات داخل التطبيق مجهولة تمامًا: رقم عشوائي لكل متصفح بدون أسماء أو أرقام هواتف.</li>
      <li>إيصالات الدفع تُستخدم فقط للتحقق من التحويل.</li>
      <li>تقدر تطلب حذف بياناتك في أي وقت بالتواصل معنا على واتساب أو على info@gomiatravel.net.</li>
      <li>آخر تحديث: ديسمبر 2026</li></ul></div>
    ${contactBtns()}
  </div>${nav('support')}`;
}

function contactBtns(msg) {
  const wa = 'https://wa.me/' + WA + (msg ? '?text=' + encodeURIComponent(msg) : '');
  return `<div class="cbtns"><a class="wabtn" href="${wa}" target="_blank" rel="noopener">تواصل معنا على واتساب</a><a class="wabtn" style="background:#F5B301;color:#071644;margin-top:8px" href="mailto:info@gomiatravel.net">تواصل معنا عبر البريد</a><a class="wabtn" style="background:#071644;color:#fff;margin-top:8px;cursor:pointer" href="#" data-chat="1">دردشة مباشرة</a></div>`;
}

/* ----- support ----- */
function vSupport() {
  return `${topbar('الدعم', 'جوميا ترافيل', { back: false })}<div class="screen">
    ${contactBtns()}
    <div class="card"><b>جوميا ترافيل</b>
      <div class="kv"><span class="k">العنوان</span><span class="v" style="direction:ltr">Rruga e Barrikadave, Nr. 2/3-N2, Tirana</span></div>
      <div class="kv"><span class="k">NUIS</span><span class="v">M12030013O</span></div>
      <div class="kv"><span class="k">البريد</span><span class="v"><a href="mailto:info@gomiatravel.net">info@gomiatravel.net</a></span></div>
      <div class="kv"><span class="k">الموقع الإلكتروني</span><span class="v"><a href="https://www.gomiatravel.net" target="_blank" rel="noopener">www.gomiatravel.net</a></span></div></div>
    <div class="card"><b>أسئلة شائعة</b><ul class="list" style="margin-top:6px">
      <li>كيف أدفع؟ تحويل بنكي أو فودافون كاش أو إنستا باي، ثم ترفع إيصال التحويل في صفحة الدفع.</li>
      <li>متى يتأكد طلبي؟ بعد إرسال الأوراق ومراجعتها من الشركة وإرسال رسوم التقديم.</li></ul></div>
  </div>${nav('support')}`;
}

/* ----- stats ----- */
function vStats() {
  const s = STATS?.stats?.[state.nat];
  return `${topbar('الإحصائيات', 'قوة الجواز', { back: false })}<div class="screen">${natChips()}
    <div class="note">لقطة وليست بيانات لحظية. التحديث الدوري قيد الإعداد.</div></div>${nav('home')}`;
}

/* ---------- owner ---------- */
let OWNER_RETURN = '';
async function ownerSession() { const { data } = await sb.auth.getSession(); return data.session; }
async function vOwnerLogin(err) {
  return `${topbar('دخول المالك', 'لوحة التحكم', { back: true })}<div class="screen"><form id="flogin">
    <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required autocomplete="username"></label>
    <label class="f"><span>كلمة المرور</span><input class="in ltr" name="password" type="password" required autocomplete="current-password"></label>
    ${err ? `<div class="note red">${esc(err)}</div>` : ''}<button class="bigbtn" type="submit">دخول</button></form></div>`;
}
/* ---------- site editor (owner) ---------- */
let OV = {}; let CAT0 = null; let RETAIL0 = null;
const ovGet = (k, d) => (OV[k] === undefined || OV[k] === null ? d : OV[k]);
function applyOV() {
  if (!CAT0) { CAT0 = JSON.parse(JSON.stringify(CAT)); RETAIL0 = Object.assign({}, RETAIL); }
  const prices = ovGet('prices', {}), hidden = ovGet('hidden', {}), custom = ovGet('custom', []);
  Object.keys(prices).forEach(en => { if (typeof prices[en] === 'number') RETAIL[en] = prices[en]; });
  custom.forEach(c => {
    if (!c || !c.en) return;
    CAT.dests[c.en] = { ar: c.ar || c.en, region: '', cc: c.cc || '' };
    Object.keys(CAT.byNat).forEach(n => { if (!CAT.byNat[n].some(d => d.en === c.en)) CAT.byNat[n].push({ en: c.en, st: c.st || 'تأشيرة', stay: '', cond: false }); });
    if (typeof c.price === 'number') RETAIL[c.en] = c.price;
  });
  Object.keys(hidden).forEach(en => {
    if (!hidden[en]) return;
    delete CAT.dests[en];
    Object.keys(CAT.byNat).forEach(n => { CAT.byNat[n] = CAT.byNat[n].filter(d => d.en !== en); });
  });
}
async function loadOV() {
  try { const { data } = await sb.from('site_overrides').select('key,value'); OV = {}; (data || []).forEach(r => { OV[r.key] = r.value; }); } catch { OV = {}; }
}
async function ovSave(key, value) {
  const { error } = await sb.from('site_overrides').upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) { toast(error.message); return false; }
  OV[key] = value; return true;
}
const baseTotal = en => { if (RETAIL0 && RETAIL0[en] != null) return RETAIL0[en]; const f = feeOf(en); return f ? f.usd + MARGIN : null; };
async function vOwnerSite() {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  await loadOV();
  const tr = (a, e) => (LANG === 'en' ? e : a);
  const prices = ovGet('prices', {}), hidden = ovGet('hidden', {}), custom = ovGet('custom', []), imgs = ovGet('images', {});
  const all = Object.assign({}, (CAT0 && CAT0.dests) || {}); custom.forEach(c => { all[c.en] = { ar: c.ar, cc: c.cc }; });
  const ens = Object.keys(all).sort((a, b) => all[a].ar.localeCompare(all[b].ar, 'ar'));
  const rowHtml = en => {
    const base = baseTotal(en), ov = prices[en], cur = ov != null ? ov : base;
    return `<div class="card ovrow" data-n="${esc((en + ' ' + all[en].ar).toLowerCase())}" style="margin-bottom:8px"><div class="orow"><div><div class="dname">${esc(all[en].ar)}</div><div class="muted">${esc(en)} · ${cur != null ? (RETAIL_EUR[en] != null ? RETAIL_EUR[en] + ' EUR' : '$' + cur) : tr('بدون سعر', 'No price')}${ov != null ? ' ' + tr('(معدّل)', '(edited)') : ''}</div></div>
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end"><input class="in ltr" type="number" min="0" step="1" data-ovp="${esc(en)}" value="${cur != null ? cur : ''}" placeholder="${RETAIL_EUR[en] != null ? 'EUR' : '$'}" style="width:84px"><label class="muted" style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-ovh="${esc(en)}" ${hidden[en] ? 'checked' : ''}>${tr('إخفاء', 'Hide')}</label><button class="sbtn" data-ovsave="${esc(en)}">${tr('حفظ', 'Save')}</button></div></div></div>`;
  };
  return `${topbar(tr('تعديل الموقع', 'Edit site'), tr('الدول والأسعار والصور', 'Countries, prices and images'), { owner: true })}<div class="screen">
  <div class="note">${tr('السعر هنا هو السعر النهائي اللي بيظهر للعميل بالعملة المحددة لكل دولة. التغيير بيظهر على الموقع فورًا.', 'The price here is the final price the customer sees, in USD. Changes show on the site immediately.')}</div>
  <div class="card"><b>${tr('إضافة دولة جديدة', 'Add a new country')}</b><form id="fovadd" style="margin-top:8px">
    <label class="f"><span>${tr('الاسم بالعربي *', 'Name in Arabic *')}</span><input class="in" name="ar" required></label>
    <label class="f"><span>${tr('الاسم بالإنجليزي *', 'Name in English *')}</span><input class="in ltr" name="en" required></label>
    <label class="f"><span>${tr('كود العلم (حرفين، مثل fr) *', 'Flag code (2 letters, e.g. fr) *')}</span><input class="in ltr" name="cc" maxlength="2" required></label>
    <label class="f"><span>${tr('السعر النهائي بالدولار *', 'Final price in USD *')}</span><input class="in ltr" name="price" type="number" min="0" required></label>
    <label class="f"><span>${tr('نوع التأشيرة', 'Visa type')}</span><input class="in" name="st" placeholder="${tr('تأشيرة إلكترونية', 'e-Visa')}"></label>
    <button class="bigbtn" type="submit">${tr('إضافة', 'Add')}</button></form>
    ${custom.length ? `<div class="muted" style="margin-top:8px">${tr('الدول المضافة:', 'Added countries:')}</div>${custom.map(c => `<div class="orow" style="margin-top:6px"><span>${esc(c.ar)} · ${esc(c.en)} · $${esc(c.price)}</span><button class="sbtn" data-ovdelc="${esc(c.en)}">${tr('حذف', 'Delete')}</button></div>`).join('')}` : ''}</div>
  <div class="card"><b>${tr('الصور', 'Images')}</b>
    <div class="orow" style="margin-top:8px"><span>${tr('اللوجو', 'Logo')}</span>${imgs.logo ? `<img src="${esc(imgs.logo)}" style="height:34px;border-radius:6px">` : ''}</div>
    <input type="file" accept="image/*" data-ovimg="logo" style="margin-top:6px"> ${imgs.logo ? `<button class="sbtn" data-ovimgreset="logo">${tr('رجوع للافتراضي', 'Reset to default')}</button>` : ''}
    <div class="orow" style="margin-top:12px"><span>${tr('علم دولة (استبدال الصورة)', 'Country flag (replace image)')}</span></div>
    <input class="in ltr" id="ovflagcc" maxlength="2" placeholder="${tr('كود العلم، مثل fr', 'Flag code, e.g. fr')}" style="margin-top:6px"><input type="file" accept="image/*" data-ovimg="flag" style="margin-top:6px">
    ${Object.keys(imgs.flags || {}).map(k => `<div class="orow" style="margin-top:6px"><span>${esc(k)}</span><img src="${esc(imgs.flags[k])}" style="height:22px"><button class="sbtn" data-ovimgreset="flag:${esc(k)}">${tr('حذف', 'Delete')}</button></div>`).join('')}</div>
  <div class="card"><b>${tr('الدول والأسعار', 'Countries and prices')}</b><input class="in" id="ovq" placeholder="${tr('ابحث عن دولة', 'Search a country')}" style="margin:8px 0">${ens.map(rowHtml).join('')}</div></div>`;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'ovq') return;
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.ovrow').forEach(r => { r.style.display = !q || r.dataset.n.includes(q) ? '' : 'none'; });
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-ovsave],[data-ovdelc],[data-ovimgreset]'); if (!b) return;
  if (b.dataset.ovsave) {
    const en = b.dataset.ovsave, row = b.closest('.ovrow');
    const pv = row.querySelector('[data-ovp]').value.trim(), hv = row.querySelector('[data-ovh]').checked;
    const prices = Object.assign({}, ovGet('prices', {})), hidden = Object.assign({}, ovGet('hidden', {}));
    if (pv === '' || Number(pv) === baseTotal(en)) delete prices[en]; else prices[en] = Number(pv);
    if (hv) hidden[en] = true; else delete hidden[en];
    if (await ovSave('prices', prices) && await ovSave('hidden', hidden)) { toast(LANG === 'en' ? 'Saved' : 'تم الحفظ'); location.reload(); }
  } else if (b.dataset.ovdelc) {
    const custom = ovGet('custom', []).filter(c => c.en !== b.dataset.ovdelc);
    if (await ovSave('custom', custom)) { toast(LANG === 'en' ? 'Deleted' : 'تم الحذف'); location.reload(); }
  } else if (b.dataset.ovimgreset) {
    const imgs = JSON.parse(JSON.stringify(ovGet('images', {}))), k = b.dataset.ovimgreset;
    if (k === 'logo') delete imgs.logo; else if (imgs.flags) delete imgs.flags[k.split(':')[1]];
    if (await ovSave('images', imgs)) { toast(LANG === 'en' ? 'Saved' : 'تم الحفظ'); location.reload(); }
  }
});
document.addEventListener('change', async e => {
  const f = e.target.closest('[data-ovimg]'); if (!f || !f.files || !f.files[0]) return;
  const file = f.files[0], kind = f.dataset.ovimg; let cc = '';
  if (kind === 'flag') { cc = (document.getElementById('ovflagcc').value || '').trim().toLowerCase(); if (cc.length !== 2) { toast(LANG === 'en' ? 'Enter the 2-letter flag code first' : 'اكتب كود العلم (حرفين) الأول'); f.value = ''; return; } }
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = (kind === 'logo' ? 'logo' : 'flag-' + cc) + '-' + Date.now() + '.' + ext;
  const up = await sb.storage.from('site-images').upload(path, file, { upsert: true, contentType: file.type });
  if (up.error) { toast(up.error.message); return; }
  const url = sb.storage.from('site-images').getPublicUrl(path).data.publicUrl;
  const imgs = JSON.parse(JSON.stringify(ovGet('images', {})));
  if (kind === 'logo') imgs.logo = url; else { imgs.flags = imgs.flags || {}; imgs.flags[cc] = url; }
  if (await ovSave('images', imgs)) { toast(LANG === 'en' ? 'Image saved' : 'تم حفظ الصورة'); location.reload(); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fovadd') return;
  e.preventDefault();
  const f = e.target, en = f.en.value.trim(), custom = ovGet('custom', []).filter(c => c.en !== en);
  custom.push({ ar: f.ar.value.trim(), en, cc: f.cc.value.trim().toLowerCase(), price: Number(f.price.value), st: f.st.value.trim() });
  if (await ovSave('custom', custom)) { toast(LANG === 'en' ? 'Country added' : 'تمت إضافة الدولة'); location.reload(); }
});

async function vOwnerList() {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  const { data: rawData, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
  const expiryFailures = [];
  for (const current of (rawData || [])) {
    if (!orderExpired(current) || orderArchived(current)) continue;
    let q = sb.from('orders').update({order_status:'محذوف', owner_note:EXPIRY_REASON, updated_at:new Date().toISOString()}).eq('id',current.id).is('receipt_path',null);
    q = (current.payment_status == null || current.payment_status === '') ? q.is('payment_status', null) : q.eq('payment_status', current.payment_status);
    q = (current.order_status == null || current.order_status === '') ? q.is('order_status', null) : q.eq('order_status', current.order_status);
    const result = await q.select('id');
    if (result.error || !result.data?.length) expiryFailures.push(current.code);
    else {current.order_status='محذوف';current.owner_note=EXPIRY_REASON;}
  }
  const data = (rawData || []).map(orderForDisplay);
  if (error) return `${topbar('الطلبات', '', { owner: true })}<div class="screen"><div class="note red">${esc(error.message)}</div><button class="ghost" data-logout>خروج</button></div>`;
  const f = state.ofilter || 'all';
  const act = data.filter(o => o.order_status !== 'محذوف');
  const rows = (f === 'محذوف' ? data.filter(o => o.order_status === 'محذوف') : act).filter(o => f === 'all' || f === 'محذوف' || (f === 'verify' ? o.receipt_path && o.payment_status === 'تحت الإجراء' : o.order_status === f || (f === 'warn' && o.expired_warning)));
  return `${topbar('الطلبات', '', { owner: true })}<div class="screen">
    <div class="chips">${[['all', 'الكل'], ['verify', 'إيصال للتحقق'], ['تحت الإجراء', 'تحت الإجراء'], ['تمام', 'تم الدفع'], ['مرفوض', 'مرفوض'], ['warn', 'تحذير ١٢ ساعة'], ['محذوف', 'أرشيف المحذوفات']].map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-of="${k}">${t}</button>`).join('')}</div>
    <div class="card"><b>تصفح التطبيق كمالك</b><div class="chips" style="margin-top:8px"><a class="chip" href="#/">الرئيسية</a><a class="chip" href="#/visas">التأشيرات</a><a class="chip" href="#/albania">ألبانيا</a><a class="chip" href="#/flights">الطيران</a><a class="chip" href="#/stats">الإحصائيات</a><a class="chip" href="#/support">الدعم</a><a class="chip" href="#/track">تتبع طلب</a></div></div>
    <a class="card" style="display:block;font-weight:800" href="#/owner/chats">💬 الدردشة المباشرة</a>
    <a class="card" style="display:block;font-weight:800" href="#/owner/site">⚙️ تعديل الموقع: الدول والأسعار والصور</a>
    ${expiryFailures.length ? `<div class="note red">${LANG==='en'?'Cancellation could not be saved for: ':'تعذر حفظ إلغاء الطلبات: '}${expiryFailures.map(esc).join(', ')}</div>` : ''}
    ${rows.map(o => { const unpaid24 = false; return `<a class="card" style="display:block" href="#/owner/order/${o.id}"><div class="orow"><div><div class="dname">${esc(o.applicant?.name || '—')} · ${esc(o.destination_ar || 'طيران')}</div><div class="muted">${o.code} · ${new Date(o.created_at).toLocaleString('ar-EG')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      <div class="muted" style="margin-top:6px">${o.type === 'flight' ? 'طلب طيران · ' : ''}الدفع: <b>${esc(o.payment_status)}</b>${o.receipt_path ? ' · إيصال مرفوع' : ' · بدون إيصال'}</div>${cancellationNote(o)}${warningNote(o)}</a>`; }).join('') || '<div class="card muted" style="text-align:center">لا توجد طلبات</div>'}
    <button class="ghost" data-logout>تسجيل الخروج</button></div>`;
}
async function signed(path) { const { data } = await sb.storage.from('docs').createSignedUrl(path, 600); return data?.signedUrl; }
async function vOwnerOrder(id) {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  const { data: rawOrder, error } = await sb.from('orders').select('*').eq('id', id).single();
  const o = orderForDisplay(rawOrder);
  if (error || !o) return `${topbar('الطلب', '', { owner: true })}<div class="screen"><div class="note red">${esc(error?.message || 'غير موجود')}</div></div>`;
  const a = o.applicant || {};
  const docs = await Promise.all((o.docs || []).map(async d => ({ ...d, url: await signed(d.path) })));
  const rurl = o.receipt_path ? await signed(o.receipt_path) : null;
  const isImg = p => /\.(jpe?g|png|webp|gif)$/i.test(p || '');
  const kv = (k, v) => v ? `<div class="kv"><span class="k">${k}</span><span class="v" style="direction:auto;text-align:right">${esc(v)}</span></div>` : '';
  const seg = (field, cur) => `<div class="seg" data-field="${field}">${ST.map(x => `<button class="${stCls(x)} ${x === cur ? 'on' : ''}" data-val="${x}">${SL(x)}</button>`).join('')}</div>`;
  return `${topbar('طلب ' + o.code, esc(o.destination_ar || 'طيران'), { owner: true })}<div class="screen" data-id="${o.id}">
    ${cancellationNote(o)}<div class="card"><b>بيانات العميل</b>${kv('الاسم', a.name)}${kv('نوع النشاط', a.activity)}${kv('تاريخ السفر', a.travel_from ? a.travel_from + ' ← ' + a.travel_to : '')}${kv('الموبايل', a.phone)}${kv('رقم الطوارئ', a.emergency_phone)}${kv('ملاحظات العميل', a.notes)}${kv('البريد', a.email)}${kv('الجنسية', o.nationality)}${kv('رقم الجواز', a.passport_no)}${kv('تاريخ الميلاد', a.birth)}${kv('موعد السفر', a.travel_date)}${kv('المنتج', a.product_title)}${kv('من', a.from)}${kv('إلى', a.to)}${kv('ذهاب', a.date)}${kv('عودة', a.return)}${kv('مسافرين', a.travelers)}${kv('ملاحظات', a.notes)}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <a class="ghost" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}">واتساب العميل</a>
      <a class="ghost" style="color:#0B3EDF;border-color:#0B3EDF" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}?text=${encodeURIComponent('تم تقديم طلبك، رقم طلبك: ' + o.code)}">أرسل تأكيد الطلب</a>
      ${o.payment_status !== 'تمام' ? `<a class="ghost" style="color:#C62828;border-color:#C62828" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}?text=${encodeURIComponent(warnText(o.code))}">إرسال تنبيه ١٢ ساعة</a>` : ''}
    <div class="card"><b>المستندات</b>${docs.length ? docs.map(d => `<div style="margin-top:8px"><div class="muted">${esc(d.name)}</div>${d.url ? (isImg(d.path) ? `<a href="${d.url}" target="_blank" rel="noopener"><img class="imgprev" src="${d.url}"></a>` : `<a class="ghost" href="${d.url}" target="_blank" rel="noopener">فتح الملف</a>`) : ''}</div>`).join('') : '<div class="muted">لا توجد مستندات</div>'}</div>
    <div class="card"><b>الدفع</b>${kv('الوسيلة', { bank: 'تحويل بنكي', vodafone: 'فودافون كاش', instapay: 'إنستا باي' }[o.pay_method])}
      ${rurl ? (isImg(o.receipt_path) ? `<a href="${rurl}" target="_blank" rel="noopener"><img class="imgprev" src="${rurl}"></a>` : `<a class="ghost" href="${rurl}" target="_blank" rel="noopener">فتح الإيصال</a>`) : '<div class="note">العميل لم يرفع إيصال بعد</div>'}
      <label class="f" style="margin-top:12px"><span>${RETAIL_EUR[o.destination_en] != null ? 'المبلغ باليورو' : 'المبلغ بالدولار'} ${a.price_text ? '(الطلب بسعر ' + esc(a.price_text) + ')' : '(سعر الطلب يتحدد من هنا)'}</span><input class="in ltr" id="price" type="number" step="0.01" value="${RETAIL_EUR[o.destination_en] != null ? '' : (o.price_usd ?? '')}" ${RETAIL_EUR[o.destination_en] != null ? 'disabled' : ''}></label>
      <div class="muted">حالة الدفع</div>${seg('payment_status', o.payment_status)}
      <div class="small">لا تختار "تم الدفع" إلا بعد التأكد من وصول التحويل.</div></div>
    <div class="card"><b>حالة الطلب</b>${seg('order_status', o.order_status)}
      <label class="f"><span>ملاحظة تظهر للعميل</span><textarea class="in" id="onote" rows="2">${esc(o.owner_note || '')}</textarea></label>
      <button class="bigbtn" id="osave">حفظ</button></div>
    ${o.order_status === 'محذوف' ? `<div class="note">هذا الطلب في أرشيف المحذوفات. العميل لم يتم إخطاره.</div><button class="ghost" id="orestore" style="color:#0B3EDF;border-color:#0B3EDF">استعادة الطلب من الأرشيف</button><button class="ghost" id="odelp" data-paths="${esc(JSON.stringify([...(o.docs||[]).map(d=>d.path),o.receipt_path].filter(Boolean)))}" style="color:#C62828;border-color:#C62828;margin-top:8px">حذف نهائي من الأرشيف</button>` : `<button class="ghost" id="odel" style="color:#C62828;border-color:#C62828">حذف الطلب (نقل إلى أرشيف المحذوفات)</button>`}</div>`;
}

/* ---------- anonymous visit counter (random id, no personal data) ---------- */
function logVisit(page) {
  try {
    let sid = localStorage.getItem('gm_sid');
    if (!sid) { sid = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, '').slice(0, 20); localStorage.setItem('gm_sid', sid); }
    sb.rpc('log_visit', { p_sid: sid, p_path: page }).then(() => {}, () => {});
  } catch (e) {}
}
async function visitStats() {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data } = await sb.from('visits').select('ts,sid,path').gte('ts', since).order('ts', { ascending: false }).limit(20000);
  const v = data || [];
  const day = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  const today = day(Date.now());
  const days = {}; v.forEach(r => { const d = day(r.ts); (days[d] ||= { views: 0, sids: new Set() }).views++; days[d].sids.add(r.sid); });
  const pages = {}; v.forEach(r => { pages[r.path] = (pages[r.path] || 0) + 1; });
  const t = days[today] || { views: 0, sids: new Set() };
  const names = { home: 'الرئيسية', visas: 'التأشيرات', albania: 'ألبانيا', dest: 'صفحة وجهة', apply: 'تقديم', pay: 'الدفع', track: 'تتبع', orders: 'طلباتي', flights: 'الطيران', support: 'الدعم', stats: 'الإحصائيات' };
  const rows = Object.entries(days).sort((x, y) => y[0].localeCompare(x[0])).slice(0, 7);
  const top = Object.entries(pages).sort((x, y) => y[1] - x[1]).slice(0, 6);
  return `<div class="card"><b>الزوار (آخر 30 يوم)</b>
    <div class="kv"><span class="k">زوار اليوم</span><span class="v">${t.sids.size}</span></div>
    <div class="kv"><span class="k">مشاهدات اليوم</span><span class="v">${t.views}</span></div>
    <div class="kv"><span class="k">زوار مختلفين (30 يوم)</span><span class="v">${new Set(v.map(r => r.sid)).size}</span></div>
    <div class="kv"><span class="k">إجمالي المشاهدات (30 يوم)</span><span class="v">${v.length}</span></div>
    <div class="muted" style="margin-top:8px">آخر 7 أيام (زوار / مشاهدات)</div>
    ${rows.map(([d, x]) => `<div class="kv"><span class="k">${d}</span><span class="v">${x.sids.size} / ${x.views}</span></div>`).join('') || '<div class="small">لا توجد بيانات بعد</div>'}
    <div class="muted" style="margin-top:8px">أكثر الصفحات زيارة</div>
    ${top.map(([p, n]) => `<div class="kv"><span class="k">${names[p] || p}</span><span class="v">${n}</span></div>`).join('')}
    <div class="small">إحصاء مجهول: رقم عشوائي لكل متصفح، بدون أسماء أو أرقام هواتف أو عناوين.</div></div>`;
}

/* I18N START */

let LANG = ls.get('gm_lang') || 'ar';
let I18N_DYN = {}, I18N_ALL = null, I18N_KEYS = [];
function i18nRebuild() {
  I18N_DYN = {};
  try { for (const en in CAT.dests) { const i = CAT.dests[en]; if (i && i.ar) I18N_DYN[i.ar] = en; } } catch { }
  I18N_ALL = Object.assign({}, I18N_DYN, I18N_DICT);
  try { const LL = (STATS && STATS.lists) || {}; for (const n in LL) for (const k in LL[n]) { const R = LL[n][k]; if (!Array.isArray(R)) continue; for (const r of R) if (r[1] && /[؀-ۿ]/.test(r[1]) && !/[؀-ۿ]/.test(r[0])) I18N_ALL[r[1]] = r[0]; } } catch { }
  I18N_KEYS = Object.keys(Object.assign({}, I18N_DYN, I18N_DICT)).filter(k => k.trim().length > 2).sort((a, b) => b.length - a.length);
}
const I18N_RE = [
  [/^من \$([0-9]+) إلى \$([0-9]+)$/, m => 'From $' + m[1] + ' to $' + m[2]],
  [/^تأشيرة (.+)$/, m => (I18N_ALL[m[1]] || m[1]) + ' visa'],
  [/^دعوة (.+)$/, m => (I18N_ALL[m[1]] || m[1]) + ' invitation'],
  [/^([0-9]+) وجهة بجواز (.+)$/, m => m[1] + ' destinations for ' + (I18N_ALL[m[2]] || m[2]) + ' passport'],
  [/^مطار (.+)$/, m => m[1] + ' Airport']
];
function T(t) {
  if (LANG !== 'en' || !t) return t;
  const tr = t.trim();
  if (!tr || !/[؀-ۿ]/.test(tr)) return t;
  if (I18N_ALL[tr]) return t.replace(tr, I18N_ALL[tr]);
  for (const [re, fn] of I18N_RE) { const m = tr.match(re); if (m) return t.replace(tr, fn(m)); }
  let out = t;
  for (const k of I18N_KEYS) if (out.includes(k)) out = out.split(k).join(I18N_ALL[k]);
  return out;
}
let i18nBusy = false;
function applyLang() {
  const en = LANG === 'en';
  document.documentElement.lang = en ? 'en' : 'ar';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  if (!en) return;
  if (!I18N_ALL) i18nRebuild();
  i18nBusy = true;
  try {
    document.title = T(document.title);
    const skip = new Set(['SCRIPT', 'STYLE']);
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n; while ((n = w.nextNode())) { if (!skip.has(n.parentElement && n.parentElement.tagName)) nodes.push(n); }
    for (const nd of nodes) { const v = nd.textContent, nv = T(v); if (nv !== v) nd.textContent = nv; }
    document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e => {
      for (const a of ['placeholder', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { const nv = T(v); if (nv !== v) e.setAttribute(a, nv); } }
    });
  } finally { i18nBusy = false; }
}
const i18nObs = new MutationObserver(() => { mountLang(); if (LANG === 'en' && !i18nBusy) applyLang(); });
let LANGBTN = null;
function i18nInit() {
  if (document.getElementById('langbtn')) return;
  const b = document.createElement('button');
  b.id = 'langbtn'; b.type = 'button'; b.dir = 'ltr';
  b.textContent = 'لغة عربي / English';
  b.setAttribute('style', 'position:static!important;inset:auto!important;display:block;width:max-content;margin:6px auto 0;padding:3px 11px!important;font-size:10.5px!important;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.32);box-shadow:none;opacity:1!important;font-weight:700');
  b.addEventListener('click', () => { LANG = LANG === 'ar' ? 'en' : 'ar'; ls.set('gm_lang', LANG); route(); });
  LANGBTN = b;
  document.body.appendChild(b);
  mountLang();
  i18nObs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
function mountLang() {
  const b = LANGBTN || document.getElementById('langbtn'); if (!b) return;
  LANGBTN = b;
  const hdr = document.querySelector('.hdr'); if (!hdr) return;
  let sub = hdr.querySelector('.hdr-sub');
  if (!sub) { sub = document.createElement('div'); sub.className = 'hdr-sub'; hdr.appendChild(sub); }
  if (b.parentElement !== sub) sub.appendChild(b);
}
/* I18N END */
/* ---------- router ---------- */
let recoveryMode = false;
sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') { recoveryMode = true; route(); } });
function vRecovery(msg) {
  return `<div class="hdr"><div class="toprow"><span class="icobtn" style="opacity:0"></span><div class="hdr-title">تعيين كلمة مرور جديدة</div><span class="icobtn" style="opacity:0"></span></div></div><div class="screen"><form id="frecover"><label class="f"><span>كلمة المرور الجديدة</span><input class="in ltr" name="pw" type="password" minlength="8" required autocomplete="new-password"></label><label class="f"><span>تأكيد كلمة المرور</span><input class="in ltr" name="pw2" type="password" minlength="8" required autocomplete="new-password"></label>${msg ? `<div class="note red">${esc(msg)}</div>` : ''}<button class="bigbtn" type="submit">حفظ كلمة المرور</button></form></div>`;
}
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'frecover') return;
  e.preventDefault();
  const f = e.target; const pw = f.pw.value, pw2 = f.pw2.value;
  const show = (m) => { $app.innerHTML = vRecovery(m); applyLang(); };
  if (pw.length < 8) { show('كلمة المرور يجب ألا تقل عن 8 أحرف'); return; }
  if (pw !== pw2) { show('كلمتا المرور غير متطابقتين'); return; }
  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) { show('تعذر الحفظ: ' + error.message); return; }
  recoveryMode = false; toast('تم حفظ كلمة المرور'); location.hash = '#/owner'; route();
});

let rendering = 0;
async function route() {
  if (!DATA_READY && LOAD_P) { try { await LOAD_P; } catch (e) { } }
  const my = ++rendering;
  if (recoveryMode) { $app.className = ''; $app.innerHTML = vRecovery(); applyLang(); return; }
  const h = location.hash.replace(/^#\/?/, '');
  const [a, b, c] = h.split('/').map(decodeURIComponent);
  $app.className = a === 'owner' ? 'owner' : '';
  if (a !== 'owner') logVisit(a || 'home');
  let html;
  try {
    if (!a) html = vHome();
    else if (a === 'visas') html = vVisas();
    else if (a === 'albania') html = vAlbania();
    else if (a === 'investor') html = vInvestor();
    else if (a === 'where') html = vWhere();
    else if (a === 'dest') html = vDest(b);
    else if (a === 'apply') html = vApply(b, c);
    else if (a === 'pay') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vPay(b); }
    else if (a === 'eu') html = vEU();
    else if (a === 'exh') html = vExh();
    else if (a === 'track') html = vTrack();
    else if (a === 'orders') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOrders(); }
    else if (a === 'trips') html = vTrips();
    else if (a === 'flights') html = vFlights();
    else if (a === 'about') html = vAbout();
    else if (a === 'privacy') html = vPrivacy();
    else if (a === 'support') html = vSupport();
    else if (a === 'stats') html = vVisas();
    else if (a === 'cat') html = vCat(b);
    else if (a === 'owner' && !b) html = (await ownerSession()) ? await vOwnerList() : await vOwnerLogin();
    else if (a === 'owner' && b === 'orders') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerList(); }
    else if (a === 'owner' && b === 'chats') { const s0 = await ownerSession(); if (!s0) { OWNER_RETURN = location.hash; html = await vOwnerLogin(); } else { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerChats(); } }
    else if (a === 'owner' && b === 'chat') { const s1 = await ownerSession(); if (!s1) { OWNER_RETURN = location.hash; html = await vOwnerLogin(); } else { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerChat(c); } }
    else if (a === 'owner' && b === 'site') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerSite(); }
    else if (a === 'owner' && b === 'order') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerOrder(c); }
    else html = vHome();
  } catch (e) { html = `<div class="screen"><div class="note red">حدث خطأ: ${esc(e.message)}</div><a class="ghost" href="#/">الرئيسية</a></div>`; }
  if (my !== rendering) return;
  $app.innerHTML = html;
  if (OV.images && OV.images.logo) $app.querySelectorAll('img[src="logo.png"]').forEach(i => { i.src = OV.images.logo; });
  applyLang();
  if (a !== 'owner') { try { const sess = await ownerSession(); if (sess && my === rendering) $app.insertAdjacentHTML('afterbegin', '<a href="#/owner/orders" style="display:block;background:#0B3EDF;color:#fff;text-align:center;padding:8px;font-weight:700;font-size:13px;position:sticky;top:0;z-index:50">لوحة المالك · العودة للطلبات</a>'); } catch { } }
  if (!['visas', 'dest'].includes(a) || true) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-nat],[data-copy],[data-method],[data-logout],[data-of],.seg button,#osave,#odel,#odelp,#orestore,#subrcpt,#prev');
  if (!t) return;
  if (t.dataset.nat) { state.nat = t.dataset.nat; ls.set('gm_nat', state.nat); route(); }
  else if (t.dataset.copy) { try { await navigator.clipboard.writeText(t.dataset.copy); toast('تم النسخ'); } catch { toast(t.dataset.copy); } }
  else if (t.dataset.method) { state.method = t.dataset.method; route(); }
  else if (t.dataset.logout !== undefined) { await sb.auth.signOut(); location.hash = '#/owner'; route(); }
  else if (t.dataset.of) { state.ofilter = t.dataset.of; route(); }
  else if (t.closest('.seg')) { const seg = t.closest('.seg'); seg.querySelectorAll('button').forEach(b => b.classList.remove('on')); t.classList.add('on'); }
  else if (t.id === 'osave') {
    const root = document.querySelector('[data-id]'); const get = f => root.querySelector(`.seg[data-field=${f}] button.on`)?.dataset.val;
    const price = document.getElementById('price').value;
    const upd = { order_status: get('order_status'), payment_status: get('payment_status'), owner_note: document.getElementById('onote').value || null, price_usd: price === '' ? null : Number(price), updated_at: new Date().toISOString() };
    if (document.getElementById('price').disabled) delete upd.price_usd;
    if (!upd.order_status) delete upd.order_status;
    if (!upd.payment_status) delete upd.payment_status;
    const { error } = await sb.from('orders').update(upd).eq('id', root.dataset.id);
    toast(error ? 'تعذر الحفظ: ' + error.message : 'تم الحفظ');
  } else if (t.id === 'odel') {
    if (!confirm('نقل الطلب إلى أرشيف المحذوفات؟ تقدر تستعيده أو تحذفه نهائيًا من الأرشيف.')) return;
    const root = document.querySelector('[data-id]');
    const { error } = await sb.from('orders').update({ order_status: 'محذوف', updated_at: new Date().toISOString() }).eq('id', root.dataset.id);
    if (error) return toast('تعذر النقل: ' + error.message);
    toast('تم نقل الطلب إلى أرشيف المحذوفات'); location.hash = '#/owner/orders'; route();
  } else if (t.id === 'orestore') {
    const root = document.querySelector('[data-id]');
    const { error } = await sb.from('orders').update({ order_status: 'تحت الإجراء', updated_at: new Date().toISOString() }).eq('id', root.dataset.id);
    if (error) return toast('تعذرت الاستعادة: ' + error.message);
    toast('تمت استعادة الطلب'); route();
  } else if (t.id === 'odelp') {
    if (!confirm('حذف نهائي مع المستندات؟ لا يمكن التراجع.')) return;
    const root = document.querySelector('[data-id]'); let paths = []; try { paths = JSON.parse(t.dataset.paths || '[]'); } catch { }
    if (paths.length) await sb.storage.from('docs').remove(paths);
    const { error } = await sb.from('orders').delete().eq('id', root.dataset.id);
    if (error) return toast('تعذر الحذف: ' + error.message);
    toast('تم الحذف نهائيًا'); location.hash = '#/owner/orders'; route();
  } else if (t.id === 'subrcpt') {
    const root = document.querySelector('[data-code]'); const f = document.getElementById('rcpt').files[0];
    if (!f) return toast('اختر صورة الإيصال أولًا');
    t.disabled = true; t.textContent = 'جارٍ الرفع…';
    try {
      const path = await upload(f, 'receipts/' + root.dataset.code, 'receipt');
      const method = state.method || 'bank';
      const { data, error } = await sb.rpc('submit_receipt', { p_code: root.dataset.code, p_phone: root.dataset.phone, p_method: method, p_path: path });
      if (error || !data) throw new Error(error?.message || 'تعذر ربط الإيصال بالطلب');
      toast('تم إرسال الإيصال. جوميا هتراجع التحويل وتأكد الدفع'); route();
    } catch (err) { toast(err.message); t.disabled = false; t.textContent = 'إرسال الإيصال'; }
  } else if (t.id === 'prev') { draft.step = 1; route(); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { state.q = e.target.value; const pos = e.target.selectionStart; route().then?.(() => { }); setTimeout(() => { const q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }, 0); } });
document.addEventListener('change', e => {
  if (e.target.id === 'rcpt') document.getElementById('rcpt-ok').textContent = e.target.files[0] ? '✓ ' + e.target.files[0].name : '';
  if (e.target.matches('input[type=file][data-k]')) { const k = e.target.dataset.k, f = e.target.files[0]; draft.files[k] = f || undefined; document.getElementById('ok-' + k).textContent = f ? '✓ ' + f.name : ''; }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, fd = Object.fromEntries(new FormData(f));
  if (f.id === 'f1') {
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast('رقم الموبايل غير صحيح');
    if (fd.activity !== undefined && fd.activity.split(/[\n,،]+/).map(x => x.trim()).filter(Boolean).length > 3) return toast('اكتب 3 أنشطة كحد أقصى');
    Object.assign(draft.data, fd); draft.step = 2; route();
  } else if (f.id === 'f2') {
    const p = productFor(draft.kind, draft.en);
    const missing = p.docs.filter(([k, , req]) => req && !draft.files[k]);
    if (missing.length) return toast('ارفع: ' + missing.map(m => m[1]).join('، '));
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = 'جارٍ الرفع…';
    try {
      const folder = 'orders/' + rid();
      const docs = [];
      for (const [k, t] of p.docs) if (draft.files[k]) docs.push({ name: t, path: await upload(draft.files[k], folder, k) });
      const d = draft.data;
      const payload = { type: 'visa', destination_en: p.dest_en, destination_ar: p.dest_ar, nationality: d.nationality, visa_kind: p.visa_kind, price_usd: p.usd ?? '',
        applicant: { name: d.name, phone: d.phone, emergency_phone: d.emergency_phone || '', email: d.email || '', notes: d.notes || '', activity: d.activity || '', product_title: p.title, price_text: p.usd == null ? p.ptext : '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, d.phone);
      draft.key = null; state.method = null;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'إرسال الطلب والانتقال للدفع'; }
  } else if (f.id === 'finv') {
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast('رقم الواتساب غير صحيح');
    if (!draft.files.passport) return toast('ارفع صورة الجواز');
    if (fd.travel_from < minTravel()) return toast(travelHint());
    if (fd.travel_to < fd.travel_from) return toast('تاريخ السفر (إلى) قبل (من)');
    const p = productFor('inv'), btn = document.getElementById('send'); btn.disabled = true; btn.textContent = 'جارٍ الرفع…';
    try {
      const folder = 'orders/' + rid();
      const docs = [{ name: 'صورة الجواز', path: await upload(draft.files.passport, folder, 'passport') }];
      const payload = { type: 'visa', destination_en: p.dest_en, destination_ar: p.dest_ar, nationality: state.nat, visa_kind: p.visa_kind, price_usd: p.usd ?? '',
        applicant: { name: '', phone: fd.phone, email: fd.email || '', travel_from: fd.travel_from, travel_to: fd.travel_to, product_title: p.title, price_text: '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone);
      draft.key = null; state.method = null;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'إرسال الطلب والانتقال للدفع'; }
  } else if (f.id === 'feu') {
    const file = draft.files.eupass, en = LANG === 'en';
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast(en ? 'Invalid WhatsApp number' : 'رقم الواتساب غير صحيح');
    if (!file) return toast(en ? 'Upload the passport photo' : 'ارفع صورة الجواز');
    if (fd.mto < fd.mfrom) return toast(en ? 'Latest month is before the earliest month' : 'آخر شهر قبل أول شهر');
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = '…';
    try {
      const folder = 'orders/' + rid();
      const docs = [{ name: 'صورة الجواز', path: await upload(file, folder, 'passport') }];
      const typeAr = { business: 'بيزنس', tourism: 'سياحة', family: 'عائلة' }[fd.atype] || fd.atype;
      const cityAr = fd.city === 'Alexandria' ? 'الإسكندرية' : 'القاهرة';
      const notes = 'سفارة: ' + fd.embassy + ' | المكان: ' + cityAr + ' | من شهر: ' + fd.mfrom + ' | إلى شهر: ' + fd.mto + ' | نوع الموعد: ' + typeAr;
      const payload = { type: 'visa', destination_en: 'Schengen (EU) appointment', destination_ar: 'حجز مواعيد الاتحاد الأوروبي', nationality: state.nat, visa_kind: 'eu_appt', price_usd: '',
        applicant: { name: '', phone: fd.phone, email: fd.email || '', notes, product_title: 'حجز مواعيد الاتحاد الأوروبي - ' + fd.embassy, price_text: '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone); delete draft.files.eupass;
      const scr = f.closest('.screen') || f.parentElement;
      scr.innerHTML = `<div class="card" style="text-align:center"><div class="dname" style="font-size:16px;line-height:1.6">${en ? 'Request received' : 'تم استلام طلبك'}</div><div class="muted" style="margin-top:8px;line-height:1.8">${en ? 'We will reply on WhatsApp with the available appointment and its price.' : 'هنرد عليك على واتساب بالموعد المتاح وسعره.'}</div><div class="muted" style="margin-top:6px;font-size:12px">${en ? 'Reference: ' : 'رقم الطلب: '}${esc(data.code)}</div><a class="sbtn" style="display:inline-block;margin-top:14px" target="_blank" rel="noopener" href="https://wa.me/${WA}">${en ? 'Message us on WhatsApp' : 'كلمنا على واتساب'}</a></div>`;
      window.scrollTo(0, 0);
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = en ? 'Submit appointment request' : 'إرسال طلب الموعد'; }
  } else if (f.id === 'fexh') {
    const file = draft.files.exhpass, en = LANG === 'en';
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast(en ? 'Invalid WhatsApp number' : 'رقم الواتساب غير صحيح');
    if (!file) return toast(en ? 'Upload the passport photo' : 'ارفع صورة الجواز');
    if (fd.travel_from < minTravel()) return toast(travelHint());
    if (fd.travel_to < fd.travel_from) return toast(en ? 'Travel date (to) is before (from)' : 'تاريخ السفر (إلى) قبل (من)');
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = '…';
    try {
      const folder = 'orders/' + rid();
      const docs = [{ name: 'صورة الجواز', path: await upload(file, folder, 'passport') }];
      const payload = { type: 'visa', destination_en: 'Invitation: ' + fd.country, destination_ar: 'دعوة ' + fd.etype + ' - ' + fd.country, nationality: state.nat, visa_kind: 'exh_inv', price_usd: EXH_USD,
        applicant: { name: '', phone: fd.phone, emergency_phone: fd.emergency_phone, email: fd.email || '', notes: 'الدولة: ' + fd.country + ' | النوع: ' + fd.etype + ' | تاريخ السفر: ' + fd.travel_from + ' ← ' + fd.travel_to, travel_from: fd.travel_from, travel_to: fd.travel_to, product_title: 'دعوة ' + fd.etype + ' - ' + fd.country, price_text: '$' + EXH_USD }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone); delete draft.files.exhpass;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = en ? 'Submit request' : 'إرسال الطلب'; }
  } else if (f.id === 'ftrack') {
    const { data } = await sb.rpc('get_order', { p_code: fd.code, p_phone: fd.phone });
    if (!data) return toast('لم نجد طلبًا بهذه البيانات');
    saveLocal(data.code, fd.phone); location.hash = '#/pay/' + data.code;
  } else if (f.id === 'fbook') {
    if (!fd.bfrom || !fd.bto || !fd.date || !fd.phone) return toast('املأ كل الحقول المطلوبة');
    const from = flLookup(FL_FROM, fd.bfrom) || flLookup(FL_TO, fd.bfrom), to = flLookup(FL_TO, fd.bto) || flLookup(FL_FROM, fd.bto);
    const fTxt = from ? `${from[0]} - ${from[1]} (${from[2]})` : fd.bfrom, tTxt = to ? `${to[0]} - ${to[1]} (${to[2]})` : fd.bto;
    const msg = `✈️ *طلب حجز طيران - جوميا ترافيل*\n\nمن: ${fTxt}\nإلى: ${tTxt}\nتاريخ الذهاب: ${fd.date}\nتاريخ العودة: ${fd.return || '-'}\nرقم التواصل: ${fd.phone}\n\nFlight booking request - Gomia Travel app`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank');
  } else if (f.id === 'fflight') {
    const from = flLookup(FL_FROM, fd.from) || flLookup(FL_TO, fd.from), to = flLookup(FL_TO, fd.to) || flLookup(FL_FROM, fd.to);
    if (!from || !to) return toast('اختر المدينة أو الدولة من القائمة');
    window.__fl = { f: { ar: from[0], en: from[1], c: from[2] }, t: { ar: to[0], en: to[1], c: to[2] }, date: fd.date, ret: fd.return || '', travelers: +fd.travelers || 1 };
    await route(); loadFlightPrices();
  } else if (f.id === 'flogin') {
    const { error } = await sb.auth.signInWithPassword({ email: fd.email, password: fd.password });
    if (error) { $app.innerHTML = await vOwnerLogin('بيانات الدخول غير صحيحة'); return; }
    location.hash = OWNER_RETURN || '#/owner/orders'; OWNER_RETURN = ''; route();
  }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
(async () => {
  const m = location.href.match(/[#&?]access_token=([^&]+)[^]*?refresh_token=([^&]+)/); const isRec = /type=recovery/.test(location.href);
  if (m && isRec) {
    try { const { error } = await sb.auth.setSession({ access_token: decodeURIComponent(m[1]), refresh_token: decodeURIComponent(m[2]) }); if (!error) { recoveryMode = true; history.replaceState(null, '', location.pathname + '#/owner'); } } catch (e) { }
  }
})().then(() => { try { route(); } catch (e) { } });
i18nInit(); LOAD_P = load(); LOAD_P.then(() => { DATA_READY = true; i18nRebuild(); route(); }).catch(e => { DATA_READY = true; $app.innerHTML = `<div class="screen"><div class="note red">تعذر تحميل البيانات: ${esc(e.message)}</div></div>`; });

document.addEventListener('input', e => {
  const n = e.target && e.target.name;
  if (n !== 'to' && n !== 'from') return;
  const el = document.getElementById(n === 'to' ? 'flcode' : 'flcodef'); if (!el) return;
  const m = flLookup(n === 'to' ? FL_TO : FL_FROM, e.target.value) || flLookup(n === 'to' ? FL_FROM : FL_TO, e.target.value);
  el.textContent = m ? 'مطار ' + m[1] + ' (' + m[2] + ')' : '';
});

/* ---------- live chat ---------- */
const ctr = (a, e) => (LANG === 'en' ? e : a);
const CHAT = { open: false, timer: null, last: 0, sid: null, tok: null };
try { const cs = JSON.parse(localStorage.getItem('gomia_chat') || 'null'); if (cs) { CHAT.sid = cs.sid; CHAT.tok = cs.tok; } } catch (_) {}
const chatTime = t => { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (_) { return ''; } };
function chatMsgsHtml(list, mine) {
  return list.map(m => `<div style="display:flex;justify-content:${m.sender === mine ? 'flex-end' : 'flex-start'};margin:4px 0"><div style="max-width:80%;padding:7px 10px;border-radius:12px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word;${m.sender === mine ? 'background:#071644;color:#fff' : 'background:#EEF1FA;color:#071644'}">${esc(m.body)}<div style="font-size:10px;opacity:.6;margin-top:2px">${chatTime(m.at || m.created_at)}</div></div></div>`).join('');
}
function chatMount() {
  let b = document.getElementById('chatfab');
  if (!b) {
    b = document.createElement('button'); b.id = 'chatfab'; b.type = 'button'; b.setAttribute('data-chat', '1');
    b.style.cssText = 'position:fixed;right:14px;left:auto;bottom:calc(84px + env(safe-area-inset-bottom,0px));top:auto;max-width:calc(100vw - 28px);white-space:nowrap;box-sizing:border-box;z-index:60;background:#F5B301;color:#071644;border:0;border-radius:18px;padding:5px 8px;font-weight:800;font-size:11px;font-family:inherit;box-shadow:0 3px 10px rgba(0,0,0,.35);display:flex;align-items:center;gap:4px;cursor:pointer';
    document.body.appendChild(b);
    const p = document.createElement('div'); p.id = 'chatbox';
    p.style.cssText = 'position:fixed;right:8px;bottom:calc(124px + env(safe-area-inset-bottom,0px));width:min(340px,calc(100vw - 16px));height:min(440px,62vh);z-index:61;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.4);display:none;flex-direction:column;overflow:hidden;color:#071644';
    document.body.appendChild(p);
  }
  const own = location.hash.startsWith('#/owner');
  b.style.display = own ? 'none' : 'flex';
  b.innerHTML = '<span style="font-size:12px">💬</span><span>' + ctr('دردشة مباشرة', 'Live chat') + '</span>';
  if (own) { CHAT.open = false; document.getElementById('chatbox').style.display = 'none'; clearInterval(CHAT.timer); }
}
function chatToggle(force) {
  CHAT.open = force === undefined ? !CHAT.open : force;
  const p = document.getElementById('chatbox'); if (!p) return;
  p.style.display = CHAT.open ? 'flex' : 'none';
  clearInterval(CHAT.timer);
  if (CHAT.open) { chatRender(); if (CHAT.sid) { CHAT.last = 0; chatPoll(); CHAT.timer = setInterval(chatPoll, 4000); } }
}
function chatRender() {
  const p = document.getElementById('chatbox'); if (!p) return;
  const head = `<div style="background:#071644;color:#fff;padding:10px 12px;display:flex;align-items:center;justify-content:space-between"><div><div style="font-weight:800;font-size:15px">${ctr('دردشة مباشرة', 'Live chat')}</div><div style="font-size:12px;color:#8FE0A8"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#2ECC71;margin-inline-end:5px"></span>${ctr('نحن متاحون الآن', 'We are available now')}</div></div><button type="button" data-chatclose="1" style="background:none;border:0;color:#fff;font-size:20px;cursor:pointer">×</button></div>`;
  if (!CHAT.sid) {
    p.innerHTML = head + `<form id="chatstart" style="padding:12px;display:flex;flex-direction:column;gap:8px;overflow:auto"><div style="font-size:13px">${ctr('اكتب رسالتك وهنرد عليك في أقرب وقت.', 'Write your message and we will reply as soon as possible.')}</div><input class="in" name="name" placeholder="${ctr('الاسم', 'Name')}" maxlength="60" required><input class="in ltr" name="phone" type="tel" placeholder="${ctr('رقم الواتساب (اختياري)', 'WhatsApp number (optional)')}" maxlength="30"><textarea class="in" name="msg" rows="3" placeholder="${ctr('رسالتك', 'Your message')}" maxlength="1000" required></textarea><button class="bigbtn" type="submit">${ctr('ابدأ الدردشة', 'Start chat')}</button></form>`;
  } else {
    p.innerHTML = head + `<div id="chatlist" style="flex:1;overflow:auto;padding:8px 10px"></div><form id="chatsend" style="display:flex;gap:6px;padding:8px;border-top:1px solid #E3E7F3"><input class="in" name="msg" placeholder="${ctr('اكتب رسالة', 'Type a message')}" maxlength="1000" autocomplete="off" required style="flex:1"><button class="bigbtn" type="submit" style="width:auto;padding:0 14px;margin:0">${ctr('إرسال', 'Send')}</button></form>`;
  }
}
async function chatPoll() {
  if (!CHAT.sid) return;
  const { data } = await sb.rpc('chat_get', { p_id: CHAT.sid, p_token: CHAT.tok, p_after: CHAT.last });
  const l = document.getElementById('chatlist'); if (!l || !Array.isArray(data)) return;
  if (CHAT.last === 0 && !data.length) { l.innerHTML = ''; return; }
  if (data.length) { if (CHAT.last === 0) l.innerHTML = ''; l.insertAdjacentHTML('beforeend', chatMsgsHtml(data, 'c')); CHAT.last = data[data.length - 1].id; l.scrollTop = l.scrollHeight; }
}
async function chatSubmit(f) {
  const fd = Object.fromEntries(new FormData(f)); const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  try {
    if (f.id === 'chatstart') {
      const { data, error } = await sb.rpc('chat_start', { p_name: fd.name, p_phone: fd.phone || '' });
      if (error) throw new Error(error.message);
      CHAT.sid = data.id; CHAT.tok = data.token; localStorage.setItem('gomia_chat', JSON.stringify({ sid: CHAT.sid, tok: CHAT.tok }));
    }
    const { error: e2 } = await sb.rpc('chat_send', { p_id: CHAT.sid, p_token: CHAT.tok, p_body: fd.msg });
    if (e2) throw new Error(e2.message);
    if (f.id === 'chatstart') chatToggle(true); else { f.reset(); await chatPoll(); }
  } catch (err) { toast(err.message); }
  btn.disabled = false;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-chat],[data-chatclose]'); if (!t) return;
  e.preventDefault(); chatToggle(t.dataset.chatclose ? false : true);
}, true);
document.addEventListener('submit', e => { if (e.target.id === 'chatstart' || e.target.id === 'chatsend') { e.preventDefault(); e.stopImmediatePropagation(); chatSubmit(e.target); } }, true);
window.addEventListener('hashchange', () => setTimeout(chatMount, 30));
document.addEventListener('click', e => { if (e.target.closest('#langbtn')) setTimeout(() => { chatMount(); if (CHAT.open) chatRender(); }, 120); });
setTimeout(chatMount, 300);

/* owner: chats */
async function vOwnerChats() {
  const { data: ss } = await sb.from('chat_sessions').select('*').order('last_at', { ascending: false }).limit(60);
  const { data: ms } = await sb.from('chat_messages').select('session_id,sender,body,created_at').order('id', { ascending: false }).limit(300);
  const last = {}; (ms || []).forEach(m => { if (!last[m.session_id]) last[m.session_id] = m; });
  return `${topbar('الدردشة المباشرة', 'ردود العملاء', { owner: true })}<div class="screen">${(ss || []).length ? ss.map(s => { const m = last[s.id]; return `<a class="card" style="display:block" href="#/owner/chat/${s.id}"><b>${esc(s.name || 'زائر')}</b> <span class="muted">${esc(s.phone || '')}</span><div class="small">${m ? (m.sender === 'c' ? '' : 'أنت: ') + esc(m.body).slice(0, 90) : ''}</div><div class="muted">${new Date(s.last_at).toLocaleString('ar-EG')}</div></a>`; }).join('') : '<div class="note">لا توجد دردشات بعد</div>'}</div>`;
}
async function vOwnerChat(id) {
  const { data: s } = await sb.from('chat_sessions').select('*').eq('id', id).single();
  setTimeout(() => chatOwnerLoad(id), 50);
  return `${topbar('دردشة: ' + esc(s ? s.name || 'زائر' : ''), esc(s ? s.phone || '' : ''), { owner: true })}<div class="screen" data-chatid="${esc(id)}">
    ${s && s.phone ? `<a class="ghost" target="_blank" rel="noopener" href="https://wa.me/${String(s.phone).replace(/\D/g, '').replace(/^0/, '20')}">واتساب العميل</a>` : ''}
    <div id="ochat" style="background:#fff;border-radius:12px;padding:8px;min-height:240px;max-height:55vh;overflow:auto;margin:8px 0"></div>
    <form id="ochatsend" style="display:flex;gap:6px"><input class="in" name="msg" placeholder="اكتب ردك" maxlength="1000" autocomplete="off" required style="flex:1"><button class="bigbtn" type="submit" style="width:auto;padding:0 16px;margin:0">إرسال</button></form></div>`;
}
let OCHAT = { id: null, last: 0, timer: null };
async function chatOwnerLoad(id) {
  OCHAT = { id, last: 0, timer: OCHAT.timer }; clearInterval(OCHAT.timer);
  const tick = async () => {
    const box = document.getElementById('ochat'); if (!box || !location.hash.includes(id)) { clearInterval(OCHAT.timer); return; }
    const { data } = await sb.from('chat_messages').select('*').eq('session_id', id).gt('id', OCHAT.last).order('id');
    if (data && data.length) { box.insertAdjacentHTML('beforeend', chatMsgsHtml(data, 'o')); OCHAT.last = data[data.length - 1].id; box.scrollTop = box.scrollHeight; }
  };
  await tick(); OCHAT.timer = setInterval(tick, 4000);
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'ochatsend') return; e.preventDefault(); e.stopImmediatePropagation();
  const msg = new FormData(e.target).get('msg'); const { error } = await sb.from('chat_messages').insert({ session_id: OCHAT.id, sender: 'o', body: String(msg).slice(0, 1000) });
  if (error) { const rls = /row-level security/i.test(error.message); return toast(rls ? 'انتهت صلاحية الدخول: سجّل الدخول من جديد من صفحة المالك ثم ابعت الرد تاني.' : error.message); } e.target.reset();
}, true);
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5" stroke-linecap="round"/><circle cx="12" cy="8" r="1.2" fill="currentColor" stroke="none"/></svg>',
};

/* ---------- data ---------- */
async function load() {
  const [c, f, s] = await Promise.all([
    fetch('catalog.json').then(r => r.json()),
    fetch('fees.json').then(r => r.json()).catch(() => ({})),
    fetch('stats.json').then(r => r.json()).catch(() => null),
  ]);
  CAT = c; FEES = f; STATS = s;
  await loadOV(); applyOV(); applyApprovedEntries(); removeIraq(); normalizeSriLanka(); applyAudit();
  loadFX().then(() => { if (FXR) route(); });
  I18N_ALL = 0;
}
// Iraq is removed at the owner's instruction: destination, lists and page.
// The Iraqi nationality stays in the selector.
function removeIraq() {
  delete CAT.dests.Iraq;
  Object.keys(CAT.byNat || {}).forEach(n => { CAT.byNat[n] = (CAT.byNat[n] || []).filter(d => d.en !== 'Iraq'); });
  const lists = STATS && STATS.lists ? STATS.lists : {};
  Object.keys(lists).forEach(n => {
    const L = lists[n] || {};
    Object.keys(L).forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(r => r[0] !== 'Iraq'); });
    if (STATS.stats && STATS.stats[n]) Object.keys(CATS).forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
  });
}
// Sri Lanka runs an ETA, not a visa: keep it in the ETA bucket for every nationality we list.
function normalizeSriLanka() {
  const lists = (STATS && STATS.lists) ? STATS.lists : {};
  const info = CAT.dests['Sri Lanka'] || {};
  Object.keys(lists).forEach(n => {
    const L = lists[n] || {};
    let row = null;
    ['evisa', 'voa', 'free'].forEach(k => {
      if (!Array.isArray(L[k])) return;
      const hit = L[k].find(r => r[0] === 'Sri Lanka');
      if (hit) { row = hit; L[k] = L[k].filter(r => r[0] !== 'Sri Lanka'); }
    });
    if (!row) return;
    (L.eta ||= []).push(row);
    const b = (CAT.byNat[n] || []).find(d => d.en === 'Sri Lanka');
    if (b) b.st = 'تصريح ETA';
    if (STATS.stats && STATS.stats[n]) Object.keys(CATS).forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
  });
}
function applyAudit() {
  const NAMES = {
    Oman: ['عُمان', 'om', 'آسيا'],
    'Hong Kong': ['هونغ كونغ الصينية (منطقة إدارية خاصة)', 'hk', 'آسيا'],
    Macao: ['منطقة ماكاو الإدارية الخاصة', 'mo', 'آسيا'],
    'Cape Verde': ['الرأس الأخضر', 'cv', 'أفريقيا'],
    Haiti: ['هايتي', 'ht', 'أمريكا الشمالية والكاريبي'],
    'Timor-Leste': ['تيمور - ليشتي', 'tl', 'آسيا'],
    'DR Congo': ['الكونغو - كينشاسا', 'cd', 'أفريقيا'],
    Ghana: ['غانا', 'gh', 'أفريقيا'],
    Senegal: ['السنغال', 'sn', 'أفريقيا']
  };
  Object.keys(NAMES).forEach(en => { if (!CAT.dests[en]) CAT.dests[en] = { ar: NAMES[en][0], cc: NAMES[en][1], region: NAMES[en][2] }; });

  const move = (nat, en, to) => {
    const L = (STATS && STATS.lists) ? STATS.lists[nat] : null; if (!L) return false;
    let row = null;
    Object.keys(CATS).forEach(k => { if (Array.isArray(L[k])) { const h = L[k].find(r => r[0] === en); if (h) { row = h; L[k] = L[k].filter(r => r[0] !== en); } } });
    if (!row) return false;
    (L[to] ||= []).push(row);
    if (STATS.stats && STATS.stats[nat]) Object.keys(CATS).forEach(k => { STATS.stats[nat][k] = (L[k] || []).length; });
    const b = (CAT.byNat[nat] || []).find(d => d.en === en);
    if (b) { b.st = 'تتطلب تأشيرة'; b.cond = true; }
    return true;
  };
  // Haiti: Syria and Yemen need a visa in advance, not visa-free.
  move('سوري', 'Haiti', 'req'); move('يمني', 'Haiti', 'req');
  // Senegal: Egypt and Palestine go through the consulate, not visa on arrival.
  move('مصري', 'Senegal', 'req'); move('فلسطيني', 'Senegal', 'req');
  ['يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني'].forEach(n => move(n, 'Ghana', 'req'));

  const AUDIT_FEE = { Oman: 102.02, 'Hong Kong': 92.12, Macao: 74.79, 'Cape Verde': 143.38, Haiti: 60, 'Timor-Leste': 80, 'DR Congo': 350, Guinea: 150 };
  Object.keys(AUDIT_FEE).forEach(en => {
    const nats = Object.keys(STATS.lists || {}).filter(n => !((STATS.lists[n].free || []).some(r => r[0] === en)));
    FEES[en] = { usd: AUDIT_FEE[en], total: AUDIT_FEE[en], nats };
  });
  // Cape Verde: Morocco pays the airport security tax only.
  RETAIL_NAT['Cape Verde'] = { nats: ['مغربي'], usd: 83.38 };
  DETAILS.Ghana = { time: '', docs: [], docs_en: [], note: 'غانا: المصريون معفيون من الرسوم عند الوصول. المغرب وتونس داخل بند الاتحاد الأفريقي: التأشيرة مطلوبة وتُمنح عند الوصول لمدة 60 يومًا. اليمن وسوريا ولبنان وفلسطين تحتاج تأشيرة مسبقة من السفارة.' };
}
// Approved service additions, kept separate from the audit snapshot.
function applyApprovedEntries() {
  const add = (nat, en, ar, cc) => {
    CAT.dests[en] = Object.assign({}, CAT.dests[en], {ar, cc, region:'آسيا'});
    const rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    const old = rows.find(d => d.en === en);
    if (old) old.st = 'تأشيرة إلكترونية';
    else rows.push({en, st:'تأشيرة إلكترونية', stay:'', cond:en === 'Thailand'});
    if (!STATS?.lists?.[nat]) return;
    for (const k of Object.keys(CATS)) if (Array.isArray(STATS.lists[nat][k])) STATS.lists[nat][k] = STATS.lists[nat][k].filter(r => r[0] !== en);
    (STATS.lists[nat].evisa ||= []).push([en, ar, cc]);
    if (STATS.stats?.[nat]) for (const k of Object.keys(CATS)) STATS.stats[nat][k] = (STATS.lists[nat][k] || []).length;
  };
  if (CAT.dests.Rwanda && (!CAT.dests.Rwanda.ar || CAT.dests.Rwanda.ar === 'Rwanda')) CAT.dests.Rwanda.ar = 'رواندا';
  add('مصري','Singapore','سنغافورة','sg');
  add('مصري','Philippines','الفلبين','ph');
  for (const nat of Object.keys(CAT.byNat)) add(nat,'Thailand','تايلاند','th');
}
const flagUrl = cc => (cc ? ((OV.images && OV.images.flags && OV.images.flags[cc]) || `https://flagcdn.com/w80/${cc}.png`) : '');
const flagImg = cc => `<img class="flag" loading="lazy" alt="" src="${flagUrl(cc)}" onerror="this.style.visibility='hidden'">`;
const destList = () => ((CAT && CAT.byNat && CAT.byNat[state.nat]) || []);
const natCat = en => { const L = (STATS && STATS.lists && STATS.lists[state.nat]) || {}; for (const k of ['free', 'voa', 'eta', 'evisa', 'req']) if ((L[k] || []).some(r => r[0] === en)) return k; return null; };
const DEST_AR = { Palestine: 'الأراضي الفلسطينية', Burundi: 'بوروندي' };
const destInfo = en => (CAT && CAT.dests && CAT.dests[en]) || { ar: DEST_AR[en] || en, region: '' };
// Single blended total: official fee + 100. Null when official fee is not confirmed.
const feeOf = en => { const f = FEES[en]; if (!f || typeof f.usd !== 'number') return null; if (f.nats && !f.nats.includes(state.nat)) return null; return f; };
const RETAIL = { Moldova: 370, Serbia: 150, Montenegro: 300, Philippines: 90, Taiwan: 100, Rwanda: 100 };
const RETAIL_NAT = { India: { nats: ['مغربي', 'فلسطيني'], usd: 75 }, 'Cape Verde': { nats: ['مغربي'], usd: 83.38 } };
// Destinations whose visa is free of charge for a nationality: say so instead of asking for a price.
const ZERO_FEE = { Ghana: ['مصري'] };
const RETAIL_EGP = { Singapore: 5040, Thailand: 4700 };
const RETAIL_EUR = { Serbia: 150, Montenegro: 300 };
const totalOf = en => { const rn = RETAIL_NAT[en]; if (rn && rn.nats.includes(state.nat)) return rn.usd; if (RETAIL_EGP[en] != null) return RETAIL_EGP[en]; if (RETAIL_EUR[en] != null) return RETAIL_EUR[en]; if (RETAIL[en] != null) return RETAIL[en]; const f = feeOf(en); return f ? (typeof f.total === 'number' ? f.total : f.usd + MARGIN) : null; };
// Price text: single blended total, or a from-to range when the official fee itself is a range (usd..usd_max).
const tiersOf = en => { const rn = RETAIL_NAT[en]; if (rn && rn.nats.includes(state.nat)) return null; const f = RETAIL_EGP[en] == null && RETAIL[en] == null ? feeOf(en) : null; return f && Array.isArray(f.tiers) ? f.tiers : null; };
const tierName = x => (LANG === 'en' && x && x.en) ? x.en : (x ? x.ar : '');
const defTier = en => { const f = RETAIL[en] == null ? feeOf(en) : null; const tt = f && Array.isArray(f.tiers) ? f.tiers : null; if (!tt) return null; return (f.def && tt.find(y => y.k === f.def)) || tt[tt.length - 1]; };
const priceStr = en => { const rn = RETAIL_NAT[en]; if (rn && rn.nats.includes(state.nat)) return '$' + rn.usd; if (RETAIL_EGP[en] != null) return RETAIL_EGP[en].toLocaleString('en') + (LANG === 'en' ? ' EGP' : ' جنيه'); if (RETAIL_EUR[en] != null) return RETAIL_EUR[en] + ' EUR'; const t = totalOf(en); if (t == null) return null; const tr_ = tiersOf(en); if (tr_) { const a = tr_.map(x => x.usd + MARGIN); return 'من $' + Math.min(...a) + ' إلى $' + Math.max(...a); } const f = RETAIL[en] == null ? feeOf(en) : null; return f && typeof f.usd_max === 'number' ? 'من $' + t + ' إلى $' + (f.usd_max + MARGIN) : '$' + t; };
const euFlag = (w = 54) => { const st = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, cx = 24 + 10 * Math.sin(a), cy = 16 - 10 * Math.cos(a); let p = ''; for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.5 : 3.1, b = k * Math.PI / 5; p += (cx + r * Math.sin(b)).toFixed(2) + ',' + (cy - r * Math.cos(b)).toFixed(2) + ' '; } st.push('<polygon points="' + p + '" fill="#FFCC00"/>'); } return '<svg viewBox="0 0 48 32" width="' + w + '" height="' + Math.round(w * 2 / 3) + '" style="border-radius:4px;flex:none" aria-label="EU"><rect width="48" height="32" fill="#003399"/>' + st.join('') + '</svg>'; };

const ALB = {
  inv: { id: 'inv', title: 'دعوة ألبانيا سياحية', usd: 50, sub: 'خطاب دعوة رسمي من جوميا ترافيل', docs: [['passport', 'صورة الجواز', true]], travel: true },
  tour: {
    id: 'tour', title: 'تأشيرة ألبانيا السياحية الإلكترونية', usd: 80, sub: 'الدعوة + تقديم الطلب على التأشيرة الإلكترونية',
    docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية 47×36 مم', true], ['bank', 'كشف حساب بنكي آخر 12 شهر', true], ['salary', 'تعريف راتب', true], ['biz', 'سجل تجاري + بطاقة ضريبية (لأصحاب الأعمال)', false], ['student', 'شهادة قيد (للطلاب)', false]], travel: true,
  },
  tr45: { id: 'tr45', title: 'تأشيرة تركيا الإلكترونية (للمصريين فوق 45 سنة)', egp: 3000, tag: 'للمصريين', cc: 'tr', dest_en: 'Turkey', dest_ar: 'تركيا', sub: 'فوق 45 سنة (وتحت 15) من غير تأشيرة داعمة. من 15 لـ 45 سنة لازم تأشيرة شنجن/أمريكا/بريطانيا/أيرلندا سارية أو إقامة.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true]], travel: false },
  bh14: { id: 'bh14', title: 'تأشيرة البحرين 14 يوم', egp: 4500, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب: صورة الجواز وصورة شخصية والإيميل', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true], ['bank', 'كشف حساب بنكي إذا كان متوفراً (لمدة ثلاثة أو ستة أشهر)', false]], travel: false },
  bh3m: { id: 'bh3m', title: 'تأشيرة البحرين 3 شهور', egp: 7500, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب: صورة الجواز وصورة شخصية والإيميل', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true], ['bank', 'كشف حساب بنكي إذا كان متوفراً (لمدة ثلاثة أو ستة أشهر)', false]], travel: false },
  bh1y: { id: 'bh1y', title: 'تأشيرة البحرين سنة', egp: 10000, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب: صورة الجواز وصورة شخصية والإيميل', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true], ['bank', 'كشف حساب بنكي إذا كان متوفراً (لمدة ثلاثة أو ستة أشهر)', false]], travel: false },
  qa: { id: 'qa', title: 'تأشيرة قطر (هيّا)', usd: 77, tag: 'قطر', cc: 'qa', dest_en: 'Qatar', dest_ar: 'قطر', sub: 'تأشيرة سياحية إلكترونية عبر هيّا، دخول واحد وإقامة 30 يومًا. المعالجة عادة خلال أسبوع تقريبًا أو أقل. عليك: جواز ساري 3 أشهر وصورة شخصية رقمية. علينا: حجز الفندق وتفاصيل السفر.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية رقمية', true]], travel: false },
  inves: { id: 'inves', title: 'تأشيرة ألبانيا المستثمر', eur: 5000, sub: 'تأسيس شركة وتصريح إقامة', docs: [['other', 'مستندات أخرى (إن وجدت)', false]], travel: false },
};
const FXN = '<div class="fxn" style="font-size:10.5px;color:#6B7899;font-weight:400;margin-top:2px;line-height:1.5">أو ما يعادلها بعملة بلدك بسعر صرف اليوم</div>';
const fx = x => (/\$/.test(String(x ?? '')) ? FXN : '');
// Approximate USD equivalent for EGP-priced products, from an hourly cached free rate.
let FXR = null;
const loadFX = async () => { try { const c = JSON.parse(localStorage.getItem('gm_fx') || 'null'); if (c && c.usd && c.eur && Date.now() - c.ts < 36e5) { FXR = c; return; } const j = await (await fetch('https://open.er-api.com/v6/latest/EGP')).json(); const usd = j && j.rates && j.rates.USD, eur = j && j.rates && j.rates.EUR; if (usd) { FXR = { usd, eur, ts: Date.now() }; localStorage.setItem('gm_fx', JSON.stringify(FXR)); } } catch { } };
const usdTxt = egp => { if (!FXR || !FXR.usd || !egp) return ''; const v = Math.round(egp * FXR.usd).toLocaleString('en'); return LANG === 'en' ? 'USD ' + v + ' (approx.)' : v + ' دولار (تقريبي)'; };
const usdEq = egp => { const t = usdTxt(egp); return t ? `<div class="muted" style="font-size:11px;font-weight:600">≈ ${t}</div>` : ''; };
// Price in its own currency, plus the approximate equivalent in the client's currency (EGP).
const curLine = p => {
  if (!FXR) return '';
  const r = c => (c === 'EUR' ? FXR.eur : FXR.usd);
  const near = v => Math.round(v / 100) * 100;
  const b = p.eur ? [p.eur, 'EUR'] : p.usd ? [p.usd, 'USD'] : null;
  if (!b) return '';
  const l = near(b[0] / r(b[1]));
  if (!l) return '';
  return LANG === 'en' ? '≈ EGP ' + l.toLocaleString('en') + " in your country's currency (approx.)" : '≈ ' + l.toLocaleString('en') + ' جنيه بعملة بلدك (تقريبي)';
};
const priceText = p => (p.egp ? `${p.egp.toLocaleString('en')} جنيه` : p.usd ? `$${p.usd}` : p.eur ? `€${p.eur.toLocaleString('en')}` : '');

/* ---------- layout ---------- */
function topbar(title, sub, { back = true, owner = false } = {}) {
  return `<div class="hdr"><div class="toprow">
    ${back ? `<a class="icobtn" href="javascript:history.back()" aria-label="رجوع">${I.back}</a>` : `<span class="icobtn" style="opacity:0"></span>`}
    <div class="hdr-title">${title}</div>
    ${owner ? `<a class="icobtn" href="#/owner/orders">${I.doc}</a>` : `<a class="icobtn" href="#/">${I.home}</a>`}
  </div>${sub ? `<div class="hdr-sub">${sub}</div>` : ''}</div>`;
}
function nav(active) {
  const it = (h, k, ic, t) => `<a class="navitem ${active === k ? 'active' : ''}" href="${h}">${I[ic]}<span>${t}</span></a>`;
  return `<div class="navbar">${it('#/', 'home', 'home', 'الرئيسية')}${it('#/visas', 'visas', 'doc', 'التأشيرات')}${it('#/flights', 'flights', 'plane', 'الطيران')}${it('#/orders', 'orders', 'search', 'قسم الطلبات')}${it('#/about', 'about', 'info', 'نبذة عننا')}${it('#/support', 'support', 'chat', 'الدعم')}</div>`;
}
const NAT_LABEL = {'مصري':['جنسية مصرية','Egyptian nationality'],'يمني':['جنسية يمنية','Yemeni nationality'],'عراقي':['جنسية عراقية','Iraqi nationality'],'سوري':['جنسية سورية','Syrian nationality'],'لبناني':['جنسية لبنانية','Lebanese nationality'],'فلسطيني':['جنسية فلسطينية','Palestinian nationality'],'مغربي':['جنسية مغربية','Moroccan nationality'],'تونسي':['جنسية تونسية','Tunisian nationality']};
const NAT_CC = { 'مصري': 'eg', 'يمني': 'ye', 'عراقي': 'iq', 'سوري': 'sy', 'لبناني': 'lb', 'فلسطيني': 'ps', 'مغربي': 'ma', 'تونسي': 'tn' };
Object.assign(NAT_CC, { 'جزائري': 'dz', 'سوداني': 'sd', 'ليبي': 'ly' });
Object.assign(NAT_CC, { 'بنغلاديش': 'bd' });
function natChips() {
  return `<div class="chips nationality-grid" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;overflow:visible;white-space:normal;margin-bottom:12px">${CAT.nats.map(n => `<button style="width:100%;min-height:29px;padding:0 5px;font-family:inherit;font-size:11.5px;font-weight:700;letter-spacing:0;border-radius:9px;box-shadow:0 1px 3px #07164408;display:flex;align-items:center;justify-content:center;gap:6px" class="chip ${n === state.nat ? 'on' : ''}" data-nat="${n}">${NAT_CC[n] ? `<img src="${flagUrl(NAT_CC[n])}" alt="" style="width:18px;height:13px;object-fit:cover;border-radius:2px;flex:none">` : ''}<span>${natLabel(n)}</span></button>`).join('')}</div>`;
}
Object.assign(NAT_LABEL, { 'جزائري': ['جنسية جزائرية', 'Algerian nationality'], 'سوداني': ['جنسية سودانية', 'Sudanese nationality'], 'ليبي': ['جنسية ليبية', 'Libyan nationality'] });
Object.assign(NAT_LABEL, { 'بنغلاديش': ['جنسية بنغلاديش', 'Bangladeshi nationality'] });
const natLabel = n => (NAT_LABEL[n] || [n, n])[LANG === 'en' ? 1 : 0];
function destCard(d) {
  const info = destInfo(d.en), t = totalOf(d.en);
  return `<a class="item" href="#/dest/${encodeURIComponent(d.en)}">
    ${flagImg(info.cc)}
    <div class="info"><div class="dname">${esc(info.ar)} <span style="font-size:10.5px;color:#6B7899;font-weight:600">${esc(d.en)}</span>${d.cond ? '<span class="tag warn">بشروط</span>' : ''}${d.en === 'Serbia' ? '<span class="tag warn">لجنسيات محددة</span>' : ''}${d.en === 'Philippines' && state.nat === 'مصري' ? '<span class="tag">جديد</span>' : ''}</div>
    <div class="muted">${esc(d.st)}${d.stay ? ' · ' + esc(d.stay) : ''}</div></div>
    <div style="text-align:left">${t != null ? `<div class="price">${priceStr(d.en)}</div>${fx(priceStr(d.en))}` : `<div class="price-pending">يتأكد السعر قبل الدفع</div>`}</div></a>`;
}
function investorCard() {
  const p = ALB.inves;
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:#fff">
    <a href="#/investor" style="display:block;text-decoration:none;color:inherit"><div class="drow">${flagImg('al')}<div class="info"><div class="dname">${p.title}<span class="tag">${p.tag || 'خدمة كاملة'}</span></div><div class="muted">${p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div>${fx(priceText(p))}</div><span class="sbtn">التفاصيل</span></div></a></div>`;
}
function vInvestor() {
  const p = ALB.inves;
  return `${topbar(p.title, 'جوميا ترافيل · تيرانا')}
  <div class="screen">
    <div class="dest-hero"><div class="drow">${flagImg('al')}<h2>${p.title}</h2></div>
      <p>تأسيس شركة في ألبانيا والحصول على إقامة مستثمر بدون قيود، مع إمكانية ضم العائلة على نفس الإقامة.</p>
      <div class="pricebox"><span>شامل كل الرسوم</span><b>€5,000 للفرد</b></div>
      <div class="small" style="margin-top:6px">+ €1,000 لكل فرد إضافي من العائلة على نفس الإقامة</div></div>
    <div class="card"><div class="sec-title" style="margin-top:0">الرسوم تشمل</div><ul class="list"><li>تأسيس الشركة</li><li>تصريح العمل</li><li>التأشيرة</li><li>مقر فعلي لمدة سنة</li></ul></div>
    <div class="card"><div class="sec-title" style="margin-top:0">الأوراق المطلوبة</div><ul class="list"><li>تحديد نوع النشاط (حتى 3 أنشطة)</li></ul></div>
    <div class="card"><div class="sec-title" style="margin-top:0">مدة الإنجاز</div><div class="small">من 90 إلى 120 يوم. أوراق الشركة تكون جاهزة خلال شهر، وباقي المدة لتصريح العمل والتأشيرة.</div></div>
    <div class="note">ألبانيا مرشحة لدخول الاتحاد الأوروبي قريبًا جدًا، انتهز الفرصة.</div>
    <a class="bigbtn" href="#/apply/inves">قدم الآن</a><div class="small" style="text-align:center;margin-top:8px">التقديم كامل من داخل التطبيق</div>
  </div>${nav('visas')}`;
}
function albaniaCard(p) {
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:#fff">
    <div class="drow">${flagImg(p.cc || 'al')}<div class="info"><div class="dname">${p.title}<span class="tag">${p.tag || 'خدمة كاملة'}</span></div><div class="muted">${p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div>${(p.usd || p.eur) && curLine(p) ? `<div class="fxn" style="font-size:10.5px;color:#6B7899;font-weight:400;margin-top:2px;line-height:1.5">${curLine(p)}</div>` : fx(priceText(p))}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div></div>`;
}

function bahrainCard(noHead) {
  const r = ['bh14', 'bh3m', 'bh1y'].map(k => ALB[k]);
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:#fff">
    ${noHead ? '' : `<div class="drow">${flagImg('bh')}<div class="info"><div class="dname">تأشيرة البحرين</div><div class="muted">المطلوب: صورة الجواز وصورة شخصية والإيميل</div></div></div>`}
    ${r.map(p => `<div class="orow" style="margin-top:10px"><div><div style="font-weight:700;font-size:13px">${p.title.replace('تأشيرة البحرين ', '')}</div><div class="price">${priceText(p)}</div>${fx(priceText(p))}${usdEq(p.egp)}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div>`).join('')}</div>`;
}

/* ---------- views ---------- */
const WHERE_FIRST = ['Albania', 'Turkey', 'Serbia', 'Montenegro', 'Moldova'];
function whereHref(en) { return en === 'Albania' ? '#/albania' : '#/dest/' + encodeURIComponent(en); }
function vWhere() {
  const nm = en => en === 'Albania' ? { ar: 'ألبانيا', cc: 'al' } : destInfo(en);
  const rest = Object.keys((CAT && CAT.dests) || {}).filter(en => !WHERE_FIRST.includes(en)).sort((a, b) => destInfo(a).ar.localeCompare(destInfo(b).ar, 'ar'));
  const row = en => { const i = nm(en); return `<a class="item" href="${whereHref(en)}">${flagImg(i.cc)}<div class="info"><div class="dname">${esc(i.ar)} <span style="font-size:10.5px;color:#6B7899;font-weight:600">${esc(en)}</span></div></div></a>`; };
  return `${topbar('قول لنا عايز تسافر فين؟', 'اختر الدولة')}<div class="screen"><div class="card"><div class="items">${WHERE_FIRST.concat(rest).map(row).join('')}</div></div></div>${nav('home')}`;
}

function homeDestCard(en) {
  const i = destInfo(en), t = totalOf(en);
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:#fff">
    <div class="drow">${flagImg(i.cc)}<div class="info"><div class="dname">تأشيرة ${esc(i.ar)}</div><div class="muted">${esc(en)}</div></div></div>${en === 'Serbia' ? '<div style="margin-top:8px"><span class="tag warn">لجنسيات محددة</span></div>' : ''}
    <div class="orow" style="margin-top:10px"><div class="${t != null ? 'price' : 'price-pending'}">${t != null ? priceStr(en) : 'السعر يتأكد قبل الدفع'}</div><a class="sbtn" href="#/apply/dest/${encodeURIComponent(en)}">قدم الآن</a></div></div>`;
}
function vHome() {
  return `${`<div class="hdr"><div class="toprow"><span class="icobtn" style="opacity:0"></span>
    <div class="brand"><div class="logo-badge"><img src="logo.png" alt="Gomia Travel"></div><div><div class="brandname-en">Gomia Travel</div><div class="brandname" style="margin-top:2px">جوميا ترافيل</div></div></div>
    <a class="icobtn" href="#/owner">${'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 12a4.4 4.4 0 100-8.8A4.4 4.4 0 0012 12zm0 2.2c-3 0-8.8 1.5-8.8 4.4V21h17.6v-2.4c0-2.9-5.8-4.4-8.8-4.4z"/></svg>'}</a></div>

    <div class="hdr-sub"><span class="hdr-pill">للتأشيرات السياحية والدعوات وحجز الطيران والفنادق</span></div></div>`}
  <div class="screen">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px"><a class="hero" href="#/apply/inv" style="margin:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;background:#fff;border:1.5px solid #0B3EDF;color:#12224A"><img src="${flagUrl('al')}" alt="" style="width:54px;height:36px;object-fit:cover;border-radius:4px"><div style="font-size:11.5px;font-weight:700;line-height:1.5;color:#12224A">دعوات ألبانيا للتقديم على التأشيرة السياحية</div><span class="cta">اضغط لطلب دعوة</span></a>
    <a class="card" href="#/eu" style="margin:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;border:1.5px solid #0B3EDF;background:#fff">${euFlag(54)}<div class="dname" style="font-size:13.5px;line-height:1.5">حجز مواعيد الاتحاد الأوروبي</div><span class="sbtn">احجز موعدك</span></a></div>
    <a class="card" href="#/exh" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;border:1.5px solid #0B3EDF;background:#fff;margin:0 auto 12px;width:82%"><svg viewBox="0 0 64 64" width="54" height="54" aria-label="globe"><circle cx="32" cy="32" r="26" fill="#fff" stroke="#0B3EDF" stroke-width="2.6"/><g fill="none" stroke="#0B3EDF" stroke-opacity=".55" stroke-width="1.6"><ellipse cx="32" cy="32" rx="11" ry="26"/><path d="M6 32h52M9.5 20h45M9.5 44h45"/></g><path d="M44 12l14-5-5 14-3-5-5-2z" fill="#FFCC00" stroke="#0B3EDF" stroke-width="1.2" stroke-linejoin="round"/></svg><div class="dname" style="font-size:14px;line-height:1.6">دعوات معارض ومؤتمرات لدول الاتحاد الأوروبي وجميع دول العالم</div><span class="sbtn">اضغط لطلب دعوة</span></a>
    <div class="squares">
      <a class="sq" href="#/visas">${I.doc}<span>قسم التأشيرات</span></a>
      <a class="sq" href="#/flights">${I.plane}<span>قسم حجز الطيران</span></a>
      <a class="sq" href="#/trips">${I.trips}<span>قسم الرحلات الكاملة</span></a>
    </div>
    <a class="card" href="#/where" style="display:block;text-align:center;border:1.5px solid #0B3EDF;padding:11px 14px;margin:0 0 12px"><div class="dname" style="font-size:16px;line-height:1.5">سافر انت لست شجرة <span>😄</span></div></a>
    <div class="sec-title">التأشيرات المتاحة</div>
    ${albaniaCard(ALB.tour)}${investorCard()}${['Serbia', 'Moldova', 'Montenegro'].map(homeDestCard).join('')}${state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${bahrainCard()}${albaniaCard(ALB.qa)}
  </div>${nav('home')}`;
}

function vAlbania() {
  return `${topbar('دعوات ألبانيا سياحة', 'جوميا ترافيل · تيرانا')}
  <div class="screen">
    <div class="dest-hero"><h2>دعوة ألبانيا السياحية</h2><p>دعوة رسمية من شركة جوميا ترافيل المسجلة في تيرانا، ترفع فيها صورة الجواز وتحدد موعد السفر.</p>
      <div class="pricebox"><span>سعر الدعوة</span><b>${priceText(ALB.inv)}</b>${curLine(ALB.inv) ? `<div class="fxn" style="font-size:10.5px;color:#6B7899;font-weight:400;margin-top:2px;line-height:1.5">${curLine(ALB.inv)}</div>` : ''}</div></div>
    <a class="bigbtn" href="#/apply/inv" style="margin-bottom:14px">اطلب الدعوة الآن</a>
    <div class="card"><div class="sec-title" style="margin-top:0">خطوات الطلب</div><ol class="steps">
      <li><b>١</b>املأ بياناتك وارفع صورة الجواز وحدد موعد السفر</li><li><b>٢</b>ادفع بتحويل بنكي أو فودافون كاش أو إنستا باي وارفع إيصال التحويل</li><li><b>٣</b>جوميا تراجع الدفع وتؤكد طلبك، وتتابع الحالة من التطبيق</li></ol></div>
    <div class="sec-title">خدمات ألبانيا الأخرى</div>
    ${albaniaCard(ALB.tour)}${albaniaCard(ALB.inves)}
    <div class="note">مدة دراسة التأشيرة الإلكترونية 15 يوم عمل كحد أدنى بعد الدفع، وقد تصل إلى 30 يوم عمل في حالات استثنائية. رسوم السفارة الرسمية تُدفع بشكل منفصل وتختلف حسب الجنسية (35 يورو للمصريين).</div>
  </div>${nav('visas')}`;
}

const CATS = { free: 'بدون تأشيرة', voa: 'عند الوصول', eta: 'تصريح ETA', evisa: 'تأشيرة إلكترونية', req: 'تتطلب تأشيرة' };
function catBoxes(s) {
  s = s || STATS?.stats?.[state.nat]; if (!s) return '';
  const b = k => `<a href="#/cat/${k}"><b>${s[k]}</b><span>${CATS[k]}</span></a>`;
  return `<div class="statbox">${b('free')}${b('voa')}${b('eta')}</div><div class="statbox">${b('evisa')}</div>`;
}
const CAT_ORDER = ['free', 'voa', 'eta', 'evisa', 'req'];
const CAT_LABEL = { evisa: ['تأشيرة إلكترونية', 'E-visa'], eta: ['تصريح ETA', 'ETA permit'], voa: ['عند الوصول', 'Visa on arrival'], free: ['بدون تأشيرة', 'Visa-free'], req: ['تتطلب تأشيرة', 'Visa required'] };
const catLabel = k => (CAT_LABEL[k] || [CATS[k] || k, CATS[k] || k])[LANG === 'en' ? 1 : 0];
function visaRow(r, online, k) {
  const en = r[0], ar = r[1], cc = r[2];
  const paid = k === 'evisa' || k === 'eta';
  const pr = paid ? priceStr(en) : null;
  const canApply = paid && (online.has(en) || en === 'Albania' || totalOf(en) != null);
  return `<div style="display:flex;align-items:center;gap:8px;direction:${LANG === 'en' ? 'ltr' : 'rtl'};box-sizing:border-box;width:100%;background:#fff;border:1px solid #E4E9F5;border-radius:12px;padding:8px 8px;margin-bottom:7px"><a href="#/dest/${encodeURIComponent(en)}" style="display:flex;align-items:center;gap:9px;flex:1;min-width:0;direction:${LANG === 'en' ? 'ltr' : 'rtl'};color:inherit;text-decoration:none">${cc ? flagImg(cc) : ''}<div class="info" style="min-width:0"><div class="dname" style="line-height:1.25">${esc(LANG === 'en' ? en : ar)}</div>${LANG === 'en' ? '' : `<div style="font-size:10px;color:#6B7899;font-weight:600;line-height:1.2">${esc(en)}</div>`}${pr ? `<div style="font-size:11.5px;font-weight:800;color:#0B3EDF;margin-top:2px">${pr}</div>` : ''}</div></a>${canApply ? `<a href="${en === 'Albania' ? '#/albania' : '#/apply/dest/' + encodeURIComponent(en)}" style="flex:0 0 100px;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;border:1.5px solid #0B3EDF;border-radius:9px;padding:5px 3px;margin:0 2px;color:#0B3EDF;font-size:10px;font-weight:800;line-height:1.2;text-align:center;text-decoration:none;background:#F7F9FF"><span style="flex:0 0 auto;font-size:12px">${LANG === 'en' ? '&larr;' : '&rarr;'}</span><span style="flex:1;min-width:0">${LANG === 'en' ? 'Apply for this visa here' : 'قدم لطلب التأشيرة من هنا'}</span></a>` : ''}</div>`;
}
function vCat() { return vVisas(); }
function vVisas() {
  const raw = state.q.trim();
  const q = raw.toLowerCase();
  const lists = STATS?.lists?.[state.nat] || {};
  const online = new Set(destList().map(d => d.en));
  const groups = CAT_ORDER.map(k => ({ k, rows: (lists[k] || []).filter(r => !q || String(r[0]).toLowerCase().includes(q) || String(r[1]).includes(raw)) })).filter(g => g.rows.length);
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    <div class="search">${I.search}<input id="q" placeholder="ابحث عن دولة" value="${esc(state.q)}" autocomplete="off"></div>
    ${q ? `<div class="sec-title">${total} وجهة بجواز ${esc(state.nat)}</div>` : ''}
    ${groups.map((g, i) => `${i ? '<div style="height:1px;background:#D6DEEE;margin:18px 0 2px"></div>' : ''}
      <div class="sec-title" style="margin-top:${i ? 14 : 2}px;display:flex;align-items:center;justify-content:space-between"><span>${catLabel(g.k)}</span><span class="muted" style="font-size:12px">${g.rows.length}</span></div>
      <div class="items" style="margin-bottom:4px">${g.rows.map(r => visaRow(r, online, g.k)).join('')}</div>`).join('')}
    <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'All prices include every fee' : 'الأسعار شاملة كل الرسوم'}</div>
  </div>${nav('visas')}`;
}

const DETAILS = {
  Philippines: {"time": "", "docs": ["نموذج طلب موقع، والأسماء مطابقة لجواز السفر", "صورة جواز السفر، ساري 6 أشهر على الأقل بعد مدة الإقامة المخططة", "كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة"], "docs_en": ["Signed application form with names matching the passport", "Passport copy valid for at least 6 months beyond the planned stay", "Bank statement showing at least USD 3,000 or its equivalent, with the account holder name, number, balance and currency"], "note": "", "src": "https://www.philippines-egypt.com/e-visa", "client_note_ar": "لرحلات الأعمال: خطاب من الشركة يوضح طبيعة الرحلة.", "client_note_en": "Business trips: a company letter stating the nature of the trip.", "form": [["application", "نموذج طلب موقع، والأسماء مطابقة لجواز السفر", true], ["passport", "صورة جواز السفر، ساري 6 أشهر على الأقل بعد مدة الإقامة المخططة", true], ["bank", "كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة", true]]},
  Thailand: {"time": "", "docs": ["جواز السفر", "صورة شخصية ملتقطة خلال آخر 6 أشهر", "كشف حساب بنكي أصلي مختوم باللغة الإنجليزية لآخر 3 أشهر متتالية، برصيد لا يقل عن 35,000 جنيه للفرد أو 70,000 جنيه للأسرة", "إثبات العمل أو الدراسة أو المعاش حسب الحالة"], "docs_en": ["Passport", "Personal photo taken within the last 6 months", "Original bank statement stamped in English for the last 3 consecutive months, with a balance of at least EGP 35,000 for one person or EGP 70,000 for a family", "Proof of employment, study or pension, as applicable"], "note": "", "src": "https://cairo.thaiembassy.org/en/publicservice/68399-tourist-visa-2", "client_note_ar": "الموظف: خطاب HR على ورق الشركة بختمها وتأمينات اجتماعية، مع الترجمة. التاجر: سجل تجاري وبطاقة ضريبية مترجمان. الطالب: شهادة مدرسة أو جامعة مترجمة. صاحب المعاش: بيان معاش مترجم. القاصر المسافر بمفرده: موافقة موقعة من الوالدين وصور هويتيهما، مع الترجمة.", "client_note_en": "Employed: stamped HR letter on company letterhead and social insurance, translated. Trader: translated commercial registration and tax card. Student: translated school or university certificate. Pensioner: translated pension statement. Minors travelling alone: authorisation signed by both parents with copies of both parents' IDs, translated.", "form": [["passport", "جواز السفر", true], ["photo", "صورة شخصية ملتقطة خلال آخر 6 أشهر", true], ["bank", "كشف حساب بنكي أصلي مختوم باللغة الإنجليزية لآخر 3 أشهر متتالية، برصيد لا يقل عن 35,000 جنيه للفرد أو 70,000 جنيه للأسرة", true], ["employment", "إثبات العمل أو الدراسة أو المعاش حسب الحالة", true]]},
  Singapore: {"time": "3-5 working days", "docs": ["نموذج 14A", "صورة ملونة من جواز السفر، ساري لمدة 6 أشهر على الأقل", "صورتان حديثتان بخلفية بيضاء", "صورة سيلفي حديثة", "خطاب من جهة العمل (HR)", "خطاب تعريف / دعوة (LOI)"], "docs_en": ["Form 14A", "Colour passport scan, valid for at least 6 months", "Two recent white-background photos", "A recent selfie", "HR letter", "Letter of Introduction / Invitation (LOI)"], "note": "", "src": "", "form": [["form14a", "نموذج 14A", true], ["passport", "صورة ملونة من جواز السفر، ساري لمدة 6 أشهر على الأقل", true], ["photo", "صورتان حديثتان بخلفية بيضاء", true], ["selfie", "صورة سيلفي حديثة", true], ["hr", "خطاب من جهة العمل (HR)", true], ["loi", "خطاب تعريف / دعوة (LOI)", true]]},
  Kazakhstan: { time: "صلاحية التأشيرة حتى 90 يومًا، والإقامة حتى 30 يومًا", docs: ["جواز سفر سليم لا ينتهي قبل 3 أشهر على الأقل من انتهاء التأشيرة المطلوبة، وبه صفحتان فارغتان على الأقل"], note: "تأشيرة سياحية إلكترونية لدخول واحد، رسومها القنصلية الرسمية 60 دولارًا حسب بوابة وزارة الخارجية الكازاخستانية. لا تصدر إلا بدعوة رسمية من الجانب الكازاخستاني، ويجب طباعتها وإبرازها عند الدخول.", src: 'https://www.gov.kz/org/mfa/activities/34748?lang=en' },
  Mauritania: { time: "السعر لتأشيرة 30 يوم فقط، ولا يشمل باقات 90 أو 360 يومًا", docs: [], note: "الرسوم الرسمية 40 يورو للدول العربية والأفريقية حسب بوابة الإجراءات الحكومية الموريتانية. التأشيرة الإلكترونية تُقدَّم بباقات 30 و90 و360 يومًا، والسعر المعروض هنا لباقة 30 يومًا فقط.", src: 'https://www.procedures.gov.mr/fr/procedure/1621' },
  Fiji: { time: '', docs: ['نسخة موثقة من صفحة بيانات الجواز', 'صورتان شخصيتان حديثتان خلال آخر 6 أشهر، ملونتان بجودة جيدة وخلفية سادة أو فاتحة', 'إثبات القدرة المالية للإقامة (كشف حساب حديث أو بطاقات ائتمان)', 'خطاب كفالة من مضيف محلي ونسخة من هويته أو جوازه (عند الإقامة لدى عائلة أو أصدقاء)', 'خطاب موافقة من الزوج أو الزوجة عند السفر بمفرد، وموافقة الوالدين لمن عمره 18 سنة فأقل يسافر بمفرده'], note: 'مستندات تأشيرة العطلات (حتى 4 أشهر) حسب إدارة الهجرة الرسمية في فيجي.', src: 'https://www.immigration.gov.fj/visa-application/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Djibouti: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل', 'بطاقة ائتمان (فيزا أو ماستركارد أو أمريكان إكسبريس) لدفع الرسوم'], note: 'المتطلبات حسب منصة التأشيرة الإلكترونية الرسمية لجيبوتي.', src: 'https://www.evisa.gouv.dj/applicant-api/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Gabon: { time: '', docs: ['نسخة من صفحة بيانات الجواز، ساري 6 أشهر على الأقل', 'صورة ملونة بمقاس 35x45 مم ملتقطة خلال آخر 6 أشهر، بدون ظلال أو زيادة أو نقص في الإضاءة'], note: 'المستندات حسب بوابة التأشيرة الإلكترونية الرسمية لغابون. تُدفع الرسوم عند الوصول عند تسليم ملصق التأشيرة.', src: 'https://evisa.dgdi.ga/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Botswana: { time: '', docs: ['نسخة موثقة من الصفحتين 1 و2 من الجواز، صالح 6 أشهر على الأقل', 'صورتان شخصيتان حديثتان ملونتان بمقاس الجواز', 'تصريح إعادة دخول إلى بلد الإقامة المعتادة إن كان مطلوبًا', 'إقرار بنية مغادرة بوتسوانا بعد الرحلة'], note: 'مستندات تأشيرة السياحة حسب بوابة حكومة بوتسوانا الرسمية.', src: 'https://www.gov.bw/visa-applications/visa-application-tourism-visa', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Zimbabwe: { time: '', docs: ['صورة شخصية', 'صورة ممسوحة من صفحة بيانات الجواز', 'إثبات إقامة المضيف أو هويته'], note: 'متطلبات تأشيرة العطلات حسب إدارة الهجرة الرسمية في زيمبابوي.', src: 'https://www.zimimmigration.gov.zw/?p=7259', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Laos: { time: '', docs: ['صورة شخصية بمقاس 4x6 سم ملتقطة خلال آخر 6 أشهر وفق معايير ICAO (JPG أو JPEG أو PNG بحد أقصى 2 ميغابايت)', 'صورة صفحة بيانات الجواز كاملة بما فيها سطرا MRZ (حد أقصى 2 ميغابايت)', 'جواز سفر ساري 6 أشهر على الأقل من تاريخ الوصول إلى لاوس'], note: 'المستندات المطلوبة للتأشيرة الإلكترونية حسب بوابة لاوس الرسمية. الرسوم غير قابلة للاسترداد.', src: 'https://laoevisa.gov.la/info/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Canada: { time: '', docs: ['نموذج معلومات الأسرة IMM 5707 (لمن عمره 18 سنة فأكثر)', 'إثبات سداد الرسوم مع صورة من الإيصال', 'نسخة من صفحات الجواز: رقم الجواز وتاريخ الإصدار والانتهاء والصورة والاسم وتاريخ ومكان الميلاد، مع صفحة فارغة تمامًا غير الأخيرة', 'صورتان تطابقان مواصفات صورة التأشيرة، مكتوب خلفهما الاسم وتاريخ الميلاد', 'إثبات الدعم المالي لك ولمرافقيك أثناء الإقامة في كندا'], note: 'قائمة المستندات الرسمية لتأشيرة الزيارة (IMM 5484) من وزارة الهجرة الكندية. تفاصيل بعض البنود تختلف حسب مكتب التأشيرة المسؤول.', src: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/imm5484.html', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Jordan: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل', 'صورة شخصية بحجم صورة الجواز'], note: 'المستندات المطلوبة حسب بوابة التأشيرة الإلكترونية الأردنية الرسمية. يُنصح بالتأكد من السفارة الأردنية قبل السفر.', src: 'https://jordan.gov.jo/EN/Pages/Travel_Visas', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Ecuador: { time: '', docs: ['صورة ملونة حديثة بصيغة JPG بحد أقصى 1 ميغابايت، مقاس 5x5 سم، بخلفية بيضاء', 'جواز سفر ساري 6 أشهر على الأقل', 'شهادة السوابق الجنائية الأصلية من بلد الجنسية أو الإقامة خلال آخر 5 سنوات، مترجمة ومصدقة بالأبوستيل أو موثقة (صالحة 180 يومًا)', 'إثبات وسائل عيش مشروعة حسب الاتفاق الوزاري رقم 70 لسنة 2024', 'سداد الرسوم (طلب 50 دولارًا + إصدار 30 دولارًا)'], note: 'تأشيرة زائر سياحي 90 يومًا حسب بوابة الحكومة الإكوادورية الرسمية. قد تطلب السلطة مستندات أخرى.', src: 'https://www.gob.ec/mremh/tramites/concesion-visa-visitante-temporal-turista-90-dias', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Bolivia: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل', 'نموذج الإقرار المشفوع بيمين لطلب التأشيرة', 'شهادة تطعيم الحمى الصفراء عند زيارة مناطق عالية الخطورة', 'إثبات القدرة المالية بكشف حساب بنكي أو بطاقة ائتمان', 'صورة حديثة 4x4 بخلفية حمراء'], note: 'متطلبات التأشيرة السياحية حسب سفارة بوليفيا الرسمية في القاهرة.', src: 'https://embajadas.cancilleria.gob.bo/egipto/visas/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Nepal: { time: '', docs: ['جواز سفر ساري', 'صورة شخصية بحجم صورة الجواز بخلفية فاتحة', 'رسوم التأشيرة بالدولار الأمريكي أو عملة قابلة للتحويل'], note: 'متطلبات تأشيرة السياحة حسب هيئة سياحة نيبال الرسمية.', src: 'https://ntb.gov.np/en/plan-your-trip/before-you-come/tourist-visa', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Colombia: { time: '', docs: ['جواز سفر ساري بحالة جيدة وبه صفحتان فارغتان على الأقل', 'صورتان شخصيتان حديثتان 3x3 ملونتان بخلفية بيضاء', 'مستندات تثبت قدرة مالية كافية للإقامة كسائح', 'إذا كانت هناك دعوة: خطاب أو مستند يثبت الملاءة المالية للداعي', 'إيصال سداد رسم دراسة الطلب 56 دولارًا'], note: 'متطلبات تأشيرة السياحة حسب وزارة الخارجية الكولومبية.', src: 'https://www.cancilleria.gov.co/en/tourist-visa', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Togo: { time: '', docs: ['نسخة ممسوحة من أول ثلاث صفحات من الجواز، صالحة أكثر من 3 أشهر بعد التأشيرة المطلوبة (إلزامي)', 'صورة شخصية حديثة (إلزامي)', 'تأمين سفر (موصى به، اختياري)', 'كشف حساب أو شهادة بنكية تثبت موارد مالية كافية (اختياري)'], note: 'مستندات تأشيرة السياحة والأعمال حسب بوابة توغو الرسمية.', src: 'https://neo.voyage.gouv.tg/about', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Ethiopia: { time: '', docs: ['صورة شخصية حديثة بحجم صورة الجواز', 'نسخة من جواز السفر ساري 6 أشهر على الأقل من تاريخ الدخول المتوقع'], note: 'تأشيرة سياحة إلكترونية دخول واحد حسب بوابة إثيوبيا الرسمية.', src: 'https://www.evisa.gov.et/information/tourist', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Pakistan: { time: '', docs: ['صورة شخصية', 'جواز السفر'], note: 'تأشيرة سياحة فردية حتى 3 أشهر حسب بوابة باكستان الرسمية للتأشيرة الإلكترونية.', src: 'https://visa.nadra.gov.pk/tourist-visa/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Zambia: { time: '', docs: ['صورة شخصية بحجم صورة الجواز', 'نسخة من جواز سفر مقدم الطلب', 'خطاب من مقدم الطلب موجه إلى المدير العام وموقّع منه'], note: 'تأشيرة سياحة حسب جدول المتطلبات الرسمي. يجب أن تكون كل المستندات بصيغة JPG أو PNG أو TIFF.', src: 'https://www.zambiaimmigration.gov.zm/for-visitors/visa-requirements-by-purpose-of-visit/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Seychelles: { time: '', docs: ['مسح أو رفع صفحة صورة جواز السفر', 'صورة المسافر', 'بيانات الرحلة', 'الإجابة على أسئلة الصحة والجمارك المطلوبة', 'نسخة من تصريح إقامة ساري (للمقيمين غير المواطنين)', 'سداد رسم التصريح'], note: 'تصريح سفر إلكتروني (Travel Authorisation) حسب صفحة المتطلبات الرسمية.', src: 'https://seychelles.govtas.com/en/FAQ/30b8e2aa-7154-4927-9653-9f0d57f65ca4', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Angola: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل ونسخة من صفحة البيانات والصورة بصيغة JPEG بحد أقصى 70 كيلوبايت', 'صورة شخصية بخلفية بيضاء بعرض 381-571 بكسل وارتفاع 496-744 بكسل بصيغة JPEG بحد أقصى 200 كيلوبايت', 'شهادة تطعيم دولية سارية', 'رسم التأشيرة 36,600 كوانزا يُدفع نقدًا عند الحدود'], note: 'متطلبات تأشيرة السياحة حسب بوابة SME الرسمية (المرسوم الرئاسي 189/23).', src: 'https://www.sme.gov.ao/ao/perguntas-frequentes/evisa-english-version/', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Kenya: { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل وبه صفحة فارغة واحدة على الأقل', 'صورة شخصية (سيلفي أو صورة بمواصفات الجواز)', 'بيانات التواصل: بريد إلكتروني ورقم هاتف', 'وسيلة دفع: بطاقة ائتمان أو خصم'], note: 'المطلوب حسب صفحة كيف تقدم الرسمية. رسم ETA القياسي 30 دولارًا لدخول واحد، والسعر المعروض يشمل الرسوم وخدمتنا.', src: 'https://evisa.go.ke/how-to-apply', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  'Sri Lanka': { time: '', docs: ['جواز سفر ساري 6 أشهر على الأقل من تاريخ الوصول', 'أموال كافية لتغطية نفقات الإقامة'], note: 'هذه متطلبات منفذ الوصول حسب موقع ETA الرسمي. الـ ETA صالحة 30 يومًا من الوصول وقابلة للتمديد حتى 6 أشهر، ويجب حمل نسخة من الموافقة.', src: 'https://www.eta.gov.lk/slvisa/visainfo/apply.jsp?locale=en_US', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['bank','كشف حساب بنكي',false]] },
  Tanzania: { time: '', docs: ['نسخة من صفحة بيانات جواز السفر ساري 6 أشهر على الأقل وبه صفحة تأشيرة فارغة واحدة على الأقل', 'صورة شخصية ملونة بخلفية سادة، لا تزيد عن 45×35 مم، بصيغة JPG وحجم لا يزيد عن 500 كيلوبايت', 'سداد رسم التأشيرة'], note: 'تأشيرة الدخول الواحد للسياحة (Ordinary Visa) حسب دليل التأشيرات الرسمي. يجب إظهار تذكرة العودة عند الوصول.', src: 'https://visa.immigration.go.tz/guidelines', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Uzbekistan: { time: '', docs: ['صورة شخصية بمواصفات ICAO DOC9303', 'نسخة واضحة من صفحة بيانات جواز السفر بحجم لا يزيد عن 500 كيلوبايت', 'بطاقة Visa لسداد الرسم القنصلي 20 دولارًا'], note: 'التأشيرة الإلكترونية تُرسل PDF على البريد ويجب تقديمها مطبوعة أو إلكترونيًا عند الحدود مع جواز السفر المطابق للبيانات.', src: 'https://e-visa.gov.uz/what-you-need-to-know', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true]] },
  Uganda: { time: '', docs: ['نسخة من صفحة بيانات جواز السفر ساري 6 أشهر على الأقل', 'صورة شخصية حديثة بمواصفات جواز السفر (خلال آخر 6 أشهر)'], note: 'تأشيرة سياحة دخول واحد حتى 3 أشهر. الموافقة صالحة 90 يومًا من الإصدار ويجب السفر خلالها.', src: 'https://immigration.go.ug/services/tourist-visa', form: [['passport','صورة الجواز (صفحة البيانات)',true], ['photo','صورة شخصية حديثة بخلفية بيضاء',true], ] },
  Serbia: { time: '30 يوم', docs: ['كشف حساب بنكي ٦ شهور', 'جواز سفر ساري', 'إثبات وظيفة', 'تأمين طبي', 'صورة شخصية'], note: 'تأشيرة سياحية فقط، والعمل غير مسموح بها. الموافقة أو الرفض قرار السفارة وحدها، ومفيش أي ضمان للحصول على التأشيرة.', src: '' },
  Armenia: { time: 'معالجة الطلب عادة 3 أيام عمل (البوابة الرسمية)', docs: ['صورة صفحة بيانات جواز السفر', 'صورة شخصية حديثة بخلفية بيضاء', 'تأمين طبي للسفر', 'كشف حساب بنكي'], note: 'عليك: جواز السفر والصورة والتأمين الطبي وكشف الحساب البنكي. علينا: حجز الطيران وإثبات الإقامة. تتطلب أرمينيا للمصريين شروطًا خاصة وقد تطلب مستندات إضافية قبل القرار.', src: 'https://www.mfa.am/en/visa', form: [['passport', 'صورة الجواز (صفحة البيانات)', true], ['photo', 'صورة شخصية حديثة بخلفية بيضاء', true], ['insurance', 'تأمين طبي للسفر', true], ['bank', 'كشف حساب بنكي', true]] },
  Moldova: { time: 'فحص الطلب حتى 10 أيام تقويمية وقد يمتد إلى 20 يومًا', docs: ['جواز سفر ساري', 'صورة شخصية حديثة', 'تأمين طبي للسفر يغطي كامل مدة الإقامة', 'كشف حساب بنكي (لا يقل عن 30 يورو يوميًا وبحد أدنى 300 يورو)'], note: 'الرسوم القنصلية الرسمية لتأشيرة الإقامة القصيرة (C) هي 60 يورو حسب بوابة التأشيرة الإلكترونية المولدوفية (evisa.gov.md)، وهي مشمولة في السعر الإجمالي المعروض أعلاه، ولا يُدفع أي مبلغ آخر.', src: 'https://www.mfa.gov.md/en/content/types-visas-requirements' },
  Georgia: { time: 'لا يقل عن 5 أيام عمل لاتخاذ القرار', docs: ['جواز سفر ساري 3 أشهر بعد انتهاء التأشيرة وبه صفحتان فارغتان', 'صورة شخصية خلال آخر 6 أشهر', 'بطاقة فيزا أو ماستر للدفع'], note: 'الرسوم 20 دولارًا + 2% رسوم بوابة الدفع. التقديم بالإنجليزية.', src: 'https://www.evisa.gov.ge/GeoVisa/en/Home/FAQ' },
  Azerbaijan: { time: 'التأشيرة الإلكترونية العادية خلال 3 أيام عمل (أو 3 ساعات للمستعجلة)', docs: ['جواز سفر ساري 3 أشهر بعد انتهاء التأشيرة', 'بطاقة فيزا أو ماستر أو UnionPay أو JCB للدفع'], note: 'الرسم الرسمي 20 دولارًا + 9 دولارات رسوم خدمة. لم نتأكد بعد أن جواز المصريين مؤهل للتأشيرة الإلكترونية، لذلك لا يظهر سعر وتُؤكد الأهلية قبل الدفع.', src: 'https://evisa.gov.az/information' },
  Bhutan: { time: '', docs: [], note: 'رسوم التأشيرة الرسمية 40 دولارًا للشخص (غير قابلة للاسترداد). رسوم التنمية المستدامة (SDF) إلزامية ومنفصلة ويدفعها المسافر: 200 دولار للشخص في الليلة، وبخصم 50% للمدفوعين بالدولار الأمريكي تصبح 100 دولار للشخص في الليلة (ساري حتى 31 أغسطس 2027)، حسب الموقع الرسمي. السعر المعروض يشمل رسوم التأشيرة وخدمتنا فقط.', src: 'https://www.visit.doi.gov.bt/help/faq' },
  Montenegro: { time: '', docs: ["جواز سفر ساري وصورة منه", "صورة شخصية 3.5×4.5 سم", "كشف حساب بنكي لآخر 3 شهور", "إثبات وظيفة باللغة الإنجليزية أو شهادة قيد جامعي للطلاب", "سجل تجاري وبطاقة ضريبية مترجمان إلى الإنجليزية من مكتب ترجمة معتمد لأصحاب الأعمال", "تأمين سفر دولي ساري أثناء الإقامة في مونتينيجرو"], note: 'متطلبات ورسوم مونتينيجرو للمصريين لم تُؤكد بعد من مصدر رسمي، وتُؤكد قبل الدفع.', src: '' }
};
window.keConfirm = () => confirm(LANG === 'en' ? "Egyptians are exempt from the Kenya eTA for stays up to 60 days. Continue only if you will stay longer than 60 days. Continue?" : "المصريون معفون من تصريح السفر الإلكتروني لكينيا للإقامة حتى 60 يومًا. تابع فقط إذا كنت ستقيم أكثر من 60 يومًا. هل تريد المتابعة؟");
const stripUrl = x => String(x == null ? '' : x).replace(/https?:\/\/\S+/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,،])/g, '$1').trim();
function vDest(en) {
  if (en === 'Iraq') return vVisas();
  const ncat = natCat(en);
  if (ncat === 'req' && totalOf(en) == null) {
    const inf3 = destInfo(en), ttl3 = 'تأشيرة ' + inf3.ar;
    return `${topbar(ttl3, 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(inf3.cc)}<h2>${esc(ttl3)}</h2></div>
    <div class="pricebox"><span>${LANG === 'en' ? 'Applied for at the embassy' : 'تُطلب من السفارة'}</span><b>${LANG === 'en' ? 'No fixed price' : 'بدون سعر ثابت'}</b></div>
    <div class="note">${LANG === 'en' ? 'This visa is applied for at the embassy for your nationality. We can help with an official invitation where one is available, and we confirm the requirements and the price before anything is paid.' : 'التأشيرة دي بتتطلب من السفارة لجنسيتك. نقدر نساعدك بدعوة رسمية لو متاحة، وبنأكد المتطلبات والسعر قبل أي دفع.'}</div></div>
  <div class="card"><div class="small">${LANG === 'en' ? 'The airline and the border officer confirm the conditions at travel time.' : 'الشروط تُؤكدها شركة الطيران وضابط الحدود وقت السفر.'}</div></div>
  </div>${nav('visas')}`;
  }
  if (ncat === 'free' || ncat === 'voa') {
    const inf2 = destInfo(en), ttl = 'تأشيرة ' + inf2.ar;
    const msg = ncat === 'free'
      ? (LANG === 'en' ? 'Visa-free for your nationality. No visa fee and no application through us.' + (en === 'Kenya' ? ' The exemption covers stays up to 60 days; a longer stay needs the eTA. Since 5 October 2026 inbound travellers also need travel health insurance.' : '') : 'من غير تأشيرة لجنسيتك. مفيش رسوم تأشيرة ولا تقديم من خلالنا.' + (en === 'Kenya' ? ' الإعفاء لحد 60 يوم، ولو هتقعد أكتر لازم eTA. ومن 5 أكتوبر 2026 لازم تأمين صحي للسفر للدخول.' : ''))
      : (LANG === 'en' ? 'Visa on arrival for your nationality. It is issued at the border; no application through us.' : 'تأشيرة عند الوصول لجنسيتك. تُستخرج عند الوصول، ومفيش تقديم من خلالنا.');
    return `${topbar(ttl, 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(inf2.cc)}<h2>${esc(ttl)}</h2></div>
    <div class="pricebox"><span>${ncat === 'free' ? (LANG === 'en' ? 'Visa-free' : 'بدون تأشيرة') : (LANG === 'en' ? 'Visa on arrival' : 'تأشيرة عند الوصول')}</span><b>${LANG === 'en' ? 'No fee' : 'بدون رسوم'}</b></div>
    <div class="note">${msg}</div></div>
  <div class="card"><div class="small">${LANG === 'en' ? 'The airline and the border officer confirm the conditions at travel time.' : 'الشروط تُؤكدها شركة الطيران وضابط الحدود وقت السفر.'}</div></div>
  </div>${nav('visas')}`;
  }
  const dDocs = (DETAILS[en] && LANG === 'en' && DETAILS[en].docs_en) ? DETAILS[en].docs_en : (DETAILS[en] ? DETAILS[en].docs : []);
  const d = destList().find(x => x.en === en) || { en, st: 'تأشيرة إلكترونية', stay: '' };
  const info = destInfo(en), t = totalOf(en), ke = en === 'Kenya' && state.nat === 'مصري';
  return `${topbar('تأشيرة ' + esc(info.ar), 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>تأشيرة ${esc(info.ar)}</h2></div>

    ${ke ? `<div class="note" style="border:2px solid #F5B301;background:#FFF8E1;color:#071644;font-weight:700;margin-bottom:10px">${"المصري مش محتاج eTA لكينيا لحد 60 يوم"}</div>` : ''}${t != null ? `<div class="pricebox"><span>${ke ? "للإقامة أكثر من 60 يومًا فقط، شامل كل الرسوم" : 'شامل كل الرسوم'}</span><b>${priceStr(en)}</b></div>${fx(priceStr(en))}` : en === 'Bahrain' ? '' : (ZERO_FEE[en] && ZERO_FEE[en].includes(state.nat) ? `<div class="pricebox"><span>${LANG === 'en' ? 'No visa fee applies for your nationality' : 'لا توجد رسوم تأشيرة لهذه الجنسية'}</span></div>` : `<div class="pricebox"><span>يتأكد السعر قبل الدفع</span></div>`)}</div>
    ${en === 'Bahrain' ? bahrainCard(1) : ''}
    ${DETAILS[en] && !dDocs.length && !['Bhutan','Mauritania','Ghana'].includes(en) ? '' : DETAILS[en] ? `<div class="card"><div class="sec-title" style="margin-top:0">المستندات</div>${dDocs.length ? `<ul class="list">${dDocs.map(x => `<li>${esc(stripUrl(x))}</li>`).join('')}</ul>` : ''}${['Bhutan','Mauritania','Ghana'].includes(en) ? `<div class="small">${esc(stripUrl(DETAILS[en].note))}</div>` : ''}</div>` : `<div class="card"><div class="sec-title" style="margin-top:0">المستندات</div><ul class="list"><li>صورة جواز السفر (صفحة البيانات)</li><li>صورة شخصية حديثة بخلفية بيضاء</li></ul><div class="small">قد تُطلب مستندات إضافية حسب الوجهة، وسنبلغك بها بعد مراجعة طلبك.</div></div>`}
    ${['Singapore','Philippines','Thailand'].includes(en) ? `<div class="note">${en === 'Singapore' ? (LANG==='en'?'Filed through an authorised visa agent. Processing: 3-5 working days.':'يتم التقديم من خلال وكيل تأشيرات معتمد. المعالجة: 3-5 أيام عمل.') : en === 'Philippines' ? (LANG==='en'?'E-visa for Egyptian and Sudanese nationals through the Cairo mission, including permanent residents in Egypt. Other nationalities retain their current route. Single entry. Processing: 7-12 working days.':'تأشيرة إلكترونية للمصريين والسودانيين من خلال بعثة القاهرة، بما في ذلك المقيمون إقامة دائمة في مصر. باقي الجنسيات حسب مسارها الحالي. دخول واحد. المعالجة: 7-12 يوم عمل.') : (LANG==='en'?'Single-entry tourist e-visa, stay up to 60 days. Available through Cairo to Egyptian, Sudanese, Djibouti and Eritrean nationals, and other nationalities holding Egyptian residency. Proof of Egyptian residency is required for other nationalities.':'تأشيرة سياحية إلكترونية لدخول واحد وإقامة حتى 60 يومًا. متاحة من خلال القاهرة للمصريين والسودانيين وجيبوتي وإريتريا، وللجنسيات الأخرى الحاملة لإقامة مصرية. إثبات الإقامة المصرية مطلوب للجنسيات الأخرى.')}</div>` : ''}
    ${en === 'Turkey' && state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${en === 'Morocco' ? `<div class="note">${LANG === 'en' ? "The Morocco e-visa is open only to a fixed list of nationalities, and to residents holding a valid residence permit in the EU, USA, Canada, UK, Japan, Norway, New Zealand, UAE or Switzerland. An Egyptian resident in Egypt applies at the Moroccan embassy in Cairo. A trade-fair registration opens the event e-visa track (fee shown at payment)." : "التأشيرة الإلكترونية للمغرب متاحة لقائمة جنسيات محددة فقط، وللمقيمين إقامة سارية في الاتحاد الأوروبي أو أمريكا أو كندا أو بريطانيا أو اليابان أو النرويج أو نيوزيلندا أو الإمارات أو سويسرا. المصري المقيم في مصر يقدم من سفارة المغرب في القاهرة. تسجيلك في معرض تجاري يفتح لك مسار تأشيرة المعرض الإلكترونية (الرسوم تظهر عند الدفع)."}</div>` : ''}
    ${en === 'Serbia' ? `<div class="note">${LANG === 'en' ? 'Tourist visa only; work is not permitted. Approval or refusal is the embassy\'s decision alone, with no guarantee of a visa.' : 'تأشيرة سياحية فقط، والعمل غير مسموح بها. الموافقة أو الرفض قرار السفارة وحدها، ومفيش أي ضمان للحصول على التأشيرة.'}</div>` : ''}
    <div class="note">${d.cond ? 'هذه الوجهة لها شروط خاصة لجنسيتك. ' : ''}السعر والمتطلبات تُؤكد لجنسيتك من الموقع الرسمي قبل الدفع.</div>
    ${en === 'Bahrain' ? '' : `<a class="bigbtn" href="#/apply/dest/${encodeURIComponent(en)}"${ke ? ' onclick="return window.keConfirm()"' : ''}>${ke ? "قدم الآن (لأكثر من 60 يومًا فقط)" : 'قدم الآن'}</a>`}
  </div>${nav('visas')}`;
}

/* ----- EU embassy appointments ----- */
const EU_C = [['ألمانيا', 'Germany'], ['فرنسا', 'France'], ['إيطاليا', 'Italy'], ['إسبانيا', 'Spain'], ['هولندا', 'Netherlands'], ['اليونان', 'Greece'], ['النمسا', 'Austria'], ['بلجيكا', 'Belgium'], ['سويسرا', 'Switzerland'], ['السويد', 'Sweden'], ['الدنمارك', 'Denmark'], ['النرويج', 'Norway'], ['فنلندا', 'Finland'], ['بولندا', 'Poland'], ['التشيك', 'Czechia'], ['المجر', 'Hungary'], ['البرتغال', 'Portugal'], ['رومانيا', 'Romania'], ['بلغاريا', 'Bulgaria'], ['كرواتيا', 'Croatia'], ['سلوفاكيا', 'Slovakia'], ['سلوفينيا', 'Slovenia'], ['ليتوانيا', 'Lithuania'], ['لاتفيا', 'Latvia'], ['إستونيا', 'Estonia'], ['مالطا', 'Malta'], ['لوكسمبورج', 'Luxembourg'], ['أيسلندا', 'Iceland']];
function euMonths() { const out = [], d = new Date(); d.setDate(1); for (let i = 0; i < 18; i++) { out.push([d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), d.toLocaleDateString(LANG === 'en' ? 'en-US' : 'ar-EG', { month: 'long', year: 'numeric' })]); d.setMonth(d.getMonth() + 1); } return out; }
function vEU() {
  const tr = (a, e) => (LANG === 'en' ? e : a);
  delete draft.files.eupass;
  const mo = euMonths().map(([v, x]) => `<option value="${v}">${x}</option>`).join('');
  const em = EU_C.map(([a, e]) => `<option value="${a}">${tr(a, e)}</option>`).join('');
  return `${topbar(tr('حجز مواعيد الاتحاد الأوروبي', 'EU embassy appointments'), tr('مواعيد سفارات الشنجن فقط', 'Schengen embassy appointments only'))}
  <div class="screen"><div class="card" style="display:flex;justify-content:center">${euFlag(84)}</div>
  <form id="feu">
    <label class="f"><span>${tr('السفارة *', 'Embassy *')}</span><select class="in" name="embassy" required><option value="">${tr('اختر السفارة', 'Choose an embassy')}</option>${em}</select></label>
    <label class="f"><span>${tr('مكان الموعد *', 'Appointment city *')}</span><select class="in" name="city" required><option value="Cairo">${tr('القاهرة', 'Cairo')}</option><option value="Alexandria">${tr('الإسكندرية', 'Alexandria')}</option></select></label>
    <label class="f"><span>${tr('أقرب شهر مناسب لك *', 'Earliest month that suits you *')}</span><select class="in" name="mfrom" required>${mo}</select></label>
    <label class="f"><span>${tr('أبعد شهر مناسب لك *', 'Latest month that suits you *')}</span><select class="in" name="mto" required>${mo}</select></label>
    <label class="f"><span>${tr('نوع الموعد *', 'Appointment type *')}</span><select class="in" name="atype" required><option value="business">${tr('بيزنس', 'Business')}</option><option value="tourism">${tr('سياحة', 'Tourism')}</option><option value="family">${tr('عائلة', 'Family')}</option></select></label>
    <div class="upl"><div class="t"><span>${tr('صورة الجواز', 'Passport photo')}</span><span class="req">${tr('مطلوب', 'Required')}</span></div><input type="file" data-k="eupass" accept="image/*,application/pdf"><div class="ok" id="ok-eupass"></div></div>
    <label class="f"><span>${tr('رقم الواتساب *', 'WhatsApp number *')}</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('البريد الإلكتروني *', 'Email *')}</span><input class="in ltr" name="email" type="email" required></label>
    <div class="note">${tr('سعر حجز الموعد بيتحدد حسب الدولة ونوع التأشيرة والمواعيد المتاحة، ومفيش سعر ثابت لأي سفارة. ابعتلنا طلبك وهنبلغك بالسعر والموعد المتاح على واتساب.', 'The appointment price depends on the country, the visa type and the appointments available. There is no fixed price per embassy. Send your request and we tell you the price and the available slot on WhatsApp.')}</div>
    <button class="bigbtn" type="submit" id="send">${tr('إرسال طلب الموعد', 'Submit appointment request')}</button></form></div>${nav('home')}`;
}

function minTravel() { const d = new Date(); d.setMonth(d.getMonth() + 1); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function travelHint() { return LANG === 'en' ? 'The earliest travel date is one month after today (the invitation issue date), because the embassy takes 21 to 30 working days to process the visa.' : 'أقرب تاريخ سفر بعد شهر من اليوم (تاريخ إصدار الدعوة)، لأن السفارة تحتاج من 21 إلى 30 يوم عمل لإصدار التأشيرة.'; }
/* ----- exhibition / conference invitations ----- */
const EXH_USD = 200;
function vExh() {
  const tr = (a, e) => (LANG === 'en' ? e : a);
  delete draft.files.exhpass;
  const mo = euMonths().map(([v, x]) => `<option value="${v}">${x}</option>`).join('');
  const grp = (lab, labEn, arr) => `<optgroup label="${LANG === 'en' ? labEn : lab}">${arr.map(([a, e]) => `<option value="${a}">${LANG === 'en' ? e : a}</option>`).join('')}</optgroup>`;
  const opts = grp('دول الاتحاد الأوروبي', 'EU countries', [['النمسا', 'Austria'], ['بلجيكا', 'Belgium'], ['بلغاريا', 'Bulgaria'], ['كرواتيا', 'Croatia'], ['قبرص', 'Cyprus'], ['التشيك', 'Czechia'], ['الدنمارك', 'Denmark'], ['إستونيا', 'Estonia'], ['فنلندا', 'Finland'], ['فرنسا', 'France'], ['ألمانيا', 'Germany'], ['اليونان', 'Greece'], ['المجر', 'Hungary'], ['أيرلندا', 'Ireland'], ['إيطاليا', 'Italy'], ['لاتفيا', 'Latvia'], ['ليتوانيا', 'Lithuania'], ['لوكسمبورج', 'Luxembourg'], ['مالطا', 'Malta'], ['هولندا', 'Netherlands'], ['بولندا', 'Poland'], ['البرتغال', 'Portugal'], ['رومانيا', 'Romania'], ['سلوفاكيا', 'Slovakia'], ['سلوفينيا', 'Slovenia'], ['إسبانيا', 'Spain'], ['السويد', 'Sweden']]) +
    grp('كندا', 'Canada', [['كندا', 'Canada']]) + grp('أستراليا', 'Australia', [['أستراليا', 'Australia']]) +
    grp('دول البلقان', 'Balkans', [['ألبانيا', 'Albania'], ['البوسنة والهرسك', 'Bosnia and Herzegovina'], ['كوسوفو', 'Kosovo'], ['مقدونيا الشمالية', 'North Macedonia'], ['الجبل الأسود (مونتينيجرو)', 'Montenegro'], ['صربيا', 'Serbia']]) +
    grp('أمريكا الشمالية', 'North America', [['الولايات المتحدة', 'United States'], ['المكسيك', 'Mexico']]) +
    grp('أمريكا الجنوبية', 'South America', [['الأرجنتين', 'Argentina'], ['بوليفيا', 'Bolivia'], ['البرازيل', 'Brazil'], ['تشيلي', 'Chile'], ['كولومبيا', 'Colombia'], ['الإكوادور', 'Ecuador'], ['غيانا', 'Guyana'], ['باراجواي', 'Paraguay'], ['بيرو', 'Peru'], ['سورينام', 'Suriname'], ['أوروجواي', 'Uruguay'], ['فنزويلا', 'Venezuela']]);
  return `${topbar(tr('دعوات معارض ومؤتمرات', 'Exhibition & conference invitations'), tr('الاتحاد الأوروبي وجميع دول العالم', 'EU and all countries worldwide'))}
  <div class="screen"><form id="fexh">
    <label class="f"><span>${tr('الدولة المطلوبة *', 'Country *')}</span><select class="in" name="country" required><option value="">${tr('اختر الدولة', 'Choose a country')}</option>${opts}</select></label>
    <label class="f"><span>${tr('نوع الدعوة *', 'Invitation type *')}</span><select class="in" name="etype" required><option value="معرض">${tr('معرض', 'Exhibition')}</option><option value="مؤتمر">${tr('مؤتمر', 'Conference')}</option></select></label>
    <div class="upl"><div class="t"><span>${tr('صورة الجواز', 'Passport photo')}</span><span class="req">${tr('مطلوب', 'Required')}</span></div><input type="file" data-k="exhpass" accept="image/*,application/pdf"><div class="ok" id="ok-exhpass"></div></div>
    <label class="f"><span>${tr('تاريخ السفر (من) *', 'Travel date (from) *')}</span><input class="in ltr" name="travel_from" type="date" required min="${minTravel()}"></label>
    <label class="f"><span>${tr('تاريخ السفر (إلى) *', 'Travel date (to) *')}</span><input class="in ltr" name="travel_to" type="date" required min="${minTravel()}"></label>
    <div class="note">${travelHint()}</div>
    <label class="f"><span>${tr('رقم الواتساب (هتوصلك عليه الدعوة) *', 'WhatsApp number (the invitation is sent here) *')}</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('رقم احتياطي *', 'Backup phone number *')}</span><input class="in ltr" name="emergency_phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('البريد الإلكتروني (هتوصلك عليه الدعوة) *', 'Email (the invitation is sent here) *')}</span><input class="in ltr" name="email" type="email" required></label>
    <div class="pricebox" style="margin-bottom:10px"><span>${tr('السعر', 'Price')}</span><b>$${EXH_USD}</b></div>${FXN}
    <div class="note">${tr('بعد الإرسال هتدفع، وبنجهز لك الدعوة ونبعتها لك.', 'After submitting you pay, then we prepare the invitation and send it to you.')}</div>
    <button class="bigbtn" type="submit" id="send">${tr('إرسال الطلب', 'Submit request')}</button></form></div>${nav('home')}`;
}

/* ----- apply wizard ----- */
const draft = { step: 1, data: {}, files: {} };
function productFor(kind, en) {
  if (ALB[kind]) { const p = ALB[kind]; return { title: p.title, docs: p.docs, travel: p.travel, usd: p.usd ?? null, eur: p.eur ?? null, egp: p.egp ?? null, ptext: priceText(p), dest_en: p.dest_en || 'Albania', dest_ar: p.dest_ar || 'ألبانيا', visa_kind: p.id }; }
  const info = destInfo(en), t = totalOf(en), tiers = tiersOf(en);
  if (tiers) { const k = (draft.en === en && draft.data.tier) || (defTier(en) || tiers[0]).k, x = tiers.find(y => y.k === k) || defTier(en) || tiers[0], tot = x.usd + MARGIN; return { title: 'تأشيرة ' + info.ar + ' - ' + tierName(x), docs: (DETAILS[en] && DETAILS[en].form) || [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true]], travel: false, usd: tot, ptext: '$' + tot, dest_en: en, dest_ar: info.ar, visa_kind: 'catalog' }; }
  return { title: 'تأشيرة ' + info.ar, docs: (DETAILS[en] && DETAILS[en].form) || [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true], ['other', 'مستندات أخرى (إن طُلبت)', false]], travel: false, usd: (t != null && priceStr(en) !== '$' + t) ? null : t, ptext: t != null ? priceStr(en) : '', dest_en: en, dest_ar: info.ar, visa_kind: 'catalog' };
}
function vApply(kind, en) {
  const key = kind + '|' + (en || '');
  draft.kind = kind; draft.en = en;
  if (draft.key !== key) { Object.assign(draft, { key, step: 1, data: { nationality: state.nat }, files: {} }); }
  const p = productFor(kind, en);
  const bar = kind === 'inv' ? '' : `<div class="steps-bar"><div class="${draft.step >= 1 ? 'on' : ''}">١ بياناتك</div><div class="${draft.step >= 2 ? 'on' : ''}">٢ المستندات</div><div class="">٣ دفع وتتبع</div></div>`;
  const d = draft.data;
  let body;
  if (kind === 'inv') {
    body = `<div class="note">دعوة سياحية من شركة سياحة ألبانية مسجلة</div><form id="finv">
      <div class="upl"><div class="t"><span>صورة الجواز</span><span class="req">مطلوب</span></div><input type="file" data-k="passport" accept="image/*,application/pdf"><div class="ok" id="ok-passport">${draft.files.passport ? '✓ ' + esc(draft.files.passport.name) : ''}</div></div>
      <label class="f"><span>تاريخ السفر (من) *</span><input class="in ltr" name="travel_from" type="date" required min="${minTravel()}" value="${esc(d.travel_from)}"></label>
      <label class="f"><span>تاريخ السفر (إلى) *</span><input class="in ltr" name="travel_to" type="date" required min="${minTravel()}" value="${esc(d.travel_to)}"></label>
      <div class="note">${travelHint()}</div>
      <label class="f"><span>رقم الواتساب لإرسال الدعوة عليه *</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.phone)}"></label>
      <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required value="${esc(d.email)}"></label>
      <button class="bigbtn" type="submit" id="send">إرسال الطلب والانتقال للدفع</button></form>`;
  } else if (draft.step === 1) {
    body = `<form id="f1">
      <label class="f"><span>الاسم الكامل *</span><input class="in" name="name" required value="${esc(d.name)}"></label>
      <label class="f"><span>رقم التواصل (واتساب) *</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.phone)}"></label>
      <label class="f"><span>رقم طوارئ *</span><input class="in ltr" name="emergency_phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.emergency_phone)}"></label>
      <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required value="${esc(d.email)}"></label>
      ${kind === 'dest' && tiersOf(en) ? `<label class="f"><span>مدة التأشيرة *</span><select class="in" name="tier" required>${tiersOf(en).map(x => `<option value="${x.k}" ${(d.tier || (defTier(en) || tiersOf(en)[0]).k) === x.k ? 'selected' : ''}>${tierName(x)} - $${x.usd + MARGIN}</option>`).join('')}</select></label>` : ''}
      ${kind === 'inves' ? `<label class="f"><span>نوع النشاط *</span><textarea class="in" name="activity" rows="3" required>${esc(d.activity)}</textarea></label><div class="note">يمكنك كتابة حتى 3 أنشطة (كل نشاط في سطر)</div>` : ''}
      <label class="f"><span>ملاحظات</span><textarea class="in" name="notes" rows="2">${esc(d.notes)}</textarea></label>
      <button class="bigbtn" type="submit">التالي</button></form>`;
  } else {
    body = `<form id="f2">${p.docs.map(([k, t, req]) => `<div class="upl"><div class="t"><span>${t}</span><span class="req ${req ? '' : 'opt'}">${req ? 'مطلوب' : 'اختياري'}</span></div>
      <input type="file" data-k="${k}" accept="image/*,application/pdf" ${k === 'passport' || k === 'photo' ? '' : ''}>
      <div class="ok" id="ok-${k}">${draft.files[k] ? '✓ ' + esc(draft.files[k].name) : ''}</div></div>`).join('')}
      <div class="small" style="margin-bottom:10px">الصور تُضغط تلقائيًا قبل الرفع. الملفات الأخرى بحد أقصى 8 ميجا.</div>
      <button class="bigbtn" type="submit" id="send">إرسال الطلب والانتقال للدفع</button>
      <button class="ghost" type="button" id="prev" style="margin-top:10px">رجوع للبيانات</button></form>`;
  }
  return `${topbar(p.title, p.ptext ? 'السعر: <bdi>' + p.ptext + '</bdi>' + (p.egp ? ' · ' + usdTxt(p.egp) : '') + (curLine(p) ? ' · ' + curLine(p) : '') + (kind === 'tour' ? ' (دعوة + تقديم)' : kind === 'inv' ? ' · مدة الإصدار: يوم عمل واحد' : '') : 'السعر يتأكد قبل الدفع')}
  <div class="screen">${bar}${kind === 'tour' ? '<div class="note">رسوم السفارة الرسمية تُدفع بشكل منفصل حسب الجنسية.</div>' : ''}${kind === 'tr45' ? `<div class="note">${ALB.tr45.sub}</div>` : ''}${kind === 'dest' && en === 'Kenya' && state.nat === 'مصري' ? `<div class="note" style="border:2px solid #F5B301;background:#FFF8E1;color:#071644;font-weight:700;margin-bottom:10px">${"المصري مش محتاج eTA لكينيا لحد 60 يوم"}</div>` : ''}${body}</div>${nav('visas')}`;
}

async function compress(file) {
  if (!file.type.startsWith('image/')) return { blob: file, ext: (file.name.split('.').pop() || 'pdf').toLowerCase(), type: file.type };
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const max = 1800, sc = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
    return { blob, ext: 'jpg', type: 'image/jpeg' };
  } catch { return { blob: file, ext: (file.name.split('.').pop() || 'jpg').toLowerCase(), type: file.type }; }
  finally { URL.revokeObjectURL(url); }
}
const rid = () => crypto.randomUUID();
async function upload(file, folder, kind) {
  if (file.size > 25 * 1024 * 1024) throw new Error('الملف كبير جدًا');
  const { blob, ext, type } = await compress(file);
  if (blob.size > 8 * 1024 * 1024) throw new Error('حجم الملف أكبر من 8 ميجا');
  const path = `${folder}/${kind}-${rid().slice(0, 8)}.${ext.replace(/[^a-z0-9]/g, '') || 'bin'}`;
  const { error } = await sb.storage.from('docs').upload(path, blob, { contentType: type || 'application/octet-stream', upsert: false });
  if (error) throw new Error('تعذر رفع الملف: ' + error.message);
  return path;
}
function saveLocal(code, phone) {
  const o = ls.get('gm_orders', []).filter(x => x.code !== code); o.unshift({ code, phone, at: Date.now() }); ls.set('gm_orders', o);
}

/* ----- payment ----- */
const EXPIRY_REASON = 'تم إلغاء الطلب لعدم تكملة الأوراق وسداد الرسوم';
const WARN_AR = 'طلبك رقم (…) لم يكتمل سداده ولم تكتمل أوراقه. برجاء تكميل الأوراق وسداد رسوم التأشيرة. في حالة عدم السداد وتكميل الأوراق، سيتم إلغاء طلبك خلال ٢٤ ساعة من تاريخ التقديم، ويمكنك تقديم طلب مرة أخرى حين تكمّل الأوراق.';
const WARN_EN = 'Your request (…) has not been paid and its documents are not complete. Please complete the documents and pay the visa fee. If payment and documents are not completed, your request will be cancelled within 24 hours of submission, and you can submit a new request once the documents are complete.';
const warnText = code => (LANG === 'en' ? WARN_EN : WARN_AR).replace('(…)', '(' + code + ')');
function orderHasPaymentEvidence(o) {
  return o.payment_status === 'تمام' || o.order_status === 'تمام' || !!o.receipt_path || !!o.has_receipt || !!o.paid_at || !!o.payment_reference;
}
const hoursOld = o => { const c = Date.parse(o.created_at); return Number.isFinite(c) ? (Date.now() - c) / 3600000 : 0; };
const orderArchived = o => o.order_status === 'محذوف';
const orderOpenUnpaid = o => !orderArchived(o) && !orderHasPaymentEvidence(o) && o.order_status !== 'مرفوض';
function orderExpired(o) { return orderOpenUnpaid(o) && hoursOld(o) >= 24; }
function orderWarn12(o) { const h = hoursOld(o); return orderOpenUnpaid(o) && h >= 12 && h < 24; }
function orderForDisplay(o) {
  if (!o) return o;
  if (orderExpired(o)) return { ...o, order_status: 'محذوف', owner_note: o.owner_note || EXPIRY_REASON, expired_unpaid: true };
  if (orderWarn12(o)) return { ...o, expired_warning: true };
  return o;
}
function cancellationNote(o) {
  const cancelled = o.expired_unpaid || (o.order_status === 'محذوف' && o.owner_note === EXPIRY_REASON);
  return cancelled ? `<div class="note" data-order-cancelled="true">${LANG === 'en' ? 'The request was cancelled because the documents were not completed and the fees were not paid.' : EXPIRY_REASON}</div>` : '';
}
function warningNote(o) {
  return o.expired_warning ? `<div class="note" data-order-warning="true" style="border:2px solid #F5B301;background:#FFF8E1;color:#071644;font-weight:700">${esc(warnText(o.code))}</div>` : '';
}

async function vPay(code) {
  const phone = ls.get('gm_orders', []).find(x => x.code === code)?.phone;
  if (!phone) return `${topbar('الدفع', '', { back: false })}<div class="screen"><div class="card">افتح صفحة تتبع الطلب وأدخل رقم الطلب ورقم موبايلك.<a class="bigbtn" style="margin-top:12px" href="#/track">تتبع الطلب</a></div></div>${nav('orders')}`;
  const { data: o, error } = await sb.rpc('get_order', { p_code: code, p_phone: phone });
  if (error || !o) return `${topbar('الدفع', '')}<div class="screen"><div class="card">تعذر تحميل الطلب.</div></div>${nav('orders')}`;
  return payView(o, phone);
}
function amountOf(o) {
  const saved = o.applicant?.price_text;
  if (saved && /EUR|€/.test(saved)) return saved;
  if (RETAIL_EUR[o.destination_en] != null && !orderHasPaymentEvidence(o)) return RETAIL_EUR[o.destination_en] + ' EUR';
  if (o.price_usd != null) return '$' + Number(o.price_usd);
  return o.applicant?.price_text || null;
}
function payView(o, phone) {
  o = orderForDisplay(o);
  if (o.order_status === 'محذوف') return `${topbar('طلب ' + o.code, esc(o.destination_ar || ''), {back:false})}<div class="screen"><div class="card"><b>${LANG==='en'?'Cancelled':'ملغي'}</b>${cancellationNote(o)}<div class="muted">${esc(o.code)}</div></div><a class="ghost" href="#/orders">${LANG==='en'?'Customer history':'سجل العميل'}</a></div>${nav('orders')}`;

  const amt = amountOf(o);
  const paid = o.payment_status === 'تمام', rej = o.payment_status === 'مرفوض';
  const method = state.method || o.pay_method || 'bank';
  const mdetail = method === 'bank' ? `
      <div class="kv"><span class="k">البنك</span><span class="v">${PAY.bank.name}</span></div>
      <div class="kv"><span class="k">اسم الحساب</span><span class="v">${maskName(PAY.bank.holder)}</span></div>
      <div class="kv"><span class="k">IBAN</span><span class="v">${PAY.bank.iban}</span><button class="copy" data-copy="${PAY.bank.iban}">نسخ</button></div>
      <div class="kv"><span class="k">SWIFT</span><span class="v">${PAY.bank.swift}</span><button class="copy" data-copy="${PAY.bank.swift}">نسخ</button></div>`
    : `<div class="kv"><span class="k">${method === 'vodafone' ? 'رقم فودافون كاش' : 'رقم إنستا باي'}</span><span class="v">${PAY.number}</span><button class="copy" data-copy="${PAY.number}">نسخ</button></div>
       <div class="kv"><span class="k">الاسم</span><span class="v">${maskName(PAY.bank.holder)}</span></div>`;
  const status = `<div class="card"><div class="orow"><b>حالة الدفع</b><span class="badge b-${stCls(o.payment_status)}">${paid ? 'تم الدفع' : rej ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء (الإيصال قيد التحقق)' : 'بانتظار الدفع'}</span></div>
    ${o.owner_note ? `<div class="small" style="margin-top:8px">ملاحظة من جوميا: ${esc(o.owner_note)}</div>` : ''}${warningNote(o)}</div>`;
  let pay = '';
  if (amt == null) pay = `<div class="note">سعر طلبك يتأكد من الموقع الرسمي. هنراجع الطلب ونحدد لك المبلغ النهائي هنا في التطبيق، وبعدها تدفع.</div>`;
  else if (!paid) pay = `<div class="sec-title" style="margin-top:4px">اختر وسيلة الدفع</div>
    <div class="methods">
      <button class="method ${method === 'bank' ? 'on' : ''}" data-method="bank"><span class="ic">🏦</span>تحويل بنكي</button>
      <button class="method ${method === 'vodafone' ? 'on' : ''}" data-method="vodafone"><span class="ic">📱</span>فودافون كاش</button>
      <button class="method ${method === 'instapay' ? 'on' : ''}" data-method="instapay"><span class="ic">⚡</span>إنستا باي</button></div>
    <div class="card"><div class="orow" style="margin-bottom:6px"><b>المبلغ المطلوب</b><span class="price" style="font-size:22px">${amt}</span></div>${fx(amt)}${mdetail}</div>
    <div class="card"><div class="sec-title" style="margin:0 0 8px">ارفع إيصال التحويل</div>
      <div class="upl" style="margin:0"><input type="file" id="rcpt" accept="image/*,application/pdf"><div class="ok" id="rcpt-ok"></div></div>
      <button class="bigbtn" id="subrcpt" style="margin-top:12px" ${o.has_receipt ? '' : ''}>${o.has_receipt ? 'استبدال الإيصال' : 'إرسال الإيصال'}</button>
      <div class="small" style="margin-top:8px">بعد الإرسال تراجع جوميا التحويل وتؤكد الدفع. حالة الطلب تتغير فقط بعد التأكد.</div></div>`;
  else pay = `<div class="note green">تم تأكيد الدفع. شكرًا لك.</div>`;
  return `${topbar('دفع وتتبع', 'طلب رقم ' + o.code)}<div class="screen" data-code="${o.code}" data-phone="${esc(phone)}">
    <div class="steps-bar"><div class="on">١ بياناتك</div><div class="on">٢ المستندات</div><div class="on">٣ دفع وتتبع</div></div>
    <div class="card"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${esc(o.applicant?.product_title || '')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      <div class="kv" style="margin-top:8px"><span class="k">رقم الطلب (احتفظ به)</span><span class="v">${o.code}</span><button class="copy" data-copy="${o.code}">نسخ</button></div></div>
    ${status}${pay}
    ${contactBtns('بخصوص طلبي رقم ' + o.code)}
  </div>${nav('orders')}`;
}

/* ----- track / orders ----- */
function vTrips() {
  const tr = (ar, en) => (LANG === 'en' ? en : ar);
  return `${topbar(tr('الرحلات الكاملة', 'Full trips'), tr('باقات الرحلات اللي بنوفرها', 'The trips we provide'))}
  <div class="screen">
    <a class="card" href="#/orders" style="display:flex;align-items:center;gap:10px;border:1.5px solid #0B3EDF"><span style="flex:0 0 auto;color:#0B3EDF;display:flex;width:22px">${I.search}</span><div style="flex:1"><div class="dname">${tr('قسم تتبع الطلبات', 'Order tracking')}</div><div class="muted" style="font-size:12px">${tr('تابع طلبك وحالته من هنا', 'Follow your order and its status here')}</div></div><span style="color:#0B3EDF;font-weight:800">${LANG === 'en' ? '&larr;' : '&rarr;'}</span></a>
    <div class="card"><div class="muted" style="font-size:13px;line-height:1.7">${tr('باقات الرحلات الكاملة هتظهر هنا.', 'Full trip packages will appear here.')}</div></div>
  </div>${nav('trips')}`;
}
function vTrack() {
  return `${topbar('تتبع الطلب', 'أدخل رقم الطلب ورقم الموبايل')}<div class="screen"><form id="ftrack">
    <label class="f"><span>رقم الطلب</span><input class="in ltr" name="code" placeholder="GM-XXXXXX" required style="text-transform:uppercase"></label>
    <label class="f"><span>رقم الموبايل المسجل في الطلب</span><input class="in ltr" name="phone" type="tel" required></label>
    <button class="bigbtn" type="submit">بحث</button></form></div>${nav('orders')}`;
}
async function vOrders() {
  const mine = ls.get('gm_orders', []);
  const res = await Promise.all(mine.map(async m => { const { data } = await sb.rpc('get_order', { p_code: m.code, p_phone: m.phone }); return data; }));
  const rows = res.filter(Boolean).map(orderForDisplay).filter(o => o.order_status !== 'محذوف');
  return `${topbar('طلباتي', '', { back: false })}<div class="screen">
    ${rows.length ? rows.map(o => `<a class="card" style="display:block" href="#/pay/${o.code}"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${o.code} · ${new Date(o.created_at).toLocaleDateString('ar-EG')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      ${cancellationNote(o)}${warningNote(o)}<div class="muted" style="margin-top:6px">الدفع: ${o.payment_status === 'تمام' ? 'تم الدفع' : o.payment_status === 'مرفوض' ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء' : 'بانتظار الدفع'}</div></a>`).join('') : `<div class="card" style="text-align:center"><div class="muted">لا توجد طلبات على هذا الجهاز بعد</div></div>`}
    <a class="ghost" href="#/track">تتبع طلب برقم الطلب</a></div>${nav('orders')}`;
}

/* ----- flights (price search, booking on partner sites) ----- */
const FL_TO = [["ألبانيا", "Albania", "TIA"], ["تركيا", "Turkey", "IST"], ["جورجيا", "Georgia", "TBS"], ["أوزبكستان", "Uzbekistan", "TAS"], ["كينيا", "Kenya", "NBO"], ["سريلانكا", "Sri Lanka", "CMB"], ["تنزانيا", "Tanzania", "DAR"], ["إندونيسيا", "Indonesia", "DPS"], ["الأردن", "Jordan", "AMM"], ["تايلاند", "Thailand", "BKK"], ["نيبال", "Nepal", "KTM"], ["فيتنام", "Vietnam", "SGN"], ["الفلبين", "Philippines", "MNL"], ["ماليزيا", "Malaysia", "KUL"], ["المغرب", "Morocco", "CMN"], ["تونس", "Tunisia", "TUN"], ["الجزائر", "Algeria", "ALG"], ["السعودية", "Saudi Arabia", "RUH"], ["الإمارات", "United Arab Emirates", "DXB"], ["قطر", "Qatar", "DOH"], ["الكويت", "Kuwait", "KWI"], ["البحرين", "Bahrain", "BAH"], ["عُمان", "Oman", "MCT"], ["لبنان", "Lebanon", "BEY"], ["أذربيجان", "Azerbaijan", "GYD"], ["أرمينيا", "Armenia", "EVN"], ["صربيا", "Serbia", "BEG"], ["البوسنة", "Bosnia and Herzegovina", "SJJ"], ["مالديف", "Maldives", "MLE"], ["موريشيوس", "Mauritius", "MRU"], ["سيشل", "Seychelles", "SEZ"], ["إثيوبيا", "Ethiopia", "ADD"], ["جنوب أفريقيا", "South Africa", "JNB"], ["كمبوديا", "Cambodia", "PNH"], ["كولومبيا", "Colombia", "BOG"], ["البهاما", "Bahamas", "NAS"], ["بوليفيا", "Bolivia", "LPB"], ["السودان", "Sudan", "KRT"], ["الهند", "India", "DEL"], ["الصين", "China", "PEK"], ["اليابان", "Japan", "TYO"], ["كوريا الجنوبية", "South Korea", "ICN"], ["سنغافورة", "Singapore", "SIN"], ["بريطانيا", "United Kingdom", "LON"], ["فرنسا", "France", "PAR"], ["ألمانيا", "Germany", "FRA"], ["إيطاليا", "Italy", "ROM"], ["إسبانيا", "Spain", "MAD"], ["اليونان", "Greece", "ATH"], ["قبرص", "Cyprus", "LCA"], ["هولندا", "Netherlands", "AMS"], ["سويسرا", "Switzerland", "ZRH"], ["النمسا", "Austria", "VIE"], ["روسيا", "Russia", "MOW"], ["أمريكا", "United States", "NYC"], ["كندا", "Canada", "YTO"], ["البرازيل", "Brazil", "SAO"], ["أستراليا", "Australia", "SYD"], ["نيجيريا", "Nigeria", "LOS"], ["غانا", "Ghana", "ACC"], ["السنغال", "Senegal", "DSS"], ["أوغندا", "Uganda", "EBB"], ["رواندا", "Rwanda", "KGL"], ["زنزيبار (تنزانيا)", "Tanzania", "ZNZ"]];
const FL_FROM = [["القاهرة", "Cairo", "CAI"], ["الإسكندرية", "Alexandria", "HBE"], ["شرم الشيخ", "Sharm El Sheikh", "SSH"], ["الغردقة", "Hurghada", "HRG"], ["الأقصر", "Luxor", "LXR"], ["أسوان", "Aswan", "ASW"], ["الرياض", "Riyadh", "RUH"], ["جدة", "Jeddah", "JED"], ["دبي", "Dubai", "DXB"], ["عمّان", "Amman", "AMM"], ["بغداد", "Baghdad", "BGW"], ["صنعاء", "Sanaa", "SAH"], ["تونس", "Tunis", "TUN"], ["الدار البيضاء", "Casablanca", "CMN"]];
const FL_AIR = [["مصر للطيران", "https://www.egyptair.com/ar"], ["إير كايرو", "https://www.aircairo.com/"], ["نايل إير", "https://www.nileair.com/"], ["الخطوط السعودية", "https://www.saudia.com/"], ["طيران ناس", "https://www.flynas.com/ar"], ["الخطوط التركية", "https://www.turkishairlines.com/ar-int/"], ["طيران الإمارات", "https://www.emirates.com/eg/arabic/"], ["القطرية", "https://www.qatarairways.com/ar-eg/homepage.html"], ["الاتحاد", "https://www.etihad.com/ar-eg"], ["فلاي دبي", "https://www.flydubai.com/ar/"], ["العربية للطيران", "https://www.airarabia.com/ar"], ["الملكية الأردنية", "https://www.rj.com/ar"], ["بيجاسوس", "https://www.flypgs.com/ar"], ["ويز إير", "https://wizzair.com/"], ["الخطوط الإثيوبية", "https://www.ethiopianairlines.com/"]];
function flLookup(list, v) { v = (v || '').trim(); return list.find(x => x[0] === v || x[1].toLowerCase() === v.toLowerCase()); }
const FL_NAMES = {"IA":"Iraqi Airways","CZ":"China Southern Airlines","0I":"Meraj Airlines","VR":"Cabo Verde Airlines","LS":"Jet2.com","XL":"LATAM Airlines Ecuador","SM":"Air Cairo","NW":"Northwest Airlines","IP":"Pelita Air","R0":"Sapsan","3E":"Electra Airways","CS":"Chair Airlines","OT":"Aeropelican Air Services","3D":"DoKaSch","PN":"West Air","UT":"Utair","УТ":"Turukhan","НИ":"Khabarovsk Avia","9F":"Eurostar","2O":"Redemption Inc.","X3":"TUI fly Deutschland","DM":"Arajet","DE":"Condor","Q8":"Trans Air Congo","RL":"Royal Flight","KS":"FlyJaya","TT":"Texel Air Ltd","HX":"Hong Kong Airlines","2М":"Moldavian Airlines","2N":"NG Eagle","VV":"Pattaya Airways","P5":"Wingo","UL":"SriLankan Airlines","AA":"American Airlines","5C":"Challenge Airlines IL","B4":"BeOnd","Q3":"Anguilla Air Services","VK":"ValueJet","ML":"Sky Mali","C1":"Tectimes Sudamerica","5J":"Cebu Pacific","OP":"PassionAir","Z4":"Fly Red Sea","MM":"Peach","TO":"Transavia France","4N":"Air North","SP":"SATA Air Azores","IV":"GP Aviation","CD":"Corendon Dutch Airlines","WB":"RwandAir","VU":"Vietravel Airlines","B6":"jetBlue","TC":"Air Tanzania","FJ":"Fiji Airways","BP":"Air Botswana","IW":"Wings Air","LY":"EL AL","7M":"MAYAir","ИГ":"Komiaviatrans","SV":"Saudia","ZV":"Aerus","4S":"Red Sea Airlines","6D":"SmartWings Slovakia","BC":"Skymark Airlines","N8":"National Airlines","TN":"Air Tahiti Nui","6V":"Levu","9R":"SATENA","L5":"Red Air","LK":"Lao Skyway","SW":"Air Namibia","I7":"IndiaOne Air","W7":"Wings of Lebanon","3C":"Air Chathams","H9":"Himalaya Airlines","C5":"CommutAir","N2":"aero","AF":"Air France","TS":"Air Transat","KZ":"Nippon Cargo Airlines","L6":"Mauritania Airlines","PR":"Philippine Airlines","D7":"AirAsia X","K4":"Kalitta Air","OE":"Fly One (Romania)","1Y":"Electronic Data Systems Corporation","F7":"iFly","IH":"Southern Sky Airlines","1F":"INFINI Travel Information, Inc.","VT":"Air Tahiti","SL":"Thai Lion Air","UR":"Uganda Airlines","6Y":"SmartLynx Airlines Estonia","O4":"Andes Lineas Aereas","ПЭ":"Sochitransaero","CR":"UBM Aviation - OAG","CJ":"BA Cityflyer","9K":"Cape Air","TI":"Tailwind Airlines","ZT":"Titan Airways Limited","G8":"Guyane Express Fly","4O":"Air Montenegro","W8":"Cargojet Airways Ltd.","P2":"AirKenya","GT":"Air Guilin","MA":"Elitavia Malta","8E":"Bering Air","ZK":"Great Lakes Airlines","WL":"World Atlantic Airlines","M6":"Amerijet International Inc.","IN":"NAM Air","WA":"KLM Cityhopper","MZ":"Amakusa Airlines","ZI":"Aigle Azur","0E":"Northwest","B2":"Belavia","SY":"Sun Country Airlines","EQ":"TAME","BX":"Air Busan","OU":"Croatia Airlines","PF":"Primera Air","RK":"Ryanair UK","SI":"Blue Islands","JA":"JetSmart","FM":"Shanghai Airlines","7K":"MetroJet","W5":"Mahan Air","Y4":"Volaris","OA":"Olympic Air","NP":"Nile Air","R4":"Rano Air","NI":"Portugalia Airlines","RB":"SyrianAir","J2":"Azerbaijan Airlines","U4":"Buddha Air","QC":"Camair-Co","PX":"Air Niugini","MT":"Thomas Cook Airlines","SD":"Sudan Airways","HP":"PopulAir","LH":"Lufthansa","I8":"Izhavia","UU":"Air Austral","7D":"Maluti Sky","XM":"Zimex Aviation","8N":"Regional Air","7U":"Alpha Air Transport","LV":"Airzena","JG":"Airline Container Leasing Inc.","Y2":"Air Century","ZW":"Air Wisconsin","3A":"CKS Ferry","GP":"APG Airlines","B0":"La Compagnie","J0":"Buffalo Airways Ltd.","9U":"Air Moldova","UV":"Universal Airways","NT":"Binter Canarias","HB":"Greater Bay Airlines","1T":"Airfast Indonesia","UJ":"AlMasria Universal Airlines","RR":"Buzz","Y1":"Travel Technology Interactive SA","XJ":"Thai AirAsia X","5Z":"CemAir","P9":"APA Guam","AK":"AirAsia","TY":"Air Caledonie","8S":"Galistair","B3":"Bhutan Airlines","GK":"Jetstar Japan","DB":"Brit Air","HN":"Heston Airlines","ZA":"Sky Angkor Airlines","DS":"easyJet","KA":"Aero Nomad Airlines","8T":"Air Tindi","XQ":"SunExpress","CU":"Cubana","UE":"Ultimate Jet","PO":"Polar Air Cargo Worldwide, Inc.","KE":"Korean Air","CL":"Lufthansa CityLine","K9":"TezJet","QU":"Skyline Express Airline","LE":"St Barth Executive","ДЕ":"Kamchatka Aviation Enterprise","K6":"Air Cambodia","V3":"Carpatair","TE":"SkyTaxi","Ж1":"Azerbaijan Railways","BA":"British Airways","1P":"Worldspan","XH":"Special Ground Handling Service -XH","MC":"Air Mobility Command","DL":"Delta","6I":"Air Alsie","HK":"Skippers Aviation","TJ":"Tradewind Aviation","JF":"Jet Asia Airways","VD":"Vieques Air Link","ЖВ":"Estonian Railways","8M":"Myanmar Airways International","HV":"Transavia","Z0":"Norse Atlantic UK","AI":"Air India","YQ":"TAR México","ЖА":"Uzbek railway","G6":"Fly Arna","EB":"Wamos Air","8H":"BH Air","WU":"Western Air (Bahamas)","JW":"Vanilla Air","6J":"Solaseed Air","R1":"Zapways, Inc.","KW":"AeroStan","KT":"AirAsia Cambodia","LT":"LongJiang Airlines","BE":"Flybe","ZN":"Zambia Airways","4Y":"Discover Airlines","P3":"Porter Airlines","0A":"Emetebe Airlines","VO":"Universal Air","8I":"Insel Air Aruba","7C":"Jeju Air","SG":"SpiceJet","DI":"Marabu","DP":"Pobeda","9S":"Air Samarkand","АЧ":"2nd Arkhangelsk United Aviation Division","RC":"Atlantic Airways","AD":"Azul Airlines","QT":"Tampa Cargo","MK":"Air Mauritius","2F":"Azul Conecta","HU":"Hainan Airlines","T4":"TRIP Linhas Aéreas","GG":"Sky Lease I, Inc.","XB":"IATA - Clearing HouseInternational Air Transport Association","KH":"Kyrgyz Air","U7":"Tashkent Air","FA":"FlySafair","6B":"TUIfly Nordiс","E3":"East Asia Airlines","Y7":"NordStar","0Q":"Hydro - Quebec","R6":"DAT LT","WS":"WestJet","N4":"Nordwind Airlines","BS":"US-Bangla Airlines","XK":"Air Corsica","0M":"Premier Airlines","6T":"Longtail Aviation","9T":"ACT Havayollari A.S.","LU":"LATAM Airlines Chile","6F":"Fox Air","XZ":"AeroItalia","F9":"Frontier Airlines","AH":"Air Algerie","S2":"JetLite","C2":"CEIBA Intercontinental","EN":"AirDolomiti","JT":"Lion Air","1V":"Galileo International","AM":"Aeromexico","EG":"Ernest Airlines","O7":"Orenburzhye","B7":"Uni Air","6A":"Armenia Airways","J1":"OneJet","5G":"Shirak Avia","OQ":"Chongqing Airlines","KJ":"Air Incheon","H6":"European Air Charter","ТФ":"Avia Traffic Company","BK":"Okay Airways","PE":"People's","4X":"Avion Express Malta","EE":"Enugu Air","PC":"Pegasus Airlines","QP":"Akasa Air","L9":"Lumiwings","N6":"Nomad Aviation (PTY) Ltd.","SZ":"Somon Air","KC":"Air Astana","RJ":"Royal Jordanian","AW":"Africa World Airlines","UF":"Petroleum Air Services","SU":"Aeroflot","EZ":"Sun-Air","N7":"NORRA","IB":"Iberia","WJ":"JetSmart Argentina","BB":"Seaborne Airlines","FN":"Fastjet Zimbabwe","7E":"Sylt Air GmbH","GW":"GetJet Airlines","KY":"Kunming Airlines","5M":"Hi Fly Ltd","IR":"Iran Air","BF":"French Bee","5F":"Fly One","MF":"Xiamen Airlines","0O":"Air Ocean Airlines","RF":"Aero K","JP":"Adria Airways","A7":"Air Niamey","K2":"Yute Commuter Services","9Q":"Caicos Express Airways","HM":"Air Seychelles","LN":"Libyan Airlines","O6":"Avianca Brazil","A2":"Animawings","5W":"Wizz Air Abu Dhabi","S5":"Star Air","XA":"ARINC(Aeronautical Radio, Inc.)","2L":"Helvetic Airways","QF":"Qantas","UH":"Silk Avia","M3":"North Flying","KU":"Kuwait Airways","FX":"FedEx","OR":"TUIfly Netherlands","WV":"FlyNamibia","GS":"Tianjin Airlines","SX":"SkyWork Airlines","7T":"Trenitalia","HJ":"Humo Air","Ж2":"Armenian Railway","IE":"Solomon Airlines","O9":"NOVA Airlines","LO":"LOT Polish","LP":"LATAM Airlines Peru","P4":"Air Peace","A3":"Aegean Airlines","YS":"Flightlink","D2":"Severstal Air Company","1L":"CitizenPlane","2G":"Angara Airlines","H5":"CM Airlines","MW":"Malta Air","WF":"Widerøe","BT":"airBaltic","K7":"Mingalar","HO":"Juneyao Airlines","T7":"Twin Jet","LD":"AHK Air Hong Kong Limited","Ж4":"Georgian Railway","4H":"Air Congo","7Y":"Mann Yadanarpon Airlines","7Q":"FlyOne Asia","VI":"Volga-Dnepr Airlines","E9":"Iberojet","UX":"Air Europa","JC":"Japan Air Commuter","WT":"Swiftair","LC":"La Costeña","YC":"Yamal Airlines","LR":"avianca airlines Costa Rica","P1":"Public Charters","YM":"Montenegro Airlines","ZJ":"Zambezi Airlines","Ж0":"Turkmen Railway","OI":"Hinterland Aviation","UO":"HK Express","VB":"Viva Aerobus","KQ":"Kenya Airways","TZ":"Scoot","AS":"Alaska Airlines","WR":"WestJet Encore","BO":"BB Airways","4J":"JetAir Caribbean","R2":"Transair Senegal","HC":"Air Senegal","PK":"PIA","Ж3":"Belarusian Railway","II":"IBC Airways","T8":"Terra Avia","T3":"Eastern Airways","QZ":"Indonesia AirAsia","YJ":"Asian Wings Airways","AY":"Finnair","EP":"Iran Aseman Airlines","MS":"Egyptair","AJ":"Aztec Airways","8W":"Fly All Ways","4G":"Gazpromavia","8F":"STP Airways","X1":"Hahn Air Technologies","VH":"Viva Air Colombia","J5":"Alaska Seaplanes","IL":"Trigana Air Service","F1":"Farelogix","ГК":"Kosmos","7Z":"Z Air","9N":"Tropic Air","JN":"J&M Alaska Air","MU":"China Eastern","9B":"AccesRail","АЯ":"Aeroservis","SQ":"Singapore Airlines","FH":"Freebird Airlines","4V":"SkyUp Nistru","YU":"EuroAtlantic Airways","ВГ":"Vologda Air Company","Y9":"Lynx Air","MI":"SilkAir","DG":"Cebgo","HH":"Qanot Sharq","WX":"Cityjet","E4":"Enter Air","QH":"Bamboo Airways","JY":"InterCaribbean Airways","3L":"Air Arabia Abu Dhabi","K3":"Taquan Air","XS":"SITA - Airlines WorldwideTelecommunications and Information Svcs","СЛ":"SiLA","AB":"Bonza","HA":"Hawaiian Airlines","SJ":"Sriwijaya Air","IM":"JSC Aircompany ATMA","YW":"Iberia Regional by Air Nostrum","S1":"Lufthansa Systems","NU":"Japan Transocean Air","7F":"First Air","D4":"Georgian Wings","NH":"All Nippon Airways","J3":"Northwestern Air","XP":"Avelo Airlines","9G":"Sun PhuQuoc Airways","OJ":"NyxAir","8Y":"Skybus UK","X8":"Airmax S.A.","S9":"Starbow","ZL":"Rex - Regional Express","2C":"SNCF","B9":"Iran Airtour","W3":"Arik Air","9H":"Air Changan","Q6":"Volaris Costa Rica","IC":"Fly91","XG":"SunExpress Deutschland","ГЭ":"Flybusteam","MJ":"Myway Airlines","UK":"Vistara","VF":"Ajet","2U":"FlyKhiva","JM":"Jambojet","G3":"Gol Transportes Aéreos","KF":"Blue1","VG":"VLM Airlines","DR":"Ruili Airlines","5U":"TAG Airlines","CF":"China Postal Airlines Ltd.","Q2":"Maldivian","Э2":"Transdir","AZ":"ITA Airways","U5":"SkyUp MT","QK":"Air Canada Express","WH":"Wingo (Panama)","PB":"PAL Airlines","UZ":"Buraq Air","PA":"airblue","EI":"Aer Lingus","LM":"Loganair","NN":"VIM Airlines","KV":"KrasAvia","YH":"Sunsplash Aviation, LLC.","NS":"Hebei Airlines","BD":"Budget Lines","FF":"Airshop B.V.","JQ":"Jetstar","ZD":"EWA Air","EF":"Fly CamInter","TQ":"Tandem Aero","GA":"Garuda Indonesia","H7":"HiSky","6N":"Niger Airlines","AR":"Aerolineas Argentinas","1X":"Fly Branson Travel dba Branson AirExpress","GC":"Global Feeder Services","NF":"Air Vanuatu","OO":"SkyWest Airlines","ID":"Batik Air","ZR":"Aviacon Zitotrans Air Company JSC","КБ":"Kostroma Air","O2":"Linear Air","P8":"SprintAir","OS":"Austrian Airlines","0S":"Sunday Airlines","БА":"Balkan","SK":"SAS Scandinavian","ZQ":"German Airways","9L":"West Link Airlines","X5":"Air Europa Express","R5":"Jordan Aviation","JS":"Air Koryo","V6":"Serve Air","0R":"Renegade Air","JO":"Jonika Airlines","Z6":"Dniproavia","BG":"Biman Bangladesh Airlines","4L":"OneClick","ET":"Ethiopian Airlines","QB":"Qeshm Air","8G":"Aero Dili","YN":"Air Creebec","XX":"Major Airline","M0":"Aero Mongolia","N0":"Norse Atlantic Airways","NY":"Air Iceland Connect","6Z":"Euro-Asia Air","АП":"Amur Avia","CN":"Grand China Air","0L":"Lodyssey","0X":"Air Excel","VJ":"Vietjet","HE":"Air Berlin","AT":"Royal Air Maroc","K1":"SkyFru","GY":"Colorful Guizhou Airlines","IZ":"Arkia","TL":"Airnorth","C7":"Cinnamon Air","ЖД":"Kyrgyz Railways","5B":"Bassaka Air","3F":"FLYONE Armenia","E2":"AirHaifa","KR":"Cambodia Airways","EC":"easyJet","9I":"Alliance Air","AL":"ALPAVIA","8B":"Transnusa","SN":"Brussels Airlines","HS":"Héli Sécurité Hélicopter Airline","GV":"Grant Aviation","YR":"Grand Canyon Scenic Airlines","FS":"FlyArystan","LJ":"Jin Air","SS":"Corsair International","GB":"ABX Air, Inc.","2I":"Star Peru","XU":"African Express Airways","7S":"Arctic Transportation Services, Inc Ryan Air","ZF":"AZUR Air","KG":"Denver Air Connection (DAC)","LW":"Lauda Europe","OW":"Skyward Airlines","A0":"BA Euroflyer","KB":"Drukair","NE":"flyplus","5Y":"Atlas Air","UD":"UR Airlines","TU":"Tunisair","ST":"Air Thanlwin","RI":"Tigerair Mandala","LX":"SWISS","J8":"Berjaya Air","1K":"MixVel","CC":"Air Atlanta Icelandic","QW":"Qingdao Airlines","WW":"WOW Air","YI":"Fly OYA","0H":"Uzbekistan Express","QS":"SmartWings Czechia","MH":"Malaysia Airlines","DF":"Condor","RG":"Rotana Jet","VA":"Virgin Australia","FR":"Ryanair","Q9":"Green Africa Airways","RO":"Tarom","7L":"Silk Way West Airlines","TR":"Scoot","3R":"Divi Divi Air","L8":"Lulutai Airlines","7P":"Air Panama","ZP":"Paranair","R7":"Aserca Airlines","9Z":"Siam Wings Airlines","ER":"Serene Air","44":"IHY Izmir Havayollari A.S.","XF":"Vladivostok Air","PU":"Plus Ultra Lineas Aereas","55":"Buta Airways","XR":"Corendon Airlines Europe","4R":"Star East Airlines","I5":"AIX Connect","DV":"SCAT","FG":"Ariana Afghan Airlines","PQ":"SkyUp Airlines","S7":"S7 Airlines","ZM":"Air Manas","QX":"Horizon Air","Q4":"Euroairlines","L3":"DHL de Guatemala","8A":"Panama Airways","Z7":"Amaszonas Uruguay","FL":"Fly Lili","7N":"PAWA Dominicana","2R":"Sunlight Air","AV":"avianca airlines","MQ":"Envoy Air","WK":"Edelweiss Air","VX":"Virgin America","UI":"Auric Air","Ж6":"Latvian Railways","EU":"Chengdu Airlines","MY":"AirBorneo","VW":"Aeromar","0D":"Finist'air","BL":"Pacific Airlines","KP":"ASKY Airlines","00":"LANHSA","NC":"Northern Air Cargo","X4":"SeaPort Airlines","GU":"avianca Guatemala","JE":"Mango","DJ":"Air Djibouti","ZU":"SUN-AIR","F0":"Fly Jordan","3G":"Gambia Bird Airlines","YX":"Republic Airways","1M":"JSC Transport Automated InformationSystems - TAIS","YT":"Yeti Airlines","QY":"European Air Transport","2A":"Deutsche Bahn AG","JI":"Armenian Airlines","H4":"HiSky Europe","G2":"GullivAir","R8":"Sky Fru","VY":"Vueling","TP":"TAP Air Portugal","AO":"Australian Airlines","HZ":"Aurora","IX":"Air India Express","F4":"Air Flamenco","9V":"Avior Airlines","I2":"Iberia Express","D5":"DHL Aero Expreso S.A.","RQ":"Kam Air","BI":"Royal Brunei Airlines","NJ":"Ghadames Air","VZ":"Thai Vietjet Air","5V":"Everts Air Cargo","C4":"Conquest Air, Inc.","EA":"Eastern Air Lines","MX":"Breeze Airways","UQ":"Urumqi Air","I9":"Central Airlines","RT":"UVT Aero","VM":"Max Air","NV":"Chingis Airlines","UC":"LAN Chile Cargo","XV":"BVI Airways","OG":"PLAY","4F":"Freedom Airline Express","OZ":"Asiana Airlines","6G":"Go2Sky","DW":"Shohin Airlines","OD":"Batik Air Malaysia","UB":"Myanmar National Airlines","VS":"Virgin Atlantic","9X":"Southern Airways Express","QA":"Cimber","QV":"Lao Airlines","СИ":"Arktika","FV":"Rossiya Airlines","NQ":"Air Japan","XT":"Aerlink","LQ":"Lanmei Airlines","U1":"Videcom International Limited","NM":"Air Moana","V5":"Aerovias DAP","XI":"Aeronautical Telecommunications Ltd.(AEROTEL)","FI":"Icelandair","T5":"Turkmenistan Airlines","3K":"Jetstar Asia","5L":"Liat Air","0C":"AIS Airlines","P6":"Pascan Aviation","TF":"BRA","KM":"KM Malta Airlines","6W":"FlyBosnia","BN":"Luxwing","RX":"Riyadh Air","PD":"Porter Airlines Canada","FU":"Fuzhou Airlines","C6":"Centrum Air","T0":"Avianca Peru","D6":"Sunrise Dominicana","JZ":"JetSmart Peru","IO":"IrAero","F8":"Flair Airlines","3P":"World2Fly (Portugal)","V0":"Conviasa","V9":"Van Air Europe","ЖБ":"Ukrainian Railways","N9":"Shree Airlines","WP":"Island Air","BZ":"Blue Bird Airways","МН":"Kulula","SA":"South African Airways","DC":"Volo","9D":"Tian Jiao Airlines","H8":"Sky Airline Peru","LA":"LATAM Airlines Group","Ж9":"Tajik Railway","AE":"Mandarin Airlines","MG":"Eznis Airways","HI":"Papillon Airways","KI":"SKS Airways","AU":"Austral Lineas Aereas","CO":"Cobalt Air","E8":"Tayaran Jet","GO":"ULS Airlines Cargo","9M":"Central Mountain Air","KN":"China United Airlines","GE":"LIFT Airline","RM":"Air Dilijans","ЕП":"Armenia Airways","YV":"Mesa Airlines","AX":"Air X Charter","1G":"Travelport Global Distribution SystemB.V.","JR":"Joy Air","IY":"Yemenia","0T":"Total Linhas Aereas","BJ":"Nouvelair","A8":"AeroLink","NZ":"Air New Zealand","7J":"Tajik Air","P0":"Proflight Zambia","EM":"Empire Airlines","FQ":"Crown Airlines","FW":"Ibex Airlines","MD":"Air Madagascar","0G":"Grumeti Air","HQ":"Thomas Cook Airlines Belgium","FE":"FAT Far Eastern Air Transport","QN":"Skytrans Australia","NG":"NovAir","DN":"Dan Air","0N":"Jonair","I4":"Island Air Express","9C":"Spring Airlines","UP":"Bahamasair","FP":"Fly Pro","TA":"avianca airlines El Salvador","AQ":"9 Air","2T":"BermudAir","1U":"ITA Software Inc.","5T":"Canadian North","U6":"Ural Airlines","9J":"Dana Air","M4":"Mistral Air","6R":"ALROSA","KD":"Kalstar Aviation","7W":"Windrose Airlines","5R":"Rutaca Airlines","VC":"Aleutian Airways","ЮЭ":"UTair","J9":"Jazeera Airways","YE":"YANAIR","ЛЩ":"LUKOIL AVIA","M8":"SkyJet Airlines","KK":"LEAV Aviation","5A":"Lanexang Airways International","1Z":"Bird Information Systems Pvt. Ltd.","4Q":"Safi Airways","U2":"easyJet","QD":"Dobrolet","1B":"Abacus International Pte. Ltd.","WO":"Swoop","C3":"Trade Air","CQ":"Coastal Aviation","1I":"Varesh Airlines","F5":"Aerotranscargo","H1":"Hahn Air","BM":"BMI regional","J6":"JetSMART Colombia","B1":"TAB - Transportes Aéreos Bolivianos","Z2":"Philippines AirAsia","S6":"Sunrise Airways","PZ":"LATAM Airlines Paraguay","ZZ":"American Eagle","2M":"Maya Island Air","EL":"Ellinair","Ж7":"Lithuanian Railways","2V":"Amtrak","ТГ":"Taiga","KL":"KLM","MR":"Hunnu Air","NO":"Neos","8P":"Pacific Coastal Airlines","XE":"JSX Air","X9":"Avion Express Lithuania","TK":"Turkish Airlines","TB":"TUI fly Belgium","TM":"Air Mozambique","1C":"A-ICE","6O":"Iberojet","IG":"Global Aviation (GEA)","W2":"FlexFlight","EO":"Ikar","HW":"North-Wright Airways","PT":"Piedmont Airlines","Z3":"Avion Express Brasil","Ж8":"Moldovan Railway","QL":"LASER Airlines","L2":"Lynden Air Cargo, LLC","RE":"Airhub Airlines","4W":"Warbelows Air","GJ":"Loong Air","8V":"Wright Air Service","N3":"Volaris El Salvador","ZE":"Eastar Jet","ZH":"Shenzhen Airlines","D9":"Daallo Airlines (Somalia)","DU":"Sky Jet","OM":"MIAT Mongolian Airlines","0P":"Silver Air","CB":"Trans Caribbean Air","BU":"flyCAA","RV":"Air Canada Rouge","7H":"New Pacific Airlines","0K":"GlobeAir","LZ":"Air Link","3T":"Tarco Aviation","G5":"China Express Airlines","TG":"THAI Airways","2Q":"Air Cargo Carriers, LLC.","ZS":"JSC Kazaviaspas","PP":"Jet Aviation Business","7V":"Federal Air","8U":"Afriqiyah Airways","6E":"IndiGo","3X":"Premier Trans Aire Inc.","OK":"CSA Czech Airlines","2H":"Eurostar","1N":"Navitaire","HF":"Air Cote D'Ivoire","IT":"Tigerair Taiwan","1A":"Amadeus IT Group SA","CA":"Air China","DD":"Nok Air","LL":"Level","D8":"Norwegian Air Sweden","9E":"Endeavor Air","YB":"Harbour Air Seaplanes","0U":"Speed train","EX":"avianca express","G7":"GoJet","VQ":"Novoair","0J":"Premium Jet AG","XD":"Air Transport Association of Americad\\b\\a Airlines for America","ZY":"Sky Airlines","O8":"Marathon Airlines","Y5":"Hayways","CM":"Copa Airlines","IS":"Sepehran Airlines","CH":"Bemidji Airlines","DQ":"Alexandria Airlines","PH":"Phoenix Air","LG":"Luxair","7B":"Bees Airline","9W":"Jet Airways","PG":"Bangkok Airways","GX":"GX Airlines","7O":"SmartWings Hungary","A6":"Air Travel","PV":"St Barth Commuter","3W":"Malawi Airlines","X6":"Challenge Air Cargo Ltd","3Y":"Kartika Airlines","SB":"Aircalin","6U":"Air Cargo Germany","EK":"Emirates","VP":"Villa Air","0W":"AS SALAAM AIR","L1":"E-Savtravel","6H":"Israir Airlines","G4":"Allegiant Air","G9":"Air Arabia","Z9":"Polaris","8Z":"Congo Airways","YK":"Avia Traffic Company","OH":"PSA Airlines","TX":"Air Caraibes","VL":"Lufthansa City Airlines","8J":"EcoJet","2W":"World2Fly","LB":"Bul Air","5Q":"BQB Lineas Aereas","NA":"Nomad Aviation","HG":"Niki","XO":"SEAir International","9P":"FlyJinnah","ME":"Middle East Airlines","YY":"Major Airline","GD":"Nexus Airlines","CW":"SkyWest Charter","F3":"flyadeal","CX":"Cathay Pacific","QR":"Qatar Airways","DX":"DAT","DK":"Sunclass Airlines","AN":"Advanced Air","JV":"Bearskin Airlines","2Y":"PT. My Indo Airlines","EW":"Eurowings","U9":"Tatarstan Airlines","RN":"Eswatini Air","4A":"ATSA Airlines","A4":"Azimuth","GF":"Gulf Air","BQ":"SkyAlps","J4":"Badr Airlines","MV":"Air Mediterranean","V2":"Avialeasing Aviation Company","6M":"Maximus Air","RU":"AirBridgeCargo","DT":"TAAG Angola","J7":"FlyGabon","CK":"China Cargo Airlines","UY":"Umza Air","5K":"Springjet","PL":"Southern Air Charter","MN":"Asman Airlines","ED":"AirExplore","OF":"Overland Airways","Q1":"Sqiva Sistem","XW":"NokScoot","T9":"Turpial Airlines","ES":"Aerolíneas Estelar","XN":"XpressAir","8R":"Amelia","M2":"MHS Aviation (Germany)","FD":"Thai AirAsia","FC":"Link Airways","W9":"Wizz Air UK","P7":"Small Planet Airlines Poland","W1":"World Ticket Ltd","5H":"ASL Airlines Ireland","W6":"Wizz Air","YO":"Heli Air Monaco","QO":"Quikjet Cargo Airlines Pvt. Ltd","SR":"SundAir","E6":"Eurowings (Malta)","5I":"Alsa Grupo SLU","PS":"UIA","WY":"Oman Air","VN":"Vietnam Airlines","ZB":"Air Albania","0Z":"Magnicharters","3V":"ASL Airways","SF":"Tassili Airlines","BV":"Toki Air","UM":"Air Zimbabwe","1D":"Radixx Solutions International, Inc.","A9":"Georgian Airways","M9":"Motor Sich Airlines","R3":"Yakutia Airlines","E7":"Equaflight","W4":"Wizz Air Malta","WE":"Parata Air","1H":"JSC \"Sirena-Travel\"","7A":"Express Airline","H2":"Sky Airline","4E":"Stabo Air Limited","TH":"Raya Airways Sdn. Bhd.dba Raya Airways","RY":"Jiangxi Air","2D":"Eastern Airlines, LLC","C8":"Cronos Airlines","PI":"Polar Airlines","A1":"A.P.G. Distribution System","F2":"Safarilink Aviation","0B":"Blue Air","I3":"InnoAviation","4K":"Kenn Borek Air","YP":"Air Premia","АД":"ChukotAVIA","RD":"French Armed Forces","1S":"Sabre Inc.","IF":"Fly Baghdad","ZG":"ZIPAIR","SC":"Shandong Airlines","8K":"K-Mile Air Co. Ltd","GZ":"Air Rarotonga","7I":"Air Libya","01":"JetHunter","ZX":"Air Canada Express","AP":"AlbaStar","GL":"Air Greenland","WC":"Islena de Inversiones S.A. de C.V.dba Islena Airlines","HY":"Uzbekistan Airways","MB":"MNG Airlines","BH":"Basra Airlines","K5":"Kalitta Charters II","GR":"Aurigny","JX":"STARLUX Airlines","DO":"Sky High Dominicana","Ж5":"Kazakh Railway","4U":"XEJet","DH":"FlyAden","BY":"TUI Airways","RS":"Air Seoul","NK":"Spirit Airlines","PJ":"Air Saint Pierre","S3":"SATCO","2P":"PAL Express","3M":"Silver Airways","JL":"Japan Airlines","PY":"Surinam Airways","WM":"Winair","AG":"Aruba Airlines","OV":"SalamAir","B8":"Eritrean Airlines","US":"Silk Avia","AC":"Air Canada","L7":"Linea Aerea Carguera de Colombia S.A.","YG":"YTO Cargo Airlines","I6":"IRYO","MP":"Martinair","RZ":"SANSA","4Z":"Airlink","JD":"Beijing Capital Airlines","RA":"Nepal Airlines","JH":"Fuji Dream Airlines","FT":"FlyEgypt","QI":"Ibom Air","H3":"Hello Jets","WG":"Sunwing Airlines","PW":"Precision Air","QJ":"Jet Airways Inc.","3O":"Air Arabia Maroc","JU":"Air Serbia","FO":"Flybondi","CV":"Cargolux","TV":"Xizang Airlines","RH":"Hong Kong Air Cargo Carrier Limited","CI":"China Airlines","GQ":"Sky Express Greece","M7":"Mas de Carga S.A. de C.V. dba Masair","JJ":"LATAM Airlines Brasil","1E":"Travelsky Technology Limited","ZO":"Zagros Airlines","4D":"FLYYO","YF":"Department of National Defence","M5":"Kenmore Air","FB":"Bulgaria Air","RW":"Royal Air Philippines","HT":"Air Horizont","QM":"Monacair","9A":"Eaglexpress Air Charter Sdn.Bhd.dbaEaglexpress Air","CE":"Chalair Aviation","5N":"Smartavia","YD":"Ascend Airways","UN":"United Nigeria Airlines","V7":"Volotea","RP":"BASe Airlines","2B":"Ak Bars Aero","PM":"Canaryfly","СД":"SKOL","L4":"The Landline Company","РЖ":"Russian Railways","4T":"Rise Air","OB":"Boliviana de Aviación","HD":"Air Do","UW":"Uni-Top Airlines","5P":"Pyramids Airlines","FZ":"Flydubai","MO":"Calm Air","4M":"Mavi Gok Airlines","ZC":"Korongo Airlines","S8":"Sounds Air","ON":"Nauru Airlines","OY":"Omni Air International","5X":"UPS","UA":"United Airlines","T2":"Nakina Air Service","EV":"ExpressJet","7R":"RusLine","D0":"DHL Air Limited","OL":"Samoa Airways","S4":"Azores Airlines","2S":"Southwind airlines","3H":"Air Inuit","2Z":"VOEPASS Linhas Aéreas","F6":"Fly2Sky","8D":"FitsAir","0F":"FlyALS","5D":"Aeromexico Connect","8L":"Lucky Air","CT":"Air Atlanta Europe","8C":"Air Transport International L.L.C.","CP":"Compass Airlines","DY":"Norwegian Air Shuttle","TD":"Tbilisi Airways","IJ":"Spring Japan","Q7":"SkyBahamas","HR":"Hahn Air","BW":"Caribbean Airlines","EH":"ANA Wings","4P":"Air Arabia Dammam","OC":"Oriental Air Bridge","O3":"SF Airlines Company Ltd","E5":"Air Arabia Egypt","S0":"Aerolineas Sosa","KX":"Cayman Airways","BR":"EVA Air","U8":"Tus Airways","1J":"Navios Evolusi Solusindo","XC":"Corendon Airlines","IK":"Air Kiribati","TW":"Trinity Airways","3Q":"KC International Airlines","GM":"Chair Airlines","GH":"Georgian Airlines","CG":"PNG Air","7G":"StarFlyer","EY":"Etihad Airways","6L":"Aklak Air","3N":"Airline Urga","NB":"Berniq Airways","EJ":"ECAir - Equatorial Congo Airlines","4C":"LATAM Airlines Colombia","Z8":"Amaszonas","CY":"Cyprus Airways","SE":"Sky Vision Airlines","НЯ":"Naryan-Mar Airlines","5E":"Aero","5S":"Global Aviation Services Group","VE":"Clic","B5":"BBN Airlines","2J":"Air Burkina","XY":"Flynas","NL":"Shaheen Air","8Q":"Onur Air","Q5":"40-Mile Air","IQ":"Vietjet Qazaqstan","QG":"Citilink","YL":"Libyan Wings","OX":"Orient Thai Airlines","SH":"Sharp Airlines","ND":"Sky Wings Airlines","WI":"White Airways","0V":"Heron Aviation","JB":"Helijet","5O":"ASL Airlines France","X7":"Challenge Airlines BE","ДА":"Dalnerechensk Avia","Y8":"Suparna Airlines","4I":"Air Antilles","K8":"Kan Air","D3":"Daallo Airlines","2E":"Smokey Bay Air, Inc.","UG":"Tunisair Express","2K":"avianca airlines Ecuador","NX":"Air Macau","NR":"Manta Air","T6":"AirSWIFT","N5":"Nolinor Aviation","IU":"Super Air Jet","T1":"TIK Systems","V1":"IBS Software Services Americas, Inc.","QQ":"Alliance Airlines","LF":"Contour Airlines","FY":"Firefly","A5":"HOP!","3U":"Sichuan Airlines","U3":"Sky Gates Airlines","1R":"Bird Information Systems Private Limited","GI":"Itek Air","3Z":"SmartWings Poland","V8":"Atran","6C":"Air Timor","WN":"Southwest Airlines","6K":"Air Anka","DZ":"Donghai Airlines","WZ":"Red Wings","4B":"Aviastar-TU"};
const FL_SITE = { MS: 'https://www.egyptair.com/ar', SM: 'https://www.aircairo.com/', NP: 'https://www.nileair.com/', SV: 'https://www.saudia.com/', XY: 'https://www.flynas.com/ar', TK: 'https://www.turkishairlines.com/ar-int/', EK: 'https://www.emirates.com/eg/arabic/', QR: 'https://www.qatarairways.com/ar-eg/homepage.html', EY: 'https://www.etihad.com/ar-eg', FZ: 'https://www.flydubai.com/ar/', G9: 'https://www.airarabia.com/ar', RJ: 'https://www.rj.com/ar', PC: 'https://www.flypgs.com/ar', W6: 'https://wizzair.com/', ET: 'https://www.ethiopianairlines.com/' };
async function loadFlightPrices() {
  const q = window.__fl, box = document.getElementById('flprices');
  if (!q || !box) return;
  const my = q.id = Date.now();
  const call = async (dep, ret) => { const { data } = await sb.rpc('flight_prices', { p_origin: q.f.c, p_dest: q.t.c, p_dep: dep, p_ret: ret || null }); return (data && data.data) || []; };
  let rows = [], near = false;
  try {
    rows = await call(q.date, q.ret);
    if (rows.length < 3) { const m = await call(q.date.slice(0, 7), q.ret ? q.ret.slice(0, 7) : null); const seen = new Set(rows.map(r => r.link)); rows = rows.concat(m.filter(r => !seen.has(r.link))); near = true; }
  } catch (e) { rows = []; }
  if (window.__fl !== q || q.id !== my) return;
  rows = rows.sort((a, b) => a.price - b.price).slice(0, 15);
  if (!rows.length) { box.innerHTML = '<div class="card muted" style="text-align:center">لا توجد أسعار محفوظة لهذا المسار حاليًا. جرّب مواقع المقارنة أدناه.</div>'; return; }
  const fmtd = s => new Date(s).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  const dur = m => Math.floor(m / 60) + 'س ' + (m % 60) + 'د';
  box.innerHTML = (near ? '<div class="muted" style="margin:4px 0 8px">أقرب أسعار متاحة حول تاريخك (الأسعار تقريبية وتتأكد عند الحجز)</div>' : '') + rows.map(r => {
    const href = FL_SITE[r.airline] || ('https://www.aviasales.com' + r.link);
    return `<a class="card" style="display:block" target="_blank" rel="noopener" href="${href}"><div class="orow"><div><div class="dname">${esc(FL_NAMES[r.airline] || r.airline)}</div><div class="muted">${fmtd(r.departure_at)} · ${r.transfers ? r.transfers + ' توقف' : 'مباشرة'} · ${dur(r.duration_to || r.duration)}</div></div><div style="text-align:left"><b style="color:#0B3EDF;font-size:16px">${Number(r.price).toLocaleString('en-US')} ج.م</b><div class="muted">احجز</div></div></div></a>`;
  }).join('');
}
function vFlights() {
  const q = window.__fl;
  const dl = (id, l) => `<datalist id="${id}">${l.map(x => `<option value="${x[0]}">`).join('')}</datalist>`;
  let res = '';
  if (q) {
    const f = q.f, t = q.t, d1 = q.date, d2 = q.ret;
    const M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const fmt = s => { const [y, m, d] = s.split('-').map(Number); return `${M[m - 1]} ${d} ${y}`; };
    const yymmdd = s => s.slice(2, 4) + s.slice(5, 7) + s.slice(8, 10);
    const words = `${q.travelers > 1 ? q.travelers + ' adults ' : ''}${d2 ? '' : 'One way '}flights from ${f.en} to ${t.en} on ${fmt(d1)}${d2 ? ' through ' + fmt(d2) : ''}`;
    const gf = 'https://www.google.com/travel/flights?hl=ar&curr=EGP&q=' + encodeURIComponent(words);
    const ss = `https://www.skyscanner.net/transport/flights/${f.c.toLowerCase()}/${t.c.toLowerCase()}/${yymmdd(d1)}/${d2 ? yymmdd(d2) + '/' : ''}?adultsv2=${q.travelers}&locale=ar-EG&currency=EGP`;
    const ky = `https://www.kayak.com/flights/${f.c}-${t.c}/${d1}${d2 ? '/' + d2 : ''}/${q.travelers}adults`;
    const wg = 'https://www.wego.com/flights';
    res = `<div class="card"><b>${esc(f.ar)} ← ${esc(t.ar)}</b><div class="muted">${d1}${d2 ? ' → ' + d2 : ''} · ${q.travelers} مسافر</div></div>
    <div class="sec-title">أسعار شركات الطيران</div><div id="flprices"><div class="card muted" style="text-align:center">جاري البحث عن الأسعار...</div></div>
    <div class="muted" style="margin:4px 0 8px;text-align:center">أسعار تقريبية من آخر عمليات بحث، والسعر النهائي يتأكد على موقع الحجز</div>
    <div class="sec-title">قارن الأسعار من مواقع المقارنة</div>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${gf}"><b>Google Flights</b><div class="muted">أسعار كل شركات الطيران بالجنيه المصري، الأرخص أولًا</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${ss}"><b>Skyscanner</b><div class="muted">مقارنة أسعار شركات الطيران ووكلاء السفر</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${ky}"><b>Kayak</b><div class="muted">مقارنة إضافية للأسعار</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${wg}"><b>Wego</b><div class="muted">افتح ويجو وأدخل رحلتك</div></a>
    <div class="sec-title">احجز مباشرة من موقع شركة الطيران</div>
    <div class="chips">${FL_AIR.map(a => `<a class="chip" target="_blank" rel="noopener" href="${a[1]}">${a[0]}</a>`).join('')}</div>
    <div class="muted" style="margin-top:10px;text-align:center">الأسعار تظهر على مواقع المقارنة وقت البحث، والحجز والدفع يتم على موقع شركة الطيران نفسها وليس داخل التطبيق.</div>`;
  }
  return `${topbar('حجز طيران', 'قارن الأسعار واحجز من موقع شركة الطيران', { back: false })}<div class="screen"><div class="card" style="border:1.5px solid #0B3EDF"><b>اطلب حجز طيران</b><div class="muted" style="margin:4px 0 8px">املأ البيانات وهيوصل طلبك لفريق الحجز على واتساب</div><form id="fbook">
    <label class="f"><span>مطار المغادرة *</span><input class="in" name="bfrom" list="fl-from" required value="القاهرة" placeholder="القاهرة"></label>
    <label class="f"><span>مطار الوصول *</span><input class="in" name="bto" list="fl-to" required placeholder="اختر الدولة أو اكتبها"></label>
    <label class="f"><span>تاريخ الذهاب *</span><input class="in" type="date" name="date" required></label>
    <label class="f"><span>تاريخ العودة (اختياري)</span><input class="in" type="date" name="return"></label>
    <label class="f"><span>رقم التواصل (واتساب) *</span><input class="in ltr" name="phone" required placeholder="01xxxxxxxxx"></label>
    ${dl('fl-from', FL_FROM)}${dl('fl-to', FL_TO)}
    <button class="bigbtn" type="submit">إرسال طلب الحجز على واتساب</button></form></div>
    ${res}</div>${nav('flights')}`;
}

/* ----- about ----- */
function vAbout() {
  return `${topbar('نبذة عننا', 'جوميا ترافيل', { back: false })}<div class="screen">
    <div class="card"><b>نبذة عن الشركة</b><ul class="list" style="margin-top:6px">
      <li>جوميا ترافيل تأسست عام 2021 (مسجلة رسميًا في أغسطس 2021)</li>
      <li>المقر الرئيسي: تيرانا، ألبانيا - Rruga e Barrikadave, Nr.2/3-N2</li>
      <li>رقم الترخيص (NUIS): M12030013O</li>
      <li>فرع مصر: محافظة دمياط</li>
      <li>وكلاء في المغرب والأردن واليمن والإمارات وتركيا</li>
      <li>المدير المسؤول: عبد الله عبد الرازق (Abdalla Abdelrazak)</li><li><span>البريد الإلكتروني</span>: <a href="mailto:info@gomiatravel.net" style="direction:ltr;unicode-bidi:embed">info@gomiatravel.net</a></li><li><span>الموقع الإلكتروني</span>: <a href="https://www.gomiatravel.net" target="_blank" rel="noopener" style="direction:ltr;unicode-bidi:embed">www.gomiatravel.net</a></li></ul></div>
    ${contactBtns()}
  </div>${nav('about')}`;
}

/* ----- privacy ----- */
function vPrivacy() {
  return `${topbar('سياسة الخصوصية', 'جوميا ترافيل')}<div class="screen">
    <div class="card"><b>سياسة الخصوصية</b><ul class="list" style="margin-top:6px">
      <li>نجمع فقط البيانات اللي بتدخلها بنفسك في الطلبات: الاسم ورقم الموبايل والبريد الإلكتروني ومستندات السفر اللي بترفعها.</li>
      <li>نستخدم البيانات دي لتنفيذ طلبك فقط: التقديم على التأشيرات والدعوات وحجز الطيران والتواصل معك.</li>
      <li>لا نبيع بياناتك ولا نشاركها مع أي طرف ثالث خارج تنفيذ الخدمة (السفارات والجهات الرسمية وشركات الطيران).</li>
      <li>الإحصائيات داخل التطبيق مجهولة تمامًا: رقم عشوائي لكل متصفح بدون أسماء أو أرقام هواتف.</li>
      <li>إيصالات الدفع تُستخدم فقط للتحقق من التحويل.</li>
      <li>تقدر تطلب حذف بياناتك في أي وقت بالتواصل معنا على واتساب أو على info@gomiatravel.net.</li>
      <li>آخر تحديث: ديسمبر 2026</li></ul></div>
    ${contactBtns()}
  </div>${nav('support')}`;
}

function contactBtns(msg) {
  const wa = 'https://wa.me/' + WA + (msg ? '?text=' + encodeURIComponent(msg) : '');
  return `<div class="cbtns"><a class="wabtn" href="${wa}" target="_blank" rel="noopener">تواصل معنا على واتساب</a><a class="wabtn" style="background:#F5B301;color:#071644;margin-top:8px" href="mailto:info@gomiatravel.net">تواصل معنا عبر البريد</a><a class="wabtn" style="background:#071644;color:#fff;margin-top:8px;cursor:pointer" href="#" data-chat="1">دردشة مباشرة</a></div>`;
}

/* ----- support ----- */
function vSupport() {
  return `${topbar('الدعم', 'جوميا ترافيل', { back: false })}<div class="screen">
    ${contactBtns()}
    <div class="card"><b>جوميا ترافيل</b>
      <div class="kv"><span class="k">العنوان</span><span class="v" style="direction:ltr">Rruga e Barrikadave, Nr. 2/3-N2, Tirana</span></div>
      <div class="kv"><span class="k">NUIS</span><span class="v">M12030013O</span></div>
      <div class="kv"><span class="k">البريد</span><span class="v"><a href="mailto:info@gomiatravel.net">info@gomiatravel.net</a></span></div>
      <div class="kv"><span class="k">الموقع الإلكتروني</span><span class="v"><a href="https://www.gomiatravel.net" target="_blank" rel="noopener">www.gomiatravel.net</a></span></div></div>
    <div class="card"><b>أسئلة شائعة</b><ul class="list" style="margin-top:6px">
      <li>كيف أدفع؟ تحويل بنكي أو فودافون كاش أو إنستا باي، ثم ترفع إيصال التحويل في صفحة الدفع.</li>
      <li>متى يتأكد طلبي؟ بعد إرسال الأوراق ومراجعتها من الشركة وإرسال رسوم التقديم.</li></ul></div>
  </div>${nav('support')}`;
}

/* ----- stats ----- */
function vStats() {
  const s = STATS?.stats?.[state.nat];
  return `${topbar('الإحصائيات', 'قوة الجواز', { back: false })}<div class="screen">${natChips()}
    <div class="note">لقطة وليست بيانات لحظية. التحديث الدوري قيد الإعداد.</div></div>${nav('home')}`;
}

/* ---------- owner ---------- */
let OWNER_RETURN = '';
async function ownerSession() { const { data } = await sb.auth.getSession(); return data.session; }
async function vOwnerLogin(err) {
  return `${topbar('دخول المالك', 'لوحة التحكم', { back: true })}<div class="screen"><form id="flogin">
    <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required autocomplete="username"></label>
    <label class="f"><span>كلمة المرور</span><input class="in ltr" name="password" type="password" required autocomplete="current-password"></label>
    ${err ? `<div class="note red">${esc(err)}</div>` : ''}<button class="bigbtn" type="submit">دخول</button></form></div>`;
}
/* ---------- site editor (owner) ---------- */
let OV = {}; let CAT0 = null; let RETAIL0 = null;
const ovGet = (k, d) => (OV[k] === undefined || OV[k] === null ? d : OV[k]);
function applyOV() {
  if (!CAT0) { CAT0 = JSON.parse(JSON.stringify(CAT)); RETAIL0 = Object.assign({}, RETAIL); }
  const prices = ovGet('prices', {}), hidden = ovGet('hidden', {}), custom = ovGet('custom', []);
  Object.keys(prices).forEach(en => { if (typeof prices[en] === 'number') RETAIL[en] = prices[en]; });
  custom.forEach(c => {
    if (!c || !c.en) return;
    CAT.dests[c.en] = { ar: c.ar || c.en, region: '', cc: c.cc || '' };
    Object.keys(CAT.byNat).forEach(n => { if (!CAT.byNat[n].some(d => d.en === c.en)) CAT.byNat[n].push({ en: c.en, st: c.st || 'تأشيرة', stay: '', cond: false }); });
    if (typeof c.price === 'number') RETAIL[c.en] = c.price;
  });
  Object.keys(hidden).forEach(en => {
    if (!hidden[en]) return;
    delete CAT.dests[en];
    Object.keys(CAT.byNat).forEach(n => { CAT.byNat[n] = CAT.byNat[n].filter(d => d.en !== en); });
  });
}
async function loadOV() {
  try { const { data } = await sb.from('site_overrides').select('key,value'); OV = {}; (data || []).forEach(r => { OV[r.key] = r.value; }); } catch { OV = {}; }
}
async function ovSave(key, value) {
  const { error } = await sb.from('site_overrides').upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) { toast(error.message); return false; }
  OV[key] = value; return true;
}
const baseTotal = en => { if (RETAIL0 && RETAIL0[en] != null) return RETAIL0[en]; const f = feeOf(en); return f ? f.usd + MARGIN : null; };
async function vOwnerSite() {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  await loadOV();
  const tr = (a, e) => (LANG === 'en' ? e : a);
  const prices = ovGet('prices', {}), hidden = ovGet('hidden', {}), custom = ovGet('custom', []), imgs = ovGet('images', {});
  const all = Object.assign({}, (CAT0 && CAT0.dests) || {}); custom.forEach(c => { all[c.en] = { ar: c.ar, cc: c.cc }; });
  const ens = Object.keys(all).sort((a, b) => all[a].ar.localeCompare(all[b].ar, 'ar'));
  const rowHtml = en => {
    const base = baseTotal(en), ov = prices[en], cur = ov != null ? ov : base;
    return `<div class="card ovrow" data-n="${esc((en + ' ' + all[en].ar).toLowerCase())}" style="margin-bottom:8px"><div class="orow"><div><div class="dname">${esc(all[en].ar)}</div><div class="muted">${esc(en)} · ${cur != null ? (RETAIL_EUR[en] != null ? RETAIL_EUR[en] + ' EUR' : '$' + cur) : tr('بدون سعر', 'No price')}${ov != null ? ' ' + tr('(معدّل)', '(edited)') : ''}</div></div>
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end"><input class="in ltr" type="number" min="0" step="1" data-ovp="${esc(en)}" value="${cur != null ? cur : ''}" placeholder="${RETAIL_EUR[en] != null ? 'EUR' : '$'}" style="width:84px"><label class="muted" style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-ovh="${esc(en)}" ${hidden[en] ? 'checked' : ''}>${tr('إخفاء', 'Hide')}</label><button class="sbtn" data-ovsave="${esc(en)}">${tr('حفظ', 'Save')}</button></div></div></div>`;
  };
  return `${topbar(tr('تعديل الموقع', 'Edit site'), tr('الدول والأسعار والصور', 'Countries, prices and images'), { owner: true })}<div class="screen">
  <div class="note">${tr('السعر هنا هو السعر النهائي اللي بيظهر للعميل بالعملة المحددة لكل دولة. التغيير بيظهر على الموقع فورًا.', 'The price here is the final price the customer sees, in USD. Changes show on the site immediately.')}</div>
  <div class="card"><b>${tr('إضافة دولة جديدة', 'Add a new country')}</b><form id="fovadd" style="margin-top:8px">
    <label class="f"><span>${tr('الاسم بالعربي *', 'Name in Arabic *')}</span><input class="in" name="ar" required></label>
    <label class="f"><span>${tr('الاسم بالإنجليزي *', 'Name in English *')}</span><input class="in ltr" name="en" required></label>
    <label class="f"><span>${tr('كود العلم (حرفين، مثل fr) *', 'Flag code (2 letters, e.g. fr) *')}</span><input class="in ltr" name="cc" maxlength="2" required></label>
    <label class="f"><span>${tr('السعر النهائي بالدولار *', 'Final price in USD *')}</span><input class="in ltr" name="price" type="number" min="0" required></label>
    <label class="f"><span>${tr('نوع التأشيرة', 'Visa type')}</span><input class="in" name="st" placeholder="${tr('تأشيرة إلكترونية', 'e-Visa')}"></label>
    <button class="bigbtn" type="submit">${tr('إضافة', 'Add')}</button></form>
    ${custom.length ? `<div class="muted" style="margin-top:8px">${tr('الدول المضافة:', 'Added countries:')}</div>${custom.map(c => `<div class="orow" style="margin-top:6px"><span>${esc(c.ar)} · ${esc(c.en)} · $${esc(c.price)}</span><button class="sbtn" data-ovdelc="${esc(c.en)}">${tr('حذف', 'Delete')}</button></div>`).join('')}` : ''}</div>
  <div class="card"><b>${tr('الصور', 'Images')}</b>
    <div class="orow" style="margin-top:8px"><span>${tr('اللوجو', 'Logo')}</span>${imgs.logo ? `<img src="${esc(imgs.logo)}" style="height:34px;border-radius:6px">` : ''}</div>
    <input type="file" accept="image/*" data-ovimg="logo" style="margin-top:6px"> ${imgs.logo ? `<button class="sbtn" data-ovimgreset="logo">${tr('رجوع للافتراضي', 'Reset to default')}</button>` : ''}
    <div class="orow" style="margin-top:12px"><span>${tr('علم دولة (استبدال الصورة)', 'Country flag (replace image)')}</span></div>
    <input class="in ltr" id="ovflagcc" maxlength="2" placeholder="${tr('كود العلم، مثل fr', 'Flag code, e.g. fr')}" style="margin-top:6px"><input type="file" accept="image/*" data-ovimg="flag" style="margin-top:6px">
    ${Object.keys(imgs.flags || {}).map(k => `<div class="orow" style="margin-top:6px"><span>${esc(k)}</span><img src="${esc(imgs.flags[k])}" style="height:22px"><button class="sbtn" data-ovimgreset="flag:${esc(k)}">${tr('حذف', 'Delete')}</button></div>`).join('')}</div>
  <div class="card"><b>${tr('الدول والأسعار', 'Countries and prices')}</b><input class="in" id="ovq" placeholder="${tr('ابحث عن دولة', 'Search a country')}" style="margin:8px 0">${ens.map(rowHtml).join('')}</div></div>`;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'ovq') return;
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.ovrow').forEach(r => { r.style.display = !q || r.dataset.n.includes(q) ? '' : 'none'; });
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-ovsave],[data-ovdelc],[data-ovimgreset]'); if (!b) return;
  if (b.dataset.ovsave) {
    const en = b.dataset.ovsave, row = b.closest('.ovrow');
    const pv = row.querySelector('[data-ovp]').value.trim(), hv = row.querySelector('[data-ovh]').checked;
    const prices = Object.assign({}, ovGet('prices', {})), hidden = Object.assign({}, ovGet('hidden', {}));
    if (pv === '' || Number(pv) === baseTotal(en)) delete prices[en]; else prices[en] = Number(pv);
    if (hv) hidden[en] = true; else delete hidden[en];
    if (await ovSave('prices', prices) && await ovSave('hidden', hidden)) { toast(LANG === 'en' ? 'Saved' : 'تم الحفظ'); location.reload(); }
  } else if (b.dataset.ovdelc) {
    const custom = ovGet('custom', []).filter(c => c.en !== b.dataset.ovdelc);
    if (await ovSave('custom', custom)) { toast(LANG === 'en' ? 'Deleted' : 'تم الحذف'); location.reload(); }
  } else if (b.dataset.ovimgreset) {
    const imgs = JSON.parse(JSON.stringify(ovGet('images', {}))), k = b.dataset.ovimgreset;
    if (k === 'logo') delete imgs.logo; else if (imgs.flags) delete imgs.flags[k.split(':')[1]];
    if (await ovSave('images', imgs)) { toast(LANG === 'en' ? 'Saved' : 'تم الحفظ'); location.reload(); }
  }
});
document.addEventListener('change', async e => {
  const f = e.target.closest('[data-ovimg]'); if (!f || !f.files || !f.files[0]) return;
  const file = f.files[0], kind = f.dataset.ovimg; let cc = '';
  if (kind === 'flag') { cc = (document.getElementById('ovflagcc').value || '').trim().toLowerCase(); if (cc.length !== 2) { toast(LANG === 'en' ? 'Enter the 2-letter flag code first' : 'اكتب كود العلم (حرفين) الأول'); f.value = ''; return; } }
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = (kind === 'logo' ? 'logo' : 'flag-' + cc) + '-' + Date.now() + '.' + ext;
  const up = await sb.storage.from('site-images').upload(path, file, { upsert: true, contentType: file.type });
  if (up.error) { toast(up.error.message); return; }
  const url = sb.storage.from('site-images').getPublicUrl(path).data.publicUrl;
  const imgs = JSON.parse(JSON.stringify(ovGet('images', {})));
  if (kind === 'logo') imgs.logo = url; else { imgs.flags = imgs.flags || {}; imgs.flags[cc] = url; }
  if (await ovSave('images', imgs)) { toast(LANG === 'en' ? 'Image saved' : 'تم حفظ الصورة'); location.reload(); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fovadd') return;
  e.preventDefault();
  const f = e.target, en = f.en.value.trim(), custom = ovGet('custom', []).filter(c => c.en !== en);
  custom.push({ ar: f.ar.value.trim(), en, cc: f.cc.value.trim().toLowerCase(), price: Number(f.price.value), st: f.st.value.trim() });
  if (await ovSave('custom', custom)) { toast(LANG === 'en' ? 'Country added' : 'تمت إضافة الدولة'); location.reload(); }
});

async function vOwnerList() {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  const { data: rawData, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
  const expiryFailures = [];
  for (const current of (rawData || [])) {
    if (!orderExpired(current) || orderArchived(current)) continue;
    let q = sb.from('orders').update({order_status:'محذوف', owner_note:EXPIRY_REASON, updated_at:new Date().toISOString()}).eq('id',current.id).is('receipt_path',null);
    q = (current.payment_status == null || current.payment_status === '') ? q.is('payment_status', null) : q.eq('payment_status', current.payment_status);
    q = (current.order_status == null || current.order_status === '') ? q.is('order_status', null) : q.eq('order_status', current.order_status);
    const result = await q.select('id');
    if (result.error || !result.data?.length) expiryFailures.push(current.code);
    else {current.order_status='محذوف';current.owner_note=EXPIRY_REASON;}
  }
  const data = (rawData || []).map(orderForDisplay);
  if (error) return `${topbar('الطلبات', '', { owner: true })}<div class="screen"><div class="note red">${esc(error.message)}</div><button class="ghost" data-logout>خروج</button></div>`;
  const f = state.ofilter || 'all';
  const act = data.filter(o => o.order_status !== 'محذوف');
  const rows = (f === 'محذوف' ? data.filter(o => o.order_status === 'محذوف') : act).filter(o => f === 'all' || f === 'محذوف' || (f === 'verify' ? o.receipt_path && o.payment_status === 'تحت الإجراء' : o.order_status === f || (f === 'warn' && o.expired_warning)));
  return `${topbar('الطلبات', '', { owner: true })}<div class="screen">
    <div class="chips">${[['all', 'الكل'], ['verify', 'إيصال للتحقق'], ['تحت الإجراء', 'تحت الإجراء'], ['تمام', 'تم الدفع'], ['مرفوض', 'مرفوض'], ['warn', 'تحذير ١٢ ساعة'], ['محذوف', 'أرشيف المحذوفات']].map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-of="${k}">${t}</button>`).join('')}</div>
    <div class="card"><b>تصفح التطبيق كمالك</b><div class="chips" style="margin-top:8px"><a class="chip" href="#/">الرئيسية</a><a class="chip" href="#/visas">التأشيرات</a><a class="chip" href="#/albania">ألبانيا</a><a class="chip" href="#/flights">الطيران</a><a class="chip" href="#/stats">الإحصائيات</a><a class="chip" href="#/support">الدعم</a><a class="chip" href="#/track">تتبع طلب</a></div></div>
    <a class="card" style="display:block;font-weight:800" href="#/owner/chats">💬 الدردشة المباشرة</a>
    <a class="card" style="display:block;font-weight:800" href="#/owner/site">⚙️ تعديل الموقع: الدول والأسعار والصور</a>
    ${expiryFailures.length ? `<div class="note red">${LANG==='en'?'Cancellation could not be saved for: ':'تعذر حفظ إلغاء الطلبات: '}${expiryFailures.map(esc).join(', ')}</div>` : ''}
    ${rows.map(o => { const unpaid24 = false; return `<a class="card" style="display:block" href="#/owner/order/${o.id}"><div class="orow"><div><div class="dname">${esc(o.applicant?.name || '—')} · ${esc(o.destination_ar || 'طيران')}</div><div class="muted">${o.code} · ${new Date(o.created_at).toLocaleString('ar-EG')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      <div class="muted" style="margin-top:6px">${o.type === 'flight' ? 'طلب طيران · ' : ''}الدفع: <b>${esc(o.payment_status)}</b>${o.receipt_path ? ' · إيصال مرفوع' : ' · بدون إيصال'}</div>${cancellationNote(o)}${warningNote(o)}</a>`; }).join('') || '<div class="card muted" style="text-align:center">لا توجد طلبات</div>'}
    <button class="ghost" data-logout>تسجيل الخروج</button></div>`;
}
async function signed(path) { const { data } = await sb.storage.from('docs').createSignedUrl(path, 600); return data?.signedUrl; }
async function vOwnerOrder(id) {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  const { data: rawOrder, error } = await sb.from('orders').select('*').eq('id', id).single();
  const o = orderForDisplay(rawOrder);
  if (error || !o) return `${topbar('الطلب', '', { owner: true })}<div class="screen"><div class="note red">${esc(error?.message || 'غير موجود')}</div></div>`;
  const a = o.applicant || {};
  const docs = await Promise.all((o.docs || []).map(async d => ({ ...d, url: await signed(d.path) })));
  const rurl = o.receipt_path ? await signed(o.receipt_path) : null;
  const isImg = p => /\.(jpe?g|png|webp|gif)$/i.test(p || '');
  const kv = (k, v) => v ? `<div class="kv"><span class="k">${k}</span><span class="v" style="direction:auto;text-align:right">${esc(v)}</span></div>` : '';
  const seg = (field, cur) => `<div class="seg" data-field="${field}">${ST.map(x => `<button class="${stCls(x)} ${x === cur ? 'on' : ''}" data-val="${x}">${SL(x)}</button>`).join('')}</div>`;
  return `${topbar('طلب ' + o.code, esc(o.destination_ar || 'طيران'), { owner: true })}<div class="screen" data-id="${o.id}">
    ${cancellationNote(o)}<div class="card"><b>بيانات العميل</b>${kv('الاسم', a.name)}${kv('نوع النشاط', a.activity)}${kv('تاريخ السفر', a.travel_from ? a.travel_from + ' ← ' + a.travel_to : '')}${kv('الموبايل', a.phone)}${kv('رقم الطوارئ', a.emergency_phone)}${kv('ملاحظات العميل', a.notes)}${kv('البريد', a.email)}${kv('الجنسية', o.nationality)}${kv('رقم الجواز', a.passport_no)}${kv('تاريخ الميلاد', a.birth)}${kv('موعد السفر', a.travel_date)}${kv('المنتج', a.product_title)}${kv('من', a.from)}${kv('إلى', a.to)}${kv('ذهاب', a.date)}${kv('عودة', a.return)}${kv('مسافرين', a.travelers)}${kv('ملاحظات', a.notes)}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <a class="ghost" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}">واتساب العميل</a>
      <a class="ghost" style="color:#0B3EDF;border-color:#0B3EDF" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}?text=${encodeURIComponent('تم تقديم طلبك، رقم طلبك: ' + o.code)}">أرسل تأكيد الطلب</a>
      ${o.payment_status !== 'تمام' ? `<a class="ghost" style="color:#C62828;border-color:#C62828" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}?text=${encodeURIComponent(warnText(o.code))}">إرسال تنبيه ١٢ ساعة</a>` : ''}
    <div class="card"><b>المستندات</b>${docs.length ? docs.map(d => `<div style="margin-top:8px"><div class="muted">${esc(d.name)}</div>${d.url ? (isImg(d.path) ? `<a href="${d.url}" target="_blank" rel="noopener"><img class="imgprev" src="${d.url}"></a>` : `<a class="ghost" href="${d.url}" target="_blank" rel="noopener">فتح الملف</a>`) : ''}</div>`).join('') : '<div class="muted">لا توجد مستندات</div>'}</div>
    <div class="card"><b>الدفع</b>${kv('الوسيلة', { bank: 'تحويل بنكي', vodafone: 'فودافون كاش', instapay: 'إنستا باي' }[o.pay_method])}
      ${rurl ? (isImg(o.receipt_path) ? `<a href="${rurl}" target="_blank" rel="noopener"><img class="imgprev" src="${rurl}"></a>` : `<a class="ghost" href="${rurl}" target="_blank" rel="noopener">فتح الإيصال</a>`) : '<div class="note">العميل لم يرفع إيصال بعد</div>'}
      <label class="f" style="margin-top:12px"><span>${RETAIL_EUR[o.destination_en] != null ? 'المبلغ باليورو' : 'المبلغ بالدولار'} ${a.price_text ? '(الطلب بسعر ' + esc(a.price_text) + ')' : '(سعر الطلب يتحدد من هنا)'}</span><input class="in ltr" id="price" type="number" step="0.01" value="${RETAIL_EUR[o.destination_en] != null ? '' : (o.price_usd ?? '')}" ${RETAIL_EUR[o.destination_en] != null ? 'disabled' : ''}></label>
      <div class="muted">حالة الدفع</div>${seg('payment_status', o.payment_status)}
      <div class="small">لا تختار "تم الدفع" إلا بعد التأكد من وصول التحويل.</div></div>
    <div class="card"><b>حالة الطلب</b>${seg('order_status', o.order_status)}
      <label class="f"><span>ملاحظة تظهر للعميل</span><textarea class="in" id="onote" rows="2">${esc(o.owner_note || '')}</textarea></label>
      <button class="bigbtn" id="osave">حفظ</button></div>
    ${o.order_status === 'محذوف' ? `<div class="note">هذا الطلب في أرشيف المحذوفات. العميل لم يتم إخطاره.</div><button class="ghost" id="orestore" style="color:#0B3EDF;border-color:#0B3EDF">استعادة الطلب من الأرشيف</button><button class="ghost" id="odelp" data-paths="${esc(JSON.stringify([...(o.docs||[]).map(d=>d.path),o.receipt_path].filter(Boolean)))}" style="color:#C62828;border-color:#C62828;margin-top:8px">حذف نهائي من الأرشيف</button>` : `<button class="ghost" id="odel" style="color:#C62828;border-color:#C62828">حذف الطلب (نقل إلى أرشيف المحذوفات)</button>`}</div>`;
}

/* ---------- anonymous visit counter (random id, no personal data) ---------- */
function logVisit(page) {
  try {
    let sid = localStorage.getItem('gm_sid');
    if (!sid) { sid = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, '').slice(0, 20); localStorage.setItem('gm_sid', sid); }
    sb.rpc('log_visit', { p_sid: sid, p_path: page }).then(() => {}, () => {});
  } catch (e) {}
}
async function visitStats() {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data } = await sb.from('visits').select('ts,sid,path').gte('ts', since).order('ts', { ascending: false }).limit(20000);
  const v = data || [];
  const day = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  const today = day(Date.now());
  const days = {}; v.forEach(r => { const d = day(r.ts); (days[d] ||= { views: 0, sids: new Set() }).views++; days[d].sids.add(r.sid); });
  const pages = {}; v.forEach(r => { pages[r.path] = (pages[r.path] || 0) + 1; });
  const t = days[today] || { views: 0, sids: new Set() };
  const names = { home: 'الرئيسية', visas: 'التأشيرات', albania: 'ألبانيا', dest: 'صفحة وجهة', apply: 'تقديم', pay: 'الدفع', track: 'تتبع', orders: 'طلباتي', flights: 'الطيران', support: 'الدعم', stats: 'الإحصائيات' };
  const rows = Object.entries(days).sort((x, y) => y[0].localeCompare(x[0])).slice(0, 7);
  const top = Object.entries(pages).sort((x, y) => y[1] - x[1]).slice(0, 6);
  return `<div class="card"><b>الزوار (آخر 30 يوم)</b>
    <div class="kv"><span class="k">زوار اليوم</span><span class="v">${t.sids.size}</span></div>
    <div class="kv"><span class="k">مشاهدات اليوم</span><span class="v">${t.views}</span></div>
    <div class="kv"><span class="k">زوار مختلفين (30 يوم)</span><span class="v">${new Set(v.map(r => r.sid)).size}</span></div>
    <div class="kv"><span class="k">إجمالي المشاهدات (30 يوم)</span><span class="v">${v.length}</span></div>
    <div class="muted" style="margin-top:8px">آخر 7 أيام (زوار / مشاهدات)</div>
    ${rows.map(([d, x]) => `<div class="kv"><span class="k">${d}</span><span class="v">${x.sids.size} / ${x.views}</span></div>`).join('') || '<div class="small">لا توجد بيانات بعد</div>'}
    <div class="muted" style="margin-top:8px">أكثر الصفحات زيارة</div>
    ${top.map(([p, n]) => `<div class="kv"><span class="k">${names[p] || p}</span><span class="v">${n}</span></div>`).join('')}
    <div class="small">إحصاء مجهول: رقم عشوائي لكل متصفح، بدون أسماء أو أرقام هواتف أو عناوين.</div></div>`;
}

/* I18N START */

let LANG = ls.get('gm_lang') || 'ar';
let I18N_DYN = {}, I18N_ALL = null, I18N_KEYS = [];
function i18nRebuild() {
  I18N_DYN = {};
  try { for (const en in CAT.dests) { const i = CAT.dests[en]; if (i && i.ar) I18N_DYN[i.ar] = en; } } catch { }
  I18N_ALL = Object.assign({}, I18N_DYN, I18N_DICT);
  try { const LL = (STATS && STATS.lists) || {}; for (const n in LL) for (const k in LL[n]) { const R = LL[n][k]; if (!Array.isArray(R)) continue; for (const r of R) if (r[1] && /[؀-ۿ]/.test(r[1]) && !/[؀-ۿ]/.test(r[0])) I18N_ALL[r[1]] = r[0]; } } catch { }
  I18N_KEYS = Object.keys(Object.assign({}, I18N_DYN, I18N_DICT)).filter(k => k.trim().length > 2).sort((a, b) => b.length - a.length);
}
const I18N_RE = [
  [/^من \$([0-9]+) إلى \$([0-9]+)$/, m => 'From $' + m[1] + ' to $' + m[2]],
  [/^تأشيرة (.+)$/, m => (I18N_ALL[m[1]] || m[1]) + ' visa'],
  [/^دعوة (.+)$/, m => (I18N_ALL[m[1]] || m[1]) + ' invitation'],
  [/^([0-9]+) وجهة بجواز (.+)$/, m => m[1] + ' destinations for ' + (I18N_ALL[m[2]] || m[2]) + ' passport'],
  [/^مطار (.+)$/, m => m[1] + ' Airport']
];
function T(t) {
  if (LANG !== 'en' || !t) return t;
  const tr = t.trim();
  if (!tr || !/[؀-ۿ]/.test(tr)) return t;
  if (I18N_ALL[tr]) return t.replace(tr, I18N_ALL[tr]);
  for (const [re, fn] of I18N_RE) { const m = tr.match(re); if (m) return t.replace(tr, fn(m)); }
  let out = t;
  for (const k of I18N_KEYS) if (out.includes(k)) out = out.split(k).join(I18N_ALL[k]);
  return out;
}
let i18nBusy = false;
function applyLang() {
  const en = LANG === 'en';
  document.documentElement.lang = en ? 'en' : 'ar';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  if (!en) return;
  if (!I18N_ALL) i18nRebuild();
  i18nBusy = true;
  try {
    document.title = T(document.title);
    const skip = new Set(['SCRIPT', 'STYLE']);
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n; while ((n = w.nextNode())) { if (!skip.has(n.parentElement && n.parentElement.tagName)) nodes.push(n); }
    for (const nd of nodes) { const v = nd.textContent, nv = T(v); if (nv !== v) nd.textContent = nv; }
    document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e => {
      for (const a of ['placeholder', 'title', 'aria-label']) { const v = e.getAttribute(a); if (v) { const nv = T(v); if (nv !== v) e.setAttribute(a, nv); } }
    });
  } finally { i18nBusy = false; }
}
const i18nObs = new MutationObserver(() => { mountLang(); if (LANG === 'en' && !i18nBusy) applyLang(); });
let LANGBTN = null;
function i18nInit() {
  if (document.getElementById('langbtn')) return;
  const b = document.createElement('button');
  b.id = 'langbtn'; b.type = 'button'; b.dir = 'ltr';
  b.textContent = 'لغة عربي / English';
  b.setAttribute('style', 'position:static!important;inset:auto!important;display:block;width:max-content;margin:6px auto 0;padding:3px 11px!important;font-size:10.5px!important;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.32);box-shadow:none;opacity:1!important;font-weight:700');
  b.addEventListener('click', () => { LANG = LANG === 'ar' ? 'en' : 'ar'; ls.set('gm_lang', LANG); route(); });
  LANGBTN = b;
  document.body.appendChild(b);
  mountLang();
  i18nObs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
function mountLang() {
  const b = LANGBTN || document.getElementById('langbtn'); if (!b) return;
  LANGBTN = b;
  const hdr = document.querySelector('.hdr'); if (!hdr) return;
  let sub = hdr.querySelector('.hdr-sub');
  if (!sub) { sub = document.createElement('div'); sub.className = 'hdr-sub'; hdr.appendChild(sub); }
  if (b.parentElement !== sub) sub.appendChild(b);
}
/* I18N END */
/* ---------- router ---------- */
let recoveryMode = false;
sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') { recoveryMode = true; route(); } });
function vRecovery(msg) {
  return `<div class="hdr"><div class="toprow"><span class="icobtn" style="opacity:0"></span><div class="hdr-title">تعيين كلمة مرور جديدة</div><span class="icobtn" style="opacity:0"></span></div></div><div class="screen"><form id="frecover"><label class="f"><span>كلمة المرور الجديدة</span><input class="in ltr" name="pw" type="password" minlength="8" required autocomplete="new-password"></label><label class="f"><span>تأكيد كلمة المرور</span><input class="in ltr" name="pw2" type="password" minlength="8" required autocomplete="new-password"></label>${msg ? `<div class="note red">${esc(msg)}</div>` : ''}<button class="bigbtn" type="submit">حفظ كلمة المرور</button></form></div>`;
}
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'frecover') return;
  e.preventDefault();
  const f = e.target; const pw = f.pw.value, pw2 = f.pw2.value;
  const show = (m) => { $app.innerHTML = vRecovery(m); applyLang(); };
  if (pw.length < 8) { show('كلمة المرور يجب ألا تقل عن 8 أحرف'); return; }
  if (pw !== pw2) { show('كلمتا المرور غير متطابقتين'); return; }
  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) { show('تعذر الحفظ: ' + error.message); return; }
  recoveryMode = false; toast('تم حفظ كلمة المرور'); location.hash = '#/owner'; route();
});

let rendering = 0;
async function route() {
  if (!DATA_READY && LOAD_P) { try { await LOAD_P; } catch (e) { } }
  const my = ++rendering;
  if (recoveryMode) { $app.className = ''; $app.innerHTML = vRecovery(); applyLang(); return; }
  const h = location.hash.replace(/^#\/?/, '');
  const [a, b, c] = h.split('/').map(decodeURIComponent);
  $app.className = a === 'owner' ? 'owner' : '';
  if (a !== 'owner') logVisit(a || 'home');
  let html;
  try {
    if (!a) html = vHome();
    else if (a === 'visas') html = vVisas();
    else if (a === 'albania') html = vAlbania();
    else if (a === 'investor') html = vInvestor();
    else if (a === 'where') html = vWhere();
    else if (a === 'dest') html = vDest(b);
    else if (a === 'apply') html = vApply(b, c);
    else if (a === 'pay') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vPay(b); }
    else if (a === 'eu') html = vEU();
    else if (a === 'exh') html = vExh();
    else if (a === 'track') html = vTrack();
    else if (a === 'orders') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOrders(); }
    else if (a === 'trips') html = vTrips();
    else if (a === 'flights') html = vFlights();
    else if (a === 'about') html = vAbout();
    else if (a === 'privacy') html = vPrivacy();
    else if (a === 'support') html = vSupport();
    else if (a === 'stats') html = vVisas();
    else if (a === 'cat') html = vCat(b);
    else if (a === 'owner' && !b) html = (await ownerSession()) ? await vOwnerList() : await vOwnerLogin();
    else if (a === 'owner' && b === 'orders') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerList(); }
    else if (a === 'owner' && b === 'chats') { const s0 = await ownerSession(); if (!s0) { OWNER_RETURN = location.hash; html = await vOwnerLogin(); } else { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerChats(); } }
    else if (a === 'owner' && b === 'chat') { const s1 = await ownerSession(); if (!s1) { OWNER_RETURN = location.hash; html = await vOwnerLogin(); } else { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerChat(c); } }
    else if (a === 'owner' && b === 'site') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerSite(); }
    else if (a === 'owner' && b === 'order') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerOrder(c); }
    else html = vHome();
  } catch (e) { html = `<div class="screen"><div class="note red">حدث خطأ: ${esc(e.message)}</div><a class="ghost" href="#/">الرئيسية</a></div>`; }
  if (my !== rendering) return;
  $app.innerHTML = html;
  if (OV.images && OV.images.logo) $app.querySelectorAll('img[src="logo.png"]').forEach(i => { i.src = OV.images.logo; });
  applyLang();
  if (a !== 'owner') { try { const sess = await ownerSession(); if (sess && my === rendering) $app.insertAdjacentHTML('afterbegin', '<a href="#/owner/orders" style="display:block;background:#0B3EDF;color:#fff;text-align:center;padding:8px;font-weight:700;font-size:13px;position:sticky;top:0;z-index:50">لوحة المالك · العودة للطلبات</a>'); } catch { } }
  if (!['visas', 'dest'].includes(a) || true) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-nat],[data-copy],[data-method],[data-logout],[data-of],.seg button,#osave,#odel,#odelp,#orestore,#subrcpt,#prev');
  if (!t) return;
  if (t.dataset.nat) { state.nat = t.dataset.nat; ls.set('gm_nat', state.nat); route(); }
  else if (t.dataset.copy) { try { await navigator.clipboard.writeText(t.dataset.copy); toast('تم النسخ'); } catch { toast(t.dataset.copy); } }
  else if (t.dataset.method) { state.method = t.dataset.method; route(); }
  else if (t.dataset.logout !== undefined) { await sb.auth.signOut(); location.hash = '#/owner'; route(); }
  else if (t.dataset.of) { state.ofilter = t.dataset.of; route(); }
  else if (t.closest('.seg')) { const seg = t.closest('.seg'); seg.querySelectorAll('button').forEach(b => b.classList.remove('on')); t.classList.add('on'); }
  else if (t.id === 'osave') {
    const root = document.querySelector('[data-id]'); const get = f => root.querySelector(`.seg[data-field=${f}] button.on`)?.dataset.val;
    const price = document.getElementById('price').value;
    const upd = { order_status: get('order_status'), payment_status: get('payment_status'), owner_note: document.getElementById('onote').value || null, price_usd: price === '' ? null : Number(price), updated_at: new Date().toISOString() };
    if (document.getElementById('price').disabled) delete upd.price_usd;
    if (!upd.order_status) delete upd.order_status;
    if (!upd.payment_status) delete upd.payment_status;
    const { error } = await sb.from('orders').update(upd).eq('id', root.dataset.id);
    toast(error ? 'تعذر الحفظ: ' + error.message : 'تم الحفظ');
  } else if (t.id === 'odel') {
    if (!confirm('نقل الطلب إلى أرشيف المحذوفات؟ تقدر تستعيده أو تحذفه نهائيًا من الأرشيف.')) return;
    const root = document.querySelector('[data-id]');
    const { error } = await sb.from('orders').update({ order_status: 'محذوف', updated_at: new Date().toISOString() }).eq('id', root.dataset.id);
    if (error) return toast('تعذر النقل: ' + error.message);
    toast('تم نقل الطلب إلى أرشيف المحذوفات'); location.hash = '#/owner/orders'; route();
  } else if (t.id === 'orestore') {
    const root = document.querySelector('[data-id]');
    const { error } = await sb.from('orders').update({ order_status: 'تحت الإجراء', updated_at: new Date().toISOString() }).eq('id', root.dataset.id);
    if (error) return toast('تعذرت الاستعادة: ' + error.message);
    toast('تمت استعادة الطلب'); route();
  } else if (t.id === 'odelp') {
    if (!confirm('حذف نهائي مع المستندات؟ لا يمكن التراجع.')) return;
    const root = document.querySelector('[data-id]'); let paths = []; try { paths = JSON.parse(t.dataset.paths || '[]'); } catch { }
    if (paths.length) await sb.storage.from('docs').remove(paths);
    const { error } = await sb.from('orders').delete().eq('id', root.dataset.id);
    if (error) return toast('تعذر الحذف: ' + error.message);
    toast('تم الحذف نهائيًا'); location.hash = '#/owner/orders'; route();
  } else if (t.id === 'subrcpt') {
    const root = document.querySelector('[data-code]'); const f = document.getElementById('rcpt').files[0];
    if (!f) return toast('اختر صورة الإيصال أولًا');
    t.disabled = true; t.textContent = 'جارٍ الرفع…';
    try {
      const path = await upload(f, 'receipts/' + root.dataset.code, 'receipt');
      const method = state.method || 'bank';
      const { data, error } = await sb.rpc('submit_receipt', { p_code: root.dataset.code, p_phone: root.dataset.phone, p_method: method, p_path: path });
      if (error || !data) throw new Error(error?.message || 'تعذر ربط الإيصال بالطلب');
      toast('تم إرسال الإيصال. جوميا هتراجع التحويل وتأكد الدفع'); route();
    } catch (err) { toast(err.message); t.disabled = false; t.textContent = 'إرسال الإيصال'; }
  } else if (t.id === 'prev') { draft.step = 1; route(); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { state.q = e.target.value; const pos = e.target.selectionStart; route().then?.(() => { }); setTimeout(() => { const q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }, 0); } });
document.addEventListener('change', e => {
  if (e.target.id === 'rcpt') document.getElementById('rcpt-ok').textContent = e.target.files[0] ? '✓ ' + e.target.files[0].name : '';
  if (e.target.matches('input[type=file][data-k]')) { const k = e.target.dataset.k, f = e.target.files[0]; draft.files[k] = f || undefined; document.getElementById('ok-' + k).textContent = f ? '✓ ' + f.name : ''; }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, fd = Object.fromEntries(new FormData(f));
  if (f.id === 'f1') {
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast('رقم الموبايل غير صحيح');
    if (fd.activity !== undefined && fd.activity.split(/[\n,،]+/).map(x => x.trim()).filter(Boolean).length > 3) return toast('اكتب 3 أنشطة كحد أقصى');
    Object.assign(draft.data, fd); draft.step = 2; route();
  } else if (f.id === 'f2') {
    const p = productFor(draft.kind, draft.en);
    const missing = p.docs.filter(([k, , req]) => req && !draft.files[k]);
    if (missing.length) return toast('ارفع: ' + missing.map(m => m[1]).join('، '));
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = 'جارٍ الرفع…';
    try {
      const folder = 'orders/' + rid();
      const docs = [];
      for (const [k, t] of p.docs) if (draft.files[k]) docs.push({ name: t, path: await upload(draft.files[k], folder, k) });
      const d = draft.data;
      const payload = { type: 'visa', destination_en: p.dest_en, destination_ar: p.dest_ar, nationality: d.nationality, visa_kind: p.visa_kind, price_usd: p.usd ?? '',
        applicant: { name: d.name, phone: d.phone, emergency_phone: d.emergency_phone || '', email: d.email || '', notes: d.notes || '', activity: d.activity || '', product_title: p.title, price_text: p.usd == null ? p.ptext : '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, d.phone);
      draft.key = null; state.method = null;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'إرسال الطلب والانتقال للدفع'; }
  } else if (f.id === 'finv') {
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast('رقم الواتساب غير صحيح');
    if (!draft.files.passport) return toast('ارفع صورة الجواز');
    if (fd.travel_from < minTravel()) return toast(travelHint());
    if (fd.travel_to < fd.travel_from) return toast('تاريخ السفر (إلى) قبل (من)');
    const p = productFor('inv'), btn = document.getElementById('send'); btn.disabled = true; btn.textContent = 'جارٍ الرفع…';
    try {
      const folder = 'orders/' + rid();
      const docs = [{ name: 'صورة الجواز', path: await upload(draft.files.passport, folder, 'passport') }];
      const payload = { type: 'visa', destination_en: p.dest_en, destination_ar: p.dest_ar, nationality: state.nat, visa_kind: p.visa_kind, price_usd: p.usd ?? '',
        applicant: { name: '', phone: fd.phone, email: fd.email || '', travel_from: fd.travel_from, travel_to: fd.travel_to, product_title: p.title, price_text: '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone);
      draft.key = null; state.method = null;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'إرسال الطلب والانتقال للدفع'; }
  } else if (f.id === 'feu') {
    const file = draft.files.eupass, en = LANG === 'en';
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast(en ? 'Invalid WhatsApp number' : 'رقم الواتساب غير صحيح');
    if (!file) return toast(en ? 'Upload the passport photo' : 'ارفع صورة الجواز');
    if (fd.mto < fd.mfrom) return toast(en ? 'Latest month is before the earliest month' : 'آخر شهر قبل أول شهر');
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = '…';
    try {
      const folder = 'orders/' + rid();
      const docs = [{ name: 'صورة الجواز', path: await upload(file, folder, 'passport') }];
      const typeAr = { business: 'بيزنس', tourism: 'سياحة', family: 'عائلة' }[fd.atype] || fd.atype;
      const cityAr = fd.city === 'Alexandria' ? 'الإسكندرية' : 'القاهرة';
      const notes = 'سفارة: ' + fd.embassy + ' | المكان: ' + cityAr + ' | من شهر: ' + fd.mfrom + ' | إلى شهر: ' + fd.mto + ' | نوع الموعد: ' + typeAr;
      const payload = { type: 'visa', destination_en: 'Schengen (EU) appointment', destination_ar: 'حجز مواعيد الاتحاد الأوروبي', nationality: state.nat, visa_kind: 'eu_appt', price_usd: '',
        applicant: { name: '', phone: fd.phone, email: fd.email || '', notes, product_title: 'حجز مواعيد الاتحاد الأوروبي - ' + fd.embassy, price_text: '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone); delete draft.files.eupass;
      const scr = f.closest('.screen') || f.parentElement;
      scr.innerHTML = `<div class="card" style="text-align:center"><div class="dname" style="font-size:16px;line-height:1.6">${en ? 'Request received' : 'تم استلام طلبك'}</div><div class="muted" style="margin-top:8px;line-height:1.8">${en ? 'We will reply on WhatsApp with the available appointment and its price.' : 'هنرد عليك على واتساب بالموعد المتاح وسعره.'}</div><div class="muted" style="margin-top:6px;font-size:12px">${en ? 'Reference: ' : 'رقم الطلب: '}${esc(data.code)}</div><a class="sbtn" style="display:inline-block;margin-top:14px" target="_blank" rel="noopener" href="https://wa.me/${WA}">${en ? 'Message us on WhatsApp' : 'كلمنا على واتساب'}</a></div>`;
      window.scrollTo(0, 0);
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = en ? 'Submit appointment request' : 'إرسال طلب الموعد'; }
  } else if (f.id === 'fexh') {
    const file = draft.files.exhpass, en = LANG === 'en';
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast(en ? 'Invalid WhatsApp number' : 'رقم الواتساب غير صحيح');
    if (!file) return toast(en ? 'Upload the passport photo' : 'ارفع صورة الجواز');
    if (fd.travel_from < minTravel()) return toast(travelHint());
    if (fd.travel_to < fd.travel_from) return toast(en ? 'Travel date (to) is before (from)' : 'تاريخ السفر (إلى) قبل (من)');
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = '…';
    try {
      const folder = 'orders/' + rid();
      const docs = [{ name: 'صورة الجواز', path: await upload(file, folder, 'passport') }];
      const payload = { type: 'visa', destination_en: 'Invitation: ' + fd.country, destination_ar: 'دعوة ' + fd.etype + ' - ' + fd.country, nationality: state.nat, visa_kind: 'exh_inv', price_usd: EXH_USD,
        applicant: { name: '', phone: fd.phone, emergency_phone: fd.emergency_phone, email: fd.email || '', notes: 'الدولة: ' + fd.country + ' | النوع: ' + fd.etype + ' | تاريخ السفر: ' + fd.travel_from + ' ← ' + fd.travel_to, travel_from: fd.travel_from, travel_to: fd.travel_to, product_title: 'دعوة ' + fd.etype + ' - ' + fd.country, price_text: '$' + EXH_USD }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone); delete draft.files.exhpass;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = en ? 'Submit request' : 'إرسال الطلب'; }
  } else if (f.id === 'ftrack') {
    const { data } = await sb.rpc('get_order', { p_code: fd.code, p_phone: fd.phone });
    if (!data) return toast('لم نجد طلبًا بهذه البيانات');
    saveLocal(data.code, fd.phone); location.hash = '#/pay/' + data.code;
  } else if (f.id === 'fbook') {
    if (!fd.bfrom || !fd.bto || !fd.date || !fd.phone) return toast('املأ كل الحقول المطلوبة');
    const from = flLookup(FL_FROM, fd.bfrom) || flLookup(FL_TO, fd.bfrom), to = flLookup(FL_TO, fd.bto) || flLookup(FL_FROM, fd.bto);
    const fTxt = from ? `${from[0]} - ${from[1]} (${from[2]})` : fd.bfrom, tTxt = to ? `${to[0]} - ${to[1]} (${to[2]})` : fd.bto;
    const msg = `✈️ *طلب حجز طيران - جوميا ترافيل*\n\nمن: ${fTxt}\nإلى: ${tTxt}\nتاريخ الذهاب: ${fd.date}\nتاريخ العودة: ${fd.return || '-'}\nرقم التواصل: ${fd.phone}\n\nFlight booking request - Gomia Travel app`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank');
  } else if (f.id === 'fflight') {
    const from = flLookup(FL_FROM, fd.from) || flLookup(FL_TO, fd.from), to = flLookup(FL_TO, fd.to) || flLookup(FL_FROM, fd.to);
    if (!from || !to) return toast('اختر المدينة أو الدولة من القائمة');
    window.__fl = { f: { ar: from[0], en: from[1], c: from[2] }, t: { ar: to[0], en: to[1], c: to[2] }, date: fd.date, ret: fd.return || '', travelers: +fd.travelers || 1 };
    await route(); loadFlightPrices();
  } else if (f.id === 'flogin') {
    const { error } = await sb.auth.signInWithPassword({ email: fd.email, password: fd.password });
    if (error) { $app.innerHTML = await vOwnerLogin('بيانات الدخول غير صحيحة'); return; }
    location.hash = OWNER_RETURN || '#/owner/orders'; OWNER_RETURN = ''; route();
  }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
(async () => {
  const m = location.href.match(/[#&?]access_token=([^&]+)[^]*?refresh_token=([^&]+)/); const isRec = /type=recovery/.test(location.href);
  if (m && isRec) {
    try { const { error } = await sb.auth.setSession({ access_token: decodeURIComponent(m[1]), refresh_token: decodeURIComponent(m[2]) }); if (!error) { recoveryMode = true; history.replaceState(null, '', location.pathname + '#/owner'); } } catch (e) { }
  }
})().then(() => { try { route(); } catch (e) { } });
i18nInit(); LOAD_P = load(); LOAD_P.then(() => { DATA_READY = true; i18nRebuild(); route(); }).catch(e => { DATA_READY = true; $app.innerHTML = `<div class="screen"><div class="note red">تعذر تحميل البيانات: ${esc(e.message)}</div></div>`; });

document.addEventListener('input', e => {
  const n = e.target && e.target.name;
  if (n !== 'to' && n !== 'from') return;
  const el = document.getElementById(n === 'to' ? 'flcode' : 'flcodef'); if (!el) return;
  const m = flLookup(n === 'to' ? FL_TO : FL_FROM, e.target.value) || flLookup(n === 'to' ? FL_FROM : FL_TO, e.target.value);
  el.textContent = m ? 'مطار ' + m[1] + ' (' + m[2] + ')' : '';
});

/* ---------- live chat ---------- */
const ctr = (a, e) => (LANG === 'en' ? e : a);
const CHAT = { open: false, timer: null, last: 0, sid: null, tok: null };
try { const cs = JSON.parse(localStorage.getItem('gomia_chat') || 'null'); if (cs) { CHAT.sid = cs.sid; CHAT.tok = cs.tok; } } catch (_) {}
const chatTime = t => { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (_) { return ''; } };
function chatMsgsHtml(list, mine) {
  return list.map(m => `<div style="display:flex;justify-content:${m.sender === mine ? 'flex-end' : 'flex-start'};margin:4px 0"><div style="max-width:80%;padding:7px 10px;border-radius:12px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word;${m.sender === mine ? 'background:#071644;color:#fff' : 'background:#EEF1FA;color:#071644'}">${esc(m.body)}<div style="font-size:10px;opacity:.6;margin-top:2px">${chatTime(m.at || m.created_at)}</div></div></div>`).join('');
}
function chatMount() {
  let b = document.getElementById('chatfab');
  if (!b) {
    b = document.createElement('button'); b.id = 'chatfab'; b.type = 'button'; b.setAttribute('data-chat', '1');
    b.style.cssText = 'position:fixed;right:14px;left:auto;bottom:calc(84px + env(safe-area-inset-bottom,0px));top:auto;max-width:calc(100vw - 28px);white-space:nowrap;box-sizing:border-box;z-index:60;background:#F5B301;color:#071644;border:0;border-radius:18px;padding:5px 8px;font-weight:800;font-size:11px;font-family:inherit;box-shadow:0 3px 10px rgba(0,0,0,.35);display:flex;align-items:center;gap:4px;cursor:pointer';
    document.body.appendChild(b);
    const p = document.createElement('div'); p.id = 'chatbox';
    p.style.cssText = 'position:fixed;right:8px;bottom:calc(124px + env(safe-area-inset-bottom,0px));width:min(340px,calc(100vw - 16px));height:min(440px,62vh);z-index:61;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.4);display:none;flex-direction:column;overflow:hidden;color:#071644';
    document.body.appendChild(p);
  }
  const own = location.hash.startsWith('#/owner');
  b.style.display = own ? 'none' : 'flex';
  b.innerHTML = '<span style="font-size:12px">💬</span><span>' + ctr('دردشة مباشرة', 'Live chat') + '</span>';
  if (own) { CHAT.open = false; document.getElementById('chatbox').style.display = 'none'; clearInterval(CHAT.timer); }
}
function chatToggle(force) {
  CHAT.open = force === undefined ? !CHAT.open : force;
  const p = document.getElementById('chatbox'); if (!p) return;
  p.style.display = CHAT.open ? 'flex' : 'none';
  clearInterval(CHAT.timer);
  if (CHAT.open) { chatRender(); if (CHAT.sid) { CHAT.last = 0; chatPoll(); CHAT.timer = setInterval(chatPoll, 4000); } }
}
function chatRender() {
  const p = document.getElementById('chatbox'); if (!p) return;
  const head = `<div style="background:#071644;color:#fff;padding:10px 12px;display:flex;align-items:center;justify-content:space-between"><div><div style="font-weight:800;font-size:15px">${ctr('دردشة مباشرة', 'Live chat')}</div><div style="font-size:12px;color:#8FE0A8"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#2ECC71;margin-inline-end:5px"></span>${ctr('نحن متاحون الآن', 'We are available now')}</div></div><button type="button" data-chatclose="1" style="background:none;border:0;color:#fff;font-size:20px;cursor:pointer">×</button></div>`;
  if (!CHAT.sid) {
    p.innerHTML = head + `<form id="chatstart" style="padding:12px;display:flex;flex-direction:column;gap:8px;overflow:auto"><div style="font-size:13px">${ctr('اكتب رسالتك وهنرد عليك في أقرب وقت.', 'Write your message and we will reply as soon as possible.')}</div><input class="in" name="name" placeholder="${ctr('الاسم', 'Name')}" maxlength="60" required><input class="in ltr" name="phone" type="tel" placeholder="${ctr('رقم الواتساب (اختياري)', 'WhatsApp number (optional)')}" maxlength="30"><textarea class="in" name="msg" rows="3" placeholder="${ctr('رسالتك', 'Your message')}" maxlength="1000" required></textarea><button class="bigbtn" type="submit">${ctr('ابدأ الدردشة', 'Start chat')}</button></form>`;
  } else {
    p.innerHTML = head + `<div id="chatlist" style="flex:1;overflow:auto;padding:8px 10px"></div><form id="chatsend" style="display:flex;gap:6px;padding:8px;border-top:1px solid #E3E7F3"><input class="in" name="msg" placeholder="${ctr('اكتب رسالة', 'Type a message')}" maxlength="1000" autocomplete="off" required style="flex:1"><button class="bigbtn" type="submit" style="width:auto;padding:0 14px;margin:0">${ctr('إرسال', 'Send')}</button></form>`;
  }
}
async function chatPoll() {
  if (!CHAT.sid) return;
  const { data } = await sb.rpc('chat_get', { p_id: CHAT.sid, p_token: CHAT.tok, p_after: CHAT.last });
  const l = document.getElementById('chatlist'); if (!l || !Array.isArray(data)) return;
  if (CHAT.last === 0 && !data.length) { l.innerHTML = ''; return; }
  if (data.length) { if (CHAT.last === 0) l.innerHTML = ''; l.insertAdjacentHTML('beforeend', chatMsgsHtml(data, 'c')); CHAT.last = data[data.length - 1].id; l.scrollTop = l.scrollHeight; }
}
async function chatSubmit(f) {
  const fd = Object.fromEntries(new FormData(f)); const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  try {
    if (f.id === 'chatstart') {
      const { data, error } = await sb.rpc('chat_start', { p_name: fd.name, p_phone: fd.phone || '' });
      if (error) throw new Error(error.message);
      CHAT.sid = data.id; CHAT.tok = data.token; localStorage.setItem('gomia_chat', JSON.stringify({ sid: CHAT.sid, tok: CHAT.tok }));
    }
    const { error: e2 } = await sb.rpc('chat_send', { p_id: CHAT.sid, p_token: CHAT.tok, p_body: fd.msg });
    if (e2) throw new Error(e2.message);
    if (f.id === 'chatstart') chatToggle(true); else { f.reset(); await chatPoll(); }
  } catch (err) { toast(err.message); }
  btn.disabled = false;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-chat],[data-chatclose]'); if (!t) return;
  e.preventDefault(); chatToggle(t.dataset.chatclose ? false : true);
}, true);
document.addEventListener('submit', e => { if (e.target.id === 'chatstart' || e.target.id === 'chatsend') { e.preventDefault(); e.stopImmediatePropagation(); chatSubmit(e.target); } }, true);
window.addEventListener('hashchange', () => setTimeout(chatMount, 30));
document.addEventListener('click', e => { if (e.target.closest('#langbtn')) setTimeout(() => { chatMount(); if (CHAT.open) chatRender(); }, 120); });
setTimeout(chatMount, 300);

/* owner: chats */
async function vOwnerChats() {
  const { data: ss } = await sb.from('chat_sessions').select('*').order('last_at', { ascending: false }).limit(60);
  const { data: ms } = await sb.from('chat_messages').select('session_id,sender,body,created_at').order('id', { ascending: false }).limit(300);
  const last = {}; (ms || []).forEach(m => { if (!last[m.session_id]) last[m.session_id] = m; });
  return `${topbar('الدردشة المباشرة', 'ردود العملاء', { owner: true })}<div class="screen">${(ss || []).length ? ss.map(s => { const m = last[s.id]; return `<a class="card" style="display:block" href="#/owner/chat/${s.id}"><b>${esc(s.name || 'زائر')}</b> <span class="muted">${esc(s.phone || '')}</span><div class="small">${m ? (m.sender === 'c' ? '' : 'أنت: ') + esc(m.body).slice(0, 90) : ''}</div><div class="muted">${new Date(s.last_at).toLocaleString('ar-EG')}</div></a>`; }).join('') : '<div class="note">لا توجد دردشات بعد</div>'}</div>`;
}
async function vOwnerChat(id) {
  const { data: s } = await sb.from('chat_sessions').select('*').eq('id', id).single();
  setTimeout(() => chatOwnerLoad(id), 50);
  return `${topbar('دردشة: ' + esc(s ? s.name || 'زائر' : ''), esc(s ? s.phone || '' : ''), { owner: true })}<div class="screen" data-chatid="${esc(id)}">
    ${s && s.phone ? `<a class="ghost" target="_blank" rel="noopener" href="https://wa.me/${String(s.phone).replace(/\D/g, '').replace(/^0/, '20')}">واتساب العميل</a>` : ''}
    <div id="ochat" style="background:#fff;border-radius:12px;padding:8px;min-height:240px;max-height:55vh;overflow:auto;margin:8px 0"></div>
    <form id="ochatsend" style="display:flex;gap:6px"><input class="in" name="msg" placeholder="اكتب ردك" maxlength="1000" autocomplete="off" required style="flex:1"><button class="bigbtn" type="submit" style="width:auto;padding:0 16px;margin:0">إرسال</button></form></div>`;
}
let OCHAT = { id: null, last: 0, timer: null };
async function chatOwnerLoad(id) {
  OCHAT = { id, last: 0, timer: OCHAT.timer }; clearInterval(OCHAT.timer);
  const tick = async () => {
    const box = document.getElementById('ochat'); if (!box || !location.hash.includes(id)) { clearInterval(OCHAT.timer); return; }
    const { data } = await sb.from('chat_messages').select('*').eq('session_id', id).gt('id', OCHAT.last).order('id');
    if (data && data.length) { box.insertAdjacentHTML('beforeend', chatMsgsHtml(data, 'o')); OCHAT.last = data[data.length - 1].id; box.scrollTop = box.scrollHeight; }
  };
  await tick(); OCHAT.timer = setInterval(tick, 4000);
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'ochatsend') return; e.preventDefault(); e.stopImmediatePropagation();
  const msg = new FormData(e.target).get('msg'); const { error } = await sb.from('chat_messages').insert({ session_id: OCHAT.id, sender: 'o', body: String(msg).slice(0, 1000) });
  if (error) { const rls = /row-level security/i.test(error.message); return toast(rls ? 'انتهت صلاحية الدخول: سجّل الدخول من جديد من صفحة المالك ثم ابعت الرد تاني.' : error.message); } e.target.reset();
}, true);
