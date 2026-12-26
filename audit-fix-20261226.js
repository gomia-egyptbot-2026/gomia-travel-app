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
        [/License No\.:M/g,'License No.: M'],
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
