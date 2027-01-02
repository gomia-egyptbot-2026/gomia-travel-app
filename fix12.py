#!/usr/bin/env python3
# 2027-01-02: the footer prints NIPT M12030013O; the registration label is NUIS.
import sys
err = []
s = open('app.js', encoding='utf-8').read()
pairs = [
    ("replace(/NIPT (M12030013O)/g,'NIPT $1')", "replace(/NIPT (M12030013O)/g,'NUIS $1')"),
    ("t.replace('NIPT M12030013O','NIPT M12030013O')", "t.replace('NIPT M12030013O','NUIS M12030013O')"),
    ("v.replace('NIPT M12030013O','NIPT M12030013O')", "v.replace('NIPT M12030013O','NUIS M12030013O')"),
]
for a, b in pairs:
    n = s.count(a)
    if n == 0:
        err.append('missing: ' + a[:40]); continue
    s = s.replace(a, b)
    print('ok', n, a[:40])
open('app.js', 'w', encoding='utf-8').write(s)

PATCH = r'''
/* 2027-01-02: the registration label reads NUIS, not NIPT, wherever the footer prints it. */
;(function(){try{
function f(){try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while(n=w.nextNode()){ var v=n.nodeValue; if(v&&v.indexOf('NIPT')>-1) n.nodeValue=v.replace(/NIPT/g,'NUIS'); }
}catch(e){}}
__gmWatch(f); f();
}catch(e){}})();
'''
t = open('app.js', encoding='utf-8').read()
if 'the registration label reads NUIS' not in t:
    open('app.js', 'w', encoding='utf-8').write(t + PATCH)
    print('ok patch appended')
if err:
    print('ERRORS'); [print(' !', e) for e in err]; sys.exit(1)
print('OK')

