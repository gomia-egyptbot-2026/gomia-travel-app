// Audit fix 2026-12-26: localized upload buttons, documents heading,
// no back button on first form step, spacing and fusha wording.
(function(){
  var busy=false;
  function isEn(){var b=document.getElementById('langBtn');return b&&/\u0639\u0631\u0628\u064a/.test(b.textContent);}
  function fix(){
    if(busy)return;busy=true;
    try{
      var en=isEn();
      if(!document.getElementById('gm-audit-css')){
        var st=document.createElement('style');st.id='gm-audit-css';
        st.textContent='.sec-title{gap:8px!important}.gm-upload-btn{margin:4px 0}.gm-file-list{font-size:13px;margin:4px 0}.gm-file-del{margin-inline-start:6px;cursor:pointer}';
        document.head.appendChild(st);
      }
      // Localized upload buttons (native file button is always English)
      document.querySelectorAll('input[type=file]').forEach(function(inp){
        if(inp.dataset.gmFix)return;inp.dataset.gmFix='1';
        inp.style.display='none';
        var btn=document.createElement('button');
        btn.type='button';btn.className='btn secondary gm-upload-btn';
        btn.textContent=en?(inp.multiple?'Choose files':'Choose file'):(inp.multiple?'\u0627\u062e\u062a\u0631 \u0627\u0644\u0645\u0644\u0641\u0627\u062a':'\u0627\u062e\u062a\u0631 \u0645\u0644\u0641\u064b\u0627');
        btn.addEventListener('click',function(){inp.click();});
        var list=document.createElement('div');list.className='gm-file-list';
        inp.parentNode.insertBefore(btn,inp);
        inp.parentNode.insertBefore(list,inp.nextSibling);
        function render(){
          list.innerHTML='';
          Array.prototype.forEach.call(inp.files||[],function(f,i){
            var row=document.createElement('div');row.textContent=f.name;
            var del=document.createElement('button');del.type='button';del.className='gm-file-del';
            del.textContent='\u2715 '+(en?'Delete':'\u062d\u0630\u0641');
            del.setAttribute('aria-label',(en?'Delete ':'\u062d\u0630\u0641 ')+f.name);
            del.addEventListener('click',function(){
              try{var dt=new DataTransfer();
                Array.prototype.forEach.call(inp.files,function(g,j){if(j!==i)dt.items.add(g);});
                inp.files=dt.files;
              }catch(e){inp.value='';}
              inp.dispatchEvent(new Event('change',{bubbles:true}));render();
            });
            row.appendChild(del);list.appendChild(row);
          });
        }
        inp.addEventListener('change',render);
      });
      // Documents step heading
      var f2=document.getElementById('f2');
      if(f2&&!f2.querySelector('.gm-docs-title')){
        var h=document.createElement('div');h.className='sec-title gm-docs-title';
        h.textContent=en?'Required documents':'\u0627\u0644\u0645\u0633\u062a\u0646\u062f\u0627\u062a \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629';
        f2.insertBefore(h,f2.firstChild);
      }
      // No back button on the first / single form step
      document.querySelectorAll('form button').forEach(function(b){
        var t=(b.textContent||'').trim();
        if((t==='\u0627\u0644\u062e\u0644\u0641'||t==='Back')&&(!b.form||b.form.id!=='f2'))b.style.display='none';
      });
      // Spacing and fusha wording in visible text
      var reps=[
        [/NIPTM12030013o/g,'NIPT M12030013o'],
        [/License No\.:M/g,'License No.: M'],         [/License No\.:\s*$/,'License No.: '],         [/NIPT\s*$/,'NIPT '],         [/^M12030013o$/,' M12030013o'],         [/\u0631\u062d\u0644\u0627\u062a Albania \u0645\u0646 \u0645\u0643\u062a\u0628 \u0641\u064a Tirana/g,'Albania trips from our Tirana office'],         [/Albania \u2014 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a visa/g,'Albania visa \u2014 UAE'],
        [/Address:Rruga/g,'Address: Rruga'],
        [/\u0627\u0644\u062a\u0631\u062e\u064a\u0635:M/g,'\u0627\u0644\u062a\u0631\u062e\u064a\u0635: M'],
        [/\u0627\u0644\u062f\u0639\u0648\u0629 \u0639\u0627\u064a\u0632\u0647\u0627 \u0641\u064a \u0634\u0647\u0631 \u0643\u0627\u0645\u061f/g,'\u0641\u064a \u0623\u064a \u0634\u0647\u0631 \u062a\u0631\u064a\u062f \u0627\u0644\u062f\u0639\u0648\u0629\u061f'],
        [/\u0627\u062e\u062a\u0627\u0631 \u0627\u0644\u062f\u0648\u0644\u0629/g,'\u0627\u062e\u062a\u0631 \u0627\u0644\u062f\u0648\u0644\u0629'],
        [/\u0639\u0634\u0627\u0646 \u0646\u062f\u0648\u0631/g,'\u0644\u0644\u0628\u062d\u062b']
      ];
      var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
      var nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
      nodes.forEach(function(n){
        var v=n.nodeValue;if(!v)return;var nv=v;
        reps.forEach(function(r){nv=nv.replace(r[0],r[1]);});
        if(nv!==v)n.nodeValue=nv;
      });
    }catch(e){}
    busy=false;
  }
  new MutationObserver(function(){setTimeout(fix,50);}).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',fix);
  setInterval(fix,1500);fix();
})();
// Detailed visa pages footer section: full English texts in EN mode, Arabic unchanged in AR mode.
(function(){
  var detailed={
    'albania-visa-all-nationalities':['تأشيرة ألبانيا لكل الجنسيات: كيف تعرف طريقك في دقيقتين','Albania visa for all nationalities: find your route in two minutes'],
    'invitation-letter':['خطاب دعوة ألبانيا: ما هو، وماذا يحتوي، وكيف تحصل عليه','Albania invitation letter: what it is, what it contains, and how to get it'],
    'albania-evisa-steps':['خطوات التأشيرة الإلكترونية لألبانيا: من الطلب إلى القرار','Albania e-Visa steps: from application to decision'],
    'albania-visa-cost':['تكلفة تأشيرة ألبانيا والمدة: كم تدفع ولمن وكم تنتظر','Albania visa cost and duration: how much you pay, to whom, and how long you wait'],
    'albania-visa-egypt':['تأشيرة ألبانيا للمصريين: الطريقة والسعر والمدة','Albania visa for Egyptians: the route, price and duration'],
    'albania-visa-saudi':['تأشيرة ألبانيا من السعودية: من يحتاجها ومن لا يحتاجها','Albania visa from Saudi Arabia: who needs it and who does not'],
    'albania-visa-uae':['تأشيرة ألبانيا من الإمارات: من يحتاجها ومن لا يحتاجها','Albania visa from the UAE: who needs it and who does not'],
    'albania-visa-kuwait':['تأشيرة ألبانيا من الكويت: من يحتاجها ومن لا يحتاجها','Albania visa from Kuwait: who needs it and who does not'],
    'albania-visa-qatar':['تأشيرة ألبانيا من قطر: من يحتاجها ومن لا يحتاجها','Albania visa from Qatar: who needs it and who does not'],
    'albania-visa-bahrain':['تأشيرة ألبانيا للبحرينيين والمقيمين في البحرين: الطريق والرسم والمدة','Albania visa for Bahrainis and residents of Bahrain: the route, fee and duration'],
    'albania-visa-oman':['تأشيرة ألبانيا للعمانيين والمقيمين في عُمان: الطريق والرسم والمدة','Albania visa for Omanis and residents of Oman: the route, fee and duration'],
    'albania-visa-gulf-residents':['تأشيرة ألبانيا للمقيمين في الخليج: الإقامة لا تعفي وحدها','Albania visa for Gulf residents: residence alone does not exempt you'],
    'albania-visa-morocco':['تأشيرة ألبانيا للمغاربة: الدعوة والمستندات والمدة','Albania visa for Moroccans: the invitation, documents and duration'],
    'albania-visa-algeria':['تأشيرة ألبانيا للجزائريين: الدعوة والمستندات والمدة','Albania visa for Algerians: the invitation, documents and duration'],
    'albania-visa-tunisia':['تأشيرة ألبانيا للتونسيين: الدعوة والمستندات والمدة','Albania visa for Tunisians: the invitation, documents and duration']
  };
  function fixDetailed(){
    try{
      var b=document.getElementById('langBtn');
      var en=/^en/i.test(document.documentElement.lang||'')||!!(document.getElementById('langbtn')&&/عربي/.test(document.getElementById('langbtn').textContent));
      document.querySelectorAll('.site-index').forEach(function(sec){
        var h=sec.querySelector('h2');if(!h)return;
        var ht=(h.textContent||'').trim();
        if(!sec.querySelector('a[href*="invitation-letter"]')||!sec.querySelector('a[href*="albania-evisa-steps"]'))return;
        var wantH=en?'Detailed visa pages':'صفحات التأشيرة المفصلة';
        if(ht!==wantH)h.textContent=wantH;
        sec.querySelectorAll('a[href]').forEach(function(a){
          var m=(a.getAttribute('href')||'').match(/\/(?:ar|en)\/([a-z0-9-]+)/);if(!m)return;
          var pair=detailed[m[1]];if(!pair)return;
          var want=en?pair[1]:pair[0];
          if((a.textContent||'').trim()!==want)a.textContent=want;
          var href='/'+(en?'en':'ar')+'/'+m[1];
          if(a.getAttribute('href')!==href)a.setAttribute('href',href);
        });
      });
    }catch(e){}
  }
  new MutationObserver(function(){setTimeout(fixDetailed,50);}).observe(document.documentElement,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',fixDetailed);
  setInterval(fixDetailed,1500);fixDetailed(); })(); // Footer labels: UAE visa + Tirana trips, full English in EN mode, Arabic unchanged in AR mode. (function(){function f(){try{var en=/^en/i.test(document.documentElement.lang||'')||!!(document.getElementById('langbtn')&&/\u0639\u0631\u0628\u064a/.test(document.getElementById('langbtn').textContent));document.querySelectorAll('a[href*="albania-visa-uae"],a[href*="albania-travel-services"]').forEach(function(a){var h=a.getAttribute('href')||'';var uae=h.indexOf('albania-visa-uae')>=0;var t=(a.textContent||'').trim();var wantEn=uae?'Albania \u2014 UAE visa':'Albania trips from a Tirana office';var wantAr=uae?'\u062a\u0623\u0634\u064a\u0631\u0629 \u0623\u0644\u0628\u0627\u0646\u064a\u0627 \u2014 \u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a':'\u0631\u062d\u0644\u0627\u062a \u0623\u0644\u0628\u0627\u0646\u064a\u0627 \u0645\u0646 \u0645\u0643\u062a\u0628 \u0641\u064a \u062a\u064a\u0631\u0627\u0646\u0627';if(t!==wantEn&&t!==wantAr&&!/\u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062a|\u0631\u062d\u0644\u0627\u062a/.test(t))return;var want=en?wantEn:wantAr;if(t!==want)a.textContent=want;});}catch(e){}}new MutationObserver(function(){setTimeout(f,50);}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});document.addEventListener('DOMContentLoaded',f);setInterval(f,700);f();
})();

