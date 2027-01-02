#!/usr/bin/env python3
# 2027-01-02 batch 3: the Arabic Saudi and Qatar pages that the build actually serves
# (their filenames sort last), presented as ordinary visa clients.
import sys
err = []

def rep(path, a, b, label, expect=1):
    s = open(path, encoding='utf-8').read()
    n = s.count(a)
    if n != expect:
        err.append('%s: %d occurrences (expected %d)' % (label, n, expect)); return
    open(path, 'w', encoding='utf-8').write(s.replace(a, b))
    print('ok', label, n)

INTRO = ('<p>نستخرج لك دعوة زيارة سياحية من شركة سفر مسجّلة في تيرانا، ونجهّز ملف التأشيرة '
         'الإلكترونية ونقدّمه ونتابعه حتى القرار. الصفحة توضح المستندات والرسوم والمدة، '
         'وكل ما تحتاجه قبل أي دفع.</p>')

for f, ar_name, ar_demo, slug in [
        ('99999999999999999999a-v2-ar-albania-visa-saudi.html', 'السعودية', 'السعودي', 'saudi'),
        ('99999999999999999999a-v2-ar-albania-visa-qatar.html', 'قطر', 'القطري', 'qatar')]:

    rep(f, 'تأشيرة ألبانيا للمقيمين في %s: من يحتاجها ومن لا يحتاجها' % ar_name,
        'تأشيرة ألبانيا لل%sين والمقيمين في %s: الدعوة والمستندات' % (
            {'saudi': 'سعودي', 'qatar': 'قطري'}[slug], ar_name),
        slug + ' title+h1', 2)

    rep(f, 'المواطن %s معفى من تأشيرة ألبانيا كإجراء مؤقت حتى 31 ديسمبر 2026، ومن 1 يناير 2027 تصبح تأشيرة ألبانيا مطلوبة للمواطن %s. المقيمون في %s بجواز آخر يحتاجون التأشيرة الإلكترونية، والأهلية تُبنى على الجواز لا على الإقامة.' % (ar_demo, ar_demo, ar_name),
        'تأشيرة ألبانيا لحاملي الجواز %s والمقيمين في %s: نجهّز الدعوة (50 دولارًا) وتجهيز الملف (30 دولارًا)، والمستندات المطلوبة، والمدة الحقيقية.' % (ar_demo, ar_name),
        slug + ' meta')

    rep(f, '<li>كشف حساب بنكي لمدة 12 شهرًا',
        INTRO + '<h2>المستندات المطلوبة</h2><ul><li>كشف حساب بنكي لمدة 12 شهرًا',
        slug + ' docs list')

    rep(f, '<h2>الإعفاء وتاريخ انتهائه</h2><p>المواطن %s معفى من تأشيرة ألبانيا حتى 31 ديسمبر 2026، ومن 1 يناير 2027 تصبح تأشيرة ألبانيا مطلوبة للمواطن %s.</p>' % (ar_demo, ar_demo),
        '<h2>التأشيرة اليوم</h2><p>من 1 يناير 2027 يحتاج حامل الجواز %s تأشيرة لدخول ألبانيا. نجهّز لك الدعوة والملف كاملًا، ونؤكد الرسوم والمدة قبل أي دفع.</p>' % ar_demo,
        slug + ' exemption block')

    rep(f, 'الإعفاء الحالي مؤقت ويسري حتى 31 ديسمبر 2026، فلا تحتاج تأشيرة قبل ذلك التاريخ. ومن 1 يناير 2027 تصبح تأشيرة ألبانيا مطلوبة للمواطن %s، فيجب التقديم عليها قبل السفر.' % ar_demo,
        'نعم. الإعفاء المؤقت انتهى في 31 ديسمبر 2026، ومن 1 يناير 2027 يحتاج حامل الجواز %s تأشيرة لدخول ألبانيا، فيجب التقديم عليها قبل السفر. نجهّز لك الدعوة والملف كاملًا.' % ar_demo,
        slug + ' faq visa')

    rep(f, 'تذكير: المواطن %s معفى من تأشيرة ألبانيا حتى 31 ديسمبر 2026، ومن 1 يناير 2027 تصبح تأشيرة ألبانيا مطلوبة للمواطن %s، فيجب التقديم عليها قبل السفر.' % (ar_demo, ar_demo),
        'تذكير: من 1 يناير 2027 يحتاج حامل الجواز %s تأشيرة لدخول ألبانيا، فيجب التقديم عليها قبل السفر. نجهّز لك الدعوة والملف كاملًا.' % ar_demo,
        slug + ' reminder')

    if slug == 'saudi':
        rep(f, 'لا. الإعفاء والالتزام يُقرآن من الجواز، لا من الإقامة.',
            'لا. الأهلية تُبنى على الجواز، لا من الإقامة.', slug + ' faq residence')
    else:
        rep(f, 'لا. الإقامة وحدها لا تعفيك؛ الإعفاء يُبنى على الجواز، وأي تأشيرة أو تصريح إقامة قد يؤهّلك يُفحص قبل الحجز.',
            'لا. الإقامة وحدها لا تعفيك؛ الأهلية تُبنى على الجواز، وأي تأشيرة أو تصريح إقامة قد يؤهّلك يُفحص قبل الحجز.',
            slug + ' faq residence')

    # the internal links printed their own slugs as the link text
    rep(f, '<a href="/ar/albania-visa-gulf-residents">albania-visa-gulf-residents</a> · <a href="/ar/albania-visa">albania-visa</a> · <a href="/ar/invitation-letter">invitation-letter</a> · <a href="/ar/company-formation">company-formation</a>',
        '<a href="/ar/albania-visa-gulf-residents">تأشيرة ألبانيا للمقيمين في الخليج</a> · <a href="/ar/albania-visa">دليل تأشيرة ألبانيا</a> · <a href="/ar/invitation-letter">خطاب الدعوة الألباني</a> · <a href="/ar/company-formation">تأسيس شركة في ألبانيا</a>',
        slug + ' internal link titles')


# ---------- app.js: replace the footer/exhibitions/date block with the corrected one ----------
NEW = r"""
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
function dropLink(a){
  var li=a.closest('li');
  var nx=a.nextSibling, pv=a.previousSibling;
  if(nx&&nx.nodeType===3&&/^\s*·/.test(nx.nodeValue)) nx.parentNode.removeChild(nx);
  else if(pv&&pv.nodeType===3&&/·\s*$/.test(pv.nodeValue)) pv.parentNode.removeChild(pv);
  if(a.parentNode) a.parentNode.removeChild(a);
  if(li&&!li.querySelector('a')&&li.parentNode) li.parentNode.removeChild(li);
}
function foot(){
  var secs=[].slice.call(document.querySelectorAll('.site-index'));
  if(!secs.length) return;
  var seen={};
  secs.forEach(function(sec){
    [].slice.call(sec.querySelectorAll('a')).forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(!h) return;
      if(seen[h]){ dropLink(a); return; }
      seen[h]=1;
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
"""
s = open('app.js', encoding='utf-8').read()
marker = '/* 2027-01-02 batch: footer links deduped'
i = s.find(marker)
if i >= 0:
    s = s[:i]
    print('ok app.js block replaced')
else:
    print('ok app.js block appended')
open('app.js', 'w', encoding='utf-8').write(s + NEW)

if err:
    print('ERRORS'); [print(' !', e) for e in err]; sys.exit(1)
print('OK')

