#!/usr/bin/env python3
# 2027-01-02: the nationality the visitor picks, the heading and the list must always be the same one.
import sys
err = []

s = open('app.js', encoding='utf-8').read()

old = "function vVisas() {\n  state.q = ''; const raw = '';\n  const q = raw.toLowerCase();\n  const lists = STATS?.lists?.[state.nat] || {};"
new = "function vVisas() {\n  state.q = ''; const raw = '';\n  if (state.nat === 'بنغلاديشي') state.nat = 'بنغلاديش';\n  const q = raw.toLowerCase();\n  const lists = STATS?.lists?.[state.nat] || {};"
n = s.count(old)
if n == 0 and s.count(new) == 1:
    print('ok vVisas already normalised')
elif n != 1:
    err.append('vVisas head: %d' % n)
else:
    s = s.replace(old, new)
    print('ok vVisas normalise')

open('app.js', 'w', encoding='utf-8').write(s)

PATCH = r'''
/* 2027-01-02: the picked nationality, the heading and the list must always name the same country.
   The apply form saves 'بنغلاديشي' while the lists are keyed 'بنغلاديش', and a render can leave the
   heading on the previous nationality, so this pass re-renders whenever the pressed chip and the
   state disagree. */
;(function(){try{
var last=0, hits=0;
function norm(n){ return n === 'بنغلاديشي' ? 'بنغلاديش' : n; }
try{
  if (typeof state !== 'undefined' && state.nat && norm(state.nat) !== state.nat) {
    state.nat = norm(state.nat);
    try { ls.set('gm_nat', state.nat); } catch(e){}
  }
}catch(e){}
function fix(){
  try{
    if (typeof state === 'undefined' || typeof route !== 'function') return;
    var now = Date.now();
    if (now - last < 600) return;
    if (state.nat && norm(state.nat) !== state.nat) {
      last = now; state.nat = norm(state.nat);
      try { ls.set('gm_nat', state.nat); } catch(e){}
      route(); return;
    }
    var grid = document.querySelector('#app .nationality-grid');
    if (!grid) return;
    var on = grid.querySelector('.chip[aria-pressed="true"]');
    if (!on) return;
    var want = on.getAttribute('data-nat');
    if (!want || !state.nat || want === state.nat) { hits = 0; return; }
    if (hits > 2) return;
    hits++; last = now; state.nat = want;
    try { ls.set('gm_nat', want); } catch(e){}
    route();
  }catch(e){}
}
__gmWatch(function(){ setTimeout(fix, 60); });
setTimeout(fix, 300);
}catch(e){}})();
'''
t = open('app.js', encoding='utf-8').read()
marker = '/* 2027-01-02: the picked nationality, the heading and the list must always name'
i = t.find(marker)
if i >= 0:
    t = t[:i]
    print('ok old block removed')
open('app.js', 'w', encoding='utf-8').write(t + PATCH)
print('ok patch written')

if err:
    print('ERRORS'); [print(' !', e) for e in err]; sys.exit(1)
print('OK')

