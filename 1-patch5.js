
/* ===== Verified prices, 10 December 2026: Madagascar, Cambodia, Azerbaijan =====
   Owner's answers: Madagascar a single 91 price instead of a range, Cambodia an e-visa at 86 for
   Egyptians instead of a visa on arrival, Azerbaijan at 70. Each total is the official fee plus
   our 50: Madagascar 41 for a 16-30 day e-visa, Cambodia 36 for the official e-visa, Azerbaijan
   20 single-entry state fee, which the ministry's own fee table lists for Egypt. */
;(function () {
  var NATS12 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var REQ6 = ['Schengen', 'Montenegro', 'Kosovo', 'Saudi Arabia', 'Egypt', 'Azerbaijan'];
  var BUCKETS = ['free', 'voa', 'eta', 'evisa', 'req'];

  function rowOf(nat, en) {
    var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { return rows[i]; } }
    return null;
  }
  function moveTo(nat, en, ar, cc, to) {
    var L = (STATS && STATS.lists) ? STATS.lists[nat] : null;
    if (!L) { return; }
    BUCKETS.forEach(function (k) {
      if (Array.isArray(L[k])) { L[k] = L[k].filter(function (x) { return x[0] !== en; }); }
    });
    if (!Array.isArray(L[to])) { L[to] = []; }
    L[to].push([en, ar, cc]);
    if (STATS.stats && STATS.stats[nat]) {
      BUCKETS.forEach(function (k) { STATS.stats[nat][k] = (L[k] || []).length; });
    }
  }
  function fixPrices() {
    FEES.Madagascar = {
      usd: 41, total: 91,
      src: 'https://evisamada-mg.com/en/info/about',
      note: 'رسوم التأشيرة الإلكترونية الرسمية 41 دولارًا لتأشيرة 16-30 يومًا، وهي المدة التي نقدمها.',
      checked: '2026-12-10'
    };
    FEES.Cambodia = Object.assign({}, FEES.Cambodia || {}, {
      usd: 36, total: 86,
      src: 'https://recvn.mfaic.gov.kh/ConsularServices',
      note: 'رسوم التأشيرة الإلكترونية الرسمية 36 دولارًا (30 دولارًا رسم التأشيرة و6 دولارات خدمة المنصة) عبر وزارة الخارجية الكمبودية.',
      checked: '2026-12-10'
    });
    FEES.Azerbaijan = Object.assign({}, FEES.Azerbaijan || {}, {
      usd: 20, total: 70,
      src: 'https://mfa.gov.az/en/category/visa/state-fee',
      note: 'رسوم الدولة الرسمية لتأشيرة الدخول الواحد 20 دولارًا لجنسية مصر، وهي غير مستردة حسب وزارة خارجية أذربيجان. التأشيرة تُطلب من السفارة.',
      checked: '2026-12-10'
    });
    NATS12.forEach(function (nat) {
      moveTo(nat, 'Madagascar', 'مدغشقر', 'mg', 'evisa');
      var m = rowOf(nat, 'Madagascar');
      if (m) { m.st = 'تأشيرة إلكترونية'; }
    });
    moveTo('مصري', 'Cambodia', 'كمبوديا', 'kh', 'evisa');
    var c = rowOf('مصري', 'Cambodia');
    if (c) { c.st = 'تأشيرة إلكترونية'; }
  }

  var _prevBatch5 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prevBatch5.apply(this, arguments);
    try { fixPrices(); } catch (e) { console.error('verified prices', e); }
  };

  /* ---- destination page: an embassy visa that now has a known price ---- */
  var _vDest5 = vDest;
  vDest = function (en) {
    var html = _vDest5.apply(this, arguments);
    try {
      if (REQ6.indexOf(en) !== -1 && typeof html === 'string' && html.indexOf('ابحث عن دولة') !== -1) {
        var info = (CAT && CAT.dests && CAT.dests[en]) || { ar: en, cc: '' };
        var row = rowOf(state.nat, en);
        var note = row ? (LANG === 'en' ? (row.noteEn || row.note) : (row.note || row.noteEn)) : '';
        var pr = priceStr(en);
        var title = LANG === 'en' ? ('Visa for ' + en) : ('تأشيرة ' + info.ar);
        html = topbar(title, LANG === 'en' ? 'Requirements by nationality' : 'المتطلبات حسب الجنسية') + `
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>${esc(title)}</h2></div>
    <div class="pricebox"><span>${pr ? (LANG === 'en' ? 'All fees included' : 'شامل كل الرسوم') : (LANG === 'en' ? 'Applied for at the embassy' : 'تُطلب من السفارة')}</span><b>${pr ? esc(pr) : (LANG === 'en' ? 'No fixed price' : 'بدون سعر ثابت')}</b></div>
    ${note ? `<div class="note">${esc(note)}</div>` : ''}</div>
  <div class="card"><div class="small">${LANG === 'en' ? 'This visa is applied for at the embassy or the visa centre before travel. We check your requirements and confirm the papers and the fee before anything is paid.' : 'تُطلب هذه التأشيرة من السفارة أو مركز التأشيرات قبل السفر. نراجع متطلباتك، ونؤكد لك المستندات والرسوم قبل أي دفع.'}</div></div>
  <a class="bigbtn" href="#/support">${LANG === 'en' ? 'Ask about this visa' : 'اسأل عن هذه التأشيرة'}</a>
  <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'The embassy and the airline confirm the conditions at travel time.' : 'الشروط تُؤكدها السفارة وشركة الطيران وقت السفر.'}</div>
  </div>${nav('visas')}`;
      }
    } catch (e) { console.error('verified page 5', e); }
    return html;
  };

  /* ---- the visa list: the embassy section now carries the sixth destination ---- */
  vVisas = function () {
    const raw = state.q.trim();
    const q = raw.toLowerCase();
    const lists = STATS?.lists?.[state.nat] || {};
    const online = new Set(destList().map(d => d.en));
    const rowsOf = k => (k === 'evisa'
      ? [...(lists.evisa || []).map(r => ({ r, k: 'evisa' })), ...(lists.eta || []).map(r => ({ r, k: 'eta' }))]
      : (lists[k] || []).map(r => ({ r, k })));
    const rowsIn = k => { const all = rowsOf(k); return k === 'req' ? all.filter(x => REQ6.indexOf(x.r[0]) !== -1) : all; };
    const groups = LIST_CATS.concat(['req']).map(k => ({ k, rows: rowsIn(k).filter(x => !q || String(x.r[0]).toLowerCase().includes(q) || String(x.r[1]).includes(raw)) })).filter(g => g.rows.length);
    const total = groups.reduce((n, g) => n + g.rows.length, 0);
    return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    <div class="search">${I.search}<input id="q" placeholder="ابحث عن دولة" value="${esc(state.q)}" autocomplete="off"></div>
    ${q ? `<div class="sec-title">${total} وجهة بجواز ${esc(state.nat)}</div>` : ''}
    ${groups.map((g, i) => `${i ? '<div style="height:1px;background:#D5E5DB;margin:18px 0 2px"></div>' : ''}
      <div class="sec-title" style="margin-top:${i ? 14 : 2}px;display:flex;align-items:center;justify-content:space-between"><span>${catLabel(g.k)}</span><span class="muted" style="font-size:12px">${g.rows.length}</span></div>
      <div class="items" style="margin-bottom:4px">${g.rows.map(x => visaRow(x.r, online, x.k)).join('')}</div>${g.k === 'req' ? `<div class="small" style="margin:2px 2px 6px;line-height:1.65">${LANG === 'en' ? 'These visas are applied for at the embassy or the visa centre. No fixed price, and we confirm the papers and the price before anything is paid.' : 'هذه التأشيرات تُطلب من السفارة أو مركز التأشيرات. الرسوم الرسمية تختلف بحسب الجنسية، ونؤكد المستندات والسعر قبل أي دفع.'}</div>` : ''}`).join('')}
    <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'All prices include every fee' : 'الأسعار شاملة كل الرسوم'}</div>
  </div>${nav('visas')}`;
  };
})();
