import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true } });
const $app = document.getElementById('app');
const WA = '201068222064';
const PAY = {
  number: '01016667714',
  bank: { name: 'Commercial International Bank (CIB Egypt)', holder: 'Abdalla Moshref Elgareb Abdelrazak', iban: 'EG760010021700000100067288267', swift: 'CIBEEGCXXXX' },
};
const MARGIN = 50;
const ST = ['تمام', 'تحت الإجراء', 'مرفوض'];
const stCls = s => (s === 'تمام' ? 'ok' : s === 'مرفوض' ? 'no' : 'wip');

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }

let CAT, FEES = {}, STATS;
const state = { nat: ls.get('gm_nat', 'مصري'), q: '' };

/* ---------- icons ---------- */
const I = {
  home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z"/></svg>',
  plane: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2.5 12.2 21.5 3l-4.8 18-5.6-6.2z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h12a2 2 0 012 2v16a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2zm2 5h8v2H8zm0 4h8v2H8zm0 4h5v2H8z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a8 8 0 00-8 8c0 1.6.5 3.1 1.3 4.4L4 20l5.8-1.2c.7.2 1.4.2 2.2.2a8 8 0 100-16z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"/></svg>',
};

/* ---------- data ---------- */
async function load() {
  const [c, f, s] = await Promise.all([
    fetch('catalog.json').then(r => r.json()),
    fetch('fees.json').then(r => r.json()).catch(() => ({})),
    fetch('stats.json').then(r => r.json()).catch(() => null),
  ]);
  CAT = c; FEES = f; STATS = s;
}
const flagUrl = cc => (cc ? `https://flagcdn.com/w80/${cc}.png` : '');
const flagImg = cc => `<img class="flag" loading="lazy" alt="" src="${flagUrl(cc)}" onerror="this.style.visibility='hidden'">`;
const destList = () => (CAT.byNat[state.nat] || []);
const destInfo = en => CAT.dests[en] || { ar: en, region: '' };
// Single blended total: official fee + 100. Null when official fee is not confirmed.
const feeOf = en => { const f = FEES[en]; if (!f || typeof f.usd !== 'number') return null; if (f.nats && !f.nats.includes(state.nat)) return null; return f; };
const totalOf = en => { const f = feeOf(en); return f ? f.usd + MARGIN : null; };

const ALB = {
  inv: { id: 'inv', title: 'دعوة ألبانيا سياحية', usd: 50, sub: 'خطاب دعوة رسمي من جوميا ترافيل', docs: [['passport', 'صورة الجواز', true]], travel: true },
  tour: {
    id: 'tour', title: 'تأشيرة ألبانيا السياحية الإلكترونية', usd: 80, sub: 'الدعوة + تقديم الطلب على التأشيرة الإلكترونية',
    docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية 47×36 مم', true], ['bank', 'كشف حساب بنكي آخر 12 شهر', true], ['salary', 'تعريف راتب', true], ['biz', 'سجل تجاري + بطاقة ضريبية (لأصحاب الأعمال)', false], ['student', 'شهادة قيد (للطلاب)', false]], travel: true,
  },
  tr45: { id: 'tr45', title: 'تأشيرة تركيا الإلكترونية (للمصريين فوق 45 سنة)', egp: 3000, tag: 'للمصريين', cc: 'tr', dest_en: 'Turkey', dest_ar: 'تركيا', sub: 'فوق 45 سنة (وتحت 15) من غير تأشيرة داعمة. من 15 لـ 45 سنة لازم تأشيرة شنجن/أمريكا/بريطانيا/أيرلندا سارية أو إقامة.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true]], travel: false },
  inves: { id: 'inves', title: 'تأشيرة ألبانيا مستثمر (إقامة سنوية)', eur: 5000, sub: 'تأسيس شركة + تصريح عمل + فيزا D + مكتب افتراضي لمدة سنة', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true], ['other', 'مستندات أخرى (إن وجدت)', false]], travel: false },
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
  return `<div class="navbar">${it('#/', 'home', 'home', 'الرئيسية')}${it('#/visas', 'visas', 'doc', 'التأشيرات')}${it('#/flights', 'flights', 'plane', 'الطيران')}${it('#/orders', 'orders', 'search', 'طلباتي')}${it('#/support', 'support', 'chat', 'الدعم')}</div>`;
}
function natChips() {
  return `<div class="chips">${CAT.nats.map(n => `<button class="chip ${n === state.nat ? 'on' : ''}" data-nat="${n}">${n}</button>`).join('')}</div>`;
}
function destCard(d) {
  const info = destInfo(d.en), t = totalOf(d.en);
  return `<a class="item" href="#/dest/${encodeURIComponent(d.en)}">
    ${flagImg(info.cc)}
    <div class="info"><div class="dname">${esc(info.ar)} <span style="font-size:10.5px;color:#6B7899;font-weight:600">${esc(d.en)}</span>${d.cond ? '<span class="tag warn">بشروط</span>' : ''}${d.en === 'Philippines' && state.nat === 'مصري' ? '<span class="tag">جديد</span>' : ''}</div>
    <div class="muted">${esc(d.st)}${d.stay ? ' · ' + esc(d.stay) : ''}</div></div>
    <div style="text-align:left">${t != null ? `<div class="price">$${t}</div>` : `<div class="price-pending">يتأكد السعر قبل الدفع</div>`}</div></a>`;
}
function albaniaCard(p) {
  return `<div class="card" style="border:1.5px solid #0B3EDF;background:linear-gradient(135deg,#F7F9FF,#fff)">
    <div class="drow">${flagImg(p.cc || 'al')}<div class="info"><div class="dname">${p.title}<span class="tag">${p.tag || 'خدمة كاملة'}</span></div><div class="muted">${p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div class="price">${priceText(p)}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div></div>`;
}

