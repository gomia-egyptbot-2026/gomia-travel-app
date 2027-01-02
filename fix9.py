#!/usr/bin/env python3
# 2027-01-02 batch 2: llms.txt onto the served file, Saudi/Qatar/Kuwait as ordinary visa clients,
# footer cleanup, date-field placeholder, exhibitions EGP from the live rate.
import os, re, sys
err = []

def winner(base):
    nums = sorted([p for p in os.listdir('.') if re.fullmatch(r'\d+-' + re.escape(base), p)])
    return nums[-1] if nums else base

def rep(path, a, b, label, expect=None):
    s = open(path, encoding='utf-8').read()
    n = s.count(a)
    if n == 0:
        err.append('%s: NOT FOUND' % label); return
    if expect is not None and n != expect:
        err.append('%s: %d occurrences (expected %d)' % (label, n, expect)); return
    open(path, 'w', encoding='utf-8').write(s.replace(a, b))
    print('ok', label, n)

# ---------- 1. llms.txt: the numbered copy wins in the build, so it must carry the new text ----------
plain = 'llms.txt'
w = winner(plain)
if w != plain:
    open(w, 'w', encoding='utf-8').write(open(plain, encoding='utf-8').read())
    print('ok llms winner written', w[:12] + '...')
else:
    print('llms winner is the plain file')

# ---------- 2. Saudi / Qatar / Kuwait pages: ordinary visa clients ----------
INTRO_AR = ('<p>نستخرج لك دعوة زيارة سياحية من شركة سفر مسجّلة في تيرانا، ونجهّز ملف التأشيرة '
            'الإلكترونية ونقدّمه ونتابعه حتى القرار. الصفحة توضح المستندات والرسوم والمدة، '
            'وكل ما تحتاجه قبل أي دفع.</p>')

for country, ar_name, ar_demo, en_fee in [
        ('saudi', 'السعودية', 'السعودي', 54),
        ('qatar', 'قطر', 'القطري', 20),
        ('kuwait', 'الكويت', 'الكويتي', None)]:

    f = winner('v2-ar-albania-visa-%s.html' % country)
    old_h1 = 'تأشيرة ألبانيا للمقيمين في %s: من يحتاجها ومن لا يحتاجها' % ar_name
    if country in ('saudi', 'qatar'):
        new_h1 = 'تأشيرة ألبانيا لل%sين والمقيمين في %s: الدعوة والمستندات' % (
            {'saudi': 'سعودي', 'qatar': 'قطري'}[country], ar_name)
        rep(f, old_h1, new_h1, 'ar %s title/h1/schema' % country, 3)
        rep(f, 'المواطن %s معفى من تأشيرة ألبانيا كإجراء مؤقت حتى 31 ديسمبر 2026. المقيمون في %s بجواز آخر يحتاجون التأشيرة الإلكترونية، والأهلية تُبنى على الجواز لا على الإقامة.' % (ar_demo, ar_name),
            'تأشيرة ألبانيا لحاملي الجواز %s والمقيمين في %s: نجهّز الدعوة (50 دولارًا) وتجهيز الملف (30 دولارًا)، والمستندات المطلوبة، والمدة الحقيقية.' % (ar_demo, ar_name),
            'ar %s meta' % country, 1)

    # documents list: the opening <ul> and a heading are missing, the list runs straight out of the h1
    rep(f, '<li>كشف حساب بنكي لمدة 12 شهرًا',
        INTRO_AR + '<h2>المستندات المطلوبة</h2><ul><li>كشف حساب بنكي لمدة 12 شهرًا',
        'ar %s docs list' % country, 1)

    # FAQ: the temporary exemption is over, the client needs the visa
    if country in ('saudi', 'qatar'):
        rep(f, 'الإعفاء الحالي مؤقت وينتهي 31 ديسمبر 2026. قبل ذلك لا تحتاج تأشيرة، وبعده تحقق منا قبل الحجز.',
            'نعم. الإعفاء المؤقت انتهى في 31 ديسمبر 2026، ومن 1 يناير 2027 يحتاج حامل الجواز %s تأشيرة لدخول ألبانيا. نجهّز لك الدعوة والملف كاملًا، ونؤكد الرسوم قبل أي دفع.' % ar_demo,
            'ar %s faq visa' % country, 2)
        if country == 'saudi':
            rep(f, 'لا. الإعفاء والالتزام يُقرآن من الجواز، لا من الإقامة.',
                'لا. الأهلية تُبنى على الجواز، لا على الإقامة.',
                'ar saudi faq residence', 2)
        else:
            rep(f, 'لا. الإقامة وحدها لا تعفيك؛ الإعفاء يُبنى على الجواز، وأي تأشيرة أو تصريح إقامة قد يؤهّلك يُفحص قبل الحجز.',
                'لا. الإقامة وحدها لا تعفيك؛ الأهلية تُبنى على الجواز، وأي تأشيرة أو تصريح إقامة قد يؤهّلك يُفحص قبل الحجز.',
                'ar qatar faq residence', 2)

f = winner('v2-ar-albania-visa-kuwait.html')
rep(f, 'حتى 31 ديسمبر 2026 لا. ومن 1 يناير 2027 يحتاج حامل الجواز الكويتي تأشيرة',
    'نعم. من 1 يناير 2027 يحتاج حامل الجواز الكويتي تأشيرة',
    'ar kuwait faq', 2)

# English pages
f = winner('v2-en-albania-visa-saudi.html')
rep(f, 'Saudi passports have a tourism exemption until 31 December 2026. What applies after it, the EUR 54 fee, the documents, and what Gomia does.',
    'A Saudi passport needs an Albanian visa again. The EUR 54 government fee, our USD 50 invitation and USD 30 filing, the documents, and what Gomia does.',
    'en saudi meta', 3)
