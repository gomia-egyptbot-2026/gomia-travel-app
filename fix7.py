#!/usr/bin/env python3
import json, sys, subprocess
# 1) restore app.js to the last commit that rendered, then re-apply the two safe fixes
subprocess.check_call(['git','show','a52d928:app.js'], stdout=open('app.js','w'))
s=open('app.js',encoding='utf-8').read()
err=[]
n1=s.count('+ FX.usdEgp +'); n2=s.count('+ FX.eurEgp +')
if n1!=4 or n2!=2: err.append('print anchors %d/%d'%(n1,n2))
s=s.replace('+ FX.usdEgp +','+ Number(FX.usdEgp).toFixed(2) +')
s=s.replace('+ FX.eurEgp +','+ Number(FX.eurEgp).toFixed(2) +')
for a,b in [('usdEgp: j.rates.EGP, eurEgp: j.rates.EGP / j.rates.EUR,',
             'usdEgp: Math.round(j.rates.EGP * 100) / 100, eurEgp: Math.round((j.rates.EGP / j.rates.EUR) * 100) / 100,'),
            ('usdEgp: l.rates.EGP, eurEgp: l.rates.EGP / l.rates.EUR,',
             'usdEgp: Math.round(l.rates.EGP * 100) / 100, eurEgp: Math.round((l.rates.EGP / l.rates.EUR) * 100) / 100,')]:
    c=s.count(a); s=s.replace(a,b); print('source sites',c)
CSS = ("form label.f,form .f{display:block!important;width:100%!important;float:none!important;clear:both!important;margin:0 0 12px!important}"
 "form label.f>span,form .f>span{display:block!important;width:auto!important;float:none!important;margin:0 0 5px!important;text-align:start!important}"
 "form label.f>input,form label.f>select,form label.f>textarea,form .f>input,form .f>select{display:block!important;width:100%!important;max-width:100%!important;float:none!important;margin:0!important}"
 "form div:has(>label.f),form div:has(>.f){display:block!important;width:100%!important}"
 "form>button,form>button[type=submit],form>.bigbtn,form>a.bigbtn,form div:has(>label.f)>button,form div:has(>label.f)>.bigbtn{"
 "display:flex!important;width:100%!important;max-width:420px!important;margin:16px auto 6px!important;"
 "position:static!important;float:none!important;inset:auto!important;left:auto!important;right:auto!important}")
s = s.rstrip() + "\n" + (";(function(){try{var st=document.createElement('style');st.id='gm-form-stack';"
    "st.textContent=%s;document.head.appendChild(st);}catch(e){}})();\n" % json.dumps(CSS))
open('app.js','w',encoding='utf-8').write(s)
print('written', len(s))
if err:
    print('ERRORS', err); sys.exit(1)