/* ---------- views ---------- */
function vHome() {
  return `${`<div class="hdr"><div class="toprow"><span class="icobtn" style="opacity:0"></span>
    <div class="brand"><div class="logo-badge"><img src="logo.png" alt="Gomia Travel"></div><div class="brandname">جوميا ترافيل</div></div>
    <a class="icobtn" href="#/owner">${'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 12a4.4 4.4 0 100-8.8A4.4 4.4 0 0012 12zm0 2.2c-3 0-8.8 1.5-8.8 4.4V21h17.6v-2.4c0-2.9-5.8-4.4-8.8-4.4z"/></svg>'}</a></div>
    <div class="hdr-sub">تأشيرات وطيران لكل الجنسيات العربية</div></div>`}
  <div class="screen">
    <a class="hero" href="#/albania"><h3>دعوات ألبانيا سياحة</h3><p>دعوة سياحية رسمية من جوميا ترافيل مع رفع جواز السفر وموعد السفر<br>من $50 فقط</p><span class="cta">اطلب دعوتك الآن</span></a>
    <div class="squares">
      <a class="sq" href="#/visas">${I.doc}<span>تأشيرات</span></a>
      <a class="sq" href="#/flights">${I.plane}<span>أسعار الطيران</span></a>
      <a class="sq" href="#/orders">${I.search}<span>تتبع الطلب</span></a>
      <a class="sq" href="#/stats">${I.chart}<span>الإحصائيات</span></a>
    </div>
    <div class="sec-title">التأشيرات المتاحة</div>
    ${albaniaCard(ALB.tour)}${state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}
    <div class="card" style="text-align:center"><div class="muted">اختر جنسيتك لتشاهد كل الوجهات التي تقدر تقدم عليها أونلاين</div>${natChips()}<a class="ghost" href="#/visas">عرض كل الوجهات</a></div>
  </div>${nav('home')}`;
}

function vAlbania() {
  return `${topbar('دعوات ألبانيا سياحة', 'جوميا ترافيل · تيرانا')}
  <div class="screen">
    <div class="dest-hero"><h2>دعوة ألبانيا السياحية</h2><p>دعوة رسمية من شركة جوميا ترافيل المسجلة في تيرانا، ترفع فيها صورة الجواز وتحدد موعد السفر.</p>
      <div class="pricebox"><span>سعر الدعوة</span><b>$${ALB.inv.usd}</b></div></div>
    <a class="bigbtn" href="#/apply/inv" style="margin-bottom:14px">اطلب الدعوة الآن</a>
    <div class="card"><div class="sec-title" style="margin-top:0">خطوات الطلب</div><ol class="steps">
      <li><b>١</b>املأ بياناتك وارفع صورة الجواز وحدد موعد السفر</li><li><b>٢</b>ادفع بتحويل بنكي أو فودافون كاش أو إنستا باي وارفع إيصال التحويل</li><li><b>٣</b>جوميا تراجع الدفع وتؤكد طلبك، وتتابع الحالة من التطبيق</li></ol></div>
    <div class="sec-title">خدمات ألبانيا الأخرى</div>
    ${albaniaCard(ALB.tour)}${albaniaCard(ALB.inves)}
    <div class="note">مدة دراسة التأشيرة الإلكترونية 15 يوم عمل كحد أدنى بعد الدفع، وقد تصل إلى 30 يوم عمل في حالات استثنائية. رسوم السفارة الرسمية تُدفع بشكل منفصل وتختلف حسب الجنسية (35 يورو للمصريين).</div>
  </div>${nav('visas')}`;
}

