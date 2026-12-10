
/* ===== Madagascar, 10 December 2026: the single 91 price is the 16-30 day e-visa, so the card
   must state that stay. The catalogue row still carried the 90-day stay from the old tiered
   card, which at 91 would sell a 90-day visa at the 30-day fee. */
;(function () {
  var NATS12 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var _prev6 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prev6.apply(this, arguments);
    try {
      NATS12.forEach(function (nat) {
        var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
        for (var i = 0; i < rows.length; i++) {
          if (rows[i].en === 'Madagascar') { rows[i].stay = 'حتى 30 يومًا'; rows[i].stay_en = 'up to 30 days'; }
        }
      });
    } catch (e) { console.error('madagascar stay', e); }
  };
})();