// Footer Arabic link -> Arabic homepage (gm-ar-home).
(function(){function f(){try{document.querySelectorAll('footer a,.lang a').forEach(function(a){if((a.textContent||'').trim()==='\u0627\u0644\u0639\u0631\u0628\u064a\u0629'){if(a.getAttribute('href')!=='/#/')a.setAttribute('href','/#/');a.onclick=function(){try{localStorage.setItem('gm_lang','ar');}catch(e){}};}});}catch(e){}}new MutationObserver(function(){setTimeout(f,50);}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});document.addEventListener('DOMContentLoaded',f);setInterval(f,300);f();})();

// gm-fix-20261228: Malaysia entry permit 3000, Schengen/Montenegro client docs only, Qatar EN title.
(function(){function isEn(){var b=document.getElementById('langBtn')||document.getElementById('langbtn');return /^en/i.test(document.documentElement.lang||'')||!!(b&&/عربي/.test(b.textContent||''));}function fix(){try{var E=isEn(),hash=location.hash||'';var price=E?'EGP 3,000':'3,000 جنيه';document.querySelectorAll('a[href*="Malaysia"]').forEach(function(a){if(!/3,000/.test(a.textContent||'')){var s=document.createElement('span');s.textContent=price;s.style.cssText='display:block;font-weight:800;margin-top:4px';a.appendChild(s);}a.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=(el.textContent||'').trim();if(/^(ماليزيا|Malaysia)$/.test(t))el.textContent=E?'Malaysia entry permit':'تصريح دخول ماليزيا';if(/تُطلب من السفارة|embassy/i.test(t)&&t.length<140)el.textContent=E?'Required: passport photo and travel dates (from and to) only.':'المطلوب: صورة الجواز ومواعيد السفر من تاريخ إلى تاريخ فقط.';});});if(/Malaysia/.test(hash)){var app=document.getElementById('app')||document.body;app.querySelectorAll('h1,h2,.title,.dname').forEach(function(el){if(/ماليزيا|Malaysia/.test(el.textContent||''))el.textContent=E?'Malaysia entry permit':'تصريح دخول ماليزيا';});app.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=(el.textContent||'').trim();if(/السعر يُؤكَّد قبل الدفع|price.*confirmed before payment/i.test(t))el.textContent=price;if(/^المستندات المطلوبة:/.test(t)||/^Required documents:/i.test(t))el.textContent=E?'Required: passport photo and travel dates (from and to) only.':'المطلوب: صورة الجواز ومواعيد السفر من تاريخ إلى تاريخ فقط.';});app.querySelectorAll('select').forEach(function(sel){var box=sel.closest('label,div');for(var i=0;i<4&&box;i++){var tx=box.textContent||'';if(tx.length<260&&/(اختيار الوظيفة|حدد الوظيفة|هل معك كشف حساب|هل معك إثبات عمل|Select your job|bank statement\?|proof of work)/i.test(tx)){box.style.display='none';break;}box=box.parentElement;}});app.querySelectorAll('li,.doc-item').forEach(function(el){if(/(كشف حساب|صورة شخصية|إثبات عمل|bank statement|personal photo|proof of work)/i.test(el.textContent||''))el.style.display='none';});}if(/Schengen|Montenegro/.test(hash)){document.querySelectorAll('li,.doc-item').forEach(function(el){var t=(el.textContent||'').trim();if(/^(تواريخ السفر وخط الرحلة|بيانات الإقامة|Travel dates and itinerary|Accommodation details|Accommodation)$/i.test(t))el.remove();});}if(E&&/والرسوم/.test(document.title))document.title='Qatar visa — documents and fees | Gomia Travel';}catch(e){}}window.addEventListener('hashchange',fix);document.addEventListener('DOMContentLoaded',fix);setInterval(fix,1500);fix();})();

