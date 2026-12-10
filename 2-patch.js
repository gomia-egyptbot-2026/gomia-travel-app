
/* ===== Verified catalogue rows, official sources checked 10 December 2026 =====
   Albania: MFA visa-regime table of 18.09.2024 plus the official e-visa portal.
   United Kingdom: gov.uk visitor visa national list.
   Turkey: Turkish MFA country-by-country visa information.
   Armenia: MFA who-needs-a-visa and invitation-only lists.
   Loaded as an override that runs at the end of the existing chain, so it wins over
   the earlier patches (applyArmenia in particular) without editing them. */
;(function () {
  var _prevBatch2 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prevBatch2.apply(this, arguments);
    try { applyVerifiedRows(); } catch (e) { console.error('verified rows', e); }
  };

  function setDest(en, ar, cc, region) {
    CAT.dests[en] = Object.assign({}, CAT.dests[en], { ar: ar, cc: cc, region: region });
  }
  function setRow(nat, en, st, stay, stayEn, cond, noteAr, noteEn) {
    var rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    var r = null;
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { r = rows[i]; break; } }
    if (!r) { r = { en: en }; rows.push(r); }
    r.st = st; r.stay = stay || ''; if (stayEn) { r.stay_en = stayEn; } r.cond = !!cond;
    if (noteAr) { r.note = noteAr; }
    if (noteEn) { r.noteEn = noteEn; }
  }
  function moveTo(nat, en, ar, cc, to) {
    var L = (STATS && STATS.lists) ? STATS.lists[nat] : null;
    if (!L) { return; }
    ['free', 'voa', 'eta', 'evisa', 'req'].forEach(function (k) {
      if (Array.isArray(L[k])) { L[k] = L[k].filter(function (x) { return x[0] !== en; }); }
    });
    if (!Array.isArray(L[to])) { L[to] = []; }
    L[to].push([en, ar, cc]);
    if (STATS.stats && STATS.stats[nat]) {
      ['free', 'voa', 'eta', 'evisa', 'req'].forEach(function (k) { STATS.stats[nat][k] = (L[k] || []).length; });
    }
  }
  function condText(en, arFn, enFn) {
    var base = DETAILS[en] || (DETAILS[en] = {});
    Object.defineProperty(base, 'cond_ar', { get: arFn, configurable: true });
    Object.defineProperty(base, 'cond_en', { get: enFn, configurable: true });
  }

  /* Arabic labels for every destination that has no catalogue entry, taken from the
     Arabic name already carried in the nationality lists. */
  function fillArabicNames() {
    Object.keys((STATS && STATS.lists) || {}).forEach(function (nat) {
      ['free', 'voa', 'eta', 'evisa', 'req'].forEach(function (k) {
        ((STATS.lists[nat] || {})[k] || []).forEach(function (r) {
          var en = r[0], ar = r[1];
          if (!en || !ar) { return; }
          if (CAT.dests[en]) { return; }
          if (!DEST_AR[en]) { DEST_AR[en] = ar; }
        });
      });
    });
    DEST_AR['United Kingdom'] = 'المملكة المتحدة';
    DEST_AR['Albania'] = 'ألبانيا';
  }

  function applyVerifiedRows() {
    fillArabicNames();

    /* --- Albania: short-stay (C) visa for all twelve nationalities --- */
    setDest('Albania', 'ألبانيا', 'al', 'أوروبا');
    var AL_MISSION_AR = {"مصري": "القاهرة", "يمني": "الرياض وأبوظبي", "عراقي": "أنقرة وإستنبول", "سوري": "القاهرة وإستنبول", "لبناني": "القاهرة وإستنبول", "فلسطيني": "أنقرة وإستنبول والقاهرة", "مغربي": "بوخارست وباريس", "تونسي": "القاهرة وإستنبول", "جزائري": "باريس", "سوداني": "القاهرة", "ليبي": "القاهرة وإستنبول", "بنغلاديش": "بكين"};
    var AL_MISSION_EN = {"مصري": "Cairo", "يمني": "Riyadh and Abu Dhabi", "عراقي": "Ankara and Istanbul", "سوري": "Cairo and Istanbul", "لبناني": "Cairo and Istanbul", "فلسطيني": "Ankara, Istanbul and Cairo", "مغربي": "Bucharest and Paris", "تونسي": "Cairo and Istanbul", "جزائري": "Paris", "سوداني": "Cairo", "ليبي": "Cairo and Istanbul", "بنغلاديش": "Beijing"};
    var AL_COND_AR = "تأشيرة قصيرة المدة (C) مطلوبة لجميع الجنسيات الاثنتي عشرة على الجواز العادي، والتقديم من بعثة ألبانيا المختصة بجنسيتك: {m}. تقييم الطلب يستغرق خمسة عشر يوم عمل على الأقل وقد يصل إلى ثلاثين يوم عمل، والرسوم غير قابلة للاسترداد. لا تُطلب التأشيرة من حاملي تأشيرة شنغن متعددة الدخول سارية ومستخدمة من قبل، أو تأشيرة أمريكا أو بريطانيا متعددة الدخول سارية، أو تصريح إقامة ساري في شنغن أو أمريكا أو بريطانيا، ولا من حاملي إقامة إماراتية لمدة عشر سنوات سارية لمدة سنة على الأقل من تاريخ الدخول. القرار للجهة المختصة وحدها، ولا يوجد ضمان للحصول على التأشيرة.";
    var AL_COND_EN = "A short-stay (C) visa is required for all twelve nationalities on an ordinary passport, applied for through the Albanian mission that covers your nationality: {m}. Assessment takes at least fifteen working days and can reach thirty, and the fee is non-refundable. The visa is not required from holders of a valid, previously used multiple-entry Schengen visa, a valid multiple-entry US or UK visa, or a valid residence permit in the Schengen area, the US or the UK, nor from holders of a ten-year UAE residence permit valid for at least one year from entry. The decision rests with the authority alone, with no guarantee of a visa.";
    var AL_NOTE_AR = "تأشيرة قصيرة المدة (C) مطلوبة على الجواز العادي. التقديم من بعثة ألبانيا في {m}.";
    var AL_NOTE_EN = "A short-stay (C) visa is required on an ordinary passport. Apply through the Albanian mission in {m}.";
    var AL_DOCS = ["صورة ملوّنة واضحة لصفحة بيانات جواز السفر", "صورة شخصية حديثة بخلفية بيضاء مقاس 47 × 36 مم"];
    var AL_DOCS_EN = ["A clear colour scan of the passport bio page", "A recent personal photograph on a white background, 47 x 36 mm"];
    var AL_NATS = ["مصري", "يمني", "عراقي", "سوري", "لبناني", "فلسطيني", "مغربي", "تونسي", "جزائري", "سوداني", "ليبي", "بنغلاديش"];
    AL_NATS.forEach(function (nat) {
      var mAr = AL_MISSION_AR[nat] || 'القاهرة', mEn = AL_MISSION_EN[nat] || 'Cairo';
      setRow(nat, 'Albania', 'تأشيرة قصيرة المدة (C)', '', '', false,
        AL_NOTE_AR.replace('{m}', mAr), AL_NOTE_EN.replace('{m}', mEn));
    });
    condText('Albania',
      function () { return AL_COND_AR.replace('{m}', AL_MISSION_AR[state.nat] || 'القاهرة'); },
      function () { return AL_COND_EN.replace('{m}', AL_MISSION_EN[state.nat] || 'Cairo'); });
    DETAILS['Albania'] = DETAILS['Albania'] || {};
    DETAILS['Albania'].docs = AL_DOCS;
    DETAILS['Albania'].docs_en = AL_DOCS_EN;
    DETAILS['Albania'].time = 'تقييم الطلب يستغرق خمسة عشر يوم عمل على الأقل وقد يصل إلى ثلاثين يوم عمل';

    /* --- United Kingdom: visitor visa for all twelve --- */
    setDest('United Kingdom', 'المملكة المتحدة', 'gb', 'أوروبا');
    var UK_AR = "تأشيرة الزيارة مطلوبة لجميع الجنسيات الاثنتي عشرة، وكلها على قائمة الجنسيات المُلزمة بتأشيرة الزيارة في قواعد الهجرة البريطانية. نتأكد من الرسوم والمستندات قبل أي دفع، والقرار للجهة المختصة وحدها.", UK_EN = "A visitor visa is required for all twelve nationalities, every one of them on the visitor visa national list in the UK immigration rules. We confirm the fees and the documents before anything is paid, and the decision rests with the authority alone.";
    ["مصري", "يمني", "عراقي", "سوري", "لبناني", "فلسطيني", "مغربي", "تونسي", "جزائري", "سوداني", "ليبي", "بنغلاديش"].forEach(function (nat) {
      setRow(nat, 'United Kingdom', 'تأشيرة زيارة مطلوبة', '', '', false, UK_AR, UK_EN);
    });
    condText('United Kingdom', function () { return UK_AR; }, function () { return UK_EN; });

    /* --- Turkey: the rule differs by nationality --- */
    var TR = {"مصري": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "تأشيرة مطلوبة. التأشيرة الإلكترونية متاحة لمن هم تحت 15 أو فوق 45 دون شروط إضافية، ولمن هم بين 15 و45 ممن يحملون تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا ويسافرون على الخطوط التركية أو AJet أو بيغاسوس أو مصر للطيران أو إير كايرو: ثلاثون يومًا بدخول واحد.", "en": "Visa required. An e-visa is available to those under 15 or over 45 with no extra condition, and to those aged 15-45 holding a valid Schengen, US, UK or Irish visa or residence permit and flying Turkish Airlines, AJet, Pegasus, Egypt Air or Air Cairo: thirty days, single entry."}, "يمني": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "تأشيرة مطلوبة. التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا: شهر واحد بدخول واحد.", "en": "Visa required. The e-visa is available only to holders of a valid Schengen, US, UK or Irish visa or residence permit: one month, single entry."}, "عراقي": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "بدون تأشيرة لمن هم تحت 15 أو فوق 50، وتأشيرة مطلوبة بين 15 و50. التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا.", "en": "Visa-free under 15 or over 50; visa required between 15 and 50. The e-visa is available only to holders of a valid Schengen, US, UK or Irish visa or residence permit."}, "سوري": {"st": "تأشيرة مطلوبة", "stay": "", "cond": false, "ar": "تأشيرة مطلوبة، ولا يوجد مسار تأشيرة إلكترونية.", "en": "Visa required; there is no e-visa route."}, "لبناني": {"st": "بدون تأشيرة", "stay": "90 يوم", "cond": false, "ar": "بدون تأشيرة للسياحة حتى 90 يومًا خلال ستة أشهر.", "en": "Visa-free for tourism up to 90 days within six months."}, "فلسطيني": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "تأشيرة مطلوبة. التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا: ثلاثون يومًا.", "en": "Visa required. The e-visa is available only to holders of a valid Schengen, US, UK or Irish visa or residence permit: thirty days."}, "مغربي": {"st": "بدون تأشيرة", "stay": "90 يوم", "cond": false, "ar": "بدون تأشيرة حتى 90 يومًا.", "en": "Visa-free up to 90 days."}, "تونسي": {"st": "بدون تأشيرة", "stay": "90 يوم", "cond": false, "ar": "بدون تأشيرة حتى 90 يومًا.", "en": "Visa-free up to 90 days."}, "جزائري": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "بدون تأشيرة لمن هم تحت 15 أو فوق 50، وتأشيرة مطلوبة بين 15 و50. التأشيرة الإلكترونية متاحة لمن هم بين 15 و18 أو بين 35 و50 ممن يحملون تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا.", "en": "Visa-free under 15 or over 50; visa required between 15 and 50. The e-visa is available to those aged 15-18 or 35-50 holding a valid Schengen, US, UK or Irish visa or residence permit."}, "سوداني": {"st": "تأشيرة مطلوبة", "stay": "", "cond": false, "ar": "تأشيرة مطلوبة.", "en": "Visa required."}, "ليبي": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "بدون تأشيرة لمن هم تحت 16 أو فوق 45، وتأشيرة مطلوبة بين 16 و45. التأشيرة الإلكترونية متاحة لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا.", "en": "Visa-free under 16 or over 45; visa required between 16 and 45. The e-visa is available to holders of a valid Schengen, US, UK or Irish visa or residence permit."}, "بنغلاديش": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "تأشيرة مطلوبة. التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا.", "en": "Visa required. The e-visa is available only to holders of a valid Schengen, US, UK or Irish visa or residence permit."}};
    ["مصري", "يمني", "عراقي", "سوري", "لبناني", "فلسطيني", "مغربي", "تونسي", "جزائري", "سوداني", "ليبي", "بنغلاديش"].forEach(function (nat) {
      var t = TR[nat];
      if (!t) { return; }
      setRow(nat, 'Turkey', t.st, t.stay, '', t.cond, t.ar, t.en);
    });
    condText('Turkey',
      function () { var t = TR[state.nat]; return t ? t.ar : ''; },
      function () { var t = TR[state.nat]; return t ? t.en : ''; });
    DETAILS['Turkey'] = DETAILS['Turkey'] || {};
    if (!DETAILS['Turkey'].docs) { DETAILS['Turkey'].docs = ["صورة ملوّنة واضحة لصفحة بيانات جواز السفر", "صورة شخصية حديثة بخلفية بيضاء"]; }
    if (!DETAILS['Turkey'].docs_en) { DETAILS['Turkey'].docs_en = ["A clear colour scan of the passport bio page", "A recent personal photograph on a white background"]; }

    /* --- Armenia: six nationalities apply at the embassy only, with an invitation --- */
    var AM_AR = "التقديم من سفارة أرمينيا فقط، وبدعوة رسمية. لا يوجد مسار تأشيرة إلكترونية لهذه الجنسية.", AM_EN = "Application at the Armenian embassy only, and with an official invitation. There is no e-visa route for this nationality.", AM_SIX = ["بنغلاديش", "ليبي", "فلسطيني", "سوداني", "سوري", "يمني"];
    AM_SIX.forEach(function (nat) {
      setRow(nat, 'Armenia', 'تأشيرة من السفارة بدعوة رسمية', '', '', true, AM_AR, AM_EN);
      moveTo(nat, 'Armenia', 'أرمينيا', 'am', 'req');
    });

  }
})();