function vVisas() {
  const q = state.q.trim().toLowerCase();
  const list = destList().filter(d => !q || d.en.toLowerCase().includes(q) || destInfo(d.en).ar.includes(state.q.trim()));
  const regions = {};
  list.forEach(d => { (regions[destInfo(d.en).region || 'أخرى'] ||= []).push(d); });
  const order = Object.keys(regions).sort((a, b) => regions[b].length - regions[a].length);
  return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    <div class="search">${I.search}<input id="q" placeholder="ابحث عن دولة" value="${esc(state.q)}" autocomplete="off"></div>
    ${!q ? `<div class="sec-title" style="margin-top:0">ألبانيا (خدمة كاملة)</div>${albaniaCard(ALB.inv)}${albaniaCard(ALB.tour)}${albaniaCard(ALB.inves)}` : ''}
    ${!q && state.nat === 'مصري' ? `<div class="sec-title">تركيا (للمصريين فوق 45)</div>${albaniaCard(ALB.tr45)}` : ''}
    <div class="sec-title">${list.length} وجهة بجواز ${state.nat}</div>
    ${order.map(r => `<details class="region" ${q || order.length === 1 ? 'open' : ''}><summary><span>${r}</span><span class="muted">${regions[r].length}</span></summary><div class="items">${regions[r].map(destCard).join('')}</div></details>`).join('')}
    <div class="small" style="text-align:center;margin-top:8px">الأسعار شاملة كل الرسوم</div>
  </div>${nav('visas')}`;
}

function vDest(en) {
  const d = destList().find(x => x.en === en) || { en, st: 'تأشيرة إلكترونية', stay: '' };
  const info = destInfo(en), t = totalOf(en);
  return `${topbar('تأشيرة ' + esc(info.ar), 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>تأشيرة ${esc(info.ar)}</h2></div>
    <p>${esc(d.st)}${d.stay ? ' · مدة الإقامة ' + esc(d.stay) : ''} · لجواز ${state.nat}</p>
    ${t != null ? `<div class="pricebox"><span>شامل كل الرسوم</span><b>$${t}</b></div>` : `<div class="pricebox"><span>يتأكد السعر قبل الدفع</span></div>`}</div>
    <div class="card"><div class="sec-title" style="margin-top:0">خطوات التقديم</div><ol class="steps"><li><b>١</b>اكتب اسمك وأرقام التواصل وإيميلك</li><li><b>٢</b>ارفع المستندات المطلوبة من التطبيق</li><li><b>٣</b>ادفع وتابع حالة طلبك لحد صدور التأشيرة</li></ol></div>
    <div class="card"><div class="sec-title" style="margin-top:0">المستندات</div><ul class="list"><li>صورة جواز السفر (صفحة البيانات)</li><li>صورة شخصية حديثة بخلفية بيضاء</li></ul><div class="small">قد تُطلب مستندات إضافية حسب الوجهة، وسنبلغك بها بعد مراجعة طلبك.</div></div>
    <div class="note">${d.cond ? 'هذه الوجهة لها شروط خاصة لجنسيتك. ' : ''}السعر والمتطلبات تُؤكد لجنسيتك من الموقع الرسمي قبل الدفع.</div>
    <a class="bigbtn" href="#/apply/dest/${encodeURIComponent(en)}">قدم الآن</a><div class="small" style="text-align:center;margin-top:8px">التقديم كامل من داخل التطبيق</div>
  </div>${nav('visas')}`;
}

/* ----- apply wizard ----- */
const draft = { step: 1, data: {}, files: {} };
function productFor(kind, en) {
  if (ALB[kind]) { const p = ALB[kind]; return { title: p.title, docs: p.docs, travel: p.travel, usd: p.usd ?? null, ptext: priceText(p), dest_en: p.dest_en || 'Albania', dest_ar: p.dest_ar || 'ألبانيا', visa_kind: p.id }; }
  const info = destInfo(en), t = totalOf(en);
  return { title: 'تأشيرة ' + info.ar, docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true], ['other', 'مستندات أخرى (إن طُلبت)', false]], travel: false, usd: t, ptext: t != null ? '$' + t : '', dest_en: en, dest_ar: info.ar, visa_kind: 'catalog' };
}
function vApply(kind, en) {
  const key = kind + '|' + (en || '');
  draft.kind = kind; draft.en = en;
  if (draft.key !== key) { Object.assign(draft, { key, step: 1, data: { nationality: state.nat }, files: {} }); }
  const p = productFor(kind, en);
  const bar = `<div class="steps-bar"><div class="${draft.step >= 1 ? 'on' : ''}">١ بياناتك</div><div class="${draft.step >= 2 ? 'on' : ''}">٢ المستندات</div><div class="">٣ دفع وتتبع</div></div>`;
  const d = draft.data;
  let body;
  if (draft.step === 1) {
    body = `<form id="f1">
      <label class="f"><span>الاسم الكامل *</span><input class="in" name="name" required value="${esc(d.name)}"></label>
      <label class="f"><span>رقم التواصل (واتساب) *</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.phone)}"></label>
      <label class="f"><span>رقم طوارئ *</span><input class="in ltr" name="emergency_phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.emergency_phone)}"></label>
      <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required value="${esc(d.email)}"></label>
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
  return `${topbar(p.title, p.ptext ? 'السعر: <bdi>' + p.ptext + '</bdi>' + (kind === 'tour' ? ' (دعوة + تقديم)' : '') : 'السعر يتأكد قبل الدفع')}
  <div class="screen">${bar}${kind === 'tour' ? '<div class="note">رسوم السفارة الرسمية تُدفع بشكل منفصل حسب الجنسية.</div>' : ''}${kind === 'tr45' ? `<div class="note">${ALB.tr45.sub}</div>` : ''}${body}</div>${nav('visas')}`;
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
async function vPay(code) {
  const phone = ls.get('gm_orders', []).find(x => x.code === code)?.phone;
  if (!phone) return `${topbar('الدفع', '', { back: false })}<div class="screen"><div class="card">افتح صفحة تتبع الطلب وأدخل رقم الطلب ورقم موبايلك.<a class="bigbtn" style="margin-top:12px" href="#/track">تتبع الطلب</a></div></div>${nav('orders')}`;
  const { data: o, error } = await sb.rpc('get_order', { p_code: code, p_phone: phone });
  if (error || !o) return `${topbar('الدفع', '')}<div class="screen"><div class="card">تعذر تحميل الطلب.</div></div>${nav('orders')}`;
  return payView(o, phone);
}
function amountOf(o) {
  if (o.price_usd != null) return '$' + Number(o.price_usd);
  return o.applicant?.price_text || null;
}
function payView(o, phone) {
  const amt = amountOf(o);
  const paid = o.payment_status === 'تمام', rej = o.payment_status === 'مرفوض';
  const method = state.method || o.pay_method || 'bank';
  const mdetail = method === 'bank' ? `
      <div class="kv"><span class="k">البنك</span><span class="v">${PAY.bank.name}</span></div>
      <div class="kv"><span class="k">اسم الحساب</span><span class="v">${PAY.bank.holder}</span></div>
      <div class="kv"><span class="k">IBAN</span><span class="v">${PAY.bank.iban}</span><button class="copy" data-copy="${PAY.bank.iban}">نسخ</button></div>
      <div class="kv"><span class="k">SWIFT</span><span class="v">${PAY.bank.swift}</span><button class="copy" data-copy="${PAY.bank.swift}">نسخ</button></div>`
    : `<div class="kv"><span class="k">${method === 'vodafone' ? 'رقم فودافون كاش' : 'رقم إنستا باي'}</span><span class="v">${PAY.number}</span><button class="copy" data-copy="${PAY.number}">نسخ</button></div>
       <div class="kv"><span class="k">الاسم</span><span class="v">${PAY.bank.holder}</span></div>`;
  const status = `<div class="card"><div class="orow"><b>حالة الدفع</b><span class="badge b-${stCls(o.payment_status)}">${paid ? 'تمام' : rej ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء (الإيصال قيد التحقق)' : 'بانتظار الدفع'}</span></div>
    ${o.owner_note ? `<div class="small" style="margin-top:8px">ملاحظة من جوميا: ${esc(o.owner_note)}</div>` : ''}</div>`;
  let pay = '';
  if (amt == null) pay = `<div class="note">سعر طلبك يتأكد من الموقع الرسمي. هنراجع الطلب ونحدد لك المبلغ النهائي هنا في التطبيق، وبعدها تدفع.</div>`;
  else if (!paid) pay = `<div class="sec-title" style="margin-top:4px">اختر وسيلة الدفع</div>
    <div class="methods">
      <button class="method ${method === 'bank' ? 'on' : ''}" data-method="bank"><span class="ic">🏦</span>تحويل بنكي</button>
      <button class="method ${method === 'vodafone' ? 'on' : ''}" data-method="vodafone"><span class="ic">📱</span>فودافون كاش</button>
      <button class="method ${method === 'instapay' ? 'on' : ''}" data-method="instapay"><span class="ic">⚡</span>إنستا باي</button></div>
    <div class="card"><div class="orow" style="margin-bottom:6px"><b>المبلغ المطلوب</b><span class="price" style="font-size:22px">${amt}</span></div>${mdetail}</div>
    <div class="card"><div class="sec-title" style="margin:0 0 8px">ارفع إيصال التحويل</div>
      <div class="upl" style="margin:0"><input type="file" id="rcpt" accept="image/*,application/pdf"><div class="ok" id="rcpt-ok"></div></div>
      <button class="bigbtn" id="subrcpt" style="margin-top:12px" ${o.has_receipt ? '' : ''}>${o.has_receipt ? 'استبدال الإيصال' : 'إرسال الإيصال'}</button>
      <div class="small" style="margin-top:8px">بعد الإرسال تراجع جوميا التحويل وتؤكد الدفع. حالة الطلب تتغير فقط بعد التأكد.</div></div>`;
  else pay = `<div class="note green">تم تأكيد الدفع. شكرًا لك.</div>`;
  return `${topbar('دفع وتتبع', 'طلب رقم ' + o.code)}<div class="screen" data-code="${o.code}" data-phone="${esc(phone)}">
    <div class="steps-bar"><div class="on">١ بياناتك</div><div class="on">٢ المستندات</div><div class="on">٣ دفع وتتبع</div></div>
    <div class="card"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${esc(o.applicant?.product_title || '')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(o.order_status)}</span></div>
      <div class="kv" style="margin-top:8px"><span class="k">رقم الطلب (احتفظ به)</span><span class="v">${o.code}</span><button class="copy" data-copy="${o.code}">نسخ</button></div></div>
    ${status}${pay}
    <a class="wabtn" href="https://wa.me/${WA}?text=${encodeURIComponent('بخصوص طلبي رقم ' + o.code)}" target="_blank" rel="noopener">تواصل مع الدعم على واتساب</a>
  </div>${nav('orders')}`;
}

/* ----- track / orders ----- */
function vTrack() {
  return `${topbar('تتبع الطلب', 'أدخل رقم الطلب ورقم الموبايل')}<div class="screen"><form id="ftrack">
    <label class="f"><span>رقم الطلب</span><input class="in ltr" name="code" placeholder="GM-XXXXXX" required style="text-transform:uppercase"></label>
    <label class="f"><span>رقم الموبايل المسجل في الطلب</span><input class="in ltr" name="phone" type="tel" required></label>
    <button class="bigbtn" type="submit">بحث</button></form></div>${nav('orders')}`;
}
async function vOrders() {
  const mine = ls.get('gm_orders', []);
  const res = await Promise.all(mine.map(async m => { const { data } = await sb.rpc('get_order', { p_code: m.code, p_phone: m.phone }); return data; }));
  const rows = res.filter(Boolean);
  return `${topbar('طلباتي', '', { back: false })}<div class="screen">
    ${rows.length ? rows.map(o => `<a class="card" style="display:block" href="#/pay/${o.code}"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${o.code} · ${new Date(o.created_at).toLocaleDateString('ar-EG')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(o.order_status)}</span></div>
      <div class="muted" style="margin-top:6px">الدفع: ${o.payment_status === 'تمام' ? 'تمام' : o.payment_status === 'مرفوض' ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء' : 'بانتظار الدفع'}</div></a>`).join('') : `<div class="card" style="text-align:center"><div class="muted">لا توجد طلبات على هذا الجهاز بعد</div></div>`}
    <a class="ghost" href="#/track">تتبع طلب برقم الطلب</a></div>${nav('orders')}`;
}

/* ----- flights (price search, booking on partner sites) ----- */
const FL_TO = [["ألبانيا", "Albania", "TIA"], ["تركيا", "Turkey", "IST"], ["جورجيا", "Georgia", "TBS"], ["أوزبكستان", "Uzbekistan", "TAS"], ["كينيا", "Kenya", "NBO"], ["سريلانكا", "Sri Lanka", "CMB"], ["تنزانيا", "Tanzania", "DAR"], ["إندونيسيا", "Indonesia", "DPS"], ["الأردن", "Jordan", "AMM"], ["تايلاند", "Thailand", "BKK"], ["نيبال", "Nepal", "KTM"], ["فيتنام", "Vietnam", "SGN"], ["الفلبين", "Philippines", "MNL"], ["ماليزيا", "Malaysia", "KUL"], ["المغرب", "Morocco", "CMN"], ["تونس", "Tunisia", "TUN"], ["الجزائر", "Algeria", "ALG"], ["السعودية", "Saudi Arabia", "RUH"], ["الإمارات", "United Arab Emirates", "DXB"], ["قطر", "Qatar", "DOH"], ["الكويت", "Kuwait", "KWI"], ["البحرين", "Bahrain", "BAH"], ["عُمان", "Oman", "MCT"], ["لبنان", "Lebanon", "BEY"], ["العراق", "Iraq", "BGW"], ["أذربيجان", "Azerbaijan", "GYD"], ["أرمينيا", "Armenia", "EVN"], ["صربيا", "Serbia", "BEG"], ["البوسنة", "Bosnia and Herzegovina", "SJJ"], ["مالديف", "Maldives", "MLE"], ["موريشيوس", "Mauritius", "MRU"], ["سيشل", "Seychelles", "SEZ"], ["إثيوبيا", "Ethiopia", "ADD"], ["جنوب أفريقيا", "South Africa", "JNB"], ["كمبوديا", "Cambodia", "PNH"], ["كولومبيا", "Colombia", "BOG"], ["البهاما", "Bahamas", "NAS"], ["بوليفيا", "Bolivia", "LPB"], ["السودان", "Sudan", "KRT"], ["الهند", "India", "DEL"], ["الصين", "China", "PEK"], ["اليابان", "Japan", "TYO"], ["كوريا الجنوبية", "South Korea", "ICN"], ["سنغافورة", "Singapore", "SIN"], ["بريطانيا", "United Kingdom", "LON"], ["فرنسا", "France", "PAR"], ["ألمانيا", "Germany", "FRA"], ["إيطاليا", "Italy", "ROM"], ["إسبانيا", "Spain", "MAD"], ["اليونان", "Greece", "ATH"], ["قبرص", "Cyprus", "LCA"], ["هولندا", "Netherlands", "AMS"], ["سويسرا", "Switzerland", "ZRH"], ["النمسا", "Austria", "VIE"], ["روسيا", "Russia", "MOW"], ["أمريكا", "United States", "NYC"], ["كندا", "Canada", "YTO"], ["البرازيل", "Brazil", "SAO"], ["أستراليا", "Australia", "SYD"], ["نيجيريا", "Nigeria", "LOS"], ["غانا", "Ghana", "ACC"], ["السنغال", "Senegal", "DSS"], ["أوغندا", "Uganda", "EBB"], ["رواندا", "Rwanda", "KGL"], ["زنزيبار (تنزانيا)", "Tanzania", "ZNZ"]];
const FL_FROM = [["القاهرة", "Cairo", "CAI"], ["الإسكندرية", "Alexandria", "HBE"], ["شرم الشيخ", "Sharm El Sheikh", "SSH"], ["الغردقة", "Hurghada", "HRG"], ["الأقصر", "Luxor", "LXR"], ["أسوان", "Aswan", "ASW"], ["الرياض", "Riyadh", "RUH"], ["جدة", "Jeddah", "JED"], ["دبي", "Dubai", "DXB"], ["عمّان", "Amman", "AMM"], ["بغداد", "Baghdad", "BGW"], ["صنعاء", "Sanaa", "SAH"], ["تونس", "Tunis", "TUN"], ["الدار البيضاء", "Casablanca", "CMN"]];
const FL_AIR = [["مصر للطيران", "https://www.egyptair.com/ar"], ["إير كايرو", "https://www.aircairo.com/"], ["نايل إير", "https://www.nileair.com/"], ["الخطوط السعودية", "https://www.saudia.com/"], ["طيران ناس", "https://www.flynas.com/ar"], ["الخطوط التركية", "https://www.turkishairlines.com/ar-int/"], ["طيران الإمارات", "https://www.emirates.com/eg/arabic/"], ["القطرية", "https://www.qatarairways.com/ar-eg/homepage.html"], ["الاتحاد", "https://www.etihad.com/ar-eg"], ["فلاي دبي", "https://www.flydubai.com/ar/"], ["العربية للطيران", "https://www.airarabia.com/ar"], ["الملكية الأردنية", "https://www.rj.com/ar"], ["بيجاسوس", "https://www.flypgs.com/ar"], ["ويز إير", "https://wizzair.com/"], ["الخطوط الإثيوبية", "https://www.ethiopianairlines.com/"]];
function flLookup(list, v) { v = (v || '').trim(); return list.find(x => x[0] === v || x[1].toLowerCase() === v.toLowerCase()); }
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
    <div class="sec-title">قارن الأسعار من كل الشركات</div>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${gf}"><b>Google Flights</b><div class="muted">أسعار كل شركات الطيران بالجنيه المصري، الأرخص أولًا</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${ss}"><b>Skyscanner</b><div class="muted">مقارنة أسعار شركات الطيران ووكلاء السفر</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${ky}"><b>Kayak</b><div class="muted">مقارنة إضافية للأسعار</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${wg}"><b>Wego</b><div class="muted">افتح ويجو وأدخل رحلتك</div></a>
    <div class="sec-title">احجز مباشرة من موقع شركة الطيران</div>
    <div class="chips">${FL_AIR.map(a => `<a class="chip" target="_blank" rel="noopener" href="${a[1]}">${a[0]}</a>`).join('')}</div>
    <div class="muted" style="margin-top:10px;text-align:center">الأسعار تظهر على مواقع المقارنة وقت البحث، والحجز والدفع يتم على موقع شركة الطيران نفسها وليس داخل التطبيق.</div>`;
  }
  return `${topbar('بحث أسعار الطيران', 'قارن الأسعار واحجز من موقع شركة الطيران', { back: false })}<div class="screen"><form id="fflight">
    <label class="f"><span>من *</span><input class="in" name="from" list="fl-from" required value="${q ? esc(q.f.ar) : 'القاهرة'}" placeholder="القاهرة"></label>
    <label class="f"><span>الدولة الوجهة *</span><input class="in" name="to" list="fl-to" required value="${q ? esc(q.t.ar) : ''}" placeholder="اختر الدولة أو اكتبها"></label>
    <label class="f"><span>تاريخ الذهاب *</span><input class="in" type="date" name="date" required value="${q ? q.date : ''}"></label>
    <label class="f"><span>تاريخ العودة (اختياري)</span><input class="in" type="date" name="return" value="${q && q.ret ? q.ret : ''}"></label>
    <label class="f"><span>عدد المسافرين *</span><input class="in" type="number" min="1" max="9" name="travelers" value="${q ? q.travelers : 1}" required></label>
    ${dl('fl-from', FL_FROM)}${dl('fl-to', FL_TO)}
    <button class="bigbtn" type="submit">ابحث عن أسعار الطيران</button></form>${res}</div>${nav('flights')}`;
}

/* ----- support ----- */
function vSupport() {
  return `${topbar('الدعم', 'جوميا ترافيل', { back: false })}<div class="screen">
    <a class="wabtn" href="https://wa.me/${WA}" target="_blank" rel="noopener">تواصل على واتساب</a>
    <div class="card"><b>جوميا ترافيل</b>
      <div class="kv"><span class="k">العنوان</span><span class="v" style="direction:ltr">Rruga e Barrikadave, Nr. 2/3-N2, Tirana</span></div>
      <div class="kv"><span class="k">NUIS</span><span class="v">M12030013O</span></div>
      <div class="kv"><span class="k">البريد</span><span class="v">gomiatraveltirana@gmail.com</span></div></div>
    <div class="card"><b>أسئلة شائعة</b><ul class="list" style="margin-top:6px">
      <li>كم تستغرق تأشيرة ألبانيا؟ 15 يوم عمل كحد أدنى بعد الدفع وقد تصل إلى 30 يوم عمل.</li>
      <li>كيف أدفع؟ تحويل بنكي أو فودافون كاش أو إنستا باي، ثم ترفع إيصال التحويل في صفحة الدفع.</li>
      <li>متى يتأكد طلبي؟ بعد ما تراجع جوميا التحويل وتحدد الحالة (تمام / تحت الإجراء / مرفوض).</li></ul></div>
    <a class="ghost" href="#/stats">إحصائيات قوة الجواز</a></div>${nav('support')}`;
}

/* ----- stats ----- */
function vStats() {
  const s = STATS?.stats?.[state.nat];
  return `${topbar('الإحصائيات', 'قوة الجواز', { back: false })}<div class="screen">${natChips()}
    ${s ? `<div class="card" style="text-align:center"><div class="muted">ترتيب جواز ${state.nat}</div><div class="rank">${s.rank}<span style="font-size:14px;color:#6B7899"> من ${s.of}</span></div>
      <div class="muted">${s.score} وجهة بدون تأشيرة أو عند الوصول أو تصريح إلكتروني</div>
      <div class="statbox"><div><b>${s.free}</b><span>بدون تأشيرة</span></div><div><b>${s.voa}</b><span>عند الوصول</span></div><div><b>${s.eta}</b><span>تصريح ETA</span></div></div>
      <div class="statbox"><div><b>${s.evisa}</b><span>تأشيرة إلكترونية</span></div><div><b>${s.req}</b><span>تتطلب تأشيرة</span></div></div></div>
      <div class="card"><b>وجهات جوميا الأونلاين</b><div class="muted" style="margin-top:4px">${destList().length} وجهة متاحة للتقديم من التطبيق بجواز ${state.nat}</div></div>`
      : '<div class="card">لا توجد بيانات</div>'}
    <div class="note">المصدر: ${esc(STATS?.source || '')}. لقطة بتاريخ ${esc(STATS?.fetched || '')}، وليست بيانات لحظية. التحديث الدوري قيد الإعداد.</div></div>${nav('home')}`;
}

/* ---------- owner ---------- */
async function ownerSession() { const { data } = await sb.auth.getSession(); return data.session; }
async function vOwnerLogin(err) {
  return `${topbar('دخول المالك', 'لوحة التحكم', { back: true })}<div class="screen"><form id="flogin">
    <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required autocomplete="username"></label>
    <label class="f"><span>كلمة المرور</span><input class="in ltr" name="password" type="password" required autocomplete="current-password"></label>
    ${err ? `<div class="note red">${esc(err)}</div>` : ''}<button class="bigbtn" type="submit">دخول</button></form></div>`;
}
async function vOwnerList() {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
  if (error) return `${topbar('الطلبات', '', { owner: true })}<div class="screen"><div class="note red">${esc(error.message)}</div><button class="ghost" data-logout>خروج</button></div>`;
  const f = state.ofilter || 'all';
  const rows = data.filter(o => f === 'all' || (f === 'verify' ? o.receipt_path && o.payment_status === 'تحت الإجراء' : o.order_status === f));
  const cnt = k => data.filter(o => (k === 'verify' ? o.receipt_path && o.payment_status === 'تحت الإجراء' : o.order_status === k)).length;
  const vs = await visitStats();
  return `${topbar('الطلبات', data.length + ' طلب', { owner: true })}<div class="screen">
    <div class="chips">${[['all', 'الكل ' + data.length], ['verify', 'إيصال للتحقق ' + cnt('verify')], ['تحت الإجراء', 'تحت الإجراء ' + cnt('تحت الإجراء')], ['تمام', 'تمام ' + cnt('تمام')], ['مرفوض', 'مرفوض ' + cnt('مرفوض')]].map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-of="${k}">${t}</button>`).join('')}</div>
    <div class="card"><b>تصفح التطبيق كمالك</b><div class="chips" style="margin-top:8px"><a class="chip" href="#/">الرئيسية</a><a class="chip" href="#/visas">التأشيرات</a><a class="chip" href="#/albania">ألبانيا</a><a class="chip" href="#/flights">الطيران</a><a class="chip" href="#/stats">الإحصائيات</a><a class="chip" href="#/support">الدعم</a><a class="chip" href="#/track">تتبع طلب</a></div></div>
    ${vs}
    ${rows.map(o => `<a class="card" style="display:block" href="#/owner/order/${o.id}"><div class="orow"><div><div class="dname">${esc(o.applicant?.name || '—')} · ${esc(o.destination_ar || 'طيران')}</div><div class="muted">${o.code} · ${new Date(o.created_at).toLocaleString('ar-EG')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(o.order_status)}</span></div>
      <div class="muted" style="margin-top:6px">${o.type === 'flight' ? 'طلب طيران · ' : ''}الدفع: <b>${esc(o.payment_status)}</b>${o.receipt_path ? ' · إيصال مرفوع' : ' · بدون إيصال'}</div></a>`).join('') || '<div class="card muted" style="text-align:center">لا توجد طلبات</div>'}
    <button class="ghost" data-logout>تسجيل الخروج</button></div>`;
}
async function signed(path) { const { data } = await sb.storage.from('docs').createSignedUrl(path, 600); return data?.signedUrl; }
async function vOwnerOrder(id) {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  const { data: o, error } = await sb.from('orders').select('*').eq('id', id).single();
  if (error || !o) return `${topbar('الطلب', '', { owner: true })}<div class="screen"><div class="note red">${esc(error?.message || 'غير موجود')}</div></div>`;
  const a = o.applicant || {};
  const docs = await Promise.all((o.docs || []).map(async d => ({ ...d, url: await signed(d.path) })));
  const rurl = o.receipt_path ? await signed(o.receipt_path) : null;
  const isImg = p => /\.(jpe?g|png|webp|gif)$/i.test(p || '');
  const kv = (k, v) => v ? `<div class="kv"><span class="k">${k}</span><span class="v" style="direction:auto;text-align:right">${esc(v)}</span></div>` : '';
  const seg = (field, cur) => `<div class="seg" data-field="${field}">${ST.map(x => `<button class="${stCls(x)} ${x === cur ? 'on' : ''}" data-val="${x}">${x}</button>`).join('')}</div>`;
  return `${topbar('طلب ' + o.code, esc(o.destination_ar || 'طيران'), { owner: true })}<div class="screen" data-id="${o.id}">
    <div class="card"><b>بيانات العميل</b>${kv('الاسم', a.name)}${kv('الموبايل', a.phone)}${kv('رقم الطوارئ', a.emergency_phone)}${kv('ملاحظات العميل', a.notes)}${kv('البريد', a.email)}${kv('الجنسية', o.nationality)}${kv('رقم الجواز', a.passport_no)}${kv('تاريخ الميلاد', a.birth)}${kv('موعد السفر', a.travel_date)}${kv('المنتج', a.product_title)}${kv('من', a.from)}${kv('إلى', a.to)}${kv('ذهاب', a.date)}${kv('عودة', a.return)}${kv('مسافرين', a.travelers)}${kv('ملاحظات', a.notes)}
      <a class="ghost" style="margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}">واتساب العميل</a></div>
    <div class="card"><b>المستندات</b>${docs.length ? docs.map(d => `<div style="margin-top:8px"><div class="muted">${esc(d.name)}</div>${d.url ? (isImg(d.path) ? `<a href="${d.url}" target="_blank" rel="noopener"><img class="imgprev" src="${d.url}"></a>` : `<a class="ghost" href="${d.url}" target="_blank" rel="noopener">فتح الملف</a>`) : ''}</div>`).join('') : '<div class="muted">لا توجد مستندات</div>'}</div>
    <div class="card"><b>الدفع</b>${kv('الوسيلة', { bank: 'تحويل بنكي', vodafone: 'فودافون كاش', instapay: 'إنستا باي' }[o.pay_method])}
      ${rurl ? (isImg(o.receipt_path) ? `<a href="${rurl}" target="_blank" rel="noopener"><img class="imgprev" src="${rurl}"></a>` : `<a class="ghost" href="${rurl}" target="_blank" rel="noopener">فتح الإيصال</a>`) : '<div class="note">العميل لم يرفع إيصال بعد</div>'}
      <label class="f" style="margin-top:12px"><span>المبلغ بالدولار ${a.price_text ? '(الطلب بسعر ' + esc(a.price_text) + ')' : '(سعر الطلب يتحدد من هنا)'}</span><input class="in ltr" id="price" type="number" step="0.01" value="${o.price_usd ?? ''}"></label>
      <div class="muted">حالة الدفع</div>${seg('payment_status', o.payment_status)}
      <div class="small">لا تختار "تمام" إلا بعد التأكد من وصول التحويل.</div></div>
    <div class="card"><b>حالة الطلب</b>${seg('order_status', o.order_status)}
      <label class="f"><span>ملاحظة تظهر للعميل</span><textarea class="in" id="onote" rows="2">${esc(o.owner_note || '')}</textarea></label>
      <button class="bigbtn" id="osave">حفظ</button></div>
    <button class="ghost" id="odel" data-paths="${esc(JSON.stringify([...(o.docs||[]).map(d=>d.path),o.receipt_path].filter(Boolean)))}" style="color:#C62828;border-color:#C62828">حذف الطلب نهائيًا</button></div>`;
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

/* ---------- router ---------- */
let rendering = 0;
async function route() {
  const my = ++rendering;
  const h = location.hash.replace(/^#\/?/, '');
  const [a, b, c] = h.split('/').map(decodeURIComponent);
  $app.className = a === 'owner' ? 'owner' : '';
  if (a !== 'owner') logVisit(a || 'home');
  let html;
  try {
    if (!a) html = vHome();
    else if (a === 'visas') html = vVisas();
    else if (a === 'albania') html = vAlbania();
    else if (a === 'dest') html = vDest(b);
    else if (a === 'apply') html = vApply(b, c);
    else if (a === 'pay') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vPay(b); }
    else if (a === 'track') html = vTrack();
    else if (a === 'orders') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOrders(); }
    else if (a === 'flights') html = vFlights();
    else if (a === 'support') html = vSupport();
    else if (a === 'stats') html = vStats();
    else if (a === 'owner' && !b) html = (await ownerSession()) ? await vOwnerList() : await vOwnerLogin();
    else if (a === 'owner' && b === 'orders') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerList(); }
    else if (a === 'owner' && b === 'order') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerOrder(c); }
    else html = vHome();
  } catch (e) { html = `<div class="screen"><div class="note red">حدث خطأ: ${esc(e.message)}</div><a class="ghost" href="#/">الرئيسية</a></div>`; }
  if (my !== rendering) return;
  $app.innerHTML = html;
  if (a !== 'owner') { try { const sess = await ownerSession(); if (sess && my === rendering) $app.insertAdjacentHTML('afterbegin', '<a href="#/owner/orders" style="display:block;background:#0B3EDF;color:#fff;text-align:center;padding:8px;font-weight:700;font-size:13px;position:sticky;top:0;z-index:50">لوحة المالك · العودة للطلبات</a>'); } catch { } }
  if (!['visas', 'dest'].includes(a) || true) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-nat],[data-copy],[data-method],[data-logout],[data-of],.seg button,#osave,#odel,#subrcpt,#prev');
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
    const { error } = await sb.from('orders').update(upd).eq('id', root.dataset.id);
    toast(error ? 'تعذر الحفظ: ' + error.message : 'تم الحفظ');
  } else if (t.id === 'odel') {
    if (!confirm('حذف الطلب نهائيًا مع مستنداته؟ لا يمكن التراجع.')) return;
    const root = document.querySelector('[data-id]'); let paths = []; try { paths = JSON.parse(t.dataset.paths || '[]'); } catch { }
    if (paths.length) await sb.storage.from('docs').remove(paths);
    const { error } = await sb.from('orders').delete().eq('id', root.dataset.id);
    if (error) return toast('تعذر الحذف: ' + error.message);
    toast('تم حذف الطلب'); location.hash = '#/owner/orders'; route();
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
        applicant: { name: d.name, phone: d.phone, emergency_phone: d.emergency_phone || '', email: d.email || '', notes: d.notes || '', product_title: p.title, price_text: p.usd == null ? p.ptext : '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, d.phone);
      draft.key = null; state.method = null;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'إرسال الطلب والانتقال للدفع'; }
  } else if (f.id === 'ftrack') {
    const { data } = await sb.rpc('get_order', { p_code: fd.code, p_phone: fd.phone });
    if (!data) return toast('لم نجد طلبًا بهذه البيانات');
    saveLocal(data.code, fd.phone); location.hash = '#/pay/' + data.code;
  } else if (f.id === 'fflight') {
    const from = flLookup(FL_FROM, fd.from) || flLookup(FL_TO, fd.from), to = flLookup(FL_TO, fd.to) || flLookup(FL_FROM, fd.to);
    if (!from || !to) return toast('اختر المدينة أو الدولة من القائمة');
    window.__fl = { f: { ar: from[0], en: from[1], c: from[2] }, t: { ar: to[0], en: to[1], c: to[2] }, date: fd.date, ret: fd.return || '', travelers: +fd.travelers || 1 };
    route();
  } else if (f.id === 'flogin') {
    const { error } = await sb.auth.signInWithPassword({ email: fd.email, password: fd.password });
    if (error) { $app.innerHTML = await vOwnerLogin('بيانات الدخول غير صحيحة'); return; }
    location.hash = '#/owner/orders'; route();
  }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
load().then(route).catch(e => { $app.innerHTML = `<div class="screen"><div class="note red">تعذر تحميل البيانات: ${esc(e.message)}</div></div>`; });
