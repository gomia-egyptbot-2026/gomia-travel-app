import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { I18N_DICT } from './i18n.js';

// Every network call gets a deadline: a stalled request must never freeze the app.
const withDeadline = (p, ms, fallback) => Promise.race([p, new Promise(r => setTimeout(() => r(fallback), ms))]);
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true } });
const $app = document.getElementById('app');
const WA = '201068222064';
const PAY = {
  number: '01016667714',
  bank: { name: 'Commercial International Bank (CIB Egypt)', holder: 'Abdalla Moshref Elgareb Abdelrazak', iban: 'EG760010021700000100067288267', swift: 'CIBEEGCXXXX' },
};
/* Paymob card payments. Only the public key + integration ID reach the browser.
   The secret key and HMAC live in the Supabase Edge Function (functions/paymob).
   To go live: set enabled true and replace the four values with the live ones. */
const PAYMOB = {
  enabled: false,                     /* card hidden until live keys: the account is still on test keys */
  publicKey: 'egy_pk_test_CFmydtj93rqhj7SF1aCfpJ0OdGU9dRn7',   /* test public key */
  integrationId: 6094439,                 /* card integration id (test) */
  fnUrl: SUPABASE_URL + '/functions/v1/paymob'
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

/* Trinidad and Tobago: real e-visa for the nationalities where it exists (owner request, 2026-12-07).
   The reference tables carry it as an embassy visa, so it never reached the list. The eVisa is issued
   online by the Immigration Division, multiple entry, and is emailed once approved. */
function applyArmenia() {
  const AM = 'Armenia', AM_AR = 'أرمينيا', AM_CC = 'am';
  const NATS = ['مصري','عراقي','لبناني','مغربي','جزائري','ليبي','يمني','سوري','فلسطيني','تونسي','سوداني','بنغلاديش'];
  const NOTE = "تأشيرة إلكترونية لدخول واحد تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة. تختار مدة الإقامة عند الطلب: حتى 21 يومًا أو حتى 120 يومًا. القرار يصدر عادة خلال 3 أيام عمل. علينا: تقديم الطلب ومتابعته حتى الموافقة. عليك: المستندات المذكورة أدناه.";
  const NOTE_EN = "A single-entry e-visa applied for before travel; the visa is emailed to you once it is approved. You choose the permitted stay when you apply: up to 21 days or up to 120 days. A decision usually comes within 3 working days. Ours: submitting and following up the application to approval. Yours: the documents listed below.";
  FEES[AM] = { usd: 8, def: '21', tiers: [
    { k: '21', ar: '21 يومًا', en: '21 days', usd: 8 },
    { k: '120', ar: '120 يومًا', en: '120 days', usd: 39 }
  ] };
  DETAILS[AM] = {
    time: 'معالجة الطلب عادة خلال 3 أيام عمل، ويُرسَل التأشير بالبريد الإلكتروني بعد الموافقة',
    docs: ["صورة ملوّنة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل من تاريخ السفر", "صورة شخصية حديثة ملوّنة بخلفية بيضاء", "تأمين طبي للسفر يغطي مدة الإقامة", "كشف حساب بنكي حديث يثبت القدرة على تغطية تكاليف الرحلة"],
    docs_en: ["A clear colour scan of the passport bio page, valid for at least six months from the date of travel", "A recent colour passport photograph on a white background", "Travel medical insurance covering the length of stay", "A recent bank statement showing you can cover the cost of the trip"],
    cond_ar: NOTE,
    cond_en: NOTE_EN,
    note: NOTE,
    noteEn: NOTE_EN,
    form: [["passport", "صورة الجواز (صفحة البيانات)", true], ["photo", "صورة شخصية حديثة بخلفية بيضاء", true], ["insurance", "تأمين طبي للسفر", true], ["bank", "كشف حساب بنكي", true]]
  };
  NATS.forEach(n => {
    CAT.dests[AM] = Object.assign({}, CAT.dests[AM], { ar: AM_AR, cc: AM_CC, region: 'آسيا' });
    const rows = CAT.byNat[n] || (CAT.byNat[n] = []);
    let r = rows.find(x => x.en === AM);
    if (!r) { r = { en: AM, st: 'تأشيرة إلكترونية', stay: 'حتى 120 يومًا', cond: true }; rows.push(r); }
    r.st = 'تأشيرة إلكترونية'; r.stay = 'حتى 120 يومًا'; r.stay_en = 'up to 120 days'; r.cond = true; r.note = NOTE; r.noteEn = NOTE_EN;
    const L = (STATS && STATS.lists && STATS.lists[n]) || null;
    if (L) {
      ['voa', 'free', 'eta', 'req'].forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(x => x[0] !== AM); });
      L.evisa = Array.isArray(L.evisa) ? L.evisa.filter(x => x[0] !== AM) : [];
      L.evisa.push([AM, AM_AR, AM_CC]);
      if (STATS.stats && STATS.stats[n]) ['free','voa','eta','evisa','req'].forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
    }
  });
}
function applyTrinidad() {
  const TT = 'Trinidad and Tobago', TT_AR = 'ترينيداد وتوباغو', TT_CC = 'tt';
  const NATS = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي'];
  const NOTE = "تأشيرة إلكترونية متعددة الدخول تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة. تُشترط جواز سفر ساري ستة أشهر على الأقل من تاريخ الوصول، وصورة شخصية رقمية بخلفية بيضاء، وإثبات قدرة مالية، وتعريف راتب أو خطاب من جهة العمل لا يزيد عمره على ثلاثة أشهر. معالجة الطلب تستغرق عادة نحو أربعة عشر يوم عمل بعد الدفع، ومدة الإقامة تُحدَّد في الموافقة، والقرار النهائي للدخول لدى ضابط الهجرة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.";
  const NOTE_EN = "A multiple-entry e-visa applied for before travel; the visa is emailed to you once it is approved. You need a passport valid for at least six months from the date of arrival, a digital photograph on a white background, proof of funds, and a job letter no older than three months. Processing usually takes about fourteen working days after payment; the permitted stay is set in the approval, and admission is decided by the immigration officer. Ours: submitting and following up the application. Yours: the documents listed below.";
  RETAIL[TT] = 168;
  DETAILS[TT] = {
    time: 'معالجة الطلب عادة نحو أربعة عشر يوم عمل بعد الدفع، ويُرسَل التأشير بالبريد الإلكتروني بعد الموافقة',
    docs: ["صورة ملوّنة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل من تاريخ الوصول", "صورة شخصية حديثة ملوّنة بخلفية بيضاء", "كشف حساب بنكي حديث يثبت القدرة على تغطية تكاليف الرحلة", "تعريف راتب أو خطاب من جهة العمل لا يزيد عمره على ثلاثة أشهر", "خطاب دعوة أو خطاب شركة يوضح الغرض من الزيارة والعنوان في ترينيداد وتوباغو، إن وُجد", "للرحلة العائلية مع قُصَّر: شهادة الميلاد وشهادة الوصاية أو الحضانة وصورة جواز ولي الأمر", "إثبات الوضع القانوني أو تصريح الإقامة، إن لم تكن مقيماً في بلد جنسيتك"],
    docs_en: ["A clear colour scan of the passport bio page, valid for at least six months from the date of arrival", "A recent colour passport photograph on a white background", "A recent bank statement showing you can cover the cost of the trip", "A job letter or salary certificate no older than three months", "An invitation or company letter stating the purpose of the visit and the address in Trinidad and Tobago, where one applies", "For a family trip with minors: birth certificate, custody or guardianship document, and the guardian's passport page", "Proof of legal status or a residence permit, if you do not live in your country of nationality"],
    cond_ar: NOTE,
    cond_en: NOTE_EN,
    note: NOTE,
    noteEn: NOTE_EN,
    form: [["passport", "صورة الجواز (صفحة البيانات)", true], ["photo", "صورة شخصية حديثة بخلفية بيضاء", true], ["bank", "كشف حساب بنكي", true], ["salary", "تعريف راتب أو خطاب من جهة العمل", true], ["invite", "خطاب دعوة أو خطاب شركة", false], ["birth", "شهادة الميلاد (للقُصَّر)", false], ["residence", "إثبات الإقامة إن لم تكن في بلد جنسيتك", false]]
  };
  NATS.forEach(n => {
    const rows = CAT.byNat[n] || (CAT.byNat[n] = []);
    let r = rows.find(x => x.en === TT);
    if (!r) { r = { en: TT, st: 'تأشيرة إلكترونية', stay: 'حسب الموافقة', cond: true }; rows.push(r); }
    r.st = 'تأشيرة إلكترونية'; r.stay = 'حسب الموافقة'; r.cond = true; r.note = NOTE; r.noteEn = NOTE_EN;
    const L = (STATS && STATS.lists && STATS.lists[n]) || null;
    if (L) {
      ['voa', 'free', 'eta', 'req'].forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(x => x[0] !== TT); });
      L.evisa = Array.isArray(L.evisa) ? L.evisa.filter(x => x[0] !== TT) : [];
      L.evisa.push([TT, TT_AR, TT_CC]);
      L.evisa.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
      const s = STATS.stats && STATS.stats[n];
      if (s) { s.evisa = L.evisa.length; s.req = Array.isArray(L.req) ? L.req.length : s.req; }
    }
  });
}


/* Audit batch 1 (2026-12-08): e-visa entries confirmed against the official portal of each country.
   Fees stay as the verified official fee; the total is that fee plus MARGIN. */
function applyEvisaBatch1() {
  const ALL = ['مصري','يمني','عراقي','سوري','لبناني','فلسطيني','مغربي','تونسي','جزائري','سوداني','ليبي','بنغلاديش'];
  const add = (D) => {
    if (D.fee != null) FEES[D.en] = Object.assign({}, FEES[D.en] || {}, { usd: D.fee });
    DETAILS[D.en] = { time: D.time_ar, docs: D.docs_ar, docs_en: D.docs_en, cond_ar: D.note_ar, cond_en: D.note_en, note: D.note_ar, noteEn: D.note_en, form: D.form };
    D.nats.forEach(n => {
      CAT.dests[D.en] = Object.assign({}, CAT.dests[D.en], D.dest);
      const rows = CAT.byNat[n] || (CAT.byNat[n] = []);
      let r = rows.find(x => x.en === D.en);
      if (!r) { r = { en: D.en, st: 'تأشيرة إلكترونية', stay: D.stay_ar, cond: true }; rows.push(r); }
      r.st = 'تأشيرة إلكترونية'; r.stay = D.stay_ar; r.stay_en = D.stay_en; r.cond = true; r.note = D.note_ar; r.noteEn = D.note_en;
      const L = (STATS && STATS.lists && STATS.lists[n]) || null;
      if (L) {
        ['voa', 'free', 'eta', 'req'].forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(x => x[0] !== D.en); });
        L.evisa = Array.isArray(L.evisa) ? L.evisa.filter(x => x[0] !== D.en) : [];
        L.evisa.push([D.en, D.dest.ar, D.dest.cc]);
        L.evisa.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
        if (STATS.stats && STATS.stats[n]) ['free', 'voa', 'eta', 'evisa', 'req'].forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
      }
    });
  };
  add({
    en: 'Montserrat', nats: ['مصري','يمني','عراقي','سوري','لبناني','فلسطيني','مغربي','تونسي','جزائري','سوداني','ليبي'],
    dest: { ar: 'مونتسرات', cc: 'ms', region: 'أمريكا الشمالية والكاريبي' },
    stay_ar: 'حسب الموافقة', stay_en: 'as approved',
    time_ar: 'تُعالَج الطلبات عادة خلال 24 ساعة، ويُرسَل التأشير بالبريد الإلكتروني بعد الموافقة',
    docs_ar: ['صورة واضحة لصفحة بيانات جواز السفر، على أن يكون الجواز ساريًا طوال مدة الرحلة'],
    docs_en: ['A clear copy of the passport bio page, with the passport valid for the whole trip'],
    note_ar: 'تأشيرة إلكترونية تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة، وتكون صالحة للسفر لمدة سنة من تاريخ الإصدار. قد تطلب الجهة المختصة مستندات إضافية عبر البريد الإلكتروني عند الحاجة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.',
    note_en: 'An e-visa applied for before travel; it is emailed to you once approved and is valid for travel for one year from the date of issue. The authority may ask for extra documents by email where needed. Ours: submitting and following up the application. Yours: the documents listed below.',
    form: [['passport', 'صورة الجواز (صفحة البيانات)', true]]
  });
  add({
    en: 'Saint Helena', nats: ALL, fee: 0,
    dest: { ar: 'سانت هيلانة', cc: 'sh', region: 'أفريقيا' },
    stay_ar: 'حسب الموافقة', stay_en: 'as approved',
    time_ar: 'يُبتّ في معظم الطلبات خلال 21 يومًا، وقد تستغرق الحالات المعقدة حتى ستة أسابيع',
    docs_ar: ['صورة شخصية رقمية حديثة', 'صور جميع صفحات جواز السفر الحالي', 'جوازات السفر السابقة', 'شهادة خلو من السوابق الجنائية', 'كشف حساب بنكي أو إثبات دخل يوضح القدرة المالية', 'خطاب من جهة العمل أو الدراسة يوضح الوظيفة أو التخصص', 'تأمين طبي أو تأمين سفر يشمل الإجلاء الطبي', 'إثبات الإقامة القانونية، إن لم تكن مقيمًا في بلد جنسيتك'],
    docs_en: ['A recent digital photograph', 'Copies of all pages of the current passport', 'Previous passports', 'A police clearance certificate', 'A bank statement or proof of earnings showing sufficient funds', 'A letter from the employer or education provider stating the role or course', 'Medical or travel insurance that includes medical evacuation', 'Proof of legal residence, if you do not live in your country of nationality'],
    note_ar: 'تأشيرة إلكترونية تُقدَّم قبل السفر، ولا توجد رسوم رسمية على الطلب. القرار النهائي بيد إدارة الهجرة في سانت هيلانة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.',
    note_en: 'An e-visa applied for before travel. There is no official fee for the application. The final decision rests with the St Helena Immigration Service. Ours: submitting and following up the application. Yours: the documents listed below.',
    form: [['photo', 'صورة شخصية حديثة', true], ['passport', 'صور جميع صفحات الجواز', true], ['police', 'شهادة خلو من السوابق', true], ['bank', 'كشف حساب بنكي أو إثبات دخل', true], ['job', 'خطاب من جهة العمل أو الدراسة', true], ['insurance', 'تأمين يشمل الإجلاء الطبي', true]]
  });
  add({
    en: 'Afghanistan', nats: ['مصري','يمني','عراقي','سوري','لبناني','فلسطيني','مغربي','تونسي','جزائري','سوداني','ليبي','بنغلاديش'],
    dest: { ar: 'أفغانستان', cc: 'af', region: 'آسيا' },
    stay_ar: 'حتى 30 يومًا', stay_en: 'up to 30 days',
    time_ar: 'المعالجة العادية من أسبوع إلى أربعة أسابيع للطلبات المكتملة',
    docs_ar: ['صورة واضحة لصفحة بيانات جواز السفر، سارية ستة أشهر على الأقل من تاريخ الدخول', 'صورة شخصية ملوّنة بخلفية بيضاء مقاس 45 × 35 مم', 'صورة بطاقة الهوية الوطنية أو تصريح الإقامة، إن وُجد'],
    docs_en: ['A clear copy of the passport bio page, valid for at least six months from the date of entry', 'A colour photograph on a white background, 45 x 35 mm', 'A copy of the national ID card or residence permit, if applicable'],
    note_ar: 'تأشيرة إلكترونية سياحية لدخول واحد، مدة الإقامة فيها حتى 30 يومًا وتُستعمل خلال 90 يومًا من تاريخ الإصدار، والدخول عبر مطار كابل الدولي فقط. تُقبل الطلبات من مقدّمين لا تندرج جنسياتهم ولا بلد إقامتهم ضمن قائمة الدول المقيَّدة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.',
    note_en: 'A single-entry tourist e-visa with a stay of up to 30 days, to be used within 90 days of issue; entry is only through Kabul International Airport. Applications are accepted when neither the nationality nor the country of residence is on the restricted list. Ours: submitting and following up the application. Yours: the documents listed below.',
    form: [['passport', 'صورة الجواز (صفحة البيانات)', true], ['photo', 'صورة شخصية ملوّنة بخلفية بيضاء', true], ['id', 'بطاقة الهوية أو تصريح الإقامة', false]]
  });
}


/* Batch 2 (2026-12-08): Suriname priced on the tourist e-visa (the product we sell), not the entry fee. */
function applyEvisaBatch2() {
  const SR = 'Suriname', SR_AR = 'سورينام';
  const NATS = ['يمني'];
  const NOTE = "تأشيرة إلكترونية سياحية متعددة الدخول، صلاحتها ثلاثة أشهر من تاريخ الإصدار، ومدة الإقامة فيها حتى 90 يومًا. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.";
  const NOTE_EN = "A multiple-entry tourist e-visa valid for three months from the date of issue, with a stay of up to 90 days. Ours: submitting and following up the application. Yours: the documents listed below.";
  FEES[SR] = { usd: 78, src: 'https://suriname.vfsevisa.com/suriname/online/home/visa-fees', note: 'رسوم رسمية: 60 دولارًا للتأشيرة السياحية + 18 دولارًا رسوم خدمة', checked: '2026-12-08' };
  DETAILS[SR] = {
    time: 'يُعلن موعد المعالجة عند تقديم الطلب',
    docs: ['صورة ملوّنة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل من تاريخ السفر', 'صورة شخصية حديثة ملوّنة بخلفية بيضاء', 'كشف حساب بنكي حديث يثبت القدرة على تغطية تكاليف الرحلة'],
    docs_en: ['A clear colour copy of the passport bio page, valid for at least six months from the date of travel', 'A recent colour passport photograph on a white background', 'A recent bank statement showing you can cover the cost of the trip'],
    cond_ar: NOTE, cond_en: NOTE_EN, note: NOTE, noteEn: NOTE_EN,
    form: [['passport', 'صورة الجواز (صفحة البيانات)', true], ['photo', 'صورة شخصية حديثة بخلفية بيضاء', true], ['bank', 'كشف حساب بنكي', true]]
  };
  NATS.forEach(n => {
    CAT.dests[SR] = Object.assign({}, CAT.dests[SR], { ar: SR_AR });
    const rows = CAT.byNat[n] || (CAT.byNat[n] = []);
    let r = rows.find(x => x.en === SR);
    if (!r) { r = { en: SR, st: 'تأشيرة إلكترونية', stay: 'حتى 90 يومًا', cond: true }; rows.push(r); }
    r.st = 'تأشيرة إلكترونية'; r.stay = 'حتى 90 يومًا'; r.stay_en = 'up to 90 days'; r.cond = true; r.note = NOTE; r.noteEn = NOTE_EN;
    const L = (STATS && STATS.lists && STATS.lists[n]) || null;
    if (L) {
      ['voa', 'free', 'eta', 'req'].forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(x => x[0] !== SR); });
      L.evisa = Array.isArray(L.evisa) ? L.evisa.filter(x => x[0] !== SR) : [];
      L.evisa.push([SR, SR_AR, 'sr']);
      L.evisa.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
      if (STATS.stats && STATS.stats[n]) ['free', 'voa', 'eta', 'evisa', 'req'].forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
    }
  });
}

