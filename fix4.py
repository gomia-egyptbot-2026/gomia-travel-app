#!/usr/bin/env python3
import re, sys
p='app.js'
s=open(p,encoding='utf-8').read(); orig=s
err=[]

# --- A. print the exchange rate with two decimals everywhere it is printed
if 'Number(FX.usdEgp).toFixed(2)' in s:
    print('rounding already applied')
else:
    n1=s.count('+ FX.usdEgp +'); n2=s.count('+ FX.eurEgp +')
    if n1!=4 or n2!=2: err.append('print anchors %d/%d'%(n1,n2))
    s=s.replace('+ FX.usdEgp +','+ Number(FX.usdEgp).toFixed(2) +')
    s=s.replace('+ FX.eurEgp +','+ Number(FX.eurEgp).toFixed(2) +')

# --- B. round the live rate at the source so every derived figure is clean
pairs=[('usdEgp: j.rates.EGP, eurEgp: j.rates.EGP / j.rates.EUR,',
        'usdEgp: Math.round(j.rates.EGP * 100) / 100, eurEgp: Math.round((j.rates.EGP / j.rates.EUR) * 100) / 100,'),
       ('usdEgp: l.rates.EGP, eurEgp: l.rates.EGP / l.rates.EUR,',
        'usdEgp: Math.round(l.rates.EGP * 100) / 100, eurEgp: Math.round((l.rates.EGP / l.rates.EUR) * 100) / 100,')]
done=0
for a,b in pairs:
    c=s.count(a)
    if c==0 and b in s:
        continue
    s=s.replace(a,b); done+=c
print('source rounding sites', done)
if done<3 and 'Math.round(j.rates.EGP' not in s and 'Math.round(l.rates.EGP' not in s:
    err.append('source rounding %d'%done)

# --- C. apply forms: fields stacked, each label over its own field, button alone and centred
CSS = ("/* gm-form-stack */"
 "form label.f,form .f{display:block!important;width:100%!important;float:none!important;clear:both!important;margin:0 0 12px!important}"
 "form label.f>span,form .f>span{display:block!important;width:auto!important;float:none!important;margin:0 0 5px!important;text-align:start!important}"
 "form label.f>input,form label.f>select,form label.f>textarea,form .f>input,form .f>select{display:block!important;width:100%!important;max-width:100%!important;float:none!important;margin:0!important}"
 "form div:has(>label.f),form div:has(>.f){display:block!important;width:100%!important}"
 "form>button,form>button[type=submit],form>.bigbtn,form>a.bigbtn,form div:has(>label.f)>button,form div:has(>label.f)>.bigbtn{"
 "display:flex!important;width:100%!important;max-width:420px!important;margin:16px auto 6px!important;"
 "position:static!important;float:none!important;inset:auto!important;left:auto!important;right:auto!important}")
if 'gm-form-stack' not in s:
    tail = ("\n;(function(){try{var st=document.createElement('style');st.id='gm-form-stack';"
            "st.textContent=%s;document.head.appendChild(st);}catch(e){}})();\n" % repr(CSS))
    s = s + tail
else:
    print('form css already present')

if s!=orig:
    open(p,'w',encoding='utf-8').write(s)
    print('app.js written')
if err:
    print('ERRORS',err); sys.exit(1)
print('OK')

