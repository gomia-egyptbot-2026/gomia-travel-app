// gm-evening-fix-20261228 v2 (2026-12-29 audit): Albania invitation day field + working back link; Egypt is not a priced destination.
(function(){
function en(){try{var b=document.getElementById('langBtn')||document.getElementById('langbtn');return !!(b&&/\u0627\u0644\u0639\u0631\u0628\u064a\u0629/.test(b.textContent||''));}catch(e){return false;}}
function visible(el){if(!el)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0;}
function dayFix(){try{
 if(!/apply\/inv/.test(location.hash||''))return;
 var old=document.querySelectorAll('select[name="travel_day"]');for(var q=0;q<old.length;q++){if(visible(old[q]))return;old[q].remove();}
 var sels=document.querySelectorAll('select'),month=null;
 for(var i=0;i<sels.length;i++){var s=sels[i];if(!visible(s))continue;if(s.name==='travel_month'){month=s;break;}for(var j=0;j<s.options.length;j++){if(/January|\u064a\u0646\u0627\u064a\u0631/.test(s.options[j].textContent||'')){month=s;break;}}if(month)break;}
 if(!month)return;
 var d=document.createElement('select');d.name='travel_day';d.id='travel_day';d.className=month.className;d.setAttribute('aria-label',en()?'Day':'\u0627\u0644\u064a\u0648\u0645');
 var o0=document.createElement('option');o0.value='';o0.textContent=en()?'Day':'\u0627\u0644\u064a\u0648\u0645';d.appendChild(o0);
 for(var k=1;k<=31;k++){var o=document.createElement('option');o.value=String(k);o.textContent=String(k);d.appendChild(o);}
 month.parentNode.insertBefore(d,month.nextSibling);
}catch(e){}}
function egyptFix(){try{
 if(/^#\/(dest|apply\/dest)\/Egypt/.test(location.hash||'')){location.hash='#/visas';return;}
 var removed=false;
 document.querySelectorAll('a').forEach(function(a){var h=a.getAttribute('href')||'';if(/#\/(dest|apply\/dest)\/Egypt/.test(h)){var card=a.closest('li,article,div')||a;if(card!==a&&card.querySelectorAll('a').length>1)card=a;card.remove();removed=true;}});
 if(removed){document.querySelectorAll('h1,h2,h3,p,div,span').forEach(function(el){if(el.children.length||el.dataset.gmEgyptCountFixed)return;var t=(el.textContent||'').trim();var m=t.match(/^(\d+)\s+(\u0648\u062c\u0647\u0629 \u0645\u062a\u0627\u062d\u0629.*|destinations available.*)$/i);if(m){el.textContent=(parseInt(m[1],10)-1)+' '+m[2];el.dataset.gmEgyptCountFixed='1';}});}
}catch(e){}}
function run(){dayFix();egyptFix();}
window.addEventListener('click',function(ev){try{
 var a=ev.target&&ev.target.closest?ev.target.closest('a,button'):null;if(!a)return;
 var label=((a.getAttribute('aria-label')||'')+' '+(a.textContent||'')).trim();
 var isBack=/Back|\u0631\u062c\u0648\u0639/.test(label)||label==='\u203a'||label==='\u2192'||label==='<';
 if(!isBack)return;
 if(/apply\/inv/.test(location.hash||'')){ev.preventDefault();ev.stopPropagation();location.hash='#/';}
 else if(/apply\//.test(location.hash||'')){ev.preventDefault();ev.stopPropagation();location.hash='#/visas';}
 else if(/#\/(exh|eu)(\/|$)/.test(location.hash||'')){ev.preventDefault();ev.stopPropagation();location.hash='#/';}
}catch(e){}},true);
window.addEventListener('hashchange',run);
try{new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
setInterval(run,600);run();})();
