
/* ===== Verified rows, third pass, 10 December 2026: placement into the list that renders,
   and the visa-holder note on each destination page.
   The visa list renders the e-visa and ETA buckets only (LIST_PAID_ONLY, owner request
   2026-12-07), so a row placed in 'req' never appears there. Qatar and the UAE were e-visa
   rows before the second pass moved them to 'req', which is why they left the list. This pass
   puts them back in the e-visa bucket, and renders one separate "visa required" section
   holding only the destinations verified in this round, so the embassy rows are findable
   without turning the page back into a list of every embassy visa in the catalogue. */
;(function () {
  var NATS12 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var REQ_SHOWN = ['Schengen', 'Montenegro', 'Kosovo', 'Saudi Arabia', 'Egypt'];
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
  function fixPlacement() {
    NATS12.forEach(function (nat) {
      moveTo(nat, 'Qatar', 'قطر', 'qa', nat === 'لبناني' ? 'free' : 'evisa');
      var q = rowOf(nat, 'Qatar');
      if (q) { q.st = nat === 'لبناني' ? 'بدون تأشيرة' : 'تأشيرة إلكترونية'; }
      moveTo(nat, 'United Arab Emirates', 'الإمارات العربية المتحدة', 'ae', 'evisa');
      var u = rowOf(nat, 'United Arab Emirates');
      if (u) { u.st = 'تأشيرة إلكترونية'; }
      moveTo(nat, 'Egypt', 'مصر', 'eg', nat === 'مصري' ? 'free' : 'req');
    });
  }

  var _prevBatch = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prevBatch.apply(this, arguments);
    try { fixPlacement(); } catch (e) { console.error('verified placement 3', e); }
  };

  /* ---- destination pages: the note on the two e-visa pages that render DETAILS ---- */
  var QA_AR = "تأشيرة حيا مطلوبة. ومسار التأشيرة مع موافقة إلكترونية (A3) متاح لحاملي تأشيرة أو إقامة سارية من أمريكا أو بريطانيا أو كندا أو شنغن أو أستراليا أو نيوزيلندا، ويجب أن تكون سارية عند إصدار التأشيرة. وللمقيمين في دول الخليج مسار تأشيرة المقيم الخليجي (A2). وشرط حجز فندق عبر Discover Qatar مطلوب لهذه الجنسية قبل السفر، وهو شرط إضافي ولا يعني الحصول على تأشيرة عند الوصول.";
  var QA_EN = "A Hayya visa is required. The visa with ETA route (A3) is open to holders of a valid US, UK, Canadian, Schengen, Australian or New Zealand visa or residency, and that visa must still be valid when the e-visa is issued. GCC residents have the GCC Resident Visa route (A2). A hotel booking through Discover Qatar is required for this nationality before travel; it is an extra condition and does not mean a visa on arrival.";
  var AE_AR = "تأشيرة مطلوبة لجميع الجنسيات الاثنتي عشرة على الجواز العادي، ويُقدَّم الطلب إلكترونيًا قبل السفر.";
  var AE_EN = "A visa is required for all twelve nationalities on an ordinary passport, applied for online before travel.";
  try {
    DETAILS['Qatar'] = Object.assign({}, DETAILS['Qatar'] || {}, { cond_ar: QA_AR, cond_en: QA_EN });
    DETAILS['United Arab Emirates'] = Object.assign({}, DETAILS['United Arab Emirates'] || {}, { cond_ar: AE_AR, cond_en: AE_EN });
  } catch (e) { console.error('verified page notes 3', e); }

  /* ---- destination page for an embassy visa: show that nationality's own note ---- */
  var _vDestOrig = vDest;
  vDest = function (en) {
    var html = _vDestOrig.apply(this, arguments);
    try {
      if (html && (html.indexOf('تُطلب من السفارة') !== -1 || html.indexOf('Applied for at the embassy') !== -1)) {
        var row = rowOf(state.nat, en);
        var note = row ? (LANG === 'en' ? (row.noteEn || row.note) : (row.note || row.noteEn)) : '';
        if (note) { html = html.replace('<div class="note">', '<div class="note">' + esc(note) + '<br><br>'); }
      }
    } catch (e) { console.error('verified page note 3', e); }
    return html;
  };

  /* ---- the visa list: one extra section for the verified embassy rows ---- */
  vVisas = function () {
    const raw = state.q.trim();
    const q = raw.toLowerCase();
    const lists = STATS?.lists?.[state.nat] || {};
    const online = new Set(destList().map(d => d.en));
    const rowsOf = k => (k === 'evisa'
      ? [...(lists.evisa || []).map(r => ({ r, k: 'evisa' })), ...(lists.eta || []).map(r => ({ r, k: 'eta' }))]
      : (lists[k] || []).map(r => ({ r, k })));
    const rowsIn = k => { const all = rowsOf(k); return k === 'req' ? all.filter(x => REQ_SHOWN.indexOf(x.r[0]) !== -1) : all; };
    const groups = LIST_CATS.concat(['req']).map(k => ({ k, rows: rowsIn(k).filter(x => !q || String(x.r[0]).toLowerCase().includes(q) || String(x.r[1]).includes(raw)) })).filter(g => g.rows.length);
    const total = groups.reduce((n, g) => n + g.rows.length, 0);
    return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    <div class="search">${I.search}<input id="q" placeholder="ابحث عن دولة" value="${esc(state.q)}" autocomplete="off"></div>
    ${q ? `<div class="sec-title">${total} وجهة بجواز ${esc(state.nat)}</div>` : ''}
    ${groups.map((g, i) => `${i ? '<div style="height:1px;background:#D5E5DB;margin:18px 0 2px"></div>' : ''}
      <div class="sec-title" style="margin-top:${i ? 14 : 2}px;display:flex;align-items:center;justify-content:space-between"><span>${catLabel(g.k)}</span><span class="muted" style="font-size:12px">${g.rows.length}</span></div>
      <div class="items" style="margin-bottom:4px">${g.rows.map(x => visaRow(x.r, online, x.k)).join('')}</div>${g.k === 'req' ? `<div class="small" style="margin:2px 2px 6px;line-height:1.65">${LANG === 'en' ? 'These visas are applied for at the embassy or the visa centre. The official fee depends on your nationality, and we confirm the papers and the price before anything is paid.' : 'هذه التأشيرات تُطلب من السفارة أو مركز التأشيرات. الرسوم الرسمية تختلف بحسب الجنسية، ونؤكد المستندات والسعر قبل أي دفع.'}</div>` : ''}`).join('')}
    <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'All prices include every fee' : 'الأسعار شاملة كل الرسوم'}</div>
  </div>${nav('visas')}`;
  };
})();