// gm-fix-20261228-evening: Egypt is not a destination (also after nationality switch, count corrected); Albania invitation travel date includes day.
(function(){function isEn(){var b=document.getElementById('langBtn');return !!(b&&/\u0639\u0631\u0628\u064a/.test(b.textContent||''));}
function fix(){try{var E=isEn();
if(/^#\/(dest|apply\/dest)\/Egypt/.test(location.hash||'')){location.hash='#/visas';return;}
var removed=false;document.querySelectorAll('a[href="#/dest/Egypt"],a[href="#/apply/dest/Egypt"]').forEach(function(a){a.remove();removed=true;});
document.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=(el.textContent||'').trim();var m=t.match(/^(\d+)\s+(\u0648\u062c\u0647\u0629 \u0645\u062a\u0627\u062d\u0629.*|destinations available.*)$/i);if(m){if(el.dataset.gmAdj===t)return;var n=parseInt(m[1],10);var adj=removed&&n>0?n-1:n;el.textContent=adj+' '+m[2];el.dataset.gmAdj=el.textContent;}});
if(/apply\/inv/.test(location.hash||'')){var monthSel=null;document.querySelectorAll('select').forEach(function(s){var o=s.options&&s.options[1]?s.options[1].textContent:'';if(/1\s*[\u2014-]\s*(\u064a\u0646\u0627\u064a\u0631|January)/.test(o))monthSel=s;});
if(monthSel&&!document.querySelector('select[name="travel_day"]')){var wrap=monthSel.closest('label')||monthSel.parentElement;var lab=document.createElement('label');lab.className=wrap?wrap.className:'f';var sp=document.createElement('span');sp.textContent=E?'Day':'\u0627\u0644\u064a\u0648\u0645';var sel=document.createElement('select');sel.className=monthSel.className;sel.name='travel_day';sel.required=true;var d0=document.createElement('option');d0.value='';d0.textContent=E?'Day':'\u0627\u0644\u064a\u0648\u0645';sel.appendChild(d0);for(var d=1;d<=31;d++){var op=document.createElement('option');op.value=d;op.textContent=d;sel.appendChild(op);}lab.appendChild(sp);lab.appendChild(sel);if(wrap&&wrap.parentNode)wrap.parentNode.insertBefore(lab,wrap.nextSibling);}
document.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=el.textContent||'';if(/\u0627\u0644\u064a\u0648\u0645 \u0627\u0644\u0645\u062d\u062f\u062f/.test(t))el.textContent=E?'Choose the travel date (year, month and day).':'\u0627\u062e\u062a\u0631 \u062a\u0627\u0631\u064a\u062e \u0627\u0644\u0633\u0641\u0631 (\u0627\u0644\u0633\u0646\u0629 \u0648\u0627\u0644\u0634\u0647\u0631 \u0648\u0627\u0644\u064a\u0648\u0645).';});}
}catch(e){}}
window.addEventListener('hashchange',fix);document.addEventListener('click',function(){setTimeout(fix,60);setTimeout(fix,400);},true);setInterval(fix,900);fix();})();