async function load() {
  const [c, f, s] = await Promise.all([
    withDeadline(fetch('catalog.json').then(r => r.json()), 9000, null),
    withDeadline(fetch('fees.json').then(r => r.json()).catch(() => ({})), 9000, {}),
    withDeadline(fetch('stats.json').then(r => r.json()).catch(() => null), 9000, null),
  ]);
  if (!c || !c.dests) throw new Error('catalog timeout');
  CAT = c; FEES = f; STATS = s;
  await loadOV(); applyOV(); applyApprovedEntries(); removeIraq(); normalizeSriLanka(); applyAudit(); applyCorrections(); applyTrinidad(); applyArmenia(); applyEvisaBatch1(); applyEvisaBatch2();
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

  const AUDIT_FEE = { Oman: 102.02, 'Hong Kong': 92.12, Macao: 74.79, 'Cape Verde': 143.38, Haiti: 60, 'Timor-Leste': 80, 'DR Congo': 350, Guinea: 150, 'New Zealand': 289 };
  Object.keys(AUDIT_FEE).forEach(en => {
    const nats = Object.keys(STATS.lists || {}).filter(n => !((STATS.lists[n].free || []).some(r => r[0] === en)));
    FEES[en] = { usd: AUDIT_FEE[en], total: AUDIT_FEE[en], nats, audit: true };
  });
  // Cape Verde: Morocco pays the airport security tax only.
  RETAIL_NAT['Cape Verde'] = { nats: ['مغربي'], usd: 83.38 };
  DETAILS['New Zealand'] = {
    time: 'يُحدَّد موعد المعالجة عند تقديم الطلب، وقد تطلب الهجرة النيوزيلندية مستندات إضافية',
    docs: ['صورة واضحة لصفحة بيانات جواز السفر، ساري لمدة تغطي الرحلة', 'صورة شخصية حديثة', 'كشف حساب بنكي أو مستندات مالية باسمك تغطي آخر ستة أشهر', 'خطاب من جهة العمل يوضح الموافقة على الإجازة وتاريخ العودة إلى العمل', 'تأشيرة الإقامة أو تصريح الإقامة إذا كنت مقيمًا خارج بلد جنسيتك'],
    docs_en: ['A clear copy of the passport bio page, valid for the length of the trip', 'A recent personal photograph', 'Bank statements or financial documents in your name covering the last six months', 'A letter from your employer approving your leave and stating your return date', 'Your residence visa or permit if you live outside your country of citizenship'],
    note: 'تأشيرة زيارة نيوزيلندية تُقدَّم أونلاين فقط. علينا: حجز الطيران والإقامة وتقديم الطلب ومتابعته حتى القرار. عليك: المستندات المذكورة أعلاه.',
    noteEn: 'A New Zealand visitor visa, applied for online only. Ours: booking the flights and accommodation, submitting the application and following it up to a decision. Yours: the documents listed above.',
    form: [['passport', 'صورة الجواز (صفحة البيانات)', true], ['photo', 'صورة شخصية حديثة', true], ['bank', 'كشف حساب بنكي (ستة أشهر)', true], ['job', 'خطاب من جهة العمل', true], ['residence', 'تأشيرة الإقامة (إن وجدت)', false]]
  };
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
/* ---------- Owner-approved visa data corrections, 2026-12-07 ---------- */
const CORR = [["New Zealand","مصري","e"],["New Zealand","يمني","e"],["New Zealand","سوري","e"],["New Zealand","عراقي","e"],["New Zealand","فلسطيني","e"],["New Zealand","لبناني","e"],["New Zealand","أردني","e"],["New Zealand","مغربي","e"],["New Zealand","جزائري","e"],["New Zealand","ليبي","e"],["New Zealand","تونسي","e"],["New Zealand","سوداني","e"],["Hong Kong","يمني","r"],["Hong Kong","عراقي","r"],["Hong Kong","سوري","r"],["Hong Kong","لبناني","r"],["Hong Kong","فلسطيني","r"],["Hong Kong","سوداني","r"],["Hong Kong","ليبي","r"],["Hong Kong","بنغلاديش","r"],["Haiti","فلسطيني","f"],["Haiti","ليبي","r"],["Gambia","جزائري","r"],["Gambia","سوداني","r"],["Gambia","ليبي","r"],["Kenya","جزائري","f"],["Kenya","سوداني","f"],["Bahrain","مصري","e"],["Bahrain","مغربي","e"],["Bahrain","تونسي","e"],["Bahrain","عراقي","e"],["Jordan","يمني","r"],["Laos","يمني","r"],["Pakistan","فلسطيني","r"],["Pakistan","ليبي","r"],["Mozambique","مصري","t"],["Mozambique","عراقي","t"],["Mozambique","مغربي","t"],["Mozambique","تونسي","t"],["Guinea","مصري","e"],["Guinea","مغربي","e"],["Guinea","تونسي","e"],["Guinea","جزائري","e"],["Singapore","بنغلاديش","r"],["Singapore","جزائري","r"],["Singapore","سوداني","r"],["Singapore","سوري","r"],["Singapore","فلسطيني","r"],["Singapore","لبناني","r"],["Singapore","ليبي","r"],["Singapore","مغربي","r"],["Singapore","يمني","r"],["Oman","لبناني","f"],["Bahamas","مصري","r"],["Bahamas","يمني","r"],["Bahamas","عراقي","r"],["Bahamas","سوري","r"],["Bahamas","لبناني","r"],["Bahamas","فلسطيني","r"],["Bahamas","جزائري","r"],["Bahamas","سوداني","r"],["Bahamas","ليبي","r"],["Bahamas","تونسي","r"],["Saint Kitts and Nevis","يمني","r"],["Saint Kitts and Nevis","عراقي","r"],["Saint Kitts and Nevis","سوري","r"],["Saint Kitts and Nevis","لبناني","r"],["Saint Kitts and Nevis","فلسطيني","r"],["Saint Kitts and Nevis","تونسي","r"],["Saint Kitts and Nevis","جزائري","r"],["Saint Kitts and Nevis","ليبي","r"],["Thailand","بنغلاديش","e"],["Lesotho","يمني","r"],["Lesotho","عراقي","r"],["Lesotho","سوري","r"],["Lesotho","لبناني","r"],["Lesotho","فلسطيني","r"],["Lesotho","جزائري","r"],["Lesotho","سوداني","r"],["Lesotho","ليبي","r"],["Mongolia","فلسطيني","r"],["Sri Lanka","عراقي","t"],["South Korea","يمني","r"],["South Korea","سوري","r"],["South Korea","لبناني","r"],["South Korea","مغربي","r"],["South Korea","تونسي","r"],["South Korea","جزائري","r"],["South Korea","سوداني","r"],["South Korea","ليبي","r"],["South Korea","بنغلاديش","r"],["Madagascar","مصري","e"],["Madagascar","يمني","e"],["Madagascar","عراقي","e"],["Madagascar","مغربي","e"],["Madagascar","تونسي","e"],["Burkina Faso","مصري","e"],["Burkina Faso","تونسي","e"],["Djibouti","فلسطيني","e"],["Uzbekistan","بنغلاديش","r"],["Chad","جزائري","e"],["Chad","سوداني","e"],["Chad","ليبي","e"],["Chad","بنغلاديش","e"],["Taiwan","فلسطيني","r"],["Syria","مصري","r"],["Syria","فلسطيني","r"],["Syria","ليبي","r"],["Syria","بنغلاديش","r"],["Vanuatu","مصري","r"],["Vanuatu","عراقي","r"],["Vanuatu","فلسطيني","r"],["El Salvador","يمني","r"],["El Salvador","سوري","r"],["El Salvador","فلسطيني","r"],["El Salvador","جزائري","r"],["El Salvador","ليبي","r"],["El Salvador","بنغلاديش","r"],["El Salvador","لبناني","r"],["El Salvador","سوداني","r"],["Nicaragua","مغربي","r"],["Nicaragua","بنغلاديش","r"],["Nicaragua","ليبي","r"],["Nicaragua","سوداني","r"],["Solomon Islands","جزائري","e"],["Solomon Islands","سوداني","e"],["Solomon Islands","ليبي","e"],["Solomon Islands","بنغلاديش","e"],["Angola","سوداني","e"],["Angola","ليبي","e"],["Angola","بنغلاديش","e"],["Philippines","سوداني","e"],["Venezuela","مصري","r"],["Venezuela","يمني","r"],["Venezuela","عراقي","r"],["Venezuela","مغربي","r"],["Venezuela","تونسي","r"],["Guyana","مصري","v"],["Guyana","فلسطيني","v"],["Guyana","مغربي","v"],["Guyana","تونسي","v"],["Guyana","جزائري","v"],["Guyana","سوداني","v"],["Guyana","ليبي","v"],["Guyana","بنغلاديش","v"],["Bolivia","مصري","r"],["Bolivia","يمني","r"],["Bolivia","مغربي","r"],["Bolivia","تونسي","r"],["Bolivia","عراقي","r"],["Bolivia","سوداني","r"],["Paraguay","فلسطيني","r"],["Kazakhstan","فلسطيني","r"],["Liberia","مصري","v"],["Liberia","يمني","v"],["Liberia","فلسطيني","v"],["Liberia","تونسي","v"],["Liberia","جزائري","v"],["Liberia","سوداني","v"],["Liberia","ليبي","v"],["Liberia","بنغلاديش","v"],["Armenia","سوداني","e"],["Armenia","ليبي","e"],["Armenia","بنغلاديش","e"],["Azerbaijan","مصري","r"],["New Zealand","يمني","e"],["South Africa","مصري","r"],["South Africa","مغربي","r"],["South Africa","جزائري","r"],["Cambodia","عراقي","e"],["Thailand","عراقي","e"],["Thailand","يمني","e"],["New Zealand","عراقي","e"]];
const CORR_NOTE = [["Bahamas","مصري","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","يمني","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","عراقي","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","سوري","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","لبناني","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","فلسطيني","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","جزائري","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","سوداني","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","ليبي","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","تونسي","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Singapore","يمني","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","سوري","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","لبناني","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","فلسطيني","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","مغربي","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","جزائري","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","سوداني","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","ليبي","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","بنغلاديش","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","مصري","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة أو وكيل معتمد.","E-visa, applied for online before travel through a local contact in Singapore or an authorised agent.",true],["South Korea","مغربي","f","بدون تأشيرة لمدة 90 يومًا، مع تصريح K-ETA الإلكتروني الإلزامي الذي يُقدَّم أونلاين قبل السفر.","Visa-free for 90 days, with a mandatory K-ETA electronic travel authorisation applied for online before travel.",true],["South Korea","تونسي","f","بدون تأشيرة لمدة 30 يومًا، مع تصريح K-ETA الإلكتروني الإلزامي الذي يُقدَّم أونلاين قبل السفر.","Visa-free for 30 days, with a mandatory K-ETA electronic travel authorisation applied for online before travel.",true],["South Korea","يمني","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","سوري","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","لبناني","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","جزائري","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","سوداني","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","ليبي","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","بنغلاديش","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["Turkey","يمني","e","تأشيرة إلكترونية (30 يومًا، دخول واحد) فقط لحاملي تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا؛ بدونها يلزم استخراج التأشيرة من السفارة. لا يوجد إعفاء بحسب العمر.","E-visa (30 days, single entry) only for holders of a valid Schengen, US, UK or Ireland visa or residence permit; without one, the visa must be obtained from the embassy.",true],["Turkey","فلسطيني","e","تأشيرة إلكترونية (30 يومًا، دخول واحد) فقط لحاملي تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا؛ بدونها يلزم استخراج التأشيرة من السفارة. لا يوجد إعفاء بحسب العمر.","E-visa (30 days, single entry) only for holders of a valid Schengen, US, UK or Ireland visa or residence permit; without one, the visa must be obtained from the embassy.",true],["Turkey","جزائري","r","إعفاء من التأشيرة لمن هم تحت 15 أو فوق 50 سنة (90 يومًا خلال أي 180 يومًا)؛ من 15 إلى 50 سنة يلزمهم تأشيرة مسبقة، ويحق لمن أعمارهم 15-18 أو 35-50 الحصول على تأشيرة إلكترونية إذا كانوا يحملون تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا.","Visa-free for under-15s and over-50s (90 days in any 180); ages 15 to 50 need a visa in advance, and those aged 15-18 or 35-50 may obtain an e-visa if they hold a valid Schengen, US, UK or Ireland visa or residence permit.",true],["Turkey","ليبي","r","إعفاء من التأشيرة لمن هم تحت 16 أو فوق 45 سنة (90 يومًا خلال أي 180 يومًا)؛ من 16 إلى 45 سنة يلزمهم تأشيرة مسبقة، ويحق لهم تأشيرة إلكترونية إذا كانوا يحملون تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا.","Visa-free for under-16s and over-45s (90 days in any 180); ages 16 to 45 need a visa in advance, and they may obtain an e-visa if they hold a valid Schengen, US, UK or Ireland visa or residence permit.",true],["Turkey","سوداني","r","تأشيرة مسبقة إلزامية لجميع أنواع الجوازات العادية والخدمة والخاصة؛ لا يوجد مسار تأشيرة إلكترونية.","A visa in advance is mandatory for ordinary, service and special passports; there is no e-visa route.",true],["Turkey","بنغلاديش","r","تأشيرة مسبقة؛ التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا.","Visa in advance; the e-visa is available only to holders of a valid Schengen, US, UK or Ireland visa or residence permit.",true],["Turkey","مصري","e","تأشيرة إلكترونية بدون شرط لمن هم تحت 15 أو فوق 45 سنة؛ ومن 15 إلى 45 سنة تأشيرة إلكترونية (30 يومًا، دخول واحد) بشرط حيازة تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا والسفر على الخطوط التركية أو AJet أو بيغاسوس أو مصر للطيران أو إير كايرو.","E-visa without further conditions for under-15s and over-45s; ages 15 to 45 get a 30-day single-entry e-visa only with a valid Schengen, US, UK or Ireland visa or residence permit and travel on Turkish Airlines, AJet, Pegasus, EgyptAir or Air Cairo.",true],["South Africa","تونسي","f","بدون تأشيرة لمدة 90 يومًا لحاملي الجواز العادي.","Visa-free for 90 days on an ordinary passport.",true]];

function applyCorrections() {
  const KL = { f: 'free', v: 'voa', t: 'eta', e: 'evisa', r: 'req' };
  const LB = { free: 'بدون تأشيرة', voa: 'عند الوصول', eta: 'تصريح ETA', evisa: 'تأشيرة إلكترونية', req: 'تأشيرة (تُؤكد من السفارة)' };
  const lists = (STATS && STATS.lists) || {};
  const BK = ['free', 'voa', 'eta', 'evisa', 'req'];
  const put = (nat, en, k, note, noteEn, cond) => {
    const L = lists[nat]; if (!L) return;
    let row = null;
    BK.forEach(b => { if (Array.isArray(L[b])) { const h = L[b].find(r => r[0] === en); if (h) { row = h; L[b] = L[b].filter(r => r[0] !== en); } } });
    if (!row) { const d = (CAT.dests || {})[en] || {}; row = [en, d.ar || en, d.cc || '']; }
    (L[k] ||= []).push(row);
    const rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    let b = rows.find(d => d.en === en);
    if (!b) { b = { en: en, st: LB[k], stay: '', cond: false }; rows.push(b); }
    b.st = LB[k];
    if (note !== undefined && note !== null) { b.note = note; b.noteEn = noteEn; }
    if (cond) b.cond = true;
    if (STATS.stats && STATS.stats[nat]) BK.forEach(x => { STATS.stats[nat][x] = (L[x] || []).length; });
  };
  CORR.forEach(c => put(c[1], c[0], KL[c[2]]));
  CORR_NOTE.forEach(c => put(c[1], c[0], KL[c[2]], c[3], c[4], c[5]));
    // Egypt: short conditions on the destination rows (owner request, 2026-12-07)
  const EGY_SHORT = {"Armenia":{"ar":"تأشيرة إلكترونية مطلوبة مسبقًا بلا دعوة، لمدة تصل إلى 120 يومًا قابلة للتمديد 60 يومًا.","en":"E-visa required in advance with no invitation, for up to 120 days, extendable by 60."},"Azerbaijan":{"ar":"مصر ليست في قائمة الجنسيات المؤهلة للتأشيرة الإلكترونية؛ التأشيرة من السفارة قبل السفر.","en":"Egypt is not on the e-visa eligibility list; the visa is obtained from the embassy before travel."},"Cambodia":{"ar":"تأشيرة إلكترونية قبل السفر أو عند الوصول، وإقامة 30 يومًا.","en":"E-visa before travel or visa on arrival, 30-day stay."},"Cameroon":{"ar":"تأشيرة إلكترونية قبل السفر، سارية ستة أشهر، والرسوم غير قابلة للاسترداد.","en":"E-visa before travel, valid six months, fee non-refundable."},"Democratic Republic of the Congo":{"ar":"تأشيرة إلكترونية قبل السفر، تُستخدم خلال 3 أشهر، وتصريح 7 أيام عند الوصول برسم منفصل.","en":"E-visa before travel, used within three months, then a 7-day permit at arrival against a separate fee."},"Djibouti":{"ar":"تأشيرة إلكترونية قبل السفر، وإقامة تصل إلى 90 يومًا حسب النوع.","en":"E-visa before travel, stay up to 90 days by visa type."},"Ecuador":{"ar":"تأشيرة سياحية 90 يومًا تُطلب إلكترونيًا قبل السفر، مع صحيفة جنائية مصدقة.","en":"90-day tourist visa applied for online before travel, with an apostilled police record."},"Laos":{"ar":"تأشيرة إلكترونية قبل السفر أو عند الوصول، وإقامة 30 يومًا، والدخول بمنافذ محددة.","en":"E-visa before travel or visa on arrival, 30-day stay, entry through designated ports."},"Montenegro":{"ar":"تأشيرة مسبقًا من بعثة مونتينيجرو، أو دخول 30 يومًا لمن يحمل تأشيرة أو إقامة شنغن/أمريكا/بريطانيا/أيرلندا.","en":"Visa in advance from a Montenegrin mission, or 30 days for holders of a valid Schengen/US/UK/Irish visa or residence permit."},"Morocco":{"ar":"المصري يقدم من سفارة المغرب في القاهرة؛ التأشيرة الإلكترونية لقوائم جنسيات وإقامات محددة فقط.","en":"Egyptians apply at the Moroccan embassy in Cairo; the e-visa covers listed nationalities and residencies only."},"Nepal":{"ar":"تأشيرة إلكترونية قبل السفر أو عند الوصول، وإقامة تصل إلى 90 يومًا.","en":"E-visa before travel or visa on arrival, stay up to 90 days."},"Nigeria":{"ar":"تأشيرة إلكترونية قبل السفر، جواز ساري 6 أشهر، والمستندات حسب نوع التأشيرة.","en":"E-visa before travel, passport valid six months, documents by visa category."},"Thailand":{"ar":"تأشيرة إلكترونية سياحية قبل السفر، صلاحية 3 أشهر وإقامة حتى 60 يومًا، وإثبات مالي 20,000 بات.","en":"Tourist e-visa before travel, valid three months, stay up to 60 days, financial evidence of THB 20,000."}};
  Object.keys(CAT.byNat || {}).forEach(n => { if (n !== 'مصري') return; Object.entries(EGY_SHORT).forEach(([k, v]) => { const r = (CAT.byNat[n] || []).find(x => x.en === k); if (r) { r.note = v.ar; r.noteEn = v.en; r.cond = true; } }); });
// Antigua and Barbuda: real conditions on the destination row (owner request, 2026-12-07)
  Object.keys(CAT.byNat || {}).forEach(n => { const r = (CAT.byNat[n] || []).find(x => x.en === 'Antigua and Barbuda'); if (r) { r.note = "تأشيرة إلكترونية قبل السفر. تأشيرة عند الوصول لمدة 30 يومًا برسم رسمي 100 دولار لمن يحمل تأشيرة أو إقامة سارية من الولايات المتحدة أو كندا أو المملكة المتحدة أو دول شنغن فقط."; r.noteEn = "E-visa before travel. A visa on arrival for 30 days against an official US$100 fee, only for holders of a valid US, Canadian, UK or Schengen visa or residence card."; r.cond = true; } });
}

const flagUrl = cc => (cc ? ((OV.images && OV.images.flags && OV.images.flags[cc]) || `https://flagcdn.com/w80/${cc}.png`) : '');
const flagImg = cc => `<img class="flag" loading="lazy" alt="" src="${flagUrl(cc)}" onerror="this.style.visibility='hidden'">`;
const destList = () => ((CAT && CAT.byNat && CAT.byNat[state.nat]) || []);
const natCat = en => { const L = (STATS && STATS.lists && STATS.lists[state.nat]) || {}; for (const k of ['free', 'voa', 'eta', 'evisa']) if ((L[k] || []).some(r => r[0] === en)) return k; return null; };
const DEST_AR = { Palestine: 'الأراضي الفلسطينية', Burundi: 'بوروندي' };
const destInfo = en => (CAT && CAT.dests && CAT.dests[en]) || { ar: DEST_AR[en] || en, region: '' };
// Single blended total: official fee + 100. Null when official fee is not confirmed.
const feeOf = en => { const f = FEES[en]; if (!f || typeof f.usd !== 'number') return null; if (f.audit) { const L = STATS && STATS.lists ? STATS.lists[state.nat] : null; if (L && (L.free || []).some(r => r[0] === en)) return null; return f; } if (f.nats && !f.nats.includes(state.nat)) return null; return f; };
const RETAIL = { Moldova: 370, Serbia: 150, Montenegro: 300, Philippines: 90, Taiwan: 100, Rwanda: 100 };
const RETAIL_NAT = {
  India: [{ nats: ['مغربي', 'فلسطيني'], usd: 75 }],
  'Cape Verde': [{ nats: ['مغربي'], usd: 83.38 }],
  Albania: [{ nats: ['سوداني'], usd: 117.11 }, { nats: ['ليبي', 'بنغلاديش'], usd: 77.06 }],
  Bahrain: [{ nats: ['جزائري', 'سوداني', 'ليبي', 'بنغلاديش'], usd: 76.6 }],
  'DR Congo': [{ nats: ['جزائري', 'سوداني', 'ليبي', 'بنغلاديش'], usd: 350 }]
};
const retailNatOf = en => { const g = RETAIL_NAT[en]; if (!g) return null; const hit = (Array.isArray(g) ? g : [g]).find(x => x.nats.includes(state.nat)); return hit ? hit.usd : null; };
// Destinations whose visa is free of charge for a nationality: say so instead of asking for a price.
const ZERO_FEE = { Ghana: ['مصري'] };
const RETAIL_EGP = { Singapore: 5040, Thailand: 4700 };
const RETAIL_EGP_FROM = { Bahrain: 4500 };
const RETAIL_EUR = { Serbia: 150, Montenegro: 300 };
const totalOf = en => { const rn = retailNatOf(en); if (rn != null) return rn; if (RETAIL_EGP_FROM[en] != null) return RETAIL_EGP_FROM[en]; if (RETAIL_EGP[en] != null) return RETAIL_EGP[en]; if (RETAIL_EUR[en] != null) return RETAIL_EUR[en]; if (RETAIL[en] != null) return RETAIL[en]; const f = feeOf(en); return f ? (typeof f.total === 'number' ? f.total : f.usd + MARGIN) : null; };
// Price text: single blended total, or a from-to range when the official fee itself is a range (usd..usd_max).
const tiersOf = en => { if (retailNatOf(en) != null) return null; const f = RETAIL_EGP[en] == null && RETAIL[en] == null ? feeOf(en) : null; return f && Array.isArray(f.tiers) ? f.tiers : null; };
const tierName = x => (LANG === 'en' && x && x.en) ? x.en : (x ? x.ar : '');
const defTier = en => { const f = RETAIL[en] == null ? feeOf(en) : null; const tt = f && Array.isArray(f.tiers) ? f.tiers : null; if (!tt) return null; return (f.def && tt.find(y => y.k === f.def)) || tt[tt.length - 1]; };
const priceStr = en => { const rn = retailNatOf(en); if (rn != null) return '$' + rn; if (RETAIL_EGP[en] != null) return RETAIL_EGP[en].toLocaleString('en') + (LANG === 'en' ? ' EGP' : ' جنيه'); if (RETAIL_EGP_FROM[en] != null) return (LANG === 'en' ? 'From EGP ' : 'من ') + RETAIL_EGP_FROM[en].toLocaleString('en') + (LANG === 'en' ? '' : ' جنيه'); if (RETAIL_EUR[en] != null) return RETAIL_EUR[en] + ' EUR'; const t = totalOf(en); if (t == null) return null; const tr_ = tiersOf(en); if (tr_) { const a = tr_.map(x => x.usd + MARGIN); return 'من $' + Math.min(...a) + ' إلى $' + Math.max(...a); } const f = RETAIL[en] == null ? feeOf(en) : null; return f && typeof f.usd_max === 'number' ? 'من $' + t + ' إلى $' + (f.usd_max + MARGIN) : '$' + t; };
const euFlag = (w = 54) => { const st = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, cx = 24 + 10 * Math.sin(a), cy = 16 - 10 * Math.cos(a); let p = ''; for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.5 : 3.1, b = k * Math.PI / 5; p += (cx + r * Math.sin(b)).toFixed(2) + ',' + (cy - r * Math.cos(b)).toFixed(2) + ' '; } st.push('<polygon points="' + p + '" fill="#FFCC00"/>'); } return '<svg viewBox="0 0 48 32" width="' + w + '" height="' + Math.round(w * 2 / 3) + '" style="border-radius:4px;flex:none" aria-label="EU"><rect width="48" height="32" fill="#003399"/>' + st.join('') + '</svg>'; };

const ALB = {
  inv: { id: 'inv', title: 'دعوة ألبانيا سياحية', usd: 50, sub: 'خطاب دعوة رسمي من جوميا ترافيل', docs: [['passport', 'صورة الجواز', true]], travel: true },
  tour: {
    id: 'tour', title: 'تأشيرة ألبانيا السياحية الإلكترونية', usd: 80, sub: 'الدعوة + تقديم الطلب على التأشيرة الإلكترونية',
    docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية 47×36 مم', true], ['bank', 'كشف حساب بنكي آخر 12 شهر', true], ['salary', 'تعريف راتب', true], ['biz', 'سجل تجاري + بطاقة ضريبية (لأصحاب الأعمال)', false], ['student', 'شهادة قيد (للطلاب)', false]], travel: true,
  },
  tr45: { id: 'tr45', title: 'تأشيرة تركيا الإلكترونية (للمصريين فوق 45 سنة)', egp: 3000, tag: 'للمصريين', cc: 'tr', dest_en: 'Turkey', dest_ar: 'تركيا', sub: 'فوق 45 سنة (وتحت 15) من غير تأشيرة داعمة. من 15 لـ 45 سنة لازم تأشيرة شنجن/أمريكا/بريطانيا/أيرلندا سارية أو إقامة.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true]], travel: false },
  bh14: { id: 'bh14', title: 'تأشيرة البحرين 14 يوم', egp: 4500, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب منك: صورة الجواز وصورة شخصية وكشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا.', docs: [['passport', 'صورة الجواز', true, 'Copy of your passport'], ['photo', 'صورة شخصية', true, 'Personal photo'], ['bank', 'كشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا (٣٠٠ إلى ٥٠٠ دينار بحريني شهريًا أو ما يعادلها)', true, 'A three-month bank statement in English showing a regular income (BD 300 to 500 a month, or the equivalent)']], sub_en: 'You provide: a copy of your passport, a personal photo, and a three-month bank statement in English showing a regular income. We provide: the hotel reservation, the return ticket, and the application.', travel: false },
  bh3m: { id: 'bh3m', title: 'تأشيرة البحرين 3 شهور', egp: 7500, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب منك: صورة الجواز وصورة شخصية وكشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا.', docs: [['passport', 'صورة الجواز', true, 'Copy of your passport'], ['photo', 'صورة شخصية', true, 'Personal photo'], ['bank', 'كشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا (٣٠٠ إلى ٥٠٠ دينار بحريني شهريًا أو ما يعادلها)', true, 'A three-month bank statement in English showing a regular income (BD 300 to 500 a month, or the equivalent)']], sub_en: 'You provide: a copy of your passport, a personal photo, and a three-month bank statement in English showing a regular income. We provide: the hotel reservation, the return ticket, and the application.', travel: false },
  bh1y: { id: 'bh1y', title: 'تأشيرة البحرين سنة', egp: 10000, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب منك: صورة الجواز وصورة شخصية وكشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا.', docs: [['passport', 'صورة الجواز', true, 'Copy of your passport'], ['photo', 'صورة شخصية', true, 'Personal photo'], ['bank', 'كشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا (٣٠٠ إلى ٥٠٠ دينار بحريني شهريًا أو ما يعادلها)', true, 'A three-month bank statement in English showing a regular income (BD 300 to 500 a month, or the equivalent)']], sub_en: 'You provide: a copy of your passport, a personal photo, and a three-month bank statement in English showing a regular income. We provide: the hotel reservation, the return ticket, and the application.', travel: false },
  qa: { id: 'qa', title: 'تأشيرة قطر (هيّا)', usd: 77, tag: 'قطر', cc: 'qa', dest_en: 'Qatar', dest_ar: 'قطر', sub: 'تأشيرة سياحية إلكترونية عبر هيّا، دخول واحد وإقامة 30 يومًا. المعالجة عادة خلال أسبوع تقريبًا أو أقل. عليك: جواز ساري 3 أشهر وصورة شخصية رقمية. علينا: حجز الفندق وتفاصيل السفر.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية رقمية', true]], travel: false },
  inves: { id: 'inves', title: 'تأشيرة ألبانيا المستثمر', eur: 5000, sub: 'تأسيس شركة وتصريح إقامة', docs: [['passport', 'صورة جواز السفر', true], ['poa', 'التوكيل الخاص بتأسيس الشركة موثقًا من الجهات الحكومية المختصة', true]], travel: false },
};
const FXN = '<div class="fxn" style="font-size:10.5px;color:#6B7F76;font-weight:400;margin-top:2px;line-height:1.5">أو ما يعادلها بعملة بلدك بسعر صرف اليوم</div>';
const fx = x => (/\$/.test(String(x ?? '')) ? FXN : '');
// Approximate USD equivalent for EGP-priced products, from an hourly cached free rate.
let FXR = null;
const loadFX = async () => { try { const c = JSON.parse(localStorage.getItem('gm_fx') || 'null'); if (c && c.usd && c.eur && Date.now() - c.ts < 36e5) { FXR = c; return; } const j = await withDeadline((await fetch('https://open.er-api.com/v6/latest/EGP')).json(), 4000, null); const usd = j && j.rates && j.rates.USD, eur = j && j.rates && j.rates.EUR; if (usd) { FXR = { usd, eur, ts: Date.now() }; localStorage.setItem('gm_fx', JSON.stringify(FXR)); } } catch { } };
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
  return `<div class="navbar">${it('#/', 'home', 'home', 'الرئيسية')}${it('#/visas', 'visas', 'doc', 'التأشيرات')}${it('#/flights', 'flights', 'plane', 'الطيران')}${it('#/orders', 'orders', 'search', 'قسم الطلبات')}${it('#/about', 'about', 'info', 'تفاصيل عننا')}${it('#/support', 'support', 'chat', 'الدعم')}</div>`;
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
    <div class="info"><div class="dname">${esc(info.ar)} <span style="font-size:10.5px;color:#6B7F76;font-weight:600">${esc(d.en)}</span>${d.cond ? '<span class="tag warn">بشروط</span>' : ''}${d.en === 'Serbia' ? '<span class="tag warn">لجنسيات محددة</span>' : ''}${d.en === 'Philippines' && state.nat === 'مصري' ? '<span class="tag">جديد</span>' : ''}</div>
    <div class="muted">${esc(d.st)}${d.stay ? ' · ' + esc(LANG === 'en' ? (d.stay_en || d.stayEn || d.stay) : d.stay) : ''}</div></div>
    <div style="text-align:left">${t != null ? `<div class="price">${priceStr(d.en)}</div>${fx(priceStr(d.en))}` : `<div class="price-pending">يتأكد السعر قبل الدفع</div>`}</div></a>`;
}
function investorCard() {
  const p = ALB.inves;
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    <a href="#/investor" style="display:block;text-decoration:none;color:inherit"><div class="drow">${flagImg('al')}<div class="info"><div class="dname">${p.title}<span class="tag">${p.tag || 'خدمة كاملة'}</span></div><div class="muted">${LANG === 'en' && p.sub_en ? p.sub_en : p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div>${fx(priceText(p))}</div><span class="sbtn">التفاصيل</span></div></a></div>`;
}
function poaCard() {
  return `<div class="card"><div class="sec-title" style="margin-top:0">${LANG === 'en' ? 'Power of attorney for company formation' : 'التوكيل الخاص بتأسيس الشركة'}</div>
      <a class="bigbtn" href="poa-ar.pdf" download style="margin-bottom:8px;background:#0A3D31;color:#fff;display:flex;align-items:center;justify-content:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A961" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto"><path d="M12 3v11"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg><span>${LANG === 'en' ? 'Tap to download the power of attorney form in Arabic' : 'اضغط لتحميل نموذج التوكيل الخاص بتأسيس الشركة'}</span></a>
      <a class="bigbtn" href="poa-en.pdf" download style="background:#0A3D31;color:#fff;display:flex;align-items:center;justify-content:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A961" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto"><path d="M12 3v11"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg><span>${LANG === 'en' ? 'Tap to download the form in English' : 'اضغط لتحميل النموذج باللغة الإنجليزية'}</span></a>
      <div class="sec-title" style="margin-top:14px">${LANG === 'en' ? 'Steps for authenticating the power of attorney' : 'خطوات توثيق التوكيل'}</div>
      <ol class="steps">${LANG === 'en'
        ? '<li><b>١</b>The power of attorney is executed before the competent government authority (notary public / real estate registry) in the client\'s country.</li><li><b>٢</b>It is then authenticated by the Ministry of Foreign Affairs in the client\'s country.</li><li><b>٣</b>It is then authenticated by the Albanian embassy in the client\'s country of residence.</li><li><b>٤</b>It is then sent to us.</li>'
        : '<li><b>١</b>يُحرَّر التوكيل أمام الجهة الحكومية المختصة (التوثيق / الشهر العقاري) في بلد العميل.</li><li><b>٢</b>ثم يُوثَّق من وزارة الخارجية في بلد العميل.</li><li><b>٣</b>ثم يُوثَّق من السفارة الألبانية في بلد إقامة العميل.</li><li><b>٤</b>ثم يُرسَل إلينا.</li>'}</ol>
      <div class="note" style="border:2px solid #C9A961;background:#F6F0E1;color:#0A3D31;font-weight:700;margin-top:12px">${LANG === 'en' ? 'If there is no Albanian embassy in your country of residence, please let us know and we will complete the remaining authentication procedures.' : 'ملاحظة: إذا لم تكن هناك سفارة ألبانية في بلد إقامتك، يُرجى إبلاغنا بذلك وسنُكمل باقي إجراءات التوثيق.'}</div></div>
  `;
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
    ${poaCard()}
    <div class="note">ألبانيا مرشحة لدخول الاتحاد الأوروبي قريبًا جدًا، انتهز الفرصة.</div>
    <a class="bigbtn" href="#/apply/inves">قدم الآن</a><div class="small" style="text-align:center;margin-top:8px">التقديم كامل من داخل التطبيق</div>
  </div>${nav('visas')}`;
}
function albaniaCard(p) {
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    <div class="drow">${flagImg(p.cc || 'al')}<div class="info"><div class="dname">${p.title}<span class="tag">${p.tag || 'خدمة كاملة'}</span></div><div class="muted">${LANG === 'en' && p.sub_en ? p.sub_en : p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div>${(p.usd || p.eur) && curLine(p) ? `<div class="fxn" style="font-size:10.5px;color:#6B7F76;font-weight:400;margin-top:2px;line-height:1.5">${curLine(p)}</div>` : fx(priceText(p))}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div></div>`;
}

function bahrainCard(noHead) {
  const r = ['bh14', 'bh3m', 'bh1y'].map(k => ALB[k]);
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    ${noHead ? '' : `<div class="drow">${flagImg('bh')}<div class="info"><div class="dname">تأشيرة البحرين</div><div class="muted">${LANG === 'en' ? 'You provide: a copy of your passport, a personal photo, and a three-month bank statement in English showing a regular income. We provide: the hotel reservation, the return ticket, and the application.' : 'المطلوب منك: صورة الجواز وصورة شخصية وكشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا.'}</div></div></div>`}
    ${r.map(p => `<div class="orow" style="margin-top:10px"><div><div style="font-weight:700;font-size:13px">${p.title.replace('تأشيرة البحرين ', '')}</div><div class="price">${priceText(p)}</div>${fx(priceText(p))}${usdEq(p.egp)}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div>`).join('')}</div>`;
}

/* ---------- views ---------- */
const WHERE_FIRST = ['Albania', 'Turkey', 'Serbia', 'Montenegro', 'Moldova'];
function whereHref(en) { return en === 'Albania' ? '#/albania' : '#/dest/' + encodeURIComponent(en); }
function vWhere() {
  const nm = en => en === 'Albania' ? { ar: 'ألبانيا', cc: 'al' } : destInfo(en);
  const rest = Object.keys((CAT && CAT.dests) || {}).filter(en => !WHERE_FIRST.includes(en)).sort((a, b) => destInfo(a).ar.localeCompare(destInfo(b).ar, 'ar'));
  const row = en => { const i = nm(en); return `<a class="item" href="${whereHref(en)}">${flagImg(i.cc)}<div class="info"><div class="dname">${esc(i.ar)} <span style="font-size:10.5px;color:#6B7F76;font-weight:600">${esc(en)}</span></div></div></a>`; };
  return `${topbar('قول لنا عايز تسافر فين؟', 'اختر الدولة')}<div class="screen"><div class="card"><div class="items">${WHERE_FIRST.concat(rest).map(row).join('')}</div></div></div>${nav('home')}`;
}

function homeDestCard(en) {
  const i = destInfo(en), t = totalOf(en);
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    <div class="drow">${flagImg(i.cc)}<div class="info"><div class="dname">تأشيرة ${esc(i.ar)}</div><div class="muted">${esc(en)}</div></div></div>${en === 'Serbia' ? '<div style="margin-top:8px"><span class="tag warn">لجنسيات محددة</span></div>' : ''}
    <div class="orow" style="margin-top:10px"><div class="${t != null ? 'price' : 'price-pending'}">${t != null ? priceStr(en) : 'السعر يتأكد قبل الدفع'}</div><a class="sbtn" href="#/apply/dest/${encodeURIComponent(en)}">قدم الآن</a></div></div>`;
}
function vHome() {
  return `${`<div class="hdr"><div class="toprow"><span class="icobtn" style="opacity:0"></span>
    <div class="brand"><div class="logo-badge"><img src="logo.png" alt="Gomia Travel"></div><div><div class="brandname-en">Gomia Travel</div><div class="brandname" style="margin-top:2px">جوميا ترافيل</div></div></div>
    <a class="icobtn" href="#/owner">${'<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 12a4.4 4.4 0 100-8.8A4.4 4.4 0 0012 12zm0 2.2c-3 0-8.8 1.5-8.8 4.4V21h17.6v-2.4c0-2.9-5.8-4.4-8.8-4.4z"/></svg>'}</a></div>

    <div class="hdr-sub"><span class="hdr-pill">للتأشيرات السياحية والدعوات وحجز الطيران والفنادق</span></div></div>`}
  <div class="screen">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px"><a class="hero" href="#/apply/inv" style="margin:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;background:#fff;border:1.5px solid #0B4F3F;color:#133F35"><img src="${flagUrl('al')}" alt="" style="width:54px;height:36px;object-fit:cover;border-radius:4px"><div style="font-size:11.5px;font-weight:700;line-height:1.5;color:#133F35">دعوات ألبانيا للتقديم على التأشيرة السياحية</div><span class="cta">اضغط لطلب دعوة</span></a>
    <a class="card" href="#/eu" style="margin:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;border:1.5px solid #0B4F3F;background:#fff">${euFlag(54)}<div class="dname" style="font-size:13.5px;line-height:1.5">حجز مواعيد الاتحاد الأوروبي</div><span class="sbtn">احجز موعدك</span></a></div>
    <a class="card" href="#/exh" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;border:1.5px solid #0B4F3F;background:#fff;margin:0 auto 12px;width:82%"><svg viewBox="0 0 64 64" width="54" height="54" aria-label="globe"><circle cx="32" cy="32" r="26" fill="#fff" stroke="#0B4F3F" stroke-width="2.6"/><g fill="none" stroke="#0B4F3F" stroke-opacity=".55" stroke-width="1.6"><ellipse cx="32" cy="32" rx="11" ry="26"/><path d="M6 32h52M9.5 20h45M9.5 44h45"/></g><path d="M44 12l14-5-5 14-3-5-5-2z" fill="#FFCC00" stroke="#0B4F3F" stroke-width="1.2" stroke-linejoin="round"/></svg><div class="dname" style="font-size:14px;line-height:1.6">دعوات معارض ومؤتمرات لدول الاتحاد الأوروبي وجميع دول العالم</div><span class="sbtn">اضغط لطلب دعوة</span></a>
    <div class="squares">
      <a class="sq" href="#/visas">${I.doc}<span>قسم التأشيرات</span></a>
      <a class="sq" href="#/flights">${I.plane}<span>قسم حجز الطيران</span></a>
      <a class="sq" href="#/trips">${I.trips}<span>${LANG === 'en' ? 'Full Trips Section' : 'قسم الرحلات الكاملة'}</span></a>
      <a class="sq" href="#" data-chat="1">${I.chat}<span>${ctr('خدمة العملاء', 'Customer Service')}</span></a>
    </div>
    <a class="card" href="#/where" style="display:block;text-align:center;border:1.5px solid #0B4F3F;padding:11px 14px;margin:0 0 12px"><div class="dname" style="font-size:16px;line-height:1.5">${LANG === 'en' ? 'Travel, you are not a tree' : 'سافر انت لست شجرة'} <span>😄</span></div></a>
    <div class="sec-title">التأشيرات المتاحة</div>
    ${albaniaCard(ALB.tour)}${investorCard()}${['Serbia', 'Moldova', 'Montenegro'].map(homeDestCard).join('')}${state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${bahrainCard()}${albaniaCard(ALB.qa)}
  </div>${nav('home')}`;
}

function vAlbania() {
  return `${topbar('دعوات ألبانيا سياحة', 'جوميا ترافيل · تيرانا')}
  <div class="screen">
    <div class="dest-hero"><h2>دعوة ألبانيا السياحية</h2><p>دعوة رسمية من شركة جوميا ترافيل المسجلة في تيرانا، ترفع فيها صورة الجواز وتحدد موعد السفر.</p>
      <div class="pricebox"><span>سعر الدعوة</span><b>${priceText(ALB.inv)}</b>${curLine(ALB.inv) ? `<div class="fxn" style="font-size:10.5px;color:#6B7F76;font-weight:400;margin-top:2px;line-height:1.5">${curLine(ALB.inv)}</div>` : ''}</div></div>
    <a class="bigbtn" href="#/apply/inv" style="margin-bottom:14px">اطلب الدعوة الآن</a>
    <div class="card"><div class="sec-title" style="margin-top:0">خطوات الطلب</div><ol class="steps">
      <li><b>١</b>املأ بياناتك وارفع صورة الجواز وحدد موعد السفر</li><li><b>٢</b>ادفع بتحويل بنكي أو فودافون كاش أو إنستا باي وارفع إيصال التحويل</li><li><b>٣</b>جوميا تراجع الدفع وتؤكد طلبك، وتتابع الحالة من التطبيق</li></ol></div>
    <div class="sec-title">خدمات ألبانيا الأخرى</div>
    ${albaniaCard(ALB.tour)}${albaniaCard(ALB.inves)}
    <div class="note">${LANG === 'en' ? 'E-visa processing takes at least 15 business days after payment and may reach 30 business days in exceptional cases. Official embassy fees are paid separately and vary by nationality: EUR 35 for Egyptian nationals, and EUR 20 to 80 for other nationalities.' : 'مدة دراسة التأشيرة الإلكترونية 15 يوم عمل كحد أدنى بعد الدفع، وقد تصل إلى 30 يوم عمل في حالات استثنائية. رسوم السفارة الرسمية تُدفع بشكل منفصل وتختلف حسب الجنسية: 35 يورو للمصريين، ومن 20 إلى 80 يورو لغيرهم.'}</div>
  </div>${nav('visas')}`;
}

const CATS = { free: 'بدون تأشيرة', voa: 'عند الوصول', eta: 'تصريح ETA', evisa: 'تأشيرة إلكترونية', req: 'تتطلب تأشيرة' };
function catBoxes(s) {
  s = s || STATS?.stats?.[state.nat]; if (!s) return '';
  const b = k => `<a href="#/cat/${k}"><b>${s[k]}</b><span>${CATS[k]}</span></a>`;
  return LIST_PAID_ONLY ? `<div class="statbox">${b('evisa')}${b('eta')}</div>` : `<div class="statbox">${b('evisa')}${b('eta')}</div><div class="statbox">${b('voa')}${b('free')}</div>`;
}
const CAT_ORDER = ['evisa', 'voa', 'free'];
// Owner request 2026-12-07: the list shows only what Gomia sells (e-visas and electronic permits).
// Visa-free, visa-on-arrival and embassy rows stay in the data; flip the flag to restore them.
const LIST_PAID_ONLY = true;
const LIST_CATS = LIST_PAID_ONLY ? CAT_ORDER.filter(k => k === 'evisa') : CAT_ORDER;
const CAT_LABEL = { evisa: ['تأشيرة إلكترونية', 'E-visa'], eta: ['تصريح ETA', 'ETA permit'], voa: ['عند الوصول', 'Visa on arrival'], free: ['بدون تأشيرة', 'Visa-free'], req: ['تتطلب تأشيرة', 'Visa required'] };
const catLabel = k => (CAT_LABEL[k] || [CATS[k] || k, CATS[k] || k])[LANG === 'en' ? 1 : 0];
function visaRow(r, online, k) {
  const en = r[0], ar = r[1], cc = r[2];
  const _cr = ((CAT.byNat || {})[state.nat] || []).find(x => x.en === en);
  const _note = _cr ? (LANG === 'en' ? (_cr.noteEn || _cr.note) : _cr.note) : '';
  const paid = k === 'evisa' || k === 'eta';
  const pr = paid ? (en === 'Albania' ? '$80' : priceStr(en)) : null;
  const canApply = paid && (online.has(en) || en === 'Albania' || totalOf(en) != null);
  return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;direction:${LANG === 'en' ? 'ltr' : 'rtl'};box-sizing:border-box;width:100%;background:#fff;border:1px solid #E4EFE9;border-radius:12px;padding:8px 8px;margin-bottom:7px"><a href="${en === 'Albania' ? '#/albania' : '#/dest/' + encodeURIComponent(en)}" style="display:flex;align-items:center;gap:9px;flex:1;min-width:0;direction:${LANG === 'en' ? 'ltr' : 'rtl'};color:inherit;text-decoration:none">${cc ? flagImg(cc) : ''}<div class="info" style="min-width:0"><div class="dname" style="line-height:1.25">${esc(LANG === 'en' ? en : ar)}</div>${LANG === 'en' ? '' : `<div style="font-size:10px;color:#6B7F76;font-weight:600;line-height:1.2">${esc(en)}</div>`}${pr ? `<div style="font-size:11.5px;font-weight:800;color:#0B4F3F;margin-top:2px">${pr}</div>${RETAIL_EGP[en] != null ? usdEq(RETAIL_EGP[en]) : (RETAIL_EGP_FROM[en] != null ? usdEq(RETAIL_EGP_FROM[en]) : '')}` : ''}</div></a>${canApply ? `<a href="${en === 'Albania' ? '#/albania' : '#/apply/dest/' + encodeURIComponent(en)}" style="flex:0 0 100px;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;border:1.5px solid #0B4F3F;border-radius:9px;padding:5px 3px;margin:0 2px;color:#0B4F3F;font-size:10px;font-weight:800;line-height:1.2;text-align:center;text-decoration:none;background:#F4FAF6"><span style="flex:0 0 auto;font-size:12px">${LANG === 'en' ? '&larr;' : '&rarr;'}</span><span style="flex:1;min-width:0">${LANG === 'en' ? 'Apply for this visa here' : 'قدم لطلب التأشيرة من هنا'}</span></a>` : ''}${_note ? `<div style="flex:1 0 100%;font-size:10.5px;line-height:1.55;color:#6B7F76;margin-top:3px;direction:${LANG === 'en' ? 'ltr' : 'rtl'}">${esc(_note)}</div>` : ''}</div>`;
}
function vCat() { return vVisas(); }
function vVisas() {
  const raw = state.q.trim();
  const q = raw.toLowerCase();
  const lists = STATS?.lists?.[state.nat] || {};
  const online = new Set(destList().map(d => d.en));
  const rowsOf = k => (k === 'evisa'
    ? [...(lists.evisa || []).map(r => ({ r, k: 'evisa' })), ...(lists.eta || []).map(r => ({ r, k: 'eta' }))]
    : (lists[k] || []).map(r => ({ r, k })));
  const groups = LIST_CATS.map(k => ({ k, rows: rowsOf(k).filter(x => !q || String(x.r[0]).toLowerCase().includes(q) || String(x.r[1]).includes(raw)) })).filter(g => g.rows.length);
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    <div class="search">${I.search}<input id="q" placeholder="ابحث عن دولة" value="${esc(state.q)}" autocomplete="off"></div>
    ${q ? `<div class="sec-title">${total} وجهة بجواز ${esc(state.nat)}</div>` : ''}
    ${groups.map((g, i) => `${i ? '<div style="height:1px;background:#D5E5DB;margin:18px 0 2px"></div>' : ''}
      <div class="sec-title" style="margin-top:${i ? 14 : 2}px;display:flex;align-items:center;justify-content:space-between"><span>${catLabel(g.k)}</span><span class="muted" style="font-size:12px">${g.rows.length}</span></div>
      <div class="items" style="margin-bottom:4px">${g.rows.map(x => visaRow(x.r, online, x.k)).join('')}</div>`).join('')}
    <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'All prices include every fee' : 'الأسعار شاملة كل الرسوم'}</div>
  </div>${nav('visas')}`;
}

const DETAILS = {
 "Antigua and Barbuda": {
  "time": "معالجة الطلب عادة 7 أيام عمل، وقد تمتد إلى 15 يومًا (الجهة الرسمية)",
  "docs": [
   "صورة ملوّنة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل من تاريخ الوصول، ممسوحة من الأصل ولا تُقبل نسخة مصورة",
   "صورة شخصية حديثة ملوّنة بخلفية بيضاء، مقاس 45 × 35 مم، غير معدّلة",
   "كشف حساب بنكي لآخر شهرين يثبت القدرة على تغطية تكاليف الرحلة",
   "صحيفة الحالة الجنائية حديثة، وقد تُعفى منها حسب تقدير الجهة المانحة",
   "شهادة الميلاد",
   "إثبات الوضع القانوني أو تصريح الإقامة في أي دولة أخرى، إن وُجد",
   "لرحلات العمل: خطاب من جهة العمل يوضح الغرض من الرحلة"
  ],
  "docs_en": [
   "A clear colour scan of the passport bio page, valid for at least six months from the date of arrival, scanned from the original; photocopies are rejected",
   "A recent colour passport photograph, 45 x 35 mm, on a white background, unedited",
   "Bank statements for the last two months showing you can cover the cost of the trip",
   "A recent police record, which the issuing office may waive at its discretion",
   "Birth certificate",
   "Proof of legal status or a residence permit in any other country, where applicable",
   "For business trips: a letter from your employer stating the purpose of the trip"
  ],
  "cond_ar": "تأشيرة إلكترونية مطلوبة قبل السفر. لا تُمنح تأشيرة عند الوصول إلا لمن يحمل تأشيرة أو إقامة سارية من الولايات المتحدة أو كندا أو المملكة المتحدة أو دول شنغن، مع جواز ساري ستة أشهر وتذكرة عودة وإثبات قدرة مالية، وتُمنح لمرة واحدة ولمدة 30 يومًا برسم رسمي قدره 100 دولار. الوصول بدون تأشيرة في غير هذه الحالة يُعد سفرًا بلا مستندات ويعرّض صاحبه للغرامة أو الرفض. القرار يصدر عادة خلال سبعة أيام عمل وقد يمتد إلى خمسة عشر يومًا، ونوع التأشيرة ومدة الإقامة يُحددان حسب الغرض من الرحلة. البصمات تُؤخذ عند الوصول. علينا: حجز الطيران وإثبات الإقامة وتقديم الطلب. عليك: المستندات المذكورة أدناه.",
  "cond_en": "An e-visa is required before travel. A visa on arrival is granted only to travellers holding a valid US, Canadian, UK or Schengen visa or residence card, together with a passport valid for six months, a return ticket and proof of funds; it is single entry, for up to 30 days, against an official fee of US$100. Arriving without a visa in any other case counts as travelling undocumented and risks a fine or refusal. Decisions usually take seven working days and can extend to fifteen, and the visa type and permitted stay depend on the purpose of the trip. Fingerprints are taken on arrival. Ours: flight booking, proof of accommodation and submitting the application. Yours: the documents listed below.",
  "note": "تأشيرة إلكترونية مطلوبة قبل السفر. لا تُمنح تأشيرة عند الوصول إلا لمن يحمل تأشيرة أو إقامة سارية من الولايات المتحدة أو كندا أو المملكة المتحدة أو دول شنغن، مع جواز ساري ستة أشهر وتذكرة عودة وإثبات قدرة مالية، وتُمنح لمرة واحدة ولمدة 30 يومًا برسم رسمي قدره 100 دولار. الوصول بدون تأشيرة في غير هذه الحالة يُعد سفرًا بلا مستندات ويعرّض صاحبه للغرامة أو الرفض. القرار يصدر عادة خلال سبعة أيام عمل وقد يمتد إلى خمسة عشر يومًا، ونوع التأشيرة ومدة الإقامة يُحددان حسب الغرض من الرحلة. البصمات تُؤخذ عند الوصول. علينا: حجز الطيران وإثبات الإقامة وتقديم الطلب. عليك: المستندات المذكورة أدناه.",
  "src": "https://immigration.gov.ag/visa-services/visa-application-process/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي",
    true
   ],
   [
    "police",
    "صحيفة الحالة الجنائية",
    true
   ],
   [
    "birth",
    "شهادة الميلاد",
    true
   ],
   [
    "residence",
    "إثبات الإقامة أو الوضع القانوني (إن وُجد)",
    false
   ]
  ]
 },
 "Philippines": {
  "time": "",
  "docs": [
   "نموذج طلب موقع، والأسماء مطابقة لجواز السفر",
   "صورة جواز السفر، ساري 6 أشهر على الأقل بعد مدة الإقامة المخططة",
   "كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة"
  ],
  "docs_en": [
   "Signed application form with names matching the passport",
   "Passport copy valid for at least 6 months beyond the planned stay",
   "Bank statement showing at least USD 3,000 or its equivalent, with the account holder name, number, balance and currency"
  ],
  "note": "",
  "src": "https://www.philippines-egypt.com/e-visa",
  "client_note_ar": "لرحلات الأعمال: خطاب من الشركة يوضح طبيعة الرحلة.",
  "client_note_en": "Business trips: a company letter stating the nature of the trip.",
  "form": [
   [
    "application",
    "نموذج طلب موقع، والأسماء مطابقة لجواز السفر",
    true
   ],
   [
    "passport",
    "صورة جواز السفر، ساري 6 أشهر على الأقل بعد مدة الإقامة المخططة",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة",
    true
   ]
  ]
 },
 "Thailand": {
  "time": "",
  "docs": [
   "صورة صفحة بيانات جواز السفر",
   "صورة شخصية ملتقطة خلال آخر ستة أشهر",
   "كشف حساب بنكي لآخر ثلاثة أشهر يثبت مبلغًا لا يقل عن 20,000 بات",
   "إثبات مكان الإقامة الحالي (إقامة سارية أو ما يثبت الوضع القانوني)",
   "إثبات العمل أو الدراسة أو المعاش حسب الحالة"
  ],
  "docs_en": [
   "Copy of the passport bio page",
   "Personal photo taken within the last six months",
   "Bank statements for the last three months showing at least THB 20,000",
   "Proof of current location (valid residence permit or equivalent)",
   "Proof of employment, study or pension as applicable"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية سياحية تُطلب قبل السفر. صلاحية التأشيرة ثلاثة أشهر لدخول واحد، والإقامة تصل إلى 60 يومًا. الإثبات المالي لا يقل عن 20,000 بات، ويُقبل كشف حساب لآخر ثلاثة أشهر. المستندات المطلوبة قد تختلف بحسب البعثة التايلاندية المختصة، ونؤكدها لحالتك قبل التقديم.",
  "cond_en": "A tourist e-visa applied for before travel. The visa is valid three months for a single entry, with a stay of up to 60 days. Financial evidence of at least THB 20,000 is required, and three months of bank statements are accepted. Requirements can differ by the Thai mission handling the case, and we confirm them for your file before applying.",
  "src": "https://www.thaievisa.go.th/visa/tourist-visa",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية خلال آخر 6 أشهر",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي لآخر 3 أشهر",
    true
   ],
   [
    "residence",
    "إثبات مكان الإقامة الحالي",
    false
   ],
   [
    "employment",
    "إثبات العمل أو الدراسة أو المعاش",
    true
   ]
  ]
 },
 "Singapore": {
  "time": "3-5 working days",
  "docs": [
   "نموذج 14A",
   "صورة ملونة من جواز السفر، ساري لمدة 6 أشهر على الأقل",
   "صورتان حديثتان بخلفية بيضاء",
   "صورة سيلفي حديثة",
   "خطاب من جهة العمل (HR)",
   "خطاب تعريف / دعوة (LOI)"
  ],
  "docs_en": [
   "Form 14A",
   "Colour passport scan, valid for at least 6 months",
   "Two recent white-background photos",
   "A recent selfie",
   "HR letter",
   "Letter of Introduction / Invitation (LOI)"
  ],
  "note": "",
  "src": "",
  "form": [
   [
    "form14a",
    "نموذج 14A",
    true
   ],
   [
    "passport",
    "صورة ملونة من جواز السفر، ساري لمدة 6 أشهر على الأقل",
    true
   ],
   [
    "photo",
    "صورتان حديثتان بخلفية بيضاء",
    true
   ],
   [
    "selfie",
    "صورة سيلفي حديثة",
    true
   ],
   [
    "hr",
    "خطاب من جهة العمل (HR)",
    true
   ],
   [
    "loi",
    "خطاب تعريف / دعوة (LOI)",
    true
   ]
  ]
 },
 "Kazakhstan": {
  "time": "صلاحية التأشيرة حتى 90 يومًا، والإقامة حتى 30 يومًا",
  "docs": [
   "جواز سفر سليم لا ينتهي قبل 3 أشهر على الأقل من انتهاء التأشيرة المطلوبة، وبه صفحتان فارغتان على الأقل"
  ],
  "note": "تأشيرة سياحية إلكترونية لدخول واحد، رسومها القنصلية الرسمية 60 دولارًا. لا تصدر إلا بدعوة رسمية من الجانب الكازاخستاني، ويجب طباعتها وإبرازها عند الدخول.",
  "src": "https://www.gov.kz/org/mfa/activities/34748?lang=en"
 },
 "Mauritania": {
  "time": "السعر لتأشيرة 30 يوم فقط، ولا يشمل باقات 90 أو 360 يومًا",
  "docs": [],
  "note": "الرسوم الرسمية 40 يورو للدول العربية والأفريقية. التأشيرة الإلكترونية تُقدَّم بباقات 30 و90 و360 يومًا، والسعر المعروض هنا لباقة 30 يومًا فقط.",
  "src": "https://www.procedures.gov.mr/fr/procedure/1621"
 },
 "Fiji": {
  "time": "",
  "docs": [
   "نسخة موثقة من صفحة بيانات الجواز",
   "صورتان شخصيتان حديثتان خلال آخر 6 أشهر، ملونتان بجودة جيدة وخلفية سادة أو فاتحة",
   "إثبات القدرة المالية للإقامة (كشف حساب حديث أو بطاقات ائتمان)",
   "خطاب كفالة من مضيف محلي ونسخة من هويته أو جوازه (عند الإقامة لدى عائلة أو أصدقاء)",
   "خطاب موافقة من الزوج أو الزوجة عند السفر بمفرد، وموافقة الوالدين لمن عمره 18 سنة فأقل يسافر بمفرده"
  ],
  "note": "مستندات تأشيرة العطلات (حتى 4 أشهر) حسب إدارة الهجرة الرسمية في فيجي.",
  "src": "https://www.immigration.gov.fj/visa-application/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Djibouti": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل",
   "صورة شخصية حديثة بخلفية بيضاء"
  ],
  "docs_en": [
   "Colour copy of the passport bio page, valid at least six months",
   "Recent personal photo on a white background"
  ],
  "note": "المتطلبات الرسمية للتأشيرة الإلكترونية.",
  "cond_ar": "تأشيرة إلكترونية تُطلب قبل السفر ولا تُمنح عند الوصول. الإقامة تصل إلى 90 يومًا حسب نوع التأشيرة المطلوب، والرسوم تُدفع بالبطاقة ولا تُرد. المستندات الإضافية تُحدد عند التقديم حسب نوع التأشيرة.",
  "cond_en": "An e-visa applied for before travel; it is not issued on arrival. The stay runs up to 90 days depending on the visa type applied for, the fee is paid by card and is non-refundable, and any extra documents are set at application by visa type.",
  "src": "https://www.evisa.gouv.dj/applicant-api/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Gabon": {
  "time": "",
  "docs": [
   "نسخة من صفحة بيانات الجواز، ساري 6 أشهر على الأقل",
   "صورة ملونة بمقاس 35x45 مم ملتقطة خلال آخر 6 أشهر، بدون ظلال أو زيادة أو نقص في الإضاءة"
  ],
  "note": "المستندات الرسمية للتأشيرة الإلكترونية. تُدفع الرسوم عند الوصول عند تسليم ملصق التأشيرة.",
  "src": "https://evisa.dgdi.ga/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Botswana": {
  "time": "",
  "docs": [
   "نسخة موثقة من الصفحتين 1 و2 من الجواز، صالح 6 أشهر على الأقل",
   "صورتان شخصيتان حديثتان ملونتان بمقاس الجواز",
   "تصريح إعادة دخول إلى بلد الإقامة المعتادة إن كان مطلوبًا",
   "إقرار بنية مغادرة بوتسوانا بعد الرحلة"
  ],
  "note": "مستندات تأشيرة السياحة الرسمية.",
  "src": "https://www.gov.bw/visa-applications/visa-application-tourism-visa",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Zimbabwe": {
  "time": "",
  "docs": [
   "صورة شخصية",
   "صورة ممسوحة من صفحة بيانات الجواز",
   "إثبات إقامة المضيف أو هويته"
  ],
  "note": "متطلبات تأشيرة العطلات حسب إدارة الهجرة الرسمية في زيمبابوي.",
  "src": "https://www.zimimmigration.gov.zw/?p=7259",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Laos": {
  "time": "المعالجة عادة 3 أيام عمل",
  "docs": [
   "صورة شخصية بمقاس 4×6 سم ملتقطة خلال آخر ستة أشهر وفق معايير ICAO (JPG أو PNG بحد أقصى 2 ميغابايت)",
   "صورة صفحة بيانات الجواز كاملة بما فيها سطرا MRZ (بحد أقصى 2 ميغابايت)",
   "جواز سفر ساري ستة أشهر على الأقل من تاريخ الوصول"
  ],
  "docs_en": [
   "Personal photo 4 x 6 cm taken within the last six months to ICAO standards (JPG or PNG up to 2 MB)",
   "Full passport bio page including both MRZ lines (up to 2 MB)",
   "Passport valid at least six months from the date of arrival"
  ],
  "note": "المستندات المطلوبة للتأشيرة الإلكترونية الرسمية. الرسوم غير قابلة للاسترداد.",
  "cond_ar": "تأشيرة إلكترونية قبل السفر أو تأشيرة عند الوصول، والإقامة السياحية 30 يومًا. خطاب الموافقة الإلكتروني إلزامي عند الدخول بتأشيرة إلكترونية، والدخول بها مقصور على المنافذ المحددة رسميًا. الصورة بمقاس 4×6 سم ملتقطة خلال آخر ستة أشهر، والرسوم غير قابلة للاسترداد.",
  "cond_en": "An e-visa before travel or a visa on arrival, with a 30-day tourist stay. The e-visa approval letter is mandatory to enter on an e-visa, and entry on it is limited to the officially designated ports. The photo is 4 x 6 cm taken within the last six months, and the fee is non-refundable.",
  "src": "https://laoevisa.gov.la/info/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية 4×6 سم خلال آخر 6 أشهر",
    true
   ]
  ]
 },
 "Canada": {
  "time": "",
  "docs": [
   "نموذج معلومات الأسرة IMM 5707 (لمن عمره 18 سنة فأكثر)",
   "إثبات سداد الرسوم مع صورة من الإيصال",
   "نسخة من صفحات الجواز: رقم الجواز وتاريخ الإصدار والانتهاء والصورة والاسم وتاريخ ومكان الميلاد، مع صفحة فارغة تمامًا غير الأخيرة",
   "صورتان تطابقان مواصفات صورة التأشيرة، مكتوب خلفهما الاسم وتاريخ الميلاد",
   "إثبات الدعم المالي لك ولمرافقيك أثناء الإقامة في كندا"
  ],
  "note": "قائمة المستندات الرسمية لتأشيرة الزيارة (IMM 5484) من وزارة الهجرة الكندية. تفاصيل بعض البنود تختلف حسب مكتب التأشيرة المسؤول.",
  "src": "https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/imm5484.html",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Jordan": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل",
   "صورة شخصية بحجم صورة الجواز"
  ],
  "note": "المستندات المطلوبة للتأشيرة الإلكترونية الرسمية. يُنصح بالتأكد من السفارة الأردنية قبل السفر.",
  "src": "https://jordan.gov.jo/EN/Pages/Travel_Visas",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Ecuador": {
  "time": "",
  "docs": [
   "صورة شخصية ملونة حديثة بصيغة JPG بحد أقصى 1 ميغابايت، مقاس 5×5 سم بخلفية بيضاء",
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل",
   "صحيفة الحالة الجنائية الأصلية من بلد الجنسية أو الإقامة خلال آخر خمس سنوات، مترجمة ومصدقة بالأبوستيل أو موثقة، وصلاحيتها 180 يومًا (لمن عمره 18 سنة فأكثر)",
   "إثبات وسائل عيش مشروعة (كشف حساب بنكي)"
  ],
  "docs_en": [
   "Recent colour photo, JPG up to 1 MB, 5 x 5 cm on a white background",
   "Colour copy of the passport bio page, valid at least six months",
   "Original police record from the country of nationality or residence covering the last five years, translated and apostilled or legalised, valid 180 days (applicants 18 and over)",
   "Proof of lawful means of support (bank statement)"
  ],
  "note": "تأشيرة زائر سياحي 90 يومًا. قد تطلب السلطة مستندات أخرى.",
  "cond_ar": "مصر على قائمة الدول التي تحتاج تأشيرة مسبقًا لدخول الإكوادور، والتأشيرة سياحية لمدة 90 يومًا تُطلب إلكترونيًا بالكامل قبل السفر، والعمل غير مسموح بها. صحيفة الحالة الجنائية أصلية ومترجمة ومصدقة، وصلاحيتها 180 يومًا. رسم الطلب والإصدار يُدفع إلكترونيًا، والطلب غير المدفوع في نفس اليوم يُلغى.",
  "cond_en": "Egypt is on Ecuador's list of nationalities requiring a visa in advance. The 90-day tourist visa is applied for entirely online before travel, and work is not permitted on it. The police record must be original, translated and apostilled or legalised, and is valid for 180 days. The application and issuance fees are paid online, and an application left unpaid the same day is cancelled.",
  "src": "https://www.gob.ec/mremh/tramites/concesion-visa-visitante-temporal-turista-90-dias",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة 5×5 سم بخلفية بيضاء",
    true
   ],
   [
    "police",
    "صحيفة الحالة الجنائية المترجمة والمصدقة",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي",
    true
   ]
  ]
 },
 "Bolivia": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل",
   "نموذج الإقرار المشفوع بيمين لطلب التأشيرة",
   "شهادة تطعيم الحمى الصفراء عند زيارة مناطق عالية الخطورة",
   "إثبات القدرة المالية بكشف حساب بنكي أو بطاقة ائتمان",
   "صورة حديثة 4x4 بخلفية حمراء"
  ],
  "note": "متطلبات التأشيرة السياحية حسب سفارة بوليفيا الرسمية في القاهرة.",
  "src": "https://embajadas.cancilleria.gob.bo/egipto/visas/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Nepal": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر الساري",
   "صورة شخصية بحجم صورة الجواز بخلفية فاتحة"
  ],
  "docs_en": [
   "Colour copy of the valid passport bio page",
   "Passport-size personal photo on a light background"
  ],
  "note": "متطلبات تأشيرة السياحة حسب هيئة سياحة نيبال الرسمية.",
  "cond_ar": "تأشيرة إلكترونية قبل السفر أو عند الوصول، وإقامة سياحية تصل إلى 90 يومًا حسب مدة التأشيرة المطلوبة. الرسوم تُدفع بالدولار الأمريكي أو عملة قابلة للتحويل، وجواز السفر يجب أن يكون ساريًا. المستندات الإضافية تُحدد عند التقديم.",
  "cond_en": "An e-visa before travel or a visa on arrival, with a tourist stay of up to 90 days depending on the visa duration applied for. Fees are paid in US dollars or a convertible currency, and the passport must be valid. Any extra documents are set at application.",
  "src": "https://nepaliport.immigration.gov.np/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية بخلفية فاتحة",
    true
   ]
  ]
 },
 "Colombia": {
  "time": "",
  "docs": [
   "جواز سفر ساري بحالة جيدة وبه صفحتان فارغتان على الأقل",
   "صورتان شخصيتان حديثتان 3x3 ملونتان بخلفية بيضاء",
   "مستندات تثبت قدرة مالية كافية للإقامة كسائح",
   "إذا كانت هناك دعوة: خطاب أو مستند يثبت الملاءة المالية للداعي",
   "إيصال سداد رسم دراسة الطلب 56 دولارًا"
  ],
  "note": "متطلبات تأشيرة السياحة حسب وزارة الخارجية الكولومبية.",
  "src": "https://www.cancilleria.gov.co/en/tourist-visa",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Togo": {
  "time": "",
  "docs": [
   "نسخة ممسوحة من أول ثلاث صفحات من الجواز، صالحة أكثر من 3 أشهر بعد التأشيرة المطلوبة (إلزامي)",
   "صورة شخصية حديثة (إلزامي)",
   "تأمين سفر (موصى به، اختياري)",
   "كشف حساب أو شهادة بنكية تثبت موارد مالية كافية (اختياري)"
  ],
  "note": "مستندات تأشيرة السياحة والأعمال الرسمية.",
  "src": "https://neo.voyage.gouv.tg/about",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Ethiopia": {
  "time": "",
  "docs": [
   "صورة شخصية حديثة بحجم صورة الجواز",
   "نسخة من جواز السفر ساري 6 أشهر على الأقل من تاريخ الدخول المتوقع"
  ],
  "note": "تأشيرة سياحة إلكترونية دخول واحد.",
  "src": "https://www.evisa.gov.et/information/tourist",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Pakistan": {
  "time": "",
  "docs": [
   "صورة شخصية",
   "جواز السفر"
  ],
  "note": "تأشيرة سياحة فردية حتى 3 أشهر للتأشيرة الإلكترونية.",
  "src": "https://visa.nadra.gov.pk/tourist-visa/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Zambia": {
  "time": "",
  "docs": [
   "صورة شخصية بحجم صورة الجواز",
   "نسخة من جواز سفر مقدم الطلب",
   "خطاب من مقدم الطلب موجه إلى المدير العام وموقّع منه"
  ],
  "note": "تأشيرة سياحة حسب جدول المتطلبات الرسمي. يجب أن تكون كل المستندات بصيغة JPG أو PNG أو TIFF.",
  "src": "https://www.zambiaimmigration.gov.zm/for-visitors/visa-requirements-by-purpose-of-visit/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Seychelles": {
  "time": "",
  "docs": [
   "مسح أو رفع صفحة صورة جواز السفر",
   "صورة المسافر",
   "بيانات الرحلة",
   "الإجابة على أسئلة الصحة والجمارك المطلوبة",
   "نسخة من تصريح إقامة ساري (للمقيمين غير المواطنين)",
   "سداد رسم التصريح"
  ],
  "note": "تصريح سفر إلكتروني (Travel Authorisation) حسب صفحة المتطلبات الرسمية.",
  "src": "https://seychelles.govtas.com/en/FAQ/30b8e2aa-7154-4927-9653-9f0d57f65ca4",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Angola": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل ونسخة من صفحة البيانات والصورة بصيغة JPEG بحد أقصى 70 كيلوبايت",
   "صورة شخصية بخلفية بيضاء بعرض 381-571 بكسل وارتفاع 496-744 بكسل بصيغة JPEG بحد أقصى 200 كيلوبايت",
   "شهادة تطعيم دولية سارية",
   "رسم التأشيرة 36,600 كوانزا يُدفع نقدًا عند الحدود"
  ],
  "note": "متطلبات تأشيرة السياحة الرسمية (المرسوم الرئاسي 189/23).",
  "src": "https://www.sme.gov.ao/ao/perguntas-frequentes/evisa-english-version/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Kenya": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل وبه صفحة فارغة واحدة على الأقل",
   "صورة شخصية (سيلفي أو صورة بمواصفات الجواز)",
   "بيانات التواصل: بريد إلكتروني ورقم هاتف",
   "وسيلة دفع: بطاقة ائتمان أو خصم"
  ],
  "note": "المطلوب حسب صفحة كيف تقدم الرسمية. رسم ETA القياسي 30 دولارًا لدخول واحد، والسعر المعروض يشمل الرسوم وخدمتنا.",
  "src": "https://evisa.go.ke/how-to-apply",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Sri Lanka": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل من تاريخ الوصول",
   "أموال كافية لتغطية نفقات الإقامة"
  ],
  "note": "هذه متطلبات منفذ الوصول حسب الجهة الرسمية لتصريح السفر الإلكتروني. التصريح صالح 30 يومًا من الوصول وقابل للتمديد حتى 6 أشهر، ويجب حمل نسخة من الموافقة.",
  "src": "https://www.eta.gov.lk/slvisa/visainfo/apply.jsp?locale=en_US",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي",
    false
   ]
  ]
 },
 "Tanzania": {
  "time": "",
  "docs": [
   "نسخة من صفحة بيانات جواز السفر ساري 6 أشهر على الأقل وبه صفحة تأشيرة فارغة واحدة على الأقل",
   "صورة شخصية ملونة بخلفية سادة، لا تزيد عن 45×35 مم، بصيغة JPG وحجم لا يزيد عن 500 كيلوبايت",
   "سداد رسم التأشيرة"
  ],
  "note": "تأشيرة الدخول الواحد للسياحة (Ordinary Visa) حسب دليل التأشيرات الرسمي. يجب إظهار تذكرة العودة عند الوصول.",
  "src": "https://visa.immigration.go.tz/guidelines",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Uzbekistan": {
  "time": "",
  "docs": [
   "صورة شخصية بمواصفات ICAO DOC9303",
   "نسخة واضحة من صفحة بيانات جواز السفر بحجم لا يزيد عن 500 كيلوبايت",
   "بطاقة Visa لسداد الرسم القنصلي 20 دولارًا"
  ],
  "note": "التأشيرة الإلكترونية تُرسل PDF على البريد ويجب تقديمها مطبوعة أو إلكترونيًا عند الحدود مع جواز السفر المطابق للبيانات.",
  "src": "https://e-visa.gov.uz/what-you-need-to-know",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Uganda": {
  "time": "",
  "docs": [
   "نسخة من صفحة بيانات جواز السفر ساري 6 أشهر على الأقل",
   "صورة شخصية حديثة بمواصفات جواز السفر (خلال آخر 6 أشهر)"
  ],
  "note": "تأشيرة سياحة دخول واحد حتى 3 أشهر. الموافقة صالحة 90 يومًا من الإصدار ويجب السفر خلالها.",
  "src": "https://immigration.go.ug/services/tourist-visa",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Serbia": {
  "time": "30 يوم",
  "docs": [
   "كشف حساب بنكي ٦ شهور",
   "جواز سفر ساري",
   "إثبات وظيفة",
   "تأمين طبي",
   "صورة شخصية"
  ],
  "note": "تأشيرة سياحية فقط، والعمل غير مسموح بها. الموافقة أو الرفض قرار السفارة وحدها، ولا يوجد أي ضمان للحصول على التأشيرة.",
  "src": ""
 },
 "Armenia": {
  "time": "معالجة الطلب عادة 3 أيام عمل (النظام الرسمي)",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر",
   "صورة شخصية حديثة بخلفية بيضاء",
   "تأمين طبي للسفر",
   "كشف حساب بنكي"
  ],
  "docs_en": [
   "Colour copy of the passport bio page",
   "Recent personal photo on a white background",
   "Travel medical insurance",
   "Bank statement"
  ],
  "note": "عليك: جواز السفر والصورة والتأمين الطبي وكشف الحساب البنكي. علينا: حجز الطيران وإثبات الإقامة. تتطلب أرمينيا للمصريين شروطًا خاصة وقد تطلب مستندات إضافية قبل القرار.",
  "cond_ar": "التأشيرة مطلوبة مسبقًا. مصر ليست على قائمة الدول التي لا تُمنح لها التأشيرة إلا بدعوة، فالتقديم مباشر عبر نظام التأشيرة الإلكترونية الرسمي بلا دعوة. تُمنح التأشيرة لمدة تصل إلى 120 يومًا ويمكن تمديدها 60 يومًا أخرى. القرار يعود لجهة الإصدار وقد تطلب مستندات إضافية.",
  "cond_en": "A visa is required in advance. Egypt is not on the list of countries that can only obtain a visitor visa with an invitation, so the application goes directly through the official e-visa system with no invitation. A visa is issued for up to 120 days and can be extended by another 60. The issuing authority decides and may ask for further documents.",
  "src": "https://www.mfa.am/en/visa/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ],
   [
    "insurance",
    "تأمين طبي للسفر",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي",
    true
   ]
  ]
 },
 "Moldova": {
  "time": "فحص الطلب حتى 10 أيام تقويمية وقد يمتد إلى 20 يومًا",
  "docs": [
   "جواز سفر ساري",
   "صورة شخصية حديثة",
   "تأمين طبي للسفر يغطي كامل مدة الإقامة",
   "كشف حساب بنكي (لا يقل عن 30 يورو يوميًا وبحد أدنى 300 يورو)"
  ],
  "note": "الرسوم القنصلية الرسمية لتأشيرة الإقامة القصيرة (C) هي 60 يورو، وهي مشمولة في السعر الإجمالي المعروض أعلاه، ولا يُدفع أي مبلغ آخر.",
  "src": "https://www.mfa.gov.md/en/content/types-visas-requirements"
 },
 "Georgia": {
  "time": "لا يقل عن 5 أيام عمل لاتخاذ القرار",
  "docs": [
   "جواز سفر ساري 3 أشهر بعد انتهاء التأشيرة وبه صفحتان فارغتان",
   "صورة شخصية خلال آخر 6 أشهر",
   "بطاقة فيزا أو ماستر للدفع"
  ],
  "note": "الرسوم 20 دولارًا + 2% رسوم بوابة الدفع. التقديم بالإنجليزية.",
  "src": "https://www.evisa.gov.ge/GeoVisa/en/Home/FAQ"
 },
 "Azerbaijan": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ثلاثة أشهر على الأقل بعد انتهاء التأشيرة",
   "صورة شخصية حديثة بخلفية بيضاء",
   "كشف حساب بنكي حديث",
   "تأمين طبي للسفر"
  ],
  "docs_en": [
   "Colour copy of the passport bio page, valid at least three months beyond the visa's expiry",
   "Recent personal photo on a white background",
   "Recent bank statement",
   "Travel medical insurance"
  ],
  "note": "الرسم الرسمي 20 دولارًا + 9 دولارات رسوم خدمة. لم نتأكد بعد أن جواز المصريين مؤهل للتأشيرة الإلكترونية، لذلك لا يظهر سعر وتُؤكد الأهلية قبل الدفع.",
  "cond_ar": "المصريون غير مشمولين بقائمة الجنسيات المؤهلة للتأشيرة الإلكترونية الأذربيجانية، والقائمة الرسمية لا تضم مصر. لذلك تُطلب التأشيرة من السفارة قبل السفر، ونؤكد المستندات والرسوم قبل الدفع. جواز السفر يجب أن يبقى ساريًا ثلاثة أشهر على الأقل بعد انتهاء التأشيرة.",
  "cond_en": "Egypt is not on Azerbaijan's official list of nationalities eligible for the e-visa. The visa is therefore obtained from the embassy before travel, and we confirm the documents and the fee before payment. The passport must stay valid for at least three months beyond the visa's expiry.",
  "src": "https://evisa.gov.az/countries",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي حديث",
    false
   ],
   [
    "insurance",
    "تأمين طبي للسفر",
    false
   ]
  ]
 },
 "Bhutan": {
  "time": "",
  "docs": [],
  "note": "رسوم التأشيرة الرسمية 40 دولارًا للشخص (غير قابلة للاسترداد). رسوم التنمية المستدامة (SDF) إلزامية ومنفصلة ويدفعها المسافر: 200 دولار للشخص في الليلة، وبخصم 50% للمدفوعين بالدولار الأمريكي تصبح 100 دولار للشخص في الليلة (ساري حتى 31 أغسطس 2027)، حسب الجهة الرسمية. السعر المعروض يشمل رسوم التأشيرة وخدمتنا فقط.",
  "src": "https://www.visit.doi.gov.bt/help/faq"
 },
 "Montenegro": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر",
   "صورة شخصية 3.5×4.5 سم",
   "كشف حساب بنكي لآخر ثلاثة أشهر",
   "إثبات العمل أو الدراسة أو المعاش باللغة الإنجليزية",
   "تأمين سفر دولي ساري طوال الإقامة",
   "لأصحاب الأعمال: سجل تجاري وبطاقة ضريبية مترجمان ترجمة معتمدة"
  ],
  "docs_en": [
   "Colour copy of the passport bio page",
   "Personal photo 3.5 x 4.5 cm",
   "Bank statement for the last three months",
   "Proof of employment, study or pension in English",
   "International travel insurance covering the stay",
   "Business owners: commercial register and tax card with certified translation"
  ],
  "note": "نؤكد متطلبات مونتينيجرو لحالتك قبل الدفع.",
  "cond_ar": "المصريون يحتاجون تأشيرة مسبقًا من البعثات الدبلوماسية لمونتينيجرو، أو من سفارة صربيا في القاهرة عند تعذر الوصول إلى بعثة مونتينيجرو. الاستثناء: من يحمل تأشيرة سارية من شنغن أو الولايات المتحدة أو بريطانيا أو أيرلندا، أو إقامة سارية في تلك الدول، يدخل ويبقى حتى 30 يومًا بشرط ألا تقل صلاحية التأشيرة عن مدة الإقامة. الإعفاء الجماعي برحلات الشارتر المنظمة انتهى في أكتوبر 2025.",
  "cond_en": "Egyptians need a visa in advance from a Montenegrin diplomatic or consular post, or from the Serbian embassy in Cairo where no Montenegrin mission is reachable. The exception: holders of a valid Schengen, US, UK or Irish visa or residence permit may enter and stay up to 30 days, provided the visa does not expire before the stay ends. The organised charter-group exemption ended in October 2025.",
  "src": "https://www.gov.me/en/diplomatic-missions/embassies-and-consulates-of-montenegro/egypt",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية 3.5×4.5 سم",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي لآخر 3 أشهر",
    true
   ],
   [
    "employment",
    "إثبات العمل أو الدراسة أو المعاش",
    true
   ],
   [
    "insurance",
    "تأمين سفر دولي",
    true
   ]
  ]
 },
 "Cambodia": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل",
   "صورة شخصية حديثة بخلفية بيضاء"
  ],
  "docs_en": [
   "Colour copy of the passport bio page, valid at least six months",
   "Recent personal photo on a white background"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية قبل السفر أو تأشيرة عند الوصول، والإقامة السياحية 30 يومًا. القائمة التفصيلية للمستندات تُؤكد من الجهة الرسمية عند التقديم، والمذكور أدناه ما يتقدم به العميل في كل الأحوال.",
  "cond_en": "An e-visa before travel or a visa on arrival, with a 30-day tourist stay. The detailed document list is confirmed with the official authority at application; what is listed below is what the client provides in every case.",
  "src": "https://www.evisa.gov.kh/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ]
  ]
 },
 "Cameroon": {
  "time": "",
  "docs": [
   "صورة ملوّنة ممسوحة لصفحة بيانات جواز السفر، ساري",
   "صورة شخصية حديثة بخلفية بيضاء",
   "كشف حساب بنكي حديث",
   "خطاب من جهة العمل يوضح الغرض من الرحلة (لرحلات العمل)"
  ],
  "docs_en": [
   "Scanned colour copy of the passport bio page, valid",
   "Recent personal photo on a white background",
   "Recent bank statement",
   "Employer letter stating the purpose of the trip (business travel)"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية تُطلب قبل السفر ولا تُمنح عند الوصول. التأشيرة قصيرة الإقامة سارية ستة أشهر، وتُرفع المستندات ممسوحة قبل الدفع، والرسوم غير قابلة للاسترداد. المستندات الداعمة الإضافية تُحدد حسب الغرض من الرحلة عند التقديم.",
  "cond_en": "An e-visa applied for before travel; it is not issued on arrival. The short-stay visa is valid for six months, the documents are uploaded as scans before payment, and the fee is non-refundable. Any additional supporting documents depend on the purpose of the trip and are set at application.",
  "src": "https://www.diplocam.cm/e-visa/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي حديث",
    false
   ],
   [
    "employment",
    "خطاب من جهة العمل (لرحلات العمل)",
    false
   ]
  ]
 },
 "Democratic Republic of the Congo": {
  "time": "المعالجة عادة 72 ساعة من استلام الطلب",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر",
   "صورة شخصية حديثة بخلفية بيضاء",
   "كشف حساب بنكي حديث",
   "خطاب من جهة العمل يوضح الغرض من الرحلة (لرحلات العمل)"
  ],
  "docs_en": [
   "Colour copy of the passport bio page",
   "Recent personal photo on a white background",
   "Recent bank statement",
   "Employer letter stating the purpose of the trip (business travel)"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية تُطلب قبل السفر. تُستخدم خلال ثلاثة أشهر من الإصدار، ويُمنح عند الوصول تصريح إقامة بالمطار لمدة سبعة أيام قابل للتمديد، ويُدفع رسمه عند الحدود. التأشيرة متاحة لمن لا يوجد لبلده تمثيل دبلوماسي للكونغو، ولرحلات العمل والسياحة. المعالجة عادة 72 ساعة، والرسوم غير قابلة للاسترداد.",
  "cond_en": "An e-visa applied for before travel. It must be used within three months of issue, and on arrival the airport visa is granted for seven days, extendable, with its own fee paid at the border. It is open to nationals of countries without a Congolese mission, and to business and tourism trips. Processing is usually 72 hours and the fee is non-refundable.",
  "src": "https://evisa.gouv.cd/helps/faqs",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي حديث",
    false
   ],
   [
    "employment",
    "خطاب من جهة العمل (لرحلات العمل)",
    false
   ]
  ]
 },
 "Morocco": {
  "time": "24 ساعة للتأشيرة المستعجلة و72 ساعة للعادية (أيام عمل)",
  "docs": [
   "صورة شخصية ملونة حديثة 35×45 مم وفق معايير ICAO ملتقطة خلال آخر ستة أشهر",
   "صورة ملوّنة واضحة لصفحة بيانات الجواز وصفحة الصلاحية، جواز عادي فقط",
   "كشف حساب بنكي حديث",
   "تأمين يشمل الإعادة الصحية",
   "لرحلات العمل: خطاب يوضح الغرض من الرحلة"
  ],
  "docs_en": [
   "Recent colour photo 35 x 45 mm to ICAO standards, taken within the last six months",
   "Clear colour copy of the passport identity and validity pages, ordinary passport only",
   "Recent bank statement",
   "Insurance covering health repatriation",
   "Business trips: a letter stating the purpose of the trip"
  ],
  "note": "",
  "cond_ar": "المصري المقيم في مصر غير مشمول بالتأشيرة الإلكترونية المغربية: القائمة الرسمية تشمل جنسيات محددة، والمقيمين في دول بعينها، وحاملي تأشيرة غير إلكترونية متعددة الدخول من دول محددة. لذلك يقدم المصري من سفارة المغرب في القاهرة. التأشيرة الإلكترونية، حيث تنطبق، سارية 180 يومًا بدخول واحد وإقامة لا تتجاوز 30 يومًا، للسياحة أو العمل، والجواز العادي فقط مقبول. عند الوصول يُطلب إثبات مالي لا يقل عن 70 يورو للفرد في اليوم وتأمين يشمل الإعادة الصحية.",
  "cond_en": "An Egyptian resident in Egypt is not covered by Morocco's e-visa: the official scheme covers listed nationalities, residents of listed countries, and holders of a multiple-entry non-electronic visa from listed countries. An Egyptian therefore applies at the Moroccan embassy in Cairo. Where the e-visa does apply, it is valid 180 days, single entry, with a stay not exceeding 30 days, for tourism or business, and only ordinary passports are accepted. At the border, proof of funds of at least EUR 70 per person per day and insurance covering health repatriation are required.",
  "src": "https://www.acces-maroc.ma/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات والصلاحية)",
    true
   ],
   [
    "photo",
    "صورة شخصية 35×45 مم",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي حديث",
    true
   ],
   [
    "insurance",
    "تأمين يشمل الإعادة الصحية",
    false
   ],
   [
    "employment",
    "خطاب الغرض من الرحلة (لرحلات العمل)",
    false
   ]
  ]
 },
 "Nigeria": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل وفيه صفحات فارغة",
   "صورة شخصية حديثة بحجم صورة الجواز",
   "كشف حساب بنكي لآخر 30 إلى 180 يومًا حسب نوع التأشيرة",
   "لرحلات العمل: خطاب دعوة من الشركة وشهادة تسجيل الشركة",
   "لمن هم دون 18 سنة: شهادة الميلاد وخطاب موافقة الوالدين"
  ],
  "docs_en": [
   "Colour copy of the passport bio page, valid at least six months with blank pages",
   "Recent passport-size personal photo",
   "Bank statement covering 30 to 180 days depending on the visa category",
   "Business travel: invitation letter and the company's registration certificate",
   "Under 18: birth certificate and parental consent letter"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية تُطلب قبل السفر ولا تُمنح عند الوصول. جواز السفر يجب أن يكون ساريًا ستة أشهر على الأقل وفيه صفحات فارغة. المعالجة والمدة حسب نوع التأشيرة، وقد تطلب الجهة مستندات إضافية بحسب الغرض من الرحلة.",
  "cond_en": "An e-visa applied for before travel; it is not issued on arrival. The passport must be valid for at least six months with blank pages. Processing and validity depend on the visa category, and the authority may ask for further documents according to the purpose of the trip.",
  "src": "https://immigration.gov.ng/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true
   ],
   [
    "photo",
    "صورة شخصية حديثة",
    true
   ],
   [
    "bank",
    "كشف حساب بنكي",
    true
   ],
   [
    "employment",
    "خطاب دعوة وشهادة تسجيل الشركة (لرحلات العمل)",
    false
   ],
   [
    "birth",
    "شهادة الميلاد وموافقة الوالدين (لمن هم دون 18)",
    false
   ]
  ]
 }
};;
window.keConfirm = () => confirm(LANG === 'en' ? "Egyptians are exempt from the Kenya eTA for stays up to 60 days. Continue only if you will stay longer than 60 days. Continue?" : "المصريون معفون من تصريح السفر الإلكتروني لكينيا للإقامة حتى 60 يومًا. تابع فقط إذا كنت ستقيم أكثر من 60 يومًا. هل تريد المتابعة؟");
const stripUrl = x => String(x == null ? '' : x).replace(/https?:\/\/\S+/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,،])/g, '$1').trim();
function vDest(en) {
  if (en === 'Iraq') return vVisas();
  const ncat = natCat(en);
  const _rl = (STATS && STATS.lists && STATS.lists[state.nat]) || {};
  if (!ncat && (_rl.req || []).some(r => r[0] === en)) return vVisas();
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
      ? (LANG === 'en' ? 'Visa-free for your nationality. No visa fee and no application through us.' + (en === 'Kenya' ? ' The exemption covers stays up to 60 days; a longer stay needs the eTA. Since 5 October 2026 inbound travellers also need travel health insurance.' : '') : 'الإعفاء من التأشيرة يشمل جنسيتك: لا توجد رسوم تأشيرة ولا تقديم من خلالنا.' + (en === 'Kenya' ? ' الإعفاء يشمل الإقامة حتى 60 يومًا، ومن يبقى مدة أطول يحتاج تصريح eTA. ومنذ 5 أكتوبر 2026 يُشترط تأمين صحي للسفر عند الدخول.' : ''))
      : (LANG === 'en' ? 'Visa on arrival for your nationality. It is issued at the border; no application through us.' : 'تأشيرة عند الوصول لجنسيتك، تُستخرج عند الوصول، ولا يوجد تقديم من خلالنا.');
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
  const tlist = tiersOf(en);
  const selT = tlist ? ((draft.en === en && draft.data.tier) ? (tlist.find(x => x.k === draft.data.tier) || defTier(en) || tlist[0]) : (defTier(en) || tlist[0])) : null;
  const shownPrice = selT ? ('$' + (selT.usd + MARGIN)) : priceStr(en);
  return `${topbar('تأشيرة ' + esc(info.ar), 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>تأشيرة ${esc(info.ar)}</h2></div>

    ${ke ? `<div class="note" style="border:2px solid #C9A961;background:#F6F0E1;color:#0A3D31;font-weight:700;margin-bottom:10px">${"المصري لا يحتاج تصريح eTA لكينيا حتى 60 يومًا"}</div>` : ''}${t != null ? `<div class="pricebox"><span>${ke ? "للإقامة أكثر من 60 يومًا فقط، شامل كل الرسوم" : 'شامل كل الرسوم'}</span><b>${shownPrice}</b></div>${fx(shownPrice)}${RETAIL_EGP[en] != null ? usdEq(RETAIL_EGP[en]) : (RETAIL_EGP_FROM[en] != null ? usdEq(RETAIL_EGP_FROM[en]) : '')}${RETAIL_EUR[en] != null ? `<div class="fxn" style="font-size:10.5px;color:#6B7F76;font-weight:400;margin-top:2px;line-height:1.5">${curLine({ eur: RETAIL_EUR[en] }) || (LANG === 'en' ? 'Or the equivalent in your currency at today\'s rate' : 'أو ما يعادلها بعملة بلدك بسعر صرف اليوم')}</div>` : ''}` : en === 'Bahrain' ? '' : (ZERO_FEE[en] && ZERO_FEE[en].includes(state.nat) ? `<div class="pricebox"><span>${LANG === 'en' ? 'No visa fee applies for your nationality' : 'لا توجد رسوم تأشيرة لهذه الجنسية'}</span></div>` : `<div class="pricebox"><span>يتأكد السعر قبل الدفع</span></div>`)}</div>
    ${tlist ? `<div class="card"><div class="sec-title" style="margin-top:0">${LANG === 'en' ? 'Visa duration' : 'مدة التأشيرة'}</div>${tlist.map(x => `<button type="button" data-tier="${x.k}" data-dest="${esc(en)}" style="display:flex;justify-content:space-between;align-items:center;width:100%;padding:12px 14px;margin:7px 0;border-radius:12px;border:2px solid ${selT && selT.k === x.k ? '#C9A961' : '#E3EFE8'};background:${selT && selT.k === x.k ? '#F6F0E1' : '#fff'};font:inherit;font-weight:700;color:#0A3D31;cursor:pointer"><span>${esc(tierName(x))}</span><span style="color:#0B4F3F">$${x.usd + MARGIN}</span></button>`).join('')}</div>` : ''}
    ${en === 'Bahrain' ? bahrainCard(1) : ''}
    ${DETAILS[en] && (DETAILS[en].cond_ar || DETAILS[en].cond_en) ? `<div class="note">${esc(stripUrl(LANG === 'en' ? (DETAILS[en].cond_en || DETAILS[en].cond_ar) : (DETAILS[en].cond_ar || DETAILS[en].cond_en)))}</div>` : ''}
    ${DETAILS[en] && !dDocs.length && !['Bhutan','Mauritania','Ghana'].includes(en) ? '' : DETAILS[en] ? `<div class="card"><div class="sec-title" style="margin-top:0">المستندات</div>${dDocs.length ? `<ul class="list">${dDocs.map(x => `<li>${esc(stripUrl(x))}</li>`).join('')}</ul>` : ''}${['Bhutan','Mauritania','Ghana'].includes(en) ? `<div class="small">${esc(stripUrl(DETAILS[en].note))}</div>` : ''}</div>` : `<div class="card"><div class="sec-title" style="margin-top:0">المستندات</div><ul class="list"><li>صورة جواز السفر (صفحة البيانات)</li><li>صورة شخصية حديثة بخلفية بيضاء</li></ul><div class="small">قد تُطلب مستندات إضافية حسب الوجهة، وسنبلغك بها بعد مراجعة طلبك.</div></div>`}
    ${['Singapore','Philippines','Thailand'].includes(en) ? `<div class="note">${en === 'Singapore' ? (LANG==='en'?'Filed through an authorised visa agent. Processing: 3-5 working days.':'يتم التقديم من خلال وكيل تأشيرات معتمد. المعالجة: 3-5 أيام عمل.') : en === 'Philippines' ? (LANG==='en'?'E-visa for Egyptian and Sudanese nationals through the Cairo mission, including permanent residents in Egypt. Other nationalities retain their current route. Single entry. Processing: 7-12 working days.':'تأشيرة إلكترونية للمصريين والسودانيين من خلال بعثة القاهرة، بما في ذلك المقيمون إقامة دائمة في مصر. باقي الجنسيات حسب مسارها الحالي. دخول واحد. المعالجة: 7-12 يوم عمل.') : (LANG==='en'?'Single-entry tourist e-visa, stay up to 60 days. Available through Cairo to Egyptian, Sudanese, Djibouti and Eritrean nationals, and other nationalities holding Egyptian residency. Proof of Egyptian residency is required for other nationalities.':'تأشيرة سياحية إلكترونية لدخول واحد وإقامة حتى 60 يومًا. متاحة من خلال القاهرة للمصريين والسودانيين وجيبوتي وإريتريا، وللجنسيات الأخرى الحاملة لإقامة مصرية. إثبات الإقامة المصرية مطلوب للجنسيات الأخرى.')}</div>` : ''}
    ${en === 'Turkey' && state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${en === 'Morocco' ? `<div class="note">${LANG === 'en' ? "The Morocco e-visa is open only to a fixed list of nationalities, and to residents holding a valid residence permit in the EU, USA, Canada, UK, Japan, Norway, New Zealand, UAE or Switzerland. An Egyptian resident in Egypt applies at the Moroccan embassy in Cairo. A trade-fair registration opens the event e-visa track (fee shown at payment)." : "التأشيرة الإلكترونية للمغرب متاحة لقائمة جنسيات محددة فقط، وللمقيمين إقامة سارية في الاتحاد الأوروبي أو أمريكا أو كندا أو بريطانيا أو اليابان أو النرويج أو نيوزيلندا أو الإمارات أو سويسرا. المصري المقيم في مصر يقدم من سفارة المغرب في القاهرة. تسجيلك في معرض تجاري يفتح لك مسار تأشيرة المعرض الإلكترونية (الرسوم تظهر عند الدفع)."}</div>` : ''}
    ${d.stay ? `<div class="muted" style="font-size:11.5px;font-weight:600;margin:9px 2px 12px">${LANG === 'en' ? 'Stay: ' + esc(d.stay_en || d.stayEn || d.stay) : 'مدة الإقامة: ' + esc(d.stay)}</div>` : ''}
    ${en === 'Serbia' ? `<div class="note">${LANG === 'en' ? 'Tourist visa only; work is not permitted. Approval or refusal is the embassy\'s decision alone, with no guarantee of a visa.' : 'تأشيرة سياحية فقط، والعمل غير مسموح بها. الموافقة أو الرفض قرار السفارة وحدها، ولا يوجد أي ضمان للحصول على التأشيرة.'}</div>` : ''}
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
    <div class="note">${tr('يُحدَّد سعر حجز الموعد حسب الدولة ونوع التأشيرة والمواعيد المتاحة، ولا يوجد سعر ثابت لأي سفارة. أرسل طلبك وسنبلغك بالسعر والموعد المتاح على واتساب.', 'The appointment price depends on the country, the visa type and the appointments available. There is no fixed price per embassy. Send your request and we tell you the price and the available slot on WhatsApp.')}</div>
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
    <label class="f"><span>${tr('رقم الواتساب (تُرسل إليه الدعوة) *', 'WhatsApp number (the invitation is sent here) *')}</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('البريد الإلكتروني (تُرسل إليه الدعوة) *', 'Email (the invitation is sent here) *')}</span><input class="in ltr" name="email" type="email" required></label>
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
  const keepTier = (tiersOf(en) || []).some(x => x.k === draft.data.tier) ? draft.data.tier : undefined;
  draft.kind = kind; draft.en = en;
  if (draft.key !== key) { Object.assign(draft, { key, step: 1, data: { nationality: state.nat, tier: keepTier }, files: {} }); }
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
      <label class="f"><span>رقم التواصل (اتصال واتساب) *</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.phone)}"></label>
      <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required value="${esc(d.email)}"></label>
      ${kind === 'dest' && tiersOf(en) ? `<label class="f"><span>مدة التأشيرة *</span><select class="in" name="tier" required>${tiersOf(en).map(x => `<option value="${x.k}" ${(d.tier || (defTier(en) || tiersOf(en)[0]).k) === x.k ? 'selected' : ''}>${tierName(x)} - $${x.usd + MARGIN}</option>`).join('')}</select></label>` : ''}
      ${kind === 'inves' ? `<label class="f"><span>نوع النشاط *</span><textarea class="in" name="activity" rows="3" required>${esc(d.activity)}</textarea></label><div class="note">يمكنك كتابة حتى 3 أنشطة (كل نشاط في سطر)</div>` : ''}
      <button class="bigbtn" type="submit">التالي</button></form>`;
  } else {
    body = `<form id="f2">${p.docs.map(([k, t, req, te]) => `<div class="upl"><div class="t"><span>${LANG === 'en' && te ? te : t}</span><span class="req ${req ? '' : 'opt'}">${req ? 'مطلوب' : 'اختياري'}</span></div>
      <input type="file" data-k="${k}" accept="image/*,application/pdf" ${k === 'passport' || k === 'photo' ? '' : ''}>
      <div class="ok" id="ok-${k}">${draft.files[k] ? '✓ ' + esc(draft.files[k].name) : ''}</div></div>`).join('')}
      <div class="small" style="margin-bottom:10px">الصور تُضغط تلقائيًا قبل الرفع. الملفات الأخرى بحد أقصى 8 ميجا.</div>
      <button class="bigbtn" type="submit" id="send">إرسال الطلب والانتقال للدفع</button>
      <button class="ghost" type="button" id="prev" style="margin-top:10px">رجوع للبيانات</button></form>`;
  }
  return `${topbar(p.title, p.ptext ? 'السعر: <bdi>' + p.ptext + '</bdi>' + (p.egp ? ' · ' + usdTxt(p.egp) : '') + (curLine(p) ? ' · ' + curLine(p) : '') + (kind === 'tour' ? ' (دعوة + تقديم)' : kind === 'inv' ? ' · مدة الإصدار: يوم عمل واحد' : '') : 'السعر يتأكد قبل الدفع')}
  <div class="screen">${bar}${kind === 'tour' ? `<div class="note">${LANG === 'en' ? 'The official embassy fee is paid separately and varies by nationality: EUR 35 for Egyptian nationals, EUR 20 to 80 for other nationalities. Processing takes 15 to 30 business days after payment.' : 'رسوم السفارة الرسمية تُدفع بشكل منفصل وتختلف حسب الجنسية: 35 يورو للمصريين، ومن 20 إلى 80 يورو لغيرهم. ومدة دراسة التأشيرة الإلكترونية من 15 إلى 30 يوم عمل بعد الدفع.'}</div>` : ''}${kind === 'tr45' ? `<div class="note">${ALB.tr45.sub}</div>` : ''}${kind === 'dest' && en === 'Kenya' && state.nat === 'مصري' ? `<div class="note" style="border:2px solid #C9A961;background:#F6F0E1;color:#0A3D31;font-weight:700;margin-bottom:10px">${"المصري لا يحتاج تصريح eTA لكينيا حتى 60 يومًا"}</div>` : ''}${body}</div>${nav('visas')}`;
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
const WARN_AR = 'لم يكتمل سداد الطلب ولم تكتمل أوراق الطلب. برجاء إتمام الأوراق وسداد رسوم التأشيرة. في حالة عدم السداد وإتمام باقي الأوراق سيتم إلغاء طلبك خلال 24 ساعة من تاريخ التقديم، ويمكنك تقديم طلب مرة أخرى حين إتمام باقي الأوراق.';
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
const WARN_MSG_AR = 'تحذير ١٢ ساعة — طلبك رقم (CODE) في انتظار سداد رسوم الطلب. أمامك ١٢ ساعة، ثم يتم إلغاء الطلب تلقائيًا.';
const WARN_MSG_EN = '12-hour warning: your request (CODE) is waiting for the order fee. You have 12 hours left; after that the request is cancelled automatically.';
const CANCEL_MSG_AR = 'تم إلغاء طلبك رقم (CODE) لعدم السداد. بإمكانك التقديم مرة أخرى عند انتهائك من إتمام أوراق التقديم للطلب المطلوب.';
const CANCEL_MSG_EN = 'Your request (CODE) was cancelled because it was not paid. You can apply again once you finish completing the documents for the requested application.';
const lifecycleMsg = (kind, code) => {
  const ar = kind === 'warn' ? WARN_MSG_AR : CANCEL_MSG_AR;
  const en = kind === 'warn' ? WARN_MSG_EN : CANCEL_MSG_EN;
  return (LANG === 'en' ? en : ar).split('(CODE)').join(code);
};
async function orderNotify(o, kind) {
  const body = lifecycleMsg(kind, o.code);
  const norm = x => String(x || '').replace(/\D/g, '');
  const phone = norm((o.applicant && o.applicant.phone) || o.phone);
  if (phone.length < 8) return false;
  try {
    const { data: ss } = await sb.from('chat_sessions').select('id,phone').limit(200);
    const matches = (ss || []).filter(x => {
      const p = norm(x.phone);
      if (p.length < 8) return false;
      if (p === phone) return true;
      const n = Math.min(p.length, phone.length);
      return n >= 10 && p.slice(-n) === phone.slice(-n);
    });
    if (matches.length !== 1) return false;
    const sess = matches[0];
    const { data: dup } = await sb.from('chat_messages').select('id').eq('session_id', sess.id).eq('body', body).limit(1);
    if (dup && dup.length) return true;
    const { error } = await sb.from('chat_messages').insert({ session_id: sess.id, sender: 'o', body });
    return !error;
  } catch (e) { return false; }
}
function warningNote(o) {
  return o.expired_warning ? `<div class="note" data-order-warning="true" style="border:2px solid #C9A961;background:#F6F0E1;color:#0A3D31;font-weight:700">${esc(warnText(o.code))}</div>` : '';
}

async function vPay(code) {
  const phone = ls.get('gm_orders', []).find(x => x.code === code)?.phone;
  if (!phone) return `${topbar('الدفع', '', { back: false })}<div class="screen"><div class="card">افتح صفحة تتبع الطلب وأدخل رقم الطلب ورقم موبايلك.<a class="bigbtn" style="margin-top:12px" href="#/track">تتبع الطلب</a></div></div>${nav('orders')}`;
  const { data: o, error } = await sb.rpc('get_order', { p_code: code, p_phone: phone });
  if (error || !o) return `${topbar('الدفع', '')}<div class="screen"><div class="card">تعذر تحميل الطلب.</div></div>${nav('orders')}`;
  return payView(o, phone);
}
function orderCur(o) {
  const s = String((o.applicant && o.applicant.price_text) || '');
  if (/EUR|€|يورو/.test(s)) return 'eur';
  if (/جنيه|EGP/.test(s)) return 'egp';
  if (RETAIL_EUR[o.destination_en] != null) return 'eur';
  return 'usd';
}
function amountOf(o) {
  const saved = o.applicant?.price_text;
  if (saved && /EUR|€/.test(saved)) return saved;
  if (RETAIL_EUR[o.destination_en] != null && !orderHasPaymentEvidence(o)) return RETAIL_EUR[o.destination_en] + ' EUR';
  if (o.price_usd != null) {
    const c = orderCur(o), n = Number(o.price_usd);
    return c === 'egp' ? n.toLocaleString('en') + ' جنيه' : c === 'eur' ? '€' + n.toLocaleString('en') : '$' + n.toLocaleString('en');
  }
  return o.applicant?.price_text || null;
}
function orderEgpNum(o) {
  if (orderCur(o) !== 'egp') return 0;
  const t = String((o.applicant && o.applicant.price_text) || '').replace(/,/g, '').replace(/[^\d.]/g, '');
  const n = Number(t) || Number(o.price_usd) || 0;
  return n > 0 ? n : 0;
}
function payView(o, phone) {
  o = orderForDisplay(o);
  if (o.order_status === 'محذوف') return `${topbar('طلب ' + o.code, esc(o.destination_ar || ''), {back:false})}<div class="screen"><div class="card"><b>${LANG==='en'?'Cancelled':'ملغي'}</b>${cancellationNote(o)}<div class="muted">${esc(o.code)}</div></div><a class="ghost" href="#/orders">${LANG==='en'?'Customer history':'سجل العميل'}</a></div>${nav('orders')}`;

  const amt = amountOf(o);
  const paid = o.payment_status === 'تمام', rej = o.payment_status === 'مرفوض';
  const method = state.method || o.pay_method || 'bank';
  const mdetail = method === 'card' ? '' : method === 'bank' ? `
      <div class="kv"><span class="k">البنك</span><span class="v">${PAY.bank.name}</span></div>
      <div class="kv"><span class="k">اسم الحساب</span><span class="v">${maskName(PAY.bank.holder)}</span></div>
      <div class="kv"><span class="k">IBAN</span><span class="v">${PAY.bank.iban}</span><button class="copy" data-copy="${PAY.bank.iban}">نسخ</button></div>
      <div class="kv"><span class="k">SWIFT</span><span class="v">${PAY.bank.swift}</span><button class="copy" data-copy="${PAY.bank.swift}">نسخ</button></div>`
    : `<div class="kv"><span class="k">${method === 'vodafone' ? 'رقم فودافون كاش' : 'رقم إنستا باي'}</span><span class="v">${PAY.number}</span><button class="copy" data-copy="${PAY.number}">نسخ</button></div>
       <div class="kv"><span class="k">الاسم</span><span class="v">${maskName(PAY.bank.holder)}</span></div>`;
  const status = `<div class="card"><div class="orow"><b>حالة الدفع</b><span class="badge b-${stCls(o.payment_status)}">${paid ? 'تم الدفع' : rej ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء (الإيصال قيد التحقق)' : 'بانتظار الدفع'}</span></div>
    ${o.owner_note ? `<div class="small" style="margin-top:8px">ملاحظة من جوميا: ${esc(o.owner_note)}</div>` : ''}${warningNote(o)}</div>`;
  const cardBlock = `<div class="card"><div class="sec-title" style="margin:0 0 8px">${LANG === 'en' ? 'Card payment' : 'الدفع بالبطاقة'}</div>
    <button class="bigbtn" id="paycard">${LANG === 'en' ? 'Pay by card now' : 'ادفع بالبطاقة الآن'}</button>
    <div class="small" style="margin-top:8px">${LANG === 'en' ? 'You go to a secure payment page. The order is confirmed automatically once the payment succeeds.' : 'سيتم تحويلك إلى صفحة دفع آمنة، وتُؤكَّد حالة الطلب تلقائيًا بعد نجاح الدفع.'}</div></div>`;
  let pay = '';
  if (amt == null) pay = `<div class="note">سنراجع طلبك ونحدد لك المبلغ النهائي هنا في التطبيق، ثم تقوم بالدفع.</div>`;
  else if (!paid) pay = `<div class="sec-title" style="margin-top:4px">اختر وسيلة الدفع</div>
    <div class="methods">
      <button class="method ${method === 'bank' ? 'on' : ''}" data-method="bank"><span class="ic">🏦</span>تحويل بنكي</button>
      <button class="method ${method === 'vodafone' ? 'on' : ''}" data-method="vodafone"><span class="ic">📱</span>فودافون كاش</button>
      <button class="method ${method === 'instapay' ? 'on' : ''}" data-method="instapay"><span class="ic">⚡</span>إنستا باي</button>${PAYMOB.enabled ? `<button class="method ${method === 'card' ? 'on' : ''}" data-method="card"><span class="ic">💳</span>${LANG === 'en' ? 'Card' : 'بطاقة بنكية'}</button>` : ''}</div>
    <div class="card"><div class="orow" style="margin-bottom:6px"><b>المبلغ المطلوب</b><span class="price" style="font-size:22px">${amt}</span></div>${fx(amt)}${mdetail}</div>
    ${method === 'card' ? cardBlock : `<div class="card"><div class="sec-title" style="margin:0 0 8px">ارفع إيصال التحويل</div>
      <div class="upl" style="margin:0"><input type="file" id="rcpt" accept="image/*,application/pdf"><div class="ok" id="rcpt-ok"></div></div>
      <button class="bigbtn" id="subrcpt" style="margin-top:12px" ${o.has_receipt ? '' : ''}>${o.has_receipt ? 'استبدال الإيصال' : 'إرسال الإيصال'}</button>
      <div class="small" style="margin-top:8px">بعد الإرسال تراجع جوميا التحويل وتؤكد الدفع. حالة الطلب تتغير فقط بعد التأكد.</div></div>`}`;
  else pay = `<div class="note green">تم تأكيد الدفع. شكرًا لك.</div>`;
  return `${topbar('دفع وتتبع', 'طلب رقم ' + o.code)}<div class="screen" data-code="${o.code}" data-phone="${esc(phone)}">
    <div class="steps-bar"><div class="on">١ بياناتك</div><div class="on">٢ المستندات</div><div class="on">٣ دفع وتتبع</div></div>
    <div class="card"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${esc(o.applicant?.product_title || '')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      <div class="kv" style="margin-top:8px"><span class="k">رقم الطلب (احتفظ به)</span><span class="v">${o.code}</span><button class="copy" data-copy="${o.code}">نسخ</button></div></div>
    ${status}${pay}
    ${contactBtns('بخصوص طلبي رقم ' + o.code + ' (' + ((o.applicant&&o.applicant.product_title)||o.destination_ar||o.destination_en||'خدمة') + ')')}
  </div>${nav('orders')}`;
}

/* ----- track / orders ----- */
/* Trip countries: add packages/photos/prices per country in TRIP_DATA (empty = empty state). */
const TRIP_COUNTRIES = [
  { id: 'albania', cc: 'al', ar: 'ألبانيا', en: 'Albania' },
  { id: 'serbia', cc: 'rs', ar: 'صربيا', en: 'Serbia' },
  { id: 'montenegro', cc: 'me', ar: 'الجبل الأسود', en: 'Montenegro' },
  { id: 'north-macedonia', cc: 'mk', ar: 'مقدونيا الشمالية', en: 'North Macedonia' },
  { id: 'kosovo', cc: 'xk', ar: 'كوسوفو', en: 'Kosovo' },
  { id: 'moldova', cc: 'md', ar: 'مولدوفا', en: 'Moldova' }
];
const TRIP_DATA = {}; /* id -> { photos: [], landmarks: [], hotels: [], packages: [{ title, price, ... }] } */
function vTripCountry(id) {
  const c = TRIP_COUNTRIES.find(x => x.id === id);
  if (!c) return vTrips();
  const tr = (ar, en) => (LANG === 'en' ? en : ar);
  const name = LANG === 'en' ? c.en : c.ar;
  const d = TRIP_DATA[id] || {};
  const has = d.packages && d.packages.length;
  return `${topbar(tr('رحلات ' + name, name + ' trips'), tr('الرحلات الكاملة', 'Full trips'))}
  <div class="screen">
    <div class="card" style="display:flex;align-items:center;gap:12px;background:#0B3B30;color:#fff"><img class="flag" alt="" src="${flagUrl(c.cc)}" style="width:52px;height:37px;object-fit:cover;border-radius:5px" onerror="this.style.visibility='hidden'"><div style="font-weight:800;font-size:18px">${name}</div></div>
    ${has ? '' : `<div class="card" style="text-align:center;padding:28px 14px"><div class="muted" style="font-size:14px;line-height:1.8">${tr('باقات ' + name + ' هتظهر هنا', name + ' packages will appear here')}</div></div>`}
    <a class="card" href="#/trips" style="display:block;width:100%;box-sizing:border-box;text-align:center;font-weight:700;color:#0B4F3F">${tr('رجوع للرحلات الكاملة', 'Back to full trips')}</a>
  </div>${nav('trips')}`;
}
function vTrips() {
  const tr = (ar, en) => (LANG === 'en' ? en : ar);
  return `${topbar(tr('الرحلات الكاملة', 'Full trips'), tr('باقات الرحلات التي نوفّرها', 'The trips we provide'))}
  <div class="screen">
    <div class="muted" style="font-size:13.5px;font-weight:700;margin:2px 2px 10px">${tr('اختر رحلتك من الدول الموجودة بالأسفل', 'Choose your trip from the countries below.')}</div>
    <div class="trip-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:4px">${TRIP_COUNTRIES.map(c => `<a href="#/trips/${c.id}" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:128px;padding:16px 10px;border-radius:18px;background:#0B3B30;color:#fff;text-decoration:none;box-shadow:0 2px 8px rgba(11,31,77,.18)"><img class="flag" alt="" src="${flagUrl(c.cc)}" style="width:48px;height:34px;object-fit:cover;border-radius:5px" onerror="this.style.visibility='hidden'"><span style="font-weight:800;font-size:15px;text-align:center">${LANG === 'en' ? c.en : c.ar}</span></a>`).join('')}</div>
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
    return `<a class="card" style="display:block" target="_blank" rel="noopener" href="${href}"><div class="orow"><div><div class="dname">${esc(FL_NAMES[r.airline] || r.airline)}</div><div class="muted">${fmtd(r.departure_at)} · ${r.transfers ? r.transfers + ' توقف' : 'مباشرة'} · ${dur(r.duration_to || r.duration)}</div></div><div style="text-align:left"><b style="color:#0B4F3F;font-size:16px">${Number(r.price).toLocaleString('en-US')} ج.م</b><div class="muted">احجز</div></div></div></a>`;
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
  return `${topbar('حجز طيران', 'قارن الأسعار واحجز من موقع شركة الطيران', { back: false })}<div class="screen"><div class="card" style="border:1.5px solid #0B4F3F"><b>اطلب حجز طيران</b><div class="muted" style="margin:4px 0 8px">املأ البيانات وسيصل طلبك إلى فريق الحجز على واتساب</div><form id="fbook">
    <label class="f"><span>مطار المغادرة *</span><input class="in" name="bfrom" list="fl-from" required value="القاهرة" placeholder="القاهرة"></label>
    <label class="f"><span>مطار الوصول *</span><input class="in" name="bto" list="fl-to" required placeholder="اختر الدولة أو اكتبها"></label>
    <label class="f"><span>تاريخ الذهاب *</span><input class="in" type="date" name="date" required></label>
    <label class="f"><span>تاريخ العودة (اختياري)</span><input class="in" type="date" name="return"></label>
    <label class="f"><span>رقم التواصل (اتصال واتساب) *</span><input class="in ltr" name="phone" required placeholder="01xxxxxxxxx"></label>
    ${dl('fl-from', FL_FROM)}${dl('fl-to', FL_TO)}
    <button class="bigbtn" type="submit">إرسال طلب الحجز على واتساب</button></form></div>
    ${res}</div>${nav('flights')}`;
}

/* ----- about ----- */
function vAbout() {
  return `${topbar('تفاصيل عننا', 'جوميا ترافيل', { back: false })}<div class="screen">
    <div class="card"><b>نبذة عن الشركة</b><ul class="list" style="margin-top:6px">
      <li>جوميا ترافيل تأسست عام 2021 (مسجلة رسميًا في أغسطس 2021)</li>
      <li>المقر الرئيسي: تيرانا، ألبانيا - Rruga e Barrikadave, Nr.2/3-N2</li>
      <li>رقم الترخيص (NUIS) : M12030013O</li>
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
      <li>نجمع فقط البيانات التي تُدخلها بنفسك في الطلبات: الاسم ورقم الموبايل والبريد الإلكتروني ومستندات السفر التي ترفعها.</li>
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
  return `<div class="cbtns"><a class="wabtn" href="${wa}" target="_blank" rel="noopener">تواصل معنا على واتساب</a><a class="wabtn" style="background:#C9A961;color:#0A3D31;margin-top:8px" href="mailto:info@gomiatravel.net">تواصل معنا عبر البريد</a><a class="wabtn" style="background:#0A3D31;color:#fff;margin-top:8px;cursor:pointer" href="#" data-chat="1">${ctr('خدمة العملاء', 'Customer Service')}</a></div>`;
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
const OWNER_EMAIL = 'gomiatraveltirana@gmail.com';
async function ownerSession() { try { const { data } = await sb.auth.getSession(); const u = data && data.session && data.session.user; if (!u || !u.email || String(u.email).toLowerCase() !== OWNER_EMAIL) return null; return data.session; } catch { return null; } }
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
  try { const res = await withDeadline(sb.from('site_overrides').select('key,value'), 3500, null); const data = res && res.data; OV = {}; (data || []).forEach(r => { OV[r.key] = r.value; }); } catch { OV = {}; }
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
  <div class="note">${tr('السعر هنا هو السعر النهائي الذي يظهر للعميل بالعملة المحددة لكل دولة. ويظهر التغيير على الموقع فورًا.', 'The price here is the final price the customer sees, in USD. Changes show on the site immediately.')}</div>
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
  const gone = new Set();
  for (const current of (rawData || [])) {
    if (orderArchived(current) || orderHasPaymentEvidence(current) || current.order_status === 'مرفوض') continue;
    const h = hoursOld(current);
    if (h >= 24) {
      await orderNotify(current, 'cancel');
      const { error: delErr } = await sb.from('orders').delete().eq('id', current.id);
      if (delErr) expiryFailures.push(current.code); else gone.add(current.id);
    } else if (h >= 12) {
      await orderNotify(current, 'warn');
    }
  }
  const data = (rawData || []).filter(o => !gone.has(o.id)).map(orderForDisplay);
  if (error) return `${topbar('الطلبات', '', { owner: true })}<div class="screen"><div class="note red">${esc(error.message)}</div><button class="ghost" data-logout>خروج</button></div>`;
  const f = state.ofilter || 'all';
  const act = data.filter(o => o.order_status !== 'محذوف');
  const rows = act.filter(o => f === 'all' || (f === 'verify' ? o.receipt_path && o.payment_status === 'تحت الإجراء' : (f === 'warn' ? !!o.expired_warning : (o.order_status === f && !o.expired_warning))));
  return `${topbar('الطلبات', '', { owner: true })}<div class="screen">
    <div class="chips">${[['all', 'الكل'], ['verify', 'إيصال للتحقق'], ['تحت الإجراء', 'تحت الإجراء'], ['تمام', 'تم الدفع'], ['مرفوض', 'مرفوض'], ['warn', 'تحذير ١٢ ساعة']].map(([k, t]) => `<button class="chip ${f === k ? 'on' : ''}" data-of="${k}">${t}</button>`).join('')}</div>
    
    <a class="card" style="display:block;font-weight:800" href="#/owner/chats">💬 ${LANG==='en'?'Direct chat':'الدردشة المباشرة'}</a>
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
      <a class="ghost" style="color:#0B4F3F;border-color:#0B4F3F" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}?text=${encodeURIComponent('تم تقديم طلبك، رقم طلبك: ' + o.code)}">أرسل تأكيد الطلب</a>
      ${o.payment_status !== 'تمام' ? `<a class="ghost" style="color:#C62828;border-color:#C62828" target="_blank" rel="noopener" href="https://wa.me/${String(a.phone || '').replace(/\D/g, '').replace(/^0/, '20')}?text=${encodeURIComponent(warnText(o.code))}">إرسال تنبيه ١٢ ساعة</a>` : ''}
    <div class="card"><b>المستندات</b>${docs.length ? docs.map(d => `<div style="margin-top:8px"><div class="muted">${esc(d.name)}</div>${d.url ? (isImg(d.path) ? `<a href="${d.url}" target="_blank" rel="noopener"><img class="imgprev" src="${d.url}"></a>` : `<a class="ghost" href="${d.url}" target="_blank" rel="noopener">فتح الملف</a>`) : ''}</div>`).join('') : '<div class="muted">لا توجد مستندات</div>'}</div>
    <div class="card"><b>الدفع</b>${kv('الوسيلة', { bank: 'تحويل بنكي', vodafone: 'فودافون كاش', instapay: 'إنستا باي' }[o.pay_method])}
      ${rurl ? (isImg(o.receipt_path) ? `<a href="${rurl}" target="_blank" rel="noopener"><img class="imgprev" src="${rurl}"></a>` : `<a class="ghost" href="${rurl}" target="_blank" rel="noopener">فتح الإيصال</a>`) : '<div class="note">العميل لم يرفع إيصال بعد</div>'}
      <label class="f" style="margin-top:12px"><span>${orderCur(o) === 'egp' ? (LANG === 'en' ? 'Amount in EGP' : 'المبلغ بالجنيه المصري') : orderCur(o) === 'eur' ? (LANG === 'en' ? 'Amount in EUR' : 'المبلغ باليورو') : (LANG === 'en' ? 'Amount in USD' : 'المبلغ بالدولار')} ${a.price_text ? (LANG === 'en' ? '(order at ' + esc(String(a.price_text).replace('جنيه', 'EGP').replace('يورو', 'EUR')) + ')' : '(الطلب بسعر ' + esc(a.price_text) + ')') : (LANG === 'en' ? '(order price is set here)' : '(سعر الطلب يتحدد من هنا)')}</span><input class="in ltr" id="price" type="number" step="0.01" value="${RETAIL_EUR[o.destination_en] != null ? '' : (o.price_usd ?? (orderEgpNum(o) || ''))}" ${RETAIL_EUR[o.destination_en] != null ? 'disabled' : ''}>${orderEgpNum(o) ? usdEq(orderEgpNum(o)) : ''}</label>
      <div class="muted">حالة الدفع</div>${seg('payment_status', o.payment_status)}
      <div class="small">لا تختار "تم الدفع" إلا بعد التأكد من وصول التحويل.</div></div>
    <div class="card"><b>حالة الطلب</b>${seg('order_status', o.order_status)}
      <label class="f"><span>ملاحظة تظهر للعميل</span><textarea class="in" id="onote" rows="2">${esc(o.owner_note || '')}</textarea></label>
      <button class="bigbtn" id="osave">حفظ</button></div>
    ${o.order_status === 'محذوف' ? `<div class="note">هذا الطلب في أرشيف المحذوفات. العميل لم يتم إخطاره.</div><button class="ghost" id="orestore" style="color:#0B4F3F;border-color:#0B4F3F">استعادة الطلب من الأرشيف</button><button class="ghost" id="odelp" data-paths="${esc(JSON.stringify([...(o.docs||[]).map(d=>d.path),o.receipt_path].filter(Boolean)))}" style="color:#C62828;border-color:#C62828;margin-top:8px">حذف نهائي من الأرشيف</button>` : `<button class="ghost" id="odel" style="color:#C62828;border-color:#C62828">حذف الطلب (نقل إلى أرشيف المحذوفات)</button>`}</div>`;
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
// One-time switch to Arabic as the default everywhere; after this the language toggle decides.
try { if (!ls.get('gm_lang_ar_default')) { LANG = 'ar'; ls.set('gm_lang', 'ar'); ls.set('gm_lang_ar_default', '1'); } } catch { }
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
  [/^([0-9]+) وجهة بجواز (.+)$/, m => m[1] + (m[1] === '1' ? ' destination for ' : ' destinations for ') + (I18N_ALL[m[2]] || m[2]) + ' passport'],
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
    let n; while ((n = w.nextNode())) { const pe = n.parentElement; if (!pe || skip.has(pe.tagName) || pe.closest('[data-notr]')) continue; nodes.push(n); }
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
    else if (a === 'trips') html = b ? vTripCountry(b) : vTrips();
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
  if (a !== 'owner') { try { const sess = await ownerSession(); if (sess && my === rendering) $app.insertAdjacentHTML('afterbegin', '<a href="#/owner/orders" style="display:block;background:#0B4F3F;color:#fff;text-align:center;padding:8px;font-weight:700;font-size:13px;position:sticky;top:0;z-index:50">لوحة المالك · العودة للطلبات</a>'); } catch { } }
  if (!['visas', 'dest'].includes(a) || true) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-nat],[data-copy],[data-method],[data-tier],[data-logout],[data-of],.seg button,#osave,#odel,#odelp,#orestore,#subrcpt,#paycard,#prev');
  if (!t) return;
  if (t.dataset.nat) { state.nat = t.dataset.nat; ls.set('gm_nat', state.nat); route(); }
  else if (t.dataset.tier) { draft.data.tier = t.dataset.tier; if (t.dataset.dest) draft.en = t.dataset.dest; route(); }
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
    if (!confirm('حذف الطلب نهائيًا؟ هيتشال من كل القوائم والأرشيف.')) return;
    const root = document.querySelector('[data-id]');
    const { error } = await sb.from('orders').update({ order_status: 'محذوف', updated_at: new Date().toISOString() }).eq('id', root.dataset.id);
    if (error) return toast('تعذر النقل: ' + error.message);
    toast('تم حذف الطلب'); location.hash = '#/owner/orders'; route();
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
  } else if (t.id === 'paycard') {
    const root = document.querySelector('[data-code]');
    if (!root) return;
    const old = t.textContent; t.disabled = true;
    t.textContent = LANG === 'en' ? 'Opening the payment page\u2026' : '\u062c\u0627\u0631\u064d \u0641\u062a\u062d \u0635\u0641\u062d\u0629 \u0627\u0644\u062f\u0641\u0639\u2026';
    try {
      const r = await fetch(PAYMOB.fnUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY }, body: JSON.stringify({ code: root.dataset.code, phone: root.dataset.phone }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j || !j.url) throw new Error(j && j.error ? j.error : (LANG === 'en' ? 'Could not start the card payment' : '\u062a\u0639\u0630\u0631 \u0628\u062f\u0621 \u0627\u0644\u062f\u0641\u0639 \u0628\u0627\u0644\u0628\u0637\u0627\u0642\u0629'));
      location.href = j.url;
    } catch (err) { toast(err.message); t.disabled = false; t.textContent = old; }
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
    if (missing.length) return toast('ارفع: ' + missing.map(m => m[1]).join(LANG === 'en' ? ', ' : '، '));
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
        applicant: { name: '', phone: fd.phone, emergency_phone: fd.emergency_phone || '', email: fd.email || '', notes: 'الدولة: ' + fd.country + ' | النوع: ' + fd.etype + ' | تاريخ السفر: ' + fd.travel_from + ' ← ' + fd.travel_to, travel_from: fd.travel_from, travel_to: fd.travel_to, product_title: 'دعوة ' + fd.etype + ' - ' + fd.country, price_text: '$' + EXH_USD }, docs };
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
/* Install banner: we take over Chrome's automatic prompt so the banner is ours, in Arabic, and dismissible. */
let GM_A2HS = null;
function gmShowA2HS() {
  if (document.getElementById('gm-a2hs') || ls.get('gm_a2hs_hide') === '1') return;
  const bar = document.createElement('div');
  bar.id = 'gm-a2hs'; bar.dir = 'rtl';
  bar.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:78px;z-index:9999;background:#0B4F3F;color:#fff;border-radius:14px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 6px 24px rgba(0,0,0,.28);font-family:inherit;font-size:13px');
  bar.innerHTML = '<span style="flex:1;line-height:1.45">ثبّت تطبيق جوميا ترافيل على جهازك للوصول الأسرع</span>'
    + '<button id="gm-a2hs-yes" style="background:#C9A961;color:#0B4F3F;border:0;border-radius:9px;padding:8px 12px;font-weight:800;font-family:inherit;font-size:13px">تثبيت</button>'
    + '<button id="gm-a2hs-no" aria-label="إغلاق" style="background:transparent;color:#fff;border:0;font-size:20px;line-height:1;padding:2px 6px">\u00d7</button>';
  document.body.appendChild(bar);
  document.getElementById('gm-a2hs-no').onclick = () => { ls.set('gm_a2hs_hide', '1'); bar.remove(); };
  document.getElementById('gm-a2hs-yes').onclick = () => { bar.remove(); try { if (GM_A2HS) { GM_A2HS.prompt(); GM_A2HS = null; } } catch { } };
}
window.addEventListener('beforeinstallprompt', (e) => { try { e.preventDefault(); } catch { } GM_A2HS = e; gmShowA2HS(); });
window.addEventListener('appinstalled', () => { const b = document.getElementById('gm-a2hs'); if (b) b.remove(); });

(async () => {
  const m = location.href.match(/[#&?]access_token=([^&]+)[^]*?refresh_token=([^&]+)/); const isRec = /type=recovery/.test(location.href);
  if (m && isRec) {
    try { const { error } = await sb.auth.setSession({ access_token: decodeURIComponent(m[1]), refresh_token: decodeURIComponent(m[2]) }); if (!error) { recoveryMode = true; history.replaceState(null, '', location.pathname + '#/owner'); } } catch (e) { }
  }
})().then(() => { try { route(); } catch (e) { } });
i18nInit(); LOAD_P = load(); LOAD_P.then(() => { DATA_READY = true; i18nRebuild(); route(); }).catch(e => { DATA_READY = true; const sp = document.getElementById('splash'); if (sp) sp.remove(); $app.innerHTML = `<div class="screen"><div class="note red">تعذر تحميل البيانات: ${esc(e.message)}<div style="margin-top:16px"><button onclick="location.reload()" style="background:#C9A961;color:#0B4F3F;border:0;padding:12px 20px;border-radius:8px;font:inherit;font-weight:700">إعادة المحاولة · Retry</button></div></div></div>`; });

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
  return list.map(m => `<div style="display:flex;justify-content:${m.sender === mine ? 'flex-end' : 'flex-start'};margin:4px 0"><div data-notr="1" style="max-width:80%;padding:7px 10px;border-radius:12px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word;${m.sender === mine ? 'background:#0A3D31;color:#fff' : 'background:#EDF4EF;color:#0A3D31'}">${esc(m.body)}<div style="font-size:10px;opacity:.6;margin-top:2px">${chatTime(m.at || m.created_at)}</div></div></div>`).join('');
}
function chatMount() {
  /* Live chat opens only from the support section. The floating button was removed at the owner's request. */
  const b = document.getElementById('chatfab'); if (b) b.remove();
  if (!document.getElementById('chatbox')) {
    const p = document.createElement('div'); p.id = 'chatbox';
    p.style.cssText = 'position:fixed;right:8px;bottom:calc(90px + env(safe-area-inset-bottom,0px));width:min(340px,calc(100vw - 16px));height:min(440px,62vh);z-index:61;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.4);display:none;flex-direction:column;overflow:hidden;color:#0A3D31';
    document.body.appendChild(p);
  }
  const box = document.getElementById('chatbox');
  if (box) box.style.display = CHAT.open ? 'flex' : 'none';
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
  const head = `<div style="background:#0A3D31;color:#fff;padding:10px 12px;display:flex;align-items:center;justify-content:space-between"><div><div style="font-weight:800;font-size:15px">${ctr('خدمة العملاء', 'Customer Service')}</div><div style="font-size:12px;color:#8FE0A8"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#2ECC71;margin-inline-end:5px"></span>${ctr('نحن متاحون الآن', 'We are available now')}</div></div><button type="button" data-chatclose="1" style="background:none;border:0;color:#fff;font-size:20px;cursor:pointer">×</button></div>`;
  if (!CHAT.sid) {
    p.innerHTML = head + `<form id="chatstart" style="padding:12px;display:flex;flex-direction:column;gap:8px;overflow:auto"><div style="font-size:13px">${ctr('اكتب رسالتك وهنرد عليك في أقرب وقت.', 'Write your message and we will reply as soon as possible.')}</div><input class="in" name="name" placeholder="${ctr('الاسم', 'Name')}" maxlength="60" required><input class="in ltr" name="phone" type="tel" placeholder="${ctr('رقم الواتساب (اختياري)', 'WhatsApp number (optional)')}" maxlength="30"><textarea class="in" name="msg" rows="3" placeholder="${ctr('رسالتك', 'Your message')}" maxlength="1000" required></textarea><button class="bigbtn" type="submit">${ctr('ابدأ الدردشة', 'Start chat')}</button></form>`;
  } else {
    p.innerHTML = head + `<div id="chatlist" style="flex:1;overflow:auto;padding:8px 10px"></div><form id="chatsend" style="display:flex;gap:6px;padding:8px;border-top:1px solid #E3EFE8"><input class="in" name="msg" placeholder="${ctr('اكتب رسالة', 'Type a message')}" maxlength="1000" autocomplete="off" required style="flex:1"><button class="bigbtn" type="submit" style="width:auto;padding:0 14px;margin:0">${ctr('إرسال', 'Send')}</button></form>`;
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
/* scroll restore 20261227 */;(function(){try{var K='gomia-scroll:';document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#/dest/"],a[href^="#/apply/"]');if(a){try{sessionStorage.setItem(K+location.hash,window.scrollY);sessionStorage.setItem('gomia-last-dest',a.getAttribute('href'));}catch(_){}}},true);function restore(){var y=null;try{y=sessionStorage.getItem(K+location.hash);}catch(_){}if(y!==null){var t=0;var iv=setInterval(function(){window.scrollTo(0,parseInt(y,10)||0);if(++t>8)clearInterval(iv);},80);}}window.addEventListener('hashchange',function(){setTimeout(restore,60);});}catch(_){}})();
/* schengen apply span 20261227 */document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-apply]");if(b){e.preventDefault();e.stopPropagation();location.hash=b.getAttribute("data-apply");}},true);
/* schengen visible apply 20261227 */;(function(){try{function add(){document.querySelectorAll('a[href="#/dest/Schengen"]').forEach(function(card){if(card.querySelector('[data-schengen-apply]'))return;var en=document.documentElement.lang==='en';var b=document.createElement('span');b.setAttribute('data-schengen-apply','1');b.setAttribute('data-apply','#/apply/dest/Schengen');b.textContent=(en?'\u2190 Apply for the visa here':'\u2192 قدم لطلب التأشيرة من هنا');b.style.cssText='flex:0 0 100px;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;border:1.5px solid #0B4F3F;border-radius:9px;padding:5px 3px;margin:0 2px;color:#0B4F3F;font-size:10px;font-weight:800;line-height:1.2;text-align:center;background:#F4FAF6;cursor:pointer';card.appendChild(b);});}add();window.addEventListener('hashchange',function(){setTimeout(add,80);});}catch(_){}})();
/* schengen visible apply v2 20261227 */;(function(){function add(){try{document.querySelectorAll('a[href="#/dest/Schengen"]').forEach(function(card){if(card.querySelector('[data-schengen-apply]'))return;var en=document.documentElement.lang==='en';var b=document.createElement('span');b.setAttribute('data-schengen-apply','1');b.setAttribute('data-apply','#/apply/dest/Schengen');b.textContent=(en?'Apply for the visa here':'قدم لطلب التأشيرة من هنا');b.style.cssText='flex:0 0 100px;min-width:0;display:flex;align-items:center;justify-content:center;border:1.5px solid #0B4F3F;border-radius:9px;padding:5px 3px;margin:0 2px;color:#0B4F3F;font-size:10px;font-weight:800;line-height:1.2;text-align:center;background:#F4FAF6;cursor:pointer';card.appendChild(b);});}catch(_){}}var _sn=0,_si=setInterval(function(){add();if(++_sn>12||document.querySelector("[data-schengen-apply]"))clearInterval(_si);},700);add();})();
/*form-action-row*/(function(){function fix(){document.querySelectorAll('button').forEach(function(b){if(!/(إرسال الطلب|Submit|Send application)/i.test(b.textContent))return;var row=b.parentElement;if(!row||row.dataset.tidyRow)return;row.dataset.tidyRow='1';row.style.cssText+=';display:flex;gap:8px;align-items:stretch;flex-wrap:nowrap;margin-bottom:calc(84px + env(safe-area-inset-bottom))';[].slice.call(row.children).forEach(function(c,i){c.style.cssText+=';flex:'+(i===0?'0 1 76px':'1 1 0')+';min-width:0;font-size:12px;line-height:1.35;padding:10px 8px;text-align:center;display:flex;align-items:center;justify-content:center'})})}var n=0,iv;function run(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},500)}addEventListener('hashchange',run);document.addEventListener('click',function(){setTimeout(run,300)},true);run()})();

/*malaysia-permit-fix*/(function(){function en(){return document.documentElement.lang==='en'||/Visas by nationality/.test(document.body.innerText||'')}function fix(){var E=en();document.querySelectorAll('a[href*="Malaysia"]').forEach(function(a){a.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=el.textContent;if(/Malaysia|ماليزيا/.test(t)&&t.length<60)el.textContent=E?'Malaysia entry permit':'تصريح دخول ماليزيا';else if(/(جنيه|EGP)/.test(t)&&/[0-9]/.test(t)&&t.length<80)el.textContent=E?'EGP 3,000':'3,000 جنيه';else if(/(تأشيرة|visa|eVisa)/i.test(t)&&t.length<140)el.textContent=E?'Required: passport photo and travel dates (from and to) only.':'المطلوب: صورة الجواز ومواعيد السفر من تاريخ إلى تاريخ فقط.'})});if(!/Malaysia/.test(location.hash))return;var app=document.getElementById('app')||document.body;app.querySelectorAll('h1,h2,.title,.dname').forEach(function(el){if(/Malaysia|ماليزيا/.test(el.textContent))el.textContent=E?'Malaysia entry permit':'تصريح دخول ماليزيا'});app.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=el.textContent;if(/(جنيه|EGP)/.test(t)&&/[0-9]/.test(t)&&t.length<90&&!/3,000/.test(t))el.textContent=t.replace(/[0-9][0-9,]*/,'3,000')});var files=[].slice.call(app.querySelectorAll('input[type=file]'));files.forEach(function(f,i){var box=f.closest('label,div');var txt=box?box.textContent:'';if(i>0&&!/جواز|passport/i.test(txt)){var wrap=f.closest('.doc,.upload,.field,label,div');if(wrap)wrap.style.display='none'}});app.querySelectorAll('li,.doc-item').forEach(function(el){var t=el.textContent;if(/(كشف حساب|صورة شخصية|bank|personal photo|إثبات عمل|شهادة تحركات|قيد عائلي)/i.test(t))el.style.display='none'});if(/apply/.test(location.hash)&&!document.getElementById('my-dates')){var dates=app.querySelectorAll('input[type=date]');if(dates.length<2){var d=document.createElement('div');d.id='my-dates';d.style.cssText='display:flex;gap:10px;margin:12px 0';d.innerHTML='<label style="flex:1">'+(E?'Travel from':'السفر من')+'<input type="date" required style="width:100%;padding:10px;border:1px solid #ccc;border-radius:10px"></label><label style="flex:1">'+(E?'Travel to':'السفر إلى')+'<input type="date" required style="width:100%;padding:10px;border:1px solid #ccc;border-radius:10px"></label>';var anchor=app.querySelector('input[type=file]');var host=anchor?anchor.closest('form,div'):app;if(host&&host.parentNode)host.parentNode.insertBefore(d,host.nextSibling);else app.appendChild(d)}}var note=document.getElementById('my-note');if(!note){note=document.createElement('p');note.id='my-note';note.textContent=E?'Required: passport photo and travel dates (from and to) only.':'المطلوب: صورة الجواز ومواعيد السفر من تاريخ إلى تاريخ فقط.';app.insertBefore(note,app.firstChild)}}var n=0,iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},600);addEventListener('hashchange',function(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},600)});fix()})();
/*malaysia-form-v2*/(function(){function fix(){if(!/Malaysia/.test(location.hash)||!/apply/.test(location.hash))return;var bad=/(كشف حساب|إثبات عمل|سجل تجاري|صورة شخصية|شهادة تحركات|قيد عائلي|إيصال|bank statement|proof of work|commercial register|personal photo|movement certificate|family record|receipt)/i;document.querySelectorAll('input[type=file]').forEach(function(f){var el=f;for(var i=0;i<5&&el;i++){if(bad.test(el.textContent||'')){el.remove();return}el=el.parentElement}});document.querySelectorAll('*').forEach(function(el){if(el.children.length===0&&bad.test(el.textContent||'')&&el.textContent.length<90){var b=el.closest('label,div');if(b&&b.querySelector('input[type=file]'))b.remove()}})}var n=0,iv;function run(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>25)clearInterval(iv)},500)}addEventListener('hashchange',run);document.addEventListener('click',function(){setTimeout(run,300)},true);run()})();
/*thailand-baht-equiv*/(function(){var MAP=[[/(مصري|Egypt)/i,'EGP','جنيه مصري','Egyptian pounds'],[/(يمني|Yemen)/i,'YER','ريال يمني','Yemeni rials'],[/(عراقي|Iraq)/i,'IQD','دينار عراقي','Iraqi dinars'],[/(سوري|Syria)/i,'SYP','ليرة سورية','Syrian pounds'],[/(لبناني|Lebanon)/i,'LBP','ليرة لبنانية','Lebanese pounds'],[/(فلسطيني|Palestin)/i,'ILS','شيكل','shekels'],[/(مغربي|Morocco)/i,'MAD','درهم مغربي','Moroccan dirhams'],[/(تونسي|Tunisia)/i,'TND','دينار تونسي','Tunisian dinars'],[/(جزائري|Algeria)/i,'DZD','دينار جزائري','Algerian dinars'],[/(سوداني|Sudan)/i,'SDG','جنيه سوداني','Sudanese pounds'],[/(ليبي|Libya)/i,'LYD','دينار ليبي','Libyan dinars'],[/(بنغلاديش|Bangladesh)/i,'BDT','تاكا','taka']];var rates=null,when='';function cur(){var s='';document.querySelectorAll('select').forEach(function(x){s+=' '+(x.value||'')+' '+(x.options[x.selectedIndex]?x.options[x.selectedIndex].text:'')});try{s+=' '+(localStorage.getItem('gomia-nat')||'')+' '+(localStorage.getItem('nat')||'')}catch(e){}for(var i=0;i<MAP.length;i++)if(MAP[i][0].test(s))return MAP[i];return MAP[0]}function fix(){if(!/Thailand/.test(location.hash)||!rates)return;var E=document.documentElement.lang==='en';var m=cur(),r=rates[m[1]];if(!r)return;var amt=Math.round(20000*r).toLocaleString('en-US');var txt=E?('Equivalent to approximately '+amt+' '+m[3]+' at the exchange rate ('+when+').'):('يعادل تقريبًا '+amt+' '+m[2]+' بسعر الصرف ('+when+').');var el=document.getElementById('thb-equiv');if(!el){el=document.createElement('p');el.id='thb-equiv';el.style.cssText='font-weight:700;margin:8px 0';var anchor=null;document.querySelectorAll('*').forEach(function(x){if(!anchor&&x.children.length===0&&/(20,000|20000)/.test(x.textContent)&&/(بات|baht|THB)/i.test(x.textContent))anchor=x});if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(el,anchor.nextSibling);else{var app=document.getElementById('app');if(app)app.appendChild(el)}}if(el.textContent!==txt)el.textContent=txt}fetch('https://open.er-api.com/v6/latest/THB').then(function(r){return r.json()}).then(function(j){rates=j.rates;when=(j.time_last_update_utc||'').slice(0,16);run()}).catch(function(){});var n=0,iv;function run(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},600)}addEventListener('hashchange',run);document.addEventListener('change',function(){setTimeout(run,300)},true);document.addEventListener('click',function(){setTimeout(run,300)},true)})();
/*remove-egypt-dest*/(function(){function fix(){document.querySelectorAll('a[href="#/dest/Egypt"],a[href="#/apply/dest/Egypt"]').forEach(function(a){a.remove()});var mon=document.querySelector('a[href="#/dest/Montenegro"]'),bra=document.querySelector('a[href="#/dest/Brazil"]');if(mon&&bra&&mon.parentNode===bra.parentNode&&mon.nextElementSibling!==bra)mon.parentNode.insertBefore(bra,mon.nextSibling)}var n=0,iv;function run(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},600)}addEventListener('hashchange',run);run()})();

