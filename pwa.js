/* Gomia Travel PWA: register service worker + clear home-screen install invite on mobile first entry. */
(function(){
'use strict';
if('serviceWorker' in navigator){var gmHadController=!!navigator.serviceWorker.controller;window.addEventListener('load',function(){navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(function(reg){try{reg.update();}catch(_){}}).catch(function(){});});navigator.serviceWorker.addEventListener('controllerchange',function(){try{if(!gmHadController)return;if(sessionStorage.getItem('gm_sw_reloaded')==='1')return;sessionStorage.setItem('gm_sw_reloaded','1');}catch(_){}location.reload();});}
var deferred=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;show();});
window.addEventListener('appinstalled',function(){var b=document.getElementById('gm-a2hs');if(b)b.remove();try{localStorage.setItem('gm_a2hs_installed','1');}catch(_){}});
function standalone(){return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;}
function dismissed(){try{if(localStorage.getItem('gm_a2hs_installed')==='1')return true;var t=+localStorage.getItem('gm_a2hs_dismissed_at')||0;if(t&&Date.now()-t<30*24*60*60*1000)return true;if(!t&&localStorage.getItem('gm_a2hs_hide')==='1')return true;}catch(_){}return false;}
function isMobile(){return window.matchMedia('(max-width: 860px)').matches||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);}
function isIOS(){return /iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
function lang(){var l=(document.documentElement.lang||'ar').toLowerCase();if(l.indexOf('en')===0)return'en';if(l.indexOf('fr')===0)return'fr';if(l.indexOf('tr')===0)return'tr';return'ar';}
var T={ar:{dir:'rtl',title:'ثبّت جوميا ترافيل على جهازك',sub:'وصول أسرع لتأشيرة ألبانيا وخدماتك من الشاشة الرئيسية',btn:'تثبيت على الشاشة الرئيسية',close:'إغلاق',ios:'للتثبيت على آيفون: اضغط زر المشاركة ⬆ ثم اختر «إضافة إلى الشاشة الرئيسية».',other:'للتثبيت: افتح قائمة المتصفح ⋮ ثم اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».'},
en:{dir:'ltr',title:'Install Gomia Travel',sub:'Faster access to your Albania visa and services from your home screen',btn:'Add to Home Screen',close:'Close',ios:'On iPhone/iPad: tap Share ⬆, then choose “Add to Home Screen”.',other:'To install: open the browser menu ⋮, then choose “Install app” or “Add to Home Screen”.'},
fr:{dir:'ltr',title:'Installez Gomia Travel',sub:'Accès plus rapide à votre visa Albanie depuis l’écran d’accueil',btn:'Add to Home Screen',close:'Fermer',ios:'Sur iPhone/iPad : touchez Partager ⬆, puis « Sur l’écran d’accueil ».',other:'Ouvrez le menu du navigateur ⋮, puis « Installer l’application ».'},
tr:{dir:'ltr',title:'Gomia Travel’ı yükleyin',sub:'Arnavutluk vizenize ana ekrandan daha hızlı erişin',btn:'Add to Home Screen',close:'Kapat',ios:'iPhone/iPad: Paylaş ⬆ düğmesine dokunun, ardından “Ana Ekrana Ekle”yi seçin.',other:'Tarayıcı menüsünü ⋮ açın, ardından “Uygulamayı yükle”yi seçin.'}};
function show(){
if(standalone()||dismissed()||!isMobile()||document.getElementById('gm-a2hs')||!document.body)return;
var t=T[lang()],bar=document.createElement('div');bar.id='gm-a2hs';bar.dir=t.dir;bar.setAttribute('role','dialog');bar.setAttribute('aria-label',t.btn);
bar.style.cssText='position:fixed;inset-inline-start:12px;width:min(320px,calc(100vw - 24px));box-sizing:border-box;font-size:12px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:99999;background:#0B4F3F;color:#fff;border:1px solid #C9A961;border-radius:16px;padding:14px;box-shadow:0 12px 32px rgba(0,0,0,.35);font-family:inherit;max-width:520px;margin:0 auto';
bar.innerHTML='<div style="display:flex;gap:10px;align-items:flex-start"><img src="/logo.png" alt="" width="44" height="44" style="border-radius:10px;flex:0 0 auto"><div style="flex:1;min-width:0"><strong style="display:block;font-size:16px;line-height:1.4">'+t.title+'</strong><span style="display:block;font-size:13px;opacity:.92;line-height:1.5">'+t.sub+'</span><span id="gm-a2hs-help" style="display:none;font-size:13px;line-height:1.6;margin-top:8px;background:rgba(255,255,255,.12);border-radius:10px;padding:8px 10px"></span></div><button id="gm-a2hs-no" type="button" aria-label="'+t.close+'" style="background:transparent;color:#fff;border:0;font-size:14px;line-height:1;padding:6px 8px;cursor:pointer;white-space:nowrap">' + t.close + '</button></div><button id="gm-a2hs-yes" type="button" style="display:block;width:100%;margin-top:12px;background:#C9A961;color:#0B4F3F;border:0;border-radius:12px;padding:13px 16px;font-weight:800;font-family:inherit;font-size:16px;cursor:pointer">'+t.btn+'</button>';
document.body.appendChild(bar);
document.getElementById('gm-a2hs-no').onclick=function(){try{localStorage.setItem('gm_a2hs_dismissed_at',String(Date.now()));localStorage.removeItem('gm_a2hs_hide');}catch(_){}bar.remove();};
document.getElementById('gm-a2hs-yes').onclick=function(){
if(deferred){var p=deferred;deferred=null;p.prompt();if(p.userChoice)p.userChoice.then(function(c){if(c&&c.outcome==='accepted')bar.remove();});return;}
var h=document.getElementById('gm-a2hs-help');h.textContent=isIOS()?t.ios:t.other;h.style.display='block';};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(show,600);});else setTimeout(show,600);
})();