// gm-fix-20261228-evening-v2: robust day field, Egypt removal+count, invitation back link.
(function(){
function en(){try{var b=document.getElementById('langBtn')||document.getElementById('langbtn');return !!(b&&/\u0639\u0631\u0628\u064a/.test(b.textContent||''));}catch(e){return false;}}
function dayFix(){try{if(!/apply\/inv/.test(location.hash||''))return;if(document.querySelector('select[name="travel_day"]'))return;var sels=document.querySelectorAll('select');var month=null;for(var i=0;i<sels.length;i++){var s=sels[i];for(var j=0;j<s.options.length;j++){if(/January|\u064a\u0646\u0627\u064a\u0631/.test(s.options[j].textContent||'')){month=s;break;}}if(month)break;}if(!month)return;var E=en();var lab=document.createElement('label');lab.className='f';lab.setAttribute('data-gm-day','1');var sp=document.createElement('span');sp.textContent=E?'Day *':'\u0627\u0644\u064a\u0648\u0645 *';var sel=document.createElement('select');sel.className=month.className;sel.name='travel_day';sel.required=true;var o0=document.createElement('option');o0.value='';o0.textContent=E?'Day':'\u0627\u0644\u064a\u0648\u0645';sel.appendChild(o0);for(var d=1;d<=31;d++){var o=document.createElement('option');o.value=String(d);o.textContent=String(d);sel.appendChild(o);}lab.appendChild(sp);lab.appendChild(sel);var anchor=month.closest('label')||month;anchor.parentNode.insertBefore(lab,anchor.nextSibling);}catch(e){}}
function egyptFix(){try{if(/^#\/(dest|apply\/dest)\/Egypt/.test(location.hash||'')){location.hash='#/visas';return;}var removed=false;document.querySelectorAll('a[href="#/dest/Egypt"],a[href="#/apply/dest/Egypt"]').forEach(function(a){a.remove();removed=true;});if(!removed)return;document.querySelectorAll('p,div,span,h1,h2,h3').forEach(function(el){try{if(el.children.length)return;var t=(el.textContent||'').trim();var m=t.match(/^(\d+)\s+(\u0648\u062c\u0647\u0629 \u0645\u062a\u0627\u062d\u0629.*|destinations available.*)$/i);if(m&&el.getAttribute('data-gm-adj')!==t){var n=parseInt(m[1],10);el.textContent=(n>0?n-1:n)+' '+m[2];el.setAttribute('data-gm-adj',el.textContent);}}catch(e){}});}catch(e){}}
function run(){dayFix();egyptFix();}
document.addEventListener('click',function(ev){try{var a=ev.target&&ev.target.closest?ev.target.closest('a'):null;if(a&&/apply\/inv/.test(location.hash||'')&&/^(Back|\u0631\u062c\u0648\u0639)$/.test((a.textContent||'').trim())){ev.preventDefault();ev.stopPropagation();location.hash='#/';return;}}catch(e){}setTimeout(run,80);setTimeout(run,450);},true);
window.addEventListener('hashchange',run);setInterval(run,600);run();})();

// gm-fix-20261228-evening-v3: back icon link + MutationObserver re-apply.
(function(){function run(){try{var ev=new Event('gm-reapply');}catch(e){}}
document.addEventListener('click',function(ev){try{var a=ev.target&&ev.target.closest?ev.target.closest('a'):null;if(a&&/apply\/inv/.test(location.hash||'')){var label=(a.getAttribute('aria-label')||a.getAttribute('title')||a.textContent||'').trim();if(/^(Back|\u0631\u062c\u0648\u0639|<|\u2039|\u2190)$/.test(label)){ev.preventDefault();ev.stopPropagation();location.hash='#/';}}}catch(e){}},true);
try{new MutationObserver(function(){try{if(/apply\/inv/.test(location.hash||'')&&!document.querySelector('select[name="travel_day"]')){var sels=document.querySelectorAll('select');for(var i=0;i<sels.length;i++){var s=sels[i];var isMonth=false;for(var j=0;j<s.options.length;j++){if(/January|\u064a\u0646\u0627\u064a\u0631/.test(s.options[j].textContent||''))isMonth=true;}if(isMonth){var b=document.getElementById('langBtn');var E=!!(b&&/\u0639\u0631\u0628\u064a/.test(b.textContent||''));var lab=document.createElement('label');lab.className='f';var sp=document.createElement('span');sp.textContent=E?'Day *':'\u0627\u0644\u064a\u0648\u0645 *';var sel=document.createElement('select');sel.className=s.className;sel.name='travel_day';sel.required=true;var o0=document.createElement('option');o0.value='';o0.textContent=E?'Day':'\u0627\u0644\u064a\u0648\u0645';sel.appendChild(o0);for(var d=1;d<=31;d++){var o=document.createElement('option');o.value=String(d);o.textContent=String(d);sel.appendChild(o);}lab.appendChild(sp);lab.appendChild(sel);var anchor=s.closest('label')||s;anchor.parentNode.insertBefore(lab,anchor.nextSibling);break;}}}}catch(e){}}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}})();
