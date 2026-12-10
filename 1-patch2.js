
/* ===== Verified catalogue rows, second round, official sources read 10 December 2026 =====
   Schengen: Regulation (EU) 2018/1806 Annex I. UAE: mofa.gov.ae country list.
   Montenegro: Uredba o viznom rezimu, 26.10.2026, Art. 1, 4 and 5.
   Kosovo: ambasadat.net/visas. Saudi Arabia: visa.visitsaudi.com plus the Visit Saudi FAQ.
   Qatar: portal.moi.gov.qa on-arrival lists, Hayya FAQ, Qatar Tourism.
   Egypt: moi.gov.eg pages plus the visa2egypt.gov.qa FAQ. No Iraq e-visa row: two official
   pages disagree, so the conflict is left open rather than published. */
;(function () {
  var _prevVerified = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prevVerified.apply(this, arguments);
    try { applyVerifiedRows2(); } catch (e) { console.error('verified rows 2', e); }
  };

  function setDest(en, ar, cc, region) {
    CAT.dests[en] = Object.assign({}, CAT.dests[en], { ar: ar, cc: cc, region: region });
  }
  function setRow(nat, en, st, stay, cond, noteAr, noteEn) {
    var rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    var r = null;
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { r = rows[i]; break; } }
    if (!r) { r = { en: en }; rows.push(r); }
    r.st = st; r.stay = stay || ''; r.cond = !!cond;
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
  function allNats(fn) { ["مصري", "يمني", "عراقي", "سوري", "لبناني", "فلسطيني", "مغربي", "تونسي", "جزائري", "سوداني", "ليبي", "بنغلاديش"].forEach(fn); }

  function applyVerifiedRows2() {

    setDest("Schengen", "منطقة شنغن", "eu", "أوروبا");
    var N_Schengen = "تأشيرة شنغن مطلوبة: جميع الجنسيات الاثنتي عشرة مدرجة في الملحق الأول من لائحة الاتحاد الأوروبي، ولم يُقرأ أي إعفاء بتأشيرة أو إقامة أخرى على المصدر الرسمي.", E_Schengen = "A Schengen visa is required: all twelve nationalities appear in Annex I of the EU regulation, and no exemption on another visa or residence permit was found on the official source.";
    allNats(function (nat) {
      setRow(nat, "Schengen", "تأشيرة شنغن مطلوبة", '', false, N_Schengen, E_Schengen);
      moveTo(nat, "Schengen", "منطقة شنغن", "eu", 'req');
    });

    setDest("United Arab Emirates", "الإمارات العربية المتحدة", "ae", "آسيا");
    var N_UnitedArabEmirates = "تأشيرة مطلوبة لجميع الجنسيات الاثنتي عشرة على الجواز العادي.", E_UnitedArabEmirates = "A visa is required for all twelve nationalities on an ordinary passport.";
    allNats(function (nat) {
      setRow(nat, "United Arab Emirates", "تأشيرة مطلوبة", '', false, N_UnitedArabEmirates, E_UnitedArabEmirates);
      moveTo(nat, "United Arab Emirates", "الإمارات العربية المتحدة", "ae", 'req');
    });

    setDest("Montenegro", "الجبل الأسود", "me", "أوروبا");
    var N_Montenegro = "تأشيرة مطلوبة. ويُسمح بالدخول والإقامة حتى 30 يومًا بدون تأشيرة جبل الأسود لحاملي تأشيرة سارية من شنغن أو أستراليا أو اليابان أو كندا أو نيوزيلندا أو أيرلندا أو أمريكا أو بريطانيا، أو تصريح إقامة في إحدى تلك الدول، أو حتى انتهاء صلاحية تلك التأشيرة إن كان أقرب.", E_Montenegro = "A visa is required. Holders of a valid Schengen, Australian, Japanese, Canadian, New Zealand, Irish, US or UK visa, or a residence permit in one of those countries, may enter and stay up to 30 days without a Montenegrin visa, or until that visa or permit expires if sooner.";
    allNats(function (nat) {
      setRow(nat, "Montenegro", "تأشيرة مطلوبة", '', false, N_Montenegro, E_Montenegro);
      moveTo(nat, "Montenegro", "الجبل الأسود", "me", 'req');
    });

    setDest("Kosovo", "كوسوفو", "xk", "أوروبا");
    var N_Kosovo = "تأشيرة مطلوبة. وإعفاء 15 يومًا لحاملي تصريح إقامة بيومتري ساري من دولة شنغن، أو تأشيرة شنغن متعددة الدخول سارية. رسوم التأشيرة الرسمية 40 يورو، والتقديم شخصيًا في بعثة كوسوفو في موعد لا يسبق ثلاثة أشهر من السفر. المستندات: الغرض من الإقامة، والإقامة، ووسائل تغطية الإقامة والعودة، والتأمين الصحي، وصورة، وجواز ساري ثلاثة أشهر بعد المغادرة.", E_Kosovo = "A visa is required. Holders of a valid biometric residence permit from a Schengen state, or a valid multi-entry Schengen visa, are exempt for entry, transit and stay up to 15 days. The official visa fee is EUR 40, applied for in person at a Kosovo mission no earlier than three months before travel. Papers: purpose of stay, accommodation, means for the stay and return, health insurance, a photo, and a travel document valid three months beyond departure.";
    allNats(function (nat) {
      setRow(nat, "Kosovo", "تأشيرة مطلوبة", '', false, N_Kosovo, E_Kosovo);
      moveTo(nat, "Kosovo", "كوسوفو", "xk", 'req');
    });

    setDest("Saudi Arabia", "المملكة العربية السعودية", "sa", "آسيا");
    var N_SaudiArabia = "تأشيرة مطلوبة: لا توجد جنسية من الاثنتي عشرة على قائمة التأشيرة الإلكترونية السعودية. وتأشيرة عند الوصول متاحة لحاملي تأشيرة سياحية أو تجارية سارية من أمريكا أو بريطانيا أو منطقة شنغن، وللمقيمين إقامة دائمة في بريطانيا أو أمريكا أو الاتحاد الأوروبي. الرسوم والمستندات لم تُنشر رسميًا بعد، ونتأكد منها قبل أي دفع.", E_SaudiArabia = "A visa is required: none of the twelve nationalities is on the Saudi eVisa list. A visa on arrival is available to holders of a valid US, UK or Schengen tourist or business visa, and to UK, US or EU permanent residents. The fee and the papers are not published officially yet; we confirm them before anything is paid.";
    allNats(function (nat) {
      setRow(nat, "Saudi Arabia", "تأشيرة مطلوبة", '', false, N_SaudiArabia, E_SaudiArabia);
      moveTo(nat, "Saudi Arabia", "المملكة العربية السعودية", "sa", 'req');
    });

    setDest('Qatar', 'قطر', 'qa', 'آسيا');
    var QA_OTHER_AR = "تأشيرة حيا مطلوبة. ومسار التأشيرة مع موافقة إلكترونية (A3) متاح لحاملي تأشيرة أو إقامة سارية من أمريكا أو بريطانيا أو كندا أو شنغن أو أستراليا أو نيوزيلندا، ويجب أن تكون سارية عند إصدار التأشيرة. وللمقيمين في دول الخليج مسار تأشيرة المقيم الخليجي (A2). وشرط حجز فندق عبر Discover Qatar مطلوب لهذه الجنسية قبل السفر، وهو شرط إضافي ولا يعني الحصول على تأشيرة عند الوصول.", QA_OTHER_EN = "A Hayya visa is required. The visa with ETA route (A3) is open to holders of a valid US, UK, Canadian, Schengen, Australian or New Zealand visa or residency, and that visa must still be valid when the e-visa is issued. GCC residents have the GCC Resident Visa route (A2). A hotel booking through Discover Qatar is required for this nationality before travel; it is an extra condition and does not mean a visa on arrival.", QA_LB_AR = "بدون تأشيرة مسبقة: تأشيرة وصول مجانية لمدة 30 يومًا قابلة للتمديد، ولبنان على قائمة الوصول المجاني.", QA_LB_EN = "No advance visa: a free visa on arrival for 30 days, extendable; Lebanon is on the free on-arrival list.";
    allNats(function (nat) {
      if (nat === 'لبناني') {
        setRow(nat, 'Qatar', 'بدون تأشيرة', '30 يوم', false, QA_LB_AR, QA_LB_EN);
        moveTo(nat, 'Qatar', 'قطر', 'qa', 'free');
      } else {
        setRow(nat, 'Qatar', 'تأشيرة مطلوبة', '', true, QA_OTHER_AR, QA_OTHER_EN);
        moveTo(nat, 'Qatar', 'قطر', 'qa', 'req');
      }
    });

    setDest('Egypt', 'مصر', 'eg', 'أفريقيا');
    var EG = {"مصري": {"st": "بدون تأشيرة", "stay": "", "free": true, "ar": "أنت مصري: لا تحتاج تأشيرة لدخول مصر.", "en": "You are Egyptian: no visa is needed to enter Egypt."}, "يمني": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات مكتوبة: من هم تحت 16 أو فوق 50 قد يحصلون على تأشيرة عند الوصول، وأبناء الأم المصرية، وأزواج المصريين، والطلاب الدارسون في مصر، والمقيمون في الأردن بإقامة ستة أشهر على الأقل. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Written exceptions: under 16 or over 50 may get a visa on arrival, children of an Egyptian mother, spouses of Egyptians, students studying in Egypt, and Yemeni residents of Jordan with at least six months' residence. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "سوري": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة، ولا استثناءات مكتوبة لهذه الجنسية. وهذه الجنسية مستثناة من قاعدة التأشيرة عند الوصول.", "en": "Advance visa, with no exceptions written for this nationality. This nationality is excluded from the visa-on-arrival rule."}, "سوداني": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة، ولا استثناءات مكتوبة لهذه الجنسية. وهذه الجنسية مستثناة من قاعدة التأشيرة عند الوصول.", "en": "Advance visa, with no exceptions written for this nationality. This nationality is excluded from the visa-on-arrival rule."}, "فلسطيني": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناء مكتوب: من هم تحت 18 أو فوق 40 قد يحصلون على تأشيرة عند الوصول. وهذه الجنسية مستثناة من قاعدة التأشيرة عند الوصول.", "en": "Advance visa. Written exception: under 18 or over 40 may get a visa on arrival. This nationality is excluded from the visa-on-arrival rule."}, "لبناني": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات: من هم تحت 16 أو فوق 50، وأزواج المصريين، والطلاب الدارسون في مصر. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Exceptions: under 16 or over 50, spouses of Egyptians, and students studying in Egypt. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "عراقي": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناء مكتوب: من هم تحت 16 أو فوق 60. لا نعرض مسار تأشيرة إلكترونية للعراق حتى يُحسم تعارض بين صفحتين رسميتين. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Written exception: under 16 or over 60. We show no e-visa route for Iraq until a conflict between two official pages is settled. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "مغربي": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات: من هم تحت 14، والمتزوجون من مواطني دول الخليج بإثبات، وأزواج المصريين. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Exceptions: under 14, those married to GCC nationals with proof, and spouses of Egyptians. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "تونسي": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات: من هم تحت 14، والمتزوجون من مواطني دول الخليج بإثبات، وأزواج المصريين. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Exceptions: under 14, those married to GCC nationals with proof, and spouses of Egyptians. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "جزائري": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات: من هم تحت 14، والمتزوجون من مواطني دول الخليج بإثبات، وأزواج المصريين. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Exceptions: under 14, those married to GCC nationals with proof, and spouses of Egyptians. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "بنغلاديش": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناء مكتوب: موظفو المنظمات الدولية وأسرهم، وأطقم شركات الطيران والسفن والنقل البري. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Written exception: staff of international organisations and their families, and airline, ship and road-transport crews. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}};
    allNats(function (nat) {
      var e = EG[nat];
      if (!e) { return; }
      setRow(nat, 'Egypt', e.st, '', false, e.ar, e.en);
      moveTo(nat, 'Egypt', 'مصر', 'eg', e.free ? 'free' : 'req');
    });

  }
})();
