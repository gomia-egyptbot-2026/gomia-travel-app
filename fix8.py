#!/usr/bin/env python3
import sys
err=[]
def rep(path,a,b,label):
    s=open(path,encoding='utf-8').read()
    n=s.count(a)
    if n!=1:
        err.append('%s: %d'%(label,n)); return
    open(path,'w',encoding='utf-8').write(s.replace(a,b))
    print('ok',label)

# app.js: Saudi card wording, English About heading, NUIS spacing
rep('app.js',"'المستندات: صورة الجواز والصورة الشخصية وموعد السفر فقط.'",
    "'المستندات: صورة الجواز والصورة الشخصية وشهر السفر فقط.'",'saudi ar')
rep('app.js',"'Documents: passport photo, personal photo and travel date only.'",
    "'Documents: passport photo, personal photo and travel month only.'",'saudi en')
rep('app.js',"topbar('تفاصيل عننا', 'جوميا ترافيل', { back: false })",
    "topbar('تفاصيل عننا', 'About us', { back: false })",'about heading')
rep('app.js',".replace(/NIPTM12030013O/g,'NIPT M12030013O')",
    ".replace(/NUISM12030013O/g,'NUIS M12030013O').replace(/NIPTM12030013O/g,'NUIS M12030013O')",'niptm')

# llms.txt: WhatsApp label, Albania fee line, exhibitions and Canada section
rep('llms.txt','- WhatsApp / phone: +20 1068222064. Email: info@gomiatravel.net.',
    '- WhatsApp: +20 1068222064. Email: info@gomiatravel.net.','llms whatsapp')
rep('llms.txt','- Albania e-Visa file preparation and application support: USD 100, plus the Albanian government fee of EUR 30 paid to the authorities.',
    '- Albania tourist e-Visa: USD 80 in total (invitation letter USD 50 + application filing USD 30), the government e-visa fee included.','llms albania fee')

s=open('llms.txt',encoding='utf-8').read()
if '## Exhibitions and conference invitations' not in s:
    block = ('\n## Exhibitions and conference invitations\n'
             '- We issue invitations for exhibitions, fairs and conferences: USD 100 to 200 per person, confirmed after we contact you.\n'
             "- We find an available fair that matches the client's activity, the destination and the dates; the invitation is issued once the fee is paid.\n"
             '- Destinations we work with, in this order: the European Union first, then Canada, Australia, the Balkans, North America and South America.\n'
             '- Canada: invitations for Canadian exhibitions and conferences are handled the same way, on request.\n')
    i=s.find('## Who we serve')
    if i<0: err.append('llms section anchor')
    else:
        s=s[:i]+block.lstrip('\n')+'\n'+s[i:]
        open('llms.txt','w',encoding='utf-8').write(s)
        print('ok llms sections')
if err:
    print('ERRORS'); [print(' !',e) for e in err]; sys.exit(1)
print('OK')