rep(f, 'A temporary tourism exemption runs from 15 April to 31 December 2026 under the decision announced on 19 March 2026. From 1 January 2027 a type C visa returns at EUR 54 unless the decision is renewed, and a trip booked for later in 2027 should be planned on that basis.',
    'The temporary tourism exemption ended on 31 December 2026. From 1 January 2027 a type C visa is required at EUR 54 unless the government renews it, and a trip in 2027 is planned on that basis.',
    'en saudi rule', 1)
rep(f, 'a 12-month bank statement, a photo at 47 x 36 mm, and</p>',
    'a 12-month bank statement, and a photo at 47 x 36 mm.</p>',
    'en saudi docs', 1)

f = winner('v2-en-albania-visa-qatar.html')
rep(f, 'Qatari passports have a tourism exemption until 31 December 2026. After it, the EUR 20 fee, the documents, and what Gomia handles for residents on other passports.',
    'A Qatari passport needs an Albanian visa again. The EUR 20 fee, the documents, and what Gomia handles for residents on other passports.',
    'en qatar meta', 3)
rep(f, 'A temporary tourism exemption runs from 15 April to 31 December 2026 under the decision announced on 19 March 2026. From 1 January 2027 a type C visa returns at EUR 20 for a single entry unless the decision is renewed.',
    'The temporary tourism exemption ended on 31 December 2026. From 1 January 2027 a type C visa is required at EUR 20 for a single entry unless the government renews it.',
    'en qatar rule', 1)

f = winner('v2-en-albania-visa-kuwait.html')
rep(f, 'A Kuwaiti passport needs no Albanian visa until 31 December 2026 and needs one from 1 January 2027, under a decision approved on 18 December 2026.',
    'A Kuwaiti passport has needed an Albanian visa since 1 January 2027, under a decision approved on 18 December 2026.',
    'en kuwait rule', 1)

# ---------- 3. app.js: footer cleanup, date-field placeholder, exhibitions EGP from the live rate ----------
PATCH = r'''
/* 2027-01-02 batch: footer links deduped and titled in the page language, the date fields stop
   flashing mm/dd/yyyy, and the exhibitions card prints its EGP range at the published rate. */
;(function(){try{
function egpRate(){ try{ if(typeof FXR!=='undefined'&&FXR&&FXR.usd) return 1/FXR.usd; }catch(e){}
  try{ var j=JSON.parse(localStorage.getItem('gm_fx')||'{}'); if(j&&j.usd) return 1/j.usd; }catch(e){} return null; }
function num(n){ var r=Math.round(n*100)/100; var s=String(r); var p=s.split('.');
  var i=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p[1]?(i+'.'+(p[1].length<2?p[1]+'0':p[1])):i; }
function exh(){
  var r=egpRate(); if(!r) return;
  var en=document.documentElement.lang==='en';
  var txt=en?('EGP '+num(100*r)+' to '+num(200*r)):('من '+num(100*r)+' إلى '+num(200*r)+' جنيه');
  [].slice.call(document.querySelectorAll('#app div')).forEach(function(d){
    if(d.children.length) return;
    var t=(d.textContent||'').trim();
    if(/^(EGP )?5,415 to 10,830$/.test(t)||/^من 5,415 إلى 10,830 جنيه$/.test(t)) d.textContent=txt;
  });
}
function foot(){
  var secs=[].slice.call(document.querySelectorAll('.site-index'));
  if(!secs.length) return;
  var seen={};
  secs.forEach(function(sec){
    [].slice.call(sec.querySelectorAll('a')).forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(h&&seen[h]){ var li=a.closest('li')||a; if(li.parentNode) li.parentNode.removeChild(li); return; }
      if(h) seen[h]=1;
    });
  });
  if(document.documentElement.lang==='en'){
    var s4=secs[3];
    if(s4){
      var h2=s4.querySelector('h2'); if(h2) h2.textContent='Blog and more';
      [].slice.call(s4.querySelectorAll('a')).forEach(function(a){
        var h=a.getAttribute('href')||'';
        if(/\/blog$/.test(h)&&(a.textContent||'').trim()==='Albania') a.textContent='Albania travel guides';
      });
    }
  }
}
function dates(){
  [].slice.call(document.querySelectorAll('input[type="date"]')).forEach(function(i){
    if(!!i.value!==i.classList.contains('gm-dv')) i.classList.toggle('gm-dv',!!i.value);
  });
}
function fix(){ try{foot();}catch(e){} try{exh();}catch(e){} try{dates();}catch(e){} }
if(!document.querySelector('style[data-gm-date]')){
  var st=document.createElement('style'); st.setAttribute('data-gm-date','1');
  st.textContent='input[type="date"]:not(.gm-dv):not(:focus)::-webkit-datetime-edit{color:transparent!important}';
  document.head.appendChild(st);
}
['input','change','blur'].forEach(function(ev){
  document.addEventListener(ev,function(e){ var t=e.target;
    if(t&&t.tagName==='INPUT'&&t.type==='date') t.classList.toggle('gm-dv',!!t.value); },true);
});
__gmWatch(fix); fix();
var n=0, iv=setInterval(function(){ fix(); if(++n>25) clearInterval(iv); },1200);
}catch(e){}})();
'''
s = open('app.js', encoding='utf-8').read()
if '2027-01-02 batch: footer links deduped' not in s:
    open('app.js', 'w', encoding='utf-8').write(s + PATCH)
    print('ok app.js patch appended')
else:
    print('app.js patch already present')

if err:
    print('ERRORS'); [print(' !', e) for e in err]; sys.exit(1)
print('OK')