;(function(){if(window.__gmRegSpace)return;window.__gmRegSpace=1;function fix(){try{var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){var v=n.nodeValue;if(v.indexOf('(NUIS) M12030013O')>-1)n.nodeValue=v.replace('(NUIS) M12030013O','(NUIS) M12030013O');else if(v.indexOf('NIPT M12030013O')>-1)n.nodeValue=v.replace('NIPT M12030013O','NIPT M12030013O');else if(/M12030013O/.test(v)&&n.parentElement){var p=n.parentElement.previousSibling;var t=p?(p.nodeType===3?p.nodeValue:(p.textContent||'')):'';if(/(\(NUIS\)|NIPT )$/.test(t.trim())&&p.parentNode)p.parentNode.insertBefore(document.createTextNode(' '),n.parentElement);}}}catch(e){}}fix();new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});})();

/* gm-night-20261231: named fixes, client papers only */
(function(){
  function isEn(){ try{ return /[?&]lang=en/.test(location.search) || document.documentElement.lang==='en' || (document.getElementById('langBtn')||{}).textContent.trim()==='عربي'; }catch(e){ return false; } }
  function fixText(){
    try{
      var en=isEn();
      var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); var n;
      while(n=w.nextNode()){
        var v=n.nodeValue; if(!v) continue; var o=v;
        v=v.replace(/NIPTM12030013O/g,'NIPT M12030013O').replace(/\(NUIS\)M12030013O/g,'(NUIS) M12030013O');
        if(en){
          v=v.replace(/هل معك Bank statement حديث؟/g,'Do you have a recent bank statement?')
             .replace(/هل معك كشف حساب حديث؟/g,'Do you have a recent bank statement?')
             .replace(/هل لديك كشف حساب[^؟]*؟/g,'Do you have a recent bank statement?');
        }
        if(v!==o) n.nodeValue=v;
      }
      document.querySelectorAll('span,bdi,b').forEach(function(el){ if(el.textContent.trim()==='M12030013O' && el.previousSibling && /(NIPT|\(NUIS\))$/.test((el.previousSibling.textContent||'').replace(/\s+$/,'')) && !/ $/.test(el.previousSibling.textContent||'')) el.parentNode.insertBefore(document.createTextNode(' '),el); });                 document.querySelectorAll('p,div,span,li,footer').forEach(function(el){ if(el.children.length===1 && /(NIPT|\(NUIS\))M12030013O/.test(el.textContent||'')){ var c=el.children[0]; if(c.textContent.trim()==='M12030013O') el.insertBefore(document.createTextNode(' '),c); } });
                /* Antigua: visa required, never visa-free (AR/EN), same price/papers */
      document.querySelectorAll('a,li,.card,div').forEach(function(el){
        var t=(el.textContent||'');
        if(t.length>320) return;
        if(!/Antigua and Barbuda|أنتيغوا/.test(t)) return;
        if(!/Visa-free|visa-free|بدون تأشيرة/.test(t)) return;
        var ww=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); var m;
        while(m=ww.nextNode()){
          if(/Visa-free|visa-free/.test(m.nodeValue)) m.nodeValue=m.nodeValue.replace(/Visa-free|visa-free/g,'E-visa required');
          if(m.nodeValue.indexOf('بدون تأشيرة')>=0) m.nodeValue=m.nodeValue.replace(/بدون تأشيرة/g,'تأشيرة إلكترونية مطلوبة');
        }
      });
      /* Bahrain: clear client-papers box, exact order, no company papers */
      var head=document.querySelector('h1,h2');
      var ht=head?(head.textContent||''):'';
      if(/Bahrain|البحرين/.test(ht) && /apply/.test(location.hash||'')){
        var items=en?['Passport photo (bio page)','Recent personal photo on a white background','Bank statement for the last 3 months']:['صورة جواز السفر (صفحة البيانات)','صورة شخصية حديثة بخلفية بيضاء','كشف حساب بنكي لآخر 3 شهور'];
        var box=document.querySelector('.gm-papers');
        if(!box){
          var f=document.querySelector('form')||document.getElementById('app');
          if(f){
            var d=document.createElement('div'); d.className='card gm-papers';
            d.innerHTML='<div class="sec-title" style="margin-top:0">'+(en?'Papers you provide':'الورق المطلوب منك')+'</div><ul class="gmp-list" style="margin:0;padding:0 18px;list-style:disc">'+items.map(function(x){return '<li style="margin:6px 0;line-height:1.6">'+x+'</li>';}).join('')+'</ul>';
            var lab=f.querySelector('label.f');
            if(lab) lab.insertAdjacentHTML('afterend',d.outerHTML); else f.insertAdjacentHTML('afterbegin',d.outerHTML);
          }
        } else {
          box.querySelectorAll('.small').forEach(function(s){ if(/Everything else|وكل ما عدا ذلك/.test(s.textContent||'')) s.remove(); });
          var lis=box.querySelectorAll('li');
          if(lis.length>=3){ lis[2].textContent=items[2]; }
        }
      }
    }catch(e){}
  }
  fixText();
  
  setInterval(fixText,1200);
})();

/* gm-night3-20261231 footer registration spacing */
(function(){ function f(){ try{ document.querySelectorAll('span,bdi,b').forEach(function(el){ if(el.textContent.trim()==='M12030013O' && el.parentNode && /(NIPT|\(NUIS\))M12030013O/.test(el.parentNode.textContent||'') && !el.dataset.gmSp){ el.dataset.gmSp='1'; el.parentNode.insertBefore(document.createTextNode(' '),el); } }); }catch(e){} } f(); setInterval(f,1200); })();

