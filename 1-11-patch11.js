
/* ===== Madagascar corrected against the portal's own bands, 10 December 2026 =====
   evisamada-mg.com: 16-30 days 41 USD, 31-60 days 47 USD; any traveller may apply online for a
   stay of less than 60 days; a longer stay is extended in Madagascar's Immigration office, which
   we do not sell. So two lines only: 91 for up to 30 days and 97 for 31 to 60 days, no 90-day
   option and no 109 or 159 figure anywhere. */
;(function () {
  var NATS12 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var _prev11 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prev11.apply(this, arguments);
    try {
      FEES.Madagascar = {
        usd: 41, total: 91, def: '30',
        tiers: [
          { k: '30', ar: 'حتى 30 يومًا', en: 'up to 30 days', usd: 41 },
          { k: '60', ar: 'من 31 إلى 60 يومًا', en: '31 to 60 days', usd: 47 }
        ],
        src: 'https://evisamada-mg.com/en/info/about',
        note: 'الرسم الرسمي 41 دولارًا لإقامة حتى 30 يومًا، و47 دولارًا لإقامة من 31 إلى 60 يومًا. تأشيرة سياحية إلكترونية بدخول واحد، تُصدر خلال 72 ساعة من التحقق، وأي إقامة تتجاوز 60 يومًا تُمدد داخل مدغشقر ولا نبيعها.',
        checked: '2026-12-10'
      };
      NATS12.forEach(function (nat) {
        var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
        for (var i = 0; i < rows.length; i++) {
          if (rows[i].en === 'Madagascar') {
            rows[i].st = 'تأشيرة إلكترونية';
            rows[i].stay = 'حتى 30 يومًا بـ 91 دولارًا، أو من 31 إلى 60 يومًا بـ 97 دولارًا';
            rows[i].stay_en = 'up to 30 days for $91, or 31 to 60 days for $97';
            rows[i].cond = false;
          }
        }
      });
    } catch (e) { console.error('madagascar bands', e); }
  };
})();
