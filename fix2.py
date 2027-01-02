#!/usr/bin/env python3
import os, re, sys
changed=[]; errors=[]
def rd(p):
    return open(p,encoding='utf-8',errors='ignore').read()
def wr(p,s):
    open(p,'w',encoding='utf-8').write(s); changed.append(p)

# 1) Brazil apply-form price: add the embassy fee to the header price line
s=rd('app.js')
old="if(en==='Brazil'){h=R(h,'السعر: 3,000 جنيه','السعر: 3,000 جنيه + نحو 80 دولارًا رسم سفارة منفصل');"
if 'separate embassy fee' in s and 'hdr-sub' in s and 'Brazil' in s and "en==='Brazil'){h=h.replace(" in s:
    print('brazil already patched')
elif s.count(old)==1:
    new=("if(en==='Brazil'){try{h=h.replace(/(<div class=\"hdr-sub\">\\s*(?:Price|السعر):\\s*<bdi>[^<]*<\\/bdi>)/,function(m0){return m0+(LANG==='en'?' + about USD 80 separate embassy fee':' + نحو 80 دولارًا رسم سفارة منفصل');});}catch(e){}"
         "h=R(h,'السعر: 3,000 جنيه','السعر: 3,000 جنيه + نحو 80 دولارًا رسم سفارة منفصل');")
    wr('app.js', s.replace(old,new))
    print('brazil patched')
else:
    errors.append('brazil anchor %d' % s.count(old))

# 2) logo on the French and Portuguese home pages
LOGO_CSS=('<style>.hlogo{height:44px;width:44px;object-fit:contain;border-radius:10px;'
          'background:#fff;padding:3px;margin-inline-end:10px;vertical-align:middle;'
          'box-shadow:0 4px 12px rgba(0,0,0,.25)}</style>')
LOGO_IMG='<img class="hlogo" src="/logo.png" alt="Gomia Travel">'
for p in ('fr.html','pt.html'):
    if not os.path.exists(p):
        errors.append('missing '+p); continue
    s=rd(p)
    if 'class="hlogo"' in s:
        continue
    if LOGO_CSS not in s:
        s=s.replace('</head>', LOGO_CSS+'</head>',1)
    m=re.search(r'<header[^>]*>\s*<a href="/"[^>]*>', s)
    if not m:
        errors.append('no header link in '+p); continue
    s=s[:m.end()]+LOGO_IMG+s[m.end():]
    wr(p,s)
print('logos done')

# 3) drop the temporary helper file the first workflow committed at the site root
if os.path.exists('visas_en.html'):
    os.remove('visas_en.html')
    print('removed visas_en.html')

print('CHANGED',len(changed))
if errors:
    print('ERRORS'); [print(' !',e) for e in errors]; sys.exit(1)
print('OK')

