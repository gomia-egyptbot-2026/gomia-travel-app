
/* ===== Verified rows, fourth pass, 10 December 2026: the destination page for an embassy visa.
   vDest sends every destination in the 'req' bucket back to the visa list, so an embassy visa
   never had a page of its own and the per-nationality note had nowhere to show. This pass gives
   the verified embassy destinations a real page: the flag, the heading, the note for the chosen
   nationality, and a way to ask about it. */
;(function () {
  var EMBASSY = ['Schengen', 'Montenegro', 'Kosovo', 'Saudi Arabia', 'Egypt'];

  function rowOf2(nat, en) {
    var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { return rows[i]; } }
    return null;
  }

  var _vDest3 = vDest;
  vDest = function (en) {
    var html = _vDest3.apply(this, arguments);
    try {
      if (EMBASSY.indexOf(en) !== -1 && typeof html === 'string' && html.indexOf('ابحث عن دولة') !== -1) {
        var info = (CAT && CAT.dests && CAT.dests[en]) || { ar: en, cc: '' };
        var row = rowOf2(state.nat, en);
        var note = row ? (LANG === 'en' ? (row.noteEn || row.note) : (row.note || row.noteEn)) : '';
        var title = LANG === 'en' ? ('Visa for ' + en) : ('تأشيرة ' + info.ar);
        html = topbar(title, LANG === 'en' ? 'Requirements by nationality' : 'المتطلبات حسب الجنسية') + `
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>${esc(title)}</h2></div>
    <div class="pricebox"><span>${LANG === 'en' ? 'Applied for at the embassy' : 'تُطلب من السفارة'}</span><b>${LANG === 'en' ? 'The official fee depends on your nationality' : 'الرسوم الرسمية تختلف بحسب الجنسية'}</b></div>
    ${note ? `<div class="note">${esc(note)}</div>` : ''}</div>
  <div class="card"><div class="small">${LANG === 'en' ? 'This visa is applied for at the embassy or the visa centre before travel. We check your requirements and confirm the papers and the fee before anything is paid.' : 'تُطلب هذه التأشيرة من السفارة أو مركز التأشيرات قبل السفر. نراجع متطلباتك، ونؤكد لك المستندات والرسوم قبل أي دفع.'}</div></div>
  <a class="bigbtn" href="#/support">${LANG === 'en' ? 'Ask about this visa' : 'اسأل عن هذه التأشيرة'}</a>
  <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'The embassy and the airline confirm the conditions at travel time.' : 'الشروط تُؤكدها السفارة وشركة الطيران وقت السفر.'}</div>
  </div>${nav('visas')}`;
      }
    } catch (e) { console.error('verified page 4', e); }
    return html;
  };
})();
