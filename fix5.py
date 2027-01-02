#!/usr/bin/env python3
import re, sys
p='app.js'; s=open(p,encoding='utf-8').read(); orig=s; err=[]

def rep(a,b,expect=1,label=''):
    global s
    n=s.count(a)
    if n!=expect:
        err.append('%s: %d (want %d)'%(label,n,expect)); return
    s=s.replace(a,b)

# 15. Saudi card: "travel date only" -> "travel month"
rep("'المستندات: صورة الجواز والصورة الشخصية وموعد السفر فقط.'",
    "'المستندات: صورة الجواز والصورة الشخصية وشهر السفر فقط.'",1,'saudi ar')
rep("'Documents: passport photo, personal photo and travel date only.'",
    "'Documents: passport photo, personal photo and travel month only.'",1,'saudi en')

# 17a. About page heading in English
rep("return `${topbar('تفاصيل عننا', 'جوميا ترافيل', { back: false })}",
    "return `${topbar('تفاصيل عننا', 'About us', { back: false })}",1,'about heading')

# 17b. footer number with no space: NUIS M12030013O
rep(".replace(/NIPTM12030013O/g,'NIPT M12030013O')",
    ".replace(/NUISM12030013O/g,'NUIS M12030013O').replace(/NIPTM12030013O/g,'NUIS M12030013O')",1,'niptm')

# 19. exhibitions card: EGP figures computed from the same live rate
rep("${LANG === 'en' ? 'EGP 5,415 to 10,830' : 'من 5,415 إلى 10,830 جنيه'}",
    "<span class=\"gm-exh-egp\">${LANG === 'en' ? 'EGP 5,334 to 10,668' : 'من 5,334 إلى 10,668 جنيه'}</span>",1,'exh egp')

# 19b. keep that span in step with the live rate
if 'gm-exh-sync' not in s:
    s += ("\n;(function(){try{var st=document.createElement('style');st.id='gm-exh-sync';"
          "st.textContent='';document.head.appendChild(st);}catch(e){}"
          "function paint(r){try{document.querySelectorAll('.gm-exh-egp').forEach(function(el){"
          "var en=(document.documentElement.lang||'').indexOf('en')===0;"
          "var lo=Math.round(100*r), hi=Math.round(200*r);"
          "el.textContent=en?('EGP '+lo.toLocaleString('en-US')+' to '+hi.toLocaleString('en-US')):('من '+lo.toLocaleString('en-US')+' إلى '+hi.toLocaleString('en-US')+' جنيه');});}catch(e){}}"
          "var c=null;try{c=JSON.parse(localStorage.getItem('gm_fx_live')||'null')}catch(e){}"
          "if(c&&c.usd)paint(c.usd);"
          "fetch('https://open.er-api.com/v6/latest/USD',{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){"
          "if(!j||!j.rates||!j.rates.EGP)return;var r=Math.round(j.rates.EGP*100)/100;paint(r);"
          "try{localStorage.setItem('gm_fx_live',JSON.stringify({usd:r,eur:Math.round((j.rates.EGP/j.rates.EUR)*100)/100,t:Date.now()}))}catch(e){}}).catch(function(){});"
          "}catch(e){}})();\n")

if s!=orig:
    open(p,'w',encoding='utf-8').write(s); print('app.js written')
if err:
    print('ERRORS'); [print(' !',e) for e in err]; sys.exit(1)
print('OK')

# 21. sitemap: add lastmod to every URL
import os
def served(name):
    files=sorted([f for f in os.listdir('.') if os.path.isfile(f)])
    win=None
    for f in files:
        m=re.match(r'^[0-9]+-(.*)$',f)
        if m and m.group(1)==name: win=f
    return win or (name if os.path.exists(name) else None)
sp=served('sitemap.xml')
if sp:
    t=open(sp,encoding='utf-8').read()
    if '<lastmod>' not in t:
        t=re.sub(r'<url><loc>([^<]+)</loc></url>', r'<url><loc>\1</loc><lastmod>2027-01-02</lastmod></url>', t)
        open(sp,'w',encoding='utf-8').write(t)
        print('sitemap lastmod added to', len(re.findall('<lastmod>', t)), 'urls in', sp[:30])
    else:
        print('sitemap already has lastmod')
else:
    print('sitemap not found'); sys.exit(1)

