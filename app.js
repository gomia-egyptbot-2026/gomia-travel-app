/* /en/ language boot */
(function(){try{var p=location.pathname;if(p==='/en'||p==='/en/'){document.documentElement.lang='en';document.documentElement.dir='ltr';}}catch(e){}})();
/* gm-single-observer: every patch rule shares ONE MutationObserver, with a circuit breaker.
   Before this, ten observers on document.body each wrote to the DOM and re-fired the others,
   which could feed each other forever and lock the page. */
(function(){
  if(window.__gmWatch) return;
  var fns=[], scheduled=false, running=false, runs=0, windowStart=Date.now(), dead=false;
  var mo=null;
  function run(){
    if(dead||running) return;
    var now=Date.now();
    if(now-windowStart>2000){ runs=0; windowStart=now; }
    if(++runs>25){ dead=true; try{ if(mo) mo.disconnect(); }catch(e){} try{ console.warn('gm-watch: patch rules stopped (mutation loop guard)'); }catch(e){} return; }
    running=true;
    try{ for(var i=0;i<fns.length;i++){ try{ fns[i](); }catch(e){} } }finally{ running=false; }
  }
  function start(){
    if(dead||mo||!document.body) return;
    mo=new MutationObserver(function(){ if(dead||running||scheduled) return; scheduled=true; setTimeout(function(){ scheduled=false; run(); },80); });
    mo.observe(document.body,{childList:true,subtree:true});
  }
  window.__gmWatch=function(fn){ if(typeof fn!=='function') return; fns.push(fn); };
  if(document.body) start(); else document.addEventListener('DOMContentLoaded',start);
})();
!function(e,t){"object"==typeof exports&&"object"==typeof module?module.exports=t():"function"==typeof define&&define.amd?define([],t):"object"==typeof exports?exports.supabase=t():e.supabase=t()}(self,(()=>(()=>{"use strict";var e,t,s,r,i={235:(e,t,s)=>{s.r(t),s.d(t,{AuthAdminApi:()=>ie,AuthApiError:()=>T,AuthClient:()=>ne,AuthError:()=>w,AuthImplicitGrantRedirectError:()=>x,AuthInvalidCredentialsError:()=>$,AuthInvalidTokenResponseError:()=>A,AuthPKCEGrantCodeExchangeError:()=>C,AuthRetryableFetchError:()=>R,AuthSessionMissingError:()=>j,AuthUnknownError:()=>E,AuthWeakPasswordError:()=>L,CustomAuthError:()=>O,GoTrueAdminApi:()=>K,GoTrueClient:()=>re,NavigatorLockAcquireTimeoutError:()=>X,isAuthApiError:()=>S,isAuthError:()=>k,isAuthRetryableFetchError:()=>I,isAuthSessionMissingError:()=>P,isAuthWeakPasswordError:()=>U,lockInternals:()=>Y,navigatorLock:()=>Z});const r="2.65.0",i={"X-Client-Info":`gotrue-js/${r}`},n="X-Supabase-Api-Version",o={"2024-01-01":{timestamp:Date.parse("2024-01-01T00:00:00.0Z"),name:"2024-01-01"}},a=()=>"undefined"!=typeof document,c={tested:!1,writable:!1},l=()=>{if(!a())return!1;try{if("object"!=typeof globalThis.localStorage)return!1}catch(e){return!1}if(c.tested)return c.writable;const e=`lswt-${Math.random()}${Math.random()}`;try{globalThis.localStorage.setItem(e,e),globalThis.localStorage.removeItem(e),c.tested=!0,c.writable=!0}catch(e){c.tested=!0,c.writable=!1}return c.writable};function h(e){const t={},s=new URL(e);if(s.hash&&"#"===s.hash[0])try{new URLSearchParams(s.hash.substring(1)).forEach(((e,s)=>{t[s]=e}))}catch(e){}return s.searchParams.forEach(((e,s)=>{t[s]=e})),t}const u=e=>{let t;return t=e||("undefined"==typeof fetch?(...e)=>Promise.resolve().then(s.bind(s,907)).then((({default:t})=>t(...e))):fetch),(...e)=>t(...e)},d=e=>"object"==typeof e&&null!==e&&"status"in e&&"ok"in e&&"json"in e&&"function"==typeof e.json,f=async(e,t,s)=>{await e.setItem(t,JSON.stringify(s))},p=async(e,t)=>{const s=await e.getItem(t);if(!s)return null;try{return JSON.parse(s)}catch(e){return s}},g=async(e,t)=>{await e.removeItem(t)};class y{constructor(){this.promise=new y.promiseConstructor(((e,t)=>{this.resolve=e,this.reject=t}))}}function v(e){const t=e.split(".");if(3!==t.length)throw new Error("JWT is not valid: not a JWT structure");if(!/^([a-z0-9_-]{4})*($|[a-z0-9_-]{3}=?$|[a-z0-9_-]{2}(==)?$)$/i.test(t[1]))throw new Error("JWT is not valid: payload is not in base64url format");const s=t[1];return JSON.parse(function(e){const t="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";let s,r,i,n,o,a,c,l="",h=0;for(e=e.replace("-","+").replace("_","/");h<e.length;)n=t.indexOf(e.charAt(h++)),o=t.indexOf(e.charAt(h++)),a=t.indexOf(e.charAt(h++)),c=t.indexOf(e.charAt(h++)),s=n<<2|o>>4,r=(15&o)<<4|a>>2,i=(3&a)<<6|c,l+=String.fromCharCode(s),64!=a&&0!=r&&(l+=String.fromCharCode(r)),64!=c&&0!=i&&(l+=String.fromCharCode(i));return l}(s))}function m(e){return("0"+e.toString(16)).substr(-2)}async function _(e,t,s=!1){const r=function(){const e=new Uint32Array(56);if("undefined"==typeof crypto){const e="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~",t=e.length;let s="";for(let r=0;r<56;r++)s+=e.charAt(Math.floor(Math.random()*t));return s}return crypto.getRandomValues(e),Array.from(e,m).join("")}();let i=r;s&&(i+="/PASSWORD_RECOVERY"),await f(e,`${t}-code-verifier`,i);const n=await async function(e){if("undefined"==typeof crypto||void 0===crypto.subtle||"undefined"==typeof TextEncoder)return console.warn("WebCrypto API is not supported. Code challenge method will default to use plain instead of sha256."),e;const t=await async function(e){const t=(new TextEncoder).encode(e),s=await crypto.subtle.digest("SHA-256",t),r=new Uint8Array(s);return Array.from(r).map((e=>String.fromCharCode(e))).join("")}(e);return btoa(t).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}(r);return[n,r===n?"plain":"s256"]}y.promiseConstructor=Promise;const b=/^2[0-9]{3}-(0[1-9]|1[0-2])-(0[1-9]|1[0-9]|2[0-9]|3[0-1])$/i;class w extends Error{constructor(e,t,s){super(e),this.__isAuthError=!0,this.name="AuthError",this.status=t,this.code=s}}function k(e){return"object"==typeof e&&null!==e&&"__isAuthError"in e}class T extends w{constructor(e,t,s){super(e,t,s),this.name="AuthApiError",this.status=t,this.code=s}}function S(e){return k(e)&&"AuthApiError"===e.name}class E extends w{constructor(e,t){super(e),this.name="AuthUnknownError",this.originalError=t}}class O extends w{constructor(e,t,s,r){super(e,s,r),this.name=t,this.status=s}}class j extends O{constructor(){super("Auth session missing!","AuthSessionMissingError",400,void 0)}}function P(e){return k(e)&&"AuthSessionMissingError"===e.name}class A extends O{constructor(){super("Auth session or user missing","AuthInvalidTokenResponseError",500,void 0)}}class $ extends O{constructor(e){super(e,"AuthInvalidCredentialsError",400,void 0)}}class x extends O{constructor(e,t=null){super(e,"AuthImplicitGrantRedirectError",500,void 0),this.details=null,this.details=t}toJSON(){return{name:this.name,message:this.message,status:this.status,details:this.details}}}class C extends O{constructor(e,t=null){super(e,"AuthPKCEGrantCodeExchangeError",500,void 0),this.details=null,this.details=t}toJSON(){return{name:this.name,message:this.message,status:this.status,details:this.details}}}class R extends O{constructor(e,t){super(e,"AuthRetryableFetchError",t,void 0)}}function I(e){return k(e)&&"AuthRetryableFetchError"===e.name}class L extends O{constructor(e,t,s){super(e,"AuthWeakPasswordError",t,"weak_password"),this.reasons=s}}function U(e){return k(e)&&"AuthWeakPasswordError"===e.name}const D=e=>e.msg||e.message||e.error_description||e.error||JSON.stringify(e),N=[502,503,504];async function F(e){var t;if(!d(e))throw new R(D(e),0);if(N.includes(e.status))throw new R(D(e),e.status);let s,r;try{s=await e.json()}catch(e){throw new E(D(e),e)}const i=function(e){const t=e.headers.get(n);if(!t)return null;if(!t.match(b))return null;try{return new Date(`${t}T00:00:00.0Z`)}catch(e){return null}}(e);if(i&&i.getTime()>=o["2024-01-01"].timestamp&&"object"==typeof s&&s&&"string"==typeof s.code?r=s.code:"object"==typeof s&&s&&"string"==typeof s.error_code&&(r=s.error_code),r){if("weak_password"===r)throw new L(D(s),e.status,(null===(t=s.weak_password)||void 0===t?void 0:t.reasons)||[]);if("session_not_found"===r)throw new j}else if("object"==typeof s&&s&&"object"==typeof s.weak_password&&s.weak_password&&Array.isArray(s.weak_password.reasons)&&s.weak_password.reasons.length&&s.weak_password.reasons.reduce(((e,t)=>e&&"string"==typeof t),!0))throw new L(D(s),e.status,s.weak_password.reasons);throw new T(D(s),e.status||500,r)}async function M(e,t,s,r){var i;const a=Object.assign({},null==r?void 0:r.headers);a[n]||(a[n]=o["2024-01-01"].name),(null==r?void 0:r.jwt)&&(a.Authorization=`Bearer ${r.jwt}`);const c=null!==(i=null==r?void 0:r.query)&&void 0!==i?i:{};(null==r?void 0:r.redirectTo)&&(c.redirect_to=r.redirectTo);const l=Object.keys(c).length?"?"+new URLSearchParams(c).toString():"",h=await async function(e,t,s,r,i,n){const o=((e,t,s,r)=>{const i={method:e,headers:(null==t?void 0:t.headers)||{}};return"GET"===e?i:(i.headers=Object.assign({"Content-Type":"application/json;charset=UTF-8"},null==t?void 0:t.headers),i.body=JSON.stringify(r),Object.assign(Object.assign({},i),s))})(t,r,{},n);let a;try{a=await e(s,Object.assign({},o))}catch(e){throw console.error(e),new R(D(e),0)}if(a.ok||await F(a),null==r?void 0:r.noResolveJson)return a;try{return await a.json()}catch(e){await F(e)}}(e,t,s+l,{headers:a,noResolveJson:null==r?void 0:r.noResolveJson},0,null==r?void 0:r.body);return(null==r?void 0:r.xform)?null==r?void 0:r.xform(h):{data:Object.assign({},h),error:null}}function B(e){var t;let s=null;var r;return function(e){return e.access_token&&e.refresh_token&&e.expires_in}(e)&&(s=Object.assign({},e),e.expires_at||(s.expires_at=(r=e.expires_in,Math.round(Date.now()/1e3)+r))),{data:{session:s,user:null!==(t=e.user)&&void 0!==t?t:e},error:null}}function q(e){const t=B(e);return!t.error&&e.weak_password&&"object"==typeof e.weak_password&&Array.isArray(e.weak_password.reasons)&&e.weak_password.reasons.length&&e.weak_password.message&&"string"==typeof e.weak_password.message&&e.weak_password.reasons.reduce(((e,t)=>e&&"string"==typeof t),!0)&&(t.data.weak_password=e.weak_password),t}function z(e){var t;return{data:{user:null!==(t=e.user)&&void 0!==t?t:e},error:null}}function H(e){return{data:e,error:null}}function J(e){const{action_link:t,email_otp:s,hashed_token:r,redirect_to:i,verification_type:n}=e,o=function(e,t){var s={};for(var r in e)Object.prototype.hasOwnProperty.call(e,r)&&t.indexOf(r)<0&&(s[r]=e[r]);if(null!=e&&"function"==typeof Object.getOwnPropertySymbols){var i=0;for(r=Object.getOwnPropertySymbols(e);i<r.length;i++)t.indexOf(r[i])<0&&Object.prototype.propertyIsEnumerable.call(e,r[i])&&(s[r[i]]=e[r[i]])}return s}(e,["action_link","email_otp","hashed_token","redirect_to","verification_type"]);return{data:{properties:{action_link:t,email_otp:s,hashed_token:r,redirect_to:i,verification_type:n},user:Object.assign({},o)},error:null}}function G(e){return e}class K{constructor({url:e="",headers:t={},fetch:s}){this.url=e,this.headers=t,this.fetch=u(s),this.mfa={listFactors:this._listFactors.bind(this),deleteFactor:this._deleteFactor.bind(this)}}async signOut(e,t="global"){try{return await M(this.fetch,"POST",`${this.url}/logout?scope=${t}`,{headers:this.headers,jwt:e,noResolveJson:!0}),{data:null,error:null}}catch(e){if(k(e))return{data:null,error:e};throw e}}async inviteUserByEmail(e,t={}){try{return await M(this.fetch,"POST",`${this.url}/invite`,{body:{email:e,data:t.data},headers:this.headers,redirectTo:t.redirectTo,xform:z})}catch(e){if(k(e))return{data:{user:null},error:e};throw e}}async generateLink(e){try{const{options:t}=e,s=function(e,t){var s={};for(var r in e)Object.prototype.hasOwnProperty.call(e,r)&&t.indexOf(r)<0&&(s[r]=e[r]);if(null!=e&&"function"==typeof Object.getOwnPropertySymbols){var i=0;for(r=Object.getOwnPropertySymbols(e);i<r.length;i++)t.indexOf(r[i])<0&&Object.prototype.propertyIsEnumerable.call(e,r[i])&&(s[r[i]]=e[r[i]])}return s}(e,["options"]),r=Object.assign(Object.assign({},s),t);return"newEmail"in s&&(r.new_email=null==s?void 0:s.newEmail,delete r.newEmail),await M(this.fetch,"POST",`${this.url}/admin/generate_link`,{body:r,headers:this.headers,xform:J,redirectTo:null==t?void 0:t.redirectTo})}catch(e){if(k(e))return{data:{properties:null,user:null},error:e};throw e}}async createUser(e){try{return await M(this.fetch,"POST",`${this.url}/admin/users`,{body:e,headers:this.headers,xform:z})}catch(e){if(k(e))return{data:{user:null},error:e};throw e}}async listUsers(e){var t,s,r,i,n,o,a;try{const c={nextPage:null,lastPage:0,total:0},l=await M(this.fetch,"GET",`${this.url}/admin/users`,{headers:this.headers,noResolveJson:!0,query:{page:null!==(s=null===(t=null==e?void 0:e.page)||void 0===t?void 0:t.toString())&&void 0!==s?s:"",per_page:null!==(i=null===(r=null==e?void 0:e.perPage)||void 0===r?void 0:r.toString())&&void 0!==i?i:""},xform:G});if(l.error)throw l.error;const h=await l.json(),u=null!==(n=l.headers.get("x-total-count"))&&void 0!==n?n:0,d=null!==(a=null===(o=l.headers.get("link"))||void 0===o?void 0:o.split(","))&&void 0!==a?a:[];return d.length>0&&(d.forEach((e=>{const t=parseInt(e.split(";")[0].split("=")[1].substring(0,1)),s=JSON.parse(e.split(";")[1].split("=")[1]);c[`${s}Page`]=t})),c.total=parseInt(u)),{data:Object.assign(Object.assign({},h),c),error:null}}catch(e){if(k(e))return{data:{users:[]},error:e};throw e}}async getUserById(e){try{return await M(this.fetch,"GET",`${this.url}/admin/users/${e}`,{headers:this.headers,xform:z})}catch(e){if(k(e))return{data:{user:null},error:e};throw e}}async updateUserById(e,t){try{return await M(this.fetch,"PUT",`${this.url}/admin/users/${e}`,{body:t,headers:this.headers,xform:z})}catch(e){if(k(e))return{data:{user:null},error:e};throw e}}async deleteUser(e,t=!1){try{return await M(this.fetch,"DELETE",`${this.url}/admin/users/${e}`,{headers:this.headers,body:{should_soft_delete:t},xform:z})}catch(e){if(k(e))return{data:{user:null},error:e};throw e}}async _listFactors(e){try{const{data:t,error:s}=await M(this.fetch,"GET",`${this.url}/admin/users/${e.userId}/factors`,{headers:this.headers,xform:e=>({data:{factors:e},error:null})});return{data:t,error:s}}catch(e){if(k(e))return{data:null,error:e};throw e}}async _deleteFactor(e){try{return{data:await M(this.fetch,"DELETE",`${this.url}/admin/users/${e.userId}/factors/${e.id}`,{headers:this.headers}),error:null}}catch(e){if(k(e))return{data:null,error:e};throw e}}}const W={getItem:e=>l()?globalThis.localStorage.getItem(e):null,setItem:(e,t)=>{l()&&globalThis.localStorage.setItem(e,t)},removeItem:e=>{l()&&globalThis.localStorage.removeItem(e)}};function V(e={}){return{getItem:t=>e[t]||null,setItem:(t,s)=>{e[t]=s},removeItem:t=>{delete e[t]}}}const Y={debug:!!(globalThis&&l()&&globalThis.localStorage&&"true"===globalThis.localStorage.getItem("supabase.gotrue-js.locks.debug"))};class Q extends Error{constructor(e){super(e),this.isAcquireTimeout=!0}}class X extends Q{}async function Z(e,t,s){Y.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquire lock",e,t);const r=new globalThis.AbortController;return t>0&&setTimeout((()=>{r.abort(),Y.debug&&console.log("@supabase/gotrue-js: navigatorLock acquire timed out",e)}),t),await globalThis.navigator.locks.request(e,0===t?{mode:"exclusive",ifAvailable:!0}:{mode:"exclusive",signal:r.signal},(async r=>{if(!r){if(0===t)throw Y.debug&&console.log("@supabase/gotrue-js: navigatorLock: not immediately available",e),new X(`Acquiring an exclusive Navigator LockManager lock "${e}" immediately failed`);if(Y.debug)try{const e=await globalThis.navigator.locks.query();console.log("@supabase/gotrue-js: Navigator LockManager state",JSON.stringify(e,null,"  "))}catch(e){console.warn("@supabase/gotrue-js: Error when querying Navigator LockManager state",e)}return console.warn("@supabase/gotrue-js: Navigator LockManager returned a null lock when using #request without ifAvailable set to true, it appears this browser is not following the LockManager spec https://developer.mozilla.org/en-US/docs/Web/API/LockManager/request"),await s()}Y.debug&&console.log("@supabase/gotrue-js: navigatorLock: acquired",e,r.name);try{return await s()}finally{Y.debug&&console.log("@supabase/gotrue-js: navigatorLock: released",e,r.name)}}))}!function(){if("object"!=typeof globalThis)try{Object.defineProperty(Object.prototype,"__magic__",{get:function(){return this},configurable:!0}),__magic__.globalThis=__magic__,delete Object.prototype.__magic__}catch(e){"undefined"!=typeof self&&(self.globalThis=self)}}();const ee={url:"http://localhost:9999",storageKey:"supabase.auth.token",autoRefreshToken:!0,persistSession:!0,detectSessionInUrl:!0,headers:i,flowType:"implicit",debug:!1,hasCustomAuthorizationHeader:!1},te=3e4;async function se(e,t,s){return await s()}class re{constructor(e){var t,s;this.memoryStorage=null,this.stateChangeEmitters=new Map,this.autoRefreshTicker=null,this.visibilityChangedCallback=null,this.refreshingDeferred=null,this.initializePromise=null,this.detectSessionInUrl=!0,this.hasCustomAuthorizationHeader=!1,this.suppressGetSessionWarning=!1,this.lockAcquired=!1,this.pendingInLock=[],this.broadcastChannel=null,this.logger=console.log,this.instanceID=re.nextInstanceID,re.nextInstanceID+=1,this.instanceID>0&&a()&&console.warn("Multiple GoTrueClient instances detected in the same browser context. It is not an error, but this should be avoided as it may produce undefined behavior when used concurrently under the same storage key.");const r=Object.assign(Object.assign({},ee),e);if(this.logDebugMessages=!!r.debug,"function"==typeof r.debug&&(this.logger=r.debug),this.persistSession=r.persistSession,this.storageKey=r.storageKey,this.autoRefreshToken=r.autoRefreshToken,this.admin=new K({url:r.url,headers:r.headers,fetch:r.fetch}),this.url=r.url,this.headers=r.headers,this.fetch=u(r.fetch),this.lock=r.lock||se,this.detectSessionInUrl=r.detectSessionInUrl,this.flowType=r.flowType,this.hasCustomAuthorizationHeader=r.hasCustomAuthorizationHeader,r.lock?this.lock=r.lock:a()&&(null===(t=null===globalThis||void 0===globalThis?void 0:globalThis.navigator)||void 0===t?void 0:t.locks)?this.lock=Z:this.lock=se,this.mfa={verify:this._verify.bind(this),enroll:this._enroll.bind(this),unenroll:this._unenroll.bind(this),challenge:this._challenge.bind(this),listFactors:this._listFactors.bind(this),challengeAndVerify:this._challengeAndVerify.bind(this),getAuthenticatorAssuranceLevel:this._getAuthenticatorAssuranceLevel.bind(this)},this.persistSession?r.storage?this.storage=r.storage:l()?this.storage=W:(this.memoryStorage={},this.storage=V(this.memoryStorage)):(this.memoryStorage={},this.storage=V(this.memoryStorage)),a()&&globalThis.BroadcastChannel&&this.persistSession&&this.storageKey){try{this.broadcastChannel=new globalThis.BroadcastChannel(this.storageKey)}catch(e){console.error("Failed to create a new BroadcastChannel, multi-tab state changes will not be available",e)}null===(s=this.broadcastChannel)||void 0===s||s.addEventListener("message",(async e=>{this._debug("received broadcast notification from other tab or client",e),await this._notifyAllSubscribers(e.data.event,e.data.session,!1)}))}this.initialize()}_debug(...e){return this.logDebugMessages&&this.logger(`GoTrueClient@${this.instanceID} (${r}) ${(new Date).toISOString()}`,...e),this}async initialize(){return this.initializePromise||(this.initializePromise=(async()=>await this._acquireLock(-1,(async()=>await this._initialize())))()),await this.initializePromise}async _initialize(){try{const e=!!a()&&await this._isPKCEFlow();if(this._debug("#_initialize()","begin","is PKCE flow",e),e||this.detectSessionInUrl&&this._isImplicitGrantFlow()){const{data:t,error:s}=await this._getSessionFromURL(e);if(s)return this._debug("#_initialize()","error detecting session from URL",s),"Identity is already linked"===(null==s?void 0:s.message)||"Identity is already linked to another user"===(null==s?void 0:s.message)||await this._removeSession(),{error:s};const{session:r,redirectType:i}=t;return this._debug("#_initialize()","detected session in URL",r,"redirect type",i),await this._saveSession(r),setTimeout((async()=>{"recovery"===i?await this._notifyAllSubscribers("PASSWORD_RECOVERY",r):await this._notifyAllSubscribers("SIGNED_IN",r)}),0),{error:null}}return await this._recoverAndRefresh(),{error:null}}catch(e){return k(e)?{error:e}:{error:new E("Unexpected error during initialization",e)}}finally{await this._handleVisibilityChange(),this._debug("#_initialize()","end")}}async signInAnonymously(e){var t,s,r;try{const i=await M(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,body:{data:null!==(s=null===(t=null==e?void 0:e.options)||void 0===t?void 0:t.data)&&void 0!==s?s:{},gotrue_meta_security:{captcha_token:null===(r=null==e?void 0:e.options)||void 0===r?void 0:r.captchaToken}},xform:B}),{data:n,error:o}=i;if(o||!n)return{data:{user:null,session:null},error:o};const a=n.session,c=n.user;return n.session&&(await this._saveSession(n.session),await this._notifyAllSubscribers("SIGNED_IN",a)),{data:{user:c,session:a},error:null}}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async signUp(e){var t,s,r;try{let i;if("email"in e){const{email:s,password:r,options:n}=e;let o=null,a=null;"pkce"===this.flowType&&([o,a]=await _(this.storage,this.storageKey)),i=await M(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,redirectTo:null==n?void 0:n.emailRedirectTo,body:{email:s,password:r,data:null!==(t=null==n?void 0:n.data)&&void 0!==t?t:{},gotrue_meta_security:{captcha_token:null==n?void 0:n.captchaToken},code_challenge:o,code_challenge_method:a},xform:B})}else{if(!("phone"in e))throw new $("You must provide either an email or phone number and a password");{const{phone:t,password:n,options:o}=e;i=await M(this.fetch,"POST",`${this.url}/signup`,{headers:this.headers,body:{phone:t,password:n,data:null!==(s=null==o?void 0:o.data)&&void 0!==s?s:{},channel:null!==(r=null==o?void 0:o.channel)&&void 0!==r?r:"sms",gotrue_meta_security:{captcha_token:null==o?void 0:o.captchaToken}},xform:B})}}const{data:n,error:o}=i;if(o||!n)return{data:{user:null,session:null},error:o};const a=n.session,c=n.user;return n.session&&(await this._saveSession(n.session),await this._notifyAllSubscribers("SIGNED_IN",a)),{data:{user:c,session:a},error:null}}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async signInWithPassword(e){try{let t;if("email"in e){const{email:s,password:r,options:i}=e;t=await M(this.fetch,"POST",`${this.url}/token?grant_type=password`,{headers:this.headers,body:{email:s,password:r,gotrue_meta_security:{captcha_token:null==i?void 0:i.captchaToken}},xform:q})}else{if(!("phone"in e))throw new $("You must provide either an email or phone number and a password");{const{phone:s,password:r,options:i}=e;t=await M(this.fetch,"POST",`${this.url}/token?grant_type=password`,{headers:this.headers,body:{phone:s,password:r,gotrue_meta_security:{captcha_token:null==i?void 0:i.captchaToken}},xform:q})}}const{data:s,error:r}=t;return r?{data:{user:null,session:null},error:r}:s&&s.session&&s.user?(s.session&&(await this._saveSession(s.session),await this._notifyAllSubscribers("SIGNED_IN",s.session)),{data:Object.assign({user:s.user,session:s.session},s.weak_password?{weakPassword:s.weak_password}:null),error:r}):{data:{user:null,session:null},error:new A}}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async signInWithOAuth(e){var t,s,r,i;return await this._handleProviderSignIn(e.provider,{redirectTo:null===(t=e.options)||void 0===t?void 0:t.redirectTo,scopes:null===(s=e.options)||void 0===s?void 0:s.scopes,queryParams:null===(r=e.options)||void 0===r?void 0:r.queryParams,skipBrowserRedirect:null===(i=e.options)||void 0===i?void 0:i.skipBrowserRedirect})}async exchangeCodeForSession(e){return await this.initializePromise,this._acquireLock(-1,(async()=>this._exchangeCodeForSession(e)))}async _exchangeCodeForSession(e){const t=await p(this.storage,`${this.storageKey}-code-verifier`),[s,r]=(null!=t?t:"").split("/");try{const{data:t,error:i}=await M(this.fetch,"POST",`${this.url}/token?grant_type=pkce`,{headers:this.headers,body:{auth_code:e,code_verifier:s},xform:B});if(await g(this.storage,`${this.storageKey}-code-verifier`),i)throw i;return t&&t.session&&t.user?(t.session&&(await this._saveSession(t.session),await this._notifyAllSubscribers("SIGNED_IN",t.session)),{data:Object.assign(Object.assign({},t),{redirectType:null!=r?r:null}),error:i}):{data:{user:null,session:null,redirectType:null},error:new A}}catch(e){if(k(e))return{data:{user:null,session:null,redirectType:null},error:e};throw e}}async signInWithIdToken(e){try{const{options:t,provider:s,token:r,access_token:i,nonce:n}=e,o=await M(this.fetch,"POST",`${this.url}/token?grant_type=id_token`,{headers:this.headers,body:{provider:s,id_token:r,access_token:i,nonce:n,gotrue_meta_security:{captcha_token:null==t?void 0:t.captchaToken}},xform:B}),{data:a,error:c}=o;return c?{data:{user:null,session:null},error:c}:a&&a.session&&a.user?(a.session&&(await this._saveSession(a.session),await this._notifyAllSubscribers("SIGNED_IN",a.session)),{data:a,error:c}):{data:{user:null,session:null},error:new A}}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async signInWithOtp(e){var t,s,r,i,n;try{if("email"in e){const{email:r,options:i}=e;let n=null,o=null;"pkce"===this.flowType&&([n,o]=await _(this.storage,this.storageKey));const{error:a}=await M(this.fetch,"POST",`${this.url}/otp`,{headers:this.headers,body:{email:r,data:null!==(t=null==i?void 0:i.data)&&void 0!==t?t:{},create_user:null===(s=null==i?void 0:i.shouldCreateUser)||void 0===s||s,gotrue_meta_security:{captcha_token:null==i?void 0:i.captchaToken},code_challenge:n,code_challenge_method:o},redirectTo:null==i?void 0:i.emailRedirectTo});return{data:{user:null,session:null},error:a}}if("phone"in e){const{phone:t,options:s}=e,{data:o,error:a}=await M(this.fetch,"POST",`${this.url}/otp`,{headers:this.headers,body:{phone:t,data:null!==(r=null==s?void 0:s.data)&&void 0!==r?r:{},create_user:null===(i=null==s?void 0:s.shouldCreateUser)||void 0===i||i,gotrue_meta_security:{captcha_token:null==s?void 0:s.captchaToken},channel:null!==(n=null==s?void 0:s.channel)&&void 0!==n?n:"sms"}});return{data:{user:null,session:null,messageId:null==o?void 0:o.message_id},error:a}}throw new $("You must provide either an email or phone number.")}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async verifyOtp(e){var t,s;try{let r,i;"options"in e&&(r=null===(t=e.options)||void 0===t?void 0:t.redirectTo,i=null===(s=e.options)||void 0===s?void 0:s.captchaToken);const{data:n,error:o}=await M(this.fetch,"POST",`${this.url}/verify`,{headers:this.headers,body:Object.assign(Object.assign({},e),{gotrue_meta_security:{captcha_token:i}}),redirectTo:r,xform:B});if(o)throw o;if(!n)throw new Error("An error occurred on token verification.");const a=n.session,c=n.user;return(null==a?void 0:a.access_token)&&(await this._saveSession(a),await this._notifyAllSubscribers("recovery"==e.type?"PASSWORD_RECOVERY":"SIGNED_IN",a)),{data:{user:c,session:a},error:null}}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async signInWithSSO(e){var t,s,r;try{let i=null,n=null;return"pkce"===this.flowType&&([i,n]=await _(this.storage,this.storageKey)),await M(this.fetch,"POST",`${this.url}/sso`,{body:Object.assign(Object.assign(Object.assign(Object.assign(Object.assign({},"providerId"in e?{provider_id:e.providerId}:null),"domain"in e?{domain:e.domain}:null),{redirect_to:null!==(s=null===(t=e.options)||void 0===t?void 0:t.redirectTo)&&void 0!==s?s:void 0}),(null===(r=null==e?void 0:e.options)||void 0===r?void 0:r.captchaToken)?{gotrue_meta_security:{captcha_token:e.options.captchaToken}}:null),{skip_http_redirect:!0,code_challenge:i,code_challenge_method:n}),headers:this.headers,xform:H})}catch(e){if(k(e))return{data:null,error:e};throw e}}async reauthenticate(){return await this.initializePromise,await this._acquireLock(-1,(async()=>await this._reauthenticate()))}async _reauthenticate(){try{return await this._useSession((async e=>{const{data:{session:t},error:s}=e;if(s)throw s;if(!t)throw new j;const{error:r}=await M(this.fetch,"GET",`${this.url}/reauthenticate`,{headers:this.headers,jwt:t.access_token});return{data:{user:null,session:null},error:r}}))}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async resend(e){try{const t=`${this.url}/resend`;if("email"in e){const{email:s,type:r,options:i}=e,{error:n}=await M(this.fetch,"POST",t,{headers:this.headers,body:{email:s,type:r,gotrue_meta_security:{captcha_token:null==i?void 0:i.captchaToken}},redirectTo:null==i?void 0:i.emailRedirectTo});return{data:{user:null,session:null},error:n}}if("phone"in e){const{phone:s,type:r,options:i}=e,{data:n,error:o}=await M(this.fetch,"POST",t,{headers:this.headers,body:{phone:s,type:r,gotrue_meta_security:{captcha_token:null==i?void 0:i.captchaToken}}});return{data:{user:null,session:null,messageId:null==n?void 0:n.message_id},error:o}}throw new $("You must provide either an email or phone number and a type")}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async getSession(){return await this.initializePromise,await this._acquireLock(-1,(async()=>this._useSession((async e=>e))))}async _acquireLock(e,t){this._debug("#_acquireLock","begin",e);try{if(this.lockAcquired){const e=this.pendingInLock.length?this.pendingInLock[this.pendingInLock.length-1]:Promise.resolve(),s=(async()=>(await e,await t()))();return this.pendingInLock.push((async()=>{try{await s}catch(e){}})()),s}return await this.lock(`lock:${this.storageKey}`,e,(async()=>{this._debug("#_acquireLock","lock acquired for storage key",this.storageKey);try{this.lockAcquired=!0;const e=t();for(this.pendingInLock.push((async()=>{try{await e}catch(e){}})()),await e;this.pendingInLock.length;){const e=[...this.pendingInLock];await Promise.all(e),this.pendingInLock.splice(0,e.length)}return await e}finally{this._debug("#_acquireLock","lock released for storage key",this.storageKey),this.lockAcquired=!1}}))}finally{this._debug("#_acquireLock","end")}}async _useSession(e){this._debug("#_useSession","begin");try{const t=await this.__loadSession();return await e(t)}finally{this._debug("#_useSession","end")}}async __loadSession(){this._debug("#__loadSession()","begin"),this.lockAcquired||this._debug("#__loadSession()","used outside of an acquired lock!",(new Error).stack);try{let e=null;const t=await p(this.storage,this.storageKey);if(this._debug("#getSession()","session from storage",t),null!==t&&(this._isValidSession(t)?e=t:(this._debug("#getSession()","session from storage is not valid"),await this._removeSession())),!e)return{data:{session:null},error:null};const s=!!e.expires_at&&e.expires_at<=Date.now()/1e3;if(this._debug("#__loadSession()",`session has${s?"":" not"} expired`,"expires_at",e.expires_at),!s){if(this.storage.isServer){let t=this.suppressGetSessionWarning;e=new Proxy(e,{get:(e,s,r)=>(t||"user"!==s||(console.warn("Using the user object as returned from supabase.auth.getSession() or from some supabase.auth.onAuthStateChange() events could be insecure! This value comes directly from the storage medium (usually cookies on the server) and many not be authentic. Use supabase.auth.getUser() instead which authenticates the data by contacting the Supabase Auth server."),t=!0,this.suppressGetSessionWarning=!0),Reflect.get(e,s,r))})}return{data:{session:e},error:null}}const{session:r,error:i}=await this._callRefreshToken(e.refresh_token);return i?{data:{session:null},error:i}:{data:{session:r},error:null}}finally{this._debug("#__loadSession()","end")}}async getUser(e){return e?await this._getUser(e):(await this.initializePromise,await this._acquireLock(-1,(async()=>await this._getUser())))}async _getUser(e){try{return e?await M(this.fetch,"GET",`${this.url}/user`,{headers:this.headers,jwt:e,xform:z}):await this._useSession((async e=>{var t,s,r;const{data:i,error:n}=e;if(n)throw n;return(null===(t=i.session)||void 0===t?void 0:t.access_token)||this.hasCustomAuthorizationHeader?await M(this.fetch,"GET",`${this.url}/user`,{headers:this.headers,jwt:null!==(r=null===(s=i.session)||void 0===s?void 0:s.access_token)&&void 0!==r?r:void 0,xform:z}):{data:{user:null},error:new j}}))}catch(e){if(k(e))return P(e)&&(await this._removeSession(),await g(this.storage,`${this.storageKey}-code-verifier`),await this._notifyAllSubscribers("SIGNED_OUT",null)),{data:{user:null},error:e};throw e}}async updateUser(e,t={}){return await this.initializePromise,await this._acquireLock(-1,(async()=>await this._updateUser(e,t)))}async _updateUser(e,t={}){try{return await this._useSession((async s=>{const{data:r,error:i}=s;if(i)throw i;if(!r.session)throw new j;const n=r.session;let o=null,a=null;"pkce"===this.flowType&&null!=e.email&&([o,a]=await _(this.storage,this.storageKey));const{data:c,error:l}=await M(this.fetch,"PUT",`${this.url}/user`,{headers:this.headers,redirectTo:null==t?void 0:t.emailRedirectTo,body:Object.assign(Object.assign({},e),{code_challenge:o,code_challenge_method:a}),jwt:n.access_token,xform:z});if(l)throw l;return n.user=c.user,await this._saveSession(n),await this._notifyAllSubscribers("USER_UPDATED",n),{data:{user:n.user},error:null}}))}catch(e){if(k(e))return{data:{user:null},error:e};throw e}}_decodeJWT(e){return v(e)}async setSession(e){return await this.initializePromise,await this._acquireLock(-1,(async()=>await this._setSession(e)))}async _setSession(e){try{if(!e.access_token||!e.refresh_token)throw new j;const t=Date.now()/1e3;let s=t,r=!0,i=null;const n=v(e.access_token);if(n.exp&&(s=n.exp,r=s<=t),r){const{session:t,error:s}=await this._callRefreshToken(e.refresh_token);if(s)return{data:{user:null,session:null},error:s};if(!t)return{data:{user:null,session:null},error:null};i=t}else{const{data:r,error:n}=await this._getUser(e.access_token);if(n)throw n;i={access_token:e.access_token,refresh_token:e.refresh_token,user:r.user,token_type:"bearer",expires_in:s-t,expires_at:s},await this._saveSession(i),await this._notifyAllSubscribers("SIGNED_IN",i)}return{data:{user:i.user,session:i},error:null}}catch(e){if(k(e))return{data:{session:null,user:null},error:e};throw e}}async refreshSession(e){return await this.initializePromise,await this._acquireLock(-1,(async()=>await this._refreshSession(e)))}async _refreshSession(e){try{return await this._useSession((async t=>{var s;if(!e){const{data:r,error:i}=t;if(i)throw i;e=null!==(s=r.session)&&void 0!==s?s:void 0}if(!(null==e?void 0:e.refresh_token))throw new j;const{session:r,error:i}=await this._callRefreshToken(e.refresh_token);return i?{data:{user:null,session:null},error:i}:r?{data:{user:r.user,session:r},error:null}:{data:{user:null,session:null},error:null}}))}catch(e){if(k(e))return{data:{user:null,session:null},error:e};throw e}}async _getSessionFromURL(e){try{if(!a())throw new x("No browser detected.");if("implicit"===this.flowType&&!this._isImplicitGrantFlow())throw new x("Not a valid implicit grant flow url.");if("pkce"==this.flowType&&!e)throw new C("Not a valid PKCE flow url.");const t=h(window.location.href);if(e){if(!t.code)throw new C("No code detected.");const{data:e,error:s}=await this._exchangeCodeForSession(t.code);if(s)throw s;const r=new URL(window.location.href);return r.searchParams.delete("code"),window.history.replaceState(window.history.state,"",r.toString()),{data:{session:e.session,redirectType:null},error:null}}if(t.error||t.error_description||t.error_code)throw new x(t.error_description||"Error in URL with unspecified error_description",{error:t.error||"unspecified_error",code:t.error_code||"unspecified_code"});const{provider_token:s,provider_refresh_token:r,access_token:i,refresh_token:n,expires_in:o,expires_at:c,token_type:l}=t;if(!(i&&o&&n&&l))throw new x("No session defined in URL");const u=Math.round(Date.now()/1e3),d=parseInt(o);let f=u+d;c&&(f=parseInt(c));const p=f-u;1e3*p<=te&&console.warn(`@supabase/gotrue-js: Session as retrieved from URL expires in ${p}s, should have been closer to ${d}s`);const g=f-d;u-g>=120?console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued over 120s ago, URL could be stale",g,f,u):u-g<0&&console.warn("@supabase/gotrue-js: Session as retrieved from URL was issued in the future? Check the device clock for skew",g,f,u);const{data:y,error:v}=await this._getUser(i);if(v)throw v;const m={provider_token:s,provider_refresh_token:r,access_token:i,expires_in:d,expires_at:f,refresh_token:n,token_type:l,user:y.user};return window.location.hash="",this._debug("#_getSessionFromURL()","clearing window.location.hash"),{data:{session:m,redirectType:t.type},error:null}}catch(e){if(k(e))return{data:{session:null,redirectType:null},error:e};throw e}}_isImplicitGrantFlow(){const e=h(window.location.href);return!(!a()||!e.access_token&&!e.error_description)}async _isPKCEFlow(){const e=h(window.location.href),t=await p(this.storage,`${this.storageKey}-code-verifier`);return!(!e.code||!t)}async signOut(e={scope:"global"}){return await this.initializePromise,await this._acquireLock(-1,(async()=>await this._signOut(e)))}async _signOut({scope:e}={scope:"global"}){return await this._useSession((async t=>{var s;const{data:r,error:i}=t;if(i)return{error:i};const n=null===(s=r.session)||void 0===s?void 0:s.access_token;if(n){const{error:t}=await this.admin.signOut(n,e);if(t&&(!S(t)||404!==t.status&&401!==t.status&&403!==t.status))return{error:t}}return"others"!==e&&(await this._removeSession(),await g(this.storage,`${this.storageKey}-code-verifier`),await this._notifyAllSubscribers("SIGNED_OUT",null)),{error:null}}))}onAuthStateChange(e){const t="xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,(function(e){const t=16*Math.random()|0;return("x"==e?t:3&t|8).toString(16)})),s={id:t,callback:e,unsubscribe:()=>{this._debug("#unsubscribe()","state change callback with id removed",t),this.stateChangeEmitters.delete(t)}};return this._debug("#onAuthStateChange()","registered callback with id",t),this.stateChangeEmitters.set(t,s),(async()=>{await this.initializePromise,await this._acquireLock(-1,(async()=>{this._emitInitialSession(t)}))})(),{data:{subscription:s}}}async _emitInitialSession(e){return await this._useSession((async t=>{var s,r;try{const{data:{session:r},error:i}=t;if(i)throw i;await(null===(s=this.stateChangeEmitters.get(e))||void 0===s?void 0:s.callback("INITIAL_SESSION",r)),this._debug("INITIAL_SESSION","callback id",e,"session",r)}catch(t){await(null===(r=this.stateChangeEmitters.get(e))||void 0===r?void 0:r.callback("INITIAL_SESSION",null)),this._debug("INITIAL_SESSION","callback id",e,"error",t),console.error(t)}}))}async resetPasswordForEmail(e,t={}){let s=null,r=null;"pkce"===this.flowType&&([s,r]=await _(this.storage,this.storageKey,!0));try{return await M(this.fetch,"POST",`${this.url}/recover`,{body:{email:e,code_challenge:s,code_challenge_method:r,gotrue_meta_security:{captcha_token:t.captchaToken}},headers:this.headers,redirectTo:t.redirectTo})}catch(e){if(k(e))return{data:null,error:e};throw e}}async getUserIdentities(){var e;try{const{data:t,error:s}=await this.getUser();if(s)throw s;return{data:{identities:null!==(e=t.user.identities)&&void 0!==e?e:[]},error:null}}catch(e){if(k(e))return{data:null,error:e};throw e}}async linkIdentity(e){var t;try{const{data:s,error:r}=await this._useSession((async t=>{var s,r,i,n,o;const{data:a,error:c}=t;if(c)throw c;const l=await this._getUrlForProvider(`${this.url}/user/identities/authorize`,e.provider,{redirectTo:null===(s=e.options)||void 0===s?void 0:s.redirectTo,scopes:null===(r=e.options)||void 0===r?void 0:r.scopes,queryParams:null===(i=e.options)||void 0===i?void 0:i.queryParams,skipBrowserRedirect:!0});return await M(this.fetch,"GET",l,{headers:this.headers,jwt:null!==(o=null===(n=a.session)||void 0===n?void 0:n.access_token)&&void 0!==o?o:void 0})}));if(r)throw r;return a()&&!(null===(t=e.options)||void 0===t?void 0:t.skipBrowserRedirect)&&window.location.assign(null==s?void 0:s.url),{data:{provider:e.provider,url:null==s?void 0:s.url},error:null}}catch(t){if(k(t))return{data:{provider:e.provider,url:null},error:t};throw t}}async unlinkIdentity(e){try{return await this._useSession((async t=>{var s,r;const{data:i,error:n}=t;if(n)throw n;return await M(this.fetch,"DELETE",`${this.url}/user/identities/${e.identity_id}`,{headers:this.headers,jwt:null!==(r=null===(s=i.session)||void 0===s?void 0:s.access_token)&&void 0!==r?r:void 0})}))}catch(e){if(k(e))return{data:null,error:e};throw e}}async _refreshAccessToken(e){const t=`#_refreshAccessToken(${e.substring(0,5)}...)`;this._debug(t,"begin");try{const i=Date.now();return await(s=async s=>(s>0&&await async function(e){return await new Promise((t=>{setTimeout((()=>t(null)),e)}))}(200*Math.pow(2,s-1)),this._debug(t,"refreshing attempt",s),await M(this.fetch,"POST",`${this.url}/token?grant_type=refresh_token`,{body:{refresh_token:e},headers:this.headers,xform:B})),r=(e,t)=>{const s=200*Math.pow(2,e);return t&&I(t)&&Date.now()+s-i<te},new Promise(((e,t)=>{(async()=>{for(let i=0;i<1/0;i++)try{const t=await s(i);if(!r(i,null))return void e(t)}catch(e){if(!r(i,e))return void t(e)}})()})))}catch(e){if(this._debug(t,"error",e),k(e))return{data:{session:null,user:null},error:e};throw e}finally{this._debug(t,"end")}var s,r}_isValidSession(e){return"object"==typeof e&&null!==e&&"access_token"in e&&"refresh_token"in e&&"expires_at"in e}async _handleProviderSignIn(e,t){const s=await this._getUrlForProvider(`${this.url}/authorize`,e,{redirectTo:t.redirectTo,scopes:t.scopes,queryParams:t.queryParams});return this._debug("#_handleProviderSignIn()","provider",e,"options",t,"url",s),a()&&!t.skipBrowserRedirect&&window.location.assign(s),{data:{provider:e,url:s},error:null}}async _recoverAndRefresh(){var e;const t="#_recoverAndRefresh()";this._debug(t,"begin");try{const s=await p(this.storage,this.storageKey);if(this._debug(t,"session from storage",s),!this._isValidSession(s))return this._debug(t,"session is not valid"),void(null!==s&&await this._removeSession());const r=Math.round(Date.now()/1e3),i=(null!==(e=s.expires_at)&&void 0!==e?e:1/0)<r+10;if(this._debug(t,`session has${i?"":" not"} expired with margin of 10s`),i){if(this.autoRefreshToken&&s.refresh_token){const{error:e}=await this._callRefreshToken(s.refresh_token);e&&(console.error(e),I(e)||(this._debug(t,"refresh failed with a non-retryable error, removing the session",e),await this._removeSession()))}}else await this._notifyAllSubscribers("SIGNED_IN",s)}catch(e){return this._debug(t,"error",e),void console.error(e)}finally{this._debug(t,"end")}}async _callRefreshToken(e){var t,s;if(!e)throw new j;if(this.refreshingDeferred)return this.refreshingDeferred.promise;const r=`#_callRefreshToken(${e.substring(0,5)}...)`;this._debug(r,"begin");try{this.refreshingDeferred=new y;const{data:t,error:s}=await this._refreshAccessToken(e);if(s)throw s;if(!t.session)throw new j;await this._saveSession(t.session),await this._notifyAllSubscribers("TOKEN_REFRESHED",t.session);const r={session:t.session,error:null};return this.refreshingDeferred.resolve(r),r}catch(e){if(this._debug(r,"error",e),k(e)){const s={session:null,error:e};return I(e)||(await this._removeSession(),await this._notifyAllSubscribers("SIGNED_OUT",null)),null===(t=this.refreshingDeferred)||void 0===t||t.resolve(s),s}throw null===(s=this.refreshingDeferred)||void 0===s||s.reject(e),e}finally{this.refreshingDeferred=null,this._debug(r,"end")}}async _notifyAllSubscribers(e,t,s=!0){const r=`#_notifyAllSubscribers(${e})`;this._debug(r,"begin",t,`broadcast = ${s}`);try{this.broadcastChannel&&s&&this.broadcastChannel.postMessage({event:e,session:t});const r=[],i=Array.from(this.stateChangeEmitters.values()).map((async s=>{try{await s.callback(e,t)}catch(e){r.push(e)}}));if(await Promise.all(i),r.length>0){for(let e=0;e<r.length;e+=1)console.error(r[e]);throw r[0]}}finally{this._debug(r,"end")}}async _saveSession(e){this._debug("#_saveSession()",e),this.suppressGetSessionWarning=!0,await f(this.storage,this.storageKey,e)}async _removeSession(){this._debug("#_removeSession()"),await g(this.storage,this.storageKey)}_removeVisibilityChangedCallback(){this._debug("#_removeVisibilityChangedCallback()");const e=this.visibilityChangedCallback;this.visibilityChangedCallback=null;try{e&&a()&&(null===window||void 0===window?void 0:window.removeEventListener)&&window.removeEventListener("visibilitychange",e)}catch(e){console.error("removing visibilitychange callback failed",e)}}async _startAutoRefresh(){await this._stopAutoRefresh(),this._debug("#_startAutoRefresh()");const e=setInterval((()=>this._autoRefreshTokenTick()),te);this.autoRefreshTicker=e,e&&"object"==typeof e&&"function"==typeof e.unref?e.unref():"undefined"!=typeof Deno&&"function"==typeof Deno.unrefTimer&&Deno.unrefTimer(e),setTimeout((async()=>{await this.initializePromise,await this._autoRefreshTokenTick()}),0)}async _stopAutoRefresh(){this._debug("#_stopAutoRefresh()");const e=this.autoRefreshTicker;this.autoRefreshTicker=null,e&&clearInterval(e)}async startAutoRefresh(){this._removeVisibilityChangedCallback(),await this._startAutoRefresh()}async stopAutoRefresh(){this._removeVisibilityChangedCallback(),await this._stopAutoRefresh()}async _autoRefreshTokenTick(){this._debug("#_autoRefreshTokenTick()","begin");try{await this._acquireLock(0,(async()=>{try{const e=Date.now();try{return await this._useSession((async t=>{const{data:{session:s}}=t;if(!s||!s.refresh_token||!s.expires_at)return void this._debug("#_autoRefreshTokenTick()","no session");const r=Math.floor((1e3*s.expires_at-e)/te);this._debug("#_autoRefreshTokenTick()",`access token expires in ${r} ticks, a tick lasts 30000ms, refresh threshold is 3 ticks`),r<=3&&await this._callRefreshToken(s.refresh_token)}))}catch(e){console.error("Auto refresh tick failed with error. This is likely a transient error.",e)}}finally{this._debug("#_autoRefreshTokenTick()","end")}}))}catch(e){if(!(e.isAcquireTimeout||e instanceof Q))throw e;this._debug("auto refresh token tick lock not available")}}async _handleVisibilityChange(){if(this._debug("#_handleVisibilityChange()"),!a()||!(null===window||void 0===window?void 0:window.addEventListener))return this.autoRefreshToken&&this.startAutoRefresh(),!1;try{this.visibilityChangedCallback=async()=>await this._onVisibilityChanged(!1),null===window||void 0===window||window.addEventListener("visibilitychange",this.visibilityChangedCallback),await this._onVisibilityChanged(!0)}catch(e){console.error("_handleVisibilityChange",e)}}async _onVisibilityChanged(e){const t=`#_onVisibilityChanged(${e})`;this._debug(t,"visibilityState",document.visibilityState),"visible"===document.visibilityState?(this.autoRefreshToken&&this._startAutoRefresh(),e||(await this.initializePromise,await this._acquireLock(-1,(async()=>{"visible"===document.visibilityState?await this._recoverAndRefresh():this._debug(t,"acquired the lock to recover the session, but the browser visibilityState is no longer visible, aborting")})))):"hidden"===document.visibilityState&&this.autoRefreshToken&&this._stopAutoRefresh()}async _getUrlForProvider(e,t,s){const r=[`provider=${encodeURIComponent(t)}`];if((null==s?void 0:s.redirectTo)&&r.push(`redirect_to=${encodeURIComponent(s.redirectTo)}`),(null==s?void 0:s.scopes)&&r.push(`scopes=${encodeURIComponent(s.scopes)}`),"pkce"===this.flowType){const[e,t]=await _(this.storage,this.storageKey),s=new URLSearchParams({code_challenge:`${encodeURIComponent(e)}`,code_challenge_method:`${encodeURIComponent(t)}`});r.push(s.toString())}if(null==s?void 0:s.queryParams){const e=new URLSearchParams(s.queryParams);r.push(e.toString())}return(null==s?void 0:s.skipBrowserRedirect)&&r.push(`skip_http_redirect=${s.skipBrowserRedirect}`),`${e}?${r.join("&")}`}async _unenroll(e){try{return await this._useSession((async t=>{var s;const{data:r,error:i}=t;return i?{data:null,error:i}:await M(this.fetch,"DELETE",`${this.url}/factors/${e.factorId}`,{headers:this.headers,jwt:null===(s=null==r?void 0:r.session)||void 0===s?void 0:s.access_token})}))}catch(e){if(k(e))return{data:null,error:e};throw e}}async _enroll(e){try{return await this._useSession((async t=>{var s,r;const{data:i,error:n}=t;if(n)return{data:null,error:n};const o=Object.assign({friendly_name:e.friendlyName,factor_type:e.factorType},"phone"===e.factorType?{phone:e.phone}:{issuer:e.issuer}),{data:a,error:c}=await M(this.fetch,"POST",`${this.url}/factors`,{body:o,headers:this.headers,jwt:null===(s=null==i?void 0:i.session)||void 0===s?void 0:s.access_token});return c?{data:null,error:c}:("phone"===e.factorType&&delete a.totp,"totp"===e.factorType&&(null===(r=null==a?void 0:a.totp)||void 0===r?void 0:r.qr_code)&&(a.totp.qr_code=`data:image/svg+xml;utf-8,${a.totp.qr_code}`),{data:a,error:null})}))}catch(e){if(k(e))return{data:null,error:e};throw e}}async _verify(e){return this._acquireLock(-1,(async()=>{try{return await this._useSession((async t=>{var s;const{data:r,error:i}=t;if(i)return{data:null,error:i};const{data:n,error:o}=await M(this.fetch,"POST",`${this.url}/factors/${e.factorId}/verify`,{body:{code:e.code,challenge_id:e.challengeId},headers:this.headers,jwt:null===(s=null==r?void 0:r.session)||void 0===s?void 0:s.access_token});return o?{data:null,error:o}:(await this._saveSession(Object.assign({expires_at:Math.round(Date.now()/1e3)+n.expires_in},n)),await this._notifyAllSubscribers("MFA_CHALLENGE_VERIFIED",n),{data:n,error:o})}))}catch(e){if(k(e))return{data:null,error:e};throw e}}))}async _challenge(e){return this._acquireLock(-1,(async()=>{try{return await this._useSession((async t=>{var s;const{data:r,error:i}=t;return i?{data:null,error:i}:await M(this.fetch,"POST",`${this.url}/factors/${e.factorId}/challenge`,{body:{channel:e.channel},headers:this.headers,jwt:null===(s=null==r?void 0:r.session)||void 0===s?void 0:s.access_token})}))}catch(e){if(k(e))return{data:null,error:e};throw e}}))}async _challengeAndVerify(e){const{data:t,error:s}=await this._challenge({factorId:e.factorId});return s?{data:null,error:s}:await this._verify({factorId:e.factorId,challengeId:t.id,code:e.code})}async _listFactors(){const{data:{user:e},error:t}=await this.getUser();if(t)return{data:null,error:t};const s=(null==e?void 0:e.factors)||[],r=s.filter((e=>"totp"===e.factor_type&&"verified"===e.status)),i=s.filter((e=>"phone"===e.factor_type&&"verified"===e.status));return{data:{all:s,totp:r,phone:i},error:null}}async _getAuthenticatorAssuranceLevel(){return this._acquireLock(-1,(async()=>await this._useSession((async e=>{var t,s;const{data:{session:r},error:i}=e;if(i)return{data:null,error:i};if(!r)return{data:{currentLevel:null,nextLevel:null,currentAuthenticationMethods:[]},error:null};const n=this._decodeJWT(r.access_token);let o=null;n.aal&&(o=n.aal);let a=o;return(null!==(s=null===(t=r.user.factors)||void 0===t?void 0:t.filter((e=>"verified"===e.status)))&&void 0!==s?s:[]).length>0&&(a="aal2"),{data:{currentLevel:o,nextLevel:a,currentAuthenticationMethods:n.amr||[]},error:null}}))))}}re.nextInstanceID=0;const ie=K,ne=re},227:(e,t,s)=>{s.r(t),s.d(t,{FunctionRegion:()=>a,FunctionsClient:()=>c,FunctionsError:()=>r,FunctionsFetchError:()=>i,FunctionsHttpError:()=>o,FunctionsRelayError:()=>n});class r extends Error{constructor(e,t="FunctionsError",s){super(e),this.name=t,this.context=s}}class i extends r{constructor(e){super("Failed to send a request to the Edge Function","FunctionsFetchError",e)}}class n extends r{constructor(e){super("Relay Error invoking the Edge Function","FunctionsRelayError",e)}}class o extends r{constructor(e){super("Edge Function returned a non-2xx status code","FunctionsHttpError",e)}}var a;!function(e){e.Any="any",e.ApNortheast1="ap-northeast-1",e.ApNortheast2="ap-northeast-2",e.ApSouth1="ap-south-1",e.ApSoutheast1="ap-southeast-1",e.ApSoutheast2="ap-southeast-2",e.CaCentral1="ca-central-1",e.EuCentral1="eu-central-1",e.EuWest1="eu-west-1",e.EuWest2="eu-west-2",e.EuWest3="eu-west-3",e.SaEast1="sa-east-1",e.UsEast1="us-east-1",e.UsWest1="us-west-1",e.UsWest2="us-west-2"}(a||(a={}));class c{constructor(e,{headers:t={},customFetch:r,region:i=a.Any}={}){this.url=e,this.headers=t,this.region=i,this.fetch=(e=>{let t;return t=e||("undefined"==typeof fetch?(...e)=>Promise.resolve().then(s.bind(s,907)).then((({default:t})=>t(...e))):fetch),(...e)=>t(...e)})(r)}setAuth(e){this.headers.Authorization=`Bearer ${e}`}invoke(e,t={}){var s,r,a,c,l;return r=this,a=void 0,l=function*(){try{const{headers:r,method:a,body:c}=t;let l,h={},{region:u}=t;u||(u=this.region),u&&"any"!==u&&(h["x-region"]=u),c&&(r&&!Object.prototype.hasOwnProperty.call(r,"Content-Type")||!r)&&("undefined"!=typeof Blob&&c instanceof Blob||c instanceof ArrayBuffer?(h["Content-Type"]="application/octet-stream",l=c):"string"==typeof c?(h["Content-Type"]="text/plain",l=c):"undefined"!=typeof FormData&&c instanceof FormData?l=c:(h["Content-Type"]="application/json",l=JSON.stringify(c)));const d=yield this.fetch(`${this.url}/${e}`,{method:a||"POST",headers:Object.assign(Object.assign(Object.assign({},h),this.headers),r),body:l}).catch((e=>{throw new i(e)})),f=d.headers.get("x-relay-error");if(f&&"true"===f)throw new n(d);if(!d.ok)throw new o(d);let p,g=(null!==(s=d.headers.get("Content-Type"))&&void 0!==s?s:"text/plain").split(";")[0].trim();return p="application/json"===g?yield d.json():"application/octet-stream"===g?yield d.blob():"text/event-stream"===g?d:"multipart/form-data"===g?yield d.formData():yield d.text(),{data:p,error:null}}catch(e){return{data:null,error:e}}},new((c=void 0)||(c=Promise))((function(e,t){function s(e){try{n(l.next(e))}catch(e){t(e)}}function i(e){try{n(l.throw(e))}catch(e){t(e)}}function n(t){var r;t.done?e(t.value):(r=t.value,r instanceof c?r:new c((function(e){e(r)}))).then(s,i)}n((l=l.apply(r,a||[])).next())}))}}},907:(e,t,s)=>{s.r(t),s.d(t,{Headers:()=>o,Request:()=>a,Response:()=>c,default:()=>n,fetch:()=>i});var r=function(){if("undefined"!=typeof self)return self;if("undefined"!=typeof window)return window;if(void 0!==s.g)return s.g;throw new Error("unable to locate global object")}();const i=r.fetch,n=r.fetch.bind(r),o=r.Headers,a=r.Request,c=r.Response},660:function(e,t,s){var r=this&&this.__importDefault||function(e){return e&&e.__esModule?e:{default:e}};Object.defineProperty(t,"__esModule",{value:!0});const i=r(s(907)),n=r(s(818));t.default=class{constructor(e){this.shouldThrowOnError=!1,this.method=e.method,this.url=e.url,this.headers=e.headers,this.schema=e.schema,this.body=e.body,this.shouldThrowOnError=e.shouldThrowOnError,this.signal=e.signal,this.isMaybeSingle=e.isMaybeSingle,e.fetch?this.fetch=e.fetch:"undefined"==typeof fetch?this.fetch=i.default:this.fetch=fetch}throwOnError(){return this.shouldThrowOnError=!0,this}setHeader(e,t){return this.headers=Object.assign({},this.headers),this.headers[e]=t,this}then(e,t){void 0===this.schema||(["GET","HEAD"].includes(this.method)?this.headers["Accept-Profile"]=this.schema:this.headers["Content-Profile"]=this.schema),"GET"!==this.method&&"HEAD"!==this.method&&(this.headers["Content-Type"]="application/json");let s=(0,this.fetch)(this.url.toString(),{method:this.method,headers:this.headers,body:JSON.stringify(this.body),signal:this.signal}).then((async e=>{var t,s,r;let i=null,o=null,a=null,c=e.status,l=e.statusText;if(e.ok){if("HEAD"!==this.method){const t=await e.text();""===t||(o="text/csv"===this.headers.Accept||this.headers.Accept&&this.headers.Accept.includes("application/vnd.pgrst.plan+text")?t:JSON.parse(t))}const r=null===(t=this.headers.Prefer)||void 0===t?void 0:t.match(/count=(exact|planned|estimated)/),n=null===(s=e.headers.get("content-range"))||void 0===s?void 0:s.split("/");r&&n&&n.length>1&&(a=parseInt(n[1])),this.isMaybeSingle&&"GET"===this.method&&Array.isArray(o)&&(o.length>1?(i={code:"PGRST116",details:`Results contain ${o.length} rows, application/vnd.pgrst.object+json requires 1 row`,hint:null,message:"JSON object requested, multiple (or no) rows returned"},o=null,a=null,c=406,l="Not Acceptable"):o=1===o.length?o[0]:null)}else{const t=await e.text();try{i=JSON.parse(t),Array.isArray(i)&&404===e.status&&(o=[],i=null,c=200,l="OK")}catch(s){404===e.status&&""===t?(c=204,l="No Content"):i={message:t}}if(i&&this.isMaybeSingle&&(null===(r=null==i?void 0:i.details)||void 0===r?void 0:r.includes("0 rows"))&&(i=null,c=200,l="OK"),i&&this.shouldThrowOnError)throw new n.default(i)}return{error:i,data:o,count:a,status:c,statusText:l}}));return this.shouldThrowOnError||(s=s.catch((e=>{var t,s,r;return{error:{message:`${null!==(t=null==e?void 0:e.name)&&void 0!==t?t:"FetchError"}: ${null==e?void 0:e.message}`,details:`${null!==(s=null==e?void 0:e.stack)&&void 0!==s?s:""}`,hint:"",code:`${null!==(r=null==e?void 0:e.code)&&void 0!==r?r:""}`},data:null,count:null,status:0,statusText:""}}))),s.then(e,t)}}},961:function(e,t,s){var r=this&&this.__importDefault||function(e){return e&&e.__esModule?e:{default:e}};Object.defineProperty(t,"__esModule",{value:!0});const i=r(s(45)),n=r(s(825)),o=s(530);class a{constructor(e,{headers:t={},schema:s,fetch:r}={}){this.url=e,this.headers=Object.assign(Object.assign({},o.DEFAULT_HEADERS),t),this.schemaName=s,this.fetch=r}from(e){const t=new URL(`${this.url}/${e}`);return new i.default(t,{headers:Object.assign({},this.headers),schema:this.schemaName,fetch:this.fetch})}schema(e){return new a(this.url,{headers:this.headers,schema:e,fetch:this.fetch})}rpc(e,t={},{head:s=!1,get:r=!1,count:i}={}){let o;const a=new URL(`${this.url}/rpc/${e}`);let c;s||r?(o=s?"HEAD":"GET",Object.entries(t).filter((([e,t])=>void 0!==t)).map((([e,t])=>[e,Array.isArray(t)?`{${t.join(",")}}`:`${t}`])).forEach((([e,t])=>{a.searchParams.append(e,t)}))):(o="POST",c=t);const l=Object.assign({},this.headers);return i&&(l.Prefer=`count=${i}`),new n.default({method:o,url:a,headers:l,schema:this.schemaName,body:c,fetch:this.fetch,allowEmpty:!1})}}t.default=a},818:(e,t)=>{Object.defineProperty(t,"__esModule",{value:!0});class s extends Error{constructor(e){super(e.message),this.name="PostgrestError",this.details=e.details,this.hint=e.hint,this.code=e.code}}t.default=s},825:function(e,t,s){var r=this&&this.__importDefault||function(e){return e&&e.__esModule?e:{default:e}};Object.defineProperty(t,"__esModule",{value:!0});const i=r(s(261));class n extends i.default{eq(e,t){return this.url.searchParams.append(e,`eq.${t}`),this}neq(e,t){return this.url.searchParams.append(e,`neq.${t}`),this}gt(e,t){return this.url.searchParams.append(e,`gt.${t}`),this}gte(e,t){return this.url.searchParams.append(e,`gte.${t}`),this}lt(e,t){return this.url.searchParams.append(e,`lt.${t}`),this}lte(e,t){return this.url.searchParams.append(e,`lte.${t}`),this}like(e,t){return this.url.searchParams.append(e,`like.${t}`),this}likeAllOf(e,t){return this.url.searchParams.append(e,`like(all).{${t.join(",")}}`),this}likeAnyOf(e,t){return this.url.searchParams.append(e,`like(any).{${t.join(",")}}`),this}ilike(e,t){return this.url.searchParams.append(e,`ilike.${t}`),this}ilikeAllOf(e,t){return this.url.searchParams.append(e,`ilike(all).{${t.join(",")}}`),this}ilikeAnyOf(e,t){return this.url.searchParams.append(e,`ilike(any).{${t.join(",")}}`),this}is(e,t){return this.url.searchParams.append(e,`is.${t}`),this}in(e,t){const s=Array.from(new Set(t)).map((e=>"string"==typeof e&&new RegExp("[,()]").test(e)?`"${e}"`:`${e}`)).join(",");return this.url.searchParams.append(e,`in.(${s})`),this}contains(e,t){return"string"==typeof t?this.url.searchParams.append(e,`cs.${t}`):Array.isArray(t)?this.url.searchParams.append(e,`cs.{${t.join(",")}}`):this.url.searchParams.append(e,`cs.${JSON.stringify(t)}`),this}containedBy(e,t){return"string"==typeof t?this.url.searchParams.append(e,`cd.${t}`):Array.isArray(t)?this.url.searchParams.append(e,`cd.{${t.join(",")}}`):this.url.searchParams.append(e,`cd.${JSON.stringify(t)}`),this}rangeGt(e,t){return this.url.searchParams.append(e,`sr.${t}`),this}rangeGte(e,t){return this.url.searchParams.append(e,`nxl.${t}`),this}rangeLt(e,t){return this.url.searchParams.append(e,`sl.${t}`),this}rangeLte(e,t){return this.url.searchParams.append(e,`nxr.${t}`),this}rangeAdjacent(e,t){return this.url.searchParams.append(e,`adj.${t}`),this}overlaps(e,t){return"string"==typeof t?this.url.searchParams.append(e,`ov.${t}`):this.url.searchParams.append(e,`ov.{${t.join(",")}}`),this}textSearch(e,t,{config:s,type:r}={}){let i="";"plain"===r?i="pl":"phrase"===r?i="ph":"websearch"===r&&(i="w");const n=void 0===s?"":`(${s})`;return this.url.searchParams.append(e,`${i}fts${n}.${t}`),this}match(e){return Object.entries(e).forEach((([e,t])=>{this.url.searchParams.append(e,`eq.${t}`)})),this}not(e,t,s){return this.url.searchParams.append(e,`not.${t}.${s}`),this}or(e,{foreignTable:t,referencedTable:s=t}={}){const r=s?`${s}.or`:"or";return this.url.searchParams.append(r,`(${e})`),this}filter(e,t,s){return this.url.searchParams.append(e,`${t}.${s}`),this}}t.default=n},45:function(e,t,s){var r=this&&this.__importDefault||function(e){return e&&e.__esModule?e:{default:e}};Object.defineProperty(t,"__esModule",{value:!0});const i=r(s(825));t.default=class{constructor(e,{headers:t={},schema:s,fetch:r}){this.url=e,this.headers=t,this.schema=s,this.fetch=r}select(e,{head:t=!1,count:s}={}){const r=t?"HEAD":"GET";let n=!1;const o=(null!=e?e:"*").split("").map((e=>/\s/.test(e)&&!n?"":('"'===e&&(n=!n),e))).join("");return this.url.searchParams.set("select",o),s&&(this.headers.Prefer=`count=${s}`),new i.default({method:r,url:this.url,headers:this.headers,schema:this.schema,fetch:this.fetch,allowEmpty:!1})}insert(e,{count:t,defaultToNull:s=!0}={}){const r=[];if(this.headers.Prefer&&r.push(this.headers.Prefer),t&&r.push(`count=${t}`),s||r.push("missing=default"),this.headers.Prefer=r.join(","),Array.isArray(e)){const t=e.reduce(((e,t)=>e.concat(Object.keys(t))),[]);if(t.length>0){const e=[...new Set(t)].map((e=>`"${e}"`));this.url.searchParams.set("columns",e.join(","))}}return new i.default({method:"POST",url:this.url,headers:this.headers,schema:this.schema,body:e,fetch:this.fetch,allowEmpty:!1})}upsert(e,{onConflict:t,ignoreDuplicates:s=!1,count:r,defaultToNull:n=!0}={}){const o=[`resolution=${s?"ignore":"merge"}-duplicates`];if(void 0!==t&&this.url.searchParams.set("on_conflict",t),this.headers.Prefer&&o.push(this.headers.Prefer),r&&o.push(`count=${r}`),n||o.push("missing=default"),this.headers.Prefer=o.join(","),Array.isArray(e)){const t=e.reduce(((e,t)=>e.concat(Object.keys(t))),[]);if(t.length>0){const e=[...new Set(t)].map((e=>`"${e}"`));this.url.searchParams.set("columns",e.join(","))}}return new i.default({method:"POST",url:this.url,headers:this.headers,schema:this.schema,body:e,fetch:this.fetch,allowEmpty:!1})}update(e,{count:t}={}){const s=[];return this.headers.Prefer&&s.push(this.headers.Prefer),t&&s.push(`count=${t}`),this.headers.Prefer=s.join(","),new i.default({method:"PATCH",url:this.url,headers:this.headers,schema:this.schema,body:e,fetch:this.fetch,allowEmpty:!1})}delete({count:e}={}){const t=[];return e&&t.push(`count=${e}`),this.headers.Prefer&&t.unshift(this.headers.Prefer),this.headers.Prefer=t.join(","),new i.default({method:"DELETE",url:this.url,headers:this.headers,schema:this.schema,fetch:this.fetch,allowEmpty:!1})}}},261:function(e,t,s){var r=this&&this.__importDefault||function(e){return e&&e.__esModule?e:{default:e}};Object.defineProperty(t,"__esModule",{value:!0});const i=r(s(660));class n extends i.default{select(e){let t=!1;const s=(null!=e?e:"*").split("").map((e=>/\s/.test(e)&&!t?"":('"'===e&&(t=!t),e))).join("");return this.url.searchParams.set("select",s),this.headers.Prefer&&(this.headers.Prefer+=","),this.headers.Prefer+="return=representation",this}order(e,{ascending:t=!0,nullsFirst:s,foreignTable:r,referencedTable:i=r}={}){const n=i?`${i}.order`:"order",o=this.url.searchParams.get(n);return this.url.searchParams.set(n,`${o?`${o},`:""}${e}.${t?"asc":"desc"}${void 0===s?"":s?".nullsfirst":".nullslast"}`),this}limit(e,{foreignTable:t,referencedTable:s=t}={}){const r=void 0===s?"limit":`${s}.limit`;return this.url.searchParams.set(r,`${e}`),this}range(e,t,{foreignTable:s,referencedTable:r=s}={}){const i=void 0===r?"offset":`${r}.offset`,n=void 0===r?"limit":`${r}.limit`;return this.url.searchParams.set(i,`${e}`),this.url.searchParams.set(n,""+(t-e+1)),this}abortSignal(e){return this.signal=e,this}single(){return this.headers.Accept="application/vnd.pgrst.object+json",this}maybeSingle(){return"GET"===this.method?this.headers.Accept="application/json":this.headers.Accept="application/vnd.pgrst.object+json",this.isMaybeSingle=!0,this}csv(){return this.headers.Accept="text/csv",this}geojson(){return this.headers.Accept="application/geo+json",this}explain({analyze:e=!1,verbose:t=!1,settings:s=!1,buffers:r=!1,wal:i=!1,format:n="text"}={}){var o;const a=[e?"analyze":null,t?"verbose":null,s?"settings":null,r?"buffers":null,i?"wal":null].filter(Boolean).join("|"),c=null!==(o=this.headers.Accept)&&void 0!==o?o:"application/json";return this.headers.Accept=`application/vnd.pgrst.plan+${n}; for="${c}"; options=${a};`,this}rollback(){var e;return(null!==(e=this.headers.Prefer)&&void 0!==e?e:"").trim().length>0?this.headers.Prefer+=",tx=rollback":this.headers.Prefer="tx=rollback",this}returns(){return this}}t.default=n},530:(e,t,s)=>{Object.defineProperty(t,"__esModule",{value:!0}),t.DEFAULT_HEADERS=void 0;const r=s(519);t.DEFAULT_HEADERS={"X-Client-Info":`postgrest-js/${r.version}`}},279:function(e,t,s){var r=this&&this.__importDefault||function(e){return e&&e.__esModule?e:{default:e}};Object.defineProperty(t,"__esModule",{value:!0}),t.PostgrestBuilder=t.PostgrestTransformBuilder=t.PostgrestFilterBuilder=t.PostgrestQueryBuilder=t.PostgrestClient=void 0;const i=r(s(961));t.PostgrestClient=i.default;const n=r(s(45));t.PostgrestQueryBuilder=n.default;const o=r(s(825));t.PostgrestFilterBuilder=o.default;const a=r(s(261));t.PostgrestTransformBuilder=a.default;const c=r(s(660));t.PostgrestBuilder=c.default,t.default={PostgrestClient:i.default,PostgrestQueryBuilder:n.default,PostgrestFilterBuilder:o.default,PostgrestTransformBuilder:a.default,PostgrestBuilder:c.default}},519:(e,t)=>{Object.defineProperty(t,"__esModule",{value:!0}),t.version=void 0,t.version="2.45.4"},932:(e,t,s)=>{s.r(t),s.d(t,{REALTIME_CHANNEL_STATES:()=>P,REALTIME_LISTEN_TYPES:()=>E,REALTIME_POSTGRES_CHANGES_LISTEN_EVENT:()=>S,REALTIME_PRESENCE_LISTEN_EVENTS:()=>T,REALTIME_SUBSCRIBE_STATES:()=>O,RealtimeChannel:()=>A,RealtimeClient:()=>C,RealtimePresence:()=>j});const r={"X-Client-Info":"realtime-js/2.10.2"};var i,n,o,a,c,l;!function(e){e[e.connecting=0]="connecting",e[e.open=1]="open",e[e.closing=2]="closing",e[e.closed=3]="closed"}(i||(i={})),function(e){e.closed="closed",e.errored="errored",e.joined="joined",e.joining="joining",e.leaving="leaving"}(n||(n={})),function(e){e.close="phx_close",e.error="phx_error",e.join="phx_join",e.reply="phx_reply",e.leave="phx_leave",e.access_token="access_token"}(o||(o={})),function(e){e.websocket="websocket"}(a||(a={})),function(e){e.Connecting="connecting",e.Open="open",e.Closing="closing",e.Closed="closed"}(c||(c={}));class h{constructor(){this.HEADER_LENGTH=1}decode(e,t){return e.constructor===ArrayBuffer?t(this._binaryDecode(e)):t("string"==typeof e?JSON.parse(e):{})}_binaryDecode(e){const t=new DataView(e),s=new TextDecoder;return this._decodeBroadcast(e,t,s)}_decodeBroadcast(e,t,s){const r=t.getUint8(1),i=t.getUint8(2);let n=this.HEADER_LENGTH+2;const o=s.decode(e.slice(n,n+r));n+=r;const a=s.decode(e.slice(n,n+i));return n+=i,{ref:null,topic:o,event:a,payload:JSON.parse(s.decode(e.slice(n,e.byteLength)))}}}class u{constructor(e,t){this.callback=e,this.timerCalc=t,this.timer=void 0,this.tries=0,this.callback=e,this.timerCalc=t}reset(){this.tries=0,clearTimeout(this.timer)}scheduleTimeout(){clearTimeout(this.timer),this.timer=setTimeout((()=>{this.tries=this.tries+1,this.callback()}),this.timerCalc(this.tries+1))}}!function(e){e.abstime="abstime",e.bool="bool",e.date="date",e.daterange="daterange",e.float4="float4",e.float8="float8",e.int2="int2",e.int4="int4",e.int4range="int4range",e.int8="int8",e.int8range="int8range",e.json="json",e.jsonb="jsonb",e.money="money",e.numeric="numeric",e.oid="oid",e.reltime="reltime",e.text="text",e.time="time",e.timestamp="timestamp",e.timestamptz="timestamptz",e.timetz="timetz",e.tsrange="tsrange",e.tstzrange="tstzrange"}(l||(l={}));const d=(e,t,s={})=>{var r;const i=null!==(r=s.skipTypes)&&void 0!==r?r:[];return Object.keys(t).reduce(((s,r)=>(s[r]=f(r,e,t,i),s)),{})},f=(e,t,s,r)=>{const i=t.find((t=>t.name===e)),n=null==i?void 0:i.type,o=s[e];return n&&!r.includes(n)?p(n,o):g(o)},p=(e,t)=>{if("_"===e.charAt(0)){const s=e.slice(1,e.length);return _(t,s)}switch(e){case l.bool:return y(t);case l.float4:case l.float8:case l.int2:case l.int4:case l.int8:case l.numeric:case l.oid:return v(t);case l.json:case l.jsonb:return m(t);case l.timestamp:return b(t);case l.abstime:case l.date:case l.daterange:case l.int4range:case l.int8range:case l.money:case l.reltime:case l.text:case l.time:case l.timestamptz:case l.timetz:case l.tsrange:case l.tstzrange:default:return g(t)}},g=e=>e,y=e=>{switch(e){case"t":return!0;case"f":return!1;default:return e}},v=e=>{if("string"==typeof e){const t=parseFloat(e);if(!Number.isNaN(t))return t}return e},m=e=>{if("string"==typeof e)try{return JSON.parse(e)}catch(t){return console.log(`JSON parse error: ${t}`),e}return e},_=(e,t)=>{if("string"!=typeof e)return e;const s=e.length-1,r=e[s];if("{"===e[0]&&"}"===r){let r;const i=e.slice(1,s);try{r=JSON.parse("["+i+"]")}catch(e){r=i?i.split(","):[]}return r.map((e=>p(t,e)))}return e},b=e=>"string"==typeof e?e.replace(" ","T"):e,w=e=>{let t=e;return t=t.replace(/^ws/i,"http"),t=t.replace(/(\/socket\/websocket|\/socket|\/websocket)\/?$/i,""),t.replace(/\/+$/,"")};class k{constructor(e,t,s={},r=1e4){this.channel=e,this.event=t,this.payload=s,this.timeout=r,this.sent=!1,this.timeoutTimer=void 0,this.ref="",this.receivedResp=null,this.recHooks=[],this.refEvent=null}resend(e){this.timeout=e,this._cancelRefEvent(),this.ref="",this.refEvent=null,this.receivedResp=null,this.sent=!1,this.send()}send(){this._hasReceived("timeout")||(this.startTimeout(),this.sent=!0,this.channel.socket.push({topic:this.channel.topic,event:this.event,payload:this.payload,ref:this.ref,join_ref:this.channel._joinRef()}))}updatePayload(e){this.payload=Object.assign(Object.assign({},this.payload),e)}receive(e,t){var s;return this._hasReceived(e)&&t(null===(s=this.receivedResp)||void 0===s?void 0:s.response),this.recHooks.push({status:e,callback:t}),this}startTimeout(){this.timeoutTimer||(this.ref=this.channel.socket._makeRef(),this.refEvent=this.channel._replyEventName(this.ref),this.channel._on(this.refEvent,{},(e=>{this._cancelRefEvent(),this._cancelTimeout(),this.receivedResp=e,this._matchReceive(e)})),this.timeoutTimer=setTimeout((()=>{this.trigger("timeout",{})}),this.timeout))}trigger(e,t){this.refEvent&&this.channel._trigger(this.refEvent,{status:e,response:t})}destroy(){this._cancelRefEvent(),this._cancelTimeout()}_cancelRefEvent(){this.refEvent&&this.channel._off(this.refEvent,{})}_cancelTimeout(){clearTimeout(this.timeoutTimer),this.timeoutTimer=void 0}_matchReceive({status:e,response:t}){this.recHooks.filter((t=>t.status===e)).forEach((e=>e.callback(t)))}_hasReceived(e){return this.receivedResp&&this.receivedResp.status===e}}var T,S,E,O;!function(e){e.SYNC="sync",e.JOIN="join",e.LEAVE="leave"}(T||(T={}));class j{constructor(e,t){this.channel=e,this.state={},this.pendingDiffs=[],this.joinRef=null,this.caller={onJoin:()=>{},onLeave:()=>{},onSync:()=>{}};const s=(null==t?void 0:t.events)||{state:"presence_state",diff:"presence_diff"};this.channel._on(s.state,{},(e=>{const{onJoin:t,onLeave:s,onSync:r}=this.caller;this.joinRef=this.channel._joinRef(),this.state=j.syncState(this.state,e,t,s),this.pendingDiffs.forEach((e=>{this.state=j.syncDiff(this.state,e,t,s)})),this.pendingDiffs=[],r()})),this.channel._on(s.diff,{},(e=>{const{onJoin:t,onLeave:s,onSync:r}=this.caller;this.inPendingSyncState()?this.pendingDiffs.push(e):(this.state=j.syncDiff(this.state,e,t,s),r())})),this.onJoin(((e,t,s)=>{this.channel._trigger("presence",{event:"join",key:e,currentPresences:t,newPresences:s})})),this.onLeave(((e,t,s)=>{this.channel._trigger("presence",{event:"leave",key:e,currentPresences:t,leftPresences:s})})),this.onSync((()=>{this.channel._trigger("presence",{event:"sync"})}))}static syncState(e,t,s,r){const i=this.cloneDeep(e),n=this.transformState(t),o={},a={};return this.map(i,((e,t)=>{n[e]||(a[e]=t)})),this.map(n,((e,t)=>{const s=i[e];if(s){const r=t.map((e=>e.presence_ref)),i=s.map((e=>e.presence_ref)),n=t.filter((e=>i.indexOf(e.presence_ref)<0)),c=s.filter((e=>r.indexOf(e.presence_ref)<0));n.length>0&&(o[e]=n),c.length>0&&(a[e]=c)}else o[e]=t})),this.syncDiff(i,{joins:o,leaves:a},s,r)}static syncDiff(e,t,s,r){const{joins:i,leaves:n}={joins:this.transformState(t.joins),leaves:this.transformState(t.leaves)};return s||(s=()=>{}),r||(r=()=>{}),this.map(i,((t,r)=>{var i;const n=null!==(i=e[t])&&void 0!==i?i:[];if(e[t]=this.cloneDeep(r),n.length>0){const s=e[t].map((e=>e.presence_ref)),r=n.filter((e=>s.indexOf(e.presence_ref)<0));e[t].unshift(...r)}s(t,n,r)})),this.map(n,((t,s)=>{let i=e[t];if(!i)return;const n=s.map((e=>e.presence_ref));i=i.filter((e=>n.indexOf(e.presence_ref)<0)),e[t]=i,r(t,i,s),0===i.length&&delete e[t]})),e}static map(e,t){return Object.getOwnPropertyNames(e).map((s=>t(s,e[s])))}static transformState(e){return e=this.cloneDeep(e),Object.getOwnPropertyNames(e).reduce(((t,s)=>{const r=e[s];return t[s]="metas"in r?r.metas.map((e=>(e.presence_ref=e.phx_ref,delete e.phx_ref,delete e.phx_ref_prev,e))):r,t}),{})}static cloneDeep(e){return JSON.parse(JSON.stringify(e))}onJoin(e){this.caller.onJoin=e}onLeave(e){this.caller.onLeave=e}onSync(e){this.caller.onSync=e}inPendingSyncState(){return!this.joinRef||this.joinRef!==this.channel._joinRef()}}!function(e){e.ALL="*",e.INSERT="INSERT",e.UPDATE="UPDATE",e.DELETE="DELETE"}(S||(S={})),function(e){e.BROADCAST="broadcast",e.PRESENCE="presence",e.POSTGRES_CHANGES="postgres_changes"}(E||(E={})),function(e){e.SUBSCRIBED="SUBSCRIBED",e.TIMED_OUT="TIMED_OUT",e.CLOSED="CLOSED",e.CHANNEL_ERROR="CHANNEL_ERROR"}(O||(O={}));const P=n;class A{constructor(e,t={config:{}},s){this.topic=e,this.params=t,this.socket=s,this.bindings={},this.state=n.closed,this.joinedOnce=!1,this.pushBuffer=[],this.subTopic=e.replace(/^realtime:/i,""),this.params.config=Object.assign({broadcast:{ack:!1,self:!1},presence:{key:""},private:!1},t.config),this.timeout=this.socket.timeout,this.joinPush=new k(this,o.join,this.params,this.timeout),this.rejoinTimer=new u((()=>this._rejoinUntilConnected()),this.socket.reconnectAfterMs),this.joinPush.receive("ok",(()=>{this.state=n.joined,this.rejoinTimer.reset(),this.pushBuffer.forEach((e=>e.send())),this.pushBuffer=[]})),this._onClose((()=>{this.rejoinTimer.reset(),this.socket.log("channel",`close ${this.topic} ${this._joinRef()}`),this.state=n.closed,this.socket._remove(this)})),this._onError((e=>{this._isLeaving()||this._isClosed()||(this.socket.log("channel",`error ${this.topic}`,e),this.state=n.errored,this.rejoinTimer.scheduleTimeout())})),this.joinPush.receive("timeout",(()=>{this._isJoining()&&(this.socket.log("channel",`timeout ${this.topic}`,this.joinPush.timeout),this.state=n.errored,this.rejoinTimer.scheduleTimeout())})),this._on(o.reply,{},((e,t)=>{this._trigger(this._replyEventName(t),e)})),this.presence=new j(this),this.broadcastEndpointURL=w(this.socket.endPoint)+"/api/broadcast"}subscribe(e,t=this.timeout){var s,r;if(this.socket.isConnected()||this.socket.connect(),this.joinedOnce)throw"tried to subscribe multiple times. 'subscribe' can only be called a single time per channel instance";{const{config:{broadcast:i,presence:n,private:o}}=this.params;this._onError((t=>e&&e("CHANNEL_ERROR",t))),this._onClose((()=>e&&e("CLOSED")));const a={},c={broadcast:i,presence:n,postgres_changes:null!==(r=null===(s=this.bindings.postgres_changes)||void 0===s?void 0:s.map((e=>e.filter)))&&void 0!==r?r:[],private:o};this.socket.accessToken&&(a.access_token=this.socket.accessToken),this.updateJoinPayload(Object.assign({config:c},a)),this.joinedOnce=!0,this._rejoin(t),this.joinPush.receive("ok",(({postgres_changes:t})=>{var s;if(this.socket.accessToken&&this.socket.setAuth(this.socket.accessToken),void 0!==t){const r=this.bindings.postgres_changes,i=null!==(s=null==r?void 0:r.length)&&void 0!==s?s:0,n=[];for(let s=0;s<i;s++){const i=r[s],{filter:{event:o,schema:a,table:c,filter:l}}=i,h=t&&t[s];if(!h||h.event!==o||h.schema!==a||h.table!==c||h.filter!==l)return this.unsubscribe(),void(e&&e("CHANNEL_ERROR",new Error("mismatch between server and client bindings for postgres changes")));n.push(Object.assign(Object.assign({},i),{id:h.id}))}return this.bindings.postgres_changes=n,void(e&&e("SUBSCRIBED"))}e&&e("SUBSCRIBED")})).receive("error",(t=>{e&&e("CHANNEL_ERROR",new Error(JSON.stringify(Object.values(t).join(", ")||"error")))})).receive("timeout",(()=>{e&&e("TIMED_OUT")}))}return this}presenceState(){return this.presence.state}async track(e,t={}){return await this.send({type:"presence",event:"track",payload:e},t.timeout||this.timeout)}async untrack(e={}){return await this.send({type:"presence",event:"untrack"},e)}on(e,t,s){return this._on(e,t,s)}async send(e,t={}){var s,r;if(this._canPush()||"broadcast"!==e.type)return new Promise((s=>{var r,i,n;const o=this._push(e.type,e,t.timeout||this.timeout);"broadcast"!==e.type||(null===(n=null===(i=null===(r=this.params)||void 0===r?void 0:r.config)||void 0===i?void 0:i.broadcast)||void 0===n?void 0:n.ack)||s("ok"),o.receive("ok",(()=>s("ok"))),o.receive("error",(()=>s("error"))),o.receive("timeout",(()=>s("timed out")))}));{const{event:i,payload:n}=e,o={method:"POST",headers:{Authorization:this.socket.accessToken?`Bearer ${this.socket.accessToken}`:"",apikey:this.socket.apiKey?this.socket.apiKey:"","Content-Type":"application/json"},body:JSON.stringify({messages:[{topic:this.subTopic,event:i,payload:n}]})};try{const e=await this._fetchWithTimeout(this.broadcastEndpointURL,o,null!==(s=t.timeout)&&void 0!==s?s:this.timeout);return await(null===(r=e.body)||void 0===r?void 0:r.cancel()),e.ok?"ok":"error"}catch(e){return"AbortError"===e.name?"timed out":"error"}}}updateJoinPayload(e){this.joinPush.updatePayload(e)}unsubscribe(e=this.timeout){this.state=n.leaving;const t=()=>{this.socket.log("channel",`leave ${this.topic}`),this._trigger(o.close,"leave",this._joinRef())};return this.rejoinTimer.reset(),this.joinPush.destroy(),new Promise((s=>{const r=new k(this,o.leave,{},e);r.receive("ok",(()=>{t(),s("ok")})).receive("timeout",(()=>{t(),s("timed out")})).receive("error",(()=>{s("error")})),r.send(),this._canPush()||r.trigger("ok",{})}))}async _fetchWithTimeout(e,t,s){const r=new AbortController,i=setTimeout((()=>r.abort()),s),n=await this.socket.fetch(e,Object.assign(Object.assign({},t),{signal:r.signal}));return clearTimeout(i),n}_push(e,t,s=this.timeout){if(!this.joinedOnce)throw`tried to push '${e}' to '${this.topic}' before joining. Use channel.subscribe() before pushing events`;let r=new k(this,e,t,s);return this._canPush()?r.send():(r.startTimeout(),this.pushBuffer.push(r)),r}_onMessage(e,t,s){return t}_isMember(e){return this.topic===e}_joinRef(){return this.joinPush.ref}_trigger(e,t,s){var r,i;const n=e.toLocaleLowerCase(),{close:a,error:c,leave:l,join:h}=o;if(s&&[a,c,l,h].indexOf(n)>=0&&s!==this._joinRef())return;let u=this._onMessage(n,t,s);if(t&&!u)throw"channel onMessage callbacks must return the payload, modified or unmodified";["insert","update","delete"].includes(n)?null===(r=this.bindings.postgres_changes)||void 0===r||r.filter((e=>{var t,s,r;return"*"===(null===(t=e.filter)||void 0===t?void 0:t.event)||(null===(r=null===(s=e.filter)||void 0===s?void 0:s.event)||void 0===r?void 0:r.toLocaleLowerCase())===n})).map((e=>e.callback(u,s))):null===(i=this.bindings[n])||void 0===i||i.filter((e=>{var s,r,i,o,a,c;if(["broadcast","presence","postgres_changes"].includes(n)){if("id"in e){const n=e.id,o=null===(s=e.filter)||void 0===s?void 0:s.event;return n&&(null===(r=t.ids)||void 0===r?void 0:r.includes(n))&&("*"===o||(null==o?void 0:o.toLocaleLowerCase())===(null===(i=t.data)||void 0===i?void 0:i.type.toLocaleLowerCase()))}{const s=null===(a=null===(o=null==e?void 0:e.filter)||void 0===o?void 0:o.event)||void 0===a?void 0:a.toLocaleLowerCase();return"*"===s||s===(null===(c=null==t?void 0:t.event)||void 0===c?void 0:c.toLocaleLowerCase())}}return e.type.toLocaleLowerCase()===n})).map((e=>{if("object"==typeof u&&"ids"in u){const e=u.data,{schema:t,table:s,commit_timestamp:r,type:i,errors:n}=e,o={schema:t,table:s,commit_timestamp:r,eventType:i,new:{},old:{},errors:n};u=Object.assign(Object.assign({},o),this._getPayloadRecords(e))}e.callback(u,s)}))}_isClosed(){return this.state===n.closed}_isJoined(){return this.state===n.joined}_isJoining(){return this.state===n.joining}_isLeaving(){return this.state===n.leaving}_replyEventName(e){return`chan_reply_${e}`}_on(e,t,s){const r=e.toLocaleLowerCase(),i={type:r,filter:t,callback:s};return this.bindings[r]?this.bindings[r].push(i):this.bindings[r]=[i],this}_off(e,t){const s=e.toLocaleLowerCase();return this.bindings[s]=this.bindings[s].filter((e=>{var r;return!((null===(r=e.type)||void 0===r?void 0:r.toLocaleLowerCase())===s&&A.isEqual(e.filter,t))})),this}static isEqual(e,t){if(Object.keys(e).length!==Object.keys(t).length)return!1;for(const s in e)if(e[s]!==t[s])return!1;return!0}_rejoinUntilConnected(){this.rejoinTimer.scheduleTimeout(),this.socket.isConnected()&&this._rejoin()}_onClose(e){this._on(o.close,{},e)}_onError(e){this._on(o.error,{},(t=>e(t)))}_canPush(){return this.socket.isConnected()&&this._isJoined()}_rejoin(e=this.timeout){this._isLeaving()||(this.socket._leaveOpenTopic(this.topic),this.state=n.joining,this.joinPush.resend(e))}_getPayloadRecords(e){const t={new:{},old:{}};return"INSERT"!==e.type&&"UPDATE"!==e.type||(t.new=d(e.columns,e.record)),"UPDATE"!==e.type&&"DELETE"!==e.type||(t.old=d(e.columns,e.old_record)),t}}const $=()=>{},x="undefined"!=typeof WebSocket;class C{constructor(e,t){var i;this.accessToken=null,this.apiKey=null,this.channels=[],this.endPoint="",this.httpEndpoint="",this.headers=r,this.params={},this.timeout=1e4,this.heartbeatIntervalMs=3e4,this.heartbeatTimer=void 0,this.pendingHeartbeatRef=null,this.ref=0,this.logger=$,this.conn=null,this.sendBuffer=[],this.serializer=new h,this.stateChangeCallbacks={open:[],close:[],error:[],message:[]},this._resolveFetch=e=>{let t;return t=e||("undefined"==typeof fetch?(...e)=>Promise.resolve().then(s.bind(s,907)).then((({default:t})=>t(...e))):fetch),(...e)=>t(...e)},this.endPoint=`${e}/${a.websocket}`,this.httpEndpoint=w(e),(null==t?void 0:t.transport)?this.transport=t.transport:this.transport=null,(null==t?void 0:t.params)&&(this.params=t.params),(null==t?void 0:t.headers)&&(this.headers=Object.assign(Object.assign({},this.headers),t.headers)),(null==t?void 0:t.timeout)&&(this.timeout=t.timeout),(null==t?void 0:t.logger)&&(this.logger=t.logger),(null==t?void 0:t.heartbeatIntervalMs)&&(this.heartbeatIntervalMs=t.heartbeatIntervalMs);const n=null===(i=null==t?void 0:t.params)||void 0===i?void 0:i.apikey;n&&(this.accessToken=n,this.apiKey=n),this.reconnectAfterMs=(null==t?void 0:t.reconnectAfterMs)?t.reconnectAfterMs:e=>[1e3,2e3,5e3,1e4][e-1]||1e4,this.encode=(null==t?void 0:t.encode)?t.encode:(e,t)=>t(JSON.stringify(e)),this.decode=(null==t?void 0:t.decode)?t.decode:this.serializer.decode.bind(this.serializer),this.reconnectTimer=new u((async()=>{this.disconnect(),this.connect()}),this.reconnectAfterMs),this.fetch=this._resolveFetch(null==t?void 0:t.fetch)}connect(){if(!this.conn)if(this.transport)this.conn=new this.transport(this._endPointURL(),void 0,{headers:this.headers});else{if(x)return this.conn=new WebSocket(this._endPointURL()),void this.setupConnection();this.conn=new R(this._endPointURL(),void 0,{close:()=>{this.conn=null}}),s.e(591).then(s.t.bind(s,591,23)).then((({default:e})=>{this.conn=new e(this._endPointURL(),void 0,{headers:this.headers}),this.setupConnection()}))}}disconnect(e,t){this.conn&&(this.conn.onclose=function(){},e?this.conn.close(e,null!=t?t:""):this.conn.close(),this.conn=null,this.heartbeatTimer&&clearInterval(this.heartbeatTimer),this.reconnectTimer.reset())}getChannels(){return this.channels}async removeChannel(e){const t=await e.unsubscribe();return 0===this.channels.length&&this.disconnect(),t}async removeAllChannels(){const e=await Promise.all(this.channels.map((e=>e.unsubscribe())));return this.disconnect(),e}log(e,t,s){this.logger(e,t,s)}connectionState(){switch(this.conn&&this.conn.readyState){case i.connecting:return c.Connecting;case i.open:return c.Open;case i.closing:return c.Closing;default:return c.Closed}}isConnected(){return this.connectionState()===c.Open}channel(e,t={config:{}}){const s=new A(`realtime:${e}`,t,this);return this.channels.push(s),s}push(e){const{topic:t,event:s,payload:r,ref:i}=e,n=()=>{this.encode(e,(e=>{var t;null===(t=this.conn)||void 0===t||t.send(e)}))};this.log("push",`${t} ${s} (${i})`,r),this.isConnected()?n():this.sendBuffer.push(n)}setAuth(e){this.accessToken=e,this.channels.forEach((t=>{e&&t.updateJoinPayload({access_token:e}),t.joinedOnce&&t._isJoined()&&t._push(o.access_token,{access_token:e})}))}_makeRef(){let e=this.ref+1;return e===this.ref?this.ref=0:this.ref=e,this.ref.toString()}_leaveOpenTopic(e){let t=this.channels.find((t=>t.topic===e&&(t._isJoined()||t._isJoining())));t&&(this.log("transport",`leaving duplicate topic "${e}"`),t.unsubscribe())}_remove(e){this.channels=this.channels.filter((t=>t._joinRef()!==e._joinRef()))}setupConnection(){this.conn&&(this.conn.binaryType="arraybuffer",this.conn.onopen=()=>this._onConnOpen(),this.conn.onerror=e=>this._onConnError(e),this.conn.onmessage=e=>this._onConnMessage(e),this.conn.onclose=e=>this._onConnClose(e))}_endPointURL(){return this._appendParams(this.endPoint,Object.assign({},this.params,{vsn:"1.0.0"}))}_onConnMessage(e){this.decode(e.data,(e=>{let{topic:t,event:s,payload:r,ref:i}=e;(i&&i===this.pendingHeartbeatRef||s===(null==r?void 0:r.type))&&(this.pendingHeartbeatRef=null),this.log("receive",`${r.status||""} ${t} ${s} ${i&&"("+i+")"||""}`,r),this.channels.filter((e=>e._isMember(t))).forEach((e=>e._trigger(s,r,i))),this.stateChangeCallbacks.message.forEach((t=>t(e)))}))}_onConnOpen(){this.log("transport",`connected to ${this._endPointURL()}`),this._flushSendBuffer(),this.reconnectTimer.reset(),this.heartbeatTimer&&clearInterval(this.heartbeatTimer),this.heartbeatTimer=setInterval((()=>this._sendHeartbeat()),this.heartbeatIntervalMs),this.stateChangeCallbacks.open.forEach((e=>e()))}_onConnClose(e){this.log("transport","close",e),this._triggerChanError(),this.heartbeatTimer&&clearInterval(this.heartbeatTimer),this.reconnectTimer.scheduleTimeout(),this.stateChangeCallbacks.close.forEach((t=>t(e)))}_onConnError(e){this.log("transport",e.message),this._triggerChanError(),this.stateChangeCallbacks.error.forEach((t=>t(e)))}_triggerChanError(){this.channels.forEach((e=>e._trigger(o.error)))}_appendParams(e,t){if(0===Object.keys(t).length)return e;const s=e.match(/\?/)?"&":"?";return`${e}${s}${new URLSearchParams(t)}`}_flushSendBuffer(){this.isConnected()&&this.sendBuffer.length>0&&(this.sendBuffer.forEach((e=>e())),this.sendBuffer=[])}_sendHeartbeat(){var e;if(this.isConnected()){if(this.pendingHeartbeatRef)return this.pendingHeartbeatRef=null,this.log("transport","heartbeat timeout. Attempting to re-establish connection"),void(null===(e=this.conn)||void 0===e||e.close(1e3,"hearbeat timeout"));this.pendingHeartbeatRef=this._makeRef(),this.push({topic:"phoenix",event:"heartbeat",payload:{},ref:this.pendingHeartbeatRef}),this.setAuth(this.accessToken)}}}class R{constructor(e,t,s){this.binaryType="arraybuffer",this.onclose=()=>{},this.onerror=()=>{},this.onmessage=()=>{},this.onopen=()=>{},this.readyState=i.connecting,this.send=()=>{},this.url=null,this.url=e,this.close=s.close}}},623:(e,t,s)=>{s.r(t),s.d(t,{StorageApiError:()=>n,StorageClient:()=>S,StorageError:()=>r,StorageUnknownError:()=>o,isStorageError:()=>i});class r extends Error{constructor(e){super(e),this.__isStorageError=!0,this.name="StorageError"}}function i(e){return"object"==typeof e&&null!==e&&"__isStorageError"in e}class n extends r{constructor(e,t){super(e),this.name="StorageApiError",this.status=t}toJSON(){return{name:this.name,message:this.message,status:this.status}}}class o extends r{constructor(e,t){super(e),this.name="StorageUnknownError",this.originalError=t}}const a=e=>{let t;return t=e||("undefined"==typeof fetch?(...e)=>Promise.resolve().then(s.bind(s,907)).then((({default:t})=>t(...e))):fetch),(...e)=>t(...e)},c=e=>{if(Array.isArray(e))return e.map((e=>c(e)));if("function"==typeof e||e!==Object(e))return e;const t={};return Object.entries(e).forEach((([e,s])=>{const r=e.replace(/([-_][a-z])/gi,(e=>e.toUpperCase().replace(/[-_]/g,"")));t[r]=c(s)})),t};var l=function(e,t,s,r){return new(s||(s=Promise))((function(i,n){function o(e){try{c(r.next(e))}catch(e){n(e)}}function a(e){try{c(r.throw(e))}catch(e){n(e)}}function c(e){var t;e.done?i(e.value):(t=e.value,t instanceof s?t:new s((function(e){e(t)}))).then(o,a)}c((r=r.apply(e,t||[])).next())}))};const h=e=>e.msg||e.message||e.error_description||e.error||JSON.stringify(e),u=(e,t,r)=>l(void 0,void 0,void 0,(function*(){const i=yield(a=void 0,c=void 0,l=void 0,u=function*(){return"undefined"==typeof Response?(yield Promise.resolve().then(s.bind(s,907))).Response:Response},new(l||(l=Promise))((function(e,t){function s(e){try{i(u.next(e))}catch(e){t(e)}}function r(e){try{i(u.throw(e))}catch(e){t(e)}}function i(t){var i;t.done?e(t.value):(i=t.value,i instanceof l?i:new l((function(e){e(i)}))).then(s,r)}i((u=u.apply(a,c||[])).next())})));var a,c,l,u;e instanceof i&&!(null==r?void 0:r.noResolveJson)?e.json().then((s=>{t(new n(h(s),e.status||500))})).catch((e=>{t(new o(h(e),e))})):t(new o(h(e),e))})),d=(e,t,s,r)=>{const i={method:e,headers:(null==t?void 0:t.headers)||{}};return"GET"===e?i:(i.headers=Object.assign({"Content-Type":"application/json"},null==t?void 0:t.headers),r&&(i.body=JSON.stringify(r)),Object.assign(Object.assign({},i),s))};function f(e,t,s,r,i,n){return l(this,void 0,void 0,(function*(){return new Promise(((o,a)=>{e(s,d(t,r,i,n)).then((e=>{if(!e.ok)throw e;return(null==r?void 0:r.noResolveJson)?e:e.json()})).then((e=>o(e))).catch((e=>u(e,a,r)))}))}))}function p(e,t,s,r){return l(this,void 0,void 0,(function*(){return f(e,"GET",t,s,r)}))}function g(e,t,s,r,i){return l(this,void 0,void 0,(function*(){return f(e,"POST",t,r,i,s)}))}function y(e,t,s,r,i){return l(this,void 0,void 0,(function*(){return f(e,"DELETE",t,r,i,s)}))}var v=function(e,t,s,r){return new(s||(s=Promise))((function(i,n){function o(e){try{c(r.next(e))}catch(e){n(e)}}function a(e){try{c(r.throw(e))}catch(e){n(e)}}function c(e){var t;e.done?i(e.value):(t=e.value,t instanceof s?t:new s((function(e){e(t)}))).then(o,a)}c((r=r.apply(e,t||[])).next())}))};const m={limit:100,offset:0,sortBy:{column:"name",order:"asc"}},_={cacheControl:"3600",contentType:"text/plain;charset=UTF-8",upsert:!1};class b{constructor(e,t={},s,r){this.url=e,this.headers=t,this.bucketId=s,this.fetch=a(r)}uploadOrUpdate(e,t,s,r){return v(this,void 0,void 0,(function*(){try{let i;const n=Object.assign(Object.assign({},_),r);let o=Object.assign(Object.assign({},this.headers),"POST"===e&&{"x-upsert":String(n.upsert)});const a=n.metadata;"undefined"!=typeof Blob&&s instanceof Blob?(i=new FormData,i.append("cacheControl",n.cacheControl),i.append("",s),a&&i.append("metadata",this.encodeMetadata(a))):"undefined"!=typeof FormData&&s instanceof FormData?(i=s,i.append("cacheControl",n.cacheControl),a&&i.append("metadata",this.encodeMetadata(a))):(i=s,o["cache-control"]=`max-age=${n.cacheControl}`,o["content-type"]=n.contentType,a&&(o["x-metadata"]=this.toBase64(this.encodeMetadata(a)))),(null==r?void 0:r.headers)&&(o=Object.assign(Object.assign({},o),r.headers));const c=this._removeEmptyFolders(t),l=this._getFinalPath(c),h=yield this.fetch(`${this.url}/object/${l}`,Object.assign({method:e,body:i,headers:o},(null==n?void 0:n.duplex)?{duplex:n.duplex}:{})),u=yield h.json();return h.ok?{data:{path:c,id:u.Id,fullPath:u.Key},error:null}:{data:null,error:u}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}upload(e,t,s){return v(this,void 0,void 0,(function*(){return this.uploadOrUpdate("POST",e,t,s)}))}uploadToSignedUrl(e,t,s,r){return v(this,void 0,void 0,(function*(){const n=this._removeEmptyFolders(e),o=this._getFinalPath(n),a=new URL(this.url+`/object/upload/sign/${o}`);a.searchParams.set("token",t);try{let e;const t=Object.assign({upsert:_.upsert},r),i=Object.assign(Object.assign({},this.headers),{"x-upsert":String(t.upsert)});"undefined"!=typeof Blob&&s instanceof Blob?(e=new FormData,e.append("cacheControl",t.cacheControl),e.append("",s)):"undefined"!=typeof FormData&&s instanceof FormData?(e=s,e.append("cacheControl",t.cacheControl)):(e=s,i["cache-control"]=`max-age=${t.cacheControl}`,i["content-type"]=t.contentType);const o=yield this.fetch(a.toString(),{method:"PUT",body:e,headers:i}),c=yield o.json();return o.ok?{data:{path:n,fullPath:c.Key},error:null}:{data:null,error:c}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}createSignedUploadUrl(e,t){return v(this,void 0,void 0,(function*(){try{let s=this._getFinalPath(e);const i=Object.assign({},this.headers);(null==t?void 0:t.upsert)&&(i["x-upsert"]="true");const n=yield g(this.fetch,`${this.url}/object/upload/sign/${s}`,{},{headers:i}),o=new URL(this.url+n.url),a=o.searchParams.get("token");if(!a)throw new r("No token returned by API");return{data:{signedUrl:o.toString(),path:e,token:a},error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}update(e,t,s){return v(this,void 0,void 0,(function*(){return this.uploadOrUpdate("PUT",e,t,s)}))}move(e,t,s){return v(this,void 0,void 0,(function*(){try{return{data:yield g(this.fetch,`${this.url}/object/move`,{bucketId:this.bucketId,sourceKey:e,destinationKey:t,destinationBucket:null==s?void 0:s.destinationBucket},{headers:this.headers}),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}copy(e,t,s){return v(this,void 0,void 0,(function*(){try{return{data:{path:(yield g(this.fetch,`${this.url}/object/copy`,{bucketId:this.bucketId,sourceKey:e,destinationKey:t,destinationBucket:null==s?void 0:s.destinationBucket},{headers:this.headers})).Key},error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}createSignedUrl(e,t,s){return v(this,void 0,void 0,(function*(){try{let r=this._getFinalPath(e),i=yield g(this.fetch,`${this.url}/object/sign/${r}`,Object.assign({expiresIn:t},(null==s?void 0:s.transform)?{transform:s.transform}:{}),{headers:this.headers});const n=(null==s?void 0:s.download)?`&download=${!0===s.download?"":s.download}`:"";return i={signedUrl:encodeURI(`${this.url}${i.signedURL}${n}`)},{data:i,error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}createSignedUrls(e,t,s){return v(this,void 0,void 0,(function*(){try{const r=yield g(this.fetch,`${this.url}/object/sign/${this.bucketId}`,{expiresIn:t,paths:e},{headers:this.headers}),i=(null==s?void 0:s.download)?`&download=${!0===s.download?"":s.download}`:"";return{data:r.map((e=>Object.assign(Object.assign({},e),{signedUrl:e.signedURL?encodeURI(`${this.url}${e.signedURL}${i}`):null}))),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}download(e,t){return v(this,void 0,void 0,(function*(){const s=void 0!==(null==t?void 0:t.transform)?"render/image/authenticated":"object",r=this.transformOptsToQueryString((null==t?void 0:t.transform)||{}),n=r?`?${r}`:"";try{const t=this._getFinalPath(e),r=yield p(this.fetch,`${this.url}/${s}/${t}${n}`,{headers:this.headers,noResolveJson:!0});return{data:yield r.blob(),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}info(e){return v(this,void 0,void 0,(function*(){const t=this._getFinalPath(e);try{const e=yield p(this.fetch,`${this.url}/object/info/${t}`,{headers:this.headers});return{data:c(e),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}exists(e){return v(this,void 0,void 0,(function*(){const t=this._getFinalPath(e);try{return yield function(e,t,s){return l(this,void 0,void 0,(function*(){return f(e,"HEAD",t,Object.assign(Object.assign({},s),{noResolveJson:!0}),undefined)}))}(this.fetch,`${this.url}/object/${t}`,{headers:this.headers}),{data:!0,error:null}}catch(e){if(i(e)&&e instanceof o){const t=e.originalError;if([400,404].includes(null==t?void 0:t.status))return{data:!1,error:e}}throw e}}))}getPublicUrl(e,t){const s=this._getFinalPath(e),r=[],i=(null==t?void 0:t.download)?`download=${!0===t.download?"":t.download}`:"";""!==i&&r.push(i);const n=void 0!==(null==t?void 0:t.transform)?"render/image":"object",o=this.transformOptsToQueryString((null==t?void 0:t.transform)||{});""!==o&&r.push(o);let a=r.join("&");return""!==a&&(a=`?${a}`),{data:{publicUrl:encodeURI(`${this.url}/${n}/public/${s}${a}`)}}}remove(e){return v(this,void 0,void 0,(function*(){try{return{data:yield y(this.fetch,`${this.url}/object/${this.bucketId}`,{prefixes:e},{headers:this.headers}),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}list(e,t,s){return v(this,void 0,void 0,(function*(){try{const r=Object.assign(Object.assign(Object.assign({},m),t),{prefix:e||""});return{data:yield g(this.fetch,`${this.url}/object/list/${this.bucketId}`,r,{headers:this.headers},s),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}encodeMetadata(e){return JSON.stringify(e)}toBase64(e){return"undefined"!=typeof Buffer?Buffer.from(e).toString("base64"):btoa(e)}_getFinalPath(e){return`${this.bucketId}/${e}`}_removeEmptyFolders(e){return e.replace(/^\/|\/$/g,"").replace(/\/+/g,"/")}transformOptsToQueryString(e){const t=[];return e.width&&t.push(`width=${e.width}`),e.height&&t.push(`height=${e.height}`),e.resize&&t.push(`resize=${e.resize}`),e.format&&t.push(`format=${e.format}`),e.quality&&t.push(`quality=${e.quality}`),t.join("&")}}const w={"X-Client-Info":"storage-js/2.7.0"};var k=function(e,t,s,r){return new(s||(s=Promise))((function(i,n){function o(e){try{c(r.next(e))}catch(e){n(e)}}function a(e){try{c(r.throw(e))}catch(e){n(e)}}function c(e){var t;e.done?i(e.value):(t=e.value,t instanceof s?t:new s((function(e){e(t)}))).then(o,a)}c((r=r.apply(e,t||[])).next())}))};class T{constructor(e,t={},s){this.url=e,this.headers=Object.assign(Object.assign({},w),t),this.fetch=a(s)}listBuckets(){return k(this,void 0,void 0,(function*(){try{return{data:yield p(this.fetch,`${this.url}/bucket`,{headers:this.headers}),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}getBucket(e){return k(this,void 0,void 0,(function*(){try{return{data:yield p(this.fetch,`${this.url}/bucket/${e}`,{headers:this.headers}),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}createBucket(e,t={public:!1}){return k(this,void 0,void 0,(function*(){try{return{data:yield g(this.fetch,`${this.url}/bucket`,{id:e,name:e,public:t.public,file_size_limit:t.fileSizeLimit,allowed_mime_types:t.allowedMimeTypes},{headers:this.headers}),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}updateBucket(e,t){return k(this,void 0,void 0,(function*(){try{const s=yield function(e,t,s,r){return l(this,void 0,void 0,(function*(){return f(e,"PUT",t,r,undefined,s)}))}(this.fetch,`${this.url}/bucket/${e}`,{id:e,name:e,public:t.public,file_size_limit:t.fileSizeLimit,allowed_mime_types:t.allowedMimeTypes},{headers:this.headers});return{data:s,error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}emptyBucket(e){return k(this,void 0,void 0,(function*(){try{return{data:yield g(this.fetch,`${this.url}/bucket/${e}/empty`,{},{headers:this.headers}),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}deleteBucket(e){return k(this,void 0,void 0,(function*(){try{return{data:yield y(this.fetch,`${this.url}/bucket/${e}`,{},{headers:this.headers}),error:null}}catch(e){if(i(e))return{data:null,error:e};throw e}}))}}class S extends T{constructor(e,t={},s){super(e,t,s)}from(e){return new b(this.url,this.headers,e,this.fetch)}}},787:function(e,t,s){var r=this&&this.__awaiter||function(e,t,s,r){return new(s||(s=Promise))((function(i,n){function o(e){try{c(r.next(e))}catch(e){n(e)}}function a(e){try{c(r.throw(e))}catch(e){n(e)}}function c(e){var t;e.done?i(e.value):(t=e.value,t instanceof s?t:new s((function(e){e(t)}))).then(o,a)}c((r=r.apply(e,t||[])).next())}))};Object.defineProperty(t,"__esModule",{value:!0});const i=s(227),n=s(279),o=s(932),a=s(623),c=s(985),l=s(720),h=s(793),u=s(689);t.default=class{constructor(e,t,s){var r,i,o;if(this.supabaseUrl=e,this.supabaseKey=t,!e)throw new Error("supabaseUrl is required.");if(!t)throw new Error("supabaseKey is required.");const a=(0,h.stripTrailingSlash)(e);this.realtimeUrl=`${a}/realtime/v1`.replace(/^http/i,"ws"),this.authUrl=`${a}/auth/v1`,this.storageUrl=`${a}/storage/v1`,this.functionsUrl=`${a}/functions/v1`;const u=`sb-${new URL(this.authUrl).hostname.split(".")[0]}-auth-token`,d={db:c.DEFAULT_DB_OPTIONS,realtime:c.DEFAULT_REALTIME_OPTIONS,auth:Object.assign(Object.assign({},c.DEFAULT_AUTH_OPTIONS),{storageKey:u}),global:c.DEFAULT_GLOBAL_OPTIONS},f=(0,h.applySettingDefaults)(null!=s?s:{},d);this.storageKey=null!==(r=f.auth.storageKey)&&void 0!==r?r:"",this.headers=null!==(i=f.global.headers)&&void 0!==i?i:{},f.accessToken?(this.accessToken=f.accessToken,this.auth=new Proxy({},{get:(e,t)=>{throw new Error(`@supabase/supabase-js: Supabase Client is configured with the accessToken option, accessing supabase.auth.${String(t)} is not possible`)}})):this.auth=this._initSupabaseAuthClient(null!==(o=f.auth)&&void 0!==o?o:{},this.headers,f.global.fetch),this.fetch=(0,l.fetchWithAuth)(t,this._getAccessToken.bind(this),f.global.fetch),this.realtime=this._initRealtimeClient(Object.assign({headers:this.headers},f.realtime)),this.rest=new n.PostgrestClient(`${a}/rest/v1`,{headers:this.headers,schema:f.db.schema,fetch:this.fetch}),f.accessToken||this._listenForAuthEvents()}get functions(){return new i.FunctionsClient(this.functionsUrl,{headers:this.headers,customFetch:this.fetch})}get storage(){return new a.StorageClient(this.storageUrl,this.headers,this.fetch)}from(e){return this.rest.from(e)}schema(e){return this.rest.schema(e)}rpc(e,t={},s={}){return this.rest.rpc(e,t,s)}channel(e,t={config:{}}){return this.realtime.channel(e,t)}getChannels(){return this.realtime.getChannels()}removeChannel(e){return this.realtime.removeChannel(e)}removeAllChannels(){return this.realtime.removeAllChannels()}_getAccessToken(){var e,t;return r(this,void 0,void 0,(function*(){if(this.accessToken)return yield this.accessToken();const{data:s}=yield this.auth.getSession();return null!==(t=null===(e=s.session)||void 0===e?void 0:e.access_token)&&void 0!==t?t:null}))}_initSupabaseAuthClient({autoRefreshToken:e,persistSession:t,detectSessionInUrl:s,storage:r,storageKey:i,flowType:n,lock:o,debug:a},c,l){var h;const d={Authorization:`Bearer ${this.supabaseKey}`,apikey:`${this.supabaseKey}`};return new u.SupabaseAuthClient({url:this.authUrl,headers:Object.assign(Object.assign({},d),c),storageKey:i,autoRefreshToken:e,persistSession:t,detectSessionInUrl:s,storage:r,flowType:n,lock:o,debug:a,fetch:l,hasCustomAuthorizationHeader:null!==(h="Authorization"in this.headers)&&void 0!==h&&h})}_initRealtimeClient(e){return new o.RealtimeClient(this.realtimeUrl,Object.assign(Object.assign({},e),{params:Object.assign({apikey:this.supabaseKey},null==e?void 0:e.params)}))}_listenForAuthEvents(){return this.auth.onAuthStateChange(((e,t)=>{this._handleTokenChanged(e,"CLIENT",null==t?void 0:t.access_token)}))}_handleTokenChanged(e,t,s){"TOKEN_REFRESHED"!==e&&"SIGNED_IN"!==e||this.changedAccessToken===s?"SIGNED_OUT"===e&&(this.realtime.setAuth(this.supabaseKey),"STORAGE"==t&&this.auth.signOut(),this.changedAccessToken=void 0):(this.realtime.setAuth(null!=s?s:null),this.changedAccessToken=s)}}},440:function(e,t,s){var r=this&&this.__createBinding||(Object.create?function(e,t,s,r){void 0===r&&(r=s);var i=Object.getOwnPropertyDescriptor(t,s);i&&!("get"in i?!t.__esModule:i.writable||i.configurable)||(i={enumerable:!0,get:function(){return t[s]}}),Object.defineProperty(e,r,i)}:function(e,t,s,r){void 0===r&&(r=s),e[r]=t[s]}),i=this&&this.__exportStar||function(e,t){for(var s in e)"default"===s||Object.prototype.hasOwnProperty.call(t,s)||r(t,e,s)},n=this&&this.__importDefault||function(e){return e&&e.__esModule?e:{default:e}};Object.defineProperty(t,"__esModule",{value:!0}),t.createClient=t.SupabaseClient=t.FunctionRegion=t.FunctionsError=t.FunctionsRelayError=t.FunctionsFetchError=t.FunctionsHttpError=void 0;const o=n(s(787));i(s(235),t);var a=s(227);Object.defineProperty(t,"FunctionsHttpError",{enumerable:!0,get:function(){return a.FunctionsHttpError}}),Object.defineProperty(t,"FunctionsFetchError",{enumerable:!0,get:function(){return a.FunctionsFetchError}}),Object.defineProperty(t,"FunctionsRelayError",{enumerable:!0,get:function(){return a.FunctionsRelayError}}),Object.defineProperty(t,"FunctionsError",{enumerable:!0,get:function(){return a.FunctionsError}}),Object.defineProperty(t,"FunctionRegion",{enumerable:!0,get:function(){return a.FunctionRegion}}),i(s(932),t);var c=s(787);Object.defineProperty(t,"SupabaseClient",{enumerable:!0,get:function(){return n(c).default}}),t.createClient=(e,t,s)=>new o.default(e,t,s)},689:(e,t,s)=>{Object.defineProperty(t,"__esModule",{value:!0}),t.SupabaseAuthClient=void 0;const r=s(235);class i extends r.AuthClient{constructor(e){super(e)}}t.SupabaseAuthClient=i},985:(e,t,s)=>{Object.defineProperty(t,"__esModule",{value:!0}),t.DEFAULT_REALTIME_OPTIONS=t.DEFAULT_AUTH_OPTIONS=t.DEFAULT_DB_OPTIONS=t.DEFAULT_GLOBAL_OPTIONS=t.DEFAULT_HEADERS=void 0;const r=s(560);let i="";i="undefined"!=typeof Deno?"deno":"undefined"!=typeof document?"web":"undefined"!=typeof navigator&&"ReactNative"===navigator.product?"react-native":"node",t.DEFAULT_HEADERS={"X-Client-Info":`supabase-js-${i}/${r.version}`},t.DEFAULT_GLOBAL_OPTIONS={headers:t.DEFAULT_HEADERS},t.DEFAULT_DB_OPTIONS={schema:"public"},t.DEFAULT_AUTH_OPTIONS={autoRefreshToken:!0,persistSession:!0,detectSessionInUrl:!0,flowType:"implicit"},t.DEFAULT_REALTIME_OPTIONS={}},720:function(e,t,s){var r=this&&this.__createBinding||(Object.create?function(e,t,s,r){void 0===r&&(r=s);var i=Object.getOwnPropertyDescriptor(t,s);i&&!("get"in i?!t.__esModule:i.writable||i.configurable)||(i={enumerable:!0,get:function(){return t[s]}}),Object.defineProperty(e,r,i)}:function(e,t,s,r){void 0===r&&(r=s),e[r]=t[s]}),i=this&&this.__setModuleDefault||(Object.create?function(e,t){Object.defineProperty(e,"default",{enumerable:!0,value:t})}:function(e,t){e.default=t}),n=this&&this.__importStar||function(e){if(e&&e.__esModule)return e;var t={};if(null!=e)for(var s in e)"default"!==s&&Object.prototype.hasOwnProperty.call(e,s)&&r(t,e,s);return i(t,e),t},o=this&&this.__awaiter||function(e,t,s,r){return new(s||(s=Promise))((function(i,n){function o(e){try{c(r.next(e))}catch(e){n(e)}}function a(e){try{c(r.throw(e))}catch(e){n(e)}}function c(e){var t;e.done?i(e.value):(t=e.value,t instanceof s?t:new s((function(e){e(t)}))).then(o,a)}c((r=r.apply(e,t||[])).next())}))};Object.defineProperty(t,"__esModule",{value:!0}),t.fetchWithAuth=t.resolveHeadersConstructor=t.resolveFetch=void 0;const a=n(s(907));t.resolveFetch=e=>{let t;return t=e||("undefined"==typeof fetch?a.default:fetch),(...e)=>t(...e)},t.resolveHeadersConstructor=()=>"undefined"==typeof Headers?a.Headers:Headers,t.fetchWithAuth=(e,s,r)=>{const i=(0,t.resolveFetch)(r),n=(0,t.resolveHeadersConstructor)();return(t,r)=>o(void 0,void 0,void 0,(function*(){var o;const a=null!==(o=yield s())&&void 0!==o?o:e;let c=new n(null==r?void 0:r.headers);return c.has("apikey")||c.set("apikey",e),c.has("Authorization")||c.set("Authorization",`Bearer ${a}`),i(t,Object.assign(Object.assign({},r),{headers:c}))}))}},793:function(e,t){var s=this&&this.__awaiter||function(e,t,s,r){return new(s||(s=Promise))((function(i,n){function o(e){try{c(r.next(e))}catch(e){n(e)}}function a(e){try{c(r.throw(e))}catch(e){n(e)}}function c(e){var t;e.done?i(e.value):(t=e.value,t instanceof s?t:new s((function(e){e(t)}))).then(o,a)}c((r=r.apply(e,t||[])).next())}))};Object.defineProperty(t,"__esModule",{value:!0}),t.applySettingDefaults=t.isBrowser=t.stripTrailingSlash=t.uuid=void 0,t.uuid=function(){return"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,(function(e){var t=16*Math.random()|0;return("x"==e?t:3&t|8).toString(16)}))},t.stripTrailingSlash=function(e){return e.replace(/\/$/,"")},t.isBrowser=()=>"undefined"!=typeof window,t.applySettingDefaults=function(e,t){const{db:r,auth:i,realtime:n,global:o}=e,{db:a,auth:c,realtime:l,global:h}=t,u={db:Object.assign(Object.assign({},a),r),auth:Object.assign(Object.assign({},c),i),realtime:Object.assign(Object.assign({},l),n),global:Object.assign(Object.assign({},h),o),accessToken:()=>s(this,void 0,void 0,(function*(){return""}))};return e.accessToken?u.accessToken=e.accessToken:delete u.accessToken,u}},560:(e,t)=>{Object.defineProperty(t,"__esModule",{value:!0}),t.version=void 0,t.version="2.45.4"}},n={};function o(e){var t=n[e];if(void 0!==t)return t.exports;var s=n[e]={exports:{}};return i[e].call(s.exports,s,s.exports,o),s.exports}return o.m=i,t=Object.getPrototypeOf?e=>Object.getPrototypeOf(e):e=>e.__proto__,o.t=function(s,r){if(1&r&&(s=this(s)),8&r)return s;if("object"==typeof s&&s){if(4&r&&s.__esModule)return s;if(16&r&&"function"==typeof s.then)return s}var i=Object.create(null);o.r(i);var n={};e=e||[null,t({}),t([]),t(t)];for(var a=2&r&&s;"object"==typeof a&&!~e.indexOf(a);a=t(a))Object.getOwnPropertyNames(a).forEach((e=>n[e]=()=>s[e]));return n.default=()=>s,o.d(i,n),i},o.d=(e,t)=>{for(var s in t)o.o(t,s)&&!o.o(e,s)&&Object.defineProperty(e,s,{enumerable:!0,get:t[s]})},o.f={},o.e=e=>Promise.all(Object.keys(o.f).reduce(((t,s)=>(o.f[s](e,t),t)),[])),o.u=e=>e+".supabase.js",o.g=function(){if("object"==typeof globalThis)return globalThis;try{return this||new Function("return this")()}catch(e){if("object"==typeof window)return window}}(),o.o=(e,t)=>Object.prototype.hasOwnProperty.call(e,t),s={},r="supabase:",o.l=(e,t,i,n)=>{if(s[e])s[e].push(t);else{var a,c;if(void 0!==i)for(var l=document.getElementsByTagName("script"),h=0;h<l.length;h++){var u=l[h];if(u.getAttribute("src")==e||u.getAttribute("data-webpack")==r+i){a=u;break}}a||(c=!0,(a=document.createElement("script")).charset="utf-8",a.timeout=120,o.nc&&a.setAttribute("nonce",o.nc),a.setAttribute("data-webpack",r+i),a.src=e),s[e]=[t];var d=(t,r)=>{a.onerror=a.onload=null,clearTimeout(f);var i=s[e];if(delete s[e],a.parentNode&&a.parentNode.removeChild(a),i&&i.forEach((e=>e(r))),t)return t(r)},f=setTimeout(d.bind(null,void 0,{type:"timeout",target:a}),12e4);a.onerror=d.bind(null,a.onerror),a.onload=d.bind(null,a.onload),c&&document.head.appendChild(a)}},o.r=e=>{"undefined"!=typeof Symbol&&Symbol.toStringTag&&Object.defineProperty(e,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(e,"__esModule",{value:!0})},(()=>{var e;o.g.importScripts&&(e=o.g.location+"");var t=o.g.document;if(!e&&t&&(t.currentScript&&"SCRIPT"===t.currentScript.tagName.toUpperCase()&&(e=t.currentScript.src),!e)){var s=t.getElementsByTagName("script");if(s.length)for(var r=s.length-1;r>-1&&(!e||!/^http(s?):/.test(e));)e=s[r--].src}if(!e)throw new Error("Automatic publicPath is not supported in this browser");e=e.replace(/#.*$/,"").replace(/\?.*$/,"").replace(/\/[^\/]+$/,"/"),o.p=e})(),(()=>{var e={792:0};o.f.j=(t,s)=>{var r=o.o(e,t)?e[t]:void 0;if(0!==r)if(r)s.push(r[2]);else{var i=new Promise(((s,i)=>r=e[t]=[s,i]));s.push(r[2]=i);var n=o.p+o.u(t),a=new Error;o.l(n,(s=>{if(o.o(e,t)&&(0!==(r=e[t])&&(e[t]=void 0),r)){var i=s&&("load"===s.type?"missing":s.type),n=s&&s.target&&s.target.src;a.message="Loading chunk "+t+" failed.\n("+i+": "+n+")",a.name="ChunkLoadError",a.type=i,a.request=n,r[1](a)}}),"chunk-"+t,t)}};var t=(t,s)=>{var r,i,[n,a,c]=s,l=0;if(n.some((t=>0!==e[t]))){for(r in a)o.o(a,r)&&(o.m[r]=a[r]);c&&c(o)}for(t&&t(s);l<n.length;l++)i=n[l],o.o(e,i)&&e[i]&&e[i][0](),e[i]=0},s=self.webpackChunksupabase=self.webpackChunksupabase||[];s.forEach(t.bind(null,0)),s.push=t.bind(null,s.push.bind(s))})(),o(440)})()));
;
const { createClient } = window.supabase;
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { I18N_DICT } from './i18n.js';

// Every network call gets a deadline: a stalled request must never freeze the app.
const withDeadline = (p, ms, fallback) => Promise.race([p, new Promise(r => setTimeout(() => r(fallback), ms))]);
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true } });
const $app = document.getElementById('app'); const _fix=document.createElement('style'); _fix.textContent='html,body{overflow-x:hidden!important;width:100%}#app{width:100%;max-width:480px;margin:0 auto;box-sizing:border-box}.screen{width:100%;box-sizing:border-box;overflow-x:hidden}input,select,textarea{font-size:16px!important}.screen *{max-width:100%;box-sizing:border-box}'; document.head.appendChild(_fix);
const WA = '201068222064';
const PAY = {
  number: '01016667714', instapay: '01016667714', instapayUser: 'abdallah500600@instapay', instapayLink: 'https://ipn.eg/S/abdallah500600/instapay/80AJuq',
  bank: { name: 'Commercial International Bank (CIB Egypt)', holder: 'Abdalla Moshref Elgareb Abdelrazak', iban: 'EG760010021700000100067288267', swift: 'CIBEEGCXXXX' },
};
/* Paymob card payments. Only the public key + integration ID reach the browser.
   The secret key and HMAC live in the Supabase Edge Function (functions/paymob).
   To go live: set enabled true and replace the four values with the live ones. */
const PAYMOB = {
  enabled: false,                     /* card hidden until live keys: the account is still on test keys */
  publicKey: 'egy_pk_test_CFmydtj93rqhj7SF1aCfpJ0OdGU9dRn7',   /* test public key */
  integrationId: 6094439,                 /* card integration id (test) */
  fnUrl: SUPABASE_URL + '/functions/v1/paymob'
};
const maskName = s => String(s || '').split(/\s+/).filter(Boolean).map((w, i) => { const k = i === 0 ? 2 : 1; return w.slice(0, k) + '*'.repeat(Math.max(w.length - k, 0)); }).join(' ');
const MARGIN = 50;
const ST = ['تمام', 'تحت الإجراء', 'مرفوض'];
const SL = s => (s === 'تمام' ? 'تم الدفع' : s);
const stCls = s => (s === 'تمام' ? 'ok' : s === 'مرفوض' ? 'no' : 'wip');

/* owner orders page: orders only — hide visa-page lists and the exchange-rate line; company/contact footer stays */ (() => { const st = document.createElement('style'); st.textContent = 'html.gm-owner .site-index,html.gm-owner .egpnote{display:none!important}'; document.head.appendChild(st); const f = () => document.documentElement.classList.toggle('gm-owner', /^#\/owner(\/|$|\?)/.test(location.hash || '')); window.addEventListener('hashchange', f); f(); })(); /* ---------- owner admin dashboard: statuses, buckets, helpers ---------- */
const DASH_ST = ['جديد', 'بانتظار إيصال الدفع', 'اتدفع', 'قيد التنفيذ', 'خلص', 'ملغي'];
const dashOf = o => (o && o.applicant && o.applicant._dash) || {}; /* cancelled orders are deleted permanently, files included */ async function deleteOrderForever(rowOrId, opts) { opts = opts || {}; let row = rowOrId; if (!row || typeof row !== 'object') { const { data, error } = await sb.from('orders').select('*').eq('id', rowOrId).single(); if (error) throw new Error(error.message); row = data; } let emailSent = false; const ap0 = row.applicant || {}; const email = String(ap0.email || '').trim(); if (opts.notify !== false && email && !(ap0._dash && ap0._dash.cancel_email_claimed)) { const subjectAr = String(ap0.product_title || row.destination_ar || row.destination_en || 'طلبك'); const subjectEn = String(row.destination_en || ap0.product_title || 'your order'); const unpaid = opts.reason === 'unpaid'; const textAr = unpaid ? ('تم إلغاء طلب رقم ' + row.code + ' بخصوص ' + subjectAr + ' لعدم سداد رسوم الطلب. يمكنكم تقديم طلب جديد في أي وقت من موقعنا: https://www.gomiatravel.net') : ('تم إلغاء طلب رقم ' + row.code + ' بخصوص ' + subjectAr + '. يمكنكم تقديم طلب جديد في أي وقت من موقعنا: https://www.gomiatravel.net'); const textEn = unpaid ? ('Your order ' + row.code + ' regarding ' + subjectEn + ' has been cancelled because the order fee was not paid. You may submit a new order at any time on our website: https://www.gomiatravel.net') : ('Your order ' + row.code + ' regarding ' + subjectEn + ' has been cancelled. You may submit a new order at any time on our website: https://www.gomiatravel.net'); try { const apC = Object.assign({}, ap0); apC._dash = Object.assign({}, ap0._dash || {}, { cancel_email_claimed: new Date().toISOString() }); await sb.from('orders').update({ applicant: apC }).eq('id', row.id); const { data: mailD, error: mailE } = await sb.functions.invoke('notify-order', { body: { event: 'order_cancelled', order_id: row.id, code: row.code, email, from: 'info@gomiatravel.net', reason: unpaid ? 'unpaid' : 'cancelled', subject_ar: 'إلغاء الطلب ' + row.code, subject_en: 'Order ' + row.code + ' cancelled', text_ar: textAr, text_en: textEn, order: row } }); emailSent = !mailE && !!(mailD && mailD.sent === true); } catch (e) { emailSent = false; } } const phoneC = String(ap0.phone_intl || ap0.phone || row.phone || '').replace(/\D/g, ''); if (opts.notify !== false && phoneC.length >= 8 && !(ap0._dash && ap0._dash.cancel_whatsapp_claimed)) { const subjectArW = String(ap0.product_title || row.destination_ar || row.destination_en || 'طلبكم'); const subjectEnW = String(row.destination_en || ap0.product_title || 'your order'); const unpaidW = opts.reason === 'unpaid'; const textArC = unpaidW ? ('تم إلغاء طلب رقم ' + row.code + ' بخصوص ' + subjectArW + ' لعدم سداد رسوم الطلب. يمكنكم تقديم طلب جديد في أي وقت من موقعنا: https://www.gomiatravel.net') : ('تم إلغاء طلب رقم ' + row.code + ' بخصوص ' + subjectArW + '. يمكنكم تقديم طلب جديد في أي وقت من موقعنا: https://www.gomiatravel.net'); const textEnC = unpaidW ? ('Your order ' + row.code + ' regarding ' + subjectEnW + ' has been cancelled because the order fee was not paid. You may submit a new order at any time on our website: https://www.gomiatravel.net') : ('Your order ' + row.code + ' regarding ' + subjectEnW + ' has been cancelled. You may submit a new order at any time on our website: https://www.gomiatravel.net'); try { const apW2 = Object.assign({}, ap0); apW2._dash = Object.assign({}, ap0._dash || {}, { cancel_whatsapp_claimed: new Date().toISOString() }); await sb.from('orders').update({ applicant: apW2 }).eq('id', row.id); await sb.functions.invoke('notify-order', { body: { event: 'order_cancelled_whatsapp', channel: 'whatsapp', order_id: row.id, code: row.code, phone: phoneC, whatsapp_from: '+201068222064', provider: 'dualhook', reason: unpaidW ? 'unpaid' : 'cancelled', template_params: [row.code, subjectArW], text_ar: textArC, text_en: textEnC, order: row } }); } catch (e) {} } const paths = [...new Set([...(Array.isArray(row.docs) ? row.docs.map(d => d && d.path) : []), row.receipt_path].filter(Boolean))]; if (paths.length) { const { error: fe } = await sb.storage.from('docs').remove(paths); if (fe) throw new Error(fe.message); } const { data: gone, error: de } = await sb.from('orders').delete().eq('id', row.id).select('id'); if (de) throw new Error(de.message); if (!gone || !gone.length) throw new Error('delete was not permitted'); return { files: paths.length, emailSent }; }
function dashStatus(o) {
  if (!o) return 'جديد';
  if (o.order_status === 'محذوف' || o.order_status === 'مرفوض' || o.order_status === 'ملغي') return 'ملغي';
  const paid = o.payment_status === 'تمام' || o.order_status === 'تمام';
  let st = DASH_ST.indexOf(dashOf(o).status) >= 0 ? dashOf(o).status : null;
  if (!st) st = paid ? 'اتدفع' : 'بانتظار إيصال الدفع';
  if (paid && (st === 'بانتظار إيصال الدفع' || st === 'جديد')) st = 'اتدفع'; if (!paid && String(o.visa_kind || '') !== 'agent_registration' && !((o.applicant || {}).kind === 'agent')) st = 'بانتظار إيصال الدفع'; /* no order completes, is new, or enters execution before confirmed payment */
  return st;
}
const dashCls = st => (st === 'اتدفع' || st === 'خلص') ? 'ok' : st === 'ملغي' ? 'no' : 'wip';
/* the ball is in the owner's court: a fresh order, or a receipt waiting to be checked */
const dashNeeds = o => dashStatus(o) === 'جديد'; /* unpaid orders stay in awaiting-receipt, outside the work queue, until payment is confirmed */
const dashUnpaid = o => dashStatus(o) === 'بانتظار إيصال الدفع';
const dashOpen = o => { const st = dashStatus(o); return st === 'اتدفع' || st === 'قيد التنفيذ'; };
function dashNext(o) {
  const d = dashOf(o);
  if (d.next) return d.next;
  const st = dashStatus(o);
  if (st === 'ملغي') return 'الطلب ملغي — لا إجراء مطلوب';
  if (st === 'خلص') return 'الطلب مكتمل';
  if (st === 'اتدفع') return 'الدفع مؤكد — ابدأ التنفيذ';
  if (st === 'قيد التنفيذ') return o.payment_status === 'تمام' ? 'جاري التنفيذ — حدّث الحالة عند الانتهاء' : (o.receipt_path ? 'راجع الإيصال وأكّد الدفع' : 'جاري التنفيذ');
  if (st === 'جديد') return 'طلب جديد — راجعه وحدّد الخطوة';
  if (o.type === 'manual' && o.payment_status === 'تمام') return 'طلب مضاف يدويًا — راجعه';
  const h = Math.max(0, Math.floor(EXPIRY_HOURS - hoursOld(o)));
  return o.receipt_path ? 'راجع الإيصال وأكّد الدفع قبل بدء التنفيذ' : 'في انتظار إيصال الدفع من العميل (يتبقى ' + h + ' ساعة قبل الإلغاء التلقائي)';
}
function dashAmount(o) {
  const d = dashOf(o);
  if (d.amount != null && d.cur) return Number(d.amount).toLocaleString('en') + ' ' + d.cur;
  return amountOf(o) || '—';
}
async function dashSet(id, patch, dashPatch) {
  const { data: row, error: e1 } = await sb.from('orders').select('applicant').eq('id', id).single();
  if (e1) throw new Error(e1.message);
  const ap = Object.assign({}, (row && row.applicant) || {});
  ap._dash = Object.assign({}, ap._dash || {}, dashPatch || {});
  const upd = Object.assign({ applicant: ap, updated_at: new Date().toISOString() }, patch || {});
  const { error } = await sb.from('orders').update(upd).eq('id', id);
  if (error) throw new Error(error.message);
}
const DASH_CSS = `<style>
.dgroup{background:#fff;border:1px solid #CFE0D6;border-radius:18px;padding:10px;margin:12px 0;box-shadow:0 4px 14px rgba(10,61,49,.06)}
.dsec{margin:0 0 9px;padding:9px 10px;border-radius:14px;background:#EAF3EE;font-weight:800;color:#0A3D31;font-size:14px;display:flex;align-items:center;justify-content:space-between;gap:10px}
.dgroup[data-kind="needs"] .dsec{background:#FFF4E5}
.dgroup[data-kind="unpaid"] .dsec{background:#F6F2E8}
.dtitle{display:flex;align-items:center;gap:9px;min-width:0}
.dgicon{width:34px;height:34px;border-radius:12px;background:#DCEBE3;display:inline-flex;align-items:center;justify-content:center;font-size:18px;flex:none}
.dgroup[data-kind="needs"] .dgicon{background:#FFE6C2}
.dgroup[data-kind="unpaid"] .dgicon{background:#F0E4C6}
.dcount{font-style:normal;background:#0A3D31;color:#fff;border-radius:20px;min-width:30px;padding:4px 9px;text-align:center;font-size:12px;line-height:1.2}
.ditems{display:flex;flex-direction:column;gap:8px}
.ocard{background:#fff;border:1px solid #CFE0D6;border-radius:14px;padding:11px;margin:0}
.okv{display:flex;justify-content:space-between;gap:10px;font-size:12px;margin-top:6px;color:#4A5F57}
.okv b{font-weight:700;color:#0A3D31;text-align:left}
.oactions{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.oactions .sbtn,.oactions .ghost{font-size:12px;padding:6px 10px;margin:0}
.chips{flex-wrap:wrap}
.dempty{background:#F8FBF9;border:1px dashed #CFE0D6;border-radius:12px;padding:12px;text-align:center;color:#6B7F76;font-size:12px}
@media(max-width:600px){.dgroup{padding:8px;margin:10px 0}.dsec{padding:8px}.dgicon{width:32px;height:32px}}
</style>`;



const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
function toast(m) { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }

let CAT = { dests: {}, byNat: {}, nats: [] }, FEES = {}, STATS = { lists: {}, stats: {} };
let DATA_READY = false, LOAD_P = null;
const state = { nat: ls.get('gm_nat', 'مصري'), q: '' };

/* ---------- icons ---------- */
const I = {
  home: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l9 8h-3v9h-4v-6h-4v6H6v-9H3z"/></svg>',
  plane: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/></svg>',
  doc: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M7 2h11a2 2 0 012 2v16a2 2 0 01-2 2H7a2 2 0 01-2-2V4a2 2 0 012-2zm5 4.1a4.4 4.4 0 100 8.8 4.4 4.4 0 000-8.8zm0 1.7a2.7 2.7 0 110 5.4 2.7 2.7 0 010-5.4zM8.4 17.2h7.2v1.7H8.4z"/></svg>',
  trips: '<svg viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M9.5 3h5A1.5 1.5 0 0116 4.5V6h3a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h3V4.5A1.5 1.5 0 019.5 3zm.5 3h4V5h-4v1zm2 2.2 1.1 2.3 2.5.4-1.8 1.8.4 2.5-2.2-1.2-2.2 1.2.4-2.5-1.8-1.8 2.5-.4zM6 16.6h12v1.7H6z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a8 8 0 00-8 8c0 1.6.5 3.1 1.3 4.4L4 20l5.8-1.2c.7.2 1.4.2 2.2.2a8 8 0 100-16z"/></svg>',
  hotel: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 21V5a2 2 0 012-2h8a2 2 0 012 2v16h4v2H2v-2h2zm4-14v3h3V7H8zm0 5v3h3v-3H8zm5-5v3h3V7h-3zm0 5v3h3v-3h-3z"/></svg>',   support: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3a8 8 0 00-8 8v4a3 3 0 003 3h2v-6H7v-1a5 5 0 1110 0v1h-2v6h2a3 3 0 003-3v-4a8 8 0 00-8-8z"/></svg>',
  agents: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 8.5 7 5l5 3.5L17 5l4.5 3.5-3 4a2.6 2.6 0 01-3.6.4L12 10.4l-2.9 2.5a2.6 2.6 0 01-3.6-.4z"/><path d="M8.2 15.2l2.1 2.1a1.9 1.9 0 002.7 0l2.8-2.8"/><path d="M5.5 12.5 8 15M18.5 12.5 16 15"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 20V10h4v10zm6 0V4h4v16zm6 0v-7h4v7z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5" stroke-linecap="round"/><circle cx="12" cy="8" r="1.2" fill="currentColor" stroke="none"/></svg>',
};

/* ---------- data ---------- */

/* Trinidad and Tobago: real e-visa for the nationalities where it exists (owner request, 2026-12-07).
   The reference tables carry it as an embassy visa, so it never reached the list. The eVisa is issued
   online by the Immigration Division, multiple entry, and is emailed once approved. */
function applyArmenia() {
  const AM = 'Armenia', AM_AR = 'أرمينيا', AM_CC = 'am';
  const NATS = ['مصري','عراقي','لبناني','مغربي','جزائري','ليبي','يمني','سوري','فلسطيني','تونسي','سوداني','بنغلاديش'];
  const NOTE = "تأشيرة إلكترونية لدخول واحد تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة. تختار مدة الإقامة عند الطلب: حتى 21 يومًا أو حتى 120 يومًا. القرار يصدر عادة خلال 3 أيام عمل. علينا: تقديم الطلب ومتابعته حتى الموافقة. عليك: المستندات المذكورة أدناه.";
  const NOTE_EN = "A single-entry e-visa applied for before travel; the visa is emailed to you once it is approved. You choose the permitted stay when you apply: up to 21 days or up to 120 days. A decision usually comes within 3 working days. Ours: submitting and following up the application to approval. Yours: the documents listed below.";
  FEES[AM] = { usd: 8, def: '21', tiers: [
    { k: '21', ar: '21 يومًا', en: '21 days', usd: 8 },
    { k: '120', ar: '120 يومًا', en: '120 days', usd: 39 }
  ] };
  DETAILS[AM] = {
    time: 'معالجة الطلب عادة خلال 3 أيام عمل، ويُرسَل التأشير بالبريد الإلكتروني بعد الموافقة',
    docs: ["صورة ملوّنة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل من تاريخ السفر", "صورة شخصية حديثة ملوّنة بخلفية بيضاء", "كشف حساب بنكي حديث يثبت القدرة على تغطية تكاليف الرحلة"],
    docs_en: ["A clear colour scan of the passport bio page, valid for at least six months from the date of travel", "A recent colour passport photograph on a white background", "A recent bank statement showing you can cover the cost of the trip"],
    cond_ar: NOTE,
    cond_en: NOTE_EN,
    note: NOTE,
    noteEn: NOTE_EN,
    form: [["passport", "صورة الجواز (صفحة البيانات)", true], ["photo", "صورة شخصية حديثة بخلفية بيضاء", true], ["bank", "كشف حساب بنكي", true]]
  };
  NATS.forEach(n => {
    CAT.dests[AM] = Object.assign({}, CAT.dests[AM], { ar: AM_AR, cc: AM_CC, region: 'آسيا' });
    const rows = CAT.byNat[n] || (CAT.byNat[n] = []);
    let r = rows.find(x => x.en === AM);
    if (!r) { r = { en: AM, st: 'تأشيرة إلكترونية', stay: 'حتى 120 يومًا', cond: true }; rows.push(r); }
    r.st = 'تأشيرة إلكترونية'; r.stay = 'حتى 120 يومًا'; r.stay_en = 'up to 120 days'; r.cond = true; r.note = NOTE; r.noteEn = NOTE_EN;
    const L = (STATS && STATS.lists && STATS.lists[n]) || null;
    if (L) {
      ['voa', 'free', 'eta', 'req'].forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(x => x[0] !== AM); });
      L.evisa = Array.isArray(L.evisa) ? L.evisa.filter(x => x[0] !== AM) : [];
      L.evisa.push([AM, AM_AR, AM_CC]);
      if (STATS.stats && STATS.stats[n]) ['free','voa','eta','evisa','req'].forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
    }
  });
}
function applyTrinidad() {
  const TT = 'Trinidad and Tobago', TT_AR = 'ترينيداد وتوباغو', TT_CC = 'tt';
  const NATS = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي'];
  const NOTE = "تأشيرة إلكترونية متعددة الدخول تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة. تُشترط جواز سفر ساري ستة أشهر على الأقل من تاريخ الوصول، وصورة شخصية رقمية بخلفية بيضاء، وإثبات قدرة مالية، وتعريف راتب أو خطاب من جهة العمل لا يزيد عمره على ثلاثة أشهر. الرسم المعروض هو رسم تأشيرة الدخول المتعدد الإلكترونية (800 دولار ترينيداد وتوباغو)، وهي فئة التأشيرة الإلكترونية الوحيدة المنشورة على بوابة الهجرة، ولا تنشر الإدارة مدة معالجة محددة. مدة الإقامة تُحدَّد في الموافقة، والقرار النهائي للدخول لدى ضابط الهجرة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.";
  const NOTE_EN = "A multiple-entry e-visa applied for before travel; the visa is emailed to you once it is approved. You need a passport valid for at least six months from the date of arrival, a digital photograph on a white background, proof of funds, and a job letter no older than three months. The fee shown is the multiple-entry eVisa fee (TTD 800), the only eVisa category published by the Immigration Division, and no set processing time is published. The permitted stay is set in the approval, and admission is decided by the immigration officer. Ours: submitting and following up the application. Yours: the documents listed below.";
  RETAIL[TT] = 168;
  DETAILS[TT] = {
    time: 'يُرسَل التأشير بالبريد الإلكتروني بعد الموافقة، ولا تنشر إدارة الهجرة مدة معالجة محددة',
    docs: ["صورة ملوّنة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل من تاريخ الوصول", "صورة شخصية حديثة ملوّنة بخلفية بيضاء", "كشف حساب بنكي حديث يثبت القدرة على تغطية تكاليف الرحلة", "تعريف راتب أو خطاب من جهة العمل لا يزيد عمره على ثلاثة أشهر", "خطاب دعوة أو خطاب شركة يوضح الغرض من الزيارة والعنوان في ترينيداد وتوباغو، إن وُجد", "للرحلة العائلية مع قُصَّر: شهادة الميلاد وشهادة الوصاية أو الحضانة وصورة جواز ولي الأمر", "إثبات الوضع القانوني أو تصريح الإقامة، إن لم تكن مقيماً في بلد جنسيتك"],
    docs_en: ["A clear colour scan of the passport bio page, valid for at least six months from the date of arrival", "A recent colour passport photograph on a white background", "A recent bank statement showing you can cover the cost of the trip", "A job letter or salary certificate no older than three months", "An invitation or company letter stating the purpose of the visit and the address in Trinidad and Tobago, where one applies", "For a family trip with minors: birth certificate, custody or guardianship document, and the guardian's passport page", "Proof of legal status or a residence permit, if you do not live in your country of nationality"],
    cond_ar: NOTE,
    cond_en: NOTE_EN,
    note: NOTE,
    noteEn: NOTE_EN,
    form: [["passport", "صورة الجواز (صفحة البيانات)", true], ["photo", "صورة شخصية حديثة بخلفية بيضاء", true], ["bank", "كشف حساب بنكي", true], ["salary", "تعريف راتب أو خطاب من جهة العمل", true], ["birth", "شهادة الميلاد (للقُصَّر)", false], ["residence", "إثبات الإقامة إن لم تكن في بلد جنسيتك", false]]
  };
  NATS.forEach(n => {
    const rows = CAT.byNat[n] || (CAT.byNat[n] = []);
    let r = rows.find(x => x.en === TT);
    if (!r) { r = { en: TT, st: 'تأشيرة إلكترونية', stay: 'حسب الموافقة', cond: true }; rows.push(r); }
    r.st = 'تأشيرة إلكترونية'; r.stay = 'حسب الموافقة'; r.stayEn = 'as approved'; r.cond = true; r.note = NOTE; r.noteEn = NOTE_EN;
    const L = (STATS && STATS.lists && STATS.lists[n]) || null;
    if (L) {
      ['voa', 'free', 'eta', 'req'].forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(x => x[0] !== TT); });
      L.evisa = Array.isArray(L.evisa) ? L.evisa.filter(x => x[0] !== TT) : [];
      L.evisa.push([TT, TT_AR, TT_CC]);
      L.evisa.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
      const s = STATS.stats && STATS.stats[n];
      if (s) { s.evisa = L.evisa.length; s.req = Array.isArray(L.req) ? L.req.length : s.req; }
    }
  });
}


/* Audit batch 1 (2026-12-08): e-visa entries confirmed against the official portal of each country.
   Fees stay as the verified official fee; the total is that fee plus MARGIN. */
function applyEvisaBatch1() {
  const ALL = ['مصري','يمني','عراقي','سوري','لبناني','فلسطيني','مغربي','تونسي','جزائري','سوداني','ليبي','بنغلاديش'];
  const add = (D) => {
    if (D.fee != null) FEES[D.en] = Object.assign({}, FEES[D.en] || {}, { usd: D.fee });
    DETAILS[D.en] = { time: D.time_ar, docs: D.docs_ar, docs_en: D.docs_en, cond_ar: D.note_ar, cond_en: D.note_en, note: D.note_ar, noteEn: D.note_en, form: D.form };
    D.nats.forEach(n => {
      CAT.dests[D.en] = Object.assign({}, CAT.dests[D.en], D.dest);
      const rows = CAT.byNat[n] || (CAT.byNat[n] = []);
      let r = rows.find(x => x.en === D.en);
      if (!r) { r = { en: D.en, st: 'تأشيرة إلكترونية', stay: D.stay_ar, cond: true }; rows.push(r); }
      r.st = 'تأشيرة إلكترونية'; r.stay = D.stay_ar; r.stay_en = D.stay_en; r.cond = true; r.note = D.note_ar; r.noteEn = D.note_en;
      const L = (STATS && STATS.lists && STATS.lists[n]) || null;
      if (L) {
        ['voa', 'free', 'eta', 'req'].forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(x => x[0] !== D.en); });
        L.evisa = Array.isArray(L.evisa) ? L.evisa.filter(x => x[0] !== D.en) : [];
        L.evisa.push([D.en, D.dest.ar, D.dest.cc]);
        L.evisa.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
        if (STATS.stats && STATS.stats[n]) ['free', 'voa', 'eta', 'evisa', 'req'].forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
      }
    });
  };
  add({
    en: 'Montserrat', nats: ['مصري','يمني','عراقي','سوري','لبناني','فلسطيني','مغربي','تونسي','جزائري','سوداني','ليبي'],
    dest: { ar: 'مونتسرات', cc: 'ms', region: 'أمريكا الشمالية والكاريبي' },
    stay_ar: 'حسب الموافقة', stay_en: 'as approved',
    time_ar: 'تُعالَج الطلبات عادة خلال 24 ساعة، ويُرسَل التأشير بالبريد الإلكتروني بعد الموافقة',
    docs_ar: ['صورة واضحة لصفحة بيانات جواز السفر، على أن يكون الجواز ساريًا طوال مدة الرحلة'],
    docs_en: ['A clear copy of the passport bio page, with the passport valid for the whole trip'],
    note_ar: 'تأشيرة إلكترونية متعددة الدخول تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة، وتكون صالحة للسفر لمدة سنة من تاريخ الإصدار ويمكن استخدامها لدخول متعدد خلالها. السعر الإجمالي 100 دولار شامل كل الرسوم، منها 50 دولارًا رسم رسمي شامل رسم التقديم والمعالجة، وتُعالَج معظم الطلبات خلال 24 ساعة. قد تطلب الجهة المختصة مستندات إضافية عبر البريد الإلكتروني عند الحاجة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.',
    note_en: 'An e-visa applied for before travel, emailed to you once approved. It is valid for travel for one year from the date of issue and can be used for multiple entries during that year. The total price is US$100 including all fees, of which US$50 is the official fee covering the application and processing, and most applications are processed within 24 hours. The authority may ask for extra documents by email where needed. Ours: submitting and following up the application. Yours: the documents listed below.',
    form: [['passport', 'صورة الجواز (صفحة البيانات)', true]]
  });
  add({
    en: 'Saint Helena', nats: ALL, fee: 0,
    dest: { ar: 'سانت هيلانة', cc: 'sh', region: 'أفريقيا' },
    stay_ar: 'حسب الموافقة', stay_en: 'as approved',
    time_ar: 'يُبتّ في معظم الطلبات خلال 21 يومًا، وقد تستغرق الحالات المعقدة حتى ستة أسابيع',
    docs_ar: ['صورة شخصية رقمية حديثة', 'صور جميع صفحات جواز السفر الحالي', 'جوازات السفر السابقة', 'شهادة خلو من السوابق الجنائية', 'كشف حساب بنكي أو إثبات دخل يوضح القدرة المالية', 'خطاب من جهة العمل أو الدراسة يوضح الوظيفة أو التخصص',  'إثبات الإقامة القانونية، إن لم تكن مقيمًا في بلد جنسيتك'],
    docs_en: ['A recent digital photograph', 'Copies of all pages of the current passport', 'Previous passports', 'A police clearance certificate', 'A bank statement or proof of earnings showing sufficient funds', 'A letter from the employer or education provider stating the role or course',  'Proof of legal residence, if you do not live in your country of nationality'],
    note_ar: 'تأشيرة إلكترونية تُقدَّم قبل السفر، ولا توجد رسوم رسمية على الطلب. القرار النهائي بيد إدارة الهجرة في سانت هيلانة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.',
    note_en: 'An e-visa applied for before travel. There is no official fee for the application. The final decision rests with the St Helena Immigration Service. Ours: submitting and following up the application. Yours: the documents listed below.',
    form: [['photo', 'صورة شخصية حديثة', true], ['passport', 'صور جميع صفحات الجواز', true], ['police', 'شهادة خلو من السوابق', true], ['bank', 'كشف حساب بنكي أو إثبات دخل', true], ['job', 'خطاب من جهة العمل أو الدراسة', true]]
  });
}


/* Batch 2 (2026-12-08): Suriname priced on the tourist e-visa (the product we sell), not the entry fee. */
function applyEvisaBatch2() {
  const SR = 'Suriname', SR_AR = 'سورينام';
  const NATS = ['يمني'];
  const NOTE = "تأشيرة إلكترونية سياحية متعددة الدخول، صلاحتها ثلاثة أشهر من تاريخ الإصدار، ومدة الإقامة فيها حتى 90 يومًا. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.";
  const NOTE_EN = "A multiple-entry tourist e-visa valid for three months from the date of issue, with a stay of up to 90 days. Ours: submitting and following up the application. Yours: the documents listed below.";
  FEES[SR] = { usd: 78, src: 'https://suriname.vfsevisa.com/suriname/online/home/visa-fees', note: 'رسوم رسمية: 60 دولارًا للتأشيرة السياحية + 18 دولارًا رسوم خدمة', checked: '2026-12-08' };
  DETAILS[SR] = {
    time: 'يُعلن موعد المعالجة عند تقديم الطلب',
    docs: ['صورة ملوّنة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل من تاريخ السفر', 'صورة شخصية حديثة ملوّنة بخلفية بيضاء', 'كشف حساب بنكي حديث يثبت القدرة على تغطية تكاليف الرحلة'],
    docs_en: ['A clear colour copy of the passport bio page, valid for at least six months from the date of travel', 'A recent colour passport photograph on a white background', 'A recent bank statement showing you can cover the cost of the trip'],
    cond_ar: NOTE, cond_en: NOTE_EN, note: NOTE, noteEn: NOTE_EN,
    form: [['passport', 'صورة الجواز (صفحة البيانات)', true], ['photo', 'صورة شخصية حديثة بخلفية بيضاء', true], ['bank', 'كشف حساب بنكي', true]]
  };
  NATS.forEach(n => {
    CAT.dests[SR] = Object.assign({}, CAT.dests[SR], { ar: SR_AR });
    const rows = CAT.byNat[n] || (CAT.byNat[n] = []);
    let r = rows.find(x => x.en === SR);
    if (!r) { r = { en: SR, st: 'تأشيرة إلكترونية', stay: 'حتى 90 يومًا', cond: true }; rows.push(r); }
    r.st = 'تأشيرة إلكترونية'; r.stay = 'حتى 90 يومًا'; r.stay_en = 'up to 90 days'; r.cond = true; r.note = NOTE; r.noteEn = NOTE_EN;
    const L = (STATS && STATS.lists && STATS.lists[n]) || null;
    if (L) {
      ['voa', 'free', 'eta', 'req'].forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(x => x[0] !== SR); });
      L.evisa = Array.isArray(L.evisa) ? L.evisa.filter(x => x[0] !== SR) : [];
      L.evisa.push([SR, SR_AR, 'sr']);
      L.evisa.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
      if (STATS.stats && STATS.stats[n]) ['free', 'voa', 'eta', 'evisa', 'req'].forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
    }
  });
}

async function load() {
  const [c, f, s] = await Promise.all([
    withDeadline(fetch('catalog.json').then(r => r.json()), 9000, null),
    withDeadline(fetch('fees.json').then(r => r.json()).catch(() => ({})), 9000, {}),
    withDeadline(fetch('stats.json').then(r => r.json()).catch(() => null), 9000, null)]);
  if (!c || !c.dests) throw new Error('catalog timeout');
  CAT = c; FEES = f; STATS = s;
  await loadOV(); applyOV(); applyApprovedEntries(); removeIraq(); removeEgyptDest(); normalizeSriLanka(); applyAudit(); applyCorrections(); applyTrinidad(); applyArmenia(); applyEvisaBatch1(); applyEvisaBatch2();
  loadFX().then(() => { if (FXR) route(); });
  I18N_ALL = 0;
}
function removeEgyptDest() { delete CAT.dests.Egypt; Object.keys(CAT.byNat || {}).forEach(n => { CAT.byNat[n] = (CAT.byNat[n] || []).filter(d => d.en !== 'Egypt'); }); const lists = STATS && STATS.lists ? STATS.lists : {}; Object.keys(lists).forEach(n => { const L = lists[n] || {}; Object.keys(L).forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(r => r[0] !== 'Egypt'); }); if (STATS.stats && STATS.stats[n]) Object.keys(CATS).forEach(k => { STATS.stats[n][k] = (L[k] || []).length; }); }); } // Iraq is removed at the owner's instruction: destination, lists and page.
// The Iraqi nationality stays in the selector.
function removeIraq() {
  delete CAT.dests.Iraq;
  Object.keys(CAT.byNat || {}).forEach(n => { CAT.byNat[n] = (CAT.byNat[n] || []).filter(d => d.en !== 'Iraq'); });
  const lists = STATS && STATS.lists ? STATS.lists : {};
  Object.keys(lists).forEach(n => {
    const L = lists[n] || {};
    Object.keys(L).forEach(k => { if (Array.isArray(L[k])) L[k] = L[k].filter(r => r[0] !== 'Iraq'); });
    if (STATS.stats && STATS.stats[n]) Object.keys(CATS).forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
  });
}
// Sri Lanka runs an ETA, not a visa: keep it in the ETA bucket for every nationality we list.
function normalizeSriLanka() {
  const lists = (STATS && STATS.lists) ? STATS.lists : {};
  const info = CAT.dests['Sri Lanka'] || {};
  Object.keys(lists).forEach(n => {
    const L = lists[n] || {};
    let row = null;
    ['evisa', 'voa', 'free'].forEach(k => {
      if (!Array.isArray(L[k])) return;
      const hit = L[k].find(r => r[0] === 'Sri Lanka');
      if (hit) { row = hit; L[k] = L[k].filter(r => r[0] !== 'Sri Lanka'); }
    });
    if (!row) return;
    (L.eta ||= []).push(row);
    const b = (CAT.byNat[n] || []).find(d => d.en === 'Sri Lanka');
    if (b) b.st = 'تصريح ETA';
    if (STATS.stats && STATS.stats[n]) Object.keys(CATS).forEach(k => { STATS.stats[n][k] = (L[k] || []).length; });
  });
}
function applyAudit() {
  const NAMES = {
    Oman: ['عُمان', 'om', 'آسيا'],
    'Hong Kong': ['هونغ كونغ الصينية (منطقة إدارية خاصة)', 'hk', 'آسيا'],
    Macao: ['منطقة ماكاو الإدارية الخاصة', 'mo', 'آسيا'],
    'Cape Verde': ['الرأس الأخضر', 'cv', 'أفريقيا'],
    Haiti: ['هايتي', 'ht', 'أمريكا الشمالية والكاريبي'],
    'Timor-Leste': ['تيمور - ليشتي', 'tl', 'آسيا'],
    'DR Congo': ['الكونغو - كينشاسا', 'cd', 'أفريقيا'],
    Ghana: ['غانا', 'gh', 'أفريقيا'],
    Senegal: ['السنغال', 'sn', 'أفريقيا']
  };
  Object.keys(NAMES).forEach(en => { if (!CAT.dests[en]) CAT.dests[en] = { ar: NAMES[en][0], cc: NAMES[en][1], region: NAMES[en][2] }; });

  const move = (nat, en, to) => {
    const L = (STATS && STATS.lists) ? STATS.lists[nat] : null; if (!L) return false;
    let row = null;
    Object.keys(CATS).forEach(k => { if (Array.isArray(L[k])) { const h = L[k].find(r => r[0] === en); if (h) { row = h; L[k] = L[k].filter(r => r[0] !== en); } } });
    if (!row) return false;
    (L[to] ||= []).push(row);
    if (STATS.stats && STATS.stats[nat]) Object.keys(CATS).forEach(k => { STATS.stats[nat][k] = (L[k] || []).length; });
    const b = (CAT.byNat[nat] || []).find(d => d.en === en);
    if (b) { b.st = 'تتطلب تأشيرة'; b.cond = true; }
    return true;
  };
  // Haiti: Syria and Yemen need a visa in advance, not visa-free.
  move('سوري', 'Haiti', 'req'); move('يمني', 'Haiti', 'req');
  // Senegal: Egypt and Palestine go through the consulate, not visa on arrival.
  move('مصري', 'Senegal', 'req'); move('فلسطيني', 'Senegal', 'req');
  ['يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني'].forEach(n => move(n, 'Ghana', 'req'));

  const AUDIT_FEE = { Oman: 102.02, 'Hong Kong': 92.12, Macao: 74.79, 'Cape Verde': 98, Haiti: 60, 'Timor-Leste': 80, 'DR Congo': 350, Guinea: 150, 'New Zealand': 289 };
  Object.keys(AUDIT_FEE).forEach(en => {
    const nats = Object.keys(STATS.lists || {}).filter(n => !((STATS.lists[n].free || []).some(r => r[0] === en)));
    FEES[en] = { usd: AUDIT_FEE[en], total: AUDIT_FEE[en], nats, audit: true };
  });
  // Cape Verde: Morocco pays the airport security tax only.
  RETAIL_NAT['Cape Verde'] = { nats: ['مغربي'], usd: 83.38 };
  DETAILS['New Zealand'] = {
    time: 'يُحدَّد موعد المعالجة عند تقديم الطلب، وقد تطلب الهجرة النيوزيلندية مستندات إضافية',
    docs: ['صورة واضحة لصفحة بيانات جواز السفر، ساري لمدة تغطي الرحلة', 'صورة شخصية حديثة', 'كشف حساب بنكي أو مستندات مالية باسمك تغطي آخر ستة أشهر', 'خطاب من جهة العمل يوضح الموافقة على الإجازة وتاريخ العودة إلى العمل', 'تأشيرة الإقامة أو تصريح الإقامة إذا كنت مقيمًا خارج بلد جنسيتك'],
    docs_en: ['A clear copy of the passport bio page, valid for the length of the trip', 'A recent personal photograph', 'Bank statements or financial documents in your name covering the last six months', 'A letter from your employer approving your leave and stating your return date', 'Your residence visa or permit if you live outside your country of citizenship'],
    note: 'تأشيرة زيارة نيوزيلندية تُقدَّم أونلاين فقط. علينا: حجز الطيران والإقامة وتقديم الطلب ومتابعته حتى القرار. عليك: المستندات المذكورة أعلاه.',
    noteEn: 'A New Zealand visitor visa, applied for online only. Ours: booking the flights and accommodation, submitting the application and following it up to a decision. Yours: the documents listed above.',
    form: [['passport', 'صورة الجواز (صفحة البيانات)', true], ['photo', 'صورة شخصية حديثة', true], ['bank', 'كشف حساب بنكي (ستة أشهر)', true], ['job', 'خطاب من جهة العمل', true], ['residence', 'تأشيرة الإقامة (إن وجدت)', false]]
  };
  DETAILS.Ghana = { time: '', docs: [], docs_en: [], note: 'غانا: المصريون معفيون من الرسوم عند الوصول. المغرب وتونس داخل بند الاتحاد الأفريقي: التأشيرة مطلوبة وتُمنح عند الوصول لمدة 60 يومًا. اليمن وسوريا ولبنان وفلسطين تحتاج تأشيرة مسبقة من السفارة.' };
}
// Approved service additions, kept separate from the audit snapshot.
function applyApprovedEntries() {
  const add = (nat, en, ar, cc) => {
    CAT.dests[en] = Object.assign({}, CAT.dests[en], {ar, cc, region:'آسيا'});
    const rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    const old = rows.find(d => d.en === en);
    if (old) old.st = 'تأشيرة إلكترونية';
    else rows.push({en, st:'تأشيرة إلكترونية', stay:'', cond:en === 'Thailand'});
    if (!STATS?.lists?.[nat]) return;
    for (const k of Object.keys(CATS)) if (Array.isArray(STATS.lists[nat][k])) STATS.lists[nat][k] = STATS.lists[nat][k].filter(r => r[0] !== en);
    (STATS.lists[nat].evisa ||= []).push([en, ar, cc]);
    if (STATS.stats?.[nat]) for (const k of Object.keys(CATS)) STATS.stats[nat][k] = (STATS.lists[nat][k] || []).length;
  };
  if (CAT.dests.Rwanda && (!CAT.dests.Rwanda.ar || CAT.dests.Rwanda.ar === 'Rwanda')) CAT.dests.Rwanda.ar = 'رواندا';
  add('مصري','Philippines','الفلبين','ph');
  for (const nat of Object.keys(CAT.byNat)) add(nat,'Thailand','تايلاند','th');
}
/* ---------- Owner-approved visa data corrections, 2026-12-07 ---------- */
const CORR = [["New Zealand","مصري","e"],["New Zealand","يمني","e"],["New Zealand","سوري","e"],["New Zealand","عراقي","e"],["New Zealand","فلسطيني","e"],["New Zealand","لبناني","e"],["New Zealand","أردني","e"],["New Zealand","مغربي","e"],["New Zealand","جزائري","e"],["New Zealand","ليبي","e"],["New Zealand","تونسي","e"],["New Zealand","سوداني","e"],["Hong Kong","يمني","r"],["Hong Kong","عراقي","r"],["Hong Kong","سوري","r"],["Hong Kong","لبناني","r"],["Hong Kong","فلسطيني","r"],["Hong Kong","سوداني","r"],["Hong Kong","ليبي","r"],["Hong Kong","بنغلاديش","r"],["Haiti","فلسطيني","f"],["Haiti","ليبي","r"],["Gambia","جزائري","r"],["Gambia","سوداني","r"],["Gambia","ليبي","r"],["Kenya","جزائري","f"],["Kenya","سوداني","f"],["Bahrain","مصري","e"],["Bahrain","مغربي","e"],["Bahrain","تونسي","e"],["Bahrain","عراقي","e"],["Jordan","يمني","r"],["Laos","يمني","r"],["Guinea","مصري","e"],["Guinea","مغربي","e"],["Guinea","تونسي","e"],["Guinea","جزائري","e"],["Singapore","بنغلاديش","r"],["Singapore","جزائري","r"],["Singapore","سوداني","r"],["Singapore","سوري","r"],["Singapore","فلسطيني","r"],["Singapore","لبناني","r"],["Singapore","ليبي","r"],["Singapore","مغربي","r"],["Singapore","يمني","r"],["Oman","لبناني","f"],["Bahamas","مصري","r"],["Bahamas","يمني","r"],["Bahamas","عراقي","r"],["Bahamas","سوري","r"],["Bahamas","لبناني","r"],["Bahamas","فلسطيني","r"],["Bahamas","جزائري","r"],["Bahamas","سوداني","r"],["Bahamas","ليبي","r"],["Bahamas","تونسي","r"],["Saint Kitts and Nevis","يمني","r"],["Saint Kitts and Nevis","عراقي","r"],["Saint Kitts and Nevis","سوري","r"],["Saint Kitts and Nevis","لبناني","r"],["Saint Kitts and Nevis","فلسطيني","r"],["Saint Kitts and Nevis","تونسي","r"],["Saint Kitts and Nevis","جزائري","r"],["Saint Kitts and Nevis","ليبي","r"],["Thailand","بنغلاديش","e"],["Lesotho","يمني","r"],["Lesotho","عراقي","r"],["Lesotho","سوري","r"],["Lesotho","لبناني","r"],["Lesotho","فلسطيني","r"],["Lesotho","جزائري","r"],["Lesotho","سوداني","r"],["Lesotho","ليبي","r"],["Mongolia","فلسطيني","r"],["Sri Lanka","عراقي","t"],["South Korea","يمني","r"],["South Korea","سوري","r"],["South Korea","لبناني","r"],["South Korea","مغربي","r"],["South Korea","تونسي","r"],["South Korea","جزائري","r"],["South Korea","سوداني","r"],["South Korea","ليبي","r"],["South Korea","بنغلاديش","r"],["Madagascar","مصري","e"],["Madagascar","يمني","e"],["Madagascar","عراقي","e"],["Madagascar","مغربي","e"],["Madagascar","تونسي","e"],["Burkina Faso","مصري","e"],["Burkina Faso","تونسي","e"],["Djibouti","فلسطيني","e"],["Uzbekistan","بنغلاديش","r"],["Chad","جزائري","e"],["Chad","سوداني","e"],["Chad","ليبي","e"],["Chad","بنغلاديش","e"],["Taiwan","فلسطيني","r"],["Syria","مصري","r"],["Syria","فلسطيني","r"],["Syria","ليبي","r"],["Syria","بنغلاديش","r"],["Vanuatu","مصري","r"],["Vanuatu","عراقي","r"],["Vanuatu","فلسطيني","r"],["Nicaragua","مغربي","r"],["Nicaragua","بنغلاديش","r"],["Nicaragua","ليبي","r"],["Nicaragua","سوداني","r"],["Solomon Islands","جزائري","e"],["Solomon Islands","سوداني","e"],["Solomon Islands","ليبي","e"],["Solomon Islands","بنغلاديش","e"],["Angola","سوداني","e"],["Angola","ليبي","e"],["Angola","بنغلاديش","e"],["Philippines","سوداني","e"],["Venezuela","مصري","r"],["Venezuela","يمني","r"],["Venezuela","عراقي","r"],["Venezuela","مغربي","r"],["Venezuela","تونسي","r"],["Guyana","مصري","v"],["Guyana","فلسطيني","v"],["Guyana","مغربي","v"],["Guyana","تونسي","v"],["Guyana","جزائري","v"],["Guyana","سوداني","v"],["Guyana","ليبي","v"],["Guyana","بنغلاديش","v"],["Bolivia","مصري","r"],["Bolivia","يمني","r"],["Bolivia","مغربي","r"],["Bolivia","تونسي","r"],["Bolivia","عراقي","r"],["Bolivia","سوداني","r"],["Paraguay","فلسطيني","r"],["Kazakhstan","فلسطيني","r"],["Liberia","مصري","v"],["Liberia","يمني","v"],["Liberia","فلسطيني","v"],["Liberia","تونسي","v"],["Liberia","جزائري","v"],["Liberia","سوداني","v"],["Liberia","ليبي","v"],["Liberia","بنغلاديش","v"],["Armenia","سوداني","e"],["Armenia","ليبي","e"],["Armenia","بنغلاديش","e"],["Azerbaijan","مصري","r"],["New Zealand","يمني","e"],["South Africa","مصري","r"],["South Africa","مغربي","r"],["South Africa","جزائري","r"],["Cambodia","عراقي","e"],["Thailand","عراقي","e"],["Thailand","يمني","e"],["New Zealand","عراقي","e"]];
const CORR_NOTE = [["Brazil","يمني","e","مطلوب تأشيرة من السفارة، ونقدّم الملف نيابة عنك. 3,000 جنيه رسوم تقديم الملف + رسوم سفارة حوالي 80 دولارًا منفصلة، والمدة من 5 إلى 10 أيام عمل.","Embassy visa required, and we file the application for you. EGP 3,000 application fee + embassy fee of about USD 80 paid separately, 5 to 10 working days."],["Brazil","مصري","e","تأشيرة من السفارة، ونقدّم الملف نيابة عنك. 3,000 جنيه رسوم تقديم الملف (application) + رسوم سفارة حوالي 80 دولارًا منفصلة، والمدة من 5 إلى 10 أيام عمل، وقرار القبول أو الرفض للجهة المختصة.","Visa from the embassy, and we file the application for you. The embassy fee of about USD 80 is paid separately, processing takes 5 to 10 working days, and the decision to accept or refuse rests with the competent authority.",true],["Azerbaijan","جزائري","e","الجزائر مدرجة في قائمة الجنسيات المؤهلة للتأشيرة الإلكترونية الرسمية لأذربيجان (بوابة ASAN)، وتُقدَّم أونلاين قبل السفر.","Algeria is on the official ASAN e-visa eligibility list for Azerbaijan; the e-visa is applied for online before travel.",true],["Bahamas","مصري","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","يمني","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","عراقي","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","سوري","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","لبناني","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","فلسطيني","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","جزائري","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","سوداني","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","ليبي","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Bahamas","تونسي","e","تأشيرة إلكترونية (EEV) تُقدَّم أونلاين قبل السفر مع المستندات المطلوبة (خطاب عمل أو سجل تجاري، كشف حساب، صحيفة الحالة الجنائية)، وتُطلب أيضًا لمن يصل بالباخرة من الولايات المتحدة.","E-visa (EEV), applied for online before travel, with the required documents (employment letter or commercial registration, bank statement, police record). Also required for arrivals by cruise from the United States.",true],["Singapore","يمني","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","سوري","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","لبناني","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","فلسطيني","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","مغربي","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","جزائري","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","سوداني","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","ليبي","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","بنغلاديش","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة (Local Contact) لديه حساب Singpass، أو عبر وكيل تأشيرات معتمد؛ لا تُقدَّم الطلبات في منافذ الهجرة أو عند الوصول.","E-visa, applied for online before travel through a local contact in Singapore holding a Singpass account, or through an authorised visa agent. Applications are not accepted at immigration checkpoints or on arrival.",true],["Singapore","مصري","e","تأشيرة إلكترونية تُقدَّم أونلاين قبل السفر عن طريق مُقدِّم محلي في سنغافورة أو وكيل معتمد.","E-visa, applied for online before travel through a local contact in Singapore or an authorised agent.",true],["South Korea","مغربي","f","بدون تأشيرة لمدة 90 يومًا، مع تصريح K-ETA الإلكتروني الإلزامي الذي يُقدَّم أونلاين قبل السفر.","Visa-free for 90 days, with a mandatory K-ETA electronic travel authorisation applied for online before travel.",true],["South Korea","تونسي","f","بدون تأشيرة لمدة 30 يومًا، مع تصريح K-ETA الإلكتروني الإلزامي الذي يُقدَّم أونلاين قبل السفر.","Visa-free for 30 days, with a mandatory K-ETA electronic travel authorisation applied for online before travel.",true],["South Korea","يمني","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","سوري","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","لبناني","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","جزائري","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","سوداني","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","ليبي","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["South Korea","بنغلاديش","r","تأشيرة سياحية من السفارة أو القنصلية الكورية قبل السفر؛ لا يوجد مسار تأشيرة إلكترونية للأفراد.","Tourist visa from the Korean embassy or consulate before travel; there is no e-visa route for individual travellers.",true],["Turkey","يمني","e","تأشيرة إلكترونية (30 يومًا، دخول واحد) فقط لحاملي تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا؛ بدونها يلزم استخراج التأشيرة من السفارة. لا يوجد إعفاء بحسب العمر.","E-visa (30 days, single entry) only for holders of a valid Schengen, US, UK or Ireland visa or residence permit; without one, the visa must be obtained from the embassy.",true],["Turkey","فلسطيني","e","تأشيرة مطلوبة من السفارة، ولا يوجد مسار تأشيرة إلكترونية لفلسطين.","Visa required from the embassy; there is no e-visa route for Palestine.",true],["Turkey","جزائري","e","إعفاء من التأشيرة لمن هم تحت 15 أو فوق 50 سنة (90 يومًا خلال أي 180 يومًا)؛ من 15 إلى 50 سنة يلزمهم تأشيرة مسبقة، ويحق لمن أعمارهم 15-18 أو 35-50 الحصول على تأشيرة إلكترونية إذا كانوا يحملون تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا.","Visa-free for under-15s and over-50s (90 days in any 180); ages 15 to 50 need a visa in advance, and those aged 15-18 or 35-50 may obtain an e-visa if they hold a valid Schengen, US, UK or Ireland visa or residence permit.",true],["Turkey","ليبي","e","إعفاء من التأشيرة لمن هم تحت 16 أو فوق 45 سنة (90 يومًا خلال أي 180 يومًا)؛ من 16 إلى 45 سنة يلزمهم تأشيرة مسبقة، ويحق لهم تأشيرة إلكترونية إذا كانوا يحملون تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا.","Visa-free for under-16s and over-45s (90 days in any 180); ages 16 to 45 need a visa in advance, and they may obtain an e-visa if they hold a valid Schengen, US, UK or Ireland visa or residence permit.",true],["Turkey","سوداني","e","تأشيرة إلكترونية (30 يومًا، دخول واحد) فقط لحاملي تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا؛ بدونها يلزم استخراج التأشيرة من السفارة.","E-visa (30 days, single entry) only for holders of a valid Schengen, US, UK or Ireland visa or residence permit; without one, the visa must be obtained from the embassy.",true],["Turkey","بنغلاديش","e","تأشيرة مسبقة؛ التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا.","Visa in advance; the e-visa is available only to holders of a valid Schengen, US, UK or Ireland visa or residence permit.",true],["Turkey","مصري","e","تأشيرة إلكترونية بدون شرط لمن هم تحت 15 أو فوق 45 سنة؛ ومن 15 إلى 45 سنة تأشيرة إلكترونية (30 يومًا، دخول واحد) بشرط حيازة تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا والسفر على الخطوط التركية أو AJet أو بيغاسوس أو مصر للطيران أو إير كايرو.","E-visa without further conditions for under-15s and over-45s; ages 15 to 45 get a 30-day single-entry e-visa only with a valid Schengen, US, UK or Ireland visa or residence permit and travel on Turkish Airlines, AJet, Pegasus, EgyptAir or Air Cairo.",true],["South Africa","تونسي","f","بدون تأشيرة لمدة 90 يومًا لحاملي الجواز العادي.","Visa-free for 90 days on an ordinary passport.",true]];

function applyCorrections() {
  const KL = { f: 'free', v: 'voa', t: 'eta', e: 'evisa', r: 'req' };
  const LB = { free: 'بدون تأشيرة', voa: 'عند الوصول', eta: 'تصريح ETA', evisa: 'تأشيرة إلكترونية', req: 'تأشيرة (تُؤكد من السفارة)' };
  const lists = (STATS && STATS.lists) || {};
  const BK = ['free', 'voa', 'eta', 'evisa', 'req'];
  const put = (nat, en, k, note, noteEn, cond) => {
    const L = lists[nat]; if (!L) return;
    let row = null;
    BK.forEach(b => { if (Array.isArray(L[b])) { const h = L[b].find(r => r[0] === en); if (h) { row = h; L[b] = L[b].filter(r => r[0] !== en); } } });
    if (!row) { const d = (CAT.dests || {})[en] || {}; row = [en, d.ar || en, d.cc || '']; }
    (L[k] ||= []).push(row);
    const rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    let b = rows.find(d => d.en === en);
    if (!b) { b = { en: en, st: LB[k], stay: '', cond: false }; rows.push(b); }
    b.st = LB[k];
    if (note !== undefined && note !== null) { b.note = note; b.noteEn = noteEn; }
    if (cond) b.cond = true;
    if (STATS.stats && STATS.stats[nat]) BK.forEach(x => { STATS.stats[nat][x] = (L[x] || []).length; });
  };
  const REMOVED_DEST = {Singapore:1, Togo:1, Libya:1, Syria:1, Egypt:1};
  CORR.filter(c => !REMOVED_DEST[c[0]]).forEach(c => put(c[1], c[0], KL[c[2]]));
  CORR_NOTE.filter(c => !REMOVED_DEST[c[0]]).forEach(c => put(c[1], c[0], KL[c[2]], c[3], c[4], c[5])); ['عراقي','سوري','لبناني','مغربي','تونسي'].forEach(n=>put(n,'Turkey','evisa','تأشيرة إلكترونية بشروط الأهلية: فوق 45 أو أقل من 15 أو تأشيرة شنغن سارية.','E-visa subject to eligibility: over 45, under 15, or a valid Schengen visa.',true)); put('بنغلاديش','Malaysia','evisa','تصريح دخول ماليزيا: جواز وموعد سفر فقط.','Malaysia entry permit: passport and travel date only.',false);
    // Egypt: short conditions on the destination rows (owner request, 2026-12-07)
  const EGY_SHORT = {"Armenia":{"ar":"تأشيرة إلكترونية مطلوبة مسبقًا بلا دعوة، لمدة تصل إلى 120 يومًا قابلة للتمديد 60 يومًا.","en":"E-visa required in advance with no invitation, for up to 120 days, extendable by 60."},"Azerbaijan":{"ar":"مصر ليست في قائمة الجنسيات المؤهلة للتأشيرة الإلكترونية؛ التأشيرة من السفارة قبل السفر.","en":"Egypt is not on the e-visa eligibility list; the visa is obtained from the embassy before travel."},"Cambodia":{"ar":"تأشيرة إلكترونية قبل السفر أو عند الوصول، وإقامة 30 يومًا.","en":"E-visa before travel or visa on arrival, 30-day stay."},"Cameroon":{"ar":"تأشيرة إلكترونية قبل السفر، سارية ستة أشهر، والرسوم غير قابلة للاسترداد.","en":"E-visa before travel, valid six months, fee non-refundable."},"Democratic Republic of the Congo":{"ar":"تأشيرة إلكترونية قبل السفر، تُستخدم خلال 3 أشهر، وتصريح 7 أيام عند الوصول برسم منفصل.","en":"E-visa before travel, used within three months, then a 7-day permit at arrival against a separate fee."},"Djibouti":{"ar":"تأشيرة إلكترونية قبل السفر، وإقامة تصل إلى 90 يومًا حسب النوع.","en":"E-visa before travel, stay up to 90 days by visa type."},"Ecuador":{"ar":"تأشيرة سياحية 90 يومًا تُطلب إلكترونيًا قبل السفر، مع صحيفة جنائية مصدقة.","en":"90-day tourist visa applied for online before travel, with an apostilled police record."},"Laos":{"ar":"تأشيرة إلكترونية قبل السفر أو عند الوصول، وإقامة 30 يومًا، والدخول بمنافذ محددة.","en":"E-visa before travel or visa on arrival, 30-day stay, entry through designated ports."},"Montenegro":{"ar":"تأشيرة مسبقًا من بعثة مونتينيجرو، أو دخول 30 يومًا لمن يحمل تأشيرة أو إقامة شنغن/أمريكا/بريطانيا/أيرلندا.","en":"Visa in advance from a Montenegrin mission, or 30 days for holders of a valid Schengen/US/UK/Irish visa or residence permit."},"Morocco":{"ar":"المصري يقدم من سفارة المغرب في القاهرة؛ التأشيرة الإلكترونية لقوائم جنسيات وإقامات محددة فقط.","en":"Egyptians apply at the Moroccan embassy in Cairo; the e-visa covers listed nationalities and residencies only."},"Nepal":{"ar":"تأشيرة إلكترونية قبل السفر أو عند الوصول، وإقامة تصل إلى 90 يومًا.","en":"E-visa before travel or visa on arrival, stay up to 90 days."},"Nigeria":{"ar":"تأشيرة إلكترونية قبل السفر، جواز ساري 6 أشهر، والمستندات حسب نوع التأشيرة.","en":"E-visa before travel, passport valid six months, documents by visa category."},"Thailand":{"ar":"تأشيرة إلكترونية سياحية قبل السفر، صلاحية 3 أشهر وإقامة حتى 60 يومًا، وإثبات مالي 20,000 بات.","en":"Tourist e-visa before travel, valid three months, stay up to 60 days, financial evidence of THB 20,000."}};
  Object.keys(CAT.byNat || {}).forEach(n => { if (n !== 'مصري') return; Object.entries(EGY_SHORT).forEach(([k, v]) => { const r = (CAT.byNat[n] || []).find(x => x.en === k); if (r) { r.note = v.ar; r.noteEn = v.en; r.cond = true; } }); });
// Antigua and Barbuda: real conditions on the destination row (owner request, 2026-12-07)
  Object.keys(CAT.byNat || {}).forEach(n => { const r = (CAT.byNat[n] || []).find(x => x.en === 'Antigua and Barbuda'); if (r) { r.note = "تأشيرة إلكترونية قبل السفر. تأشيرة عند الوصول لمدة 30 يومًا برسم رسمي 100 دولار لمن يحمل تأشيرة أو إقامة سارية من الولايات المتحدة أو كندا أو المملكة المتحدة أو دول شنغن فقط."; r.noteEn = "E-visa before travel. A visa on arrival for 30 days against an official US$100 fee, only for holders of a valid US, Canadian, UK or Schengen visa or residence card."; r.cond = true; } });
}

const flagUrl = cc => (cc ? ((OV.images && OV.images.flags && OV.images.flags[cc]) || `https://flagcdn.com/w80/${cc}.png`) : '');
const flagImg = cc => `<img class="flag" loading="lazy" alt="" src="${flagUrl(cc)}" onerror="this.style.visibility='hidden'">`;
const DEST_PRICE = { Montenegro: { ar: '300 يورو', en: 'EUR 300' }, Moldova: { ar: 'من 130 إلى 400 يورو', en: 'EUR 130 to 400' }, Schengen: { ar: 'من 3,500 إلى 5,000 جنيه', en: 'EGP 3,500 to 5,000' }, Malaysia: { ar: '3,000 جنيه', en: 'EGP 3,000' } };
const destPriceTxt = en => { const p = DEST_PRICE[en]; return p ? (LANG === 'en' ? p.en : p.ar) : null; };
const destList = () => ((CAT && CAT.byNat && CAT.byNat[state.nat]) || []).filter(d => d && ['Kosovo', 'Azerbaijan', 'Egypt', 'Mexico'].indexOf(d.en) === -1);
const natCat = en => { const L = (STATS && STATS.lists && STATS.lists[state.nat]) || {}; for (const k of ['free', 'voa', 'eta', 'evisa']) if ((L[k] || []).some(r => r[0] === en)) return k; return null; };
const DEST_AR = { Palestine: 'الأراضي الفلسطينية', Burundi: 'بوروندي' };
const destInfo = en => (CAT && CAT.dests && CAT.dests[en]) || { ar: DEST_AR[en] || en, region: '' };
// Single blended total: official fee + 100. Null when official fee is not confirmed.
const feeOf = en => { const f = FEES[en]; if (!f || typeof f.usd !== 'number') return null; if (f.audit) { const L = STATS && STATS.lists ? STATS.lists[state.nat] : null; if (L && (L.free || []).some(r => r[0] === en)) return null; return f; } if (f.nats && !f.nats.includes(state.nat)) return null; return f; };
const RETAIL = { Serbia: 150, Montenegro: 300, Philippines: 90, Taiwan: 100, Rwanda: 100 , Colombia: 250 };
const RETAIL_NAT = {
  India: [{ nats: ['مغربي', 'فلسطيني'], usd: 75 }],
  'Cape Verde': [{ nats: ['مغربي'], usd: 83.38 }],
  Albania: [{ nats: ['سوداني'], usd: 117.11 }, { nats: ['ليبي', 'بنغلاديش'], usd: 77.06 }],
  Bahrain: [{ nats: ['جزائري', 'سوداني', 'ليبي', 'بنغلاديش'], usd: 76.6 }],
  'DR Congo': [{ nats: ['جزائري', 'سوداني', 'ليبي', 'بنغلاديش'], usd: 350 }]
};
const retailNatOf = en => { const g = RETAIL_NAT[en]; if (!g) return null; const hit = (Array.isArray(g) ? g : [g]).find(x => x.nats.includes(state.nat)); return hit ? hit.usd : null; };
// Destinations whose visa is free of charge for a nationality: say so instead of asking for a price.
const ZERO_FEE = { Ghana: ['مصري'] };
const RETAIL_EGP = { Qatar: 4500, Singapore: 5040, Thailand: 4700, 'Antigua and Barbuda': 13000, 'Trinidad and Tobago': 13000, 'Bahamas': 17000, Brazil: 3000, Turkey: 3000, Malaysia: 3000 };
const RETAIL_EGP_FROM = { Bahrain: 4500 };
const RETAIL_EUR = { Serbia: 150, Montenegro: 300, Moldova: 130 };
const totalOf = en => { const rn = retailNatOf(en); if (rn != null) return rn; if (RETAIL_EGP_FROM[en] != null) return RETAIL_EGP_FROM[en]; if (RETAIL_EGP[en] != null) return RETAIL_EGP[en]; if (RETAIL_EUR[en] != null) return RETAIL_EUR[en]; if (RETAIL[en] != null) return RETAIL[en]; const f = feeOf(en); return f ? (typeof f.total === 'number' ? f.total : f.usd + MARGIN) : null; };
// Price text: single blended total, or a from-to range when the official fee itself is a range (usd..usd_max).
const tiersOf = en => { if (retailNatOf(en) != null) return null; const f = RETAIL_EGP[en] == null && RETAIL[en] == null ? feeOf(en) : null; return f && Array.isArray(f.tiers) ? f.tiers : null; };
const tierName = x => (LANG === 'en' && x && x.en) ? x.en : (x ? x.ar : '');
const defTier = en => { const f = RETAIL[en] == null ? feeOf(en) : null; const tt = f && Array.isArray(f.tiers) ? f.tiers : null; if (!tt) return null; return (f.def && tt.find(y => y.k === f.def)) || tt[tt.length - 1]; };
const priceStr = en => { const rn = retailNatOf(en); if (rn != null) return '$' + rn; if (RETAIL_EGP[en] != null) return RETAIL_EGP[en].toLocaleString('en') + (LANG === 'en' ? ' EGP' : ' جنيه'); if (RETAIL_EGP_FROM[en] != null) return (LANG === 'en' ? 'From EGP ' : 'من ') + RETAIL_EGP_FROM[en].toLocaleString('en') + (LANG === 'en' ? '' : ' جنيه'); if (RETAIL_EUR[en] != null) return RETAIL_EUR[en] + ' EUR'; const t = totalOf(en); if (t == null) return null; const tr_ = tiersOf(en); if (tr_) { const a = tr_.map(x => x.usd + MARGIN); return 'من $' + Math.min(...a) + ' إلى $' + Math.max(...a); } const f = RETAIL[en] == null ? feeOf(en) : null; return f && typeof f.usd_max === 'number' ? 'من $' + t + ' إلى $' + (f.usd_max + MARGIN) : '$' + t; };
const euFlag = (w = 54) => { const st = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, cx = 24 + 10 * Math.sin(a), cy = 16 - 10 * Math.cos(a); let p = ''; for (let k = 0; k < 10; k++) { const r = k % 2 ? 1.5 : 3.1, b = k * Math.PI / 5; p += (cx + r * Math.sin(b)).toFixed(2) + ',' + (cy - r * Math.cos(b)).toFixed(2) + ' '; } st.push('<polygon points="' + p + '" fill="#FFCC00"/>'); } return '<svg viewBox="0 0 48 32" width="' + w + '" height="' + Math.round(w * 2 / 3) + '" style="border-radius:4px;flex:none" aria-label="EU"><rect width="48" height="32" fill="#003399"/>' + st.join('') + '</svg>'; };

const ALB = {
  inv: { id: 'inv', title: 'دعوة ألبانيا سياحية', usd: 50, sub: 'دعوة سياحية رسمية من وكالة مسجلة في ألبانيا', docs: [['passport', 'صورة الجواز', true]], travel: true },
  tour: {
    id: 'tour', title: 'تأشيرة ألبانيا السياحية الإلكترونية', usd: 80, sub: 'الدعوة + تقديم الطلب على التأشيرة الإلكترونية',
    docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية 47×36 مم', true], ['bank', 'كشف حساب بنكي آخر 12 شهر', true], ['salary', 'تعريف راتب', true], ['student', 'شهادة قيد (للطلاب)', false]], travel: true,
  },
  tr45: { id: 'tr45', title: 'تأشيرة تركيا الإلكترونية (للمصريين فوق 45 سنة)', title_en: 'Turkey e-visa (Egyptians over 45)', egp: 3000, tag: 'للمصريين', tag_en: 'For Egyptians', cc: 'tr', dest_en: 'Turkey', dest_ar: 'تركيا', sub: 'فوق 45 سنة (وتحت 15) بدون تأشيرة داعمة. من 15 إلى 45 سنة لازم تأشيرة شنجن/أمريكا/بريطانيا/أيرلندا سارية أو إقامة.', sub_en: 'Over 45 (and under 15) with no supporting visa. Ages 15 to 45 need a valid Schengen, US, UK or Ireland visa or residence permit.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية', true]], travel: false },
  br1: { id: 'br1', title: 'تأشيرة البرازيل السياحية', title_en: 'Brazil tourist visa', egp: 3000, tag: 'للمصريين', tag_en: 'For Egyptians', cc: 'br', dest_en: 'Brazil', dest_ar: 'البرازيل', sub: '3,000 جنيه رسوم تقديم الملف (application) + رسوم سفارة حوالي 80 دولارًا منفصلة · من 5 إلى 10 أيام عمل', sub_en: 'EGP 3,000 application (file submission) fee + embassy fee of about USD 80 paid separately · 5 to 10 working days', docs: [['passport','صورة الجواز',true],['photo','صورة شخصية 3×4 بخلفية بيضاء',true],['bank','كشف حساب بنكي آخر 3 أشهر',true],['salary','تعريف راتب أو إثبات وظيفة أو HR letter أو سجل تجاري وبطاقة ضريبية',true,'Salary certificate or proof of employment or HR letter or commercial register and tax card']], travel: false },
  bh14: { id: 'bh14', title: 'تأشيرة البحرين 14 يوم', egp: 4500, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب منك: صورة الجواز وصورة شخصية وكشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا.', docs: [['passport', 'صورة الجواز', true, 'Copy of your passport'], ['photo', 'صورة شخصية', true, 'Personal photo'], ['bank', 'كشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا (٣٠٠ إلى ٥٠٠ دينار بحريني شهريًا أو ما يعادلها)', true, 'A three-month bank statement in English showing a regular income (BD 300 to 500 a month, or the equivalent)']], sub_en: '', travel: false },
  bh3m: { id: 'bh3m', title: 'تأشيرة البحرين 3 شهور', egp: 7500, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب منك: صورة الجواز وصورة شخصية وكشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا.', docs: [['passport', 'صورة الجواز', true, 'Copy of your passport'], ['photo', 'صورة شخصية', true, 'Personal photo'], ['bank', 'كشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا (٣٠٠ إلى ٥٠٠ دينار بحريني شهريًا أو ما يعادلها)', true, 'A three-month bank statement in English showing a regular income (BD 300 to 500 a month, or the equivalent)']], sub_en: '', travel: false },
  bh1y: { id: 'bh1y', title: 'تأشيرة البحرين سنة', egp: 10000, tag: 'البحرين', cc: 'bh', dest_en: 'Bahrain', dest_ar: 'البحرين', sub: 'المطلوب منك: صورة الجواز وصورة شخصية وكشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا.', docs: [['passport', 'صورة الجواز', true, 'Copy of your passport'], ['photo', 'صورة شخصية', true, 'Personal photo'], ['bank', 'كشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا (٣٠٠ إلى ٥٠٠ دينار بحريني شهريًا أو ما يعادلها)', true, 'A three-month bank statement in English showing a regular income (BD 300 to 500 a month, or the equivalent)']], sub_en: '', travel: false },
  qa: { id: 'qa', title: 'تأشيرة قطر (هيّا)', title_en: 'Qatar visa (Hayya)', egp: 4500, tag: 'قطر', cc: 'qa', dest_en: 'Qatar', dest_ar: 'قطر', sub: 'تأشيرة سياحية إلكترونية عبر هيّا، دخول واحد وإقامة 30 يومًا. المعالجة عادة خلال أسبوع تقريبًا أو أقل. عليك: جواز ساري 3 أشهر وصورة شخصية رقمية. علينا: حجز الفندق وتفاصيل السفر.', sub_en: 'Hayya e-visa, single entry, 30-day stay. Processing usually within about a week or less. You provide: a passport valid for 3 months and a digital personal photo. We provide: the hotel booking and travel details.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية رقمية', true]], travel: false },
  md130: { id: 'md130', title: 'تأشيرة مولدوفا — بدون دعوة', title_en: 'Moldova visa — without an invitation', eur: 130, tag: 'مولدوفا', cc: 'md', dest_en: 'Moldova', dest_ar: 'مولدوفا', sub: 'تأشيرة مولدوفا', sub_en: 'Moldova visa', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true], ['bank', 'كشف حساب بنكي لآخر 3 أشهر', true]], travel: false },
  md400: { id: 'md400', title: 'تأشيرة مولدوفا — مع دعوة', title_en: 'Moldova visa — with an invitation', eur: 400, tag: 'شاملة الدعوة', cc: 'md', dest_en: 'Moldova', dest_ar: 'مولدوفا', sub: 'السعر الكامل: الدعوة والطلب ومراجعة المستندات والمتابعة.', sub_en: 'The full price: the invitation, the application, the document review and the follow-up.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true], ['bank', 'كشف حساب بنكي لآخر 3 أشهر', true]], travel: true },
  me: { id: 'me', title: 'تأشيرة الجبل الأسود', eur: 300, tag: 'الجبل الأسود', cc: 'me', dest_en: 'Montenegro', dest_ar: 'الجبل الأسود', sub: 'تأشيرة مطلوبة. نراجع شروط الإعفاء لحاملي تأشيرة شنغن أو أمريكا أو بريطانيا أو أيرلندا سارية قبل أي دفع.', docs: [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true], ['bank', 'كشف حساب بنكي لآخر 3 أشهر', false]], travel: false },
  my: { id: 'my', title: 'تصريح دخول ماليزيا', title_en: 'Malaysia entry permit', egp: 3000, tag: 'ماليزيا', cc: 'my', dest_en: 'Malaysia', dest_ar: 'ماليزيا', sub: 'المطلوب: صورة الجواز ومواعيد السفر من تاريخ إلى تاريخ فقط.', sub_en: 'Required: passport photo and travel dates (from and to) only.', docs: [['passport', 'صورة الجواز (صفحة البيانات)', true]], travel: true },   inves: { id: 'inves', title: 'تأشيرة ألبانيا المستثمر', eur: 5000, sub: 'تأسيس شركة وتصريح إقامة', docs: [['passport', 'صورة جواز السفر', true], ['poa', 'التوكيل الخاص بتأسيس الشركة موثقًا من الجهات الحكومية المختصة', true]], travel: false },
};
const FXN = '<div class="fxn" style="font-size:10.5px;color:#6B7F76;font-weight:400;margin-top:2px;line-height:1.5">أو ما يعادلها بعملة بلدك بسعر الصرف المعلن</div>';
const fx = x => { const s = String(x ?? ''); if (/\$/.test(s)) return FXN; const m = s.match(/^([\d,]+)\s*(?:جنيه|EGP)/); if (m) return usdEq(Number(m[1].replace(/,/g, ''))); return ''; };
// Approximate USD equivalent for EGP-priced products, from an hourly cached free rate.
let FXR = null;
const loadFX = async () => { try { let j = null; try { j = await withDeadline((await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' })).json(), 4000, null); } catch (e) { j = null; }
  if (j && j.rates && j.rates.EGP) { j = { usdEgp: Math.round(j.rates.EGP * 100) / 100, eurEgp: Math.round((j.rates.EGP / j.rates.EUR) * 100) / 100, asOf: new Date().toISOString().slice(0, 10), source: 'open.er-api.com' }; } else { j = await withDeadline((await fetch('fx.json', { cache: 'no-store' })).json(), 4000, null); } if (j && j.usdEgp) { const usd = 1 / j.usdEgp, eur = j.eurEgp ? 1 / j.eurEgp : 1 / j.usdEgp; FXR = { usd, eur, ts: Date.now(), asOf: j.asOf }; localStorage.setItem('gm_fx', JSON.stringify(FXR)); } } catch { } };
const usdTxt = egp => { if (!FXR || !FXR.usd || !egp) return ''; const v = Math.round(egp * FXR.usd).toLocaleString('en'); return LANG === 'en' ? 'USD ' + v + ' (approx.)' : v + ' دولار (تقريبي)'; };
const usdEq = egp => { const t = usdTxt(egp); return t ? `<div class="muted" style="font-size:11px;font-weight:600">≈ ${t}</div>` : ''; };
// Price in its own currency, plus the approximate equivalent in the client's currency (EGP).
const curLine = p => {
  if (!FXR) return '';
  const r = c => (c === 'EUR' ? FXR.eur : FXR.usd);
  const near = v => Math.round(v);
  const b = p.eur ? [p.eur, 'EUR'] : p.usd ? [p.usd, 'USD'] : null;
  if (!b) return '';
  const l = near(b[0] / r(b[1]));
  if (!l) return '';
  return LANG === 'en' ? '≈ EGP ' + l.toLocaleString('en') + " in your country's currency (approx.)" : '≈ ' + l.toLocaleString('en') + ' جنيه بعملة بلدك (تقريبي)';
};
const noPriceTxt = () => (LANG === 'en' ? 'Applied for at the embassy — Price confirmed before payment' : 'تُطلب من السفارة — السعر يُؤكَّد قبل الدفع');
const priceText = p => (p.egp ? (LANG === 'en' ? 'EGP ' + p.egp.toLocaleString('en') : `${p.egp.toLocaleString('en')} جنيه`) : p.usd ? `$${p.usd}` : p.eur ? `€${p.eur.toLocaleString('en')}` : '');

/* ---------- layout ---------- */
function topbar(title, sub, { back = true, owner = false } = {}) {
  return `<div class="hdr"><div class="toprow">
    ${back ? `<a class="icobtn" href="${owner ? '#/owner/orders' : '#/visas'}" ${owner ? '' : 'data-backstep="1"'} aria-label="${LANG === 'en' ? 'Back' : 'رجوع'}"><span style="display:inline-flex;${LANG === 'en' ? 'transform:scaleX(-1)' : ''}">${I.back}</span></a>` : `<span class="icobtn" style="opacity:0"></span>`}
    <div class="hdr-title">${title}</div>
    ${owner ? `<a class="icobtn" href="#/owner/orders" aria-label="لوحة المالك · Owner dashboard" title="لوحة المالك · Owner dashboard">${I.doc}</a>` : `<a class="icobtn" href="#/" aria-label="${LANG === 'en' ? 'Home' : 'الرئيسية'}" data-notr="">${I.home}</a>`}
  </div>${sub ? `<div class="hdr-sub">${sub}</div>` : ''}</div>`;
}
function nav(active) {
  const it = (h, k, ic, t) => `<a class="navitem ${active === k ? 'active' : ''}" href="${h}">${I[ic]}<span>${t}</span></a>`;
  const L = (a, e) => LANG === 'en' ? e : a;
  return `<style>.squares{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:9px!important;margin:12px 0 14px!important}.squares .sq{width:auto!important;min-width:0!important;max-width:none!important;aspect-ratio:auto!important;min-height:92px!important;padding:11px 4px 9px!important;gap:7px!important;border-radius:16px!important;justify-content:center!important;background:linear-gradient(165deg,#11614B,#0B4F3F 55%,#07382C)!important;border:1px solid rgba(201,169,97,.55)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.16),0 8px 16px rgba(8,59,46,.2)!important;color:#FFFDF6!important;text-align:center}.squares .sq svg{width:31px!important;height:31px!important;padding:0!important;color:#E7C87E!important;background:none!important;border:0!important;filter:drop-shadow(0 3px 5px rgba(0,0,0,.25))}.squares .sq span{font-family:'Noto Kufi Arabic','Noto Sans Arabic',sans-serif!important;font-size:12px!important;font-weight:600!important;line-height:1.5!important;word-break:keep-all!important;overflow-wrap:normal!important}.navbar{font-family:'Noto Kufi Arabic','Noto Sans Arabic',sans-serif!important}.navitem span{white-space:nowrap!important;word-break:keep-all!important}@media(max-width:899px){.navbar{left:8px!important;right:8px!important;transform:none!important;width:auto!important;max-width:none!important;height:auto!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;padding:6px 4px calc(6px + env(safe-area-inset-bottom))!important;flex-wrap:nowrap!important;background:rgba(255,255,255,.97)!important;border:1px solid rgba(201,169,97,.5)!important;border-radius:18px!important;box-shadow:0 12px 30px rgba(8,59,46,.22)!important}.navitem{flex:1 1 0!important;min-width:0;font-size:11px!important;font-weight:600!important;padding:5px 1px!important;color:#7E968A!important;border-radius:13px}.navitem svg{width:21px!important;height:21px!important}.navitem.active{color:#0B4F3F!important;background:linear-gradient(160deg,#EDF6EF,#F7EFD9)}#app{padding-bottom:104px!important}#langbtn{bottom:calc(88px + env(safe-area-inset-bottom))!important}}@media(max-width:380px){.squares .sq{min-height:88px!important}.squares .sq span{font-size:11.5px!important}.navitem{font-size:10.5px!important}}@media(min-width:900px){.squares{grid-template-columns:repeat(6,1fr)!important;max-width:900px;margin-inline:auto!important;gap:12px!important}.squares .sq{min-height:102px!important;padding:13px 6px 11px!important;border-radius:18px!important}.squares .sq svg{width:34px!important;height:34px!important;padding:0!important}.squares .sq span{font-size:13px!important}.navbar{height:72px!important;background:rgba(255,255,255,.98)!important;border-top:1px solid rgba(201,169,97,.55)!important;box-shadow:0 -8px 26px rgba(8,59,46,.13)!important}.navitem{font-size:12px!important;font-weight:600!important}.navitem svg{width:23px!important;height:23px!important}.navitem.active{color:#0B4F3F!important}}.screen a.card[href="#/eu"],.screen a.card[href="#/exh"]{grid-column:1/-1!important;width:100%!important;max-width:900px!important;margin:0 auto!important;min-height:66px!important;height:66px!important;padding:8px 16px!important;display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:14px!important;text-align:start!important;border-radius:16px!important;overflow:hidden!important;box-sizing:border-box!important}.screen a.card[href="#/eu"] svg,.screen a.card[href="#/exh"] svg{width:42px!important;height:42px!important;flex:0 0 auto!important}.screen a.card[href="#/exh"]:before{width:42px!important;height:42px!important;flex:0 0 auto!important;background-size:contain!important;background-position:center!important}.screen a.card[href="#/eu"] *, .screen a.card[href="#/exh"] *{text-align:start!important}.screen a.card[href="#/eu"] .cta,.screen a.card[href="#/eu"] .sbtn,.screen a.card[href="#/exh"] .cta,.screen a.card[href="#/exh"] .sbtn{margin-inline-start:auto!important;white-space:nowrap!important;flex:0 0 auto!important}@media(max-width:899px){.screen a.card[href="#/eu"],.screen a.card[href="#/exh"]{height:62px!important;min-height:62px!important;padding:7px 12px!important;gap:10px!important}.screen a.card[href="#/eu"] svg,.screen a.card[href="#/exh"] svg,.screen a.card[href="#/exh"]:before{width:36px!important;height:36px!important}}.screen a.card[href="#/eu"],.screen a.card[href="#/exh"]{grid-column:1/-1!important;width:100%!important;max-width:none!important;margin:0 0 12px!important;min-height:0!important;height:auto!important;padding:16px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:6px!important;text-align:center!important}.screen a.card[href="#/eu"] *, .screen a.card[href="#/exh"] *{text-align:center!important}.screen a.card[href="#/eu"] .cta,.screen a.card[href="#/eu"] .sbtn,.screen a.card[href="#/exh"] .cta,.screen a.card[href="#/exh"] .sbtn{margin:4px auto!important}.screen a.card[href="#/exh"]:before{width:76px!important;height:76px!important;background-size:contain!important;background-position:center!important}</style><div class="navbar">${it('#/orders', 'orders', 'search', L('الطلبات', 'Orders'))}${it('#/visas', 'visas', 'doc', L('التأشيرات', 'Visas'))}${it('#/', 'home', 'home', L('الرئيسية', 'Home'))}${it('#/about', 'about', 'info', L('عننا', 'About us'))}${it('#/support', 'support', 'support', L('الدعم', 'Support'))}</div>`;
}
const NAT_LABEL = {'مصري':['جنسية مصرية','Egyptian nationality'],'يمني':['جنسية يمنية','Yemeni nationality'],'عراقي':['جنسية عراقية','Iraqi nationality'],'سوري':['جنسية سورية','Syrian nationality'],'لبناني':['جنسية لبنانية','Lebanese nationality'],'فلسطيني':['جنسية فلسطينية','Palestinian nationality'],'مغربي':['جنسية مغربية','Moroccan nationality'],'تونسي':['جنسية تونسية','Tunisian nationality']};
const NAT_CC = { 'مصري': 'eg', 'يمني': 'ye', 'عراقي': 'iq', 'سوري': 'sy', 'لبناني': 'lb', 'فلسطيني': 'ps', 'مغربي': 'ma', 'تونسي': 'tn' };
Object.assign(NAT_CC, { 'جزائري': 'dz', 'سوداني': 'sd', 'ليبي': 'ly' });
Object.assign(NAT_CC, { 'بنغلاديش': 'bd' });
function natChips() {
  const NATS12 = ['مصري','يمني','عراقي','سوري','لبناني','فلسطيني','مغربي','تونسي','جزائري','سوداني','ليبي','بنغلاديش']; if (!NATS12.includes(state.nat)) state.nat = 'مصري'; const SHORT_EN = {'مصري':'Egyptian','يمني':'Yemeni','عراقي':'Iraqi','سوري':'Syrian','لبناني':'Lebanese','فلسطيني':'Palestinian','مغربي':'Moroccan','تونسي':'Tunisian','جزائري':'Algerian','سوداني':'Sudanese','ليبي':'Libyan','بنغلاديش':'Bangladeshi'}; return `<style>.nationality-grid{display:flex!important;flex-wrap:wrap!important;overflow:visible!important}.nationality-grid .chip{flex:0 0 calc(33.333% - 4px)!important;width:calc(33.333% - 4px)!important;max-width:calc(33.333% - 4px)!important}</style><div class="chips nationality-grid" style="display:flex!important;flex-wrap:wrap!important;gap:6px;overflow:visible!important;white-space:normal!important;margin-bottom:12px;width:100%">${NATS12.map(n => `<button type="button" aria-pressed="${n === state.nat}" style="flex:0 0 calc(33.333% - 4px)!important;width:calc(33.333% - 4px)!important;min-width:0!important;min-height:42px;box-sizing:border-box;padding:5px 2px;font-family:inherit;font-size:11.5px;font-weight:800;letter-spacing:0;border-radius:9px;box-shadow:0 1px 3px #07164408;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;white-space:normal!important;background:${n === state.nat ? '#0A3D31' : '#DDEBE2'};color:${n === state.nat ? '#fff' : '#0A3D31'};border:${n === state.nat ? '2px solid #C9A961' : '1px solid #CFE0D6'}" class="chip ${n === state.nat ? 'on' : ''}" data-nat="${n}">${NAT_CC[n] ? `<img src="${flagUrl(NAT_CC[n])}" alt="" style="width:18px;height:13px;object-fit:cover;border-radius:2px;flex:none">` : ''}<span>${LANG === 'en' ? SHORT_EN[n] : (n === 'بنغلاديش' ? 'بنغلاديشي' : n)}</span></button>`).join('')}</div>`;
}
Object.assign(NAT_LABEL, { 'جزائري': ['جنسية جزائرية', 'Algerian nationality'], 'سوداني': ['جنسية سودانية', 'Sudanese nationality'], 'ليبي': ['جنسية ليبية', 'Libyan nationality'] });
Object.assign(NAT_LABEL, { 'بنغلاديش': ['جنسية بنغلاديش', 'Bangladeshi nationality'] });
const natLabel = n => (NAT_LABEL[n] || [n, n])[LANG === 'en' ? 1 : 0];
function destCard(d) {
  const info = destInfo(d.en), t = totalOf(d.en);
  return `<a class="item" href="#/dest/${encodeURIComponent(d.en)}">
    ${flagImg(info.cc)}
    <div class="info"><div class="dname">${esc(info.ar)} <span style="font-size:10.5px;color:#6B7F76;font-weight:600">${esc(d.en)}</span>${d.cond ? '<span class="tag warn">بشروط</span>' : ''}${d.en === 'Serbia' ? '<span class="tag warn">لجنسيات محددة</span>' : ''}${d.en === 'Philippines' && state.nat === 'مصري' ? '<span class="tag">جديد</span>' : ''}</div>
    <div class="muted">${esc(d.st)}${d.stay ? ' · ' + esc(LANG === 'en' ? (d.stay_en || d.stayEn || d.stay) : d.stay) : ''}</div></div>
    <div style="text-align:left">${t != null ? `<div class="price">${priceStr(d.en)}</div>${fx(priceStr(d.en))}` : `<div class="price-pending">${noPriceTxt()}</div>`}</div></a>`;
}
function investorCard() {
  const p = ALB.inves;
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    <a href="#/investor" style="display:block;text-decoration:none;color:inherit"><div class="drow">${flagImg('al')}<div class="info"><div class="dname">${LANG === 'en' && p.title_en ? p.title_en : p.title}${p.tag && p.tag !== 'خدمة كاملة' && p.tag !== 'Full service' ? `<span class="tag">${LANG === 'en' && p.tag_en ? p.tag_en : p.tag}</span>` : ''}</div><div class="muted">${LANG === 'en' && p.sub_en ? p.sub_en : p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div>${fx(priceText(p))}</div><span class="sbtn">التفاصيل</span></div></a></div>`;
}
function poaCard() {
  return `<div class="card"><div class="sec-title" style="margin-top:0">${LANG === 'en' ? 'Power of attorney for company formation' : 'التوكيل الخاص بتأسيس الشركة'}</div>
      <a class="bigbtn" href="poa-ar.pdf" download style="margin-bottom:8px;background:#0A3D31;color:#fff;display:flex;align-items:center;justify-content:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A961" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto"><path d="M12 3v11"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg><span>${LANG === 'en' ? 'Tap to download the power of attorney form in Arabic' : 'اضغط لتحميل نموذج التوكيل الخاص بتأسيس الشركة'}</span></a>
      <a class="bigbtn" href="poa-en.pdf" download style="background:#0A3D31;color:#fff;display:flex;align-items:center;justify-content:center;gap:8px"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A961" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="flex:0 0 auto"><path d="M12 3v11"/><path d="M7 10l5 5 5-5"/><path d="M4 19h16"/></svg><span>${LANG === 'en' ? 'Tap to download the form in English' : 'اضغط لتحميل النموذج باللغة الإنجليزية'}</span></a>
      <div class="sec-title" style="margin-top:14px">${LANG === 'en' ? 'Steps for authenticating the power of attorney' : 'خطوات توثيق التوكيل'}</div>
      <ol class="steps">${LANG === 'en'
        ? '<li><b>١</b>The power of attorney is executed before the competent government authority (notary public / real estate registry) in the client\'s country.</li><li><b>٢</b>It is then authenticated by the Ministry of Foreign Affairs in the client\'s country.</li><li><b>٣</b>It is then authenticated by the Albanian embassy in the client\'s country of residence.</li><li><b>٤</b>It is then sent to us.</li>'
        : '<li><b>١</b>يُحرَّر التوكيل أمام الجهة الحكومية المختصة (التوثيق / الشهر العقاري) في بلد العميل.</li><li><b>٢</b>ثم يُوثَّق من وزارة الخارجية في بلد العميل.</li><li><b>٣</b>ثم يُوثَّق من السفارة الألبانية في بلد إقامة العميل.</li><li><b>٤</b>ثم يُرسَل إلينا.</li>'}</ol>
      <div class="note" style="border:2px solid #C9A961;background:#F6F0E1;color:#0A3D31;font-weight:700;margin-top:12px">${LANG === 'en' ? 'If there is no Albanian embassy in your country of residence, please let us know and we will complete the remaining authentication procedures.' : 'ملاحظة: إذا لم تكن هناك سفارة ألبانية في بلد إقامتك، يُرجى إبلاغنا بذلك وسنُكمل باقي إجراءات التوثيق.'}</div></div>
  `;
}
function vInvestor() {
  const p = ALB.inves;
  return `${topbar(p.title, 'جوميا ترافيل · تيرانا')}
  <div class="screen">
    <div class="dest-hero"><div class="drow">${flagImg('al')}<h2>${p.title}</h2></div>
      <p>تأسيس شركة في ألبانيا والحصول على إقامة مستثمر بدون قيود، مع إمكانية ضم العائلة على نفس الإقامة.</p>
      <div class="pricebox"><span>شامل كل الرسوم</span><b>€5,000 للفرد</b></div>
      <div class="small" style="margin-top:6px">+ €1,000 لكل فرد إضافي من العائلة على نفس الإقامة</div></div>
    <div class="card"><div class="sec-title" style="margin-top:0">الرسوم تشمل</div><ul class="list"><li>تأسيس الشركة</li><li>تصريح العمل</li><li>التأشيرة</li><li>مقر فعلي لمدة سنة</li></ul></div>
    <div class="card"><div class="sec-title" style="margin-top:0">الأوراق المطلوبة</div><ul class="list"><li>تحديد نوع النشاط (حتى 3 أنشطة)</li></ul></div>
    <div class="card"><div class="sec-title" style="margin-top:0">مدة الإنجاز</div><div class="small">من 90 إلى 120 يوم. أوراق الشركة تكون جاهزة خلال شهر، وباقي المدة لتصريح العمل والتأشيرة.</div></div>
    ${poaCard()}
    <div class="note">ألبانيا مرشحة لدخول الاتحاد الأوروبي قريبًا جدًا، انتهز الفرصة.</div>
    <a class="bigbtn" href="#/apply/inves">قدم الآن</a><div class="small" style="text-align:center;margin-top:8px">التقديم كامل من داخل التطبيق</div>
  </div>${nav('visas')}`;
}
function albaniaCard(p) {
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    <div class="drow">${flagImg(p.cc || 'al')}<div class="info"><div class="dname">${LANG === 'en' && p.title_en ? p.title_en : p.title}${p.tag && p.tag !== 'خدمة كاملة' && p.tag !== 'Full service' ? `<span class="tag">${LANG === 'en' && p.tag_en ? p.tag_en : p.tag}</span>` : ''}</div><div class="muted">${LANG === 'en' && p.sub_en ? p.sub_en : p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div>${p.id === 'br1' ? '' : (p.usd || p.eur) && curLine(p) ? `<div class="fxn" style="font-size:10.5px;color:#6B7F76;font-weight:400;margin-top:2px;line-height:1.5">${curLine(p)}</div>` : fx(priceText(p))}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div></div>`;
}

function bahrainCard(noHead) {
  const r = ['bh14', 'bh3m', 'bh1y'].map(k => ALB[k]);
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    ${noHead ? '' : `<div class="drow">${flagImg('bh')}<div class="info"><div class="dname">تأشيرة البحرين</div><div class="muted">${LANG === 'en' ? 'You provide: a copy of your passport, a personal photo, and a three-month bank statement in English showing a regular income. We provide: the hotel reservation, the return ticket, and the application.' : 'المطلوب منك: صورة الجواز وصورة شخصية وكشف حساب بنكي لثلاثة أشهر بالإنجليزية يوضح دخلًا منتظمًا.'}</div></div></div>`}
    ${r.map(p => `<div class="orow" style="margin-top:10px"><div><div style="font-weight:700;font-size:13px">${p.title.replace('تأشيرة البحرين ', '')}</div><div class="price">${priceText(p)}</div>${usdEq(p.egp)}</div><a class="sbtn" href="#/apply/${p.id}">قدم الآن</a></div>`).join('')}</div>`;
}

/* ---------- views ---------- */
const WHERE_FIRST = ['Albania', 'Turkey', 'Serbia', 'Montenegro', 'Moldova'];
function whereHref(en) { return en === 'Albania' ? '#/albania' : '#/dest/' + encodeURIComponent(en); }
function vWhere() {
  const nm = en => en === 'Albania' ? { ar: 'ألبانيا', cc: 'al' } : destInfo(en);
  const rest = Object.keys((CAT && CAT.dests) || {}).filter(en => !WHERE_FIRST.includes(en)).sort((a, b) => destInfo(a).ar.localeCompare(destInfo(b).ar, 'ar'));
  const row = en => { const i = nm(en); return `<a class="item" href="${whereHref(en)}">${flagImg(i.cc)}<div class="info"><div class="dname">${esc(i.ar)} <span style="font-size:10.5px;color:#6B7F76;font-weight:600">${esc(en)}</span></div></div></a>`; };
  return `${topbar('إلى أين ترغب في السفر؟', 'اختر الدولة')}<div class="screen"><div class="card"><div class="items">${WHERE_FIRST.concat(rest).map(row).join('')}</div></div></div>${nav('home')}`;
}

function homeDestCard(en) {
  const i = destInfo(en), t = totalOf(en);
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    <div class="drow">${flagImg(i.cc)}<div class="info"><div class="dname">تأشيرة ${esc(i.ar)}</div><div class="muted">${esc(en)}</div></div></div>${en === 'Serbia' ? '<div style="margin-top:8px"><span class="tag warn">لجنسيات محددة</span></div>' : ''}
    <div class="orow" style="margin-top:10px"><div class="${t != null ? 'price' : 'price-pending'}">${t != null ? priceStr(en) : noPriceTxt()}</div>${t != null ? fx(priceStr(en)) : ''}<a class="sbtn" href="#/apply/dest/${encodeURIComponent(en)}">قدم الآن</a></div>${t != null && en !== 'Serbia' && en !== 'Moldova' ? `<div class="muted" style="font-size:10.5px;font-weight:600;line-height:1.55;margin-top:4px">${LANG === 'en' ? 'Our service price: the invitation and the filing. The government fee is separate and paid to the authorities.' : 'سعر خدمتنا: الدعوة وتقديم الطلب. الرسم الحكومي منفصل ويُدفع للسلطات مباشرة.'}</div>` : ''}</div>`;
}
function vHome() {
  return `<style>.screen .card{padding:10px 12px;margin:8px 0}.squares{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.squares .sq{max-width:none;aspect-ratio:auto}.squares .sq{min-height:82px;padding:10px 6px}.hdr{padding:10px 12px}.screen a.card{display:flex!important;flex-direction:column;align-items:center;text-align:center;gap:5px;overflow:hidden;max-width:100%;box-sizing:border-box}.screen a.card *{max-width:100%;overflow-wrap:break-word}.screen a.card svg{width:40px;height:40px}.screen .cta,.screen .sbtn{margin:2px auto!important;position:static!important;transform:none!important;align-self:center}.screen a[href="#/exh"],.screen a[href="#/eu"],.screen a[href="#/albania"]{display:flex!important;flex-direction:column;align-items:center;text-align:center;overflow:hidden;height:auto!important;min-height:0!important}</style>${`<div class="hdr"><div class="toprow"><span class="icobtn" style="opacity:0"></span>
    <div class="brand"><div class="logo-badge"><img src="logo.png" alt="Gomia Travel"></div><div><div class="brandname-en">Gomia Travel</div><div class="brandname" style="margin-top:2px">جوميا ترافيل</div></div></div>
    <span id="ownerEntry" style="display:flex;align-items:center"></span></div>

    <div class="hdr-sub"><span class="hdr-pill">للتأشيرات السياحية والدعوات وحجز الطيران والفنادق</span></div></div>`}
  <div class="screen">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px"><a class="hero" href="#/apply/inv" style="margin:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;background:#fff;border:1.5px solid #0B4F3F;color:#133F35"><img src="${flagUrl('al')}" alt="" style="width:54px;height:36px;object-fit:cover;border-radius:4px"><div style="font-size:11.5px;font-weight:700;line-height:1.5;color:#133F35">دعوات ألبانيا للتقديم على التأشيرة السياحية</div><div style="font-size:15px;font-weight:800;line-height:1.4;color:#0B4F3F">$50</div><span class="cta">اضغط لطلب دعوة</span></a>
    <a class="card" href="#/eu" style="margin:0;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px;border:1.5px solid #0B4F3F;background:#fff">${euFlag(54)}<div class="dname" style="font-size:13.5px;line-height:1.5">حجز مواعيد الاتحاد الأوروبي</div><span class="sbtn">احجز موعدك</span></a></div>
    <a class="card" href="#/exh" style="display:flex;flex-direction:column;align-items:center;text-align:center;gap:8px;border:1.5px solid #0B4F3F;background:#fff;margin:0 auto 12px;width:82%"><svg viewBox="0 0 64 64" width="54" height="54" aria-label="globe"><circle cx="32" cy="32" r="26" fill="#fff" stroke="#0B4F3F" stroke-width="2.6"/><g fill="none" stroke="#0B4F3F" stroke-opacity=".55" stroke-width="1.6"><ellipse cx="32" cy="32" rx="11" ry="26"/><path d="M6 32h52M9.5 20h45M9.5 44h45"/></g><path d="M44 12l14-5-5 14-3-5-5-2z" fill="#FFCC00" stroke="#0B4F3F" stroke-width="1.2" stroke-linejoin="round"/></svg><div class="dname" style="font-size:14px;line-height:1.6">دعوات معارض ومؤتمرات لدول الاتحاد الأوروبي وجميع دول العالم</div><div style="font-size:13px;font-weight:800;line-height:1.5;color:#0B4F3F">${LANG === 'en' ? 'USD 100 to 200' : 'من 100 إلى 200 دولار'}</div><div style="font-size:11.5px;font-weight:700;line-height:1.5;color:#0B4F3F">${LANG === 'en' ? 'EGP 5,415 to 10,830' : 'من 5,415 إلى 10,830 جنيه'}</div><span class="sbtn">اضغط لطلب دعوة</span></a>
    <div class="squares">
      <a class="sq" href="#/visas">${I.doc}<span>${LANG === 'en' ? 'Visas' : 'قسم التأشيرات'}</span></a>
      <a class="sq" href="#/flights">${I.plane}<span>${LANG === 'en' ? 'Flights' : 'قسم حجز الطيران'}</span></a>
      <a class="sq" href="#/agents">${I.agents}<span>${LANG === 'en' ? 'Agents' : 'الوكلاء'}</span></a>
      <a class="sq" href="#/hotels">${I.hotel}<span>${LANG === 'en' ? 'Hotel booking' : 'حجز الفنادق'}</span></a><a class="sq" href="#/trips">${I.trips}<span>${LANG === 'en' ? 'Full trips' : 'الرحلات الكاملة'}</span></a><a class="sq" href="#/support">${I.support}<span>${ctr('خدمة العملاء', 'Customer Service')}</span></a>
    </div>
    <div class="card" style="display:block;border:1.5px solid #0B4F3F;padding:11px 14px 0;margin:0 0 12px;text-align:center"><div style="font-size:12.5px;line-height:1.7;text-align:center;overflow-wrap:anywhere"><div style="font-weight:700;font-size:13px">${LANG === 'en' ? 'Registered company in Albania' : 'شركة مسجلة في ألبانيا'}</div><div><b>${LANG === 'en' ? 'Registration No.: ' : 'رقم التسجيل: '}</b> <span dir="ltr" style="text-transform:none">M12030013O</span></div><div><b>${LANG === 'en' ? 'Address: ' : 'العنوان: '}</b> <span dir="ltr">Rruga e Barrikadave Nr. 2/3-N2, Tirana 1054, Albania</span></div></div><div style="display:flex;align-items:flex-end;margin-top:1px;line-height:1" aria-hidden="true"><span style="flex:1"></span><span style="flex:1"></span><span style="flex:1"></span><span style="flex:1;color:#0B4F3F;display:flex;justify-content:center"></span><span style="flex:1"></span></div></div>
    
    
  </div>${nav('home')}`;
}

function vAlbania() {
  return `${topbar('دعوات ألبانيا سياحة', 'جوميا ترافيل · تيرانا')}
  <div class="screen">
    <div class="dest-hero"><h2>دعوة ألبانيا السياحية</h2><p>دعوة رسمية من شركة جوميا ترافيل المسجلة في تيرانا، ترفع فيها صورة الجواز وتحدد موعد السفر.</p>
      <div class="pricebox"><span>سعر الدعوة</span><b>${priceText(ALB.inv)}</b>${curLine(ALB.inv) ? `<div class="fxn" style="font-size:10.5px;color:#6B7F76;font-weight:400;margin-top:2px;line-height:1.5">${curLine(ALB.inv)}</div>` : ''}</div></div>
    <a class="bigbtn" href="#/apply/inv" style="margin-bottom:14px">اطلب الدعوة الآن</a>
    <div class="card"><div class="sec-title" style="margin-top:0">خطوات الطلب</div><ol class="steps">
      <li><b>١</b>املأ بياناتك وارفع صورة الجواز وحدد موعد السفر</li><li><b>٢</b>ادفع بتحويل بنكي أو فودافون كاش أو إنستا باي وارفع إيصال التحويل</li><li><b>٣</b>جوميا تراجع الدفع وتؤكد طلبك، وتتابع الحالة من التطبيق</li></ol></div>
    <div class="sec-title">خدمات ألبانيا الأخرى</div>
    ${albaniaCard(ALB.tour)}${albaniaCard(ALB.inves)}
    <div class="note">${LANG === 'en' ? 'E-visa processing takes 21 to 30 business days once your file is complete. Official embassy fees are paid separately and vary by nationality: EUR 35 for Egyptian nationals, and EUR 20 to 80 for other nationalities.' : 'مدة دراسة التأشيرة الإلكترونية من 21 إلى 30 يوم عمل بعد اكتمال الملف. رسوم السفارة الرسمية تُدفع بشكل منفصل وتختلف حسب الجنسية: 35 يورو للمصريين، ومن 20 إلى 80 يورو لغيرهم.'}</div>
  </div>${nav('visas')}`;
}

const CATS = { free: 'بدون تأشيرة', voa: 'عند الوصول', eta: 'تصريح ETA', evisa: 'تأشيرة إلكترونية', req: 'تتطلب تأشيرة' };
function catBoxes(s) {
  s = s || STATS?.stats?.[state.nat]; if (!s) return '';
  const b = k => `<a href="#/cat/${k}"><b>${s[k]}</b><span>${CATS[k]}</span></a>`;
  return LIST_PAID_ONLY ? `<div class="statbox">${b('evisa')}${b('eta')}</div>` : `<div class="statbox">${b('evisa')}${b('eta')}</div><div class="statbox">${b('voa')}${b('free')}</div>`;
}
const CAT_ORDER = ['evisa', 'voa', 'free'];
// Owner request 2026-12-07: the list shows only what Gomia sells (e-visas and electronic permits).
// Visa-free, visa-on-arrival and embassy rows stay in the data; flip the flag to restore them.
const LIST_PAID_ONLY = true;
const LIST_CATS = LIST_PAID_ONLY ? CAT_ORDER.filter(k => k === 'evisa') : CAT_ORDER;
const CAT_LABEL = { evisa: ['تأشيرة إلكترونية', 'E-visa'], eta: ['تصريح ETA', 'ETA permit'], voa: ['عند الوصول', 'Visa on arrival'], free: ['بدون تأشيرة', 'Visa-free'], req: ['تتطلب تأشيرة', 'Visa required'] };
const catLabel = k => (CAT_LABEL[k] || [CATS[k] || k, CATS[k] || k])[LANG === 'en' ? 1 : 0];
function visaRow(r, online, k) {
  const en = r[0], ar = r[1], cc = r[2];
  const _cr = ((CAT.byNat || {})[state.nat] || []).find(x => x.en === en);
  const _note = _cr ? (LANG === 'en' ? (_cr.noteEn || _cr.note) : _cr.note) : '';
  const paid = k === 'evisa' || k === 'eta';
  const pr = paid ? (en === 'Brazil' ? (LANG === 'en' ? 'EGP 3,000 application (file submission) fee + embassy fee of about USD 80 paid separately' : '3,000 جنيه رسوم تقديم الملف (application) + رسوم سفارة حوالي 80 دولارًا منفصلة') : en === 'Albania' ? '$80' : (destPriceTxt(en) || priceStr(en))) : null;
  const canApply = paid && (online.has(en) || en === 'Albania' || !!DEST_PRICE[en] || totalOf(en) != null || (typeof DETAILS !== 'undefined' && !!DETAILS[en]) || (STATS && STATS.lists && STATS.lists[state.nat] && Array.isArray(STATS.lists[state.nat][k]) && STATS.lists[state.nat][k].some(x => x[0] === en)));
  return `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;direction:${LANG === 'en' ? 'ltr' : 'rtl'};box-sizing:border-box;width:100%;background:#fff;border:1px solid #E4EFE9;border-radius:12px;padding:8px 8px;margin-bottom:7px"><a href="${en === 'Albania' ? '#/albania' : '#/dest/' + encodeURIComponent(en)}" style="display:flex;align-items:center;gap:9px;flex:1;min-width:0;direction:${LANG === 'en' ? 'ltr' : 'rtl'};color:inherit;text-decoration:none">${cc ? flagImg(cc) : ''}<div class="info" style="min-width:0"><div class="dname" style="line-height:1.25">${esc(LANG === 'en' ? en : ar)}</div>${LANG === 'en' ? '' : `<div style="font-size:10px;color:#6B7F76;font-weight:600;line-height:1.2">${esc(en)}</div>`}${pr ? `<div style="font-size:11.5px;font-weight:800;color:#0B4F3F;margin-top:2px">${pr}</div>${en === 'Brazil' ? '' : RETAIL_EGP[en] != null ? usdEq(RETAIL_EGP[en]) : (RETAIL_EGP_FROM[en] != null ? usdEq(RETAIL_EGP_FROM[en]) : '')}` : ''}</div></a>${canApply ? `<a href="${en === 'Albania' ? '#/albania' : '#/apply/dest/' + encodeURIComponent(en)}" style="flex:0 0 100px;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;border:1.5px solid #0B4F3F;border-radius:9px;padding:5px 3px;margin:0 2px;color:#0B4F3F;font-size:10px;font-weight:800;line-height:1.2;text-align:center;text-decoration:none;background:#F4FAF6"><span style="flex:0 0 auto;font-size:12px">${LANG === 'en' ? '&larr;' : '&rarr;'}</span><span style="flex:1;min-width:0">${LANG === 'en' ? 'Apply for this visa here' : 'قدم لطلب التأشيرة من هنا'}</span></a>` : ''}${_note ? `<div style="flex:1 0 100%;font-size:10.5px;line-height:1.55;color:#6B7F76;margin-top:3px;direction:${LANG === 'en' ? 'ltr' : 'rtl'}">${esc(_note)}</div>` : ''}</div>`;
}
function vCat() { return vVisas(); }
function vVisas() {
  state.q = ''; const raw = '';
  if (state.nat === 'بنغلاديشي') state.nat = 'بنغلاديش';
  const q = raw.toLowerCase();
  const lists = STATS?.lists?.[state.nat] || {};
  const online = new Set(destList().map(d => d.en));
  const rowsOf = k => (k === 'evisa'
    ? [...(lists.evisa || []).map(r => ({ r, k: 'evisa' })), ...(lists.eta || []).map(r => ({ r, k: 'eta' }))]
    : (lists[k] || []).map(r => ({ r, k })));
  const groups = LIST_CATS.map(k => ({ k, rows: rowsOf(k).slice().sort((a, b) => String(a.r[0]).localeCompare(String(b.r[0]))).filter(x => !q || String(x.r[0]).toLowerCase().includes(q) || String(x.r[1]).includes(raw)) })).filter(g => g.rows.length);
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    
    <div class="sec-title">${LANG === 'en' ? total + ' destinations for ' + natLabel(state.nat) : total + ' وجهة متاحة للجنسية ' + (state.nat === 'بنغلاديش' ? 'البنغلاديشية' : 'ال' + state.nat + 'ة')}</div>
    ${albaniaCard(ALB.tour)}${investorCard()}${['Serbia', 'Moldova', 'Montenegro'].map(homeDestCard).join('')}${state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${state.nat === 'مصري' ? albaniaCard(ALB.br1) : ''}${bahrainCard()}${albaniaCard(ALB.qa)}    ${groups.map((g, i) => `${i ? '<div style="height:1px;background:#D5E5DB;margin:18px 0 2px"></div>' : ''}
      <div class="sec-title" style="margin-top:${i ? 14 : 2}px;display:flex;align-items:center;justify-content:space-between"><span>${catLabel(g.k)}</span><span class="muted" style="font-size:12px">${g.rows.length}</span></div>
      <div class="items" style="margin-bottom:4px">${g.rows.map(x => visaRow(x.r, online, x.k)).join('')}</div>`).join('')}
    <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'Our price covers the invitation and the filing; the government fee is separate and paid to the authorities' : 'سعرنا يشمل الدعوة وتقديم الطلب، والرسم الحكومي منفصل ويُدفع للسلطات مباشرة'}</div>
  </div>${nav('visas')}`;
}

const DETAILS = {
 "Brazil": {
  "time": "من خمسة إلى عشرة أيام عمل",
  "docs": [
   "صورة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل وفيه صفحتان فارغتان",
   "صورة شخصية واحدة مقاس 3×4 بخلفية بيضاء",
   "كشف حساب بنكي لآخر ثلاثة أشهر",
   "تعريف من جهة العمل، أو السجل التجاري مع البطاقة الضريبية لأصحاب الأعمال"
  ],
  "docs_en": [
   "A clear copy of the passport bio page, valid for at least six months with two blank pages",
   "One 3x4 photograph on a white background",
   "Bank statement for the last three months",
   "Proof of employment, or the commercial register with the tax card for business owners"
  ],
  "note": "3,000 جنيه رسوم تقديم الملف (application) + رسوم سفارة حوالي 80 دولارًا منفصلة، وقرار القبول أو الرفض يعود إلى الجهة المختصة.",
  "note_en": "EGP 3,000 application (file submission) fee + embassy fee of about USD 80 paid separately. Approval or refusal is the competent authority's decision."
 },
 "Antigua and Barbuda": {
  "time": "معالجة الطلب عادة 7 أيام عمل، وقد تمتد إلى 15 يومًا (الجهة الرسمية)",
  "docs": [
   "صورة ملوّنة واضحة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل من تاريخ الوصول، ممسوحة من الأصل ولا تُقبل نسخة مصورة",
   "صورة شخصية حديثة ملوّنة بخلفية بيضاء، مقاس 45 × 35 مم، غير معدّلة",
   "كشف حساب بنكي لآخر شهرين يثبت القدرة على تغطية تكاليف الرحلة",
   "صحيفة الحالة الجنائية حديثة، وقد تُعفى منها حسب تقدير الجهة المانحة",
   "شهادة الميلاد",
   "إثبات الوضع القانوني أو تصريح الإقامة في أي دولة أخرى، إن وُجد",
   "لرحلات العمل: خطاب من جهة العمل يوضح الغرض من الرحلة"
  ],
  "docs_en": [
   "A clear colour scan of the passport bio page, valid for at least six months from the date of arrival, scanned from the original; photocopies are rejected",
   "A recent colour passport photograph, 45 x 35 mm, on a white background, unedited",
   "Bank statements for the last two months showing you can cover the cost of the trip",
   "A recent police record, which the issuing office may waive at its discretion",
   "Birth certificate",
   "Proof of legal status or a residence permit in any other country, where applicable",
   "For business trips: a letter from your employer stating the purpose of the trip"
  ],
  "cond_ar": "تأشيرة إلكترونية مطلوبة قبل السفر. لا تُمنح تأشيرة عند الوصول إلا لمن يحمل تأشيرة أو إقامة سارية من الولايات المتحدة أو كندا أو المملكة المتحدة أو دول شنغن، مع جواز ساري ستة أشهر وتذكرة عودة وإثبات قدرة مالية، وتُمنح لمرة واحدة ولمدة 30 يومًا برسم رسمي قدره 100 دولار. الوصول بدون تأشيرة في غير هذه الحالة يُعد سفرًا بلا مستندات ويعرّض صاحبه للغرامة أو الرفض. القرار يصدر عادة خلال سبعة أيام عمل وقد يمتد إلى خمسة عشر يومًا، ونوع التأشيرة ومدة الإقامة يُحددان حسب الغرض من الرحلة. البصمات تُؤخذ عند الوصول. علينا: حجز الطيران وإثبات الإقامة وتقديم الطلب. عليك: المستندات المذكورة أدناه.",
  "cond_en": "An e-visa is required before travel. A visa on arrival is granted only to travellers holding a valid US, Canadian, UK or Schengen visa or residence card, together with a passport valid for six months, a return ticket and proof of funds; it is single entry, for up to 30 days, against an official fee of US$100. Arriving without a visa in any other case counts as travelling undocumented and risks a fine or refusal. Decisions usually take seven working days and can extend to fifteen, and the visa type and permitted stay depend on the purpose of the trip. Fingerprints are taken on arrival. Ours: flight booking, proof of accommodation and submitting the application. Yours: the documents listed below.",
  "note": "تأشيرة إلكترونية مطلوبة قبل السفر. لا تُمنح تأشيرة عند الوصول إلا لمن يحمل تأشيرة أو إقامة سارية من الولايات المتحدة أو كندا أو المملكة المتحدة أو دول شنغن، مع جواز ساري ستة أشهر وتذكرة عودة وإثبات قدرة مالية، وتُمنح لمرة واحدة ولمدة 30 يومًا برسم رسمي قدره 100 دولار. الوصول بدون تأشيرة في غير هذه الحالة يُعد سفرًا بلا مستندات ويعرّض صاحبه للغرامة أو الرفض. القرار يصدر عادة خلال سبعة أيام عمل وقد يمتد إلى خمسة عشر يومًا، ونوع التأشيرة ومدة الإقامة يُحددان حسب الغرض من الرحلة. البصمات تُؤخذ عند الوصول. علينا: حجز الطيران وإثبات الإقامة وتقديم الطلب. عليك: المستندات المذكورة أدناه.",
  "src": "https://immigration.gov.ag/visa-services/visa-application-process/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ],
   [
    "bank",
    "كشف حساب بنكي",
    true,
    "Bank statement"
   ],
   [
    "police",
    "صحيفة الحالة الجنائية",
    true,
    "Police clearance certificate"
   ],
   [
    "birth",
    "شهادة الميلاد",
    true,
    "Birth certificate"
   ],
   [
    "residence",
    "إثبات الإقامة أو الوضع القانوني (إن وُجد)",
    false,
    "Proof of residence or legal status (if any)"
   ]
  ]
 },
 "Philippines": {
  "time": "",
  "docs": [
   "نموذج طلب موقع، والأسماء مطابقة لجواز السفر",
   "صورة جواز السفر، ساري 6 أشهر على الأقل بعد مدة الإقامة المخططة",
   "كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة"
  ],
  "docs_en": [
   "Signed application form with names matching the passport",
   "Passport copy valid for at least 6 months beyond the planned stay",
   "Bank statement showing at least USD 3,000 or its equivalent, with the account holder name, number, balance and currency"
  ],
  "note": "",
  "src": "https://www.philippines-egypt.com/e-visa",
  "client_note_ar": "لرحلات الأعمال: خطاب من الشركة يوضح طبيعة الرحلة.",
  "client_note_en": "Business trips: a company letter stating the nature of the trip.",
  "form": [
   [
    "application",
    "نموذج طلب موقع، والأسماء مطابقة لجواز السفر",
    true,
    "Signed application form with names matching the passport"
   ],
   [
    "passport",
    "صورة جواز السفر، ساري 6 أشهر على الأقل بعد مدة الإقامة المخططة",
    true,
    "Passport copy valid for at least 6 months beyond the planned stay"
   ],
   [
    "bank",
    "كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة",
    true,
    "Bank statement showing at least USD 3,000 or its equivalent, with the account holder name, number, balance and currency"
   ]
  ]
 },
 "Thailand": {
  "time": "",
  "docs": [
   "صورة صفحة بيانات جواز السفر",
   "صورة شخصية ملتقطة خلال آخر ستة أشهر",
   "كشف حساب بنكي لآخر ثلاثة أشهر يثبت مبلغًا لا يقل عن 20,000 بات",
   "إثبات مكان الإقامة الحالي (إقامة سارية أو ما يثبت الوضع القانوني)",
   "إثبات العمل أو الدراسة أو المعاش حسب الحالة"
  ],
  "docs_en": [
   "Copy of the passport bio page",
   "Personal photo taken within the last six months",
   "Bank statements for the last three months showing at least THB 20,000",
   "Proof of current location (valid residence permit or equivalent)",
   "Proof of employment, study or pension as applicable"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية سياحية تُطلب قبل السفر. صلاحية التأشيرة ثلاثة أشهر لدخول واحد، والإقامة تصل إلى 60 يومًا. الإثبات المالي لا يقل عن 20,000 بات، ويُقبل كشف حساب لآخر ثلاثة أشهر. المستندات المطلوبة قد تختلف بحسب البعثة التايلاندية المختصة، ونؤكدها لحالتك قبل التقديم.",
  "cond_en": "A tourist e-visa applied for before travel. The visa is valid three months for a single entry, with a stay of up to 60 days. Financial evidence of at least THB 20,000 is required, and three months of bank statements are accepted. Requirements can differ by the Thai mission handling the case, and we confirm them for your file before applying.",
  "src": "https://www.thaievisa.go.th/visa/tourist-visa",
  "form": [
   [
    "passport",
    "صورة صفحة بيانات جواز السفر",
    true,
    "Copy of the passport bio page"
   ],
   [
    "photo",
    "صورة شخصية ملتقطة خلال آخر ستة أشهر",
    true,
    "Personal photo taken within the last six months"
   ],
   [
    "bank",
    "كشف حساب بنكي لآخر ثلاثة أشهر يثبت مبلغًا لا يقل عن 20,000 بات",
    true,
    "Bank statements for the last three months showing at least THB 20,000"
   ],
   [
    "residence",
    "إثبات مكان الإقامة الحالي (إقامة سارية أو ما يثبت الوضع القانوني)",
    false,
    "Proof of current location (valid residence permit or equivalent)"
   ],
   [
    "employment",
    "إثبات العمل أو الدراسة أو المعاش حسب الحالة",
    true,
    "Proof of employment, study or pension as applicable"
   ]
  ]
 },
 "Singapore": {
  "time": "3-5 working days",
  "docs": [
   "نموذج 14A",
   "صورة ملونة من جواز السفر، ساري لمدة 6 أشهر على الأقل",
   "صورتان حديثتان بخلفية بيضاء",
   "صورة سيلفي حديثة",
   "خطاب من جهة العمل (HR)",
   "خطاب تعريف / دعوة (LOI)"
  ],
  "docs_en": [
   "Form 14A",
   "Colour passport scan, valid for at least 6 months",
   "Two recent white-background photos",
   "A recent selfie",
   "HR letter",
   "Letter of Introduction / Invitation (LOI)"
  ],
  "note": "",
  "src": "",
  "form": [
   [
    "form14a",
    "نموذج 14A",
    true,
    "Form 14A"
   ],
   [
    "passport",
    "صورة ملونة من جواز السفر، ساري لمدة 6 أشهر على الأقل",
    true,
    "Colour passport scan, valid for at least 6 months"
   ],
   [
    "photo",
    "صورتان حديثتان بخلفية بيضاء",
    true,
    "Two recent white-background photos"
   ],
   [
    "selfie",
    "صورة سيلفي حديثة",
    true,
    "A recent selfie"
   ],
   [
    "hr",
    "خطاب من جهة العمل (HR)",
    true,
    "HR letter"
   ],
   [
    "loi",
    "خطاب تعريف / دعوة (LOI)",
    true,
    "Letter of Introduction / Invitation (LOI)"
   ]
  ]
 },
 "Kazakhstan": {
  "time": "صلاحية التأشيرة حتى 90 يومًا، والإقامة حتى 30 يومًا",
  "docs": [
   "جواز سفر سليم لا ينتهي قبل 3 أشهر على الأقل من انتهاء التأشيرة المطلوبة، وبه صفحتان فارغتان على الأقل"
  ],
  "note": "تأشيرة سياحية إلكترونية لدخول واحد، رسومها القنصلية الرسمية 60 دولارًا. لا تصدر إلا بدعوة رسمية من الجانب الكازاخستاني، ويجب طباعتها وإبرازها عند الدخول.",
  "src": "https://www.gov.kz/org/mfa/activities/34748?lang=en"
 },
 "Mauritania": {
  "time": "السعر لتأشيرة 30 يوم فقط، ولا يشمل باقات 90 أو 360 يومًا",
  "docs": [],
  "note": "الرسوم الرسمية 40 يورو للدول العربية والأفريقية. التأشيرة الإلكترونية تُقدَّم بباقات 30 و90 و360 يومًا، والسعر المعروض هنا لباقة 30 يومًا فقط.",
  "src": "https://www.procedures.gov.mr/fr/procedure/1621"
 },
 "Fiji": {
  "time": "",
  "docs": [
   "نسخة موثقة من صفحة بيانات الجواز",
   "صورتان شخصيتان حديثتان خلال آخر 6 أشهر، ملونتان بجودة جيدة وخلفية سادة أو فاتحة",
   "إثبات القدرة المالية للإقامة (كشف حساب حديث أو بطاقات ائتمان)",
   "خطاب كفالة من مضيف محلي ونسخة من هويته أو جوازه (عند الإقامة لدى عائلة أو أصدقاء)",
   "خطاب موافقة من الزوج أو الزوجة عند السفر بمفرد، وموافقة الوالدين لمن عمره 18 سنة فأقل يسافر بمفرده"
  ],
  "note": "مستندات تأشيرة العطلات (حتى 4 أشهر) حسب إدارة الهجرة الرسمية في فيجي.",
  "src": "https://www.immigration.gov.fj/visa-application/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Djibouti": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل",
   "صورة شخصية حديثة بخلفية بيضاء"
  ],
  "docs_en": [
   "Colour copy of the passport bio page, valid at least six months",
   "Recent personal photo on a white background"
  ],
  "note": "المتطلبات الرسمية للتأشيرة الإلكترونية.",
  "cond_ar": "تأشيرة إلكترونية تُطلب قبل السفر ولا تُمنح عند الوصول. الإقامة تصل إلى 90 يومًا حسب نوع التأشيرة المطلوب، والرسوم تُدفع بالبطاقة ولا تُرد. المستندات الإضافية تُحدد عند التقديم حسب نوع التأشيرة.",
  "cond_en": "An e-visa applied for before travel; it is not issued on arrival. The stay runs up to 90 days depending on the visa type applied for, the fee is paid by card and is non-refundable, and any extra documents are set at application by visa type.",
  "src": "https://www.evisa.gouv.dj/applicant-api/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Colour copy of the passport bio page, valid at least six months"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Gabon": {
  "time": "",
  "docs": [
   "نسخة من صفحة بيانات الجواز، ساري 6 أشهر على الأقل",
   "صورة ملونة بمقاس 35x45 مم ملتقطة خلال آخر 6 أشهر، بدون ظلال أو زيادة أو نقص في الإضاءة"
  ],
  "note": "المستندات الرسمية للتأشيرة الإلكترونية. تُدفع الرسوم عند الوصول عند تسليم ملصق التأشيرة.",
  "src": "https://evisa.dgdi.ga/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Botswana": {
  "time": "",
  "docs": [
   "نسخة موثقة من الصفحتين 1 و2 من الجواز، صالح 6 أشهر على الأقل",
   "صورتان شخصيتان حديثتان ملونتان بمقاس الجواز",
   "تصريح إعادة دخول إلى بلد الإقامة المعتادة إن كان مطلوبًا",
   "إقرار بنية مغادرة بوتسوانا بعد الرحلة"
  ],
  "note": "مستندات تأشيرة السياحة الرسمية.",
  "src": "https://www.gov.bw/visa-applications/visa-application-tourism-visa",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Zimbabwe": {
  "time": "",
  "docs": [
   "صورة شخصية",
   "صورة ممسوحة من صفحة بيانات الجواز",
   "إثبات إقامة المضيف أو هويته"
  ],
  "note": "متطلبات تأشيرة العطلات حسب إدارة الهجرة الرسمية في زيمبابوي.",
  "src": "https://www.zimimmigration.gov.zw/?p=7259",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Laos": {
  "time": "المعالجة عادة 3 أيام عمل",
  "docs": [
   "صورة شخصية بمقاس 4×6 سم ملتقطة خلال آخر ستة أشهر وفق معايير ICAO (JPG أو PNG بحد أقصى 2 ميغابايت)",
   "صورة صفحة بيانات الجواز كاملة بما فيها سطرا MRZ (بحد أقصى 2 ميغابايت)",
   "جواز سفر ساري ستة أشهر على الأقل من تاريخ الوصول"
  ],
  "docs_en": [
   "Personal photo 4 x 6 cm taken within the last six months to ICAO standards (JPG or PNG up to 2 MB)",
   "Full passport bio page including both MRZ lines (up to 2 MB)",
   "Passport valid at least six months from the date of arrival"
  ],
  "note": "المستندات المطلوبة للتأشيرة الإلكترونية الرسمية. الرسوم غير قابلة للاسترداد.",
  "cond_ar": "تأشيرة إلكترونية قبل السفر أو تأشيرة عند الوصول، والإقامة السياحية 30 يومًا. خطاب الموافقة الإلكتروني إلزامي عند الدخول بتأشيرة إلكترونية، والدخول بها مقصور على المنافذ المحددة رسميًا. الصورة بمقاس 4×6 سم ملتقطة خلال آخر ستة أشهر، والرسوم غير قابلة للاسترداد.",
  "cond_en": "An e-visa before travel or a visa on arrival, with a 30-day tourist stay. The e-visa approval letter is mandatory to enter on an e-visa, and entry on it is limited to the officially designated ports. The photo is 4 x 6 cm taken within the last six months, and the fee is non-refundable.",
  "src": "https://laoevisa.gov.la/info/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية 4×6 سم خلال آخر 6 أشهر",
    true,
    "Personal photo, 4x6 cm, taken within the last 6 months"
   ]
  ]
 },
 "Canada": {
  "time": "",
  "docs": [
   "نموذج معلومات الأسرة IMM 5707 (لمن عمره 18 سنة فأكثر)",
   "إثبات سداد الرسوم مع صورة من الإيصال",
   "نسخة من صفحات الجواز: رقم الجواز وتاريخ الإصدار والانتهاء والصورة والاسم وتاريخ ومكان الميلاد، مع صفحة فارغة تمامًا غير الأخيرة",
   "صورتان تطابقان مواصفات صورة التأشيرة، مكتوب خلفهما الاسم وتاريخ الميلاد",
   "إثبات الدعم المالي لك ولمرافقيك أثناء الإقامة في كندا"
  ],
  "note": "قائمة المستندات الرسمية لتأشيرة الزيارة (IMM 5484) من وزارة الهجرة الكندية. تفاصيل بعض البنود تختلف حسب مكتب التأشيرة المسؤول.",
  "src": "https://www.canada.ca/en/immigration-refugees-citizenship/services/application/application-forms-guides/imm5484.html",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Jordan": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل",
   "صورة شخصية بحجم صورة الجواز"
  ],
  "note": "المستندات المطلوبة للتأشيرة الإلكترونية الرسمية. يُنصح بالتأكد من السفارة الأردنية قبل السفر.",
  "src": "https://jordan.gov.jo/EN/Pages/Travel_Visas",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Ecuador": {
  "time": "",
  "docs": [
   "صورة شخصية ملونة حديثة بصيغة JPG بحد أقصى 1 ميغابايت، مقاس 5×5 سم بخلفية بيضاء",
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل",
   "صحيفة الحالة الجنائية الأصلية من بلد الجنسية أو الإقامة خلال آخر خمس سنوات، مترجمة ومصدقة بالأبوستيل أو موثقة، وصلاحيتها 180 يومًا (لمن عمره 18 سنة فأكثر)",
   "إثبات وسائل عيش مشروعة (كشف حساب بنكي)"
  ],
  "docs_en": [
   "Recent colour photo, JPG up to 1 MB, 5 x 5 cm on a white background",
   "Colour copy of the passport bio page, valid at least six months",
   "Original police record from the country of nationality or residence covering the last five years, translated and apostilled or legalised, valid 180 days (applicants 18 and over)",
   "Proof of lawful means of support (bank statement)"
  ],
  "note": "تأشيرة زائر سياحي 90 يومًا. قد تطلب السلطة مستندات أخرى.",
  "cond_ar": "مصر على قائمة الدول التي تحتاج تأشيرة مسبقًا لدخول الإكوادور، والتأشيرة سياحية لمدة 90 يومًا تُطلب إلكترونيًا بالكامل قبل السفر، والعمل غير مسموح بها. صحيفة الحالة الجنائية أصلية ومترجمة ومصدقة، وصلاحيتها 180 يومًا. رسم الطلب والإصدار يُدفع إلكترونيًا، والطلب غير المدفوع في نفس اليوم يُلغى.",
  "cond_en": "Egypt is on Ecuador's list of nationalities requiring a visa in advance. The 90-day tourist visa is applied for entirely online before travel, and work is not permitted on it. The police record must be original, translated and apostilled or legalised, and is valid for 180 days. The application and issuance fees are paid online, and an application left unpaid the same day is cancelled.",
  "src": "https://www.gob.ec/mremh/tramites/concesion-visa-visitante-temporal-turista-90-dias",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Recent colour photo, JPG up to 1 MB, 5 x 5 cm on a white background"
   ],
   [
    "photo",
    "صورة شخصية حديثة 5×5 سم بخلفية بيضاء",
    true,
    "Colour copy of the passport bio page, valid at least six months"
   ],
   [
    "police",
    "صحيفة الحالة الجنائية المترجمة والمصدقة",
    true,
    "Original police record from the country of nationality or residence covering the last five years, translated and apostilled or legalised, valid 180 days (applicants 18 and over)"
   ],
   [
    "bank",
    "كشف حساب بنكي",
    true,
    "Proof of lawful means of support (bank statement)"
   ]
  ]
 },
 "Bolivia": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل",
   "نموذج الإقرار المشفوع بيمين لطلب التأشيرة",
   "شهادة تطعيم الحمى الصفراء عند زيارة مناطق عالية الخطورة",
   "إثبات القدرة المالية بكشف حساب بنكي أو بطاقة ائتمان",
   "صورة حديثة 4x4 بخلفية حمراء"
  ],
  "note": "متطلبات التأشيرة السياحية حسب سفارة بوليفيا الرسمية في القاهرة.",
  "src": "https://embajadas.cancilleria.gob.bo/egipto/visas/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Nepal": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر الساري",
   "صورة شخصية بحجم صورة الجواز بخلفية فاتحة"
  ],
  "docs_en": [
   "Colour copy of the valid passport bio page",
   "Passport-size personal photo on a light background"
  ],
  "note": "متطلبات تأشيرة السياحة حسب هيئة سياحة نيبال الرسمية.",
  "cond_ar": "تأشيرة إلكترونية قبل السفر أو عند الوصول، وإقامة سياحية تصل إلى 90 يومًا حسب مدة التأشيرة المطلوبة. الرسوم تُدفع بالدولار الأمريكي أو عملة قابلة للتحويل، وجواز السفر يجب أن يكون ساريًا. المستندات الإضافية تُحدد عند التقديم.",
  "cond_en": "An e-visa before travel or a visa on arrival, with a tourist stay of up to 90 days depending on the visa duration applied for. Fees are paid in US dollars or a convertible currency, and the passport must be valid. Any extra documents are set at application.",
  "src": "https://nepaliport.immigration.gov.np/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Colour copy of the valid passport bio page"
   ],
   [
    "photo",
    "صورة شخصية بخلفية فاتحة",
    true,
    "Passport-size personal photo on a light background"
   ]
  ]
 },
 "Colombia": {
  "time": "",
  "docs": [
   "جواز سفر ساري بحالة جيدة وبه صفحتان فارغتان على الأقل",
   "صورتان شخصيتان حديثتان 3x3 ملونتان بخلفية بيضاء",
   "مستندات تثبت قدرة مالية كافية للإقامة كسائح",
   "إذا كانت هناك دعوة: خطاب أو مستند يثبت الملاءة المالية للداعي",
   "إيصال سداد رسم دراسة الطلب 56 دولارًا"
  ],
  "note": "متطلبات تأشيرة السياحة حسب وزارة الخارجية الكولومبية.",
  "src": "https://www.cancilleria.gov.co/en/tourist-visa",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Togo": {
  "time": "",
  "docs": [
   "نسخة ممسوحة من أول ثلاث صفحات من الجواز، صالحة أكثر من 3 أشهر بعد التأشيرة المطلوبة (إلزامي)",
   "صورة شخصية حديثة (إلزامي)",
   "كشف حساب أو شهادة بنكية تثبت موارد مالية كافية (اختياري)"
  ],
  "note": "مستندات تأشيرة السياحة والأعمال الرسمية.",
  "src": "https://neo.voyage.gouv.tg/about",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Ethiopia": {
  "time": "",
  "docs": [
   "صورة شخصية حديثة بحجم صورة الجواز",
   "نسخة من جواز السفر ساري 6 أشهر على الأقل من تاريخ الدخول المتوقع"
  ],
  "note": "تأشيرة سياحة إلكترونية دخول واحد.",
  "src": "https://www.evisa.gov.et/information/tourist",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Pakistan": {
  "time": "",
  "docs": [
   "صورة شخصية",
   "جواز السفر"
  ],
  "note": "تأشيرة سياحة فردية حتى 3 أشهر للتأشيرة الإلكترونية.",
  "src": "https://visa.nadra.gov.pk/tourist-visa/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Zambia": {
  "time": "",
  "docs": [
   "صورة شخصية بحجم صورة الجواز",
   "نسخة من جواز سفر مقدم الطلب",
   "خطاب من مقدم الطلب موجه إلى المدير العام وموقّع منه"
  ],
  "note": "تأشيرة سياحة حسب جدول المتطلبات الرسمي. يجب أن تكون كل المستندات بصيغة JPG أو PNG أو TIFF.",
  "src": "https://www.zambiaimmigration.gov.zm/for-visitors/visa-requirements-by-purpose-of-visit/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Seychelles": {
  "time": "",
  "docs": [
   "مسح أو رفع صفحة صورة جواز السفر",
   "صورة المسافر",
   "بيانات الرحلة",
   "الإجابة على أسئلة الصحة والجمارك المطلوبة",
   "نسخة من تصريح إقامة ساري (للمقيمين غير المواطنين)",
   "سداد رسم التصريح"
  ],
  "note": "تصريح سفر إلكتروني (Travel Authorisation) حسب صفحة المتطلبات الرسمية.",
  "src": "https://seychelles.govtas.com/en/FAQ/30b8e2aa-7154-4927-9653-9f0d57f65ca4",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Angola": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل ونسخة من صفحة البيانات والصورة بصيغة JPEG بحد أقصى 70 كيلوبايت",
   "صورة شخصية بخلفية بيضاء بعرض 381-571 بكسل وارتفاع 496-744 بكسل بصيغة JPEG بحد أقصى 200 كيلوبايت",
   "شهادة تطعيم دولية سارية",
   "رسم التأشيرة 36,600 كوانزا يُدفع نقدًا عند الحدود"
  ],
  "note": "متطلبات تأشيرة السياحة الرسمية (المرسوم الرئاسي 189/23).",
  "src": "https://www.sme.gov.ao/ao/perguntas-frequentes/evisa-english-version/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Kenya": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل وبه صفحة فارغة واحدة على الأقل",
   "صورة شخصية (سيلفي أو صورة بمواصفات الجواز)",
   "بيانات التواصل: بريد إلكتروني ورقم هاتف",
   "وسيلة دفع: بطاقة ائتمان أو خصم"
  ],
  "note": "المطلوب حسب صفحة كيف تقدم الرسمية. رسم ETA القياسي 30 دولارًا لدخول واحد، والسعر المعروض يشمل الرسوم وخدمتنا.",
  "src": "https://evisa.go.ke/how-to-apply",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Sri Lanka": {
  "time": "",
  "docs": [
   "جواز سفر ساري 6 أشهر على الأقل من تاريخ الوصول",
   "أموال كافية لتغطية نفقات الإقامة"
  ],
  "note": "هذه متطلبات منفذ الوصول حسب الجهة الرسمية لتصريح السفر الإلكتروني. التصريح صالح 30 يومًا من الوصول وقابل للتمديد حتى 6 أشهر، ويجب حمل نسخة من الموافقة.",
  "src": "https://www.eta.gov.lk/slvisa/visainfo/apply.jsp?locale=en_US",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "bank",
    "كشف حساب بنكي",
    false,
    "Bank statement"
   ]
  ]
 },
 "Tanzania": {
  "time": "",
  "docs": [
   "نسخة من صفحة بيانات جواز السفر ساري 6 أشهر على الأقل وبه صفحة تأشيرة فارغة واحدة على الأقل",
   "صورة شخصية ملونة بخلفية سادة، لا تزيد عن 45×35 مم، بصيغة JPG وحجم لا يزيد عن 500 كيلوبايت",
   "سداد رسم التأشيرة"
  ],
  "note": "تأشيرة الدخول الواحد للسياحة (Ordinary Visa) حسب دليل التأشيرات الرسمي. يجب إظهار تذكرة العودة عند الوصول.",
  "src": "https://visa.immigration.go.tz/guidelines",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Uzbekistan": {
  "time": "",
  "docs": [
   "صورة شخصية بمواصفات ICAO DOC9303",
   "نسخة واضحة من صفحة بيانات جواز السفر بحجم لا يزيد عن 500 كيلوبايت",
   "بطاقة Visa لسداد الرسم القنصلي 20 دولارًا"
  ],
  "note": "التأشيرة الإلكترونية تُرسل PDF على البريد ويجب تقديمها مطبوعة أو إلكترونيًا عند الحدود مع جواز السفر المطابق للبيانات.",
  "src": "https://e-visa.gov.uz/what-you-need-to-know",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Uganda": {
  "time": "",
  "docs": [
   "نسخة من صفحة بيانات جواز السفر ساري 6 أشهر على الأقل",
   "صورة شخصية حديثة بمواصفات جواز السفر (خلال آخر 6 أشهر)"
  ],
  "note": "تأشيرة سياحة دخول واحد حتى 3 أشهر. الموافقة صالحة 90 يومًا من الإصدار ويجب السفر خلالها.",
  "src": "https://immigration.go.ug/services/tourist-visa",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Passport photo (bio page)"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Serbia": {
  "time": "30 يوم",
  "docs": [
   "كشف حساب بنكي ٦ شهور",
   "جواز سفر ساري",
   "إثبات وظيفة",
   "تأمين طبي",
   "صورة شخصية"
  ],
  "note": "تأشيرة سياحية فقط، والعمل غير مسموح بها. الموافقة أو الرفض قرار السفارة وحدها، ولا يوجد أي ضمان للحصول على التأشيرة.",
  "src": ""
 },
 "Armenia": {
  "time": "معالجة الطلب عادة 3 أيام عمل (النظام الرسمي)",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر",
   "صورة شخصية حديثة بخلفية بيضاء",
   "تأمين طبي للسفر",
   "كشف حساب بنكي"
  ],
  "docs_en": [
   "Colour copy of the passport bio page",
   "Recent personal photo on a white background",
   "Travel medical insurance",
   "Bank statement"
  ],
  "note": "عليك: جواز السفر والصورة والتأمين الطبي وكشف الحساب البنكي. علينا: حجز الطيران وإثبات الإقامة. تتطلب أرمينيا للمصريين شروطًا خاصة وقد تطلب مستندات إضافية قبل القرار.",
  "cond_ar": "التأشيرة مطلوبة مسبقًا. مصر ليست على قائمة الدول التي لا تُمنح لها التأشيرة إلا بدعوة، فالتقديم مباشر عبر نظام التأشيرة الإلكترونية الرسمي بلا دعوة. تُمنح التأشيرة لمدة تصل إلى 120 يومًا ويمكن تمديدها 60 يومًا أخرى. القرار يعود لجهة الإصدار وقد تطلب مستندات إضافية.",
  "cond_en": "A visa is required in advance. Egypt is not on the list of countries that can only obtain a visitor visa with an invitation, so the application goes directly through the official e-visa system with no invitation. A visa is issued for up to 120 days and can be extended by another 60. The issuing authority decides and may ask for further documents.",
  "src": "https://www.mfa.am/en/visa/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Colour copy of the passport bio page"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ],
   [
    "insurance",
    "تأمين طبي للسفر",
    true,
    "Travel medical insurance"
   ],
   [
    "bank",
    "كشف حساب بنكي",
    true,
    "Bank statement"
   ]
  ]
 },
 "Moldova": {
  "time": "فحص الطلب حتى 10 أيام تقويمية وقد يمتد إلى 20 يومًا",
  "docs": [
   "جواز سفر ساري",
   "صورة شخصية حديثة",
   "تأمين طبي للسفر يغطي كامل مدة الإقامة",
   "كشف حساب بنكي (لا يقل عن 30 يورو يوميًا وبحد أدنى 300 يورو)"
  ],
  "note": "الرسوم القنصلية الرسمية لتأشيرة الإقامة القصيرة (C) هي 60 يورو، وهي مشمولة في السعر الإجمالي المعروض أعلاه، ولا يُدفع أي مبلغ آخر.",
  "src": "https://www.mfa.gov.md/en/content/types-visas-requirements"
 },
 "Georgia": {
  "time": "لا يقل عن 5 أيام عمل لاتخاذ القرار",
  "docs": [
   "جواز سفر ساري 3 أشهر بعد انتهاء التأشيرة وبه صفحتان فارغتان",
   "صورة شخصية خلال آخر 6 أشهر",
   "بطاقة فيزا أو ماستر للدفع"
  ],
  "note": "الرسوم 20 دولارًا + 2% رسوم بوابة الدفع. التقديم بالإنجليزية.",
  "src": "https://www.evisa.gov.ge/GeoVisa/en/Home/FAQ"
 },
 "Azerbaijan": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ثلاثة أشهر على الأقل بعد انتهاء التأشيرة",
   "صورة شخصية حديثة بخلفية بيضاء",
   "كشف حساب بنكي حديث",
   "تأمين طبي للسفر"
  ],
  "docs_en": [
   "Colour copy of the passport bio page, valid at least three months beyond the visa's expiry",
   "Recent personal photo on a white background",
   "Recent bank statement",
   "Travel medical insurance"
  ],
  "note": "الرسم الرسمي 20 دولارًا + 9 دولارات رسوم خدمة. لم نتأكد بعد أن جواز المصريين مؤهل للتأشيرة الإلكترونية، لذلك لا يظهر سعر وتُؤكد الأهلية قبل الدفع.",
  "cond_ar": "المصريون غير مشمولين بقائمة الجنسيات المؤهلة للتأشيرة الإلكترونية الأذربيجانية، والقائمة الرسمية لا تضم مصر. لذلك تُطلب التأشيرة من السفارة قبل السفر، ونؤكد المستندات والرسوم قبل الدفع. جواز السفر يجب أن يبقى ساريًا ثلاثة أشهر على الأقل بعد انتهاء التأشيرة.",
  "cond_en": "Egypt is not on Azerbaijan's official list of nationalities eligible for the e-visa. The visa is therefore obtained from the embassy before travel, and we confirm the documents and the fee before payment. The passport must stay valid for at least three months beyond the visa's expiry.",
  "src": "https://evisa.gov.az/countries",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Colour copy of the passport bio page, valid at least three months beyond the visa's expiry"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ],
   [
    "bank",
    "كشف حساب بنكي حديث",
    false,
    "Recent bank statement"
   ],
   [
    "insurance",
    "تأمين طبي للسفر",
    false,
    "Travel medical insurance"
   ]
  ]
 },
 "Bhutan": {
  "time": "",
  "docs": [],
  "note_en": "Official visa fee: USD 40 per person, non-refundable. The Sustainable Development Fee (SDF) is compulsory and separate and is paid by the traveller: USD 100 per person per night (valid until 31 August 2027), under the official terms. The price shown covers the visa fee and our service only.",
  "note": "رسوم التأشيرة الرسمية 40 دولارًا للشخص (غير قابلة للاسترداد). رسوم التنمية المستدامة (SDF) إلزامية ومنفصلة ويدفعها المسافر: 200 دولار للشخص في الليلة، وبخصم 50% للمدفوعين بالدولار الأمريكي تصبح 100 دولار للشخص في الليلة (ساري حتى 31 أغسطس 2027)، حسب الجهة الرسمية. السعر المعروض يشمل رسوم التأشيرة وخدمتنا فقط.",
  "src": "https://www.visit.doi.gov.bt/help/faq"
 },
 "Montenegro": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر",
   "صورة شخصية 3.5×4.5 سم",
   "كشف حساب بنكي لآخر ثلاثة أشهر",
   "إثبات العمل أو الدراسة أو المعاش باللغة الإنجليزية",
   "لأصحاب الأعمال: سجل تجاري وبطاقة ضريبية مترجمان ترجمة معتمدة"
  ],
  "docs_en": [
   "Colour copy of the passport bio page",
   "Personal photo 3.5 x 4.5 cm",
   "Bank statement for the last three months",
   "Proof of employment, study or pension in English",
   "Business owners: commercial register and tax card with certified translation"
  ],
  "note": "نؤكد متطلبات مونتينيجرو لحالتك قبل الدفع.",
  "cond_ar": "المصريون يحتاجون تأشيرة مسبقًا من البعثات الدبلوماسية لمونتينيجرو، أو من سفارة صربيا في القاهرة عند تعذر الوصول إلى بعثة مونتينيجرو. الاستثناء: من يحمل تأشيرة سارية من شنغن أو الولايات المتحدة أو بريطانيا أو أيرلندا، أو إقامة سارية في تلك الدول، يدخل ويبقى حتى 30 يومًا بشرط ألا تقل صلاحية التأشيرة عن مدة الإقامة. الإعفاء الجماعي برحلات الشارتر المنظمة انتهى في أكتوبر 2025.",
  "cond_en": "Egyptians need a visa in advance from a Montenegrin diplomatic or consular post, or from the Serbian embassy in Cairo where no Montenegrin mission is reachable. The exception: holders of a valid Schengen, US, UK or Irish visa or residence permit may enter and stay up to 30 days, provided the visa does not expire before the stay ends. The organised charter-group exemption ended in October 2025.",
  "src": "https://www.gov.me/en/diplomatic-missions/embassies-and-consulates-of-montenegro/egypt",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Colour copy of the passport bio page"
   ],
   [
    "photo",
    "صورة شخصية 3.5×4.5 سم",
    true,
    "Personal photo 3.5 x 4.5 cm"
   ],
   [
    "bank",
    "كشف حساب بنكي لآخر 3 أشهر",
    true,
    "Bank statement for the last three months"
   ],
   [
    "employment",
    "إثبات العمل أو الدراسة أو المعاش",
    true,
    "Proof of employment, study or pension in English"
   ],
   [
    "insurance",
    true
   ]
  ]
 },
 "Cambodia": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل",
   "صورة شخصية حديثة بخلفية بيضاء"
  ],
  "docs_en": [
   "Colour copy of the passport bio page, valid at least six months",
   "Recent personal photo on a white background"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية قبل السفر أو تأشيرة عند الوصول، والإقامة السياحية 30 يومًا. القائمة التفصيلية للمستندات تُؤكد من الجهة الرسمية عند التقديم، والمذكور أدناه ما يتقدم به العميل في كل الأحوال.",
  "cond_en": "An e-visa before travel or a visa on arrival, with a 30-day tourist stay. The detailed document list is confirmed with the official authority at application; what is listed below is what the client provides in every case.",
  "src": "https://www.evisa.gov.kh/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Colour copy of the passport bio page, valid at least six months"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ]
  ]
 },
 "Cameroon": {
  "time": "",
  "docs": [
   "صورة ملوّنة ممسوحة لصفحة بيانات جواز السفر، ساري",
   "صورة شخصية حديثة بخلفية بيضاء",
   "كشف حساب بنكي حديث",
   "خطاب من جهة العمل يوضح الغرض من الرحلة (لرحلات العمل)"
  ],
  "docs_en": [
   "Scanned colour copy of the passport bio page; the passport must be valid",
   "Recent personal photo on a white background",
   "Recent bank statement",
   "Employer letter stating the purpose of the trip (business travel)"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية تُطلب قبل السفر ولا تُمنح عند الوصول. التأشيرة قصيرة الإقامة سارية ستة أشهر، وتُرفع المستندات ممسوحة قبل الدفع، والرسوم غير قابلة للاسترداد. المستندات الداعمة الإضافية تُحدد حسب الغرض من الرحلة عند التقديم.",
  "cond_en": "An e-visa applied for before travel; it is not issued on arrival. The short-stay visa is valid for six months, the documents are uploaded as scans before payment, and the fee is non-refundable. Any additional supporting documents depend on the purpose of the trip and are set at application.",
  "src": "https://www.diplocam.cm/e-visa/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Scanned colour copy of the passport bio page; the passport must be valid"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ],
   [
    "bank",
    "كشف حساب بنكي حديث",
    false,
    "Recent bank statement"
   ],
   [
    "employment",
    "خطاب من جهة العمل (لرحلات العمل)",
    false,
    "Employer letter stating the purpose of the trip (business travel)"
   ]
  ]
 },
 "Democratic Republic of the Congo": {
  "time": "المعالجة عادة 72 ساعة من استلام الطلب",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر",
   "صورة شخصية حديثة بخلفية بيضاء",
   "كشف حساب بنكي حديث",
   "خطاب من جهة العمل يوضح الغرض من الرحلة (لرحلات العمل)"
  ],
  "docs_en": [
   "Colour copy of the passport bio page",
   "Recent personal photo on a white background",
   "Recent bank statement",
   "Employer letter stating the purpose of the trip (business travel)"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية تُطلب قبل السفر. تُستخدم خلال ثلاثة أشهر من الإصدار، ويُمنح عند الوصول تصريح إقامة بالمطار لمدة سبعة أيام قابل للتمديد، ويُدفع رسمه عند الحدود. التأشيرة متاحة لمن لا يوجد لبلده تمثيل دبلوماسي للكونغو، ولرحلات العمل والسياحة. المعالجة عادة 72 ساعة، والرسوم غير قابلة للاسترداد.",
  "cond_en": "An e-visa applied for before travel. It must be used within three months of issue, and on arrival the airport visa is granted for seven days, extendable, with its own fee paid at the border. It is open to nationals of countries without a Congolese mission, and to business and tourism trips. Processing is usually 72 hours and the fee is non-refundable.",
  "src": "https://evisa.gouv.cd/helps/faqs",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Colour copy of the passport bio page"
   ],
   [
    "photo",
    "صورة شخصية حديثة بخلفية بيضاء",
    true,
    "Recent personal photo on a white background"
   ],
   [
    "bank",
    "كشف حساب بنكي حديث",
    false,
    "Recent bank statement"
   ],
   [
    "employment",
    "خطاب من جهة العمل (لرحلات العمل)",
    false,
    "Employer letter stating the purpose of the trip (business travel)"
   ]
  ]
 },
 "Morocco": {
  "time": "24 ساعة للتأشيرة المستعجلة و72 ساعة للعادية (أيام عمل)",
  "docs": [
   "صورة شخصية ملونة حديثة 35×45 مم وفق معايير ICAO ملتقطة خلال آخر ستة أشهر",
   "صورة ملوّنة واضحة لصفحة بيانات الجواز وصفحة الصلاحية، جواز عادي فقط",
   "كشف حساب بنكي حديث",
   "تأمين يشمل الإعادة الصحية",
   "لرحلات العمل: خطاب يوضح الغرض من الرحلة"
  ],
  "docs_en": [
   "Recent colour photo 35 x 45 mm to ICAO standards, taken within the last six months",
   "Clear colour copy of the passport identity and validity pages, ordinary passport only",
   "Recent bank statement",
   "Insurance covering health repatriation",
   "Business trips: a letter stating the purpose of the trip"
  ],
  "note": "",
  "cond_ar": "المصري المقيم في مصر غير مشمول بالتأشيرة الإلكترونية المغربية: القائمة الرسمية تشمل جنسيات محددة، والمقيمين في دول بعينها، وحاملي تأشيرة غير إلكترونية متعددة الدخول من دول محددة. لذلك يقدم المصري من سفارة المغرب في القاهرة. التأشيرة الإلكترونية، حيث تنطبق، سارية 180 يومًا بدخول واحد وإقامة لا تتجاوز 30 يومًا، للسياحة أو العمل، والجواز العادي فقط مقبول. عند الوصول يُطلب إثبات مالي لا يقل عن 70 يورو للفرد في اليوم وتأمين يشمل الإعادة الصحية.",
  "cond_en": "An Egyptian resident in Egypt is not covered by Morocco's e-visa: the official scheme covers listed nationalities, residents of listed countries, and holders of a multiple-entry non-electronic visa from listed countries. An Egyptian therefore applies at the Moroccan embassy in Cairo. Where the e-visa does apply, it is valid 180 days, single entry, with a stay not exceeding 30 days, for tourism or business, and only ordinary passports are accepted. At the border, proof of funds of at least EUR 70 per person per day and insurance covering health repatriation are required.",
  "src": "https://www.acces-maroc.ma/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات والصلاحية)",
    true,
    "Recent colour photo 35 x 45 mm to ICAO standards, taken within the last six months"
   ],
   [
    "photo",
    "صورة شخصية 35×45 مم",
    true,
    "Clear colour copy of the passport identity and validity pages, ordinary passport only"
   ],
   [
    "bank",
    "كشف حساب بنكي حديث",
    true,
    "Recent bank statement"
   ],
   [
    "insurance",
    "تأمين يشمل الإعادة الصحية",
    false,
    "Insurance covering health repatriation"
   ],
   [
    "employment",
    "خطاب الغرض من الرحلة (لرحلات العمل)",
    false,
    "Business trips: a letter stating the purpose of the trip"
   ]
  ]
 },
 "Nigeria": {
  "time": "",
  "docs": [
   "صورة ملوّنة لصفحة بيانات جواز السفر، ساري ستة أشهر على الأقل وفيه صفحات فارغة",
   "صورة شخصية حديثة بحجم صورة الجواز",
   "كشف حساب بنكي لآخر 30 إلى 180 يومًا حسب نوع التأشيرة",
   "لرحلات العمل: خطاب دعوة من الشركة وشهادة تسجيل الشركة",
   "لمن هم دون 18 سنة: شهادة الميلاد وخطاب موافقة الوالدين"
  ],
  "docs_en": [
   "Colour copy of the passport bio page, valid at least six months with blank pages",
   "Recent passport-size personal photo",
   "Bank statement covering 30 to 180 days depending on the visa category",
   "Business travel: invitation letter and the company's registration certificate",
   "Under 18: birth certificate and parental consent letter"
  ],
  "note": "",
  "cond_ar": "تأشيرة إلكترونية تُطلب قبل السفر ولا تُمنح عند الوصول. جواز السفر يجب أن يكون ساريًا ستة أشهر على الأقل وفيه صفحات فارغة. المعالجة والمدة حسب نوع التأشيرة، وقد تطلب الجهة مستندات إضافية بحسب الغرض من الرحلة.",
  "cond_en": "An e-visa applied for before travel; it is not issued on arrival. The passport must be valid for at least six months with blank pages. Processing and validity depend on the visa category, and the authority may ask for further documents according to the purpose of the trip.",
  "src": "https://immigration.gov.ng/",
  "form": [
   [
    "passport",
    "صورة الجواز (صفحة البيانات)",
    true,
    "Colour copy of the passport bio page, valid at least six months with blank pages"
   ],
   [
    "photo",
    "صورة شخصية حديثة",
    true,
    "Recent passport-size personal photo"
   ],
   [
    "bank",
    "كشف حساب بنكي",
    true,
    "Bank statement covering 30 to 180 days depending on the visa category"
   ],
   [
    "employment",
    "خطاب دعوة وشهادة تسجيل الشركة (لرحلات العمل)",
    false,
    "Business travel: invitation letter and the company's registration certificate"
   ],
   [
    "birth",
    "شهادة الميلاد وموافقة الوالدين (لمن هم دون 18)",
    false,
    "Under 18: birth certificate and parental consent letter"
   ]
  ]
 }
};;
window.keConfirm = () => confirm(LANG === 'en' ? "Egyptians are exempt from the Kenya eTA for stays up to 60 days. Continue only if you will stay longer than 60 days. Continue?" : "المصريون معفون من تصريح السفر الإلكتروني لكينيا للإقامة حتى 60 يومًا. تابع فقط إذا كنت ستقيم أكثر من 60 يومًا. هل تريد المتابعة؟");
const stripUrl = x => String(x == null ? '' : x).replace(/https?:\/\/\S+/g, '').replace(/[ \t]{2,}/g, ' ').replace(/\s+([.,،])/g, '$1').trim();
function moldovaCard(p) {
  return `<div class="card" style="border:1.5px solid #0B4F3F;background:#fff">
    <div class="drow">${flagImg('md')}<div class="info"><div class="dname">${LANG === 'en' && p.title_en ? p.title_en : p.title}</div><div class="muted">${LANG === 'en' && p.sub_en ? p.sub_en : p.sub}</div></div></div>
    <div class="orow" style="margin-top:10px"><div><div class="price">${priceText(p)}</div></div><a class="sbtn" href="#/apply/${p.id}">${LANG === 'en' ? 'Apply now' : 'قدم الآن'}</a></div></div>`;
}
function vDest(en) { if (en === 'Egypt') return vVisas();
  if (en === 'Moldova') {
    return `${topbar(LANG === 'en' ? 'Moldova visa' : 'تأشيرة مولدوفا', LANG === 'en' ? 'Two ways to apply' : 'طريقتان للتقديم')}<div class="screen"><div class="note">${LANG === 'en' ? 'Choose the option that fits you. The price shown is the whole price.' : 'اختر الطريقة المناسبة لك. السعر المعروض هو السعر الكامل.'}</div>${moldovaCard(ALB.md130)}${moldovaCard(ALB.md400)}</div>${nav('visas')}`;
  }
  if (en === 'Iraq') return vVisas();
  const ncat = natCat(en);
  const _rl = (STATS && STATS.lists && STATS.lists[state.nat]) || {};
  if (!ncat && (_rl.req || []).some(r => r[0] === en)) return vVisas();
  if (ncat === 'req' && totalOf(en) == null && !DEST_PRICE[en]) {
    const inf3 = destInfo(en), ttl3 = 'تأشيرة ' + inf3.ar;
    return `${topbar(ttl3, 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(inf3.cc)}<h2>${esc(ttl3)}</h2></div>
    <div class="pricebox"><span>${LANG === 'en' ? 'Applied for at the embassy' : 'تُطلب من السفارة'}</span><b>${LANG === 'en' ? 'Price confirmed before payment' : 'السعر يُؤكَّد قبل الدفع'}</b></div>
    <div class="note">${LANG === 'en' ? 'This visa is applied for at the embassy for your nationality. We can help with an official invitation where one is available, and we confirm the requirements and the price before anything is paid.' : 'تُطلب هذه التأشيرة من السفارة لجنسيتك. نستطيع مساعدتك بدعوة رسمية إن كانت متاحة، ونؤكد المتطلبات والسعر قبل أي دفع.'}</div></div>
  <div class="card"><div class="small">${LANG === 'en' ? 'The airline and the border officer confirm the conditions at travel time.' : 'الشروط تُؤكدها شركة الطيران وضابط الحدود وقت السفر.'}</div></div>
  </div>${nav('visas')}`;
  }
  if (ncat === 'free' || ncat === 'voa') {
    const inf2 = destInfo(en), ttl = 'تأشيرة ' + inf2.ar;
    const msg = ncat === 'free'
      ? (LANG === 'en' ? 'Visa-free for your nationality. No visa fee and no application through us.' + (en === 'Kenya' ? ' The exemption covers stays up to 60 days; a longer stay needs the eTA. Since 5 October 2026 inbound travellers also need travel health insurance.' : '') : 'الإعفاء من التأشيرة يشمل جنسيتك: لا توجد رسوم تأشيرة ولا تقديم من خلالنا.' + (en === 'Kenya' ? ' الإعفاء يشمل الإقامة حتى 60 يومًا، ومن يبقى مدة أطول يحتاج تصريح eTA. ومنذ 5 أكتوبر 2026 يُشترط تأمين صحي للسفر عند الدخول.' : ''))
      : (LANG === 'en' ? 'Visa on arrival for your nationality. It is issued at the border; no application through us.' : 'تأشيرة عند الوصول لجنسيتك، تُستخرج عند الوصول، ولا يوجد تقديم من خلالنا.');
    return `${topbar(ttl, 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(inf2.cc)}<h2>${esc(ttl)}</h2></div>
    <div class="pricebox"><span>${ncat === 'free' ? (LANG === 'en' ? 'Visa-free' : 'بدون تأشيرة') : (LANG === 'en' ? 'Visa on arrival' : 'تأشيرة عند الوصول')}</span><b>${LANG === 'en' ? 'No fee' : 'بدون رسوم'}</b></div>
    <div class="note">${msg}</div></div>
  <div class="card"><div class="small">${LANG === 'en' ? 'The airline and the border officer confirm the conditions at travel time.' : 'الشروط تُؤكدها شركة الطيران وضابط الحدود وقت السفر.'}</div></div>
  </div>${nav('visas')}`;
  }
  const dDocs = (DETAILS[en] && LANG === 'en' && Array.isArray(DETAILS[en].docs_en)) ? DETAILS[en].docs_en : (DETAILS[en] && Array.isArray(DETAILS[en].docs) ? DETAILS[en].docs : []);
  const d = destList().find(x => x.en === en) || { en, st: 'تأشيرة إلكترونية', stay: '' };
  const info = destInfo(en), t = (totalOf(en) != null ? totalOf(en) : (DEST_PRICE[en] ? 1 : null)), ke = en === 'Kenya' && state.nat === 'مصري';
  const tlist = tiersOf(en);
  const selT = tlist ? ((draft.en === en && draft.data.tier) ? (tlist.find(x => x.k === draft.data.tier) || defTier(en) || tlist[0]) : (defTier(en) || tlist[0])) : null;
  const shownPrice = selT ? ('$' + (selT.usd + MARGIN)) : (destPriceTxt(en) || priceStr(en));
  return `${topbar(en === 'Malaysia' ? (LANG === 'en' ? 'Malaysia Entry Permit' : 'تصريح دخول ماليزيا') : 'تأشيرة ' + esc(info.ar), 'المتطلبات حسب الجنسية')}
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>تأشيرة ${esc(info.ar)}</h2></div>

    ${ke ? `<div class="note" style="border:2px solid #C9A961;background:#F6F0E1;color:#0A3D31;font-weight:700;margin-bottom:10px">${"المصري لا يحتاج تصريح eTA لكينيا حتى 60 يومًا"}</div>` : ''}${t != null ? `<div class="pricebox"><span>${en === 'Brazil' ? (LANG === 'en' ? 'Application (file submission) fee + embassy fee of about USD 80 paid separately' : 'رسوم تقديم الملف (application) + رسوم سفارة حوالي 80 دولارًا منفصلة') : ke ? "للإقامة أكثر من 60 يومًا فقط، شامل كل الرسوم" : 'شامل كل الرسوم'}</span><b>${shownPrice}</b></div>${en === 'Brazil' ? '' : RETAIL_EGP[en] != null ? '' : fx(shownPrice)}${en === 'Brazil' ? '' : RETAIL_EGP[en] != null ? usdEq(RETAIL_EGP[en]) : (RETAIL_EGP_FROM[en] != null ? usdEq(RETAIL_EGP_FROM[en]) : '')}${RETAIL_EUR[en] != null ? `<div class="fxn" style="font-size:10.5px;color:#6B7F76;font-weight:400;margin-top:2px;line-height:1.5">${curLine({ eur: RETAIL_EUR[en] }) || (LANG === 'en' ? 'Or the equivalent in your currency at today\'s rate' : 'أو ما يعادلها بعملة بلدك بسعر الصرف المعلن')}</div>` : ''}` : en === 'Bahrain' ? '' : (ZERO_FEE[en] && ZERO_FEE[en].includes(state.nat) ? `<div class="pricebox"><span>${LANG === 'en' ? 'No visa fee applies for your nationality' : 'لا توجد رسوم تأشيرة لهذه الجنسية'}</span></div>` : `<div class="pricebox"><span>${noPriceTxt()}</span></div>`)}</div>
    ${tlist ? `<div class="card"><div class="sec-title" style="margin-top:0">${LANG === 'en' ? 'Visa duration' : 'مدة التأشيرة'}</div>${tlist.map(x => `<button type="button" data-tier="${x.k}" data-dest="${esc(en)}" style="display:flex;justify-content:space-between;align-items:center;width:100%;padding:12px 14px;margin:7px 0;border-radius:12px;border:2px solid ${selT && selT.k === x.k ? '#C9A961' : '#E3EFE8'};background:${selT && selT.k === x.k ? '#F6F0E1' : '#fff'};font:inherit;font-weight:700;color:#0A3D31;cursor:pointer"><span>${esc(tierName(x))}</span><span style="color:#0B4F3F">$${x.usd + MARGIN}</span></button>`).join('')}</div>` : ''}
    ${en === 'Bahrain' ? bahrainCard(1) : ''}
    ${DETAILS[en] && (DETAILS[en].cond_ar || DETAILS[en].cond_en) ? `<div class="note">${esc(stripUrl(LANG === 'en' ? (DETAILS[en].cond_en || DETAILS[en].cond_ar) : (DETAILS[en].cond_ar || DETAILS[en].cond_en)))}</div>` : ''}
    ${DETAILS[en] && !dDocs.length && !['Bhutan','Mauritania','Ghana'].includes(en) ? '' : DETAILS[en] ? `<div class="card"><div class="sec-title" style="margin-top:0">المستندات</div>${dDocs.length ? `<ul class="list">${dDocs.map(x => `<li>${esc(stripUrl(x))}</li>`).join('')}</ul>` : ''}${['Bhutan','Mauritania','Ghana'].includes(en) ? `<div class="small">${esc(stripUrl((LANG === 'en' && DETAILS[en].note_en) ? DETAILS[en].note_en : DETAILS[en].note))}</div>` : ''}</div>` : `<div class="card"><div class="sec-title" style="margin-top:0">المستندات</div><ul class="list"><li>صورة جواز السفر (صفحة البيانات)</li><li>صورة شخصية حديثة بخلفية بيضاء</li></ul><div class="small">قد تُطلب مستندات إضافية حسب الوجهة، وسنبلغك بها بعد مراجعة طلبك.</div></div>`}
    ${['Singapore','Philippines','Thailand'].includes(en) ? `<div class="note">${en === 'Singapore' ? (LANG==='en'?'Filed through an authorised visa agent. Processing: 3-5 working days.':'يتم التقديم من خلال وكيل تأشيرات معتمد. المعالجة: 3-5 أيام عمل.') : en === 'Philippines' ? (LANG==='en'?'E-visa for Egyptian and Sudanese nationals through the Cairo mission, including permanent residents in Egypt. Other nationalities retain their current route. Single entry. Processing: 7-12 working days.':'تأشيرة إلكترونية للمصريين والسودانيين من خلال بعثة القاهرة، بما في ذلك المقيمون إقامة دائمة في مصر. باقي الجنسيات حسب مسارها الحالي. دخول واحد. المعالجة: 7-12 يوم عمل.') : (LANG==='en'?'Single-entry tourist e-visa, stay up to 60 days. Available through Cairo to Egyptian, Sudanese, Djibouti and Eritrean nationals, and other nationalities holding Egyptian residency. Proof of Egyptian residency is required for other nationalities.':'تأشيرة سياحية إلكترونية لدخول واحد وإقامة حتى 60 يومًا. متاحة من خلال القاهرة للمصريين والسودانيين وجيبوتي وإريتريا، وللجنسيات الأخرى الحاملة لإقامة مصرية. إثبات الإقامة المصرية مطلوب للجنسيات الأخرى.')}</div>` : ''}
    ${en === 'Turkey' && state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${en === 'Morocco' ? `<div class="note">${LANG === 'en' ? "The Morocco e-visa is open only to a fixed list of nationalities, and to residents holding a valid residence permit in the EU, USA, Canada, UK, Japan, Norway, New Zealand, UAE or Switzerland. An Egyptian resident in Egypt applies at the Moroccan embassy in Cairo. A trade-fair registration opens the event e-visa track (fee shown at payment)." : "التأشيرة الإلكترونية للمغرب متاحة لقائمة جنسيات محددة فقط، وللمقيمين إقامة سارية في الاتحاد الأوروبي أو أمريكا أو كندا أو بريطانيا أو اليابان أو النرويج أو نيوزيلندا أو الإمارات أو سويسرا. المصري المقيم في مصر يقدم من سفارة المغرب في القاهرة. تسجيلك في معرض تجاري يفتح لك مسار تأشيرة المعرض الإلكترونية (الرسوم تظهر عند الدفع)."}</div>` : ''}
    ${d.stay ? `<div class="stayline" style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin:12px 0 16px;padding:10px 14px;border-radius:12px;background:#F1F6F2;border:1px solid #DDE9E1;font-size:12.5px;font-weight:700;color:#0A3D31"><span>${LANG === 'en' ? 'Length of stay' : 'مدة الإقامة'}</span><span>${LANG === 'en' ? esc(d.stay_en || d.stayEn || d.stay) : esc(d.stay)}</span></div>` : ''}
    ${en === 'Serbia' ? `<div class="note">${LANG === 'en' ? 'Tourist visa only; work is not permitted. Approval or refusal is the embassy\'s decision alone, with no guarantee of a visa.' : 'تأشيرة سياحية فقط، والعمل غير مسموح بها. الموافقة أو الرفض قرار السفارة وحدها، ولا يوجد أي ضمان للحصول على التأشيرة.'}</div>` : ''}
    ${en === 'Bahrain' ? '' : `<a class="bigbtn" href="#/apply/dest/${encodeURIComponent(en)}"${ke ? ' onclick="return window.keConfirm()"' : ''}>${ke ? "قدم الآن (لأكثر من 60 يومًا فقط)" : 'قدم الآن'}</a>`}
  </div>${nav('visas')}`;
}

/* ----- EU embassy appointments ----- */
const EU_C = [['ألمانيا', 'Germany'], ['فرنسا', 'France'], ['إيطاليا', 'Italy'], ['إسبانيا', 'Spain'], ['هولندا', 'Netherlands'], ['اليونان', 'Greece'], ['النمسا', 'Austria'], ['بلجيكا', 'Belgium'], ['سويسرا', 'Switzerland'], ['السويد', 'Sweden'], ['الدنمارك', 'Denmark'], ['النرويج', 'Norway'], ['فنلندا', 'Finland'], ['بولندا', 'Poland'], ['التشيك', 'Czechia'], ['المجر', 'Hungary'], ['البرتغال', 'Portugal'], ['رومانيا', 'Romania'], ['بلغاريا', 'Bulgaria'], ['كرواتيا', 'Croatia'], ['سلوفاكيا', 'Slovakia'], ['سلوفينيا', 'Slovenia'], ['ليتوانيا', 'Lithuania'], ['لاتفيا', 'Latvia'], ['إستونيا', 'Estonia'], ['مالطا', 'Malta'], ['لوكسمبورج', 'Luxembourg'], ['أيسلندا', 'Iceland']];
function euMonths() { const out = [], d = new Date(); d.setDate(1); for (let i = 0; i < 18; i++) { out.push([d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), d.toLocaleDateString(LANG === 'en' ? 'en-US' : 'ar-EG', { month: 'long', year: 'numeric' })]); d.setMonth(d.getMonth() + 1); } return out; }
function vEU() {
  const tr = (a, e) => (LANG === 'en' ? e : a);
  delete draft.files.eupass;
  const mo = euMonths().map(([v, x]) => `<option value="${v}">${x}</option>`).join('');
  const em = EU_C.map(([a, e]) => `<option value="${a}">${tr(a, e)}</option>`).join('');
  return `${topbar(tr('حجز مواعيد الاتحاد الأوروبي', 'EU embassy appointments'), tr('مواعيد سفارات الشنجن فقط', 'Schengen embassy appointments only'))}
  <div class="screen"><div class="card" style="display:flex;justify-content:center">${euFlag(84)}</div>
  <form id="feu">
    <label class="f"><span>${tr('السفارة *', 'Embassy *')}</span><select class="in" name="embassy" required><option value="">${tr('اختر السفارة', 'Choose an embassy')}</option>${em}</select></label>
    <label class="f"><span>${tr('مكان الموعد *', 'Appointment city *')}</span><select class="in" name="city" required><option value="Cairo">${tr('القاهرة', 'Cairo')}</option><option value="Alexandria">${tr('الإسكندرية', 'Alexandria')}</option></select></label>
    <label class="f"><span>${tr('أقرب شهر مناسب لك *', 'Earliest month that suits you *')}</span><select class="in" name="mfrom" required>${mo}</select></label>
    <label class="f"><span>${tr('أبعد شهر مناسب لك *', 'Latest month that suits you *')}</span><select class="in" name="mto" required>${mo}</select></label>
    <label class="f"><span>${tr('نوع الموعد *', 'Appointment type *')}</span><select class="in" name="atype" required><option value="tourism">${tr('سياحة', 'Tourism')}</option><option value="business">${tr('بيزنس', 'Business')}</option><option value="family">${tr('عائلة', 'Family')}</option></select></label>
    <div class="upl"><div class="t"><span>${tr('صورة الجواز', 'Passport photo')}</span><span class="req">${tr('مطلوب', 'Required')}</span></div><input type="file" data-k="eupass" accept="image/*,application/pdf" multiple><div class="ok" id="ok-eupass">${(draft.files.eupass_list || (draft.files.eupass ? [draft.files.eupass] : [])).map((f, i) => '✓ ' + esc(f.name) + ' <button type="button" class="ghost" data-del="eupass:' + i + '" style="padding:2px 10px;margin:2px 0;color:#C62828;border-color:#C62828">' + (LANG === 'en' ? 'Delete' : 'حذف') + '</button>').join('<br>')}</div></div>
    <label class="f"><span>${tr('رقم الواتساب *', 'WhatsApp number *')}</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('البريد الإلكتروني *', 'Email *')}</span><input class="in ltr" name="email" type="email" required></label>
     
    <div class="note">${tr('يُحدَّد سعر حجز الموعد حسب الدولة ونوع التأشيرة والمواعيد المتاحة، ولا يوجد سعر ثابت لأي سفارة. أرسل طلبك وسنبلغك بالسعر والموعد المتاح على واتساب.', 'The appointment price depends on the country, the visa type and the appointments available. There is Price confirmed before payment per embassy. Send your request and we tell you the price and the available slot on WhatsApp.')}</div>
    <button class="bigbtn" type="submit" id="send">${tr('إرسال طلب الموعد', 'Submit appointment request')}</button></form></div>${nav('home')}`;
}

function minTravel() { const d = new Date(); const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function travelHint() { return LANG === 'en' ? 'Choose the full travel date: year, month and day.' : 'اختر تاريخ السفر كاملًا: السنة والشهر واليوم.'; }
/* ----- exhibition / conference invitations ----- */
const EXH_USD = 200;
function vExh() {
  const tr = (a, e) => (LANG === 'en' ? e : a);
  delete draft.files.exhpass;
  const mo = euMonths().map(([v, x]) => `<option value="${v}">${x}</option>`).join('');
  const grp = (lab, labEn, arr) => `<div style="margin:10px 0 4px;font-weight:800;color:#0A3D31">${LANG === 'en' ? labEn : lab}</div><div style="display:flex;flex-wrap:wrap;gap:6px">${arr.map(([a, e]) => `<button type="button" data-c="${a}" onclick="var f=this.form;f.country.value=this.dataset.c;f.querySelectorAll('[data-c]').forEach(b=>b.style.background='#fff');this.style.background='#DCEBE3';document.getElementById('exh-sel').textContent=this.dataset.c" style="border:1.5px solid #0B4F3F;background:#fff;border-radius:20px;padding:7px 12px;font-weight:700;cursor:pointer">${LANG === 'en' ? e : a}</button>`).join('')}</div>`;
  const opts = grp('دول الاتحاد الأوروبي', 'EU countries', [['النمسا', 'Austria'], ['بلجيكا', 'Belgium'], ['بلغاريا', 'Bulgaria'], ['كرواتيا', 'Croatia'], ['قبرص', 'Cyprus'], ['التشيك', 'Czechia'], ['الدنمارك', 'Denmark'], ['إستونيا', 'Estonia'], ['فنلندا', 'Finland'], ['فرنسا', 'France'], ['ألمانيا', 'Germany'], ['اليونان', 'Greece'], ['المجر', 'Hungary'], ['أيرلندا', 'Ireland'], ['إيطاليا', 'Italy'], ['لاتفيا', 'Latvia'], ['ليتوانيا', 'Lithuania'], ['لوكسمبورج', 'Luxembourg'], ['مالطا', 'Malta'], ['هولندا', 'Netherlands'], ['بولندا', 'Poland'], ['البرتغال', 'Portugal'], ['رومانيا', 'Romania'], ['سلوفاكيا', 'Slovakia'], ['سلوفينيا', 'Slovenia'], ['إسبانيا', 'Spain'], ['السويد', 'Sweden']]) +
    grp('كندا', 'Canada', [['كندا', 'Canada']]) + grp('أستراليا', 'Australia', [['أستراليا', 'Australia']]) +
    grp('دول البلقان', 'Balkans', [['ألبانيا', 'Albania'], ['البوسنة والهرسك', 'Bosnia and Herzegovina'], ['مقدونيا الشمالية', 'North Macedonia'], ['الجبل الأسود (مونتينيجرو)', 'Montenegro'], ['صربيا', 'Serbia']]) +
    grp('أمريكا الشمالية', 'North America', [['الولايات المتحدة', 'United States']]) +
    grp('أمريكا الجنوبية', 'South America', [['الأرجنتين', 'Argentina'], ['بوليفيا', 'Bolivia'], ['البرازيل', 'Brazil'], ['تشيلي', 'Chile'], ['كولومبيا', 'Colombia'], ['الإكوادور', 'Ecuador'], ['غيانا', 'Guyana'], ['باراجواي', 'Paraguay'], ['بيرو', 'Peru'], ['سورينام', 'Suriname'], ['أوروجواي', 'Uruguay'], ['فنزويلا', 'Venezuela']]);
  return `<style>#fexh .f{margin:8px 0}#fexh .in{padding:9px 10px}#fexh button[data-c]{padding:5px 10px!important;font-size:13px}.pricebox{padding:9px 12px}</style>${topbar(tr('دعوات معارض ومؤتمرات', 'Exhibition & conference invitations'), tr('الاتحاد الأوروبي وجميع دول العالم', 'EU and all countries worldwide'))}
  <div class="screen"><form id="fexh">
    <div class="f"><span>${tr('اضغط على الدولة المطلوبة *', 'Tap the country you want *')}</span><input type="hidden" name="country" required>${opts}<div class="note" style="margin-top:8px">${tr('الدولة المختارة: ', 'Selected country: ')}<b id="exh-sel">—</b></div></div>
    <label class="f"><span>${tr('نوع الدعوة *', 'Invitation type *')}</span><select class="in" name="etype" required><option value="معرض">${tr('معرض', 'Exhibition')}</option><option value="مؤتمر">${tr('مؤتمر', 'Conference')}</option></select></label>
    <label class="f"><span>${tr('نوع النشاط المطلوب *', 'Type of activity required *')}<small style="display:block;font-size:11px;font-weight:600;color:#6B7F76;margin-top:3px">${tr('مثال: تجاري، صناعي، زراعي، أو أي نشاط آخر', 'e.g. commercial, industrial, agricultural, or any other')}</small></span><input class="in" name="activity" required></label>
    <div class="upl"><div class="t"><span>${tr('صورة الجواز', 'Passport photo')}</span><span class="req">${tr('مطلوب', 'Required')}</span></div><input type="file" data-k="exhpass" accept="image/*,application/pdf" multiple><div class="ok" id="ok-exhpass">${(draft.files.exhpass_list || (draft.files.exhpass ? [draft.files.exhpass] : [])).map((f, i) => '✓ ' + esc(f.name) + ' <button type="button" class="ghost" data-del="exhpass:' + i + '" style="padding:2px 10px;margin:2px 0;color:#C62828;border-color:#C62828">' + (LANG === 'en' ? 'Delete' : 'حذف') + '</button>').join('<br>')}</div></div>
    <label class="f"><span>${tr('تاريخ بداية السفر / المعرض *', 'Start date *')}</span><input class="in ltr" name="travel_from" type="date" required min="${minTravel()}"></label><label class="f"><span>${tr('تاريخ نهاية الفترة (اختياري)', 'End date (optional)')}</span><input class="in ltr" name="travel_to" type="date" min="${minTravel()}"></label>
    <label class="f"><span>${tr('رقم الواتساب (تُرسل إليه الدعوة) *', 'WhatsApp number (the invitation is sent here) *')}</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX"></label>
    <label class="f"><span>${tr('البريد الإلكتروني (تُرسل إليه الدعوة) *', 'Email (the invitation is sent here) *')}</span><input class="in ltr" name="email" type="email" required></label>
     
    <div class="pricebox" style="margin-bottom:10px"><span>${tr('السعر', 'Price')}</span><b>${tr('يتأكد بعد التواصل', 'Confirmed after we contact you')}</b></div>${FXN}
    <div class="note">${tr('من 100 إلى 200 دولار حسب المعرض والدولة ومجال الشخص، والسعر النهائي يتأكد بعد التواصل قبل الدفع. لا تدفع أي مبلغ قبل تأكيد السعر النهائي.', 'USD 100 to 200 depending on the exhibition, country and your field; the final price is confirmed after we contact you, before payment. Do not pay anything before the final price is confirmed.')}</div>
    <button class="bigbtn" type="submit" id="send">${tr('اطلب الدعوة الآن', 'Request the invitation now')}</button></form></div>${nav('home')}`;
}

async function readMrz(bmp, w, h) { let worker; const dl = Date.now() + 18000; const race = p => Promise.race([p, new Promise((_, rj) => setTimeout(() => rj(new Error('mrz-timeout')), Math.max(1, dl - Date.now())))]); const valF = ch => ch === '<' ? 0 : /[0-9]/.test(ch) ? +ch : ch.charCodeAt(0) - 55; const chkF = (s, d) => { if (!/^[0-9]$/.test(d || '')) return false; const wt = [7, 3, 1]; let sum = 0; for (let i = 0; i < s.length; i++) sum += valF(s[i]) * wt[i % 3]; return sum % 10 === +d; }; const hasMrz = lines => { for (let i = 0; i + 1 < lines.length; i++) { const l1 = lines[i], l2 = lines[i + 1]; if (/^P[<A-Z][A-Z]{3}/.test(l1) && l1.includes('<<') && l2.length >= 42) { const L = l2.padEnd(44, '<'); if (chkF(L.slice(0, 9), L[9]) && chkF(L.slice(13, 19), L[19]) && chkF(L.slice(21, 27), L[27])) return true; } } return false; }; try { if (!window.Tesseract) { await race(new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); })); } worker = await race(window.__mrzWorker || (window.__mrzWorker = Tesseract.createWorker('eng'))); await worker.setParameters({ tessedit_char_whitelist: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<', tessedit_pageseg_mode: '6' }); const linesAll = []; for (const frac of [0.55, 0.35]) { const sy = Math.floor(h * frac); const sh = Math.min(h - sy, Math.max(Math.floor(h * 0.5), 200)); const c = document.createElement('canvas'); c.width = 1400; c.height = Math.max(160, Math.round(1400 * sh / w)); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.filter = 'grayscale(1) contrast(1.4)'; x.drawImage(bmp, 0, sy, w, sh, 0, 0, c.width, c.height); const { data } = await race(worker.recognize(c)); linesAll.push(...String(data.text || '').toUpperCase().split(/\n+/).map(s => s.replace(/[^A-Z0-9<]/g, '')).filter(s => s.length >= 28)); if (hasMrz(linesAll)) return true; } return hasMrz(linesAll); const lines = linesAll; const val = ch => ch === '<' ? 0 : /[0-9]/.test(ch) ? +ch : ch.charCodeAt(0) - 55; const chk = (s, d) => { if (!/^[0-9]$/.test(d || '')) return false; const wt = [7, 3, 1]; let sum = 0; for (let i = 0; i < s.length; i++) sum += val(s[i]) * wt[i % 3]; return sum % 10 === +d; }; for (let i = 0; i + 1 < lines.length; i++) { const l1 = lines[i], l2 = lines[i + 1]; if (l1[0] === 'P' && l2.length >= 40) { const L = l2.padEnd(44, '<'); if (chk(L.slice(0, 9), L[9]) && chk(L.slice(13, 19), L[19]) && chk(L.slice(21, 27), L[27])) return true; } } return false; } catch (_) { window.__mrzWorker = null; try { if (worker) await worker.terminate(); } catch (_) {} return false; } } async function readReceipt(bmp, w, h) { try { if (!window.Tesseract) { await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); } const worker = await Tesseract.createWorker('ara+eng'); let texts=[]; try{const {data}=await worker.recognize(bmp); texts.push(String(data.text||''));}catch(_){} try{const sc=Math.min(2.5,Math.max(1,1600/w)); const c=document.createElement('canvas'); c.width=Math.round(w*sc); c.height=Math.round(h*sc); const x=c.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,c.width,c.height); x.drawImage(bmp,0,0,c.width,c.height); const {data}=await worker.recognize(c); texts.push(String(data.text||'')); const id=x.getImageData(0,0,c.width,c.height); for(let i=0;i<id.data.length;i+=4){const g=(id.data[i]+id.data[i+1]+id.data[i+2])/3; const v=g>170?255:0; id.data[i]=id.data[i+1]=id.data[i+2]=v;} x.putImageData(id,0,0); const r3=await worker.recognize(c); texts.push(String(r3.data.text||''));}catch(_){} await worker.terminate(); const t=texts.join(' ').toLowerCase(); const kw = ['تحويل','تحويل بنكي','حساب بنكي','دفع','مبلغ','جنيه','فودافون','فودافون كاش','اتصالات','اتصالات كاش','أورنج','اورنج','أورنج كاش','اورنج كاش','وي كاش','إنستا','انستا','إنستا باي','انستا باي','instapay','vodafone','vodafone cash','orange','orange cash','etisalat','etisalat cash','we cash','transfer','bank transfer','payment','amount','egp','bank','iban','cib','بنك','البنك التجاري الدولي','محفظة','كاش','cash','we pay','نجاح','تمت','successful','عملية','رصيد']; const norm = t.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^a-z0-9@]/g, ''); const marks = [PAY.number, '2' + PAY.number, PAY.number.slice(1), PAY.number.slice(-8), PAY.number.slice(-7), PAY.instapayUser, 'abdallah500600', PAY.bank.iban.toLowerCase(), PAY.bank.iban.slice(-12).toLowerCase(), 'abdallamoshref']; const dig = norm.replace(/o/g, '0').replace(/[li|]/g, '1'); const matched = marks.some(m => norm.includes(String(m).toLowerCase().replace(/[^a-z0-9@]/g, ''))) || [PAY.number, PAY.number.slice(1), PAY.number.slice(-8), PAY.number.slice(-7)].some(m => dig.includes(m)); if (matched) return 'ok'; if (kw.filter(k => t.includes(k)).length < 2) return false; return 'nomatch'; } catch (_) { return false; } } async function renderPdfFirstPage(f) { if (!window.pdfjsLib) { await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); } window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'; const pdf = await window.pdfjsLib.getDocument({ data: await f.arrayBuffer() }).promise; const pg = await pdf.getPage(1); const vp0 = pg.getViewport({ scale: 1 }); const vp = pg.getViewport({ scale: 1600 / vp0.width }); const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height); await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; return await createImageBitmap(c); } async function checkDocImage(k, f) { if (!f) return null; const isPass = (k === 'passport' || k === 'eupass' || k === 'exhpass'); if (f.type === 'application/pdf' && !isPass) return null; if (f.size < 15000) return 'الملف صغير جدًا ويبدو غير واضح، ارفع صورة أوضح'; try { const bmp = await Promise.race([f.type === 'application/pdf' ? renderPdfFirstPage(f) : createImageBitmap(f), new Promise((_, rj) => setTimeout(() => rj(new Error('doc-timeout')), 12000))]); const w = bmp.width, h = bmp.height; if (w < 600 || h < 400) return 'دقة الصورة منخفضة، ارفع صورة أوضح وأكبر'; const c = document.createElement('canvas'); c.width = 200; c.height = Math.max(50, Math.round(200 * h / w)); const x = c.getContext('2d'); x.drawImage(bmp, 0, 0, c.width, c.height); const d = x.getImageData(0, 0, c.width, c.height).data; let sum = 0, sq = 0, n = 0, darkBottom = 0, bot = 0, darkA = 0, botA = 0, darkB = 0, botB = 0; for (let i = 0; i < d.length; i += 16) { const g = (d[i] + d[i+1] + d[i+2]) / 3; sum += g; sq += g * g; n++; const row = Math.floor((i / 4) / c.width); if (row > c.height * 0.72) { bot++; if (g < 90) darkBottom++; if (row < c.height * 0.86) { botA++; if (g < 90) darkA++; } else { botB++; if (g < 90) darkB++; } } } const mean = sum / n, sd = Math.sqrt(Math.max(0, sq / n - mean * mean)); if (sd < 18) return 'الصورة تبدو فارغة أو غير واضحة، ارفع الورقة المطلوبة بصورة واضحة'; if (k === 'passport' || k === 'eupass' || k === 'exhpass') { const mrz = darkBottom / Math.max(1, bot), mrzA = darkA / Math.max(1, botA), mrzB = darkB / Math.max(1, botB); if (sd < 22) return (typeof LANG !== 'undefined' && LANG === 'en') ? 'This document is not a passport document, or it is not clear enough. Please upload a clear full photo of the passport data page.' : 'الوثيقة دي مش وثيقة جواز سفر، أو الصورة مش واضحة بما يكفي. ارفع صورة واضحة وكاملة لصفحة بيانات الجواز.'; const okMrz = await readMrz(bmp, w, h); if (!okMrz) return (typeof LANG !== 'undefined' && LANG === 'en') ? 'This document is not a passport document, or its MRZ lines could not be read. Please upload a clear full photo of the passport data page.' : 'الوثيقة دي مش وثيقة جواز سفر، أو لم نتمكن من قراءة سطري MRZ. ارفع صورة واضحة وكاملة لصفحة بيانات الجواز.'; } if (k === 'receipt') { if (h / w < 1.15 || sd < 35) return 'الصورة لا تبدو إيصال تحويل/دفع، ارفع سكرين شوت إيصال التحويل كاملًا وواضحًا'; const okRc = await readReceipt(bmp, w, h); if (okRc === 'nomatch') return (typeof LANG !== 'undefined' && LANG === 'en') ? 'This receipt does not match our payment details. Please upload the receipt showing payment to our number, InstaPay ID, or bank account shown on this page.' : 'الإيصال ده مش مطابق لبيانات الدفع بتاعتنا، ارفع إيصال التحويل اللي ظاهر فيه رقمنا أو آي دي الإنستا أو حسابنا البنكي الموجودين في الصفحة دي.'; if (!okRc) return (typeof LANG !== 'undefined' && LANG === 'en') ? 'This is not a payment receipt. Please upload a clear screenshot of the transfer receipt.' : 'ده مش إيصال دفع، ارفع سكرين شوت إيصال التحويل كاملًا وواضحًا.'; } if ((k === 'bank' || k === 'biz' || k === 'salary') && sd < 28) return 'المستند لا يبدو ورقة رسمية واضحة، ارفع المستند المطلوب بصورة واضحة'; if (k === 'photo' && (w / h < 0.55 || w / h > 1.1)) return 'الصورة الشخصية يفضل أن تكون عمودية بخلفية بيضاء، تأكد من الصورة وارفعها من جديد'; return null; } catch (_) { if (k === 'passport' || k === 'eupass' || k === 'exhpass') return (typeof LANG !== 'undefined' && LANG === 'en') ? 'This document is not a passport document. Please upload a clear full photo of the passport data page.' : 'الوثيقة دي مش وثيقة جواز سفر. ارفع صورة واضحة وكاملة لصفحة بيانات الجواز.'; return null; } } /* ----- apply wizard ----- */
const draft = { step: 1, data: {}, files: {} };
function productFor(kind, en) {
  if (ALB[kind]) { const p = ALB[kind]; return { title: p.title, docs: p.docs, travel: p.travel, usd: p.usd ?? null, eur: p.eur ?? null, egp: p.egp ?? null, ptext: priceText(p), dest_en: p.dest_en || 'Albania', dest_ar: p.dest_ar || 'ألبانيا', visa_kind: p.id }; }
  /* a shared or bookmarked /#/apply/dest/<country> link must price like the country's own product */
  const _ALIAS = { Albania: 'tour', Turkey: 'tr45', Montenegro: 'me', Malaysia: 'my' };
  if (!ALB[kind] && _ALIAS[en] && ALB[_ALIAS[en]]) { const p = ALB[_ALIAS[en]]; return { title: (LANG === 'en' && p.title_en) ? p.title_en : p.title, docs: p.docs, travel: p.travel, usd: p.usd ?? null, eur: p.eur ?? null, egp: p.egp ?? null, ptext: priceText(p), dest_en: p.dest_en || en, dest_ar: p.dest_ar || destInfo(en).ar, visa_kind: p.id }; }
  const info = destInfo(en), t = totalOf(en), tiers = tiersOf(en);
  if (tiers) { const k = (draft.en === en && draft.data.tier) || (defTier(en) || tiers[0]).k, x = tiers.find(y => y.k === k) || defTier(en) || tiers[0], tot = x.usd + MARGIN; return { title: 'تأشيرة ' + info.ar + ' - ' + tierName(x), docs: (DETAILS[en] && DETAILS[en].form) || [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true]], travel: false, usd: tot, ptext: '$' + tot, dest_en: en, dest_ar: info.ar, visa_kind: 'catalog' }; }
  return { title: 'تأشيرة ' + info.ar, docs: (DETAILS[en] && DETAILS[en].form) || [['passport', 'صورة الجواز', true], ['photo', 'صورة شخصية بخلفية بيضاء', true], ['other', 'مستندات أخرى (إن طُلبت)', false]], travel: false, usd: (t != null && priceStr(en) !== '$' + t) ? null : t, ptext: t != null ? priceStr(en) : '', dest_en: en, dest_ar: info.ar, visa_kind: 'catalog' };
}
function vApply(kind, en) {
  const key = kind + '|' + (en || '');
  const keepTier = (tiersOf(en) || []).some(x => x.k === draft.data.tier) ? draft.data.tier : undefined;
  draft.kind = kind; draft.en = en;
  if (draft.key !== key) { Object.assign(draft, { key, step: kind === 'inv' ? 1 : 0, data: { nationality: state.nat, tier: keepTier }, files: {} }); }
  const p = productFor(kind, en);
  const bar = kind === 'inv' ? '' : `<div class="steps-bar"><div class="${draft.step >= 1 ? 'on' : ''}">١ بياناتك</div><div class="${draft.step >= 2 ? 'on' : ''}">٢ المستندات</div><div class="">٣ دفع وتتبع</div></div>`;
  const d = draft.data;
  let body;
  if (kind === 'inv') {
    body = `<style>.screen{display:block!important}#finv{display:block!important}#finv>label,#finv>.note,#finv>.upl{display:block;width:100%}#finv label.f{display:block!important}#finv label.f>span{display:block!important}#finv .mmy{display:block!important}#finv select.in{width:100%!important;display:block;margin-bottom:8px}</style><div class="note">دعوة سياحية من شركة سياحة ألبانية مسجلة</div><form id="finv">
      <div class="upl"><div class="t"><span>صورة الجواز</span><span class="req">مطلوب</span></div><input type="file" data-k="passport" accept="image/*,application/pdf" multiple><div class="ok" id="ok-passport">${(draft.files.passport_list || (draft.files.passport ? [draft.files.passport] : [])).map((f, i) => '✓ ' + esc(f.name) + ' <button type="button" class="ghost" data-del="passport:' + i + '" style="padding:2px 10px;margin:2px 0;color:#C62828;border-color:#C62828">' + (LANG === 'en' ? 'Delete' : 'حذف') + '</button>').join('<br>')}</div><div class="note" id="inv-total">${LANG === 'en' ? 'Invitation is $50 per person. Select each person passport (multiple files for a family); total = $50 × accepted passports.' : 'سعر الدعوة 50 دولار للفرد. اختر جواز كل فرد (يمكن اختيار أكثر من ملف للعائلة)، والإجمالي = 50 × عدد الجوازات المقبولة.'}</div></div>
      <label class="f"><span>تاريخ السفر *</span><input class="in ltr" name="travel_from" type="date" required min="${minTravel()}" value="${esc(d.travel_from)}"></label><label class="f"><span>${LANG==='en'?'Day *':'اليوم *'}</span><select class="in" name="travel_day" required onchange="var i=document.querySelector('#finv input[name=travel_from]');if(i&&i.value)i.value=i.value.slice(0,8)+String(this.value).padStart(2,'0')"><option value="">${LANG==='en'?'Day':'اليوم'}</option>${Array.from({length:31},function(_,i){return '<option value="'+(i+1)+'">'+(i+1)+'</option>';}).join('')}</select></label>
      <div class="note">${travelHint()}</div>
      <label class="f"><span>رقم الواتساب لإرسال الدعوة عليه *</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.phone)}"></label>
      <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required value="${esc(d.email)}"></label>
       
      <button class="bigbtn" type="submit" id="send">إرسال الطلب والانتقال للدفع</button></form>`;
  } else if (draft.step === 0) { body = `<form id="f0"><div class="note"><style>.pricebox{display:none!important}html,body{overflow-x:hidden!important;width:100%}</style>تأهيل سريع قبل التقديم: أكّد بياناتك الأساسية وتوفر الورق، حتى لا يُنشأ طلب ناقص.</div>${d.notready ? `<div class="note red">${esc(d.notready)}<br><a class="bigbtn" style="display:block;text-align:center;margin-top:10px;background:#25D366;color:#fff" href="https://wa.me/${WA}?text=${encodeURIComponent('مرحبًا Gomia Travel، أنا أقدّم على تأشيرة وورقي غير مكتمل، أحتاج معرفة البدائل')}" target="_blank" rel="noopener">💬 تواصل معنا واتساب لمعرفة البدائل</a></div>` : ''}<label class="f"><span>الجنسية *</span><select class="in" name="nationality" required onchange="document.getElementById('nat-other').style.display=this.value==='جنسية أخرى'?'block':'none'"><optgroup label="الجنسيات اللي شغالين عليها"><option value="مصري" ${(d.nationality||state.nat)==='مصري'?'selected':''}>مصري</option><option value="مغربي" ${(d.nationality||state.nat)==='مغربي'?'selected':''}>مغربي</option><option value="يمني" ${(d.nationality||state.nat)==='يمني'?'selected':''}>يمني</option><option value="سوري" ${(d.nationality||state.nat)==='سوري'?'selected':''}>سوري</option><option value="عراقي" ${(d.nationality||state.nat)==='عراقي'?'selected':''}>عراقي</option><option value="لبناني" ${(d.nationality||state.nat)==='لبناني'?'selected':''}>لبناني</option><option value="فلسطيني" ${(d.nationality||state.nat)==='فلسطيني'?'selected':''}>فلسطيني</option><option value="جزائري" ${(d.nationality||state.nat)==='جزائري'?'selected':''}>جزائري</option><option value="تونسي" ${(d.nationality||state.nat)==='تونسي'?'selected':''}>تونسي</option></optgroup><optgroup label="مجلس التعاون الخليجي"><option value="سعودي" ${(d.nationality||state.nat)==='سعودي'?'selected':''}>سعودي</option><option value="إماراتي" ${(d.nationality||state.nat)==='إماراتي'?'selected':''}>إماراتي</option><option value="كويتي" ${(d.nationality||state.nat)==='كويتي'?'selected':''}>كويتي</option><option value="قطري" ${(d.nationality||state.nat)==='قطري'?'selected':''}>قطري</option><option value="بحريني" ${(d.nationality||state.nat)==='بحريني'?'selected':''}>بحريني</option><option value="عماني" ${(d.nationality||state.nat)==='عماني'?'selected':''}>عماني</option></optgroup><optgroup label="دول أفريقيا"><option value="ليبي" ${(d.nationality||state.nat)==='ليبي'?'selected':''}>ليبي</option><option value="سوداني" ${(d.nationality||state.nat)==='سوداني'?'selected':''}>سوداني</option><option value="موريتاني" ${(d.nationality||state.nat)==='موريتاني'?'selected':''}>موريتاني</option><option value="تشادي" ${(d.nationality||state.nat)==='تشادي'?'selected':''}>تشادي</option><option value="نيجري" ${(d.nationality||state.nat)==='نيجري'?'selected':''}>نيجري</option><option value="مالي" ${(d.nationality||state.nat)==='مالي'?'selected':''}>مالي</option><option value="بوركيني" ${(d.nationality||state.nat)==='بوركيني'?'selected':''}>بوركيني</option><option value="سنغالي" ${(d.nationality||state.nat)==='سنغالي'?'selected':''}>سنغالي</option><option value="غيني" ${(d.nationality||state.nat)==='غيني'?'selected':''}>غيني</option><option value="إيفواري" ${(d.nationality||state.nat)==='إيفواري'?'selected':''}>إيفواري</option><option value="غاني" ${(d.nationality||state.nat)==='غاني'?'selected':''}>غاني</option><option value="نيجيري" ${(d.nationality||state.nat)==='نيجيري'?'selected':''}>نيجيري</option><option value="كاميروني" ${(d.nationality||state.nat)==='كاميروني'?'selected':''}>كاميروني</option><option value="إثيوبي" ${(d.nationality||state.nat)==='إثيوبي'?'selected':''}>إثيوبي</option><option value="إريتري" ${(d.nationality||state.nat)==='إريتري'?'selected':''}>إريتري</option><option value="جيبوتي" ${(d.nationality||state.nat)==='جيبوتي'?'selected':''}>جيبوتي</option><option value="صومالي" ${(d.nationality||state.nat)==='صومالي'?'selected':''}>صومالي</option><option value="كيني" ${(d.nationality||state.nat)==='كيني'?'selected':''}>كيني</option><option value="تنزاني" ${(d.nationality||state.nat)==='تنزاني'?'selected':''}>تنزاني</option><option value="أوغندي" ${(d.nationality||state.nat)==='أوغندي'?'selected':''}>أوغندي</option><option value="رواندي" ${(d.nationality||state.nat)==='رواندي'?'selected':''}>رواندي</option><option value="بوروندي" ${(d.nationality||state.nat)==='بوروندي'?'selected':''}>بوروندي</option><option value="كونغولي" ${(d.nationality||state.nat)==='كونغولي'?'selected':''}>كونغولي</option><option value="أنغولي" ${(d.nationality||state.nat)==='أنغولي'?'selected':''}>أنغولي</option><option value="زامبي" ${(d.nationality||state.nat)==='زامبي'?'selected':''}>زامبي</option><option value="زيمبابوي" ${(d.nationality||state.nat)==='زيمبابوي'?'selected':''}>زيمبابوي</option><option value="موزمبيقي" ${(d.nationality||state.nat)==='موزمبيقي'?'selected':''}>موزمبيقي</option><option value="مدغشقري" ${(d.nationality||state.nat)==='مدغشقري'?'selected':''}>مدغشقري</option><option value="جنوب أفريقي" ${(d.nationality||state.nat)==='جنوب أفريقي'?'selected':''}>جنوب أفريقي</option><option value="أخرى" ${(d.nationality||state.nat)==='أخرى'?'selected':''}>جنسية أخرى</option></optgroup></select><input class="in" id="nat-other" name="nationality_other" placeholder="اكتب جنسيتك" style="display:none;margin-top:6px"></label>${(en==='Qatar'||/qatar|hayya/i.test(en||'')||location.hash.indexOf('/apply/qa')>-1)?'':en==='Saudi Arabia'?'<label class="f"><span>شهر السفر *</span><input class="in ltr" name="travel_from" type="month" required value="'+esc((d.travel_from||'').slice(0,7))+'"></label>':en==='Malaysia'?'<label class="f"><span>مواعيد السفر من *</span><input class="in ltr" name="travel_from" type="date" required value="'+esc(d.travel_from||'')+'"></label><label class="f"><span>مواعيد السفر إلى *</span><input class="in ltr" name="travel_to" type="date" required value="'+esc(d.travel_to||'')+'"></label>':'<label class="f"><span>تاريخ السفر المخطط *</span><input class="in ltr" name="travel_from" type="date" required value="'+esc(d.travel_from||'')+'"></label>'}<label class="f" ${en==='Malaysia'?'style="display:none"':''}><span>اختيار الوظيفة الخاصة بك *</span><select class="in" name="emptype" ${en==='Malaysia'?'':'required'}><option value="" ${!d.emptype?'selected':''} disabled>حدد الوظيفة</option><option value="gov" ${d.emptype==='gov'?'selected':''}>موظف حكومي</option><option value="private" ${d.emptype==='private'?'selected':''}>موظف قطاع خاص</option><option value="business" ${d.emptype==='business'?'selected':''}>صاحب نشاط تجاري</option><option value="student" ${d.emptype==='student'?'selected':''}>طالب</option></select></label><label class="f" ${en==='Malaysia'?'style="display:none"':''}><span>هل معك كشف حساب بنكي حديث؟ *</span><select class="in" name="hasbank" ${en==='Malaysia'?'':'required'}><option value="yes">نعم</option><option value="no">لا</option></select></label><label class="f" ${en==='Malaysia'?'style="display:none"':''}><span>هل معك إثبات عمل / سجل تجاري / شهادة قيد حسب حالتك؟ *</span><select class="in" name="haswork" ${en==='Malaysia'?'':'required'}><option value="yes">نعم</option><option value="no">لا</option></select></label><div class="note">السعر النهائي ظاهر في أعلى الصفحة قبل أي دفع، ولا يُنشأ طلب إلا بعد اكتمال الورق والانتقال للدفع.</div><button class="bigbtn" type="submit">متابعة التقديم</button></form>`; } else if (draft.step === 1) {
    body = `<form id="f1">
      <label class="f"><span>الاسم الكامل *</span><input class="in" name="name" required value="${esc(d.name)}"></label>
      <label class="f"><span>رقم التواصل (اتصال واتساب) *</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(d.phone)}"></label>
      <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required value="${esc(d.email)}"></label>
       
      ${kind === 'dest' && tiersOf(en) ? `<label class="f"><span>مدة التأشيرة *</span><select class="in" name="tier" required>${tiersOf(en).map(x => `<option value="${x.k}" ${(d.tier || (defTier(en) || tiersOf(en)[0]).k) === x.k ? 'selected' : ''}>${tierName(x)} - $${x.usd + MARGIN}</option>`).join('')}</select></label>` : ''}
      ${kind === 'inves' ? `<label class="f"><span>نوع النشاط *</span><textarea class="in" name="activity" rows="3" required>${esc(d.activity)}</textarea></label><div class="note">يمكنك كتابة حتى 3 أنشطة (كل نشاط في سطر)</div>` : ''}
      <button class="bigbtn" type="submit">التالي</button></form>`;
  } else {
    body = `<form id="f2">${p.docs.map(([k, t, req, te]) => `<div class="upl"><div class="t"><span>${LANG === 'en' && te ? te : t}</span><span class="req ${req ? '' : 'opt'}">${req ? 'مطلوب' : 'اختياري'}</span></div>
      <input type="file" data-k="${k}" accept="image/*,application/pdf" ${k === 'passport' ? 'multiple' : ''}>
      <div class="ok" id="ok-${k}">${(draft.files[k + '_list'] || (draft.files[k] ? [draft.files[k]] : [])).map((f, i) => '✓ ' + esc(f.name) + ' <button type="button" class="ghost" data-del="' + k + ':' + i + '" style="padding:2px 10px;margin:2px 0;color:#C62828;border-color:#C62828">' + (LANG === 'en' ? 'Delete' : 'حذف') + '</button>').join('<br>')}</div></div>`).join('')}
      <div class="small" style="margin-bottom:10px">الصور تُضغط تلقائيًا قبل الرفع. الملفات الأخرى بحد أقصى 8 ميجا.</div>
      <button class="bigbtn" type="submit" id="send">إرسال الطلب والانتقال للدفع</button>
      <button class="ghost" type="button" id="prev" style="margin-top:10px">رجوع للبيانات</button></form>`;
  }
  return `${topbar(p.title, p.ptext ? 'السعر: <bdi>' + p.ptext + '</bdi>' + (p.egp ? ' · ' + usdTxt(p.egp) : (function(){ var m = String(p.ptext || '').match(/^([\d,]+)\s*(?:جنيه|EGP)/); return m ? ' · ' + usdTxt(Number(m[1].replace(/,/g, ''))) : ''; })()) + (kind === 'tour' ? ' (دعوة + تقديم)' : kind === 'inv' ? ' · مدة الإصدار: نفس اليوم بعد دفع الرسوم' : '') : noPriceTxt())}
  <div class="screen">${bar}${kind === '__never__' ? `<div class="note">${LANG === 'en' ? 'The official embassy fee is paid separately and varies by nationality: EUR 35 for Egyptian nationals, EUR 20 to 80 for other nationalities. Processing takes 21 to 30 business days once your file is complete.' : 'رسوم السفارة الرسمية تُدفع بشكل منفصل وتختلف حسب الجنسية: 35 يورو للمصريين، ومن 20 إلى 80 يورو لغيرهم. ومدة دراسة التأشيرة الإلكترونية من 21 إلى 30 يوم عمل بعد اكتمال الملف.'}</div>` : ''}${kind === 'tr45' ? `<div class="note">${LANG === 'en' && ALB.tr45.sub_en ? ALB.tr45.sub_en : ALB.tr45.sub}</div>` : ''}${kind === 'dest' && en === 'Kenya' && state.nat === 'مصري' ? `<div class="note" style="border:2px solid #C9A961;background:#F6F0E1;color:#0A3D31;font-weight:700;margin-bottom:10px">${"المصري لا يحتاج تصريح eTA لكينيا حتى 60 يومًا"}</div>` : ''}${body}</div>${nav('visas')}`;
}

async function compress(file) {
  if (!file.type.startsWith('image/')) return { blob: file, ext: (file.name.split('.').pop() || 'pdf').toLowerCase(), type: file.type };
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const max = 1800, sc = Math.min(1, max / Math.max(img.width, img.height));
    const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.82));
    return { blob, ext: 'jpg', type: 'image/jpeg' };
  } catch { return { blob: file, ext: (file.name.split('.').pop() || 'jpg').toLowerCase(), type: file.type }; }
  finally { URL.revokeObjectURL(url); }
}
const rid = () => crypto.randomUUID();
async function upload(file, folder, kind) {
  if (file.size > 25 * 1024 * 1024) throw new Error('الملف كبير جدًا');
  const { blob, ext, type } = await compress(file);
  if (blob.size > 8 * 1024 * 1024) throw new Error('حجم الملف أكبر من 8 ميجا');
  const path = `${folder}/${kind}-${rid().slice(0, 8)}.${ext.replace(/[^a-z0-9]/g, '') || 'bin'}`;
  const { error } = await sb.storage.from('docs').upload(path, blob, { contentType: type || 'application/octet-stream', upsert: false });
  if (error) throw new Error('تعذر رفع الملف: ' + error.message);
  return path;
}
function saveLocal(code, phone) {
  const o = ls.get('gm_orders', []).filter(x => x.code !== code); o.unshift({ code, phone, at: Date.now() }); ls.set('gm_orders', o);
}

/* ----- payment ----- */
const EXPIRY_REASON = 'تم إلغاء الطلب لعدم تكملة الأوراق وسداد الرسوم';
const EXPIRY_HOURS = 48;
const WARN_HOURS = [12];   /* warning thresholds, hours after submission, high to low */
const BANNER_HOURS = 24;      /* when the on-page banner appears */
const WARN_BOTH_AR = 'لم يكتمل سداد الطلب ولم تكتمل أوراق الطلب. برجاء إتمام الأوراق وسداد رسوم التأشيرة. في حالة عدم السداد وإتمام باقي الأوراق سيتم إلغاء طلبك خلال 48 ساعة من تاريخ التقديم، ويمكنك تقديم طلب مرة أخرى حين إتمام باقي الأوراق.';
const WARN_BOTH_EN = 'Your request (…) has not been paid and its documents are not complete. Please complete the documents and pay the visa fee. If payment and documents are not completed, your request will be cancelled within 48 hours of submission, and you can submit a new request once the documents are complete.';
const WARN_PAY_AR = 'طلبك رقم (…) لم يُسدد بعد. برجاء سداد رسوم الطلب. في حالة عدم السداد سيتم إلغاء الطلب خلال 48 ساعة من تاريخ التقديم، ويمكنك تقديم طلب جديد بعد ذلك.';
const WARN_PAY_EN = 'Your request (…) has not been paid yet. Please pay the order fee. If payment is not received, your request will be cancelled within 48 hours of submission, and you can submit a new request after that.';
const WARN_DOCS_AR = 'أوراق طلبك رقم (…) غير مكتملة. برجاء إتمام الأوراق المطلوبة. في حالة عدم إتمامها سيتم إلغاء الطلب خلال 48 ساعة من تاريخ التقديم، ويمكنك تقديم طلب جديد بعد ذلك.';
const WARN_DOCS_EN = 'The documents for your request (…) are not complete. Please complete the required documents. If they are not completed, your request will be cancelled within 48 hours of submission, and you can submit a new request after that.';
function orderDocsComplete(o) {
  const docs = Array.isArray(o && o.docs) ? o.docs.filter(d => d && d.path) : [];
  if (!docs.length) return false;
  const has = re => docs.some(d => re.test(String(d.name || '') + ' ' + String(d.path || '')));
  if (['inv','exh_inv','eu_appt'].includes(String(o.visa_kind || ''))) return has(/passport|جواز/i); return has(/passport|جواز/i) && has(/photo|صورة|شخصية/i);
}
const warnText = (code, o) => {
  const order = o || {};
  const needPay = !orderHasPaymentEvidence(order);
  const needDocs = !orderDocsComplete(order);
  if (!needPay && !needDocs) return '';
  const ar = needPay && needDocs ? WARN_BOTH_AR : needPay ? WARN_PAY_AR : WARN_DOCS_AR;
  const en = needPay && needDocs ? WARN_BOTH_EN : needPay ? WARN_PAY_EN : WARN_DOCS_EN;
  return (LANG === 'en' ? en : ar).replace('(…)', '(' + code + ')');
};
function orderHasPaymentEvidence(o) {
  return o.payment_status === 'تمام' || o.order_status === 'تمام' || !!o.receipt_path || !!o.has_receipt || !!o.paid_at || !!o.payment_reference;
}
const hoursOld = o => { const c = Date.parse(o.created_at); return Number.isFinite(c) ? (Date.now() - c) / 3600000 : 0; };
const orderArchived = o => o.order_status === 'محذوف';
/* agent registrations are not paid orders: no amount, no payment status, no reminder, no cancellation */
const isAgentReg = o => !!(o && ((o.applicant && o.applicant.kind === 'agent') || String(o.visa_kind || '') === 'agent_registration' || String(o.type || '') === 'agent'));
const orderOpenUnpaid = o => !orderArchived(o) && !isAgentReg(o) && !orderHasPaymentEvidence(o) && o.order_status !== 'مرفوض';
function orderExpired(o) { return orderOpenUnpaid(o) && hoursOld(o) >= EXPIRY_HOURS; }
function orderWarn12(o) { const h = hoursOld(o); return orderOpenUnpaid(o) && h >= BANNER_HOURS && h < EXPIRY_HOURS; }
function orderForDisplay(o) {
  if (!o) return o;
  if (orderExpired(o)) return { ...o, order_status: 'محذوف', owner_note: o.owner_note || EXPIRY_REASON, expired_unpaid: true };
  if (orderWarn12(o)) return { ...o, expired_warning: true };
  return o;
}
function cancellationNote(o) {
  const cancelled = !isAgentReg(o) && (o.expired_unpaid || (o.order_status === 'محذوف' && o.owner_note === EXPIRY_REASON));
  return cancelled ? `<div class="note" data-order-cancelled="true">${LANG === 'en' ? 'The request was cancelled because the documents were not completed and the fees were not paid.' : EXPIRY_REASON}</div>` : '';
}
const WARN_MSG_AR = 'تحذير — طلبك رقم (CODE) في انتظار سداد رسوم الطلب. تبقّى (H) ساعة من مدة السداد المحددة ((E) ساعة من تاريخ التقديم).';
const WARN_MSG_EN = 'Warning: your request (CODE) is waiting for the order fee. (H) hours remain of the payment window ((E) hours from submission).';
const CANCEL_MSG_AR = 'تم إلغاء طلبك رقم (CODE) لعدم السداد. بإمكانك التقديم مرة أخرى عند انتهائك من إتمام أوراق التقديم للطلب المطلوب.';
const CANCEL_MSG_EN = 'Your request (CODE) was cancelled because it was not paid. You can apply again once you finish completing the documents for the requested application.';
const hoursLeft = o => Math.max(0, Math.floor(EXPIRY_HOURS - hoursOld(o)));
const lifecycleMsg = (kind, o) => {
  const ar = kind === 'warn' ? WARN_MSG_AR : CANCEL_MSG_AR;
  const en = kind === 'warn' ? WARN_MSG_EN : CANCEL_MSG_EN;
  const code = (o && o.code) || '';
  const h = String(hoursLeft(o || {}));
  const e = String(EXPIRY_HOURS);
  return (LANG === 'en' ? en : ar).split('(CODE)').join(code).split('(H)').join(h).split('(E)').join(e);
};
async function orderNotify(o, kind, threshold) {
  const body = lifecycleMsg(kind, o); if (kind === 'warn') { try { const apW = o.applicant || {}; const dashW = apW._dash || {}; const emailW = String(apW.email || '').trim(); const phoneW = String(apW.phone_intl || apW.phone || o.phone || '').replace(/\D/g, ''); const leftW = hoursLeft(o); const svcAr = String(apW.product_title || o.destination_ar || o.destination_en || 'طلبكم'); const svcEn = String(o.destination_en || apW.product_title || 'your order'); const textArW = 'تنبيه بشأن طلبكم رقم ' + o.code + ' بخصوص ' + svcAr + ': لم يتم سداد رسوم الطلب بعد، وتبقّى ' + leftW + ' ساعة من مهلة السداد (48 ساعة من تاريخ التقديم). سيتم إلغاء الطلب إن لم يتم سداد رسوم الطلب قبل انتهاء المهلة. يمكنكم إتمام السداد من موقعنا: https://www.gomiatravel.net'; const textEnW = 'Reminder about your order ' + o.code + ' regarding ' + svcEn + ': the order fee has not been paid yet, and ' + leftW + ' hours remain of the payment window (48 hours from submission). The order will be cancelled if the order fee is not paid before the window ends. You can complete payment on our website: https://www.gomiatravel.net'; const claims = {}; let dirty = false; if (emailW && !(dashW.warn_emails && dashW.warn_emails[threshold])) { claims.warn_emails = Object.assign({}, dashW.warn_emails || {}, { [threshold]: new Date().toISOString() }); dirty = true; } if (phoneW.length >= 8 && !(dashW.warn_whatsapps && dashW.warn_whatsapps[threshold])) { claims.warn_whatsapps = Object.assign({}, dashW.warn_whatsapps || {}, { [threshold]: new Date().toISOString() }); dirty = true; } if (dirty) { const apC = Object.assign({}, apW); apC._dash = Object.assign({}, dashW, claims); await sb.from('orders').update({ applicant: apC }).eq('id', o.id); if (claims.warn_emails) { try { await sb.functions.invoke('notify-order', { body: { event: 'payment_warning', channel: 'email', order_id: o.id, code: o.code, email: emailW, from: 'info@gomiatravel.net', threshold_hours: threshold, hours_left: leftW, subject_ar: 'تنبيه: طلبكم ' + o.code + ' بانتظار سداد الرسوم', subject_en: 'Reminder: your order ' + o.code + ' is awaiting payment', text_ar: textArW, text_en: textEnW, order: o } }); } catch (e) {} } if (claims.warn_whatsapps) { try { await sb.functions.invoke('notify-order', { body: { event: 'payment_warning_whatsapp', channel: 'whatsapp', order_id: o.id, code: o.code, phone: phoneW, whatsapp_from: '+201068222064', provider: 'dualhook', threshold_hours: threshold, hours_left: leftW, template_params: [o.code, svcAr, String(leftW)], text_ar: textArW, text_en: textEnW, order: o } }); } catch (e) {} } } } catch (e) {} }
  const norm = x => String(x || '').replace(/\D/g, '');
  const phone = norm((o.applicant && o.applicant.phone) || o.phone);
  if (phone.length < 8) return false;
  try {
    const { data: ss } = await sb.from('chat_sessions').select('id,phone').limit(200);
    const matches = (ss || []).filter(x => {
      const p = norm(x.phone);
      if (p.length < 8) return false;
      if (p === phone) return true;
      const n = Math.min(p.length, phone.length);
      return n >= 10 && p.slice(-n) === phone.slice(-n);
    });
    if (matches.length !== 1) return false;
    const sess = matches[0];
    const { data: dup } = await sb.from('chat_messages').select('id,body').eq('session_id', sess.id).ilike('body', '%' + String(o.code || '').replace(/[%_]/g, '') + '%').limit(20);
    const warnMsgs = (dup || []).filter(m => /تحذير|Warning/i.test(m.body || ''));
    if (kind === 'warn') {
      const idx = Math.max(0, WARN_HOURS.indexOf(threshold));
      let sent = [];
      try { sent = JSON.parse(ls.get('gm_warned') || '[]') || []; } catch (e) { sent = []; }
      const key = String(o.code || '') + ':' + String(threshold);
      if (sent.indexOf(key) >= 0 || warnMsgs.length > idx) return true;
      if (warnMsgs.length === idx) { sent.push(key); try { ls.set('gm_warned', JSON.stringify(sent.slice(-200))); } catch (e) {} }
    } else {
      if ((dup || []).some(m => /إلغاء طلبك|was cancelled/i.test(m.body || ''))) return true;
    }
    const { error } = await sb.from('chat_messages').insert({ session_id: sess.id, sender: 'o', body });
    return !error;
  } catch (e) { return false; }
}
function warningNote(o) {
  const wt = o.expired_warning ? warnText(o.code, o) : ''; return wt ? `<div class="note" data-order-warning="true" style="border:2px solid #C9A961;background:#F6F0E1;color:#0A3D31;font-weight:700">${esc(wt)}</div>` : '';
}

async function vPay(code) {
  const phone = ls.get('gm_orders', []).find(x => x.code === code)?.phone;
  if (!phone) return `${topbar('الدفع', '', { back: false })}<div class="screen"><div class="card">افتح صفحة تتبع الطلب وأدخل رقم الطلب ورقم موبايلك.<a class="bigbtn" style="margin-top:12px" href="#/track">تتبع الطلب</a></div></div>${nav('orders')}`;
  const { data: o, error } = await sb.rpc('get_order', { p_code: code, p_phone: phone });
  if (error || !o) return `${topbar('الدفع', '')}<div class="screen"><div class="card">تعذر تحميل الطلب.</div></div>${nav('orders')}`;
  return payView(o, phone);
}
function orderCur(o) {
  const s = String((o.applicant && o.applicant.price_text) || '');
  if (/EUR|€|يورو/.test(s)) return 'eur';
  if (/جنيه|EGP/.test(s)) return 'egp';
  if (RETAIL_EUR[o.destination_en] != null) return 'eur';
  return 'usd';
}
function amountOf(o) {
  const saved = o.applicant?.price_text;
  if (saved && /EUR|€/.test(saved)) return saved;
  if (RETAIL_EUR[o.destination_en] != null && !orderHasPaymentEvidence(o)) return RETAIL_EUR[o.destination_en] + ' EUR';
  if (o.price_usd != null) {
    const c = orderCur(o), n = Number(o.price_usd);
    return c === 'egp' ? n.toLocaleString('en') + ' جنيه' : c === 'eur' ? '€' + n.toLocaleString('en') : '$' + n.toLocaleString('en');
  }
  return o.applicant?.price_text || null;
}
function orderEgpNum(o) {
  if (orderCur(o) !== 'egp') return 0;
  const t = String((o.applicant && o.applicant.price_text) || '').replace(/,/g, '').replace(/[^\d.]/g, '');
  const n = Number(t) || Number(o.price_usd) || 0;
  return n > 0 ? n : 0;
}
function personsLine(o) { const n = o.applicant.persons; return '<div class="small" style="margin-top:8px">' + (LANG === 'en' ? 'Persons: ' + n + ' × $50 = $' + (50 * n) : 'عدد الأفراد: ' + n + ' × 50 دولار = ' + (50 * n) + ' دولار') + '</div>'; } function payView(o, phone) {
  o = orderForDisplay(o);
  if (o && o.applicant && o.applicant.kind === 'agent') {
    const st = o.order_status || 'تحت الإجراء';
    const msgA = st === 'مقبول' ? 'تم قبول تسجيل الشركة كوكيل. سنبلغك بخطوات التفعيل على البريد الإلكتروني المسجل.'
      : st === 'مرفوض' ? 'الطلب مرفوض. إذا كان هناك مستند ناقص أو بيانات تحتاج تصحيحًا، تواصل معنا على واتساب.'
      : 'طلبك تحت المراجعة عند جوميا ترافيل. هنرد عليك على البريد أو الواتساب بالقرار.';
    return `${topbar('طلب تسجيل وكيل', esc((o.applicant.company || '')), { back: false })}<div class="screen"><div class="card"><div class="orow"><b>حالة الطلب</b><span class="badge ${(st === 'مقبول' || st === 'مرفوض') ? 'b-' + stCls(st) : 'b-wip'}">${(st === 'مقبول' || st === 'مرفوض') ? esc(st) : 'قيد المراجعة'}</span></div><div class="muted" style="margin-top:8px;line-height:1.8">${msgA}</div><div class="muted" style="margin-top:6px;font-size:12px">رقم الطلب: ${esc(o.code)}</div><a class="sbtn" style="display:inline-block;margin-top:12px" target="_blank" rel="noopener" href="https://wa.me/${WA}">تواصل معنا على واتساب</a></div></div>${nav('orders')}`;
  }
  if (o.order_status === 'محذوف') return `${topbar('طلب ' + o.code, esc(o.destination_ar || ''), {back:false})}<div class="screen"><div class="card"><b>${LANG==='en'?'Cancelled':'ملغي'}</b>${cancellationNote(o)}<div class="muted">${esc(o.code)}</div></div><a class="ghost" href="#/orders">${LANG==='en'?'Customer history':'سجل العميل'}</a></div>${nav('orders')}`;

  const amt = amountOf(o);
  const paid = o.payment_status === 'تمام', rej = o.payment_status === 'مرفوض';
  const method = state.method || 'none';
  const mdetail = (method === 'card' || method === 'none') ? '' : method === 'bank' ? `
      <div class="kv"><span class="k">البنك</span><span class="v">${PAY.bank.name}</span></div>
      <div class="kv"><span class="k">اسم الحساب</span><span class="v">${maskName(PAY.bank.holder)}</span></div>
      <div class="kv"><span class="k">IBAN</span><span class="v">${PAY.bank.iban}</span><button class="copy" data-copy="${PAY.bank.iban}">نسخ</button></div>
      <div class="kv"><span class="k">SWIFT</span><span class="v">${PAY.bank.swift}</span><button class="copy" data-copy="${PAY.bank.swift}">نسخ</button></div>`
    : `<div class="kv"><span class="k">${method === 'vodafone' ? 'رقم فودافون كاش' : method === 'orange' ? 'رقم محفظة أورنج كاش' : method === 'etisalat' ? 'رقم محفظة اتصالات كاش' : method === 'we' ? 'رقم محفظة وي كاش' : 'رقم إنستا باي'}</span><span class="v">${method === 'instapay' ? PAY.instapay : PAY.number}</span><button class="copy" data-copy="${method === 'instapay' ? PAY.instapay : PAY.number}">نسخ الرقم</button></div>
       <div class="kv"><span class="k">الاسم</span><span class="v">${maskName(PAY.bank.holder)}</span></div>${method === 'instapay' ? `<div class="kv"><span class="k">حساب إنستا باي</span><span class="v">${PAY.instapayUser}</span><button class="copy" data-copy="${PAY.instapayUser}">نسخ</button></div><a class="bigbtn" style="display:block;text-align:center;margin-top:10px" href="${PAY.instapayLink}" target="_blank" rel="noopener">اضغط هنا للتحويل عبر تطبيق إنستا باي</a><div class="small" style="margin-top:6px">اكتب المبلغ المطلوب الظاهر أعلى الصفحة، وبعد التحويل ارجع هنا وارفع الإيصال.</div>` : ''}`;
  const status = `<div class="card"><div class="orow"><b>حالة الدفع</b><span class="badge b-${stCls(o.payment_status)}">${paid ? 'تم الدفع' : rej ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء (الإيصال قيد التحقق)' : 'بانتظار الدفع'}</span></div>
    ${o.owner_note ? `<div class="small" style="margin-top:8px">ملاحظة من جوميا: ${esc(o.owner_note)}</div>` : ''}${warningNote(o)}${o.applicant && o.applicant.persons ? personsLine(o) : ''}${o.applicant && o.applicant.persons ? personsLine(o) : ''}<div class="small" style="margin-top:8px">${LANG === 'en' ? 'An order that is not paid and completed within ' + EXPIRY_HOURS + ' hours of submission is cancelled.' : 'يُلغى الطلب إذا لم يكتمل سداده وأوراقه خلال ' + EXPIRY_HOURS + ' ساعة من تاريخ التقديم.'}</div></div>`;
  const cardBlock = `<div class="card"><div class="sec-title" style="margin:0 0 8px">${LANG === 'en' ? 'Card payment' : 'الدفع بالبطاقة'}</div>
    <button class="bigbtn" id="paycard">${LANG === 'en' ? 'Pay by card now' : 'ادفع بالبطاقة الآن'}</button>
    <div class="small" style="margin-top:8px">${LANG === 'en' ? 'You go to a secure payment page. The order is confirmed automatically once the payment succeeds.' : 'سيتم تحويلك إلى صفحة دفع آمنة، وتُؤكَّد حالة الطلب تلقائيًا بعد نجاح الدفع.'}</div></div>`;
  let pay = '';
  if (amt == null) pay = `<div class="note">سنراجع طلبك ونحدد لك المبلغ النهائي هنا في التطبيق، ثم تقوم بالدفع.</div>`;
  else if (!paid) pay = `<style>.methods{display:grid!important;grid-template-columns:1fr 1fr;gap:8px;max-width:100%;box-sizing:border-box}.method{min-width:0;white-space:normal;overflow-wrap:break-word}.screen{overflow-x:hidden;max-width:100vw;box-sizing:border-box}</style><div class="sec-title" style="margin-top:4px">اختر وسيلة الدفع</div>${method === 'none' ? '<style>.pay-detail{display:none!important}</style>' : '<style>.main-methods{display:none!important}</style>'}
    <div class="methods">
      <button class="method ${['vodafone','orange','etisalat','we'].includes(method) ? 'on' : ''}" data-method="vodafone"><span class="ic">💼</span>محفظة بنكية</button>
       
       <button class="method ${method === 'instapay' ? 'on' : ''}" data-method="instapay"><span class="ic" style="background:#6C1D8F;color:#fff;font-weight:900;font-size:11px;padding:3px 8px;border-radius:6px;letter-spacing:.3px" dir="ltr">InstaPay</span>إنستا باي</button><button class="method ${method === 'bank' ? 'on' : ''}" data-method="bank"><span class="ic">🏦</span>تحويل بنكي</button>${PAYMOB.enabled ? `<button class="method ${method === 'card' ? 'on' : ''}" data-method="card"><span class="ic" dir="ltr" style="display:inline-flex;align-items:center;gap:6px"><span style="color:#1A1F71;font-weight:900;font-style:italic;font-size:15px">VISA</span><span style="display:inline-flex"><span style="width:16px;height:16px;border-radius:50%;background:#EB001B;display:inline-block"></span><span style="width:16px;height:16px;border-radius:50%;background:#F79E1B;display:inline-block;margin-left:-7px;opacity:.9"></span></span></span>فيزا / ماستركارد</button>` : `<button class="method" data-method="card"><span class="ic" dir="ltr" style="display:inline-flex;align-items:center;gap:6px"><span style="color:#1A1F71;font-weight:900;font-style:italic;font-size:15px">VISA</span><span style="display:inline-flex"><span style="width:16px;height:16px;border-radius:50%;background:#EB001B;display:inline-block"></span><span style="width:16px;height:16px;border-radius:50%;background:#F79E1B;display:inline-block;margin-left:-7px;opacity:.9"></span></span></span>فيزا / ماستركارد (قريبًا)</button>`}</div>${['vodafone','orange','etisalat','we'].includes(method) ? `<button class="method" data-method="none" style="margin-bottom:8px">↩ رجوع لاختيارات الدفع</button><div class="sec-title" style="margin:10px 0 6px">اختر نوع المحفظة</div><div class="methods"><button class="method ${method === 'etisalat' ? 'on' : ''}" data-method="etisalat"><span class="ic" style="background:#E60000;color:#fff;font-weight:900;font-size:11px;padding:3px 8px;border-radius:6px;letter-spacing:.3px" dir="ltr">e&</span>اتصالات كاش</button> <button class="method ${method === 'vodafone' ? 'on' : ''}" data-method="vodafone"><span class="ic" style="background:#E60000;color:#fff;font-weight:900;font-size:11px;padding:3px 8px;border-radius:6px;letter-spacing:.3px" dir="ltr">Vodafone</span>فودافون كاش</button> <button class="method ${method === 'orange' ? 'on' : ''}" data-method="orange"><span class="ic" style="background:#FF7900;color:#fff;font-weight:900;font-size:11px;padding:3px 8px;border-radius:6px;letter-spacing:.3px" dir="ltr">Orange</span>أورنج كاش</button><button class="method ${method === 'we' ? 'on' : ''}" data-method="we"><span class="ic" style="background:#5C2D91;color:#fff;font-weight:900;font-size:11px;padding:3px 8px;border-radius:6px;letter-spacing:.3px" dir="ltr">WE</span>وي كاش</button></div>` : ''}
    ${method !== 'none' && !['vodafone','orange','etisalat','we'].includes(method) ? '<button class="method" data-method="none" style="margin-bottom:8px">↩ رجوع لاختيارات الدفع</button>' : ''}<div class="card pay-detail"><div class="orow" style="margin-bottom:6px"><b>المبلغ المطلوب</b><span class="price" style="font-size:22px">${amt}</span></div>${fx(amt)}${mdetail}</div>
    ${method === 'card' ? '<div class="card pay-detail"><div class="note">فيزا / ماستركارد قريبًا</div></div>' : `<div class="card pay-detail"><div class="sec-title" style="margin:0 0 8px;font-size:17px">${LANG === 'en' ? '👇 Upload the transfer receipt here after payment' : '👇 ارفع إيصال التحويل هنا بعد الدفع'}</div>
      <div class="upl" style="margin:0"><input type="file" id="rcpt" accept="image/*,application/pdf"><div class="ok" id="rcpt-ok"></div></div>
      <button class="bigbtn" id="subrcpt" style="margin-top:12px" ${o.has_receipt ? '' : ''}>${o.has_receipt ? 'استبدال الإيصال' : 'اضغط هنا لتحميل الإيصال بعد الدفع'}</button>
      <div class="small" style="margin-top:8px">بعد الإرسال تراجع جوميا التحويل وتؤكد الدفع. حالة الطلب تتغير فقط بعد التأكد.</div></div>`}`;
  else pay = `<div class="note green">تم تأكيد الدفع. شكرًا لك.</div>`;
  return `${topbar('دفع وتتبع', 'طلب رقم ' + o.code)}<div class="screen" data-code="${o.code}" data-phone="${esc(phone)}">
    <div class="steps-bar"><div class="on">١ بياناتك</div><div class="on">٢ المستندات</div><div class="on">٣ دفع وتتبع</div></div>
    <div class="card"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${esc(o.applicant?.product_title || '')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      <div class="kv" style="margin-top:8px"><span class="k">رقم الطلب (احتفظ به)</span><span class="v">${o.code}</span><button class="copy" data-copy="${o.code}">نسخ</button></div></div>
    ${status}${pay}
    ${contactBtns('بخصوص طلبي رقم ' + o.code + ' (' + ((o.applicant&&o.applicant.product_title)||o.destination_ar||o.destination_en||'خدمة') + ')')}
  </div>${nav('orders')}`;
}

/* ----- track / orders ----- */
/* Trip countries: add packages/photos/prices per country in TRIP_DATA (empty = empty state). */
const TRIP_COUNTRIES = [
  { id: 'albania', cc: 'al', ar: 'ألبانيا', en: 'Albania' },
  { id: 'serbia', cc: 'rs', ar: 'صربيا', en: 'Serbia' },
  { id: 'montenegro', cc: 'me', ar: 'الجبل الأسود', en: 'Montenegro' },
  { id: 'north-macedonia', cc: 'mk', ar: 'مقدونيا الشمالية', en: 'North Macedonia' },
  { id: 'kosovo', cc: 'xk', ar: 'كوسوفو', en: 'Kosovo' },
  { id: 'moldova', cc: 'md', ar: 'مولدوفا', en: 'Moldova' }
];
const TRIP_DATA = {}; /* id -> { photos: [], landmarks: [], hotels: [], packages: [{ title, price, ... }] } */
function vTripCountry(id) {
  const c = TRIP_COUNTRIES.find(x => x.id === id);
  if (!c) return vTrips();
  const tr = (ar, en) => (LANG === 'en' ? en : ar);
  const name = LANG === 'en' ? c.en : c.ar;
  const d = TRIP_DATA[id] || {};
  const has = d.packages && d.packages.length;
  return `${topbar(tr('رحلات ' + name, name + ' trips'), tr('الرحلات الكاملة', 'Full trips'))}
  <div class="screen">
    <div class="card" style="display:flex;align-items:center;gap:12px;background:#0B3B30;color:#fff"><img class="flag" alt="" src="${flagUrl(c.cc)}" style="width:52px;height:37px;object-fit:cover;border-radius:5px" onerror="this.style.visibility='hidden'"><div style="font-weight:800;font-size:18px">${name}</div></div>
    ${has ? '' : `<div class="card" style="text-align:center;padding:28px 14px"><div class="muted" style="font-size:14px;line-height:1.8">${tr('باقات ' + name + ' هتظهر هنا', name + ' packages will appear here')}</div></div>`}
    <a class="card" href="#/trips" style="display:block;width:100%;box-sizing:border-box;text-align:center;font-weight:700;color:#0B4F3F">${tr('رجوع للرحلات الكاملة', 'Back to full trips')}</a>
  </div>${nav('trips')}`;
}
function vTrips() {
  const tr = (ar, en) => (LANG === 'en' ? en : ar);
  return `${topbar(tr('الرحلات الكاملة', 'Full trips'), tr('باقات الرحلات التي نوفّرها', 'The trips we provide'))}
  <div class="screen">
    <div class="muted" style="font-size:13.5px;font-weight:700;margin:2px 2px 10px">${tr('اختر رحلتك من الدول الموجودة بالأسفل', 'Choose your trip from the countries below.')}</div>
    <div class="card" style="text-align:center;padding:22px 14px"><div class="muted" style="font-size:13.5px;line-height:1.9">${tr('الرحلات الكاملة تُرتَّب حسب طلبك: ابعث لنا الدولة والتواريخ وعدد المسافرين على واتساب، ونرسل لك البرنامج والسعر.', 'Full trips are arranged on request: send us the country, the dates and the number of travellers on WhatsApp, and we send you the programme and the price.')}</div><a class="wabtn" style="background:#0A3D31;color:#fff;margin-top:12px;display:inline-block" href="https://wa.me/201068222064" target="_blank" rel="noopener">${tr('تواصل معنا على واتساب', 'Talk to us on WhatsApp')}</a></div>
  </div>${nav('trips')}`;
}
function vTrack() {
  return `${topbar('تتبع الطلب', 'أدخل رقم الطلب ورقم الموبايل')}<div class="screen"><form id="ftrack">
    <label class="f"><span>رقم الطلب</span><input class="in ltr" name="code" placeholder="GM-XXXXXX" required style="text-transform:uppercase"></label>
    <label class="f"><span>رقم الموبايل المسجل في الطلب</span><input class="in ltr" name="phone" type="tel" required></label>
    <button class="bigbtn" type="submit">بحث</button></form></div>${nav('orders')}`;
}
async function vOrders() {
  const mine = ls.get('gm_orders', []);
  const res = await Promise.all(mine.map(async m => { const { data } = await sb.rpc('get_order', { p_code: m.code, p_phone: m.phone }); return data; }));
  const rows = res.filter(Boolean).map(orderForDisplay).filter(o => o.order_status !== 'محذوف');
  return `${topbar('طلباتي', '', { back: false })}<div class="screen">
    ${rows.length ? rows.map(o => `<a class="card" style="display:block" href="#/pay/${o.code}"><div class="orow"><div><div class="dname">${esc(o.destination_ar || 'طلب طيران')}</div><div class="muted">${o.code} · ${new Date(o.created_at).toLocaleDateString('ar-EG')}</div></div><span class="badge b-${stCls(o.order_status)}">${esc(SL(o.order_status))}</span></div>
      ${cancellationNote(o)}${warningNote(o)}${o.applicant && o.applicant.persons ? personsLine(o) : ''}${o.applicant && o.applicant.persons ? personsLine(o) : ''}<div class="muted" style="margin-top:6px">الدفع: ${o.payment_status === 'تمام' ? 'تم الدفع' : o.payment_status === 'مرفوض' ? 'مرفوض' : o.has_receipt ? 'تحت الإجراء' : 'بانتظار الدفع'}</div></a>`).join('') : `<div class="card" style="text-align:center"><div class="muted">لا توجد طلبات على هذا الجهاز بعد</div></div>`}
    <a class="ghost" href="#/track">تتبع طلب برقم الطلب</a></div>${nav('orders')}`;
}

/* ----- flights (price search, booking on partner sites) ----- */
const FL_TO = [["ألبانيا", "Albania", "TIA"], ["تركيا", "Turkey", "IST"], ["جورجيا", "Georgia", "TBS"], ["أوزبكستان", "Uzbekistan", "TAS"], ["كينيا", "Kenya", "NBO"], ["سريلانكا", "Sri Lanka", "CMB"], ["تنزانيا", "Tanzania", "DAR"], ["إندونيسيا", "Indonesia", "DPS"], ["الأردن", "Jordan", "AMM"], ["تايلاند", "Thailand", "BKK"], ["نيبال", "Nepal", "KTM"], ["فيتنام", "Vietnam", "SGN"], ["الفلبين", "Philippines", "MNL"], ["ماليزيا", "Malaysia", "KUL"], ["المغرب", "Morocco", "CMN"], ["تونس", "Tunisia", "TUN"], ["الجزائر", "Algeria", "ALG"], ["السعودية", "Saudi Arabia", "RUH"], ["الإمارات", "United Arab Emirates", "DXB"], ["قطر", "Qatar", "DOH"], ["الكويت", "Kuwait", "KWI"], ["البحرين", "Bahrain", "BAH"], ["عُمان", "Oman", "MCT"], ["لبنان", "Lebanon", "BEY"], ["أذربيجان", "Azerbaijan", "GYD"], ["أرمينيا", "Armenia", "EVN"], ["صربيا", "Serbia", "BEG"], ["البوسنة", "Bosnia and Herzegovina", "SJJ"], ["مالديف", "Maldives", "MLE"], ["موريشيوس", "Mauritius", "MRU"], ["سيشل", "Seychelles", "SEZ"], ["إثيوبيا", "Ethiopia", "ADD"], ["جنوب أفريقيا", "South Africa", "JNB"], ["كمبوديا", "Cambodia", "PNH"], ["كولومبيا", "Colombia", "BOG"], ["البهاما", "Bahamas", "NAS"], ["بوليفيا", "Bolivia", "LPB"], ["السودان", "Sudan", "KRT"], ["الهند", "India", "DEL"], ["الصين", "China", "PEK"], ["اليابان", "Japan", "TYO"], ["كوريا الجنوبية", "South Korea", "ICN"], ["سنغافورة", "Singapore", "SIN"], ["بريطانيا", "United Kingdom", "LON"], ["فرنسا", "France", "PAR"], ["ألمانيا", "Germany", "FRA"], ["إيطاليا", "Italy", "ROM"], ["إسبانيا", "Spain", "MAD"], ["اليونان", "Greece", "ATH"], ["قبرص", "Cyprus", "LCA"], ["هولندا", "Netherlands", "AMS"], ["سويسرا", "Switzerland", "ZRH"], ["النمسا", "Austria", "VIE"], ["روسيا", "Russia", "MOW"], ["أمريكا", "United States", "NYC"], ["كندا", "Canada", "YTO"], ["البرازيل", "Brazil", "SAO"], ["أستراليا", "Australia", "SYD"], ["نيجيريا", "Nigeria", "LOS"], ["غانا", "Ghana", "ACC"], ["السنغال", "Senegal", "DSS"], ["أوغندا", "Uganda", "EBB"], ["رواندا", "Rwanda", "KGL"], ["زنزيبار (تنزانيا)", "Tanzania", "ZNZ"]];
const FL_FROM = [["القاهرة", "Cairo", "CAI"], ["الإسكندرية", "Alexandria", "HBE"], ["شرم الشيخ", "Sharm El Sheikh", "SSH"], ["الغردقة", "Hurghada", "HRG"], ["الأقصر", "Luxor", "LXR"], ["أسوان", "Aswan", "ASW"], ["الرياض", "Riyadh", "RUH"], ["جدة", "Jeddah", "JED"], ["دبي", "Dubai", "DXB"], ["عمّان", "Amman", "AMM"], ["بغداد", "Baghdad", "BGW"], ["صنعاء", "Sanaa", "SAH"], ["تونس", "Tunis", "TUN"], ["الدار البيضاء", "Casablanca", "CMN"]];
const FL_AIR = [["مصر للطيران", "https://www.egyptair.com/ar"], ["إير كايرو", "https://www.aircairo.com/"], ["نايل إير", "https://www.nileair.com/"], ["الخطوط السعودية", "https://www.saudia.com/"], ["طيران ناس", "https://www.flynas.com/ar"], ["الخطوط التركية", "https://www.turkishairlines.com/ar-int/"], ["طيران الإمارات", "https://www.emirates.com/eg/arabic/"], ["القطرية", "https://www.qatarairways.com/ar-eg/homepage.html"], ["الاتحاد", "https://www.etihad.com/ar-eg"], ["فلاي دبي", "https://www.flydubai.com/ar/"], ["العربية للطيران", "https://www.airarabia.com/ar"], ["الملكية الأردنية", "https://www.rj.com/ar"], ["بيجاسوس", "https://www.flypgs.com/ar"], ["ويز إير", "https://wizzair.com/"], ["الخطوط الإثيوبية", "https://www.ethiopianairlines.com/"]];
function flLookup(list, v) { v = (v || '').trim(); return list.find(x => x[0] === v || x[1].toLowerCase() === v.toLowerCase()); }
const FL_NAMES = {"IA":"Iraqi Airways","CZ":"China Southern Airlines","0I":"Meraj Airlines","VR":"Cabo Verde Airlines","LS":"Jet2.com","XL":"LATAM Airlines Ecuador","SM":"Air Cairo","NW":"Northwest Airlines","IP":"Pelita Air","R0":"Sapsan","3E":"Electra Airways","CS":"Chair Airlines","OT":"Aeropelican Air Services","3D":"DoKaSch","PN":"West Air","UT":"Utair","УТ":"Turukhan","НИ":"Khabarovsk Avia","9F":"Eurostar","2O":"Redemption Inc.","X3":"TUI fly Deutschland","DM":"Arajet","DE":"Condor","Q8":"Trans Air Congo","RL":"Royal Flight","KS":"FlyJaya","TT":"Texel Air Ltd","HX":"Hong Kong Airlines","2М":"Moldavian Airlines","2N":"NG Eagle","VV":"Pattaya Airways","P5":"Wingo","UL":"SriLankan Airlines","AA":"American Airlines","5C":"Challenge Airlines IL","B4":"BeOnd","Q3":"Anguilla Air Services","VK":"ValueJet","ML":"Sky Mali","C1":"Tectimes Sudamerica","5J":"Cebu Pacific","OP":"PassionAir","Z4":"Fly Red Sea","MM":"Peach","TO":"Transavia France","4N":"Air North","SP":"SATA Air Azores","IV":"GP Aviation","CD":"Corendon Dutch Airlines","WB":"RwandAir","VU":"Vietravel Airlines","B6":"jetBlue","TC":"Air Tanzania","FJ":"Fiji Airways","BP":"Air Botswana","IW":"Wings Air","LY":"EL AL","7M":"MAYAir","ИГ":"Komiaviatrans","SV":"Saudia","ZV":"Aerus","4S":"Red Sea Airlines","6D":"SmartWings Slovakia","BC":"Skymark Airlines","N8":"National Airlines","TN":"Air Tahiti Nui","6V":"Levu","9R":"SATENA","L5":"Red Air","LK":"Lao Skyway","SW":"Air Namibia","I7":"IndiaOne Air","W7":"Wings of Lebanon","3C":"Air Chathams","H9":"Himalaya Airlines","C5":"CommutAir","N2":"aero","AF":"Air France","TS":"Air Transat","KZ":"Nippon Cargo Airlines","L6":"Mauritania Airlines","PR":"Philippine Airlines","D7":"AirAsia X","K4":"Kalitta Air","OE":"Fly One (Romania)","1Y":"Electronic Data Systems Corporation","F7":"iFly","IH":"Southern Sky Airlines","1F":"INFINI Travel Information, Inc.","VT":"Air Tahiti","SL":"Thai Lion Air","UR":"Uganda Airlines","6Y":"SmartLynx Airlines Estonia","O4":"Andes Lineas Aereas","ПЭ":"Sochitransaero","CR":"UBM Aviation - OAG","CJ":"BA Cityflyer","9K":"Cape Air","TI":"Tailwind Airlines","ZT":"Titan Airways Limited","G8":"Guyane Express Fly","4O":"Air Montenegro","W8":"Cargojet Airways Ltd.","P2":"AirKenya","GT":"Air Guilin","MA":"Elitavia Malta","8E":"Bering Air","ZK":"Great Lakes Airlines","WL":"World Atlantic Airlines","M6":"Amerijet International Inc.","IN":"NAM Air","WA":"KLM Cityhopper","MZ":"Amakusa Airlines","ZI":"Aigle Azur","0E":"Northwest","B2":"Belavia","SY":"Sun Country Airlines","EQ":"TAME","BX":"Air Busan","OU":"Croatia Airlines","PF":"Primera Air","RK":"Ryanair UK","SI":"Blue Islands","JA":"JetSmart","FM":"Shanghai Airlines","7K":"MetroJet","W5":"Mahan Air","Y4":"Volaris","OA":"Olympic Air","NP":"Nile Air","R4":"Rano Air","NI":"Portugalia Airlines","RB":"SyrianAir","J2":"Azerbaijan Airlines","U4":"Buddha Air","QC":"Camair-Co","PX":"Air Niugini","MT":"Thomas Cook Airlines","SD":"Sudan Airways","HP":"PopulAir","LH":"Lufthansa","I8":"Izhavia","UU":"Air Austral","7D":"Maluti Sky","XM":"Zimex Aviation","8N":"Regional Air","7U":"Alpha Air Transport","LV":"Airzena","JG":"Airline Container Leasing Inc.","Y2":"Air Century","ZW":"Air Wisconsin","3A":"CKS Ferry","GP":"APG Airlines","B0":"La Compagnie","J0":"Buffalo Airways Ltd.","9U":"Air Moldova","UV":"Universal Airways","NT":"Binter Canarias","HB":"Greater Bay Airlines","1T":"Airfast Indonesia","UJ":"AlMasria Universal Airlines","RR":"Buzz","Y1":"Travel Technology Interactive SA","XJ":"Thai AirAsia X","5Z":"CemAir","P9":"APA Guam","AK":"AirAsia","TY":"Air Caledonie","8S":"Galistair","B3":"Bhutan Airlines","GK":"Jetstar Japan","DB":"Brit Air","HN":"Heston Airlines","ZA":"Sky Angkor Airlines","DS":"easyJet","KA":"Aero Nomad Airlines","8T":"Air Tindi","XQ":"SunExpress","CU":"Cubana","UE":"Ultimate Jet","PO":"Polar Air Cargo Worldwide, Inc.","KE":"Korean Air","CL":"Lufthansa CityLine","K9":"TezJet","QU":"Skyline Express Airline","LE":"St Barth Executive","ДЕ":"Kamchatka Aviation Enterprise","K6":"Air Cambodia","V3":"Carpatair","TE":"SkyTaxi","Ж1":"Azerbaijan Railways","BA":"British Airways","1P":"Worldspan","XH":"Special Ground Handling Service -XH","MC":"Air Mobility Command","DL":"Delta","6I":"Air Alsie","HK":"Skippers Aviation","TJ":"Tradewind Aviation","JF":"Jet Asia Airways","VD":"Vieques Air Link","ЖВ":"Estonian Railways","8M":"Myanmar Airways International","HV":"Transavia","Z0":"Norse Atlantic UK","AI":"Air India","YQ":"TAR México","ЖА":"Uzbek railway","G6":"Fly Arna","EB":"Wamos Air","8H":"BH Air","WU":"Western Air (Bahamas)","JW":"Vanilla Air","6J":"Solaseed Air","R1":"Zapways, Inc.","KW":"AeroStan","KT":"AirAsia Cambodia","LT":"LongJiang Airlines","BE":"Flybe","ZN":"Zambia Airways","4Y":"Discover Airlines","P3":"Porter Airlines","0A":"Emetebe Airlines","VO":"Universal Air","8I":"Insel Air Aruba","7C":"Jeju Air","SG":"SpiceJet","DI":"Marabu","DP":"Pobeda","9S":"Air Samarkand","АЧ":"2nd Arkhangelsk United Aviation Division","RC":"Atlantic Airways","AD":"Azul Airlines","QT":"Tampa Cargo","MK":"Air Mauritius","2F":"Azul Conecta","HU":"Hainan Airlines","T4":"TRIP Linhas Aéreas","GG":"Sky Lease I, Inc.","XB":"IATA - Clearing HouseInternational Air Transport Association","KH":"Kyrgyz Air","U7":"Tashkent Air","FA":"FlySafair","6B":"TUIfly Nordiс","E3":"East Asia Airlines","Y7":"NordStar","0Q":"Hydro - Quebec","R6":"DAT LT","WS":"WestJet","N4":"Nordwind Airlines","BS":"US-Bangla Airlines","XK":"Air Corsica","0M":"Premier Airlines","6T":"Longtail Aviation","9T":"ACT Havayollari A.S.","LU":"LATAM Airlines Chile","6F":"Fox Air","XZ":"AeroItalia","F9":"Frontier Airlines","AH":"Air Algerie","S2":"JetLite","C2":"CEIBA Intercontinental","EN":"AirDolomiti","JT":"Lion Air","1V":"Galileo International","AM":"Aeromexico","EG":"Ernest Airlines","O7":"Orenburzhye","B7":"Uni Air","6A":"Armenia Airways","J1":"OneJet","5G":"Shirak Avia","OQ":"Chongqing Airlines","KJ":"Air Incheon","H6":"European Air Charter","ТФ":"Avia Traffic Company","BK":"Okay Airways","PE":"People's","4X":"Avion Express Malta","EE":"Enugu Air","PC":"Pegasus Airlines","QP":"Akasa Air","L9":"Lumiwings","N6":"Nomad Aviation (PTY) Ltd.","SZ":"Somon Air","KC":"Air Astana","RJ":"Royal Jordanian","AW":"Africa World Airlines","UF":"Petroleum Air Services","SU":"Aeroflot","EZ":"Sun-Air","N7":"NORRA","IB":"Iberia","WJ":"JetSmart Argentina","BB":"Seaborne Airlines","FN":"Fastjet Zimbabwe","7E":"Sylt Air GmbH","GW":"GetJet Airlines","KY":"Kunming Airlines","5M":"Hi Fly Ltd","IR":"Iran Air","BF":"French Bee","5F":"Fly One","MF":"Xiamen Airlines","0O":"Air Ocean Airlines","RF":"Aero K","JP":"Adria Airways","A7":"Air Niamey","K2":"Yute Commuter Services","9Q":"Caicos Express Airways","HM":"Air Seychelles","LN":"Libyan Airlines","O6":"Avianca Brazil","A2":"Animawings","5W":"Wizz Air Abu Dhabi","S5":"Star Air","XA":"ARINC(Aeronautical Radio, Inc.)","2L":"Helvetic Airways","QF":"Qantas","UH":"Silk Avia","M3":"North Flying","KU":"Kuwait Airways","FX":"FedEx","OR":"TUIfly Netherlands","WV":"FlyNamibia","GS":"Tianjin Airlines","SX":"SkyWork Airlines","7T":"Trenitalia","HJ":"Humo Air","Ж2":"Armenian Railway","IE":"Solomon Airlines","O9":"NOVA Airlines","LO":"LOT Polish","LP":"LATAM Airlines Peru","P4":"Air Peace","A3":"Aegean Airlines","YS":"Flightlink","D2":"Severstal Air Company","1L":"CitizenPlane","2G":"Angara Airlines","H5":"CM Airlines","MW":"Malta Air","WF":"Widerøe","BT":"airBaltic","K7":"Mingalar","HO":"Juneyao Airlines","T7":"Twin Jet","LD":"AHK Air Hong Kong Limited","Ж4":"Georgian Railway","4H":"Air Congo","7Y":"Mann Yadanarpon Airlines","7Q":"FlyOne Asia","VI":"Volga-Dnepr Airlines","E9":"Iberojet","UX":"Air Europa","JC":"Japan Air Commuter","WT":"Swiftair","LC":"La Costeña","YC":"Yamal Airlines","LR":"avianca airlines Costa Rica","P1":"Public Charters","YM":"Montenegro Airlines","ZJ":"Zambezi Airlines","Ж0":"Turkmen Railway","OI":"Hinterland Aviation","UO":"HK Express","VB":"Viva Aerobus","KQ":"Kenya Airways","TZ":"Scoot","AS":"Alaska Airlines","WR":"WestJet Encore","BO":"BB Airways","4J":"JetAir Caribbean","R2":"Transair Senegal","HC":"Air Senegal","PK":"PIA","Ж3":"Belarusian Railway","II":"IBC Airways","T8":"Terra Avia","T3":"Eastern Airways","QZ":"Indonesia AirAsia","YJ":"Asian Wings Airways","AY":"Finnair","EP":"Iran Aseman Airlines","MS":"Egyptair","AJ":"Aztec Airways","8W":"Fly All Ways","4G":"Gazpromavia","8F":"STP Airways","X1":"Hahn Air Technologies","VH":"Viva Air Colombia","J5":"Alaska Seaplanes","IL":"Trigana Air Service","F1":"Farelogix","ГК":"Kosmos","7Z":"Z Air","9N":"Tropic Air","JN":"J&M Alaska Air","MU":"China Eastern","9B":"AccesRail","АЯ":"Aeroservis","SQ":"Singapore Airlines","FH":"Freebird Airlines","4V":"SkyUp Nistru","YU":"EuroAtlantic Airways","ВГ":"Vologda Air Company","Y9":"Lynx Air","MI":"SilkAir","DG":"Cebgo","HH":"Qanot Sharq","WX":"Cityjet","E4":"Enter Air","QH":"Bamboo Airways","JY":"InterCaribbean Airways","3L":"Air Arabia Abu Dhabi","K3":"Taquan Air","XS":"SITA - Airlines WorldwideTelecommunications and Information Svcs","СЛ":"SiLA","AB":"Bonza","HA":"Hawaiian Airlines","SJ":"Sriwijaya Air","IM":"JSC Aircompany ATMA","YW":"Iberia Regional by Air Nostrum","S1":"Lufthansa Systems","NU":"Japan Transocean Air","7F":"First Air","D4":"Georgian Wings","NH":"All Nippon Airways","J3":"Northwestern Air","XP":"Avelo Airlines","9G":"Sun PhuQuoc Airways","OJ":"NyxAir","8Y":"Skybus UK","X8":"Airmax S.A.","S9":"Starbow","ZL":"Rex - Regional Express","2C":"SNCF","B9":"Iran Airtour","W3":"Arik Air","9H":"Air Changan","Q6":"Volaris Costa Rica","IC":"Fly91","XG":"SunExpress Deutschland","ГЭ":"Flybusteam","MJ":"Myway Airlines","UK":"Vistara","VF":"Ajet","2U":"FlyKhiva","JM":"Jambojet","G3":"Gol Transportes Aéreos","KF":"Blue1","VG":"VLM Airlines","DR":"Ruili Airlines","5U":"TAG Airlines","CF":"China Postal Airlines Ltd.","Q2":"Maldivian","Э2":"Transdir","AZ":"ITA Airways","U5":"SkyUp MT","QK":"Air Canada Express","WH":"Wingo (Panama)","PB":"PAL Airlines","UZ":"Buraq Air","PA":"airblue","EI":"Aer Lingus","LM":"Loganair","NN":"VIM Airlines","KV":"KrasAvia","YH":"Sunsplash Aviation, LLC.","NS":"Hebei Airlines","BD":"Budget Lines","FF":"Airshop B.V.","JQ":"Jetstar","ZD":"EWA Air","EF":"Fly CamInter","TQ":"Tandem Aero","GA":"Garuda Indonesia","H7":"HiSky","6N":"Niger Airlines","AR":"Aerolineas Argentinas","1X":"Fly Branson Travel dba Branson AirExpress","GC":"Global Feeder Services","NF":"Air Vanuatu","OO":"SkyWest Airlines","ID":"Batik Air","ZR":"Aviacon Zitotrans Air Company JSC","КБ":"Kostroma Air","O2":"Linear Air","P8":"SprintAir","OS":"Austrian Airlines","0S":"Sunday Airlines","БА":"Balkan","SK":"SAS Scandinavian","ZQ":"German Airways","9L":"West Link Airlines","X5":"Air Europa Express","R5":"Jordan Aviation","JS":"Air Koryo","V6":"Serve Air","0R":"Renegade Air","JO":"Jonika Airlines","Z6":"Dniproavia","BG":"Biman Bangladesh Airlines","4L":"OneClick","ET":"Ethiopian Airlines","QB":"Qeshm Air","8G":"Aero Dili","YN":"Air Creebec","XX":"Major Airline","M0":"Aero Mongolia","N0":"Norse Atlantic Airways","NY":"Air Iceland Connect","6Z":"Euro-Asia Air","АП":"Amur Avia","CN":"Grand China Air","0L":"Lodyssey","0X":"Air Excel","VJ":"Vietjet","HE":"Air Berlin","AT":"Royal Air Maroc","K1":"SkyFru","GY":"Colorful Guizhou Airlines","IZ":"Arkia","TL":"Airnorth","C7":"Cinnamon Air","ЖД":"Kyrgyz Railways","5B":"Bassaka Air","3F":"FLYONE Armenia","E2":"AirHaifa","KR":"Cambodia Airways","EC":"easyJet","9I":"Alliance Air","AL":"ALPAVIA","8B":"Transnusa","SN":"Brussels Airlines","HS":"Héli Sécurité Hélicopter Airline","GV":"Grant Aviation","YR":"Grand Canyon Scenic Airlines","FS":"FlyArystan","LJ":"Jin Air","SS":"Corsair International","GB":"ABX Air, Inc.","2I":"Star Peru","XU":"African Express Airways","7S":"Arctic Transportation Services, Inc Ryan Air","ZF":"AZUR Air","KG":"Denver Air Connection (DAC)","LW":"Lauda Europe","OW":"Skyward Airlines","A0":"BA Euroflyer","KB":"Drukair","NE":"flyplus","5Y":"Atlas Air","UD":"UR Airlines","TU":"Tunisair","ST":"Air Thanlwin","RI":"Tigerair Mandala","LX":"SWISS","J8":"Berjaya Air","1K":"MixVel","CC":"Air Atlanta Icelandic","QW":"Qingdao Airlines","WW":"WOW Air","YI":"Fly OYA","0H":"Uzbekistan Express","QS":"SmartWings Czechia","MH":"Malaysia Airlines","DF":"Condor","RG":"Rotana Jet","VA":"Virgin Australia","FR":"Ryanair","Q9":"Green Africa Airways","RO":"Tarom","7L":"Silk Way West Airlines","TR":"Scoot","3R":"Divi Divi Air","L8":"Lulutai Airlines","7P":"Air Panama","ZP":"Paranair","R7":"Aserca Airlines","9Z":"Siam Wings Airlines","ER":"Serene Air","44":"IHY Izmir Havayollari A.S.","XF":"Vladivostok Air","PU":"Plus Ultra Lineas Aereas","55":"Buta Airways","XR":"Corendon Airlines Europe","4R":"Star East Airlines","I5":"AIX Connect","DV":"SCAT","FG":"Ariana Afghan Airlines","PQ":"SkyUp Airlines","S7":"S7 Airlines","ZM":"Air Manas","QX":"Horizon Air","Q4":"Euroairlines","L3":"DHL de Guatemala","8A":"Panama Airways","Z7":"Amaszonas Uruguay","FL":"Fly Lili","7N":"PAWA Dominicana","2R":"Sunlight Air","AV":"avianca airlines","MQ":"Envoy Air","WK":"Edelweiss Air","VX":"Virgin America","UI":"Auric Air","Ж6":"Latvian Railways","EU":"Chengdu Airlines","MY":"AirBorneo","VW":"Aeromar","0D":"Finist'air","BL":"Pacific Airlines","KP":"ASKY Airlines","00":"LANHSA","NC":"Northern Air Cargo","X4":"SeaPort Airlines","GU":"avianca Guatemala","JE":"Mango","DJ":"Air Djibouti","ZU":"SUN-AIR","F0":"Fly Jordan","3G":"Gambia Bird Airlines","YX":"Republic Airways","1M":"JSC Transport Automated InformationSystems - TAIS","YT":"Yeti Airlines","QY":"European Air Transport","2A":"Deutsche Bahn AG","JI":"Armenian Airlines","H4":"HiSky Europe","G2":"GullivAir","R8":"Sky Fru","VY":"Vueling","TP":"TAP Air Portugal","AO":"Australian Airlines","HZ":"Aurora","IX":"Air India Express","F4":"Air Flamenco","9V":"Avior Airlines","I2":"Iberia Express","D5":"DHL Aero Expreso S.A.","RQ":"Kam Air","BI":"Royal Brunei Airlines","NJ":"Ghadames Air","VZ":"Thai Vietjet Air","5V":"Everts Air Cargo","C4":"Conquest Air, Inc.","EA":"Eastern Air Lines","MX":"Breeze Airways","UQ":"Urumqi Air","I9":"Central Airlines","RT":"UVT Aero","VM":"Max Air","NV":"Chingis Airlines","UC":"LAN Chile Cargo","XV":"BVI Airways","OG":"PLAY","4F":"Freedom Airline Express","OZ":"Asiana Airlines","6G":"Go2Sky","DW":"Shohin Airlines","OD":"Batik Air Malaysia","UB":"Myanmar National Airlines","VS":"Virgin Atlantic","9X":"Southern Airways Express","QA":"Cimber","QV":"Lao Airlines","СИ":"Arktika","FV":"Rossiya Airlines","NQ":"Air Japan","XT":"Aerlink","LQ":"Lanmei Airlines","U1":"Videcom International Limited","NM":"Air Moana","V5":"Aerovias DAP","XI":"Aeronautical Telecommunications Ltd.(AEROTEL)","FI":"Icelandair","T5":"Turkmenistan Airlines","3K":"Jetstar Asia","5L":"Liat Air","0C":"AIS Airlines","P6":"Pascan Aviation","TF":"BRA","KM":"KM Malta Airlines","6W":"FlyBosnia","BN":"Luxwing","RX":"Riyadh Air","PD":"Porter Airlines Canada","FU":"Fuzhou Airlines","C6":"Centrum Air","T0":"Avianca Peru","D6":"Sunrise Dominicana","JZ":"JetSmart Peru","IO":"IrAero","F8":"Flair Airlines","3P":"World2Fly (Portugal)","V0":"Conviasa","V9":"Van Air Europe","ЖБ":"Ukrainian Railways","N9":"Shree Airlines","WP":"Island Air","BZ":"Blue Bird Airways","МН":"Kulula","SA":"South African Airways","DC":"Volo","9D":"Tian Jiao Airlines","H8":"Sky Airline Peru","LA":"LATAM Airlines Group","Ж9":"Tajik Railway","AE":"Mandarin Airlines","MG":"Eznis Airways","HI":"Papillon Airways","KI":"SKS Airways","AU":"Austral Lineas Aereas","CO":"Cobalt Air","E8":"Tayaran Jet","GO":"ULS Airlines Cargo","9M":"Central Mountain Air","KN":"China United Airlines","GE":"LIFT Airline","RM":"Air Dilijans","ЕП":"Armenia Airways","YV":"Mesa Airlines","AX":"Air X Charter","1G":"Travelport Global Distribution SystemB.V.","JR":"Joy Air","IY":"Yemenia","0T":"Total Linhas Aereas","BJ":"Nouvelair","A8":"AeroLink","NZ":"Air New Zealand","7J":"Tajik Air","P0":"Proflight Zambia","EM":"Empire Airlines","FQ":"Crown Airlines","FW":"Ibex Airlines","MD":"Air Madagascar","0G":"Grumeti Air","HQ":"Thomas Cook Airlines Belgium","FE":"FAT Far Eastern Air Transport","QN":"Skytrans Australia","NG":"NovAir","DN":"Dan Air","0N":"Jonair","I4":"Island Air Express","9C":"Spring Airlines","UP":"Bahamasair","FP":"Fly Pro","TA":"avianca airlines El Salvador","AQ":"9 Air","2T":"BermudAir","1U":"ITA Software Inc.","5T":"Canadian North","U6":"Ural Airlines","9J":"Dana Air","M4":"Mistral Air","6R":"ALROSA","KD":"Kalstar Aviation","7W":"Windrose Airlines","5R":"Rutaca Airlines","VC":"Aleutian Airways","ЮЭ":"UTair","J9":"Jazeera Airways","YE":"YANAIR","ЛЩ":"LUKOIL AVIA","M8":"SkyJet Airlines","KK":"LEAV Aviation","5A":"Lanexang Airways International","1Z":"Bird Information Systems Pvt. Ltd.","4Q":"Safi Airways","U2":"easyJet","QD":"Dobrolet","1B":"Abacus International Pte. Ltd.","WO":"Swoop","C3":"Trade Air","CQ":"Coastal Aviation","1I":"Varesh Airlines","F5":"Aerotranscargo","H1":"Hahn Air","BM":"BMI regional","J6":"JetSMART Colombia","B1":"TAB - Transportes Aéreos Bolivianos","Z2":"Philippines AirAsia","S6":"Sunrise Airways","PZ":"LATAM Airlines Paraguay","ZZ":"American Eagle","2M":"Maya Island Air","EL":"Ellinair","Ж7":"Lithuanian Railways","2V":"Amtrak","ТГ":"Taiga","KL":"KLM","MR":"Hunnu Air","NO":"Neos","8P":"Pacific Coastal Airlines","XE":"JSX Air","X9":"Avion Express Lithuania","TK":"Turkish Airlines","TB":"TUI fly Belgium","TM":"Air Mozambique","1C":"A-ICE","6O":"Iberojet","IG":"Global Aviation (GEA)","W2":"FlexFlight","EO":"Ikar","HW":"North-Wright Airways","PT":"Piedmont Airlines","Z3":"Avion Express Brasil","Ж8":"Moldovan Railway","QL":"LASER Airlines","L2":"Lynden Air Cargo, LLC","RE":"Airhub Airlines","4W":"Warbelows Air","GJ":"Loong Air","8V":"Wright Air Service","N3":"Volaris El Salvador","ZE":"Eastar Jet","ZH":"Shenzhen Airlines","D9":"Daallo Airlines (Somalia)","DU":"Sky Jet","OM":"MIAT Mongolian Airlines","0P":"Silver Air","CB":"Trans Caribbean Air","BU":"flyCAA","RV":"Air Canada Rouge","7H":"New Pacific Airlines","0K":"GlobeAir","LZ":"Air Link","3T":"Tarco Aviation","G5":"China Express Airlines","TG":"THAI Airways","2Q":"Air Cargo Carriers, LLC.","ZS":"JSC Kazaviaspas","PP":"Jet Aviation Business","7V":"Federal Air","8U":"Afriqiyah Airways","6E":"IndiGo","3X":"Premier Trans Aire Inc.","OK":"CSA Czech Airlines","2H":"Eurostar","1N":"Navitaire","HF":"Air Cote D'Ivoire","IT":"Tigerair Taiwan","1A":"Amadeus IT Group SA","CA":"Air China","DD":"Nok Air","LL":"Level","D8":"Norwegian Air Sweden","9E":"Endeavor Air","YB":"Harbour Air Seaplanes","0U":"Speed train","EX":"avianca express","G7":"GoJet","VQ":"Novoair","0J":"Premium Jet AG","XD":"Air Transport Association of Americad\\b\\a Airlines for America","ZY":"Sky Airlines","O8":"Marathon Airlines","Y5":"Hayways","CM":"Copa Airlines","IS":"Sepehran Airlines","CH":"Bemidji Airlines","DQ":"Alexandria Airlines","PH":"Phoenix Air","LG":"Luxair","7B":"Bees Airline","9W":"Jet Airways","PG":"Bangkok Airways","GX":"GX Airlines","7O":"SmartWings Hungary","A6":"Air Travel","PV":"St Barth Commuter","3W":"Malawi Airlines","X6":"Challenge Air Cargo Ltd","3Y":"Kartika Airlines","SB":"Aircalin","6U":"Air Cargo Germany","EK":"Emirates","VP":"Villa Air","0W":"AS SALAAM AIR","L1":"E-Savtravel","6H":"Israir Airlines","G4":"Allegiant Air","G9":"Air Arabia","Z9":"Polaris","8Z":"Congo Airways","YK":"Avia Traffic Company","OH":"PSA Airlines","TX":"Air Caraibes","VL":"Lufthansa City Airlines","8J":"EcoJet","2W":"World2Fly","LB":"Bul Air","5Q":"BQB Lineas Aereas","NA":"Nomad Aviation","HG":"Niki","XO":"SEAir International","9P":"FlyJinnah","ME":"Middle East Airlines","YY":"Major Airline","GD":"Nexus Airlines","CW":"SkyWest Charter","F3":"flyadeal","CX":"Cathay Pacific","QR":"Qatar Airways","DX":"DAT","DK":"Sunclass Airlines","AN":"Advanced Air","JV":"Bearskin Airlines","2Y":"PT. My Indo Airlines","EW":"Eurowings","U9":"Tatarstan Airlines","RN":"Eswatini Air","4A":"ATSA Airlines","A4":"Azimuth","GF":"Gulf Air","BQ":"SkyAlps","J4":"Badr Airlines","MV":"Air Mediterranean","V2":"Avialeasing Aviation Company","6M":"Maximus Air","RU":"AirBridgeCargo","DT":"TAAG Angola","J7":"FlyGabon","CK":"China Cargo Airlines","UY":"Umza Air","5K":"Springjet","PL":"Southern Air Charter","MN":"Asman Airlines","ED":"AirExplore","OF":"Overland Airways","Q1":"Sqiva Sistem","XW":"NokScoot","T9":"Turpial Airlines","ES":"Aerolíneas Estelar","XN":"XpressAir","8R":"Amelia","M2":"MHS Aviation (Germany)","FD":"Thai AirAsia","FC":"Link Airways","W9":"Wizz Air UK","P7":"Small Planet Airlines Poland","W1":"World Ticket Ltd","5H":"ASL Airlines Ireland","W6":"Wizz Air","YO":"Heli Air Monaco","QO":"Quikjet Cargo Airlines Pvt. Ltd","SR":"SundAir","E6":"Eurowings (Malta)","5I":"Alsa Grupo SLU","PS":"UIA","WY":"Oman Air","VN":"Vietnam Airlines","ZB":"Air Albania","0Z":"Magnicharters","3V":"ASL Airways","SF":"Tassili Airlines","BV":"Toki Air","UM":"Air Zimbabwe","1D":"Radixx Solutions International, Inc.","A9":"Georgian Airways","M9":"Motor Sich Airlines","R3":"Yakutia Airlines","E7":"Equaflight","W4":"Wizz Air Malta","WE":"Parata Air","1H":"JSC \"Sirena-Travel\"","7A":"Express Airline","H2":"Sky Airline","4E":"Stabo Air Limited","TH":"Raya Airways Sdn. Bhd.dba Raya Airways","RY":"Jiangxi Air","2D":"Eastern Airlines, LLC","C8":"Cronos Airlines","PI":"Polar Airlines","A1":"A.P.G. Distribution System","F2":"Safarilink Aviation","0B":"Blue Air","I3":"InnoAviation","4K":"Kenn Borek Air","YP":"Air Premia","АД":"ChukotAVIA","RD":"French Armed Forces","1S":"Sabre Inc.","IF":"Fly Baghdad","ZG":"ZIPAIR","SC":"Shandong Airlines","8K":"K-Mile Air Co. Ltd","GZ":"Air Rarotonga","7I":"Air Libya","01":"JetHunter","ZX":"Air Canada Express","AP":"AlbaStar","GL":"Air Greenland","WC":"Islena de Inversiones S.A. de C.V.dba Islena Airlines","HY":"Uzbekistan Airways","MB":"MNG Airlines","BH":"Basra Airlines","K5":"Kalitta Charters II","GR":"Aurigny","JX":"STARLUX Airlines","DO":"Sky High Dominicana","Ж5":"Kazakh Railway","4U":"XEJet","DH":"FlyAden","BY":"TUI Airways","RS":"Air Seoul","NK":"Spirit Airlines","PJ":"Air Saint Pierre","S3":"SATCO","2P":"PAL Express","3M":"Silver Airways","JL":"Japan Airlines","PY":"Surinam Airways","WM":"Winair","AG":"Aruba Airlines","OV":"SalamAir","B8":"Eritrean Airlines","US":"Silk Avia","AC":"Air Canada","L7":"Linea Aerea Carguera de Colombia S.A.","YG":"YTO Cargo Airlines","I6":"IRYO","MP":"Martinair","RZ":"SANSA","4Z":"Airlink","JD":"Beijing Capital Airlines","RA":"Nepal Airlines","JH":"Fuji Dream Airlines","FT":"FlyEgypt","QI":"Ibom Air","H3":"Hello Jets","WG":"Sunwing Airlines","PW":"Precision Air","QJ":"Jet Airways Inc.","3O":"Air Arabia Maroc","JU":"Air Serbia","FO":"Flybondi","CV":"Cargolux","TV":"Xizang Airlines","RH":"Hong Kong Air Cargo Carrier Limited","CI":"China Airlines","GQ":"Sky Express Greece","M7":"Mas de Carga S.A. de C.V. dba Masair","JJ":"LATAM Airlines Brasil","1E":"Travelsky Technology Limited","ZO":"Zagros Airlines","4D":"FLYYO","YF":"Department of National Defence","M5":"Kenmore Air","FB":"Bulgaria Air","RW":"Royal Air Philippines","HT":"Air Horizont","QM":"Monacair","9A":"Eaglexpress Air Charter Sdn.Bhd.dbaEaglexpress Air","CE":"Chalair Aviation","5N":"Smartavia","YD":"Ascend Airways","UN":"United Nigeria Airlines","V7":"Volotea","RP":"BASe Airlines","2B":"Ak Bars Aero","PM":"Canaryfly","СД":"SKOL","L4":"The Landline Company","РЖ":"Russian Railways","4T":"Rise Air","OB":"Boliviana de Aviación","HD":"Air Do","UW":"Uni-Top Airlines","5P":"Pyramids Airlines","FZ":"Flydubai","MO":"Calm Air","4M":"Mavi Gok Airlines","ZC":"Korongo Airlines","S8":"Sounds Air","ON":"Nauru Airlines","OY":"Omni Air International","5X":"UPS","UA":"United Airlines","T2":"Nakina Air Service","EV":"ExpressJet","7R":"RusLine","D0":"DHL Air Limited","OL":"Samoa Airways","S4":"Azores Airlines","2S":"Southwind airlines","3H":"Air Inuit","2Z":"VOEPASS Linhas Aéreas","F6":"Fly2Sky","8D":"FitsAir","0F":"FlyALS","5D":"Aeromexico Connect","8L":"Lucky Air","CT":"Air Atlanta Europe","8C":"Air Transport International L.L.C.","CP":"Compass Airlines","DY":"Norwegian Air Shuttle","TD":"Tbilisi Airways","IJ":"Spring Japan","Q7":"SkyBahamas","HR":"Hahn Air","BW":"Caribbean Airlines","EH":"ANA Wings","4P":"Air Arabia Dammam","OC":"Oriental Air Bridge","O3":"SF Airlines Company Ltd","E5":"Air Arabia Egypt","S0":"Aerolineas Sosa","KX":"Cayman Airways","BR":"EVA Air","U8":"Tus Airways","1J":"Navios Evolusi Solusindo","XC":"Corendon Airlines","IK":"Air Kiribati","TW":"Trinity Airways","3Q":"KC International Airlines","GM":"Chair Airlines","GH":"Georgian Airlines","CG":"PNG Air","7G":"StarFlyer","EY":"Etihad Airways","6L":"Aklak Air","3N":"Airline Urga","NB":"Berniq Airways","EJ":"ECAir - Equatorial Congo Airlines","4C":"LATAM Airlines Colombia","Z8":"Amaszonas","CY":"Cyprus Airways","SE":"Sky Vision Airlines","НЯ":"Naryan-Mar Airlines","5E":"Aero","5S":"Global Aviation Services Group","VE":"Clic","B5":"BBN Airlines","2J":"Air Burkina","XY":"Flynas","NL":"Shaheen Air","8Q":"Onur Air","Q5":"40-Mile Air","IQ":"Vietjet Qazaqstan","QG":"Citilink","YL":"Libyan Wings","OX":"Orient Thai Airlines","SH":"Sharp Airlines","ND":"Sky Wings Airlines","WI":"White Airways","0V":"Heron Aviation","JB":"Helijet","5O":"ASL Airlines France","X7":"Challenge Airlines BE","ДА":"Dalnerechensk Avia","Y8":"Suparna Airlines","4I":"Air Antilles","K8":"Kan Air","D3":"Daallo Airlines","2E":"Smokey Bay Air, Inc.","UG":"Tunisair Express","2K":"avianca airlines Ecuador","NX":"Air Macau","NR":"Manta Air","T6":"AirSWIFT","N5":"Nolinor Aviation","IU":"Super Air Jet","T1":"TIK Systems","V1":"IBS Software Services Americas, Inc.","QQ":"Alliance Airlines","LF":"Contour Airlines","FY":"Firefly","A5":"HOP!","3U":"Sichuan Airlines","U3":"Sky Gates Airlines","1R":"Bird Information Systems Private Limited","GI":"Itek Air","3Z":"SmartWings Poland","V8":"Atran","6C":"Air Timor","WN":"Southwest Airlines","6K":"Air Anka","DZ":"Donghai Airlines","WZ":"Red Wings","4B":"Aviastar-TU"};
const FL_SITE = { MS: 'https://www.egyptair.com/ar', SM: 'https://www.aircairo.com/', NP: 'https://www.nileair.com/', SV: 'https://www.saudia.com/', XY: 'https://www.flynas.com/ar', TK: 'https://www.turkishairlines.com/ar-int/', EK: 'https://www.emirates.com/eg/arabic/', QR: 'https://www.qatarairways.com/ar-eg/homepage.html', EY: 'https://www.etihad.com/ar-eg', FZ: 'https://www.flydubai.com/ar/', G9: 'https://www.airarabia.com/ar', RJ: 'https://www.rj.com/ar', PC: 'https://www.flypgs.com/ar', W6: 'https://wizzair.com/', ET: 'https://www.ethiopianairlines.com/' };
async function loadFlightPrices() {
  const q = window.__fl, box = document.getElementById('flprices');
  if (!q || !box) return;
  const my = q.id = Date.now();
  const call = async (dep, ret) => { const { data } = await sb.rpc('flight_prices', { p_origin: q.f.c, p_dest: q.t.c, p_dep: dep, p_ret: ret || null }); return (data && data.data) || []; };
  let rows = [], near = false;
  try {
    rows = await call(q.date, q.ret);
    if (rows.length < 3) { const m = await call(q.date.slice(0, 7), q.ret ? q.ret.slice(0, 7) : null); const seen = new Set(rows.map(r => r.link)); rows = rows.concat(m.filter(r => !seen.has(r.link))); near = true; }
  } catch (e) { rows = []; }
  if (window.__fl !== q || q.id !== my) return;
  rows = rows.sort((a, b) => a.price - b.price).slice(0, 15);
  if (!rows.length) { box.innerHTML = '<div class="card muted" style="text-align:center">لا توجد أسعار محفوظة لهذا المسار حاليًا. جرّب مواقع المقارنة أدناه.</div>'; return; }
  const fmtd = s => new Date(s).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' });
  const dur = m => Math.floor(m / 60) + 'س ' + (m % 60) + 'د';
  box.innerHTML = (near ? '<div class="muted" style="margin:4px 0 8px">أقرب أسعار متاحة حول تاريخك (الأسعار تقريبية وتتأكد عند الحجز)</div>' : '') + rows.map(r => {
    const href = FL_SITE[r.airline] || ('https://www.aviasales.com' + r.link);
    return `<a class="card" style="display:block" target="_blank" rel="noopener" href="${href}"><div class="orow"><div><div class="dname">${esc(FL_NAMES[r.airline] || r.airline)}</div><div class="muted">${fmtd(r.departure_at)} · ${r.transfers ? r.transfers + ' توقف' : 'مباشرة'} · ${dur(r.duration_to || r.duration)}</div></div><div style="text-align:left"><b style="color:#0B4F3F;font-size:16px">${Number(r.price).toLocaleString('en-US')} ج.م</b><div class="muted">احجز</div></div></div></a>`;
  }).join('');
}
function vHotels() {   const en = LANG === 'en';   const wa = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(en ? 'Hello Gomia Travel, I want to book a hotel. City, dates and number of guests:' : 'مرحبًا جوميا ترافيل، عايز أحجز فندق. المدينة والتواريخ وعدد الأفراد:');   return `${topbar(en ? 'Hotel booking' : 'حجز الفنادق', en ? 'Gomia Travel' : 'جوميا ترافيل')}<div class="screen"><div class="card" style="text-align:center;padding:18px 14px"><div style="font-weight:800;font-size:15px;margin-bottom:8px">${en ? 'Book your hotel with Gomia Travel' : 'احجز فندقك مع جوميا ترافيل'}</div><div class="muted" style="line-height:1.9">${en ? 'Send us the city, check-in and check-out dates and number of guests on WhatsApp, and we will send you the available hotels and prices.' : 'ابعث لنا المدينة وتواريخ الدخول والخروج وعدد الأفراد على واتساب، ونبعت لك الفنادق المتاحة والأسعار.'}</div></div><a class="bigbtn" target="_blank" rel="noopener" href="${wa}">${en ? 'Request a hotel on WhatsApp' : 'اطلب حجز فندق على واتساب'}</a><div class="sec-title">${en ? 'Compare hotel prices' : 'قارن أسعار الفنادق'}</div><a class="card" style="display:block!important;width:auto;text-align:start" target="_blank" rel="noopener" href="https://www.google.com/travel/hotels"><b>Google Hotels</b><div class="muted">${en ? 'Compare hotel prices by city and dates' : 'قارن أسعار الفنادق حسب المدينة والتواريخ'}</div></a><a class="card" style="display:block!important;width:auto;text-align:start" target="_blank" rel="noopener" href="https://www.booking.com/"><b>Booking.com</b><div class="muted">${en ? 'Search hotels and apartments worldwide' : 'ابحث عن فنادق وشقق حول العالم'}</div></a></div>${nav('hotels')}`; } function vFlights() {
  const q = window.__fl;
  const dl = (id, l) => `<datalist id="${id}">${l.map(x => `<option value="${x[0]}">`).join('')}</datalist>`;
  let res = '';
  if (q) {
    const f = q.f, t = q.t, d1 = q.date, d2 = q.ret;
    const M = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const fmt = s => { const [y, m, d] = s.split('-').map(Number); return `${M[m - 1]} ${d} ${y}`; };
    const yymmdd = s => s.slice(2, 4) + s.slice(5, 7) + s.slice(8, 10);
    const words = `${q.travelers > 1 ? q.travelers + ' adults ' : ''}${d2 ? '' : 'One way '}flights from ${f.en} to ${t.en} on ${fmt(d1)}${d2 ? ' through ' + fmt(d2) : ''}`;
    const gf = 'https://www.google.com/travel/flights?hl=ar&curr=EGP&q=' + encodeURIComponent(words);
    const ss = `https://www.skyscanner.net/transport/flights/${f.c.toLowerCase()}/${t.c.toLowerCase()}/${yymmdd(d1)}/${d2 ? yymmdd(d2) + '/' : ''}?adultsv2=${q.travelers}&locale=ar-EG&currency=EGP`;
    const ky = `https://www.kayak.com/flights/${f.c}-${t.c}/${d1}${d2 ? '/' + d2 : ''}/${q.travelers}adults`;
    const wg = 'https://www.wego.com/flights';
    res = `<div class="card"><b>${esc(f.ar)} ← ${esc(t.ar)}</b><div class="muted">${d1}${d2 ? ' → ' + d2 : ''} · ${q.travelers} مسافر</div></div>
    <div class="sec-title">أسعار شركات الطيران</div><div id="flprices"><div class="card muted" style="text-align:center">جاري البحث عن الأسعار...</div></div>
    <div class="muted" style="margin:4px 0 8px;text-align:center">أسعار تقريبية من آخر عمليات بحث، والسعر النهائي يتأكد على موقع الحجز</div>
    <div class="sec-title">قارن الأسعار من مواقع المقارنة</div>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${gf}"><b>Google Flights</b><div class="muted">أسعار كل شركات الطيران بالجنيه المصري، الأرخص أولًا</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${ss}"><b>Skyscanner</b><div class="muted">مقارنة أسعار شركات الطيران ووكلاء السفر</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${ky}"><b>Kayak</b><div class="muted">مقارنة إضافية للأسعار</div></a>
    <a class="card" style="display:block" target="_blank" rel="noopener" href="${wg}"><b>Wego</b><div class="muted">افتح ويجو وأدخل رحلتك</div></a>
    <div class="sec-title">احجز مباشرة من موقع شركة الطيران</div>
    <div class="chips">${FL_AIR.map(a => `<a class="chip" target="_blank" rel="noopener" href="${a[1]}">${a[0]}</a>`).join('')}</div>
    <div class="muted" style="margin-top:10px;text-align:center">الأسعار تظهر على مواقع المقارنة وقت البحث، والحجز والدفع يتم على موقع شركة الطيران نفسها وليس داخل التطبيق.</div>`;
  }
  return `${topbar( 'قارن الأسعار واحجز من موقع شركة الطيران', '', { back: false })}<div class="screen"><div class="card" style="border:1.5px solid #0B4F3F"><b>اطلب حجز طيران</b><div class="muted" style="margin:4px 0 8px">املأ البيانات وسيصل طلبك إلى فريق الحجز على واتساب</div><form id="fbook">
    <label class="f"><span>مطار المغادرة *</span><input class="in" name="bfrom" list="fl-from" required value="القاهرة" placeholder="القاهرة"></label>
    <label class="f"><span>مطار الوصول *</span><input class="in" name="bto" list="fl-to" required placeholder="اختر الدولة أو اكتبها"></label>
    <label class="f"><span>تاريخ الذهاب *</span><input class="in" type="date" name="date" required></label>
    <label class="f"><span>تاريخ العودة (اختياري)</span><input class="in" type="date" name="return"></label>
    <label class="f"><span>رقم التواصل (اتصال واتساب) *</span><input class="in ltr" name="phone" required placeholder="01xxxxxxxxx"></label>
    ${dl('fl-from', FL_FROM)}${dl('fl-to', FL_TO)}
    <button class="bigbtn" type="submit">إرسال طلب الحجز على واتساب</button></form></div>
    ${res}</div>${nav('flights')}`;
}

/* ----- about ----- */
function vAbout() {
  return `${topbar('تفاصيل عننا', 'About us', { back: false })}<style>.about-screen{font-size:12.5px;line-height:1.65}.about-screen .card{padding:12px 14px;text-align:left}.about-screen .list{margin:6px 0 0;padding:0;list-style:none}.about-screen .list li{padding:5px 0;border-bottom:1px solid #E3EFE8;overflow-wrap:anywhere;text-align:left}.about-screen .list li:last-child{border-bottom:0}</style><div class="screen about-screen">
    <div class="card"><b>نبذة عن الشركة</b><ul class="list" style="margin-top:6px">
      <li>جوميا ترافيل تأسست عام 2021 (مسجلة رسميًا في أغسطس 2021)</li>
      <li>المقر الرئيسي: تيرانا، ألبانيا - Rruga e Barrikadave, Nr.2/3-N2</li>
      <li>رقم التسجيل (NUIS) : <span style="text-transform:none">M12030013O</span></li>
      <li>فرع مصر: محافظة دمياط</li>
      <li>وكلاء في المغرب والأردن واليمن والإمارات وتركيا</li>
      <li>المدير المسؤول: عبد الله عبد الرازق (Abdalla Abdelrazak)</li><li><span>البريد الإلكتروني</span>: <a href="mailto:info@gomiatravel.net" style="direction:ltr;unicode-bidi:embed">info@gomiatravel.net</a></li><li><span>الموقع الإلكتروني</span>: <a href="https://www.gomiatravel.net" target="_blank" rel="noopener" style="direction:ltr;unicode-bidi:embed">www.gomiatravel.net</a></li></ul></div>
    ${contactBtns()}
  </div>${nav('about')}`;
}

/* ----- privacy ----- */
function vPrivacy() {
  return `${topbar('سياسة الخصوصية', 'جوميا ترافيل')}<div class="screen">
    <div class="card"><b>سياسة الخصوصية</b><ul class="list" style="margin-top:6px">
      <li>نجمع فقط البيانات التي تُدخلها بنفسك في الطلبات: الاسم ورقم الموبايل والبريد الإلكتروني ومستندات السفر التي ترفعها.</li>
      <li>نستخدم هذه البيانات لتنفيذ طلبك فقط: التقديم على التأشيرات والدعوات وحجز الطيران والتواصل معك.</li>
      <li>لا نبيع بياناتك ولا نشاركها مع أي طرف ثالث خارج تنفيذ الخدمة (السفارات والجهات الرسمية وشركات الطيران).</li>
      <li>الإحصائيات داخل التطبيق مجهولة تمامًا: رقم عشوائي لكل متصفح بدون أسماء أو أرقام هواتف.</li>
      <li>إيصالات الدفع تُستخدم فقط للتحقق من التحويل.</li>
      <li>تقدر تطلب حذف بياناتك في أي وقت بالتواصل معنا على واتساب أو على info@gomiatravel.net.</li>
      <li>آخر تحديث: ديسمبر 2026</li></ul></div>
    ${contactBtns()}
  </div>${nav('support')}`;
}

function contactBtns(msg) {
  const wa = 'https://wa.me/' + WA + (msg ? '?text=' + encodeURIComponent(msg) : '');
  return `<div class="cbtns"><a class="wabtn" href="${wa}" target="_blank" rel="noopener">تواصل معنا على واتساب</a><a class="wabtn" style="background:#C9A961;color:#0A3D31;margin-top:8px" href="mailto:info@gomiatravel.net">تواصل معنا عبر البريد</a><a class="wabtn" style="background:#0A3D31;color:#fff;margin-top:8px" href="#/support">${ctr('خدمة العملاء', 'Customer Service')}</a><a class="wabtn" style="background:#fff;color:#0A3D31;border:1.5px solid #0A3D31;margin-top:8px" href="tel:+201068222064">${ctr('اتصل بنا الآن', 'Call us now')}</a></div>`;
}

/* ----- support ----- */
const SVGI = {
  call: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.6a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.8.3 1.7.5 2.6.6a2 2 0 0 1 1.7 2z"/></svg>',
  wa: '<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20zm4.5-5.9c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.7 1-.3.2-.5.1a6.5 6.5 0 0 1-1.9-1.2 7.2 7.2 0 0 1-1.3-1.7c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1 2.7 11.4 11.4 0 0 0 4.4 3.9c.6.3 1.1.4 1.5.5a3.5 3.5 0 0 0 1.6-.1 2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.2-.2-.4-.3z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg>',
  copy: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/></svg>'
};
function contactActs(phone, email) {
  const T = (a, e) => (LANG === 'en' ? e : a);
  const _telRaw = String(phone || '').replace(/[^0-9+]/g, '');
  const tel = _telRaw.indexOf('+') === 0 ? _telRaw : ('+' + _telRaw.replace(/^00/, ''));
  const waN = String(phone || '').replace(/[^0-9]/g, '').replace(/^0+/, '');
  const ST = 'display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9px;border:1px solid #CFE0D6;background:#fff;color:#0A3D31;cursor:pointer;padding:0;margin-inline-start:6px;vertical-align:middle';
  const a = (href, t, ic, extra) => `<a href="${href}" ${extra || ''} title="${t}" aria-label="${t}" style="${ST}">${ic}</a>`;
  let out = '';
  if (phone) out += a('tel:' + tel, T('اتصال', 'Call'), SVGI.call) + a('https://wa.me/' + waN, T('واتساب', 'WhatsApp'), SVGI.wa, 'target="_blank" rel="noopener"');
  if (email) out += a('mailto:' + email, T('إرسال بريد إلكتروني', 'Send email'), SVGI.mail) + `<button type="button" data-copy="${email}" title="${T('نسخ البريد الإلكتروني', 'Copy email')}" aria-label="${T('نسخ البريد الإلكتروني', 'Copy email')}" style="${ST}">${SVGI.copy}</button>`;
  return out;
}
function vSupport() {
  return `${topbar('الدعم', 'جوميا ترافيل', { back: false })}<div class="screen">
    ${contactBtns()}
    <div class="card"><b>جوميا ترافيل</b>
      <div class="kv"><span class="k">العنوان</span><span class="v" style="direction:ltr">Rruga e Barrikadave, Nr. 2/3-N2, Tirana</span></div>
      <div class="kv"><span class="k">NUIS</span><span class="v" style="text-transform:none">M12030013O</span></div>
      <div class="kv"><span class="k">${LANG === 'en' ? 'Phone' : 'الهاتف'}</span><span class="v" dir="ltr">+${WA}</span><span class="acts">${contactActs(WA, '')}</span></div>
      <div class="kv"><span class="k">${LANG === 'en' ? 'Email' : 'البريد'}</span><span class="v"><a href="mailto:info@gomiatravel.net">info@gomiatravel.net</a></span><span class="acts">${contactActs('', 'info@gomiatravel.net')}</span></div>
      <div class="kv"><span class="k">الموقع الإلكتروني</span><span class="v"><a href="https://www.gomiatravel.net" target="_blank" rel="noopener">www.gomiatravel.net</a></span></div></div>
    <div class="card"><b>أسئلة شائعة</b><ul class="list" style="margin-top:6px">
      <li>كيف أدفع؟ تحويل بنكي أو فودافون كاش أو إنستا باي، ثم ترفع إيصال التحويل في صفحة الدفع.</li>
      <li>متى يتأكد طلبي؟ بعد إرسال الأوراق ومراجعتها من الشركة وإرسال رسوم التقديم.</li></ul></div>
  </div>${nav('support')}`;
}

/* ----- stats ----- */
function vStats() {
  const s = STATS?.stats?.[state.nat];
  return `${topbar('الإحصائيات', 'قوة الجواز', { back: false })}<div class="screen">${natChips()}
    <div class="note">لقطة وليست بيانات لحظية. التحديث الدوري قيد الإعداد.</div></div>${nav('home')}`;
}

/* ---------- owner ---------- */
let OWNER_RETURN = '';
const OWNER_EMAIL = 'gomiatraveltirana@gmail.com';
async function ownerSession() { try { const { data } = await sb.auth.getSession(); const u = data && data.session && data.session.user; if (!u || !u.email || String(u.email).toLowerCase() !== OWNER_EMAIL) return null; return data.session; } catch { return null; } }
async function vOwnerLogin(err) {
  return `${topbar('دخول المالك', 'لوحة التحكم', { back: true })}<div class="screen"><form id="flogin">
    <label class="f"><span>البريد الإلكتروني *</span><input class="in ltr" name="email" type="email" required autocomplete="username"></label>
    <label class="f"><span>كلمة المرور</span><input class="in ltr" name="password" type="password" required autocomplete="current-password"></label>
    ${err ? `<div class="note red">${esc(err)}</div>` : ''}<button class="bigbtn" type="submit">دخول</button></form></div>`;
}
/* ---------- site editor (owner) ---------- */
let OV = {}; let CAT0 = null; let RETAIL0 = null;
const ovGet = (k, d) => (OV[k] === undefined || OV[k] === null ? d : OV[k]);
function applyOV() {
  if (!CAT0) { CAT0 = JSON.parse(JSON.stringify(CAT)); RETAIL0 = Object.assign({}, RETAIL); }
  const prices = ovGet('prices', {}), hidden = ovGet('hidden', {}), custom = ovGet('custom', []); if (prices && prices.Colombia != null) delete prices.Colombia; if (prices && prices.Qatar != null) delete prices.Qatar; /* 2026-12-28: Qatar set to EGP 4500 in code; stale stored override ignored */ /* 2026-12-23: Colombia set to 250 in code; stale stored override ignored */
  Object.keys(prices).forEach(en => { if (typeof prices[en] === 'number') { if (RETAIL_EGP[en] != null) RETAIL_EGP[en] = prices[en]; else RETAIL[en] = prices[en]; } });
  custom.forEach(c => {
    if (!c || !c.en) return;
    CAT.dests[c.en] = { ar: c.ar || c.en, region: '', cc: c.cc || '' };
    Object.keys(CAT.byNat).forEach(n => { if (!CAT.byNat[n].some(d => d.en === c.en)) CAT.byNat[n].push({ en: c.en, st: c.st || 'تأشيرة', stay: '', cond: false }); });
    if (typeof c.price === 'number') RETAIL[c.en] = c.price;
  });
  Object.keys(hidden).forEach(en => {
    if (!hidden[en]) return;
    delete CAT.dests[en];
    Object.keys(CAT.byNat).forEach(n => { CAT.byNat[n] = CAT.byNat[n].filter(d => d.en !== en); });
  });
}
async function loadOV(waitMs) {
  const ms = waitMs || 3500;
  try {
    const res = await withDeadline(sb.from('site_overrides').select('key,value'), ms, null);
    const data = res && res.data;
    OV = {}; (data || []).forEach(r => { OV[r.key] = r.value; });
    if (!data && !waitMs) {
      /* a slow cold load: retry in the background and re-apply the saved edits so a page never stays un-edited */
      sb.from('site_overrides').select('key,value').then(r2 => {
        const d2 = r2 && r2.data;
        if (!d2) return;
        OV = {}; d2.forEach(r => { OV[r.key] = r.value; });
        try { seApplyPage((location.hash.replace(/^#\/?/, '').split('/')[0]) || 'home'); } catch (e) { }
      }).catch(() => { });
    }
  } catch { OV = {}; }
}
async function ovSave(key, value) {
  const { error } = await sb.from('site_overrides').upsert({ key, value, updated_at: new Date().toISOString() });
  if (error) { toast(error.message); return false; }
  OV[key] = value; return true;
}
const baseTotal = en => { if (RETAIL_EGP[en] != null) return RETAIL_EGP[en]; if (RETAIL0 && RETAIL0[en] != null) return RETAIL0[en]; const f = feeOf(en); return f ? f.usd + MARGIN : null; };
async function vOwnerSite() {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  await loadOV(8000);
  const tr = (a, e) => (LANG === 'en' ? e : a);
  const prices = ovGet('prices', {}), hidden = ovGet('hidden', {}), custom = ovGet('custom', []), imgs = ovGet('images', {});
  const all = Object.assign({}, (CAT0 && CAT0.dests) || {}); custom.forEach(c => { all[c.en] = { ar: c.ar, cc: c.cc }; });
  const ens = Object.keys(all).sort((a, b) => all[a].ar.localeCompare(all[b].ar, 'ar'));
  const rowHtml = en => {
    const base = baseTotal(en), ov = prices[en], cur = ov != null ? ov : base;
    return `<div class="card ovrow" data-n="${esc((en + ' ' + all[en].ar).toLowerCase())}" style="margin-bottom:8px"><div class="orow"><div><div class="dname">${esc(all[en].ar)}</div><div class="muted">${esc(en)} · ${cur != null ? (RETAIL_EGP[en] != null ? cur.toLocaleString('en') + ' EGP' : RETAIL_EUR[en] != null ? RETAIL_EUR[en] + ' EUR' : '$' + cur) : tr('بدون سعر', 'No price')}${ov != null ? ' ' + tr('(معدّل)', '(edited)') : ''}</div></div>
    <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end"><input class="in ltr" type="number" min="0" step="1" data-ovp="${esc(en)}" value="${cur != null ? cur : ''}" placeholder="${RETAIL_EUR[en] != null ? 'EUR' : '$'}" style="width:84px"><label class="muted" style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-ovh="${esc(en)}" ${hidden[en] ? 'checked' : ''}>${tr('إخفاء', 'Hide')}</label><button class="sbtn" data-ovsave="${esc(en)}">${tr('حفظ', 'Save')}</button></div></div></div>`;
  };
  return `${topbar(tr('تعديل الموقع', 'Edit site'), tr('الدول والأسعار والصور', 'Countries, prices and images'), { owner: true })}<div class="screen">
  <div class="note">${tr('السعر هنا هو السعر النهائي الذي يظهر للعميل بالعملة المحددة لكل دولة. ويظهر التغيير على الموقع فورًا.', 'The price here is the final price the customer sees, in USD. Changes show on the site immediately.')}</div>
  ${seTabsBar('prices')}<div class="card"><b>${tr('إضافة دولة جديدة', 'Add a new country')}</b><form id="fovadd" style="margin-top:8px">
    <label class="f"><span>${tr('الاسم بالعربي *', 'Name in Arabic *')}</span><input class="in" name="ar" required></label>
    <label class="f"><span>${tr('الاسم بالإنجليزي *', 'Name in English *')}</span><input class="in ltr" name="en" required></label>
    <label class="f"><span>${tr('كود العلم (حرفين، مثل fr) *', 'Flag code (2 letters, e.g. fr) *')}</span><input class="in ltr" name="cc" maxlength="2" required></label>
    <label class="f"><span>${tr('السعر النهائي بالدولار *', 'Final price in USD *')}</span><input class="in ltr" name="price" type="number" min="0" required></label>
    <label class="f"><span>${tr('نوع التأشيرة', 'Visa type')}</span><input class="in" name="st" placeholder="${tr('تأشيرة إلكترونية', 'e-Visa')}"></label>
    <button class="bigbtn" type="submit">${tr('إضافة', 'Add')}</button></form>
    ${custom.length ? `<div class="muted" style="margin-top:8px">${tr('الدول المضافة:', 'Added countries:')}</div>${custom.map(c => `<div class="orow" style="margin-top:6px"><span>${esc(c.ar)} · ${esc(c.en)} · $${esc(c.price)}</span><button class="sbtn" data-ovdelc="${esc(c.en)}">${tr('حذف', 'Delete')}</button></div>`).join('')}` : ''}</div>
  <div class="card"><b>${tr('الصور', 'Images')}</b>
    <div class="orow" style="margin-top:8px"><span>${tr('اللوجو', 'Logo')}</span>${imgs.logo ? `<img src="${esc(imgs.logo)}" style="height:34px;border-radius:6px">` : ''}</div>
    <input type="file" accept="image/*" data-ovimg="logo" style="margin-top:6px"> ${imgs.logo ? `<button class="sbtn" data-ovimgreset="logo">${tr('رجوع للافتراضي', 'Reset to default')}</button>` : ''}
    <div class="orow" style="margin-top:12px"><span>${tr('علم دولة (استبدال الصورة)', 'Country flag (replace image)')}</span></div>
    <input class="in ltr" id="ovflagcc" maxlength="2" placeholder="${tr('كود العلم، مثل fr', 'Flag code, e.g. fr')}" style="margin-top:6px"><input type="file" accept="image/*" data-ovimg="flag" style="margin-top:6px">
    ${Object.keys(imgs.flags || {}).map(k => `<div class="orow" style="margin-top:6px"><span>${esc(k)}</span><img src="${esc(imgs.flags[k])}" style="height:22px"><button class="sbtn" data-ovimgreset="flag:${esc(k)}">${tr('حذف', 'Delete')}</button></div>`).join('')}</div>
  <div class="card"><b>${tr('الدول والأسعار', 'Countries and prices')}</b><input class="in" id="ovq" placeholder="${tr('ابحث عن دولة', 'Search a country')}" style="margin:8px 0">${ens.map(rowHtml).join('')}</div></div>`;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'ovq') return;
  const q = e.target.value.trim().toLowerCase();
  document.querySelectorAll('.ovrow').forEach(r => { r.style.display = !q || r.dataset.n.includes(q) ? '' : 'none'; });
});
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-ovsave],[data-ovdelc],[data-ovimgreset]'); if (!b) return;
  if (b.dataset.ovsave) {
    const en = b.dataset.ovsave, row = b.closest('.ovrow');
    const pv = row.querySelector('[data-ovp]').value.trim(), hv = row.querySelector('[data-ovh]').checked;
    const prices = Object.assign({}, ovGet('prices', {})), hidden = Object.assign({}, ovGet('hidden', {}));
    if (pv === '' || Number(pv) === baseTotal(en)) delete prices[en]; else prices[en] = Number(pv);
    if (hv) hidden[en] = true; else delete hidden[en];
    if (await ovSave('prices', prices) && await ovSave('hidden', hidden)) { toast(LANG === 'en' ? 'Saved' : 'تم الحفظ'); location.reload(); }
  } else if (b.dataset.ovdelc) {
    const custom = ovGet('custom', []).filter(c => c.en !== b.dataset.ovdelc);
    if (await ovSave('custom', custom)) { toast(LANG === 'en' ? 'Deleted' : 'تم الحذف'); location.reload(); }
  } else if (b.dataset.ovimgreset) {
    const imgs = JSON.parse(JSON.stringify(ovGet('images', {}))), k = b.dataset.ovimgreset;
    if (k === 'logo') delete imgs.logo; else if (imgs.flags) delete imgs.flags[k.split(':')[1]];
    if (await ovSave('images', imgs)) { toast(LANG === 'en' ? 'Saved' : 'تم الحفظ'); location.reload(); }
  }
});
document.addEventListener('change', async e => {
  const f = e.target.closest('[data-ovimg]'); if (!f || !f.files || !f.files[0]) return;
  const file = f.files[0], kind = f.dataset.ovimg; let cc = '';
  if (kind === 'flag') { cc = (document.getElementById('ovflagcc').value || '').trim().toLowerCase(); if (cc.length !== 2) { toast(LANG === 'en' ? 'Enter the 2-letter flag code first' : 'اكتب كود العلم (حرفين) الأول'); f.value = ''; return; } }
  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
  const path = (kind === 'logo' ? 'logo' : 'flag-' + cc) + '-' + Date.now() + '.' + ext;
  const up = await sb.storage.from('site-images').upload(path, file, { upsert: true, contentType: file.type });
  if (up.error) { toast(up.error.message); return; }
  const url = sb.storage.from('site-images').getPublicUrl(path).data.publicUrl;
  const imgs = JSON.parse(JSON.stringify(ovGet('images', {})));
  if (kind === 'logo') imgs.logo = url; else { imgs.flags = imgs.flags || {}; imgs.flags[cc] = url; }
  if (await ovSave('images', imgs)) { toast(LANG === 'en' ? 'Image saved' : 'تم حفظ الصورة'); location.reload(); }
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fovadd') return;
  e.preventDefault();
  const f = e.target, en = f.en.value.trim(), custom = ovGet('custom', []).filter(c => c.en !== en);
  custom.push({ ar: f.ar.value.trim(), en, cc: f.cc.value.trim().toLowerCase(), price: Number(f.price.value), st: f.st.value.trim() });
  if (await ovSave('custom', custom)) { toast(LANG === 'en' ? 'Country added' : 'تمت إضافة الدولة'); location.reload(); }
});

async function vOwnerList() {
  const sess = await ownerSession(); if (!sess) return vOwnerLogin();
  const { data: rawData, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
  const expiryFailures = []; const purgedIds = new Set(); for (const c of (rawData || [])) { if (!isAgentReg(c) && dashStatus(c) === 'ملغي') { try { await deleteOrderForever(c, { reason: orderHasPaymentEvidence(c) ? 'cancelled' : 'unpaid' }); purgedIds.add(c.id); } catch (e) { expiryFailures.push(c.code); } } }
  for (const current of (rawData || [])) {
    if (orderArchived(current) || orderHasPaymentEvidence(current) || current.order_status === 'مرفوض' || isAgentReg(current)) continue;
    const h = hoursOld(current);
    /* an order the owner has touched is never auto-cancelled: a note, a payment request or a reminder protects it */
    const ownerTouched = !!String(current.owner_note || '').trim() || !!(current.payment_requested_at || current.reminder_sent_at || current.owner_touched_at || dashOf(current).touched);
    if (ownerTouched) continue;
    if (h >= EXPIRY_HOURS) {
      let archErr = null; try { await deleteOrderForever(current, { reason: 'unpaid' }); purgedIds.add(current.id); } catch (e) { archErr = e; }
      if (archErr) expiryFailures.push(current.code);
    } else {
      const th = WARN_HOURS.find(x => h >= x);
      if (th) await orderNotify(current, 'warn', th);
    }
  }
  if (error) return `${topbar('لوحة التحكم', '', { owner: true })}<div class="screen"><div class="note red">${esc(error.message)}</div><button class="ghost" data-logout>خروج</button></div>`;

  const all = (rawData || []).filter(o => !isAgentReg(o) && !purgedIds.has(o.id)).map(orderForDisplay);
  const q = String(state.dashq || '').trim().toLowerCase();
  const flt = state.dashf || 'all';
  const hay = o => (String(o.code || '') + ' ' + String((o.applicant && o.applicant.name) || '') + ' ' + String(o.destination_ar || '')).toLowerCase();
  const searched = all.filter(o => !q || hay(o).includes(q));
  const shown = searched.filter(o => flt === 'all' || dashStatus(o) === flt);   shown.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')));   const ST_AR = { 'جديد': 'جديدة', 'بانتظار إيصال الدفع': 'بانتظار الإيصال', 'اتدفع': 'مدفوعة', 'قيد التنفيذ': 'قيد التنفيذ', 'خلص': 'منتهية', 'ملغي': 'ملغاة' };

  const needs = shown.filter(dashNeeds);
  const open = shown.filter(o => !dashNeeds(o) && dashOpen(o));
  const unpaid = shown.filter(o => !dashNeeds(o) && dashUnpaid(o));
  const rest = shown.filter(o => !dashNeeds(o) && !dashOpen(o) && !dashUnpaid(o));

  const card = o => {
    const st = dashStatus(o), a = o.applicant || {};
    return `<div class="ocard" data-ocard data-ocode="${esc(String(o.code || ''))}" data-oname="${esc(String(a.name || ''))}">
      <div class="orow"><div><div class="dname">${esc(o.code || '—')} · ${esc(a.name || a.phone || a.email || '—')}</div>
      <div class="muted">${esc(o.destination_ar || 'طيران')}${a.product_title ? ' · ' + esc(a.product_title) : ''}${o.type === 'manual' ? ' · طلب يدوي' : ''}</div></div>
      <span class="badge b-${dashCls(st)}">${esc(ST_AR[st] || st)}</span></div>
      <div class="okv"><span>المبلغ</span><b>${esc(dashAmount(o))}</b></div>
      <div class="okv"><span>تاريخ الطلب</span><b>${String(o.created_at || '').slice(0, 10)}</b></div>
      <div class="okv"><span>الخطوة التالية</span><b>${esc(dashNext(o))}</b></div>
      ${o.receipt_path ? '<div class="okv"><span>الإيصال</span><b style="color:#0B4F3F">مرفوع — افتح التفاصيل</b></div>' : ''}
      <div class="oactions">
        <a class="sbtn" href="#/owner/order/${o.id}">التفاصيل</a>
        ${st !== 'اتدفع' && st !== 'خلص' && st !== 'ملغي' ? `<button class="sbtn" data-dash="paid" data-id="${o.id}">تأكيد الدفع</button>` : ''}
        ${st !== 'خلص' && st !== 'ملغي' ? `<button class="sbtn" data-dash="done" data-id="${o.id}">إنهاء</button>` : ''}
        <button class="ghost" data-dash="next" data-id="${o.id}">تعديل الخطوة</button>
        ${st !== 'ملغي' ? `<button class="ghost" style="color:#C62828;border-color:#C62828" data-dash="del" data-id="${o.id}">حذف</button>` : ''}
      </div></div>`;
  };
  const section = (title, rows, id, icon, kind, extra = '') => `<section class="dgroup" data-kind="${kind}"><div class="dsec"><div class="dtitle"><span class="dgicon" aria-hidden="true">${icon}</span><span>${title}</span></div><span class="dcount" id="${id}">${rows.length}</span></div><div class="ditems">${rows.length ? rows.map(card).join('') : '<div class="dempty" data-empty>لا يوجد شيء هنا</div>'}${extra}</div></section>`;
  const restVisible = rest.slice(0, 8);
  const statusIcons = { 'جديد': '🆕', 'بانتظار إيصال الدفع': '🧾', 'اتدفع': '💳', 'قيد التنفيذ': '🛠️', 'خلص': '✅', 'ملغي': '🗂️' };
  const restGroups = DASH_ST.map(st => [st, (st === 'خلص' || st === 'ملغي' ? restVisible : shown).filter(o => dashStatus(o) === st)]);
  const restExtra = rest.length > 8 ? `<div class="dempty" data-more>و${rest.length - 8} طلبًا آخر في الأرشيف — استخدم البحث أو فلتر الحالة</div>` : '';
  const restSections = restGroups.map(([st, rows], i) => section(ST_AR[st] || st, rows, 'crest' + i, statusIcons[st] || '📁', 'status', i === restGroups.length - 1 ? restExtra : '')).join('');

  return `${topbar('لوحة التحكم', '', { owner: true })}${DASH_CSS}<div class="screen" data-notr>
    <div class="muted" style="margin:2px 0 4px">ابحث برقم الطلب أو اسم العميل</div>
    <input class="in" id="dashq" value="${esc(state.dashq || '')}">
    <div class="chips" style="margin-top:8px">${[['all', 'إجمالي الطلبات']].concat(DASH_ST.map(x => [x, ST_AR[x] || x])).map(([k, t]) => `<button class="chip ${flt === k ? 'on' : ''}" data-dashf="${k}">${t}</button>`).join('')}</div>
    ${expiryFailures.length ? `<div class="note red">تعذر حفظ إلغاء الطلبات: ${expiryFailures.map(esc).join(', ')}</div>` : ''}
    ${state.dashNew ? `<form id="fadd" class="card" style="margin-top:12px">
      <b>إضافة طلب يدوي</b>
      <label class="f"><span>رقم الطلب (اتركه فارغًا ليُولَّد)</span><input class="in ltr" name="code" placeholder="GM-XXXXXX"></label>
      <label class="f"><span>اسم العميل</span><input class="in" name="name" required></label>
      <label class="f"><span>الخدمة / الدولة</span><input class="in" name="service" required></label>
      <label class="f"><span>المبلغ</span><input class="in ltr" name="amount" type="number" step="0.01"></label>
      <label class="f"><span>العملة</span><select class="in" name="cur"><option>USD</option><option>EGP</option><option>EUR</option></select></label>
      <label class="f"><span>الحالة</span><select class="in" name="status">${DASH_ST.map(x => `<option>${x}</option>`).join('')}</select></label>
      <label class="f"><span>ملحوظة / الخطوة التالية</span><input class="in" name="note"></label>
      <div style="display:flex;gap:8px"><button class="bigbtn" type="submit" id="faddsave">حفظ الطلب</button><button class="ghost" type="button" data-dash="cancelnew">إلغاء</button></div>
    </form>` : `<button class="sbtn" data-dash="new" style="margin-top:12px">+ إضافة طلب يدوي</button>`}
    ${section('محتاج قرارك', needs, 'cneeds', '⚠️', 'needs')}
    ${section('تأشيرات قيد المتابعة', open, 'copen', '🛂', 'open')}
    ${section('طلبات غير مدفوعة', unpaid, 'cunpaid', '💳', 'unpaid')}
    ${restSections}
    <div class="card" style="margin-top:14px;display:flex;flex-direction:column;gap:8px">
      <a class="sbtn" style="text-align:center" href="#/owner/site">⚙️ محرر الموقع: النصوص والأقسام والألوان والأسعار</a>
      <a class="sbtn" style="text-align:center" href="#/owner/chats">💬 الدردشة المباشرة</a>
      <a class="sbtn" style="text-align:center" href="#/owner/agents">🤝 طلبات الوكلاء</a>
    </div>
    <button class="ghost" data-logout>تسجيل الخروج</button></div>`;
}
async function signed(path) { const { data } = await sb.storage.from('docs').createSignedUrl(path, 600); return data?.signedUrl; }
async function vOwnerAgents() {
  const s = await ownerSession(); if (!s) { OWNER_RETURN = location.hash; return vOwnerLogin(); }
  const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
  if (error) return `${topbar('طلبات الوكلاء', 'لوحة التحكم', { back: true })}<div class="screen"><div class="card">تعذر التحميل: ${esc(error.message)}</div></div>`;
  const agents = (data || []).filter(o => o && o.applicant && o.applicant.kind === 'agent');
  const stOf = o => String(o.order_status || '').trim();
  const pending = agents.filter(o => stOf(o) !== 'مقبول' && stOf(o) !== 'مرفوض');
  const approved = agents.filter(o => stOf(o) === 'مقبول');

  async function card(o, mode) {
    const a = o.applicant || {};
    const docs = Array.isArray(o.docs) ? o.docs : [];
    const links = [];
    for (const d of docs) {
      if (!d || !d.path) continue;
      const u = await signed(d.path);
      links.push(`<a class="sbtn" style="display:inline-block;margin:4px 4px 0 0;padding:6px 10px;font-size:12px" target="_blank" rel="noopener" href="${esc(u || '#')}">${esc(d.name || 'مستند')}</a>`);
    }
    const when = o.created_at ? new Date(o.created_at).toLocaleString('ar-EG', { numberingSystem: 'latn' }) : '';
    const okWhen = a.approved_at ? new Date(a.approved_at).toLocaleString('ar-EG', { numberingSystem: 'latn' }) : '';
    const badge = mode === 'approved'
      ? '<span class="badge b-ok">وكيل معتمد</span>'
      : '<span class="badge b-wip">طلب جديد</span>';
    const row = (k, v, ltr) => v ? `<div><b>${k}:</b> <span${ltr ? ' dir="ltr"' : ''}>${esc(v)}</span></div>` : '';
    const enForm = mode === 'approved' ? `<div class="card" id="enform-${esc(o.id)}" style="margin-top:8px;background:#F7FAF8" hidden>
      <b>البيانات الإنجليزية</b>
      <div class="muted" style="font-size:12px;margin-top:4px;line-height:1.7">هذه القيم تظهر في النسخة الإنجليزية من دليل الوكلاء. اكتب الاسم الرسمي بالإنجليزية، وليس نقحرة.</div>
      <label class="f"><span>اسم الشركة بالإنجليزية</span><input class="in ltr" id="cen-${esc(o.id)}" value="${esc(a.company_en || '')}"></label>
      <label class="f"><span>اسم المسؤول بالإنجليزية</span><input class="in ltr" id="men-${esc(o.id)}" value="${esc(a.owner_name_en || '')}"></label>
      <label class="f"><span>عنوان الشركة بالإنجليزية</span><input class="in ltr" id="aen-${esc(o.id)}" value="${esc(a.address_en || '')}"></label>
      <button class="sbtn" data-save-en="${esc(o.id)}">حفظ البيانات الإنجليزية</button>
    </div>` : '';
    const actions = mode === 'approved'
      ? `<div style="display:flex;gap:8px;margin-top:12px">
        <button class="ghost" data-edit-en="${esc(o.id)}" style="flex:1">البيانات الإنجليزية${a.company_en ? '' : ' ⚠ ناقصة'}</button>
        <button class="ghost" data-reject="${esc(o.id)}" style="flex:1;color:#B42318;border-color:#F3C7C3">إلغاء اعتماد الوكيل</button>
      </div>`
      : `<div style="display:flex;gap:8px;margin-top:12px">
        <button class="sbtn" data-approve="${esc(o.id)}" style="flex:1">قبول الطلب</button>
        <button class="ghost" data-reject="${esc(o.id)}" style="flex:1;color:#B42318;border-color:#F3C7C3">إلغاء الطلب</button>
      </div>`;
    return `<div class="card"><div class="orow"><div><div class="dname">${esc(a.company || '—')}</div><div class="muted">${esc(o.code || '')} · ${esc(when)}</div></div>${badge}</div>
      <div class="small" style="margin-top:8px;line-height:1.95">
        ${row('المسؤول', a.owner_name || a.name || '')}
        ${row('هاتف المسؤول', a.owner_phone || '', true)}
        ${row('بريد المسؤول', a.owner_email || '', true)}
        ${row('الدولة', a.country || '')}
        ${row('العنوان', a.address || '')}
        ${row('هاتف الشركة', a.phone || '', true)}
        ${row('بريد الشركة', a.email || '', true)}
        ${row('الخدمات', a.services || '')}
        ${row('ملاحظات', a.notes || '')}
        ${okWhen ? `<div><b>تاريخ الاعتماد:</b> ${esc(okWhen)}</div>` : ''}
      </div>
      <div style="margin-top:8px">${links.join('') || '<span class="muted">لا مستندات</span>'}</div>
      ${enForm}
      ${actions}</div>`;
  }

  const pendingCards = [];
  for (const o of pending) pendingCards.push(await card(o, 'pending'));
  const approvedCards = [];
  for (const o of approved) approvedCards.push(await card(o, 'approved'));

  return `${topbar('الوكلاء', 'طلبات تسجيل الوكلاء', { back: true })}
  <div class="screen">
    <div class="note">طلبات التسجيل الجديدة تظهر أولًا، ولكل طلب زر قبول وزر إلغاء. عند القبول ينتقل الوكيل إلى قائمة «وكلاء معتمدون» ويبقى معتمدًا. الطلب الملغى أو الملغى اعتماده يختفي من القائمتين. روابط المستندات تعمل لمدة 10 دقائق ولا يفتحها إلا المالك بعد تسجيل الدخول.</div>
    <div class="sec-title" style="margin-top:6px">طلبات جديدة <span class="muted">(${pending.length})</span></div>
    ${pendingCards.length ? pendingCards.join('') : '<div class="card muted" style="text-align:center">لا توجد طلبات جديدة</div>'}
    <div class="sec-title" style="margin-top:18px">وكلاء معتمدون <span class="muted">(${approved.length})</span></div>
    ${approvedCards.length ? approvedCards.join('') : '<div class="card muted" style="text-align:center">لا يوجد وكلاء معتمدون بعد</div>'}
  </div>`;
}

document.addEventListener('click', async (e) => {
  const ed = e.target.closest('[data-edit-en]');
  if (ed) { e.preventDefault(); const box = document.getElementById('enform-' + ed.getAttribute('data-edit-en')); if (box) box.hidden = !box.hidden; return; }
  const sv = e.target.closest('[data-save-en]');
  if (!sv) return;
  e.preventDefault();
  const id = sv.getAttribute('data-save-en');
  const g = (pre) => { const el = document.getElementById(pre + '-' + id); return el ? String(el.value || '').trim() : ''; };
  sv.disabled = true;
  const { data: row, error: loadErr } = await sb.from('orders').select('applicant').eq('id', id).single();
  if (loadErr || !row) { sv.disabled = false; return toast(loadErr ? loadErr.message : 'تعذر تحميل الطلب'); }
  const a = Object.assign({}, row.applicant || {}, { company_en: g('cen'), owner_name_en: g('men'), address_en: g('aen') });
  const { error } = await sb.from('orders').update({ applicant: a, updated_at: new Date().toISOString() }).eq('id', id);
  if (error) { sv.disabled = false; return toast(error.message); }
  toast('تم حفظ البيانات الإنجليزية');
  route();
});

document.addEventListener('click', async (e) => {
  const ap = e.target.closest('[data-approve]'), rj = e.target.closest('[data-reject]');
  if (!ap && !rj) return;
  e.preventDefault();
  const el = ap || rj, id = el.getAttribute(ap ? 'data-approve' : 'data-reject');
  el.disabled = true;
  const now = new Date().toISOString();
  let patch = { order_status: ap ? 'مقبول' : 'مرفوض', updated_at: now };
  let rejectedOrder = null, approvedOrder = null;
  if (!ap) {
    const { data: rr } = await sb.from('orders').select('code,applicant').eq('id', id).single();
    rejectedOrder = rr || null;
  }
  if (ap) {
    const { data: row } = await sb.from('orders').select('*').eq('id', id).single();
    const a = (row && row.applicant) || {};
    approvedOrder = row || null;
    patch.applicant = Object.assign({}, a, { approved: true, approved_at: now });
  }
  const { error } = await sb.from('orders').update(patch).eq('id', id);
  if (error) { el.disabled = false; return toast(error.message); }
  if (!ap && rejectedOrder && rejectedOrder.applicant && rejectedOrder.applicant.kind === 'agent') {
    try { await sb.functions.invoke('notify-order', { body: { event: 'rejected', order: rejectedOrder } }); } catch (_) {}
  }
  if (ap && approvedOrder && approvedOrder.applicant && approvedOrder.applicant.kind === 'agent') {
    try { await sb.functions.invoke('notify-order', { body: { event: 'approved', order: approvedOrder } }); } catch (_) {}
  }
  toast(ap ? 'تم اعتماد الوكيل' : 'تم إلغاء الطلب وإزالته من القائمة');
  route();
});
async function vOwnerOrder(id) {
  const s = await ownerSession(); if (!s) return vOwnerLogin();
  const { data: rawOrder, error } = await sb.from('orders').select('*').eq('id', id).single();
  const o = orderForDisplay(rawOrder);
  if (error || !o) return `${topbar('الطلب', '', { owner: true })}<div class="screen"><div class="note red">${esc(error?.message || 'غير موجود')}</div></div>`;
  const a = o.applicant || {};
  const isAgentOrder = !!(a && a.kind === 'agent') || String((rawOrder && rawOrder.visa_kind) || '') === 'agent_registration';
  const docs = await Promise.all((o.docs || []).map(async d => ({ ...d, url: await signed(d.path) })));
  const rurl = o.receipt_path ? await signed(o.receipt_path) : null;
  const isImg = p => /\.(jpe?g|png|webp|gif)$/i.test(p || '');
  const kv = (k, v) => v ? `<div class="kv"><span class="k">${k}</span><span class="v" style="direction:auto;text-align:right">${esc(v)}</span></div>` : '';
  const seg = (field, cur) => `<div class="seg" data-field="${field}">${ST.map(x => `<button class="${stCls(x)} ${x === cur ? 'on' : ''}" data-val="${x}">${SL(x)}</button>`).join('')}</div>`;
  return `${topbar('طلب ' + o.code, esc(o.destination_ar || 'طيران'), { owner: true })}<div class="screen" data-id="${o.id}">
    ${isAgentOrder ? `<div class="note" style="border:2px solid #0B4F3F;background:#F1F8F3;color:#0A3D31;font-weight:700">تسجيل وكيل — قيد المراجعة · لا توجد رسوم على التسجيل</div>` : ''}${cancellationNote(o)}<div class="card"><b>بيانات العميل</b>${kv('الاسم', a.name)}${kv('نوع النشاط', a.activity)}${kv('تاريخ السفر', a.travel_from ? a.travel_from + (a.travel_to ? ' ← ' + a.travel_to : '') : '')}${kv('الموبايل', a.phone)}${kv('رقم الطوارئ', a.emergency_phone)}${kv('ملاحظات العميل', a.notes)}${kv('البريد', a.email)}${a.email_bounced ? '<div class="note red" style="margin-top:6px">البريد الإلكتروني مرتجع — لا يمكن الوصول للعميل على هذا العنوان.</div>' : ''}<button class="ghost" id="obounce" data-oid="${o.id}" data-on="${a.email_bounced ? '1' : '0'}" style="margin-top:6px">${a.email_bounced ? 'إلغاء تعليم البريد المرتجع' : 'تعليم البريد كمرتجع'}</button>${kv('الجنسية', o.nationality)}${kv('رقم الجواز', a.passport_no)}${kv('تاريخ الميلاد', a.birth)}${kv('موعد السفر', a.travel_date)}${kv('المنتج', a.product_title)}${kv('من', a.from)}${kv('إلى', a.to)}${kv('ذهاب', a.date)}${kv('عودة', a.return)}${kv('مسافرين', a.travelers)}${kv('ملاحظات', a.notes)}
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
      <a class="ghost" target="_blank" rel="noopener" href="https://wa.me/${waPhone(a)}">واتساب العميل</a>
      ${isAgentOrder ? '' : `<a class="ghost" style="color:#0B4F3F;border-color:#0B4F3F" target="_blank" rel="noopener" href="https://wa.me/${waPhone(a)}?text=${encodeURIComponent('تم تقديم طلبك، رقم طلبك: ' + o.code)}">أرسل تأكيد الطلب</a>`}
      ${isAgentOrder ? '' : (o.payment_status !== 'تمام' ? `<a class="ghost" style="color:#C62828;border-color:#C62828" target="_blank" rel="noopener" href="https://wa.me/${waPhone(a)}?text=${encodeURIComponent(warnText(o.code, o))}">إرسال تنبيه ١٢ ساعة</a>` : '')}
    <div class="card"><b>المستندات</b>${docs.length ? docs.map(d => `<div style="margin-top:8px"><div class="muted">${esc(d.name)}</div>${d.url ? (isImg(d.path) ? `<a href="${d.url}" target="_blank" rel="noopener"><img class="imgprev" src="${d.url}"></a>` : `<a class="ghost" href="${d.url}" target="_blank" rel="noopener">فتح الملف</a>`) : ''}</div>`).join('') : '<div class="muted">لا توجد مستندات</div>'}</div>
    ${isAgentOrder ? '' : `<div class="card"><b>الدفع</b>${kv('الوسيلة', { bank: 'تحويل بنكي', vodafone: 'فودافون كاش', instapay: 'إنستا باي' }[o.pay_method])}
      ${rurl ? (isImg(o.receipt_path) ? `<a href="${rurl}" target="_blank" rel="noopener"><img class="imgprev" src="${rurl}"></a>` : `<a class="ghost" href="${rurl}" target="_blank" rel="noopener">فتح الإيصال</a>`) : '<div class="note">العميل لم يرفع إيصال بعد</div>'}
      <label class="f" style="margin-top:12px"><span>${orderCur(o) === 'egp' ? (LANG === 'en' ? 'Amount in EGP' : 'المبلغ بالجنيه المصري') : orderCur(o) === 'eur' ? (LANG === 'en' ? 'Amount in EUR' : 'المبلغ باليورو') : (LANG === 'en' ? 'Amount in USD' : 'المبلغ بالدولار')} ${a.price_text ? (LANG === 'en' ? '(order at ' + esc(String(a.price_text).replace('جنيه', 'EGP').replace('يورو', 'EUR')) + ')' : '(الطلب بسعر ' + esc(a.price_text) + ')') : (LANG === 'en' ? '(order price is set here)' : '(سعر الطلب يتحدد من هنا)')}</span><input class="in ltr" id="price" type="number" step="0.01" value="${RETAIL_EUR[o.destination_en] != null ? '' : (o.price_usd ?? (orderEgpNum(o) || ''))}" ${RETAIL_EUR[o.destination_en] != null ? 'disabled' : ''}>${orderEgpNum(o) ? usdEq(orderEgpNum(o)) : ''}</label>
      <div class="muted">حالة الدفع</div>${seg('payment_status', o.payment_status)}
      <div class="small">لا تختار "تم الدفع" إلا بعد التأكد من وصول التحويل.</div></div>`}
    ${isAgentOrder ? '' : `<div class="card"><b>حالة الطلب</b>${seg('order_status', o.order_status)}
      <div data-notr><div class="muted" style="margin-top:10px">حالة اللوحة</div>
      <div class="seg" data-field="dash_status">${DASH_ST.map(x => `<button class="${dashCls(x)} ${x === dashStatus(o) ? 'on' : ''}" data-val="${x}">${esc(x)}</button>`).join('')}</div>
      <label class="f"><span>الخطوة التالية</span><input class="in" id="dnext" value="${esc(dashOf(o).next || '')}"></label>
      <div class="muted" style="font-size:12px;margin-top:-2px">المقترح: ${esc(dashNext(o))}</div></div>
      <label class="f"><span>ملاحظة تظهر للعميل</span><textarea class="in" id="onote" rows="2">${esc(o.owner_note || '')}</textarea></label>
      <button class="bigbtn" id="osave">حفظ</button></div>`}
    ${o.order_status === 'محذوف' ? `<div class="note">هذا الطلب في أرشيف المحذوفات. العميل لم يتم إخطاره.</div><button class="ghost" id="orestore" style="color:#0B4F3F;border-color:#0B4F3F">استعادة الطلب من الأرشيف</button><button class="ghost" id="odelp" data-paths="${esc(JSON.stringify([...(o.docs||[]).map(d=>d.path),o.receipt_path].filter(Boolean)))}" style="color:#C62828;border-color:#C62828;margin-top:8px">حذف نهائي من الأرشيف</button>` : `<button class="ghost" id="odel" style="color:#C62828;border-color:#C62828">حذف الطلب (نقل إلى أرشيف المحذوفات)</button>`}</div>`;
}

/* ---------- anonymous visit counter (random id, no personal data) ---------- */
function logVisit(page) {
  try {
    let sid = localStorage.getItem('gm_sid');
    if (!sid) { sid = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, '').slice(0, 20); localStorage.setItem('gm_sid', sid); }
    sb.rpc('log_visit', { p_sid: sid, p_path: page }).then(() => {}, () => {});
  } catch (e) {}
}
async function visitStats() {
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const { data } = await sb.from('visits').select('ts,sid,path').gte('ts', since).order('ts', { ascending: false }).limit(20000);
  const v = data || [];
  const day = t => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
  const today = day(Date.now());
  const days = {}; v.forEach(r => { const d = day(r.ts); (days[d] ||= { views: 0, sids: new Set() }).views++; days[d].sids.add(r.sid); });
  const pages = {}; v.forEach(r => { pages[r.path] = (pages[r.path] || 0) + 1; });
  const t = days[today] || { views: 0, sids: new Set() };
  const names = { home: 'الرئيسية', visas: 'التأشيرات', albania: 'ألبانيا', dest: 'صفحة وجهة', apply: 'تقديم', pay: 'الدفع', track: 'تتبع', orders: 'طلباتي', flights: 'الطيران', support: 'الدعم', stats: 'الإحصائيات' };
  const rows = Object.entries(days).sort((x, y) => y[0].localeCompare(x[0])).slice(0, 7);
  const top = Object.entries(pages).sort((x, y) => y[1] - x[1]).slice(0, 6);
  return `<div class="card"><b>الزوار (آخر 30 يوم)</b>
    <div class="kv"><span class="k">زوار اليوم</span><span class="v">${t.sids.size}</span></div>
    <div class="kv"><span class="k">مشاهدات اليوم</span><span class="v">${t.views}</span></div>
    <div class="kv"><span class="k">زوار مختلفين (30 يوم)</span><span class="v">${new Set(v.map(r => r.sid)).size}</span></div>
    <div class="kv"><span class="k">إجمالي المشاهدات (30 يوم)</span><span class="v">${v.length}</span></div>
    <div class="muted" style="margin-top:8px">آخر 7 أيام (زوار / مشاهدات)</div>
    ${rows.map(([d, x]) => `<div class="kv"><span class="k">${d}</span><span class="v">${x.sids.size} / ${x.views}</span></div>`).join('') || '<div class="small">لا توجد بيانات بعد</div>'}
    <div class="muted" style="margin-top:8px">أكثر الصفحات زيارة</div>
    ${top.map(([p, n]) => `<div class="kv"><span class="k">${names[p] || p}</span><span class="v">${n}</span></div>`).join('')}
    <div class="small">إحصاء مجهول: رقم عشوائي لكل متصفح، بدون أسماء أو أرقام هواتف أو عناوين.</div></div>`;
}

/* I18N START */

let LANG = (function(){ try { if (location.pathname === '/en' || location.pathname === '/en/') return 'en'; } catch(e){} try { const q=new URLSearchParams(location.search).get('lang'); if (q==='en'||q==='ar') { ls.set('gm_lang',q); ls.set('gm_lang_ar_default','1'); return q; } } catch(e){} try { const sv=ls.get('gm_lang'); if (sv==='en' || sv==='ar') return sv; } catch(e){} try { const d=(document.documentElement.getAttribute('lang')||'').slice(0,2); const r=document.documentElement.getAttribute('dir'); if (d==='en' || r==='ltr') return 'en'; } catch(e){} return 'ar'; })();
// One-time switch to Arabic as the default everywhere; after this the language toggle decides.
try { if (!ls.get('gm_lang_ar_default')) { LANG = 'ar'; ls.set('gm_lang', 'ar'); ls.set('gm_lang_ar_default', '1'); } } catch { }
let I18N_DYN = {}, I18N_ALL = null, I18N_KEYS = [];
function i18nRebuild() {
  I18N_DYN = {"تأهيل سريع قبل التقديم":"Quick eligibility check before applying","أجب عن الأسئلة التالية لنتأكد أن ورقك مكتمل قبل إنشاء الطلب والدفع. إن كان ورقك ناقصًا سنوضح لك المطلوب بدل إنشاء طلب لن يكتمل.":"Answer the following questions so we can make sure your documents are complete before creating the order and payment. If your documents are incomplete, we will show you what is required instead of creating an order that will not be completed.","الجنسيات التي نعمل عليها":"Nationalities we work with","دول مجلس التعاون الخليجي":"Gulf Cooperation Council countries","دول أفريقيا":"African countries","مصري":"Egyptian","مغربي":"Moroccan","يمني":"Yemeni","سوري":"Syrian","عراقي":"Iraqi","لبناني":"Lebanese","فلسطيني":"Palestinian","جزائري":"Algerian","تونسي":"Tunisian","سعودي":"Saudi","إماراتي":"Emirati","كويتي":"Kuwaiti","قطري":"Qatari","بحريني":"Bahraini","عماني":"Omani","ليبي":"Libyan","سوداني":"Sudanese","موريتاني":"Mauritanian","تشادي":"Chadian","نيجري":"Nigerien","مالي":"Malian","بوركيني":"Burkinabe","سنغالي":"Senegalese","غيني":"Guinean","إيفواري":"Ivorian","غاني":"Ghanaian","نيجيري":"Nigerian","كاميروني":"Cameroonian","إثيوبي":"Ethiopian","إريتري":"Eritrean","جيبوتي":"Djiboutian","صومالي":"Somali","كيني":"Kenyan","تنزاني":"Tanzanian","أوغندي":"Ugandan","رواندي":"Rwandan","بوروندي":"Burundian","كونغولي":"Congolese","أنغولي":"Angolan","زامبي":"Zambian","زيمبابوي":"Zimbabwean","موزمبيقي":"Mozambican","مدغشقري":"Malagasy","جنوب أفريقي":"South African","جنسية أخرى":"Other nationality","اكتب جنسيتك":"Enter your nationality","تاريخ السفر المخطط":"Planned travel date","شهر السفر":"Travel month","مواعيد السفر من":"Travel dates from","مواعيد السفر إلى":"Travel dates to","اختيار الوظيفة الخاصة بك":"Select your job","حدد الوظيفة":"Select your job","موظف حكومي":"Government employee","موظف قطاع خاص":"Private sector employee","صاحب نشاط تجاري":"Business owner","طالب":"Student","هل لديك كشف حساب بنكي حديث؟":"Do you have a recent bank statement?","هل لديك إثبات عمل / تعريف راتب؟":"Do you have proof of employment / salary certificate?","نعم":"Yes","لا":"No","السعر النهائي واضح قبل الدفع، والدفع هو بوابة إنشاء الطلب.":"The final price is clear before payment, and payment is the gateway to creating the order.","متابعة التقديم":"Continue application","💬 تواصل معنا واتساب لمعرفة البدائل":"💬 Contact us on WhatsApp for alternatives","تواصل معنا واتساب لمعرفة البدائل":"Contact us on WhatsApp for alternatives","محفظة بنكية":"Bank wallet","إنستا باي":"InstaPay","تحويل بنكي":"Bank transfer","فيزا/ماستركارد (قريبًا)":"Visa/Mastercard (soon)","اتصالات كاش":"Etisalat Cash","فودافون كاش":"Vodafone Cash","أورنج كاش":"Orange Cash","وي كاش":"WE Cash","اضغط هنا لتحميل الإيصال بعد الدفع":"Click here to upload the receipt after payment","اضغط هنا للتحويل عبر تطبيق إنستا باي":"Click here to transfer via the InstaPay app","رجوع لاختيارات الدفع":"Back to payment options","اختر نوع المحفظة":"Choose wallet type","اختر وسيلة الدفع":"Choose payment method","فيزا / ماستركارد قريبًا":"Visa / Mastercard coming soon","فيزا / ماستركارد (قريبًا)":"Visa / Mastercard (soon)","ارفع إيصال التحويل":"Upload the transfer receipt","المبلغ المطلوب":"Amount due","أكّد بياناتك الأساسية وتوفر الورق، حتى لا يُنشأ طلب ناقص":"Confirm your basic details and document availability, so no incomplete order is created","الجنسيات اللي شغالين عليها":"Nationalities we work with","مجلس التعاون الخليجي":"Gulf Cooperation Council","هل معك كشف حساب حديث؟":"Do you have a recent bank statement?","هل معك Bank statement حديث؟":"Do you have a recent bank statement?","هل معك إثبات عمل / سجل تجاري / شهادة قيد حسب حالتك؟":"Do you have proof of employment / commercial register / enrollment certificate according to your status?","السعر النهائي ظاهر في أعلى الصفحة قبل أي دفع، ولا يُنشأ طلب إلا بعد اكتمال الورق والانتقال للدفع":"The final price is shown at the top of the page before any payment, and no order is created until your documents are complete and you proceed to payment"};
  try { for (const en in CAT.dests) { const i = CAT.dests[en]; if (i && i.ar) I18N_DYN[i.ar] = en; } } catch { }
  I18N_ALL = Object.assign({}, I18N_DYN, I18N_DICT);
  try { const LL = (STATS && STATS.lists) || {}; for (const n in LL) for (const k in LL[n]) { const R = LL[n][k]; if (!Array.isArray(R)) continue; for (const r of R) if (r[1] && /[؀-ۿ]/.test(r[1]) && !/[؀-ۿ]/.test(r[0])) if (!I18N_ALL[r[1]]) I18N_ALL[r[1]] = r[0]; } } catch { }
  I18N_KEYS = Object.keys(Object.assign({}, I18N_DYN, I18N_DICT)).filter(k => k.trim().length > 2).sort((a, b) => b.length - a.length);
}
const I18N_RE = [
  [/^من \$([0-9]+) إلى \$([0-9]+)$/, m => 'From $' + m[1] + ' to $' + m[2]],
  [/^تأشيرة (.+)$/, m => (I18N_ALL[m[1]] || m[1]) + ' visa'],
  [/^دعوة (.+)$/, m => (I18N_ALL[m[1]] || m[1]) + ' invitation'],
  [/^([0-9]+) وجهة بجواز (.+)$/, m => m[1] + (m[1] === '1' ? ' destination for ' : ' destinations for ') + (I18N_ALL[m[2]] || m[2]) + ' passport'],
  [/^مطار (.+)$/, m => m[1] + ' Airport']
];
function T(t) {
  if (LANG !== 'en' || !t) return t;
  const tr = t.trim();
  if (!tr || !/[؀-ۿ]/.test(tr)) return t;
  if (I18N_ALL[tr]) return t.replace(tr, I18N_ALL[tr]);
  for (const [re, fn] of I18N_RE) { const m = tr.match(re); if (m) return t.replace(tr, fn(m)); }
  let out = t;
  for (const k of I18N_KEYS) if (out.includes(k)) out = out.split(k).join(I18N_ALL[k]);
  return out;
}
let i18nBusy = false;
function applyLang() {
  const en = LANG === 'en';
  document.documentElement.lang = en ? 'en' : 'ar';
  document.documentElement.dir = en ? 'ltr' : 'rtl';
  if (!en) return;
  if (!I18N_ALL) i18nRebuild();
  i18nBusy = true;
  try {
    document.title = T(document.title);
    const skip = new Set(['SCRIPT', 'STYLE']);
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n; while ((n = w.nextNode())) { const pe = n.parentElement; if (!pe || skip.has(pe.tagName) || pe.closest('[data-notr]')) continue; nodes.push(n); }
    for (const nd of nodes) { const v = nd.textContent, nv = T(v); if (nv !== v) nd.textContent = nv; }
    document.querySelectorAll('[placeholder],[title],[aria-label],[label]').forEach(e => {
      for (const a of ['placeholder', 'title', 'aria-label', 'label']) { const v = e.getAttribute(a); if (v) { const nv = T(v); if (nv !== v) e.setAttribute(a, nv); } }
    });
  } finally { i18nBusy = false; }
}
const i18nObs = { observe: function(){ __gmWatch(() => { mountLang(); fixLicenceDisplay(); reorderHome(); if (LANG === 'en' && !i18nBusy) applyLang(); }); } };
let LANGBTN = null;
function fixLicenceDisplay() { try { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); const nodes = []; let n; while ((n = w.nextNode())) { if (n.textContent.includes('M12030013O')) nodes.push(n); } for (const nd of nodes) nd.textContent = nd.textContent.split('M12030013O').join('M12030013O'); const en = document.querySelector('#splash .sp-lic-en'); if (en && !en.querySelector('[data-lic-no]')) en.innerHTML = 'Registration No. (NUIS) <span data-lic-no style="text-transform:none">M12030013O</span>'; } catch (e) {} } function reorderHome() { try { const h = location.hash; if (h && h !== '#/' && h !== '#') return; const screen = document.querySelector('.screen'); if (!screen || screen.dataset.reordered) return; const eu = screen.querySelector('a[href="#/eu"]'); const exh = screen.querySelector('a[href="#/exh"]'); const squares = screen.querySelector('.squares'); if (!eu || !exh || !squares) return; const company = [...screen.children].find(el => el.textContent.includes('M12030013O') && el.textContent.includes('Rruga e Barrikadave')); const grid = eu.parentElement; if (company && grid) screen.insertBefore(company, grid); if (grid) grid.style.gridTemplateColumns = '1fr'; eu.style.margin = '12px 0 0'; exh.style.margin = '12px auto 0'; screen.appendChild(eu); screen.appendChild(exh); screen.dataset.reordered = '1'; } catch (e) {} } function i18nInit() {
  if (document.getElementById('langbtn')) return;
  const b = document.createElement('button');
  b.id = 'langbtn'; b.type = 'button'; b.dir = 'ltr';
  b.textContent = LANG === 'en' ? 'عربي' : 'English';
  b.setAttribute('style', 'position:static!important;inset:auto!important;display:block;width:max-content;margin:6px auto 0;padding:3px 11px!important;font-size:10.5px!important;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;border:1px solid rgba(255,255,255,.32);box-shadow:none;opacity:1!important;font-weight:700');
  b.addEventListener('click', () => { LANG = LANG === 'ar' ? 'en' : 'ar'; ls.set('gm_lang', LANG); if (LANG === 'ar') { location.reload(); return; } route(); const _ab = document.getElementById('gm-a2hs'); if (_ab) { _ab.remove(); try { gmShowA2HS(); } catch (e) { } } });
  LANGBTN = b;
  document.body.appendChild(b); fixLicenceDisplay(); reorderHome(); reorderHome();
  mountLang();
  i18nObs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
function mountLang() {
  const b = LANGBTN || document.getElementById('langbtn'); if (!b) return;
  LANGBTN = b;
  b.setAttribute('data-notr', ''); const wantLang = LANG === 'en' ? 'عربي' : 'English'; if (b.textContent !== wantLang) b.textContent = wantLang; document.querySelectorAll('.site-index h2').forEach(h => { const s = h.textContent.trim(); let w = null; if (s === 'Visa pages' || s === 'صفحات التأشيرة المفصلة') w = LANG === 'en' ? 'Visa pages' : 'صفحات التأشيرة المفصلة'; else if (s === 'صفحات أخرى · Other pages' || s === 'Other pages on the site' || s === 'صفحات أخرى') w = LANG === 'en' ? 'Other pages on the site' : 'صفحات أخرى'; if (w && h.textContent !== w) h.textContent = w; }); document.querySelectorAll('.site-index a').forEach(a => { const s = a.textContent.trim(); let w = null; if (s === 'تأشيرة ألبانيا لكل الجنسيات' || s === 'Albania visa for all nationalities' || s === 'Albania لكل الجنسيات visa') w = LANG === 'en' ? 'Albania visa for all nationalities' : 'تأشيرة ألبانيا لكل الجنسيات'; else if (s.indexOf('لكل الجنسيات:') >= 0 || s.indexOf('for all nationalities:') >= 0) w = LANG === 'en' ? 'Albania visa for all nationalities: find your route in two minutes' : 'تأشيرة ألبانيا لكل الجنسيات: كيف تعرف طريقك في دقيقتين'; if (w && a.textContent !== w) a.textContent = w; }); const hdr = document.querySelector('.hdr'); if (!hdr) return;
  let sub = hdr.querySelector('.hdr-sub');
  if (!sub) { sub = document.createElement('div'); sub.className = 'hdr-sub'; hdr.appendChild(sub); }
  if (b.parentElement !== sub) sub.appendChild(b);
}
/* I18N END */
/* ---------- router ---------- */
let recoveryMode = false;
sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY') { recoveryMode = true; route(); } });
function vRecovery(msg) {
  return `<div class="hdr"><div class="toprow"><span class="icobtn" style="opacity:0"></span><div class="hdr-title">تعيين كلمة مرور جديدة</div><span class="icobtn" style="opacity:0"></span></div></div><div class="screen"><form id="frecover"><label class="f"><span>كلمة المرور الجديدة</span><input class="in ltr" name="pw" type="password" minlength="8" required autocomplete="new-password"></label><label class="f"><span>تأكيد كلمة المرور</span><input class="in ltr" name="pw2" type="password" minlength="8" required autocomplete="new-password"></label>${msg ? `<div class="note red">${esc(msg)}</div>` : ''}<button class="bigbtn" type="submit">حفظ كلمة المرور</button></form></div>`;
}
document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'frecover') return;
  e.preventDefault();
  const f = e.target; const pw = f.pw.value, pw2 = f.pw2.value;
  const show = (m) => { $app.innerHTML = vRecovery(m); applyLang(); };
  if (pw.length < 8) { show('كلمة المرور يجب ألا تقل عن 8 أحرف'); return; }
  if (pw !== pw2) { show('كلمتا المرور غير متطابقتين'); return; }
  const { error } = await sb.auth.updateUser({ password: pw });
  if (error) { show('تعذر الحفظ: ' + error.message); return; }
  recoveryMode = false; toast('تم حفظ كلمة المرور'); location.hash = '#/owner'; route();
});

let rendering = 0;
async function route() {
  if (!DATA_READY && LOAD_P) { try { await LOAD_P; } catch (e) { } }
  const my = ++rendering;
  if (recoveryMode) { $app.className = ''; $app.innerHTML = vRecovery(); applyLang(); return; }
  const h = location.hash.replace(/^#\/?/, '');
  const [a, b, c] = h.split('/').map(decodeURIComponent);
  $app.className = a === 'owner' ? 'owner' : '';
  try { let rb = document.querySelector('meta[name="robots"][data-gm]'); if (a === 'owner') { if (!rb) { rb = document.createElement('meta'); rb.name = 'robots'; rb.setAttribute('data-gm', '1'); rb.content = 'noindex, nofollow'; document.head.appendChild(rb); } } else if (rb) rb.remove(); } catch (e) { }
  if (a !== 'owner') logVisit(a || 'home');
  let html;
  try {
    if (!a) html = vHome();
    else if (a === 'visas') html = vVisas();
    else if (a === 'albania') html = vAlbania();
    else if (a === 'investor') html = vInvestor();
    else if (a === 'where') html = vWhere();
    else if (a === 'dest') { if (!b) { location.replace('#/visas'); return; } html = vDest(b); }
    else if (a === 'apply') { if (!b) { location.replace('#/visas'); return; } html = vApply(b, c); }
    else if (a === 'pay') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vPay(b); }
    else if (a === 'eu') html = vEU();
    else if (a === 'exh') html = vExh();
    else if (a === 'track') html = vTrack();
    else if (a === 'orders') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOrders(); }
    else if (a === 'trips') html = b ? vTripCountry(b) : vTrips();
    else if (a === 'flights') html = vFlights();     else if (a === 'hotels') html = vHotels();
    else if (a === 'about') html = vAbout();
    else if (a === 'privacy') html = vPrivacy();
    else if (a === 'support') html = vSupport();
    else if (a === 'stats') html = vVisas();
    else if (a === 'cat') html = vCat(b);
    else if (a === 'owner' && !b) html = (await ownerSession()) ? await vOwnerList() : await vOwnerLogin();
    else if (a === 'owner' && b === 'orders') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerList(); }
    else if (a === 'agents') { location.replace('/ar-agents.html'); return; }
    else if (a === 'owner' && b === 'agents') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerAgents(); }
    else if (a === 'owner' && b === 'chats') { const s0 = await ownerSession(); if (!s0) { OWNER_RETURN = location.hash; html = await vOwnerLogin(); } else { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerChats(); } }
    else if (a === 'owner' && b === 'chat') { const s1 = await ownerSession(); if (!s1) { OWNER_RETURN = location.hash; html = await vOwnerLogin(); } else { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerChat(c); } }
    else if (a === 'owner' && b === 'site' && c) { const seg = h.split('/'); SE.page = decodeURIComponent(seg[3] || 'home'); $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await seOwnerPage(c); }
    else if (a === 'owner' && b === 'site') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerSite(); }
    else if (a === 'owner' && b === 'order') { $app.innerHTML = '<div class="spin">جارٍ التحميل…</div>'; html = await vOwnerOrder(c); }
    else html = vHome();
  } catch (e) { html = `<div class="screen"><div class="note red">حدث خطأ: ${esc(e.message)}</div><a class="ghost" href="#/">الرئيسية</a></div>`; }
  if (my !== rendering) return;
  $app.innerHTML = html; try { fixLicenceDisplay(); reorderHome();
    if (!a) { const scr=$app.querySelector('.screen'); if (scr) ['#/eu','#/exh'].forEach(h=>{ const l=scr.querySelector('a[href="'+h+'"]'); const card=l&&(l.closest('.card')||l); if (card) scr.appendChild(card); }); }
    if (a==='about') { const scr=$app.querySelector('.screen'); if (scr) { scr.style.textAlign='left'; scr.style.fontSize='13px'; scr.style.lineHeight='1.7'; scr.querySelectorAll('p,li').forEach(e=>{e.style.textAlign='left';}); } }
    if (a==='albania') { $app.querySelectorAll('.note').forEach(e=>{ if (/government fee/i.test(e.textContent) || e.textContent.includes('\u0627\u0644\u0631\u0633\u0645 \u0627\u0644\u062d\u0643\u0648\u0645\u064a')) e.remove(); }); }
    if ((a==='dest'||a==='albania') && !/Required documents/.test($app.textContent) && !$app.textContent.includes('\u0627\u0644\u0645\u0633\u062a\u0646\u062f\u0627\u062a \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629') && ![...$app.querySelectorAll('.sec-title')].some(e=>/\u0627\u0644\u0645\u0633\u062a\u0646\u062f\u0627\u062a|Documents/.test(e.textContent))) { const en=LANG==='en'; let docs; if (a==='albania') { docs=en?['Photo of a valid passport (data page)','Travel date']:['\u0635\u0648\u0631\u0629 \u062c\u0648\u0627\u0632 \u0633\u0641\u0631 \u0633\u0627\u0631\u064d (\u0635\u0641\u062d\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a)','\u0645\u0648\u0639\u062f \u0627\u0644\u0633\u0641\u0631']; } else { docs=en?['A valid passport (clear photo of the data page)','A recent personal photo','Contact details (WhatsApp and email)']:['\u062c\u0648\u0627\u0632 \u0633\u0641\u0631 \u0633\u0627\u0631\u064d (\u0635\u0648\u0631\u0629 \u0648\u0627\u0636\u062d\u0629 \u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a)','\u0635\u0648\u0631\u0629 \u0634\u062e\u0635\u064a\u0629 \u062d\u062f\u064a\u062b\u0629','\u0628\u064a\u0627\u0646\u0627\u062a \u0627\u0644\u062a\u0648\u0627\u0635\u0644 (\u0648\u0627\u062a\u0633\u0627\u0628 \u0648\u0628\u0631\u064a\u062f \u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a)']; } const card=document.createElement('div'); card.className='card'; card.innerHTML='<div class="sec-title">'+(en?'Required documents':'\u0627\u0644\u0645\u0633\u062a\u0646\u062f\u0627\u062a \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629')+'</div><ul style="margin:6px 0;padding-inline-start:18px;line-height:1.9">'+docs.map(d=>'<li>'+d+'</li>').join('')+'</ul>'+(a==='albania'?'<div style="margin-top:8px;font-weight:700;color:#0B4F3F">'+(en?'Issued the same day after payment':'\u0645\u062f\u0629 \u0627\u0644\u0625\u0635\u062f\u0627\u0631: \u0646\u0641\u0633 \u0627\u0644\u064a\u0648\u0645 \u0628\u0639\u062f \u062f\u0641\u0639 \u0627\u0644\u0631\u0633\u0648\u0645')+'</div>':''); const cta=$app.querySelector('a[href^="#/apply"]'); if (cta && cta.parentNode) cta.parentNode.insertBefore(card,cta); else { const scr=$app.querySelector('.screen'); if (scr) scr.appendChild(card); } }
 if (a === 'dest') { $app.querySelectorAll('.sec-title').forEach(el => { if (/Price breakdown|تفاصيل السعر/.test(el.textContent)) { const card = el.closest('.card'); if (card) card.remove(); } }); $app.querySelectorAll('.note:not(.red)').forEach(el => { const s = el.textContent; let w; if (b === 'Moldova') w = LANG === 'en' ? 'Choose the option that fits you.' : 'اختر الطريقة المناسبة لك.'; else if (b === 'Kenya') w = LANG === 'en' ? 'An electronic travel authorisation (eTA) applied for before travel.' : 'تصريح سفر إلكتروني eTA يُقدَّم قبل السفر.'; else if (/بدون تأشيرة|Visa-free|visa-free/.test(s)) w = LANG === 'en' ? 'Visa-free for your nationality.' : 'بدون تأشيرة لجنسيتك.'; else if (/عند الوصول|on arrival/.test(s)) w = LANG === 'en' ? 'Visa on arrival for your nationality.' : 'تأشيرة عند الوصول لجنسيتك.'; else if (/من السفارة|at the embassy/.test(s)) w = LANG === 'en' ? 'Applied for at the embassy for your nationality.' : 'تُطلب من السفارة لجنسيتك.'; else w = LANG === 'en' ? 'An e-visa applied for before travel.' : 'تأشيرة إلكترونية تُقدَّم قبل السفر.'; el.textContent = w; }); } } catch (e) { console.error('post-render', e); }
  try { seTagSections(); } catch (e) { }
  if (OV.images && OV.images.logo) $app.querySelectorAll('img[src="logo.png"]').forEach(i => { i.src = OV.images.logo; });
  applyLang();
  try { seApplyPage(a || 'home'); } catch (e) { console.warn('site-edits', e); }
  if (a !== 'owner') { try { const sess = await ownerSession(); /* owner bar removed: never shown outside the owner session */ } catch { } }
  if (!['visas', 'dest'].includes(a) || true) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------- owner dashboard events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-dash],[data-dashf]');
  if (!t) return;
  if (t.dataset.dashf) { state.dashf = t.dataset.dashf; route(); return; }
  const act = t.dataset.dash, id = t.dataset.id;
  if (act === 'new') { state.dashNew = true; route(); return; }
  if (act === 'cancelnew') { state.dashNew = false; route(); return; }
  if (!id) return;
  t.disabled = true;
  try {
    if (act === 'paid') { await dashSet(id, { payment_status: 'تمام' }, { status: 'اتدفع', next: 'الدفع مؤكد — ابدأ التنفيذ', touched: true }); toast('تم تعليم الطلب كمدفوع'); }
    else if (act === 'done') { await dashSet(id, {}, { status: 'خلص', next: 'الطلب مكتمل', touched: true }); toast('تم تعليم الطلب كمكتمل'); }
    else if (act === 'next') {
      const cur = t.closest('[data-ocard]')?.querySelector('.okv:last-of-type b')?.textContent || '';
      const v = window.prompt('الخطوة التالية', cur);
      if (v === null) { t.disabled = false; return; }
      await dashSet(id, {}, { next: String(v).trim(), touched: true });
      toast('تم تحديث الخطوة التالية');
    } else if (act === 'del') {
      if (!window.confirm(LANG === 'en' ? 'Cancel and permanently delete this order and its files?' : 'إلغاء الطلب وحذفه نهائيًا هو وملفاته؟')) { t.disabled = false; return; }
      await deleteOrderForever(id);
      toast('تم حذف الطلب');
    }
    route();
  } catch (err) { toast('تعذر الحفظ: ' + err.message); t.disabled = false; }
});
document.addEventListener('input', e => {
  if (e.target.id !== 'dashq') return;
  const q = e.target.value.trim().toLowerCase();
  state.dashq = e.target.value;
  document.querySelectorAll('[data-ocard]').forEach(el => {
    const hay = ((el.dataset.ocode || '') + ' ' + (el.dataset.oname || '')).toLowerCase();
    const ok = !q || hay.includes(q);
    el.style.display = ok ? '' : 'none';
  });
  document.querySelectorAll('.dgroup').forEach(group => {
    const visibleCount = [...group.querySelectorAll('[data-ocard]')].filter(el => el.style.display !== 'none').length;
    const badge = group.querySelector('.dcount'); if (badge) badge.textContent = visibleCount;
    const empty = group.querySelector('[data-empty]'); if (empty) empty.style.display = visibleCount ? 'none' : '';
    group.style.display = q && !visibleCount ? 'none' : '';
  });
});
document.addEventListener('submit', async e => {
  if (e.target.id !== 'fadd') return;
  e.preventDefault();
  const f = e.target, fd = Object.fromEntries(new FormData(f));
  const btn = document.getElementById('faddsave'); btn.disabled = true;
  try {
    const st = DASH_ST.indexOf(fd.status) >= 0 ? fd.status : 'جديد'; if (st === 'ملغي') { toast(LANG === 'en' ? 'A cancelled order is deleted permanently and is not created' : 'الطلب الملغي يُحذف نهائيًا ولا يُنشأ'); btn.disabled = false; return; }
    const code = String(fd.code || '').trim().toUpperCase() || ('GM-' + Math.random().toString(36).slice(2, 8).toUpperCase());
    const row = {
      code, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      order_status: st === 'ملغي' ? 'محذوف' : ((st === 'اتدفع' || st === 'خلص') ? 'تمام' : 'تحت الإجراء'),
      payment_status: (st === 'اتدفع' || st === 'خلص') ? 'تمام' : 'تحت الإجراء',
      destination_ar: String(fd.service || ''), destination_en: String(fd.service || ''),
      type: 'manual', price_usd: null, docs: [],
      applicant: { name: String(fd.name || ''), phone: '', _dash: { status: st, next: String(fd.note || '').trim(), amount: fd.amount === '' ? null : Number(fd.amount), cur: fd.cur || 'USD', manual: true, touched: true } }
    };
    const { error } = await sb.from('orders').insert(row);
    if (error) throw new Error(error.message);
    state.dashNew = false; toast('تم إضافة الطلب'); route();
  } catch (err) { toast('تعذر إضافة الطلب: ' + err.message); btn.disabled = false; }
});


/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-backstep],[data-del],[data-delrcpt],[data-nat],[data-copy],[data-method],[data-tier],[data-logout],[data-of],.seg button,#osave,#odel,#odelp,#orestore,#subrcpt,#paycard,#prev');
  if (!t) return;
  if (t.dataset.backstep) { e.preventDefault(); const seg = location.hash.replace(/^#\/?/, '').split('/'); if (seg[0] === 'apply' && draft.step > 0) { draft.step--; route(); } else if (seg[0] === 'pay' && draft.kind) { draft.step = draft.kind === 'inv' ? 1 : 2; const target = '#/apply/' + draft.kind + (draft.en ? '/' + encodeURIComponent(draft.en) : ''); if (location.hash === target) route(); else location.hash = target; } else if (window.history.length > 1) history.back(); else location.hash = '#/visas'; } else if (t.dataset.delrcpt) { const ri = document.getElementById('rcpt'); if (ri) ri.value = ''; const ro = document.getElementById('rcpt-ok'); if (ro) ro.innerHTML = ''; } else if (t.dataset.del) { const dp = t.dataset.del.split(':'); const dk = dp[0], di = +dp[1]; const list = draft.files[dk + '_list'] || (draft.files[dk] ? [draft.files[dk]] : []); list.splice(di, 1); draft.files[dk + '_list'] = list; draft.files[dk] = list[0]; const okEl = document.getElementById('ok-' + dk); const isP = ['passport', 'eupass', 'exhpass'].includes(dk); if (okEl) okEl.innerHTML = list.map((f, i) => '✓ ' + esc(f.name) + ' <button type="button" class="ghost" data-del="' + dk + ':' + i + '" style="padding:2px 10px;margin:2px 0;color:#C62828;border-color:#C62828">' + (LANG === 'en' ? 'Delete' : 'حذف') + '</button>').join('<br>') + (isP && list.length ? '<br>' + (LANG === 'en' ? 'Accepted passports: ' + list.length : 'عدد الجوازات المقبولة: ' + list.length) : ''); const it = document.getElementById('inv-total'); if (it && dk === 'passport') it.textContent = LANG === 'en' ? 'Persons: ' + list.length + ' × $50 = $' + (50 * list.length) + ' total' : 'عدد الأفراد: ' + list.length + ' × 50 دولار = ' + (50 * list.length) + ' دولار إجمالي'; } else if (t.dataset.nat) { state.nat = t.dataset.nat; ls.set('gm_nat', state.nat); route(); }
  else if (t.dataset.tier) { draft.data.tier = t.dataset.tier; if (t.dataset.dest) draft.en = t.dataset.dest; route(); }
  else if (t.dataset.copy) { try { await navigator.clipboard.writeText(t.dataset.copy); toast('تم النسخ'); } catch { toast(t.dataset.copy); } }
  else if (t.dataset.method) { state.method = t.dataset.method; route(); }
  else if (t.dataset.logout !== undefined) { await sb.auth.signOut(); location.hash = '#/owner'; route(); }
  else if (t.dataset.of) { state.ofilter = t.dataset.of; route(); }
  else if (t.closest('.seg')) { const seg = t.closest('.seg'); seg.querySelectorAll('button').forEach(b => b.classList.remove('on')); t.classList.add('on'); }
  else if (t.id === 'osave') {
    const root = document.querySelector('[data-id]'); const get = f => root.querySelector(`.seg[data-field=${f}] button.on`)?.dataset.val;
    const price = document.getElementById('price').value;
    const upd = { order_status: get('order_status'), payment_status: get('payment_status'), owner_note: document.getElementById('onote').value || null, price_usd: price === '' ? null : Number(price), updated_at: new Date().toISOString() };
    const dsel = root.querySelector('.seg[data-field=dash_status] button.on')?.dataset.val;
    const dnextEl = document.getElementById('dnext');
    if (dsel || dnextEl) {
      const { data: rowx } = await sb.from('orders').select('applicant').eq('id', root.dataset.id).single();
      const ap = Object.assign({}, (rowx && rowx.applicant) || {});
      ap._dash = Object.assign({}, ap._dash || {});
      if (dsel) ap._dash.status = dsel;
      if (dnextEl) ap._dash.next = String(dnextEl.value || '').trim();
      ap._dash.touched = true;
      upd.applicant = ap;
      if (dsel === 'اتدفع' || dsel === 'خلص') upd.payment_status = 'تمام';
      if (dsel === 'ملغي') upd.order_status = 'محذوف';
    }
    if (document.getElementById('price').disabled) delete upd.price_usd;
    if (!upd.order_status) delete upd.order_status;
    if (!upd.payment_status) delete upd.payment_status;
    const { error } = await sb.from('orders').update(upd).eq('id', root.dataset.id);
    if (!error && dsel === 'ملغي') { try { await deleteOrderForever(root.dataset.id); toast(LANG === 'en' ? 'Order cancelled and permanently deleted with its files' : 'تم إلغاء الطلب وحذفه نهائيًا مع ملفاته'); location.hash = '#/owner/orders'; route(); } catch (e) { toast((LANG === 'en' ? 'Permanent deletion failed: ' : 'تعذر الحذف النهائي: ') + e.message); } return; } toast(error ? 'تعذر الحفظ: ' + error.message : 'تم الحفظ');
  } else if (t.id === 'odel') {
    if (!confirm('حذف الطلب نهائيًا؟ هيتشال من كل القوائم والأرشيف.')) return;
    const root = document.querySelector('[data-id]');
    let error = null; try { await deleteOrderForever(root.dataset.id); } catch (e) { error = e; }
    if (error) return toast('تعذر النقل: ' + error.message);
    toast('تم حذف الطلب'); location.hash = '#/owner/orders'; route();
  } else if (t.id === 'orestore') {
    const root = document.querySelector('[data-id]');
    const { error } = await sb.from('orders').update({ order_status: 'تحت الإجراء', updated_at: new Date().toISOString() }).eq('id', root.dataset.id);
    if (error) return toast('تعذرت الاستعادة: ' + error.message);
    toast('تمت استعادة الطلب'); route();
  } else if (t.id === 'odelp') {
    if (!confirm('حذف نهائي مع المستندات؟ لا يمكن التراجع.')) return;
    const root = document.querySelector('[data-id]'); let paths = []; try { paths = JSON.parse(t.dataset.paths || '[]'); } catch { }
    if (paths.length) await sb.storage.from('docs').remove(paths);
    const { error } = await sb.from('orders').delete().eq('id', root.dataset.id);
    if (error) return toast('تعذر الحذف: ' + error.message);
    toast('تم الحذف نهائيًا'); location.hash = '#/owner/orders'; route();
  } else if (t.id === 'paycard') {
    const root = document.querySelector('[data-code]');
    if (!root) return;
    const old = t.textContent; t.disabled = true;
    t.textContent = LANG === 'en' ? 'Opening the payment page\u2026' : '\u062c\u0627\u0631\u064d \u0641\u062a\u062d \u0635\u0641\u062d\u0629 \u0627\u0644\u062f\u0641\u0639\u2026';
    try {
      const r = await fetch(PAYMOB.fnUrl, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY }, body: JSON.stringify({ code: root.dataset.code, phone: root.dataset.phone }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j || !j.url) throw new Error(j && j.error ? j.error : (LANG === 'en' ? 'Could not start the card payment' : '\u062a\u0639\u0630\u0631 \u0628\u062f\u0621 \u0627\u0644\u062f\u0641\u0639 \u0628\u0627\u0644\u0628\u0637\u0627\u0642\u0629'));
      location.href = j.url;
    } catch (err) { toast(err.message); t.disabled = false; t.textContent = old; }
  } else if (t.id === 'subrcpt') {
    const root = document.querySelector('[data-code]'); const f = document.getElementById('rcpt').files[0];
    if (!f) return toast('اختر صورة الإيصال أولًا');
    t.disabled = true; t.textContent = 'جارٍ الرفع…';
    try {
      const path = await upload(f, 'receipts/' + root.dataset.code, 'receipt');
      const method = state.method || 'bank';
      const { data, error } = await sb.rpc('submit_receipt', { p_code: root.dataset.code, p_phone: root.dataset.phone, p_method: method, p_path: path });
      if (error || !data) throw new Error(error?.message || 'تعذر ربط الإيصال بالطلب');
      toast('تم إرسال الإيصال. جوميا هتراجع التحويل وتأكد الدفع'); route();
    } catch (err) { toast(err.message); t.disabled = false; t.textContent = 'إرسال الإيصال'; }
  } else if (t.id === 'prev') { draft.step = 1; route(); }
});
document.addEventListener('input', e => { if (e.target.id === 'q') { state.q = e.target.value; const pos = e.target.selectionStart; route().then?.(() => { }); setTimeout(() => { const q = document.getElementById('q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }, 0); } });
document.addEventListener('change', e => {
  if (e.target.id === 'rcpt') document.getElementById('rcpt-ok').innerHTML = e.target.files[0] ? '✓ ' + esc(e.target.files[0].name) + ' <button type="button" class="ghost" data-delrcpt="1" style="padding:2px 10px;margin:2px 0;color:#C62828;border-color:#C62828">' + (LANG === 'en' ? 'Delete' : 'حذف') + '</button>' : '';
  if (e.target.id === 'rcpt' && e.target.files[0]) { const rf = e.target.files[0]; checkDocImage('receipt', rf).then(msg => { if (msg) { e.target.value = ''; const ro = document.getElementById('rcpt-ok'); if (ro) ro.textContent = ''; toast(msg); } }); } if (e.target.matches('input[type=file][data-k]')) { const k = e.target.dataset.k; const isPass = ['passport', 'eupass', 'exhpass'].includes(k); let fs = [...e.target.files]; if (!isPass) fs = fs.slice(0, 1); const bad = fs.filter(f => !/^(image\/|application\/pdf)/.test(f.type) || f.size > 8 * 1024 * 1024); fs = fs.filter(f => !bad.includes(f)); if (!isPass) { draft.files[k] = undefined; draft.files[k + '_list'] = undefined; } const okEl0 = document.getElementById('ok-' + k); if (fs.length) { window.__gmChecking = (window.__gmChecking || 0) + 1; if (okEl0) okEl0.textContent = (typeof LANG !== 'undefined' && LANG === 'en') ? 'Checking document…' : 'جاري فحص المستند…'; (async () => { const acc = isPass ? [...(draft.files[k + '_list'] || [])] : []; const rej = bad.map(f => f.name + ': ' + ((typeof LANG !== 'undefined' && LANG === 'en') ? 'File must be a clear image or PDF up to 8 MB' : 'الملف لازم يكون صورة واضحة أو PDF حتى 8 ميجا')); for (const f of fs) { if (acc.some(a => a.name === f.name && a.size === f.size)) continue; let msg = null; try { msg = await checkDocImage(k, f); } catch (_) { msg = (typeof LANG !== 'undefined' && LANG === 'en') ? 'This document is not a passport document. Please upload a clear passport photo.' : 'الوثيقة دي مش وثيقة جواز سفر. ارفع صورة جواز واضحة.'; } if (msg) rej.push(f.name + ': ' + msg); else acc.push(f); } window.__gmChecking = Math.max(0, (window.__gmChecking || 1) - 1); draft.files[k + '_list'] = acc; draft.files[k] = acc[0]; e.target.value = ''; const okEl = document.getElementById('ok-' + k); if (okEl) okEl.innerHTML = acc.map((f, i) => '✓ ' + esc(f.name) + ' <button type="button" class="ghost" data-del="' + k + ':' + i + '" style="padding:2px 10px;margin:2px 0;color:#C62828;border-color:#C62828">' + ((typeof LANG !== 'undefined' && LANG === 'en') ? 'Delete' : 'حذف') + '</button>').join('<br>') + (isPass && acc.length ? '<br>' + ((typeof LANG !== 'undefined' && LANG === 'en') ? 'Accepted passports: ' + acc.length : 'عدد الجوازات المقبولة: ' + acc.length) : ''); const it = document.getElementById('inv-total'); if (it && k === 'passport') it.textContent = (typeof LANG !== 'undefined' && LANG === 'en') ? 'Persons: ' + acc.length + ' × $50 = $' + (50 * acc.length) + ' total' : 'عدد الأفراد: ' + acc.length + ' × 50 دولار = ' + (50 * acc.length) + ' دولار إجمالي'; if (rej.length) { toast(rej[0]); alert(rej.join(' | ')); } })(); } else { e.target.value = ''; if (bad.length) { const m = bad[0].name + ': ' + ((typeof LANG !== 'undefined' && LANG === 'en') ? 'File must be a clear image or PDF up to 8 MB' : 'الملف لازم يكون صورة واضحة أو PDF حتى 8 ميجا'); toast(m); alert(m); } if (okEl0 && !isPass) okEl0.textContent = ''; } }
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target, fd = Object.fromEntries(new FormData(f));
  if (f.id === 'f0') { Object.assign(draft.data, fd); if (fd.hasbank !== 'yes' || fd.haswork !== 'yes') { draft.data.notready = 'المطلوب لاستكمال التقديم: كشف حساب بنكي حديث وإثبات عمل أو سجل تجاري وبطاقة ضريبية أو شهادة قيد حسب حالتك. جهّز الورق ثم ارجع، أو تواصل معنا لمعرفة البدائل.'; route(); return; } draft.data.notready = ''; state.nat = fd.nationality; draft.step = 1; route(); } else if (f.id === 'f1') {  
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast('رقم الموبايل غير صحيح');
    if (fd.activity !== undefined && fd.activity.split(/[\n,،]+/).map(x => x.trim()).filter(Boolean).length > 3) return toast('اكتب 3 أنشطة كحد أقصى');
    Object.assign(draft.data, fd); draft.step = 2; route();
  } else if (f.id === 'f2') {
    const p = productFor(draft.kind, draft.en);
    const effReq = ([k, , req]) => k === 'salary' ? (draft.data.emptype === 'gov' || draft.data.emptype === 'private' || draft.data.emptype === 'business') : k === 'student' ? draft.data.emptype === 'student' : req; if (window.__gmChecking) return toast(LANG === 'en' ? 'Wait for the document check to finish' : 'انتظر انتهاء فحص المستندات'); const missing = p.docs.filter(d0 => effReq(d0) && !draft.files[d0[0]]);
    if (missing.length) return toast('ارفع: ' + missing.map(m => m[1]).join(LANG === 'en' ? ', ' : '، '));
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = 'جارٍ الرفع…';
    try {
      const folder = 'orders/' + rid();
      const docs = [];
      for (const [k, t] of p.docs) { const list = draft.files[k + '_list'] || (draft.files[k] ? [draft.files[k]] : []); for (let i = 0; i < list.length; i++) docs.push({ name: list.length > 1 ? t + ' ' + (i + 1) : t, path: await upload(list[i], folder, k + (i ? '-' + (i + 1) : '')) }); }
      const d = draft.data;
      const payload = { type: 'visa', destination_en: p.dest_en, destination_ar: p.dest_ar, nationality: d.nationality, visa_kind: p.visa_kind, price_usd: p.usd ?? '',
        applicant: { name: d.name, phone: d.phone, phone_intl: intlPhone(d.phone), emergency_phone: d.emergency_phone || '', email: d.email || '', notes: d.notes || '', activity: d.activity || '', product_title: p.title, price_text: p.usd == null ? p.ptext : '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, d.phone);
      draft.key = null; state.method = null;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'إرسال الطلب والانتقال للدفع'; }
  } else if (f.id === 'finv') {
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast('رقم الواتساب غير صحيح');
    if (window.__gmChecking) return toast(LANG === 'en' ? 'Wait for the passport check to finish' : 'انتظر انتهاء فحص صورة الجواز'); if (!draft.files.passport || !(draft.files.passport_list || [draft.files.passport]).filter(Boolean).length) return toast(LANG === 'en' ? 'Upload the passport photo' : 'ارفع صورة الجواز');
    if ((fd.travel_from || '').slice(0, 7) < minTravel().slice(0, 7)) return toast(travelHint());
    const p = productFor('inv'), btn = document.getElementById('send'); btn.disabled = true; btn.textContent = 'جارٍ الرفع…';
    try {
      const folder = 'orders/' + rid();
      const plist = draft.files.passport_list || [draft.files.passport]; const persons = plist.length; const total = 50 * persons; const docs = []; for (let i = 0; i < plist.length; i++) docs.push({ name: persons > 1 ? 'صورة الجواز ' + (i + 1) : 'صورة الجواز', path: await upload(plist[i], folder, 'passport' + (i ? '-' + (i + 1) : '')) });
      const payload = { type: 'visa', destination_en: p.dest_en, destination_ar: p.dest_ar, nationality: state.nat, visa_kind: p.visa_kind, price_usd: total,
        applicant: { name: '', phone: fd.phone, phone_intl: intlPhone(fd.phone), email: fd.email || '', travel_from: fd.travel_from, product_title: p.title, price_text: '$' + total, persons, unit_price_usd: 50, notes: 'عدد الأفراد: ' + persons + ' — الإجمالي: $50 × ' + persons + ' = $' + total }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone);
      draft.key = null; state.method = null;
      location.hash = '#/pay/' + data.code;
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = 'إرسال الطلب والانتقال للدفع'; }
  } else if (f.id === 'feu') {
    const file = draft.files.eupass, en = LANG === 'en';
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast(en ? 'Invalid WhatsApp number' : 'رقم الواتساب غير صحيح');
    if (window.__gmChecking) return toast(en ? 'Wait for the passport check to finish' : 'انتظر انتهاء فحص صورة الجواز'); if (!file) return toast(en ? 'Upload the passport photo' : 'ارفع صورة الجواز');
    if (fd.mto < fd.mfrom) return toast(en ? 'Latest month is before the earliest month' : 'آخر شهر قبل أول شهر');
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = '…';
    try {
      const folder = 'orders/' + rid();
      const _plist = draft.files.eupass_list || draft.files.exhpass_list || [file]; const docs = []; for (let i = 0; i < _plist.length; i++) docs.push({ name: _plist.length > 1 ? 'صورة الجواز ' + (i + 1) : 'صورة الجواز', path: await upload(_plist[i], folder, 'passport' + (i ? '-' + (i + 1) : '')) });
      const typeAr = { business: 'بيزنس', tourism: 'سياحة', family: 'عائلة' }[fd.atype] || fd.atype;
      const cityAr = fd.city === 'Alexandria' ? 'الإسكندرية' : 'القاهرة';
      const notes = 'سفارة: ' + fd.embassy + ' | المكان: ' + cityAr + ' | من شهر: ' + fd.mfrom + ' | إلى شهر: ' + fd.mto + ' | نوع الموعد: ' + typeAr;
      const payload = { type: 'visa', destination_en: 'Schengen (EU) appointment', destination_ar: 'حجز مواعيد الاتحاد الأوروبي', nationality: state.nat, visa_kind: 'eu_appt', price_usd: '',
        applicant: { name: '', phone: fd.phone, phone_intl: intlPhone(fd.phone), email: fd.email || '', notes, product_title: 'حجز مواعيد الاتحاد الأوروبي - ' + fd.embassy, price_text: '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone); delete draft.files.eupass;
      const scr = f.closest('.screen') || f.parentElement;
      scr.innerHTML = `<div class="card" style="text-align:center"><div class="dname" style="font-size:16px;line-height:1.6">${en ? 'Awaiting payment confirmation — your order is not complete yet' : 'بانتظار تأكيد الدفع — طلبك لم يكتمل بعد'}</div><div class="muted" style="margin-top:8px;line-height:1.8">${en ? 'We will reply on WhatsApp with the available appointment and its price.' : 'هنرد عليك على واتساب بالموعد المتاح وسعره.'}</div><div class="muted" style="margin-top:6px;font-size:12px">${en ? 'Reference: ' : 'رقم الطلب: '}${esc(data.code)}</div><a class="sbtn" style="display:inline-block;margin-top:14px" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('مرحبًا Gomia Travel، أنا بسأل عن دعوة. رقم الطلب: ' + data.code + ' | الدولة: ' + (fd.country || fd.embassy || '') + ' | المجال/النوع: ' + (fd.activity || fd.atype || fd.etype || '') + ' | من: ' + (fd.travel_from || fd.mfrom || '') + (fd.travel_to ? ' إلى: ' + fd.travel_to : (fd.mto ? ' إلى: ' + fd.mto : '')))}">${en ? 'Send us a ready WhatsApp message' : 'ابعت لنا رسالة واتساب جاهزة برقم الطلب'}</a></div>`;
      window.scrollTo(0, 0);
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = en ? 'Submit appointment request' : 'إرسال طلب الموعد'; }
  } else if (f.id === 'fexh') {
    const file = draft.files.exhpass, en = LANG === 'en';
    if ((fd.phone || '').replace(/\D/g, '').length < 8) return toast(en ? 'Invalid WhatsApp number' : 'رقم الواتساب غير صحيح');
    if (window.__gmChecking) return toast(en ? 'Wait for the passport check to finish' : 'انتظر انتهاء فحص صورة الجواز'); if (!file) return toast(en ? 'Upload the passport photo' : 'ارفع صورة الجواز');
    if ((fd.travel_from || '').slice(0, 7) < minTravel().slice(0, 7)) return toast(travelHint());
    const btn = document.getElementById('send'); btn.disabled = true; btn.textContent = '…';
    try {
      const folder = 'orders/' + rid();
      const _plist = draft.files.eupass_list || draft.files.exhpass_list || [file]; const docs = []; for (let i = 0; i < _plist.length; i++) docs.push({ name: _plist.length > 1 ? 'صورة الجواز ' + (i + 1) : 'صورة الجواز', path: await upload(_plist[i], folder, 'passport' + (i ? '-' + (i + 1) : '')) });
      const payload = { type: 'visa', destination_en: 'Invitation: ' + fd.country, destination_ar: 'دعوة ' + fd.etype + ' - ' + fd.country, nationality: state.nat, visa_kind: 'exh_inv', price_usd: '',
        applicant: { name: '', activity: (fd.activity || '').trim(), phone: fd.phone, phone_intl: intlPhone(fd.phone), emergency_phone: fd.emergency_phone || '', email: fd.email || '', notes: 'الدولة: ' + fd.country + ' | النوع: ' + fd.etype + ' | المجال: ' + (fd.activity || '') + ' | من: ' + fd.travel_from + (fd.travel_to ? ' | إلى: ' + fd.travel_to : ''), travel_from: fd.travel_from, product_title: 'دعوة ' + fd.etype + ' - ' + fd.country, price_text: '' }, docs };
      const { data, error } = await sb.rpc('create_order', { p: payload });
      if (error) throw new Error(error.message);
      saveLocal(data.code, fd.phone); delete draft.files.exhpass; try { await sb.functions.invoke('notify-order', { body: { event: 'invitation_alert', code: data.code } }); } catch (_) {} const waMsg = 'مرحبًا Gomia Travel، أنا بسأل عن دعوة. رقم الطلب: ' + data.code + ' | الدولة: ' + fd.country + ' | المجال: ' + (fd.activity || '') + ' | من: ' + fd.travel_from + (fd.travel_to ? ' إلى: ' + fd.travel_to : ''); setTimeout(() => { window.location.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(waMsg); }, 900);
      const scr = f.closest('.screen') || f.parentElement;
      scr.innerHTML = `<div class="card" style="text-align:center"><div class="dname" style="font-size:16px;line-height:1.6">${en ? 'Awaiting payment confirmation — your order is not complete yet' : 'بانتظار تأكيد الدفع — طلبك لم يكتمل بعد'}</div><div class="muted" style="margin-top:8px;line-height:1.8">${en ? 'We will contact you on WhatsApp with the available appointments and the final price before anything is paid.' : 'سنتواصل معك على واتساب بالمواعيد المتاحة والسعر النهائي قبل أي دفع.'}</div><div class="muted" style="margin-top:6px;font-size:12px">${en ? 'Reference: ' : 'رقم الطلب: '}${esc(data.code)}</div><a class="sbtn" style="display:inline-block;margin-top:14px" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent('مرحبًا Gomia Travel، أنا بسأل عن دعوة. رقم الطلب: ' + data.code + ' | الدولة: ' + (fd.country || fd.embassy || '') + ' | المجال/النوع: ' + (fd.activity || fd.atype || fd.etype || '') + ' | من: ' + (fd.travel_from || fd.mfrom || '') + (fd.travel_to ? ' إلى: ' + fd.travel_to : (fd.mto ? ' إلى: ' + fd.mto : '')))}">${en ? 'Send us a ready WhatsApp message' : 'ابعت لنا رسالة واتساب جاهزة برقم الطلب'}</a></div>`;
      window.scrollTo(0, 0);
    } catch (err) { toast(err.message); btn.disabled = false; btn.textContent = en ? 'Submit request' : 'إرسال الطلب'; }
  } else if (f.id === 'ftrack') {
    const { data } = await sb.rpc('get_order', { p_code: fd.code, p_phone: fd.phone });
    if (!data) return toast('لم نجد طلبًا بهذه البيانات');
    saveLocal(data.code, fd.phone); location.hash = '#/pay/' + data.code;
  } else if (f.id === 'fbook') {
    if (!fd.bfrom || !fd.bto || !fd.date || !fd.phone) return toast('املأ كل الحقول المطلوبة');
    const from = flLookup(FL_FROM, fd.bfrom) || flLookup(FL_TO, fd.bfrom), to = flLookup(FL_TO, fd.bto) || flLookup(FL_FROM, fd.bto);
    const fTxt = from ? `${from[0]} - ${from[1]} (${from[2]})` : fd.bfrom, tTxt = to ? `${to[0]} - ${to[1]} (${to[2]})` : fd.bto;
    const msg = `✈️ *طلب حجز طيران - جوميا ترافيل*\n\nمن: ${fTxt}\nإلى: ${tTxt}\nتاريخ الذهاب: ${fd.date}\nتاريخ العودة: ${fd.return || '-'}\nرقم التواصل: ${fd.phone}\n\nFlight booking request - Gomia Travel app`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank');
  } else if (f.id === 'fflight') {
    const from = flLookup(FL_FROM, fd.from) || flLookup(FL_TO, fd.from), to = flLookup(FL_TO, fd.to) || flLookup(FL_FROM, fd.to);
    if (!from || !to) return toast('اختر المدينة أو الدولة من القائمة');
    window.__fl = { f: { ar: from[0], en: from[1], c: from[2] }, t: { ar: to[0], en: to[1], c: to[2] }, date: fd.date, ret: fd.return || '', travelers: +fd.travelers || 1 };
    await route(); loadFlightPrices();
  } else if (f.id === 'flogin') {
    const { error } = await sb.auth.signInWithPassword({ email: fd.email, password: fd.password });
    if (error) { $app.innerHTML = await vOwnerLogin('بيانات الدخول غير صحيحة'); return; }
    location.hash = OWNER_RETURN || '#/owner/orders'; OWNER_RETURN = ''; route();
  }
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => { });
/* Install banner: we take over Chrome's automatic prompt so the banner is ours, in Arabic, and dismissible. */
let GM_A2HS = null;
function gmShowA2HS() { return; /* superseded by /pwa.js install invite */
  if (document.getElementById('gm-a2hs') || ls.get('gm_a2hs_hide') === '1') return;
  const bar = document.createElement('div');
  const _a2en = (typeof LANG !== 'undefined' && LANG === 'en');
  bar.id = 'gm-a2hs'; bar.dir = _a2en ? 'ltr' : 'rtl';
  bar.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));max-width:calc(100% - 24px);box-sizing:border-box;z-index:9999;background:#0B4F3F;color:#fff;border-radius:14px;padding:12px 14px;display:flex;align-items:center;gap:10px;box-shadow:0 6px 24px rgba(0,0,0,.28);font-family:inherit;font-size:13px');
  bar.innerHTML = '<span style="flex:1;line-height:1.45">' + (_a2en ? 'Install the Gomia Travel app on your phone for faster access' : 'ثبّت تطبيق جوميا ترافيل على جهازك للوصول الأسرع') + '</span>'
    + '<button id="gm-a2hs-yes" style="background:#C9A961;color:#0B4F3F;border:0;border-radius:9px;padding:8px 12px;font-weight:800;font-family:inherit;font-size:13px">' + (_a2en ? 'Install' : 'تثبيت') + '</button>'
    + '<button id="gm-a2hs-no" aria-label="' + (_a2en ? 'Close' : 'إغلاق') + '" style="background:transparent;color:#fff;border:0;font-size:20px;line-height:1;padding:2px 6px">\u00d7</button>';
  document.body.appendChild(bar);
  document.getElementById('gm-a2hs-no').onclick = () => { ls.set('gm_a2hs_hide', '1'); bar.remove(); };
  document.getElementById('gm-a2hs-yes').onclick = () => { bar.remove(); try { if (GM_A2HS) { GM_A2HS.prompt(); GM_A2HS = null; } } catch { } };
}
window.addEventListener('beforeinstallprompt', (e) => { try { e.preventDefault(); } catch { } GM_A2HS = e; gmShowA2HS(); });
window.addEventListener('appinstalled', () => { const b = document.getElementById('gm-a2hs'); if (b) b.remove(); });

(async () => {
  const m = location.href.match(/[#&?]access_token=([^&]+)[^]*?refresh_token=([^&]+)/); const isRec = /type=recovery/.test(location.href);
  if (m && isRec) {
    try { const { error } = await sb.auth.setSession({ access_token: decodeURIComponent(m[1]), refresh_token: decodeURIComponent(m[2]) }); if (!error) { recoveryMode = true; history.replaceState(null, '', location.pathname + '#/owner'); } } catch (e) { }
  }
})().then(() => { try { route(); } catch (e) { } });
try { i18nInit(); } catch (e) { console.error('i18nInit', e); } LOAD_P = load(); LOAD_P.then(() => { DATA_READY = true; i18nRebuild(); route(); }).catch(e => { DATA_READY = true; const sp = document.getElementById('splash'); if (sp) sp.remove(); $app.innerHTML = `<div class="screen"><div class="note red">تعذر تحميل البيانات: ${esc(e.message)}<div style="margin-top:16px"><button onclick="location.reload()" style="background:#C9A961;color:#0B4F3F;border:0;padding:12px 20px;border-radius:8px;font:inherit;font-weight:700">إعادة المحاولة · Retry</button></div></div></div>`; });

document.addEventListener('input', e => {
  const n = e.target && e.target.name;
  if (n !== 'to' && n !== 'from') return;
  const el = document.getElementById(n === 'to' ? 'flcode' : 'flcodef'); if (!el) return;
  const m = flLookup(n === 'to' ? FL_TO : FL_FROM, e.target.value) || flLookup(n === 'to' ? FL_FROM : FL_TO, e.target.value);
  el.textContent = m ? 'مطار ' + m[1] + ' (' + m[2] + ')' : '';
});

/* ---------- live chat ---------- */
const ctr = (a, e) => (LANG === 'en' ? e : a);
const CHAT = { open: false, timer: null, last: 0, sid: null, tok: null };
try { const cs = JSON.parse(localStorage.getItem('gomia_chat') || 'null'); if (cs) { CHAT.sid = cs.sid; CHAT.tok = cs.tok; } } catch (_) {}
const chatTime = t => { try { return new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch (_) { return ''; } };
function chatMsgsHtml(list, mine) {
  return list.map(m => `<div style="display:flex;justify-content:${m.sender === mine ? 'flex-end' : 'flex-start'};margin:4px 0"><div data-notr="1" style="max-width:80%;padding:7px 10px;border-radius:12px;font-size:13px;line-height:1.5;white-space:pre-wrap;word-break:break-word;${m.sender === mine ? 'background:#0A3D31;color:#fff' : 'background:#EDF4EF;color:#0A3D31'}">${esc(m.body)}<div style="font-size:10px;opacity:.6;margin-top:2px">${chatTime(m.at || m.created_at)}</div></div></div>`).join('');
}
function chatMount() {
  /* Live chat opens only from the support section. The floating button was removed at the owner's request. */
  const b = document.getElementById('chatfab'); if (b) b.remove();
  if (!document.getElementById('chatbox')) {
    const p = document.createElement('div'); p.id = 'chatbox';
    p.style.cssText = 'position:fixed;right:8px;bottom:calc(90px + env(safe-area-inset-bottom,0px));width:min(340px,calc(100vw - 16px));height:min(440px,62vh);z-index:61;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.4);display:none;flex-direction:column;overflow:hidden;color:#0A3D31';
    document.body.appendChild(p);
  }
  const box = document.getElementById('chatbox');
  if (box) box.style.display = CHAT.open ? 'flex' : 'none';
  if (!window.__gmChatHooks) {
    window.__gmChatHooks = 1;
    /* The panel must never sit over the page once the visitor moves on. */
    window.addEventListener('hashchange', function () { if (CHAT.open) chatToggle(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && CHAT.open) chatToggle(false); });
    document.addEventListener('click', function (e) {
      if (!CHAT.open) return;
      var t = e.target;
      if (t && (t.closest('#chatbox') || t.closest('[data-chat]'))) return;
      chatToggle(false);
    }, true);
  }
}
function chatToggle(force) {
  CHAT.open = force === undefined ? !CHAT.open : force;
  const p = document.getElementById('chatbox'); if (!p) return;
  p.style.display = CHAT.open ? 'flex' : 'none';
  clearInterval(CHAT.timer);
  if (CHAT.open) { chatRender(); if (CHAT.sid) { CHAT.last = 0; chatPoll(); CHAT.timer = setInterval(chatPoll, 4000); } }
}
function chatRender() {
  const p = document.getElementById('chatbox'); if (!p) return;
  const head = `<div style="background:#0A3D31;color:#fff;padding:10px 12px;display:flex;align-items:center;justify-content:space-between"><div><div style="font-weight:800;font-size:15px">${ctr('خدمة العملاء', 'Customer Service')}</div><div style="font-size:12px;color:#8FE0A8"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#2ECC71;margin-inline-end:5px"></span>${ctr('نحن متاحون الآن', 'We are available now')}</div></div><button type="button" data-chatclose="1" style="background:none;border:0;color:#fff;font-size:20px;cursor:pointer">×</button></div>`;
  if (!CHAT.sid) {
    p.innerHTML = head + `<form id="chatstart" style="padding:12px;display:flex;flex-direction:column;gap:8px;overflow:auto"><div style="font-size:13px">${ctr('اكتب رسالتك وهنرد عليك في أقرب وقت.', 'Write your message and we will reply as soon as possible.')}</div><input class="in" name="name" placeholder="${ctr('الاسم', 'Name')}" maxlength="60" required><input class="in ltr" name="phone" type="tel" placeholder="${ctr('رقم الواتساب (اختياري)', 'WhatsApp number (optional)')}" maxlength="30"><textarea class="in" name="msg" rows="3" placeholder="${ctr('رسالتك', 'Your message')}" maxlength="1000" required></textarea><button class="bigbtn" type="submit">${ctr('ابدأ الدردشة', 'Start chat')}</button></form>`;
  } else {
    p.innerHTML = head + `<div id="chatlist" style="flex:1;overflow:auto;padding:8px 10px"></div><form id="chatsend" style="display:flex;gap:6px;padding:8px;border-top:1px solid #E3EFE8"><input class="in" name="msg" placeholder="${ctr('اكتب رسالة', 'Type a message')}" maxlength="1000" autocomplete="off" required style="flex:1"><button class="bigbtn" type="submit" style="width:auto;padding:0 14px;margin:0">${ctr('إرسال', 'Send')}</button></form>`;
  }
}
async function chatPoll() {
  if (!CHAT.sid) return;
  const { data } = await sb.rpc('chat_get', { p_id: CHAT.sid, p_token: CHAT.tok, p_after: CHAT.last });
  const l = document.getElementById('chatlist'); if (!l || !Array.isArray(data)) return;
  if (CHAT.last === 0 && !data.length) { l.innerHTML = ''; return; }
  if (data.length) { if (CHAT.last === 0) l.innerHTML = ''; l.insertAdjacentHTML('beforeend', chatMsgsHtml(data, 'c')); CHAT.last = data[data.length - 1].id; l.scrollTop = l.scrollHeight; }
}
async function chatSubmit(f) {
  const fd = Object.fromEntries(new FormData(f)); const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
  try {
    if (f.id === 'chatstart') {
      const { data, error } = await sb.rpc('chat_start', { p_name: fd.name, p_phone: fd.phone || '' });
      if (error) throw new Error(error.message);
      CHAT.sid = data.id; CHAT.tok = data.token; localStorage.setItem('gomia_chat', JSON.stringify({ sid: CHAT.sid, tok: CHAT.tok }));
    }
    const { error: e2 } = await sb.rpc('chat_send', { p_id: CHAT.sid, p_token: CHAT.tok, p_body: fd.msg });
    if (e2) throw new Error(e2.message);
    if (f.id === 'chatstart') chatToggle(true); else { f.reset(); await chatPoll(); }
  } catch (err) { toast(err.message); }
  btn.disabled = false;
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-chat],[data-chatclose]'); if (!t) return;
  e.preventDefault(); chatToggle(t.dataset.chatclose ? false : true);
}, true);
document.addEventListener('submit', e => { if (e.target.id === 'chatstart' || e.target.id === 'chatsend') { e.preventDefault(); e.stopImmediatePropagation(); chatSubmit(e.target); } }, true);
window.addEventListener('hashchange', () => setTimeout(chatMount, 30));
document.addEventListener('click', e => { if (e.target.closest('#langbtn')) setTimeout(() => { chatMount(); if (CHAT.open) chatRender(); }, 120); });
setTimeout(chatMount, 300);

/* owner: chats */
async function vOwnerChats() {
  const { data: ss } = await sb.from('chat_sessions').select('*').order('last_at', { ascending: false }).limit(60);
  const { data: ms } = await sb.from('chat_messages').select('session_id,sender,body,created_at').order('id', { ascending: false }).limit(300);
  const last = {}; (ms || []).forEach(m => { if (!last[m.session_id]) last[m.session_id] = m; });
  return `${topbar('الدردشة المباشرة', 'ردود العملاء', { owner: true })}<div class="screen">${(ss || []).length ? ss.map(s => { const m = last[s.id]; return `<a class="card" style="display:block" href="#/owner/chat/${s.id}"><b>${esc(s.name || 'زائر')}</b> <span class="muted">${esc(s.phone || '')}</span><div class="small">${m ? (m.sender === 'c' ? '' : 'أنت: ') + esc(m.body).slice(0, 90) : ''}</div><div class="muted">${new Date(s.last_at).toLocaleString('ar-EG')}</div></a>`; }).join('') : '<div class="note">لا توجد دردشات بعد</div>'}</div>`;
}
async function vOwnerChat(id) {
  const { data: s } = await sb.from('chat_sessions').select('*').eq('id', id).single();
  setTimeout(() => chatOwnerLoad(id), 50);
  return `${topbar('دردشة: ' + esc(s ? s.name || 'زائر' : ''), esc(s ? s.phone || '' : ''), { owner: true })}<div class="screen" data-chatid="${esc(id)}">
    ${s && s.phone ? `<a class="ghost" target="_blank" rel="noopener" href="https://wa.me/${String(s.phone).replace(/\D/g, '').replace(/^0/, '20')}">واتساب العميل</a>` : ''}
    <div id="ochat" style="background:#fff;border-radius:12px;padding:8px;min-height:240px;max-height:55vh;overflow:auto;margin:8px 0"></div>
    <form id="ochatsend" style="display:flex;gap:6px"><input class="in" name="msg" placeholder="اكتب ردك" maxlength="1000" autocomplete="off" required style="flex:1"><button class="bigbtn" type="submit" style="width:auto;padding:0 16px;margin:0">إرسال</button></form></div>`;
}
let OCHAT = { id: null, last: 0, timer: null };
async function chatOwnerLoad(id) {
  OCHAT = { id, last: 0, timer: OCHAT.timer }; clearInterval(OCHAT.timer);
  const tick = async () => {
    const box = document.getElementById('ochat'); if (!box || !location.hash.includes(id)) { clearInterval(OCHAT.timer); return; }
    const { data } = await sb.from('chat_messages').select('*').eq('session_id', id).gt('id', OCHAT.last).order('id');
    if (data && data.length) { box.insertAdjacentHTML('beforeend', chatMsgsHtml(data, 'o')); OCHAT.last = data[data.length - 1].id; box.scrollTop = box.scrollHeight; }
  };
  await tick(); OCHAT.timer = setInterval(tick, 4000);
}
document.addEventListener('submit', async e => {
  if (e.target.id !== 'ochatsend') return; e.preventDefault(); e.stopImmediatePropagation();
  const msg = new FormData(e.target).get('msg'); const { error } = await sb.from('chat_messages').insert({ session_id: OCHAT.id, sender: 'o', body: String(msg).slice(0, 1000) });
  if (error) { const rls = /row-level security/i.test(error.message); return toast(rls ? 'انتهت صلاحية الدخول: سجّل الدخول من جديد من صفحة المالك ثم أعد إرسال الرد.' : error.message); } e.target.reset();
}, true);
/* Documents step: where employment proof is required, accept a salary certificate, proof of employment or an HR letter. Countries without that requirement are untouched. */
;(function () {
  var AR = 'تعريف راتب أو إثبات وظيفة أو HR letter أو سجل تجاري وبطاقة ضريبية';
  var EN = 'Salary certificate or proof of employment or HR letter or commercial register and tax card';
  var SET = { 'تعريف راتب': 1, 'تعريف راتب أو خطاب من جهة العمل': 1, 'خطاب من جهة العمل': 1, 'خطاب من جهة العمل (HR)': 1 };
  var fix = function (arr) {
    if (!Array.isArray(arr)) return;
    for (var i = 0; i < arr.length; i++) {
      var it = arr[i];
      if (Array.isArray(it) && typeof it[1] === 'string' && SET[it[1].trim()]) { it[1] = AR; if (it[3]) it[3] = EN; }
    }
  };
  try {
    if (typeof ALB === 'object' && ALB) Object.keys(ALB).forEach(function (k) { fix(ALB[k] && ALB[k].docs); });
    if (typeof DETAILS === 'object' && DETAILS) Object.keys(DETAILS).forEach(function (k) { fix(DETAILS[k] && DETAILS[k].form); });
  } catch (e) {}
})();
/* English wording for the combined employment-proof line. */
;(function(){var EN='Salary certificate or proof of employment or HR letter or commercial register and tax card',AR='تعريف راتب أو إثبات وظيفة أو HR letter أو سجل تجاري وبطاقة ضريبية';var f=function(a){if(!Array.isArray(a))return;for(var i=0;i<a.length;i++){var it=a[i];if(Array.isArray(it)&&it[1]===AR&&!it[3])it[3]=EN;}};try{if(typeof ALB==='object'&&ALB)Object.keys(ALB).forEach(function(k){f(ALB[k]&&ALB[k].docs);});if(typeof DETAILS==='object'&&DETAILS)Object.keys(DETAILS).forEach(function(k){f(DETAILS[k]&&DETAILS[k].form);});}catch(e){}})();
/* Documents step (authoritative): where employment proof is required, accept a salary certificate, proof of employment or an HR letter. Applied when the step renders, so data merged in after load is covered too. Countries without that requirement are untouched. */
;(function () {
  var AR = 'تعريف راتب أو إثبات وظيفة أو HR letter أو سجل تجاري وبطاقة ضريبية';
  var EN = 'Salary certificate or proof of employment or HR letter or commercial register and tax card';
  var MAP = { 'تعريف راتب': 1, 'تعريف راتب أو خطاب من جهة العمل': 1, 'خطاب من جهة العمل': 1, 'خطاب من جهة العمل (HR)': 1 };
  var orig = productFor;
  productFor = function (kind, en) {
    var p = orig(kind, en);
    if (p && Array.isArray(p.docs)) {
      for (var i = 0; i < p.docs.length; i++) {
        var it = p.docs[i];
        if (Array.isArray(it) && typeof it[1] === 'string' && MAP[it[1].trim()]) { it[1] = AR; it[3] = EN; }
      }
    }
    return p;
  };
})();
/* EU appointments: the owner's copy, verbatim, and the flat tourism price (5,000 EGP) on the home card. */
;(function () {
  var origHome = vHome;
  vHome = function () {
    var h = origHome();
    var price = '<div style="font-size:11px;font-weight:800;color:#0B4F3F;line-height:1.5">' + (LANG === 'en' ? 'European embassy appointments (separate service): EGP 3,500 to 5,000' : 'مواعيد سفارات أوروبا (خدمة منفصلة): من 3,500 إلى 5,000 جنيه') + '</div>';
    return h.replace('<span class="sbtn">احجز موعدك</span>', price + '<span class="sbtn">احجز موعدك</span>');
  };
  var AR1 = 'مواعيد سفارات أوروبا (خدمة منفصلة): من 3,500 إلى 5,000 جنيه مصري، ويتم إرسال رسوم الموعد مع صورة الجواز وموعد السفر التقريبي، وتحديد الدولة المراد حجز الموعد لها، وتحديد مكان التقديم.';
  var AR2 = 'أما مواعيد تأشيرات العمل فيتم التحديد بعد الاستعلام من المواعيد المتاحة لدى السفارة.';
  var EN1 = 'A tourist visa appointment costs EGP 3,500 to 5,000. The appointment fee is sent with a copy of the passport, the approximate travel date, the country the appointment is for, and the submission location.';
  var EN2 = 'Work visa appointments are set only after we check the slots available at the embassy.';
  var origEU = vEU;
  vEU = function () {
    var h = origEU();
    var box = '<div class="pricebox" style="margin-bottom:10px"><span>' + (LANG === 'en' ? 'Tourism' : 'سياحة') + '</span><b>' + (LANG === 'en' ? 'EGP 3,500 to 5,000' : 'من 3,500 إلى 5,000 جنيه') + '</b></div>';
    var body = LANG === 'en'
      ? '<div class="note">' + EN1 + '</div><div class="note">' + EN2 + '</div>'
      : '<div class="note">' + AR1 + '</div><div class="note">' + AR2 + '</div>';
    var _i = h.indexOf('<div class="note">'); if (_i > -1) { var _j = h.indexOf('</div>', _i); if (_j > -1) h = h.slice(0, _i) + h.slice(_j + 6); }
    return h.replace('<form id="feu">', box + body + '<form id="feu">');
  };
})();
/* SEO: per-route title, description, canonical and social tags from seo.json, plus one h1 per screen. */
;(function () {
  var BASE = 'https://www.gomiatravel.net';
  var SEO = null;
  var HOME = '/';
  var keyOf = function () {
    var h = String((location.hash || window.__gomiaRoute || '')); if (h.charAt(0) === '#') h = h.slice(1); try { h = decodeURIComponent(h); } catch (e) {}
    while (h.length > 1 && h.charAt(h.length - 1) === '/') h = h.slice(0, -1);
    if (!h || h === '#') h = HOME;
    return h;
  };
  var setMeta = function (attr, name, val) {
    if (!val) return;
    var m = document.head.querySelector('meta[' + attr + '="' + name + '"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute(attr, name); document.head.appendChild(m); }
    if (m.getAttribute('content') !== val) m.setAttribute('content', val);
  };
  var setCanonical = function (href) {
    var l = document.head.querySelector('link[rel="canonical"]');
    if (!l) { l = document.createElement('link'); l.rel = 'canonical'; document.head.appendChild(l); }
    if (l.getAttribute('href') !== href) l.setAttribute('href', href);
  };
  var promoteH1 = function () {
    var app = document.getElementById('app');
    if (!app || app.querySelector('h1')) return;
    var cand = app.querySelector('.hdr-title') || app.querySelector('.brandname') || app.querySelector('.sec-title');
    if (!cand || !cand.parentNode) return;
    var h1 = document.createElement('h1');
    h1.className = cand.className;
    if (cand.getAttribute('style')) h1.setAttribute('style', cand.getAttribute('style'));
    h1.innerHTML = cand.innerHTML;
    cand.parentNode.replaceChild(h1, cand);
  };
  var apply = function () {
    promoteH1();
    if (!SEO) return;
    var _k = keyOf(); var e = SEO[_k] || SEO['/' + _k.split('/')[1]] || SEO[HOME];
    if (!e) return;
    var en = LANG === 'en';
    var title = en ? e.t_en : e.t_ar;
    var desc = en ? e.d_en : e.d_ar;
    var url = BASE + (e.path || '/');
    if (title && document.title !== title) document.title = title;
    setMeta('name', 'description', desc);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:locale', en ? 'en_US' : 'ar_EG');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', desc);
    setCanonical(url);
  };
  var timer = 0;
  var schedule = function () { clearTimeout(timer); timer = setTimeout(apply, 90); };
  fetch('seo.json').then(function (r) { return r.json(); }).then(function (d) { SEO = d; apply(); }).catch(function () {});
  document.addEventListener('hashchange', schedule);
  var app = document.getElementById('app');
  if (app && window.MutationObserver) __gmWatch(schedule);
  schedule();
})();
/* ===== Verified catalogue rows, official sources checked 10 December 2026 =====
   Albania: MFA visa-regime table of 18.09.2024 plus the official e-visa portal.
   United Kingdom: gov.uk visitor visa national list.
   Turkey: Turkish MFA country-by-country visa information.
   Armenia: MFA who-needs-a-visa and invitation-only lists.
   Loaded as an override that runs at the end of the existing chain, so it wins over
   the earlier patches (applyArmenia in particular) without editing them. */
;(function () {
  var _prevBatch2 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prevBatch2.apply(this, arguments);
    try { applyVerifiedRows(); } catch (e) { console.error('verified rows', e); }
  };

  function setDest(en, ar, cc, region) {
    CAT.dests[en] = Object.assign({}, CAT.dests[en], { ar: ar, cc: cc, region: region });
  }
  function setRow(nat, en, st, stay, stayEn, cond, noteAr, noteEn) {
    var rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    var r = null;
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { r = rows[i]; break; } }
    if (!r) { r = { en: en }; rows.push(r); }
    r.st = st; r.stay = stay || ''; if (stayEn) { r.stay_en = stayEn; } r.cond = !!cond;
    if (noteAr) { r.note = noteAr; }
    if (noteEn) { r.noteEn = noteEn; }
  }
  function moveTo(nat, en, ar, cc, to) {
    var L = (STATS && STATS.lists) ? STATS.lists[nat] : null;
    if (!L) { return; }
    ['free', 'voa', 'eta', 'evisa', 'req'].forEach(function (k) {
      if (Array.isArray(L[k])) { L[k] = L[k].filter(function (x) { return x[0] !== en; }); }
    });
    if (!Array.isArray(L[to])) { L[to] = []; }
    L[to].push([en, ar, cc]);
    if (STATS.stats && STATS.stats[nat]) {
      ['free', 'voa', 'eta', 'evisa', 'req'].forEach(function (k) { STATS.stats[nat][k] = (L[k] || []).length; });
    }
  }
  function condText(en, arFn, enFn) {
    var base = DETAILS[en] || (DETAILS[en] = {});
    Object.defineProperty(base, 'cond_ar', { get: arFn, configurable: true });
    Object.defineProperty(base, 'cond_en', { get: enFn, configurable: true });
  }

  /* Arabic labels for every destination that has no catalogue entry, taken from the
     Arabic name already carried in the nationality lists. */
  function fillArabicNames() {
    Object.keys((STATS && STATS.lists) || {}).forEach(function (nat) {
      ['free', 'voa', 'eta', 'evisa', 'req'].forEach(function (k) {
        ((STATS.lists[nat] || {})[k] || []).forEach(function (r) {
          var en = r[0], ar = r[1];
          if (!en || !ar) { return; }
          if (CAT.dests[en]) { return; }
          if (!DEST_AR[en]) { DEST_AR[en] = ar; }
        });
      });
    });
    DEST_AR['United Kingdom'] = 'المملكة المتحدة';
    DEST_AR['Albania'] = 'ألبانيا';
  }

  function applyVerifiedRows() {
    fillArabicNames();

    /* --- Albania: short-stay (C) visa for every nationality we serve --- */
    setDest('Albania', 'ألبانيا', 'al', 'أوروبا');
    var AL_MISSION_AR = {"مصري": "القاهرة", "يمني": "الرياض وأبوظبي", "عراقي": "أنقرة وإستنبول", "سوري": "القاهرة وإستنبول", "لبناني": "القاهرة وإستنبول", "فلسطيني": "أنقرة وإستنبول والقاهرة", "مغربي": "بوخارست أو باريس", "تونسي": "القاهرة وإستنبول", "جزائري": "باريس", "سوداني": "القاهرة", "ليبي": "القاهرة وإستنبول", "بنغلاديش": "بكين"};
    var AL_MISSION_EN = {"مصري": "Cairo", "يمني": "Riyadh and Abu Dhabi", "عراقي": "Ankara and Istanbul", "سوري": "Cairo and Istanbul", "لبناني": "Cairo and Istanbul", "فلسطيني": "Ankara, Istanbul and Cairo", "مغربي": "Bucharest and Paris", "تونسي": "Cairo and Istanbul", "جزائري": "Paris", "سوداني": "Cairo", "ليبي": "Cairo and Istanbul", "بنغلاديش": "Beijing"};
    var AL_COND_AR = "تأشيرة قصيرة المدة (C) مطلوبة لجميع الجنسيات التي نخدمها على الجواز العادي. التقديم إلكتروني بالكامل، والمهمة الألبانية التي تتابع ملفك هي {m}. تقييم الطلب يستغرق من 21 إلى 30 يوم عمل، والرسوم غير قابلة للاسترداد. لا تُطلب التأشيرة من حاملي تأشيرة شنغن متعددة الدخول سارية ومستخدمة من قبل، أو تأشيرة أمريكا أو بريطانيا متعددة الدخول سارية، أو تصريح إقامة ساري في شنغن أو أمريكا أو بريطانيا، ولا من حاملي إقامة إماراتية لمدة عشر سنوات سارية لمدة سنة على الأقل من تاريخ الدخول. القرار للجهة المختصة وحدها، ولا يوجد ضمان للحصول على التأشيرة.";
    var AL_COND_EN = "A short-stay (C) visa is required for every nationality we serve on an ordinary passport, applied for through the Albanian mission that covers your nationality: {m}. Assessment takes 21 to 30 working days, and the fee is non-refundable. The visa is not required from holders of a valid, previously used multiple-entry Schengen visa, a valid multiple-entry US or UK visa, or a valid residence permit in the Schengen area, the US or the UK, nor from holders of a ten-year UAE residence permit valid for at least one year from entry. The decision rests with the authority alone, with no guarantee of a visa.";
    var AL_NOTE_AR = "تأشيرة قصيرة المدة (C) مطلوبة على الجواز العادي، والتقديم إلكتروني.";
    var AL_NOTE_EN = "A short-stay (C) visa is required on an ordinary passport, applied for online.";
    var AL_DOCS = ["صورة ملوّنة واضحة لصفحة بيانات جواز السفر", "صورة شخصية حديثة بخلفية بيضاء مقاس 47 × 36 مم"];
    var AL_DOCS_EN = ["A clear colour scan of the passport bio page", "A recent personal photograph on a white background, 47 x 36 mm"];
    var AL_NATS = ["مصري", "يمني", "عراقي", "سوري", "لبناني", "فلسطيني", "مغربي", "تونسي", "جزائري", "سوداني", "ليبي", "بنغلاديش"];
    AL_NATS.forEach(function (nat) {
      var mAr = AL_MISSION_AR[nat] || 'القاهرة', mEn = AL_MISSION_EN[nat] || 'Cairo';
      setRow(nat, 'Albania', 'تأشيرة قصيرة المدة (C)', '', '', false,
        AL_NOTE_AR.replace('{m}', mAr), AL_NOTE_EN.replace('{m}', mEn));
    });
    condText('Albania',
      function () { return AL_COND_AR.replace('{m}', AL_MISSION_AR[state.nat] || 'القاهرة'); },
      function () { return AL_COND_EN.replace('{m}', AL_MISSION_EN[state.nat] || 'Cairo'); });
    DETAILS['Albania'] = DETAILS['Albania'] || {};
    DETAILS['Albania'].docs = AL_DOCS;
    DETAILS['Albania'].docs_en = AL_DOCS_EN;
    DETAILS['Albania'].time = 'تقييم الطلب يستغرق من 21 إلى 30 يوم عمل';

    /* --- United Kingdom: visitor visa for all twelve --- */
    setDest('United Kingdom', 'المملكة المتحدة', 'gb', 'أوروبا');
    var UK_AR = "تأشيرة الزيارة مطلوبة لجميع الجنسيات التي نخدمها، وكلها على قائمة الجنسيات المُلزمة بتأشيرة الزيارة في قواعد الهجرة البريطانية. نتأكد من الرسوم والمستندات قبل أي دفع، والقرار للجهة المختصة وحدها.", UK_EN = "A visitor visa is required for every nationality we serve, every one of them on the visitor visa national list in the UK immigration rules. We confirm the fees and the documents before anything is paid, and the decision rests with the authority alone.";
    ["مصري", "يمني", "عراقي", "سوري", "لبناني", "فلسطيني", "مغربي", "تونسي", "جزائري", "سوداني", "ليبي", "بنغلاديش"].forEach(function (nat) {
      setRow(nat, 'United Kingdom', 'تأشيرة زيارة مطلوبة', '', '', false, UK_AR, UK_EN);
    });
    condText('United Kingdom', function () { return UK_AR; }, function () { return UK_EN; });

    /* --- Turkey: the rule differs by nationality --- */
    var TR = {"مصري": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "تأشيرة مطلوبة. التأشيرة الإلكترونية متاحة لمن هم تحت 15 أو فوق 45 دون شروط إضافية، ولمن هم بين 15 و45 ممن يحملون تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا ويسافرون على الخطوط التركية أو AJet أو بيغاسوس أو مصر للطيران أو إير كايرو: ثلاثون يومًا بدخول واحد.", "en": "Visa required. An e-visa is available to those under 15 or over 45 with no extra condition, and to those aged 15-45 holding a valid Schengen, US, UK or Irish visa or residence permit and flying Turkish Airlines, AJet, Pegasus, Egypt Air or Air Cairo: thirty days, single entry."}, "يمني": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "تأشيرة مطلوبة. التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا: شهر واحد بدخول واحد.", "en": "Visa required. The e-visa is available only to holders of a valid Schengen, US, UK or Irish visa or residence permit: one month, single entry."}, "عراقي": {"st": "تأشيرة إلكترونية", "stay": "", "cond": true, "ar": "تأشيرة إلكترونية بشروط الأهلية: فوق 45 أو أقل من 15 أو تأشيرة شنغن سارية.", "en": "E-visa subject to eligibility: over 45, under 15, or a valid Schengen visa."}, "سوري": {"st": "تأشيرة إلكترونية", "stay": "", "cond": true, "ar": "تأشيرة إلكترونية بشروط الأهلية: فوق 45 أو أقل من 15 أو تأشيرة شنغن سارية.", "en": "E-visa subject to eligibility: over 45, under 15, or a valid Schengen visa."}, "لبناني": {"st": "تأشيرة إلكترونية", "stay": "", "cond": true, "ar": "تأشيرة إلكترونية بشروط الأهلية: فوق 45 أو أقل من 15 أو تأشيرة شنغن سارية.", "en": "E-visa subject to eligibility: over 45, under 15, or a valid Schengen visa."}, "فلسطيني": {"st": "تأشيرة مطلوبة", "stay": "", "cond": false, "ar": "تأشيرة مطلوبة من السفارة، ولا يوجد مسار تأشيرة إلكترونية لفلسطين.", "en": "Visa required from the embassy; there is no e-visa route for Palestine."}, "مغربي": {"st": "تأشيرة إلكترونية", "stay": "", "cond": true, "ar": "تأشيرة إلكترونية بشروط الأهلية: فوق 45 أو أقل من 15 أو تأشيرة شنغن سارية.", "en": "E-visa subject to eligibility: over 45, under 15, or a valid Schengen visa."}, "تونسي": {"st": "تأشيرة إلكترونية", "stay": "", "cond": true, "ar": "تأشيرة إلكترونية بشروط الأهلية: فوق 45 أو أقل من 15 أو تأشيرة شنغن سارية.", "en": "E-visa subject to eligibility: over 45, under 15, or a valid Schengen visa."}, "جزائري": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "بدون تأشيرة لمن هم تحت 15 أو فوق 50، وتأشيرة مطلوبة بين 15 و50. التأشيرة الإلكترونية متاحة لمن هم بين 15 و18 أو بين 35 و50 ممن يحملون تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا.", "en": "Visa-free under 15 or over 50; visa required between 15 and 50. The e-visa is available to those aged 15-18 or 35-50 holding a valid Schengen, US, UK or Irish visa or residence permit."}, "سوداني": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "تأشيرة مطلوبة. التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا؛ بدونها يلزم استخراج التأشيرة من السفارة.", "en": "Visa required. The e-visa is available only to holders of a valid Schengen, US, UK or Ireland visa or residence permit; without one, the visa must be obtained from the embassy."}, "ليبي": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "بدون تأشيرة لمن هم تحت 16 أو فوق 45، وتأشيرة مطلوبة بين 16 و45. التأشيرة الإلكترونية متاحة لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا.", "en": "Visa-free under 16 or over 45; visa required between 16 and 45. The e-visa is available to holders of a valid Schengen, US, UK or Irish visa or residence permit."}, "بنغلاديش": {"st": "تأشيرة مطلوبة", "stay": "", "cond": true, "ar": "تأشيرة مطلوبة. التأشيرة الإلكترونية متاحة فقط لحاملي تأشيرة أو تصريح إقامة ساريًا من شنغن أو أمريكا أو بريطانيا أو أيرلندا.", "en": "Visa required. The e-visa is available only to holders of a valid Schengen, US, UK or Irish visa or residence permit."}};
    ["مصري", "يمني", "عراقي", "سوري", "لبناني", "فلسطيني", "مغربي", "تونسي", "جزائري", "سوداني", "ليبي", "بنغلاديش"].forEach(function (nat) {
      var t = TR[nat];
      if (!t) { return; }
      setRow(nat, 'Turkey', t.st, t.stay, '', t.cond, t.ar, t.en);
    });
    condText('Turkey',
      function () { var t = TR[state.nat]; return t ? t.ar : ''; },
      function () { var t = TR[state.nat]; return t ? t.en : ''; });
    DETAILS['Turkey'] = DETAILS['Turkey'] || {};
    if (!DETAILS['Turkey'].docs) { DETAILS['Turkey'].docs = ["صورة ملوّنة واضحة لصفحة بيانات جواز السفر", "صورة شخصية حديثة بخلفية بيضاء"]; }
    if (!DETAILS['Turkey'].docs_en) { DETAILS['Turkey'].docs_en = ["A clear colour scan of the passport bio page", "A recent personal photograph on a white background"]; }

    /* --- Armenia: six nationalities apply at the embassy only, with an invitation --- */
    var AM_AR = "التقديم من سفارة أرمينيا فقط، وبدعوة رسمية. لا يوجد مسار تأشيرة إلكترونية لهذه الجنسية.", AM_EN = "Application at the Armenian embassy only, and with an official invitation. There is no e-visa route for this nationality.", AM_SIX = ["بنغلاديش", "ليبي", "فلسطيني", "سوداني", "سوري", "يمني"];
    AM_SIX.forEach(function (nat) {
      setRow(nat, 'Armenia', 'تأشيرة من السفارة بدعوة رسمية', '', '', true, AM_AR, AM_EN);
      moveTo(nat, 'Armenia', 'أرمينيا', 'am', 'req');
    });

  }
})();
/* ===== Verified catalogue rows, second round, official sources read 10 December 2026 =====
   Schengen: Regulation (EU) 2018/1806 Annex I. UAE: mofa.gov.ae country list.
   Montenegro: Uredba o viznom rezimu, 26.10.2026, Art. 1, 4 and 5.
   Kosovo: ambasadat.net/visas. Saudi Arabia: visa.visitsaudi.com plus the Visit Saudi FAQ.
   Qatar: portal.moi.gov.qa on-arrival lists, Hayya FAQ, Qatar Tourism.
   Egypt: moi.gov.eg pages plus the visa2egypt.gov.qa FAQ. No Iraq e-visa row: two official
   pages disagree, so the conflict is left open rather than published. */
;(function () {
  var _prevVerified = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prevVerified.apply(this, arguments);
    try { applyVerifiedRows2(); } catch (e) { console.error('verified rows 2', e); }
  };

  function setDest(en, ar, cc, region) {
    CAT.dests[en] = Object.assign({}, CAT.dests[en], { ar: ar, cc: cc, region: region });
  }
  function setRow(nat, en, st, stay, cond, noteAr, noteEn) {
    var rows = CAT.byNat[nat] || (CAT.byNat[nat] = []);
    var r = null;
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { r = rows[i]; break; } }
    if (!r) { r = { en: en }; rows.push(r); }
    r.st = st; r.stay = stay || ''; r.cond = !!cond;
    if (noteAr) { r.note = noteAr; }
    if (noteEn) { r.noteEn = noteEn; }
  }
  function moveTo(nat, en, ar, cc, to) {
    var L = (STATS && STATS.lists) ? STATS.lists[nat] : null;
    if (!L) { return; }
    ['free', 'voa', 'eta', 'evisa', 'req'].forEach(function (k) {
      if (Array.isArray(L[k])) { L[k] = L[k].filter(function (x) { return x[0] !== en; }); }
    });
    if (!Array.isArray(L[to])) { L[to] = []; }
    L[to].push([en, ar, cc]);
    if (STATS.stats && STATS.stats[nat]) {
      ['free', 'voa', 'eta', 'evisa', 'req'].forEach(function (k) { STATS.stats[nat][k] = (L[k] || []).length; });
    }
  }
  function allNats(fn) { ["مصري", "يمني", "عراقي", "سوري", "لبناني", "فلسطيني", "مغربي", "تونسي", "جزائري", "سوداني", "ليبي", "بنغلاديش"].forEach(fn); }

  function applyVerifiedRows2() {

    setDest("Schengen", "منطقة شنغن", "eu", "أوروبا");
    var N_Schengen = "تأشيرة شنغن مطلوبة: جميع الجنسيات التي نخدمها مدرجة في الملحق الأول من لائحة الاتحاد الأوروبي، ولم يُقرأ أي إعفاء بتأشيرة أو إقامة أخرى على المصدر الرسمي.", E_Schengen = "A Schengen visa is required: every nationality we serve appear in Annex I of the EU regulation, and no exemption on another visa or residence permit was found on the official source.";
    allNats(function (nat) {
      setRow(nat, "Schengen", "تأشيرة شنغن مطلوبة", '', false, N_Schengen, E_Schengen);
      moveTo(nat, "Schengen", "منطقة شنغن", "eu", 'req');
    });


    setDest("Montenegro", "الجبل الأسود", "me", "أوروبا");
    var N_Montenegro = "تأشيرة مطلوبة. ويُسمح بالدخول والإقامة حتى 30 يومًا بدون تأشيرة جبل الأسود لحاملي تأشيرة سارية من شنغن أو أستراليا أو اليابان أو كندا أو نيوزيلندا أو أيرلندا أو أمريكا أو بريطانيا، أو تصريح إقامة في إحدى تلك الدول، أو حتى انتهاء صلاحية تلك التأشيرة إن كان أقرب.", E_Montenegro = "A visa is required. Holders of a valid Schengen, Australian, Japanese, Canadian, New Zealand, Irish, US or UK visa, or a residence permit in one of those countries, may enter and stay up to 30 days without a Montenegrin visa, or until that visa or permit expires if sooner.";
    allNats(function (nat) {
      setRow(nat, "Montenegro", "تأشيرة مطلوبة", '', false, N_Montenegro, E_Montenegro);
      moveTo(nat, "Montenegro", "الجبل الأسود", "me", 'req');
    });

    setDest("Kosovo", "كوسوفو", "xk", "أوروبا");
    var N_Kosovo = "تأشيرة مطلوبة. وإعفاء 15 يومًا لحاملي تصريح إقامة بيومتري ساري من دولة شنغن، أو تأشيرة شنغن متعددة الدخول سارية. رسوم التأشيرة الرسمية 40 يورو، والتقديم شخصيًا في بعثة كوسوفو في موعد لا يسبق ثلاثة أشهر من السفر. المستندات: الغرض من الإقامة، والإقامة، ووسائل تغطية الإقامة والعودة، والتأمين الصحي، وصورة، وجواز ساري ثلاثة أشهر بعد المغادرة.", E_Kosovo = "A visa is required. Holders of a valid biometric residence permit from a Schengen state, or a valid multi-entry Schengen visa, are exempt for entry, transit and stay up to 15 days. The official visa fee is EUR 40, applied for in person at a Kosovo mission no earlier than three months before travel. Papers: purpose of stay, accommodation, means for the stay and return, health insurance, a photo, and a travel document valid three months beyond departure.";
    allNats(function (nat) {
      setRow(nat, "Kosovo", "تأشيرة مطلوبة", '', false, N_Kosovo, E_Kosovo);
      moveTo(nat, "Kosovo", "كوسوفو", "xk", 'req');
    });

    setDest("Saudi Arabia", "المملكة العربية السعودية", "sa", "آسيا");
    var N_SaudiArabia = "تأشيرة مطلوبة: لا توجد جنسية من الجنسيات التي نخدمها على قائمة التأشيرة الإلكترونية السعودية. وتأشيرة عند الوصول متاحة لحاملي تأشيرة سياحية أو تجارية سارية من أمريكا أو بريطانيا أو منطقة شنغن، وللمقيمين إقامة دائمة في بريطانيا أو أمريكا أو الاتحاد الأوروبي. الرسوم والمستندات لم تُنشر رسميًا بعد، ونتأكد منها قبل أي دفع.", E_SaudiArabia = "A visa is required: none of the twelve nationalities is on the Saudi eVisa list. A visa on arrival is available to holders of a valid US, UK or Schengen tourist or business visa, and to UK, US or EU permanent residents. The fee and the papers are not published officially yet; we confirm them before anything is paid.";
    allNats(function (nat) {
      setRow(nat, "Saudi Arabia", "تأشيرة مطلوبة", '', false, N_SaudiArabia, E_SaudiArabia);
      moveTo(nat, "Saudi Arabia", "المملكة العربية السعودية", "sa", 'req');
    });

    setDest('Qatar', 'قطر', 'qa', 'آسيا');
    var QA_OTHER_AR = "تأشيرة هيّا مطلوبة. ومسار التأشيرة مع موافقة إلكترونية (A3) متاح لحاملي تأشيرة أو إقامة سارية من أمريكا أو بريطانيا أو كندا أو شنغن أو أستراليا أو نيوزيلندا، ويجب أن تكون سارية عند إصدار التأشيرة. وللمقيمين في دول الخليج مسار تأشيرة المقيم الخليجي (A2). وشرط حجز فندق عبر Discover Qatar مطلوب لهذه الجنسية قبل السفر، وهو شرط إضافي ولا يعني الحصول على تأشيرة عند الوصول.", QA_OTHER_EN = "A Hayya visa is required. The visa with ETA route (A3) is open to holders of a valid US, UK, Canadian, Schengen, Australian or New Zealand visa or residency, and that visa must still be valid when the e-visa is issued. GCC residents have the GCC Resident Visa route (A2). A hotel booking through Discover Qatar is required for this nationality before travel; it is an extra condition and does not mean a visa on arrival.", QA_LB_AR = "بدون تأشيرة مسبقة: تأشيرة وصول مجانية لمدة 30 يومًا قابلة للتمديد، ولبنان على قائمة الوصول المجاني.", QA_LB_EN = "No advance visa: a free visa on arrival for 30 days, extendable; Lebanon is on the free on-arrival list.";
    allNats(function (nat) {
      if (nat === 'لبناني') {
        setRow(nat, 'Qatar', 'بدون تأشيرة', '30 يوم', false, QA_LB_AR, QA_LB_EN);
        moveTo(nat, 'Qatar', 'قطر', 'qa', 'free');
      } else {
        setRow(nat, 'Qatar', 'تأشيرة مطلوبة', '', true, QA_OTHER_AR, QA_OTHER_EN);
        moveTo(nat, 'Qatar', 'قطر', 'qa', 'req');
      }
    });

    setDest('Egypt', 'مصر', 'eg', 'أفريقيا');
    var EG = {"مصري": {"st": "بدون تأشيرة", "stay": "", "free": true, "ar": "أنت مصري: لا تحتاج تأشيرة لدخول مصر.", "en": "You are Egyptian: no visa is needed to enter Egypt."}, "يمني": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات مكتوبة: من هم تحت 16 أو فوق 50 قد يحصلون على تأشيرة عند الوصول، وأبناء الأم المصرية، وأزواج المصريين، والطلاب الدارسون في مصر، والمقيمون في الأردن بإقامة ستة أشهر على الأقل. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Written exceptions: under 16 or over 50 may get a visa on arrival, children of an Egyptian mother, spouses of Egyptians, students studying in Egypt, and Yemeni residents of Jordan with at least six months' residence. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "سوري": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة، ولا استثناءات مكتوبة لهذه الجنسية. وهذه الجنسية مستثناة من قاعدة التأشيرة عند الوصول.", "en": "Advance visa, with no exceptions written for this nationality. This nationality is excluded from the visa-on-arrival rule."}, "سوداني": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة، ولا استثناءات مكتوبة لهذه الجنسية. وهذه الجنسية مستثناة من قاعدة التأشيرة عند الوصول.", "en": "Advance visa, with no exceptions written for this nationality. This nationality is excluded from the visa-on-arrival rule."}, "فلسطيني": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناء مكتوب: من هم تحت 18 أو فوق 40 قد يحصلون على تأشيرة عند الوصول. وهذه الجنسية مستثناة من قاعدة التأشيرة عند الوصول.", "en": "Advance visa. Written exception: under 18 or over 40 may get a visa on arrival. This nationality is excluded from the visa-on-arrival rule."}, "لبناني": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات: من هم تحت 16 أو فوق 50، وأزواج المصريين، والطلاب الدارسون في مصر. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Exceptions: under 16 or over 50, spouses of Egyptians, and students studying in Egypt. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "عراقي": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناء مكتوب: من هم تحت 16 أو فوق 60. لا نعرض مسار تأشيرة إلكترونية للعراق حتى يُحسم تعارض بين صفحتين رسميتين. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Written exception: under 16 or over 60. We show no e-visa route for Iraq until a conflict between two official pages is settled. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "مغربي": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات: من هم تحت 14، والمتزوجون من مواطني دول الخليج بإثبات، وأزواج المصريين. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Exceptions: under 14, those married to GCC nationals with proof, and spouses of Egyptians. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "تونسي": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات: من هم تحت 14، والمتزوجون من مواطني دول الخليج بإثبات، وأزواج المصريين. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Exceptions: under 14, those married to GCC nationals with proof, and spouses of Egyptians. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "جزائري": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناءات: من هم تحت 14، والمتزوجون من مواطني دول الخليج بإثبات، وأزواج المصريين. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Exceptions: under 14, those married to GCC nationals with proof, and spouses of Egyptians. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}, "بنغلاديش": {"st": "تأشيرة مسبقة", "ar": "تأشيرة مسبقة. استثناء مكتوب: موظفو المنظمات الدولية وأسرهم، وأطقم شركات الطيران والسفن والنقل البري. ومن حاملي تأشيرة متعددة الدخول سارية ومستخدمة من قبل من أستراليا أو نيوزيلندا أو كندا أو اليابان أو بريطانيا أو أمريكا أو منطقة شنغن، أو تصريح إقامة في إحدى تلك الدول أو في دولة خليجية ساري ستة أشهر على الأقل، يدخل بتأشيرة عند الوصول مع تذكرة عودة.", "en": "Advance visa. Written exception: staff of international organisations and their families, and airline, ship and road-transport crews. Holders of a valid, previously used multiple-entry visa from Australia, New Zealand, Canada, Japan, the UK, the US or the Schengen area, or a residence permit in one of those countries or in a GCC state valid at least six months, get a visa on arrival with a return ticket."}};
    allNats(function (nat) {
      var e = EG[nat];
      if (!e) { return; }
      setRow(nat, 'Egypt', e.st, '', false, e.ar, e.en);
      
    });

  }
})();
/* ===== Verified rows, third pass, 10 December 2026: placement into the list that renders,
   and the visa-holder note on each destination page.
   The visa list renders the e-visa and ETA buckets only (LIST_PAID_ONLY, owner request
   2026-12-07), so a row placed in 'req' never appears there. Qatar and the UAE were e-visa
   rows before the second pass moved them to 'req', which is why they left the list. This pass
   puts them back in the e-visa bucket, and renders one separate "visa required" section
   holding only the destinations verified in this round, so the embassy rows are findable
   without turning the page back into a list of every embassy visa in the catalogue. */
;(function () {
  var NATS12 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var REQ_SHOWN = ['Schengen', 'Montenegro', 'Saudi Arabia'];
  var BUCKETS = ['free', 'voa', 'eta', 'evisa', 'req'];

  function rowOf(nat, en) {
    var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { return rows[i]; } }
    return null;
  }
  function moveTo(nat, en, ar, cc, to) {
    var L = (STATS && STATS.lists) ? STATS.lists[nat] : null;
    if (!L) { return; }
    BUCKETS.forEach(function (k) {
      if (Array.isArray(L[k])) { L[k] = L[k].filter(function (x) { return x[0] !== en; }); }
    });
    if (!Array.isArray(L[to])) { L[to] = []; }
    L[to].push([en, ar, cc]);
    if (STATS.stats && STATS.stats[nat]) {
      BUCKETS.forEach(function (k) { STATS.stats[nat][k] = (L[k] || []).length; });
    }
  }
  function fixPlacement() {
    NATS12.forEach(function (nat) {
      moveTo(nat, 'Qatar', 'قطر', 'qa', nat === 'لبناني' ? 'free' : 'evisa');
      var q = rowOf(nat, 'Qatar');
      if (q) { q.st = nat === 'لبناني' ? 'بدون تأشيرة' : 'تأشيرة إلكترونية'; }
      
    });
  }

  var _prevBatch = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prevBatch.apply(this, arguments);
    try { fixPlacement(); } catch (e) { console.error('verified placement 3', e); }
  };

  /* ---- destination pages: the note on the two e-visa pages that render DETAILS ---- */
  var QA_AR = "تأشيرة هيّا مطلوبة. ومسار التأشيرة مع موافقة إلكترونية (A3) متاح لحاملي تأشيرة أو إقامة سارية من أمريكا أو بريطانيا أو كندا أو شنغن أو أستراليا أو نيوزيلندا، ويجب أن تكون سارية عند إصدار التأشيرة. وللمقيمين في دول الخليج مسار تأشيرة المقيم الخليجي (A2). وشرط حجز فندق عبر Discover Qatar مطلوب لهذه الجنسية قبل السفر، وهو شرط إضافي ولا يعني الحصول على تأشيرة عند الوصول.";
  var QA_EN = "A Hayya visa is required. The visa with ETA route (A3) is open to holders of a valid US, UK, Canadian, Schengen, Australian or New Zealand visa or residency, and that visa must still be valid when the e-visa is issued. GCC residents have the GCC Resident Visa route (A2). A hotel booking through Discover Qatar is required for this nationality before travel; it is an extra condition and does not mean a visa on arrival.";
  var AE_AR = "تأشيرة مطلوبة لجميع الجنسيات التي نخدمها على الجواز العادي، ويُقدَّم الطلب إلكترونيًا قبل السفر.";
  var AE_EN = "A visa is required for every nationality we serve on an ordinary passport, applied for online before travel.";
  try {
    DETAILS['Qatar'] = Object.assign({}, DETAILS['Qatar'] || {}, { cond_ar: QA_AR, cond_en: QA_EN });
  } catch (e) { console.error('verified page notes 3', e); }

  /* ---- destination page for an embassy visa: show that nationality's own note ---- */
  var _vDestOrig = vDest;
  vDest = function (en) {
    var html = _vDestOrig.apply(this, arguments);
    try {
      if (html && (html.indexOf('تُطلب من السفارة') !== -1 || html.indexOf('Applied for at the embassy') !== -1)) {
        var row = rowOf(state.nat, en);
        var note = row ? (LANG === 'en' ? (row.noteEn || row.note) : (row.note || row.noteEn)) : '';
        if (note) { html = html.replace('<div class="note">', '<div class="note">' + esc(note) + '<br><br>'); }
      }
    } catch (e) { console.error('verified page note 3', e); }
    return html;
  };

  /* ---- the visa list: one extra section for the verified embassy rows ---- */
  vVisas = function () {
    state.q = ''; const raw = '';
    const q = raw.toLowerCase();
    const lists = STATS?.lists?.[state.nat] || {};
    const online = new Set(destList().map(d => d.en));
    const rowsOf = k => (k === 'evisa'
      ? [...(lists.evisa || []).map(r => ({ r, k: 'evisa' })), ...(lists.eta || []).map(r => ({ r, k: 'eta' }))]
      : (lists[k] || []).map(r => ({ r, k })));
    const _GONE = ['Kosovo', 'Azerbaijan', 'Egypt', 'Mexico'];
  const rowsIn = k => { const all = rowsOf(k).filter(x => _GONE.indexOf(x.r[0]) === -1); return k === 'req' ? all.filter(x => REQ_SHOWN.indexOf(x.r[0]) !== -1) : all; };
    const groups = LIST_CATS.concat(['req']).map(k => ({ k, rows: rowsIn(k).slice().sort((a, b) => String(a.r[0]).localeCompare(String(b.r[0]))).filter(x => !q || String(x.r[0]).toLowerCase().includes(q) || String(x.r[1]).includes(raw)) })).filter(g => g.rows.length);
    const total = groups.reduce((n, g) => n + g.rows.length, 0);
    return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    
    <div class="sec-title">${LANG === 'en' ? total + ' destinations for ' + natLabel(state.nat) : total + ' وجهة متاحة للجنسية ' + (state.nat === 'بنغلاديش' ? 'البنغلاديشية' : 'ال' + state.nat + 'ة')}</div>
    ${albaniaCard(ALB.tour)}${investorCard()}${['Serbia', 'Moldova', 'Montenegro'].map(homeDestCard).join('')}${state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${state.nat === 'مصري' ? albaniaCard(ALB.br1) : ''}${bahrainCard()}${albaniaCard(ALB.qa)}    ${groups.map((g, i) => `${i ? '<div style="height:1px;background:#D5E5DB;margin:18px 0 2px"></div>' : ''}
      <div class="sec-title" style="margin-top:${i ? 14 : 2}px;display:flex;align-items:center;justify-content:space-between"><span>${catLabel(g.k)}</span><span class="muted" style="font-size:12px">${g.rows.length}</span></div>
      <div class="items" style="margin-bottom:4px">${g.rows.map(x => visaRow(x.r, online, x.k)).join('')}</div>${g.k === 'req' ? `<div class="small" style="margin:2px 2px 6px;line-height:1.65">${LANG === 'en' ? 'These visas are applied for at the embassy or the visa centre. The price shown for each destination is fixed where stated, and we confirm the papers before anything is paid.' : 'هذه التأشيرات تُطلب من السفارة أو مركز التأشيرات. السعر المعروض لكل وجهة ثابت حيثما ذُكر، ونؤكد المستندات قبل أي دفع.'}</div>` : ''}`).join('')}
    <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'Our price covers the invitation and the filing; the government fee is separate and paid to the authorities' : 'سعرنا يشمل الدعوة وتقديم الطلب، والرسم الحكومي منفصل ويُدفع للسلطات مباشرة'}</div>
  </div>${nav('visas')}`;
  };
})();
/* ===== Verified rows, fourth pass, 10 December 2026: the destination page for an embassy visa.
   vDest sends every destination in the 'req' bucket back to the visa list, so an embassy visa
   never had a page of its own and the per-nationality note had nowhere to show. This pass gives
   the verified embassy destinations a real page: the flag, the heading, the note for the chosen
   nationality, and a way to ask about it. */
;(function () {
  var EMBASSY = ['Schengen', 'Montenegro', 'Saudi Arabia'];

  function rowOf2(nat, en) {
    var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { return rows[i]; } }
    return null;
  }

  var _vDest3 = vDest;
  vDest = function (en) {
    var html = _vDest3.apply(this, arguments);
    try {
      if (EMBASSY.indexOf(en) !== -1 && typeof html === 'string' && html.indexOf('nationality-grid') !== -1) {
        var info = (CAT && CAT.dests && CAT.dests[en]) || { ar: en, cc: '' };
        var row = rowOf2(state.nat, en);
        var note = row ? (LANG === 'en' ? (row.noteEn || row.note) : (row.note || row.noteEn)) : '';
        var title = LANG === 'en' ? ('Visa for ' + en) : ('تأشيرة ' + info.ar);
        html = topbar(title, LANG === 'en' ? 'Requirements by nationality' : 'المتطلبات حسب الجنسية') + `
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>${esc(title)}</h2></div>
    <div class="pricebox"><span>${LANG === 'en' ? 'Applied for at the embassy' : 'تُطلب من السفارة'}</span><b>${LANG === 'en' ? 'Price confirmed before payment' : 'السعر يُؤكَّد قبل الدفع'}</b></div>
    ${note ? `<div class="note">${esc(note)}</div>` : ''}</div>
  <div class="card"><div class="small">${LANG === 'en' ? 'This visa is applied for at the embassy or the visa centre before travel. We check your requirements and confirm the papers and the fee before anything is paid.' : 'تُطلب هذه التأشيرة من السفارة أو مركز التأشيرات قبل السفر. نراجع متطلباتك، ونؤكد لك المستندات والرسوم قبل أي دفع.'}</div></div>
  <a class="bigbtn" href="${pr ? '#/apply/dest/' + encodeURIComponent(en) : '#/support'}">${pr ? (LANG === 'en' ? 'Apply now' : 'قدم الآن') : (LANG === 'en' ? 'Ask about this visa' : 'اسأل عن هذه التأشيرة')}</a>
  <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'The embassy and the airline confirm the conditions at travel time.' : 'الشروط تُؤكدها السفارة وشركة الطيران وقت السفر.'}</div>
  </div>${nav('visas')}`;
      }
    } catch (e) { console.error('verified page 4', e); }
    return html;
  };
})();
/* ===== Verified prices, 10 December 2026: Madagascar, Cambodia, Azerbaijan =====
   Owner's answers: Madagascar a single 91 price instead of a range, Cambodia an e-visa at 86 for
   Egyptians instead of a visa on arrival, Azerbaijan at 70. Each total is the official fee plus
   our 50: Madagascar 41 for a 16-30 day e-visa, Cambodia 36 for the official e-visa, Azerbaijan
   20 single-entry state fee, which the ministry's own fee table lists for Egypt. */
;(function () {
  var NATS12 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var REQ6 = ['Schengen', 'Montenegro', 'Saudi Arabia'];
  var BUCKETS = ['free', 'voa', 'eta', 'evisa', 'req'];

  function rowOf(nat, en) {
    var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
    for (var i = 0; i < rows.length; i++) { if (rows[i].en === en) { return rows[i]; } }
    return null;
  }
  function moveTo(nat, en, ar, cc, to) {
    var L = (STATS && STATS.lists) ? STATS.lists[nat] : null;
    if (!L) { return; }
    BUCKETS.forEach(function (k) {
      if (Array.isArray(L[k])) { L[k] = L[k].filter(function (x) { return x[0] !== en; }); }
    });
    if (!Array.isArray(L[to])) { L[to] = []; }
    L[to].push([en, ar, cc]);
    if (STATS.stats && STATS.stats[nat]) {
      BUCKETS.forEach(function (k) { STATS.stats[nat][k] = (L[k] || []).length; });
    }
  }
  function fixPrices() {
    FEES.Madagascar = {
      usd: 41, total: 91,
      src: 'https://evisamada-mg.com/en/info/about',
      note: 'رسوم التأشيرة الإلكترونية الرسمية 41 دولارًا لتأشيرة 16-30 يومًا، وهي المدة التي نقدمها.',
      checked: '2026-12-10'
    };
    FEES.Cambodia = Object.assign({}, FEES.Cambodia || {}, {
      usd: 36, total: 86,
      src: 'https://recvn.mfaic.gov.kh/ConsularServices',
      note: 'رسوم التأشيرة الإلكترونية الرسمية 36 دولارًا (30 دولارًا رسم التأشيرة و6 دولارات خدمة المنصة) عبر وزارة الخارجية الكمبودية.',
      checked: '2026-12-10'
    });
    FEES.Azerbaijan = Object.assign({}, FEES.Azerbaijan || {}, {
      usd: 20, total: 70,
      src: 'https://mfa.gov.az/en/category/visa/state-fee',
      note: 'رسوم الدولة الرسمية لتأشيرة الدخول الواحد 20 دولارًا لجنسية مصر، وهي غير مستردة حسب وزارة خارجية أذربيجان. التأشيرة تُطلب من السفارة.',
      checked: '2026-12-10'
    });
    NATS12.forEach(function (nat) {
      moveTo(nat, 'Madagascar', 'مدغشقر', 'mg', 'evisa');
      var m = rowOf(nat, 'Madagascar');
      if (m) { m.st = 'تأشيرة إلكترونية'; }
    });
    moveTo('مصري', 'Cambodia', 'كمبوديا', 'kh', 'evisa');
    var c = rowOf('مصري', 'Cambodia');
    if (c) { c.st = 'تأشيرة إلكترونية'; }
  }

  var _prevBatch5 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prevBatch5.apply(this, arguments);
    try { fixPrices(); } catch (e) { console.error('verified prices', e); }
  };

  /* ---- destination page: an embassy visa that now has a known price ---- */
  var _vDest5 = vDest;
  vDest = function (en) {
    var html = _vDest5.apply(this, arguments);
    try {
      if (REQ6.indexOf(en) !== -1 && typeof html === 'string' && html.indexOf('nationality-grid') !== -1) {
        var info = (CAT && CAT.dests && CAT.dests[en]) || { ar: en, cc: '' };
        var row = rowOf(state.nat, en);
        var note = row ? (LANG === 'en' ? (row.noteEn || row.note) : (row.note || row.noteEn)) : '';
        var pr = destPriceTxt(en) || priceStr(en);
        var title = LANG === 'en' ? ('Visa for ' + en) : ('تأشيرة ' + info.ar);
        html = topbar(title, LANG === 'en' ? 'Requirements by nationality' : 'المتطلبات حسب الجنسية') + `
  <div class="screen"><div class="dest-hero"><div class="drow">${flagImg(info.cc)}<h2>${esc(title)}</h2></div>
    <div class="pricebox"><span>${pr ? (LANG === 'en' ? 'All fees included' : 'شامل كل الرسوم') : (LANG === 'en' ? 'Applied for at the embassy' : 'تُطلب من السفارة')}</span><b>${pr ? esc(pr) : (LANG === 'en' ? 'Price confirmed before payment' : 'السعر يُؤكَّد قبل الدفع')}</b>${fx(pr)}</div>
    ${note ? `<div class="note">${esc(note)}</div>` : ''}</div>
  <div class="card"><div class="small">${LANG === 'en' ? 'This visa is applied for at the embassy or the visa centre before travel. We check your requirements and confirm the papers and the fee before anything is paid.' : 'تُطلب هذه التأشيرة من السفارة أو مركز التأشيرات قبل السفر. نراجع متطلباتك، ونؤكد لك المستندات والرسوم قبل أي دفع.'}</div></div>
  <a class="bigbtn" href="${pr ? '#/apply/dest/' + encodeURIComponent(en) : '#/support'}">${pr ? (LANG === 'en' ? 'Apply now' : 'قدم الآن') : (LANG === 'en' ? 'Ask about this visa' : 'اسأل عن هذه التأشيرة')}</a>
  <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'The embassy and the airline confirm the conditions at travel time.' : 'الشروط تُؤكدها السفارة وشركة الطيران وقت السفر.'}</div>
  </div>${nav('visas')}`;
      }
    } catch (e) { console.error('verified page 5', e); }
    return html;
  };

  /* ---- the visa list: the embassy section now carries the sixth destination ---- */
  vVisas = function () {
    state.q = ''; const raw = '';
    const q = raw.toLowerCase();
    const lists = STATS?.lists?.[state.nat] || {};
    const online = new Set(destList().map(d => d.en));
    const rowsOf = k => (k === 'evisa'
      ? [...(lists.evisa || []).map(r => ({ r, k: 'evisa' })), ...(lists.eta || []).map(r => ({ r, k: 'eta' }))]
      : (lists[k] || []).map(r => ({ r, k })));
    const _GONE2 = ['Kosovo', 'Azerbaijan', 'Egypt', 'Mexico'];
  const rowsIn = k => { const all = rowsOf(k).filter(x => _GONE2.indexOf(x.r[0]) === -1); return k === 'req' ? all.filter(x => REQ6.indexOf(x.r[0]) !== -1) : all; };
    const groups = LIST_CATS.concat(['req']).map(k => ({ k, rows: rowsIn(k).slice().sort((a, b) => String(a.r[0]).localeCompare(String(b.r[0]))).filter(x => !q || String(x.r[0]).toLowerCase().includes(q) || String(x.r[1]).includes(raw)) })).filter(g => g.rows.length);
    const total = groups.reduce((n, g) => n + g.rows.length, 0);
    return `${topbar('قائمة التأشيرات', 'المعروضة حسب جنسيتك', { back: false })}
  <div class="screen">${natChips()}
    
    <div class="sec-title">${LANG === 'en' ? total + ' destinations for ' + natLabel(state.nat) : total + ' وجهة متاحة للجنسية ' + (state.nat === 'بنغلاديش' ? 'البنغلاديشية' : 'ال' + state.nat + 'ة')}</div>
    ${albaniaCard(ALB.tour)}${investorCard()}${['Serbia', 'Moldova', 'Montenegro'].map(homeDestCard).join('')}${state.nat === 'مصري' ? albaniaCard(ALB.tr45) : ''}${state.nat === 'مصري' ? albaniaCard(ALB.br1) : ''}${bahrainCard()}${albaniaCard(ALB.qa)}    ${groups.map((g, i) => `${i ? '<div style="height:1px;background:#D5E5DB;margin:18px 0 2px"></div>' : ''}
      <div class="sec-title" style="margin-top:${i ? 14 : 2}px;display:flex;align-items:center;justify-content:space-between"><span>${catLabel(g.k)}</span><span class="muted" style="font-size:12px">${g.rows.length}</span></div>
      <div class="items" style="margin-bottom:4px">${g.rows.map(x => visaRow(x.r, online, x.k)).join('')}</div>${g.k === 'req' ? `<div class="small" style="margin:2px 2px 6px;line-height:1.65">${LANG === 'en' ? 'These visas are applied for at the embassy or the visa centre. The price shown for each destination is fixed where stated, and we confirm the papers before anything is paid.' : 'هذه التأشيرات تُطلب من السفارة أو مركز التأشيرات. السعر المعروض لكل وجهة ثابت حيثما ذُكر، ونؤكد المستندات قبل أي دفع.'}</div>` : ''}`).join('')}
    <div class="small" style="text-align:center;margin-top:10px">${LANG === 'en' ? 'Our price covers the invitation and the filing; the government fee is separate and paid to the authorities' : 'سعرنا يشمل الدعوة وتقديم الطلب، والرسم الحكومي منفصل ويُدفع للسلطات مباشرة'}</div>
  </div>${nav('visas')}`;
  };
})();

/* ===== Madagascar two prices + Cambodia fee note, 10 December 2026 =====
   Owner (via main): 91 for a stay of up to 30 days and 159 for 90 days, both on the card, each
   line with the stay it belongs to. 91 = official 41 + our 50. 159 = official 109 + our 50.
   Cambodia: the fee note must read 36 (30 visa + 6 platform fee), matching the 86 total. */
;(function () {
  var NATS12 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var _prev7 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prev7.apply(this, arguments);
    try {
      FEES.Madagascar = {
        usd: 41, total: 91, def: '30',
        tiers: [
          { k: '30', ar: 'حتى 30 يومًا', en: 'up to 30 days', usd: 41 },
          { k: '90', ar: 'حتى 90 يومًا', en: 'up to 90 days', usd: 109 }
        ],
        src: 'https://evisamada-mg.com/en/info/about',
        note: 'الرسم الرسمي 41 دولارًا لتأشيرة حتى 30 يومًا، و109 دولارات لتأشيرة حتى 90 يومًا. سعرنا 91 دولارًا و159 دولارًا على الترتيب، شاملًا كل الرسوم.',
        checked: '2026-12-10'
      };
      NATS12.forEach(function (nat) {
        var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
        for (var i = 0; i < rows.length; i++) {
          if (rows[i].en === 'Madagascar') {
            rows[i].st = 'تأشيرة إلكترونية';
            rows[i].stay = 'حتى 30 يومًا بـ 91 دولارًا، أو 90 يومًا بـ 159 دولارًا';
            rows[i].stay_en = 'up to 30 days for $91, or 90 days for $159';
            rows[i].cond = false;
          }
        }
      });
      FEES.Cambodia = Object.assign({}, FEES.Cambodia || {}, {
        usd: 36, total: 86,
        src: 'https://recvn.mfaic.gov.kh/ConsularServices',
        note: 'رسوم التأشيرة الإلكترونية الرسمية 36 دولارًا (30 دولارًا رسم التأشيرة و6 دولارات خدمة المنصة) عبر وزارة الخارجية الكمبودية.',
        checked: '2026-12-10'
      });
    } catch (e) { console.error('prices 7', e); }
  };
})();

/* ===== Albania itemised price card, 10 December 2026 =====
   Owner's documented offer, as the parent set it: invitation USD 50 + application service USD 80
   (= the USD 80 the visa list already shows), then the government embassy fee on top, which
   varies by nationality and is non-refundable. The hand-set all-in totals for the three
   nationalities that have them (117.11, 77.06, 80) are shown unchanged as one number. */
;(function () {
  function alLine(l, v, strong) {
    return '<div style="display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:6px 0' +
      (strong ? ';border-top:1px solid #E6EAF5;margin-top:4px;font-weight:700' : '') + '"><span>' + l + '</span><b>' + v + '</b></div>';
  }
  var _vDest8 = vDest;
  vDest = function (en) {
    var html = _vDest8.apply(this, arguments);
    try {
      if (en !== 'Albania' || typeof html !== 'string') return html;
      var allIn = retailNatOf('Albania');
      if (allIn == null) allIn = 80;
      var nat = (typeof natLabel === 'function') ? natLabel(state.nat) : state.nat;
      var card;
      if (LANG === 'en') {
        card = '<div class="card" style="border:1.5px solid #0B4F3F;background:#fff;margin-top:10px">' +
          '<div class="sec-title" style="margin-top:0">Price breakdown</div>' +
          alLine('Albania tourist invitation', '$50') +
          alLine('Visa application filing', '$30') +
          alLine('Our services, total', '$80', true) +
          '<div class="small" style="margin-top:8px">The embassy fee is a government fee paid separately. It varies by nationality: EUR 35 for Egyptian nationals and EUR 20 to 80 for the other nationalities, and it is non-refundable.</div>' +
          '<div style="margin-top:10px;background:#F6F0E1;border:1px solid #C9A961;border-radius:10px;padding:10px">' +
          '<div class="small" style="font-weight:700;color:#0A3D31">Your total as ' + nat + ': $' + allIn + '</div>' +
          '<div class="small">One figure covering our services, with the government embassy fee paid separately. We confirm it before anything is paid.</div></div></div>';
      } else {
        card = '<div class="card" style="border:1.5px solid #0B4F3F;background:#fff;margin-top:10px">' +
          '<div class="sec-title" style="margin-top:0">تفاصيل السعر</div>' +
          alLine('دعوة ألبانيا السياحية', '$50') +
          alLine('تقديم طلب التأشيرة', '$30') +
          alLine('إجمالي خدماتنا', '$80', true) +
          '<div class="small" style="margin-top:8px">رسم السفارة حكومي ويُدفع على حدة، ويختلف بحسب الجنسية: 35 يورو للمصريين، ومن 20 إلى 80 يورو للجنسيات الأخرى، وهو غير مسترد.</div>' +
          '<div style="margin-top:10px;background:#F6F0E1;border:1px solid #C9A961;border-radius:10px;padding:10px">' +
          '<div class="small" style="font-weight:700;color:#0A3D31">الإجمالي لجنسيتك (' + nat + '): $' + allIn + '</div>' +
          '<div class="small">رقم واحد يشمل خدماتنا كاملة، ورسم السفارة الحكومي يُدفع على حدة. نؤكد المبلغ قبل أي دفع.</div></div></div>';
      }
      var replaced = html.replace(/<div class="price-pending">[^<]*<\/div>/, card);
      if (replaced === html) {
        var box = '<div class="pricebox"><span>شامل كل الرسوم</span><b>$' + allIn + '</b></div>';
        replaced = html.replace(/<div class="pricebox">[\s\S]*?<\/div>/, box + card);
      }
      return replaced;
    } catch (e) { console.error('albania card', e); return html; }
  };
})();

/* ===== Albania: the headline must not claim the embassy fee is included, 10 December 2026 ===== */
;(function () {
  var _vDest9 = vDest;
  vDest = function (en) {
    var html = _vDest9.apply(this, arguments);
    try {
      if (en === 'Albania' && typeof html === 'string') {
        html = html.replace('<span>شامل كل الرسوم</span>', '<span>إجمالي خدماتنا</span>');
        html = html.replace('<span>All fees included</span>', '<span>Our services total</span>');
      }
      if (en === 'Brazil' && typeof html === 'string') {
        html = html.replace('<span>شامل كل الرسوم</span>', '<span>إجمالي خدماتنا</span>');
        html = html.replace('<span>All fees included</span>', '<span>Our services total</span>');
      }
    } catch (e) { console.error('albania label', e); }
    return html;
  };
})();

/* ===== Albania card: the app's .card sets white text, so the itemised rows need their own colour ===== */
;(function () {
  var _vDest10 = vDest;
  vDest = function (en) {
    var html = _vDest10.apply(this, arguments);
    try {
      if (en === 'Albania' && typeof html === 'string') {
        html = html.split('background:#fff;margin-top:10px').join('background:#fff;color:#12255C;margin-top:10px');
        html = html.split('border-radius:10px;padding:10px').join('border-radius:10px;padding:10px;color:#0A3D31');
      }
    } catch (e) { console.error('albania colour', e); }
    return html;
  };
})();

/* ===== Madagascar corrected against the portal's own bands, 10 December 2026 =====
   evisamada-mg.com: 16-30 days 41 USD, 31-60 days 47 USD; any traveller may apply online for a
   stay of less than 60 days; a longer stay is extended in Madagascar's Immigration office, which
   we do not sell. So two lines only: 91 for up to 30 days and 97 for 31 to 60 days, no 90-day
   option and no 109 or 159 figure anywhere. */
;(function () {
  var NATS12 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var _prev11 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prev11.apply(this, arguments);
    try {
      FEES.Madagascar = {
        usd: 41, total: 91, def: '30',
        tiers: [
          { k: '30', ar: 'حتى 30 يومًا', en: 'up to 30 days', usd: 41 },
          { k: '60', ar: 'من 31 إلى 60 يومًا', en: '31 to 60 days', usd: 47 }
        ],
        src: 'https://evisamada-mg.com/en/info/about',
        note: 'الرسم الرسمي 41 دولارًا لإقامة حتى 30 يومًا، و47 دولارًا لإقامة من 31 إلى 60 يومًا. تأشيرة سياحية إلكترونية بدخول واحد، تُصدر خلال 72 ساعة من التحقق، وأي إقامة تتجاوز 60 يومًا تُمدد داخل مدغشقر ولا نبيعها.',
        checked: '2026-12-10'
      };
      NATS12.forEach(function (nat) {
        var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
        for (var i = 0; i < rows.length; i++) {
          if (rows[i].en === 'Madagascar') {
            rows[i].st = 'تأشيرة إلكترونية';
            rows[i].stay = 'حتى 30 يومًا بـ 91 دولارًا، أو من 31 إلى 60 يومًا بـ 97 دولارًا';
            rows[i].stay_en = 'up to 30 days for $91, or 31 to 60 days for $97';
            rows[i].cond = false;
          }
        }
      });
    } catch (e) { console.error('madagascar bands', e); }
  };
})();

/* ===== Trinidad and Montserrat wording, 10 December 2026 =====
   Both claims were checked against the destinations' own pages before touching them.
   Trinidad (homelandsecurity.gov.tt, eVisa page): the only fee published is "Multiple Entry Visa
   800TTD", so the price we show is the multiple-entry eVisa fee and the card must say so.
   Montserrat (immigration.ms/tourists/guide and /faqs): a combined application and processing fee
   of US$50, an eVisa valid for travel for one year, usable for multiple entries, and most
   applications processed within 24 hours. Our 100 is 50 plus our 50, unchanged. */
;(function () {
  var _prev12 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prev12.apply(this, arguments);
    try {
      var tt = DETAILS['Trinidad and Tobago'];
      if (tt) {
        var addAr = ' الرسم المعروض هو رسم تأشيرة الدخول المتعدد الإلكترونية (800 دولار ترينيداد وتوباغو)، وهي فئة التأشيرة الإلكترونية الوحيدة المنشورة على بوابة الهجرة.';
        var addEn = ' The fee shown is the multiple-entry eVisa fee (TTD 800), the only eVisa category published by the Immigration Division.';
        if (tt.note && tt.note.indexOf('فئة التأشيرة الإلكترونية الوحيدة') < 0) tt.note = tt.note + addAr;
        if (tt.noteEn && tt.noteEn.indexOf('the only eVisa category') < 0) tt.noteEn = tt.noteEn + addEn;
      }
      var ms = DETAILS['Montserrat'];
      if (ms) {
        ms.note = 'تأشيرة إلكترونية متعددة الدخول تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة، وتكون صالحة للسفر لمدة سنة من تاريخ الإصدار ويمكن استخدامها لدخول متعدد خلالها. السعر الإجمالي 100 دولار شامل كل الرسوم، منها 50 دولارًا رسم رسمي شامل رسم التقديم والمعالجة، وتُعالَج معظم الطلبات خلال 24 ساعة. قد تطلب الجهة المختصة مستندات إضافية عبر البريد الإلكتروني عند الحاجة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.';
        ms.noteEn = 'An e-visa applied for before travel, with the visa sent to your email after approval. It is valid for travel for one year from issue and can be used for multiple entries during that year. The total price is US$100 including all fees, of which US$50 is the official fee covering the application and processing fee, and most applications are processed within 24 hours. The authority may ask for extra documents by email if needed. Ours: submitting the application and following it up. Yours: the documents listed below.';
      }
    } catch (e) { console.error('tt ms wording', e); }
  };
})();

/* ===== Trinidad and Montserrat card notes, 10 December 2026 (rows, not DETAILS) =====
   The destination card prints the row note, and DETAILS for these two carries no note at all,
   so the wording has to land on the catalog rows. Trinidad: name the product the price belongs
   to (the multiple-entry eVisa at TTD 800, the only category the Immigration Division publishes).
   Montserrat: multiple entries, one year, US$50 official fee, most applications within 24 hours. */
;(function () {
  var NATS13 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var TT_AR = ' الرسم المعروض هو رسم تأشيرة الدخول المتعدد الإلكترونية (800 دولار ترينيداد وتوباغو)، وهي فئة التأشيرة الإلكترونية الوحيدة المنشورة على بوابة الهجرة.';
  var TT_EN = ' The fee shown is the multiple-entry eVisa fee (TTD 800), the only eVisa category published by the Immigration Division.';
  var MS_AR = 'تأشيرة إلكترونية متعددة الدخول تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة، وتكون صالحة للسفر لمدة سنة من تاريخ الإصدار ويمكن استخدامها لدخول متعدد خلالها. السعر الإجمالي 100 دولار شامل كل الرسوم، منها 50 دولارًا رسم رسمي شامل رسم التقديم والمعالجة، وتُعالَج معظم الطلبات خلال 24 ساعة. قد تطلب الجهة المختصة مستندات إضافية عبر البريد الإلكتروني عند الحاجة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.';
  var MS_EN = 'An e-visa applied for before travel, with the visa sent to your email after approval. It is valid for travel for one year from issue and can be used for multiple entries during that year. The total price is US$100 including all fees, of which US$50 is the official fee covering the application and processing fee, and most applications are processed within 24 hours. The authority may ask for extra documents by email if needed. Ours: submitting the application and following it up. Yours: the documents listed below.';
  var _prev13 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prev13.apply(this, arguments);
    try {
      NATS13.forEach(function (nat) {
        var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i];
          if (r.en === 'Trinidad and Tobago') {
            if (r.note && r.note.indexOf('فئة التأشيرة الإلكترونية الوحيدة') < 0) r.note = r.note + TT_AR;
            if (r.noteEn && r.noteEn.indexOf('the only eVisa category') < 0) r.noteEn = r.noteEn + TT_EN;
          }
          if (r.en === 'Montserrat') { r.note = MS_AR; r.noteEn = MS_EN; }
        }
      });
    } catch (e) { console.error('tt ms rows', e); }
  };
})();

/* ===== Trinidad and Montserrat: row notes rewritten, 10 December 2026 =====
   The destination page prints the catalog row note (rowOf(nat, en).note), so the wording lives on
   the row, not in DETAILS. Trinidad: the 14-working-day line is gone, because the Immigration
   Division publishes no processing time; what stays is the product the price belongs to, the
   multiple-entry eVisa at TTD 800, the only eVisa category they publish. Montserrat: multiple
   entries, one year, official US$50, most applications within 24 hours. */
;(function () {
  var NATS14 = ['مصري', 'يمني', 'عراقي', 'سوري', 'لبناني', 'فلسطيني', 'مغربي', 'تونسي', 'جزائري', 'سوداني', 'ليبي', 'بنغلاديش'];
  var TT_AR = 'تأشيرة إلكترونية متعددة الدخول تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة. الرسم المعروض هو رسم تأشيرة الدخول المتعدد الإلكترونية (800 دولار ترينيداد وتوباغو)، وهي فئة التأشيرة الإلكترونية الوحيدة المنشورة على بوابة الهجرة. تُشترط جواز سفر ساري ستة أشهر على الأقل من تاريخ الوصول، وصورة شخصية رقمية بخلفية بيضاء، وإثبات قدرة مالية، وتعريف راتب أو خطاب من جهة العمل لا يزيد عمره على ثلاثة أشهر. مدة الإقامة تُحدَّد في الموافقة، والقرار النهائي للدخول لدى ضابط الهجرة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.';
  var TT_EN = 'A multiple-entry eVisa applied for before travel, with the visa sent to your email after approval. The fee shown is the multiple-entry eVisa fee (TTD 800), the only eVisa category published by the Immigration Division. A passport valid for at least six months from arrival, a digital photo on a white background, proof of funds and an employment letter no older than three months are required. The stay is set in the approval, and entry is decided by the immigration officer. Ours: submitting the application and following it up. Yours: the documents listed below.';
  var MS_AR = 'تأشيرة إلكترونية متعددة الدخول تُقدَّم قبل السفر، ويُرسَل التأشير إلى بريدك الإلكتروني بعد الموافقة، وتكون صالحة للسفر لمدة سنة من تاريخ الإصدار ويمكن استخدامها لدخول متعدد خلالها. السعر الإجمالي 100 دولار شامل كل الرسوم، منها 50 دولارًا رسم رسمي شامل رسم التقديم والمعالجة، وتُعالَج معظم الطلبات خلال 24 ساعة. قد تطلب الجهة المختصة مستندات إضافية عبر البريد الإلكتروني عند الحاجة. علينا: تقديم الطلب ومتابعته. عليك: المستندات المذكورة أدناه.';
  var MS_EN = 'A multiple-entry e-visa applied for before travel, with the visa sent to your email after approval. It is valid for travel for one year from issue and can be used for multiple entries during that year. The total price is US$100 including all fees, of which US$50 is the official fee covering the application and processing fee, and most applications are processed within 24 hours. The authority may ask for extra documents by email if needed. Ours: submitting the application and following it up. Yours: the documents listed below.';
  var _prev14 = applyEvisaBatch2;
  applyEvisaBatch2 = function () {
    _prev14.apply(this, arguments);
    try {
      NATS14.forEach(function (nat) {
        var rows = (CAT && CAT.byNat && CAT.byNat[nat]) || [];
        for (var i = 0; i < rows.length; i++) {
          var r = rows[i];
          if (r.en === 'Trinidad and Tobago') { r.note = TT_AR; r.noteEn = TT_EN; }
          if (r.en === 'Montserrat') { r.note = MS_AR; r.noteEn = MS_EN; }
        }
      });
      if (DETAILS['Trinidad and Tobago']) {
        DETAILS['Trinidad and Tobago'].time = 'يُرسَل التأشير بالبريد الإلكتروني بعد الموافقة، ولا تنشر إدارة الهجرة مدة معالجة محددة';
      }
      if (DETAILS['Montserrat']) {
        DETAILS['Montserrat'].time = 'تُعالَج معظم الطلبات خلال 24 ساعة، ويُرسَل التأشير بالبريد الإلكتروني بعد الموافقة';
      }
    } catch (e) { console.error('tt ms rows 14', e); }
  };
})();

/* ===== EGP under every dollar price, 11 December 2026 =====
   Owner's request: under each price shown in dollars, show the Egyptian pound equivalent on the
   line below it, in the same card and the same type scale, changing nothing else in the layout.
   The rate is NOT baked in here: it lives in fx.json (one value, one place to update), which is
   the USD selling rate published by CIB. Every EGP line and the rate note carry the date the
   rate was taken, so a stale figure cannot be read as today's. */
;(function () {
  var FX = { usdEgp: 54.29, asOf: '2026-12-11', source: 'CIB' };
  var USD = /\$\s?([0-9][0-9,]*(?:\.[0-9]+)?)/g;
  var STYLE = '.egpunder{display:block;font-size:11.5px;font-weight:600;color:inherit;opacity:.85;margin-top:2px;line-height:1.5}' + '.hdr .egpunder,.hdr-sub .egpunder{color:rgba(255,255,255,.92);font-size:11px;margin-top:5px;line-height:1.6}'
    + '[data-egp-old]{display:none!important}'
    + '#app{padding-bottom:calc(96px + env(safe-area-inset-bottom))!important}'
    + 'body:has(#gm-a2hs) #app{padding-bottom:calc(215px + env(safe-area-inset-bottom))!important}'
    + '.egpnote{margin:10px 2px 4px;font-size:10.5px;font-weight:600;color:#6B7F76;text-align:center;line-height:1.6}';
  function injectStyle() {
    if (document.querySelector('style[data-egp]')) return;
    var st = document.createElement('style');
    st.setAttribute('data-egp', '1');
    st.textContent = STYLE;
    document.head.appendChild(st);
  }
  function fmtEgp(usd) {
    return Math.round(usd * FX.usdEgp).toLocaleString('en-US');
  }
  function label(list) {
    if (LANG === 'en') {
      return list.length > 1 ? ('= EGP ' + fmtEgp(list[0]) + ' - ' + fmtEgp(list[list.length - 1]))
                             : ('= EGP ' + fmtEgp(list[0]));
    }
    return list.length > 1 ? ('ما يعادل ' + fmtEgp(list[0]) + ' إلى ' + fmtEgp(list[list.length - 1]) + ' جنيه')
                           : ('ما يعادل ' + fmtEgp(list[0]) + ' جنيه');
  }
  function noteText() {
    var d = FX.asOf.split('-');
    var monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var mi = parseInt(d[1], 10) - 1;
    if (LANG === 'en') {
      return 'EGP prices use the USD selling rate of ' + FX.source + ': 1 USD = ' + Number(FX.usdEgp).toFixed(2) + ' EGP (' + parseInt(d[2], 10) + ' ' + monthsEn[mi] + ' ' + d[0] + ')';
    }
    return 'أسعار الجنيه محسوبة على سعر الصرف المعلن من ' + (FX.source === 'CIB' ? 'بنك CIB' : FX.source) + ': 1 دولار = ' + Number(FX.usdEgp).toFixed(2) + ' جنيه (' + parseInt(d[2], 10) + ' ' + monthsAr[mi] + ' ' + d[0] + ')';
  }
  /* Every number a client reads is shown in Western digits, whatever the source string used. */
  function westDigits(t) {
    return t.replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (c) {
      var k = c.charCodeAt(0);
      return String(k >= 0x06F0 ? k - 0x06F0 : k - 0x0660);
    });
  }
  function normaliseDigits() {
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var n, changed = 0;
    while ((n = walker.nextNode())) {
      var p = n.parentElement;
      if (!p) continue;
      var tag = p.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'INPUT' || tag === 'TEXTAREA') continue;
      var v = n.nodeValue;
      if (!v || !/[\u0660-\u0669\u06F0-\u06F9]/.test(v)) continue;
      var w = westDigits(v);
      if (w !== v) { n.nodeValue = w; changed++; }
    }
    return changed;
  }
  function run() {
    var root = document.getElementById('app');
    if (!root) return;
    injectStyle();
    normaliseDigits();
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var hits = [];
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent) continue;
      var tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'OPTION' || tag === 'INPUT' || tag === 'TEXTAREA') continue;
      if (parent.getAttribute('data-egp') === '1' || parent.closest('[data-egp="1"]')) continue;
      var txt = node.nodeValue || '';
      if (txt.indexOf('$') < 0) continue;
      var list = [], m;
      USD.lastIndex = 0;
      while ((m = USD.exec(txt))) {
        var v = parseFloat(m[1].replace(/,/g, ''));
        if (v > 0 && isFinite(v)) list.push(v);
      }
      if (!list.length) continue;
      hits.push([parent, list]);
    }
    hits.forEach(function (h) {
      var parent = h[0];
      var span = document.createElement('span');
      span.className = 'egpunder';
      span.textContent = label(h[1]);
      parent.appendChild(document.createElement('br'));
      parent.appendChild(span);
      parent.setAttribute('data-egp', '1');
    });
    if (hits.length && !root.querySelector('.egpnote')) {
      var holder = root.querySelector('.screen') || root;
      var note = document.createElement('div');
      note.className = 'egpnote';
      note.setAttribute('data-egp-note', '1');
      note.textContent = noteText();
      holder.appendChild(note);
    }
  }
  var timer = 0;
  function schedule() { clearTimeout(timer); timer = setTimeout(run, 90); }
  injectStyle();
  (typeof normaliseDigits === 'function' ? normaliseDigits() : 0);
  run();
  document.addEventListener('hashchange', schedule);
  if (window.MutationObserver) __gmWatch(schedule);
  try {
    fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (l) { if (l && l.rates && l.rates.EGP) return { usdEgp: Math.round(l.rates.EGP * 100) / 100, eurEgp: Math.round((l.rates.EGP / l.rates.EUR) * 100) / 100, asOf: new Date().toISOString().slice(0, 10), source: 'open.er-api.com' }; return fetch('fx.json', { cache: 'no-store' }).then(function (r) { return r.json(); }); }).then(function (d) {
      if (d && d.usdEgp) { FX = { usdEgp: Number(d.usdEgp), asOf: d.asOf || FX.asOf, source: d.source || FX.source }; schedule(); }
    }).catch(function () {});
  } catch (e) { console.error('fx load', e); }
})();

/* ===== EGP under every price, 11 December 2026 =====
   Owner's request: under each price shown in dollars (and in euros), show the Egyptian pound
   equivalent on the line below it, in the same card and the same type scale, changing nothing
   else in the layout. The rate is NOT baked in here: it lives in fx.json (one value, one place
   to update), taken from the USD/EUR selling rate published by CIB. Every EGP line and the rate
   note carry the date the rate was taken, so a stale figure cannot be read as today's.
   The older "in your country's currency" approximation line is removed: it is the same figure
   this line now gives, and two different EGP numbers on one card invite doubt. */
;(function () {
  var FX = { usdEgp: 54.29, eurEgp: 59.1707, asOf: '2026-12-11', source: 'CIB' };
  var USD = /\$\s?([0-9][0-9,]*(?:\.[0-9]+)?)/g;
  var EUR1 = /€\s?([0-9][0-9,]*(?:\.[0-9]+)?)/g;
  var EUR2 = /([0-9][0-9,]*(?:\.[0-9]+)?)\s?EUR\b/g;
  var EGP = /([0-9][0-9,]*(?:\.[0-9]+)?)\s*جنيه/g;
  var STYLE = '.egpunder{display:block;font-size:11.5px;font-weight:600;color:inherit;opacity:.85;margin-top:2px;line-height:1.5}' + '.hdr .egpunder,.hdr-sub .egpunder{color:rgba(255,255,255,.92);font-size:11px;margin-top:5px;line-height:1.6}'
    + '.egpnote{margin:10px 2px 4px;font-size:10.5px;font-weight:600;color:#6B7F76;text-align:center;line-height:1.6}';
  function injectStyle() {
    if (document.querySelector('style[data-egp]')) return;
    var st = document.createElement('style');
    st.setAttribute('data-egp', '1');
    st.textContent = STYLE;
    document.head.appendChild(st);
  }
  function fmtEgp(v, rate) {
    return Math.round(v * rate).toLocaleString('en-US');
  }
  function range(vals, rate) {
    if (vals.length > 1) {
      return LANG === 'en'
        ? ('= EGP ' + fmtEgp(vals[0], rate) + ' - ' + fmtEgp(vals[vals.length - 1], rate))
        : ('ما يعادل ' + fmtEgp(vals[0], rate) + ' إلى ' + fmtEgp(vals[vals.length - 1], rate) + ' جنيه');
    }
    return LANG === 'en' ? ('= EGP ' + fmtEgp(vals[0], rate)) : ('ما يعادل ' + fmtEgp(vals[0], rate) + ' جنيه');
  }
  function noteText() {
    var d = FX.asOf.split('-');
    var monthsAr = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var monthsEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var mi = parseInt(d[1], 10) - 1;
    var bank = FX.source === 'CIB' ? 'بنك CIB' : FX.source;
    if (LANG === 'en') {
      return 'EGP prices use the rate published by ' + FX.source + ': 1 USD = ' + Number(FX.usdEgp).toFixed(2) + ' EGP, 1 EUR = ' + Number(FX.eurEgp).toFixed(2) + ' EGP (' + parseInt(d[2], 10) + ' ' + monthsEn[mi] + ' ' + d[0] + ')';
    }
    return 'أسعار الجنيه محسوبة على سعر الصرف المعلن من ' + bank + ': الدولار = ' + Number(FX.usdEgp).toFixed(2) + ' جنيه، اليورو = ' + Number(FX.eurEgp).toFixed(2) + ' جنيه (' + parseInt(d[2], 10) + ' ' + monthsAr[mi] + ' ' + d[0] + ')';
  }
  function pick(re, txt) {
    var out = [], m;
    re.lastIndex = 0;
    while ((m = re.exec(txt))) {
      var v = parseFloat(m[1].replace(/,/g, ''));
      if (v > 0 && isFinite(v)) out.push(v);
    }
    return out;
  }
  function run() {
    var root = document.getElementById('app');
    if (!root) return;
    injectStyle();
    (typeof normaliseDigits === 'function' ? normaliseDigits() : 0);
    /* the old free-market approximation line is superseded by the bank-rate line */
    var old = root.querySelectorAll('.fxn, .muted');
    for (var oi = 0; oi < old.length; oi++) {
      var ot = old[oi].textContent || '';
      if (ot.indexOf('بلدك') >= 0 || ot.indexOf("in your country's currency") >= 0) old[oi].setAttribute('data-egp-old', '1');
    }
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var hits = [];
    var node;
    while ((node = walker.nextNode())) {
      var parent = node.parentElement;
      if (!parent) continue;
      var tag = parent.tagName;
      if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'OPTION' || tag === 'INPUT' || tag === 'TEXTAREA') continue;
      if (parent.getAttribute('data-egp') === '1' || parent.closest('[data-egp="1"]')) continue;
      if (parent.closest('[data-egp-old="1"]')) continue;
      if (parent.closest('.egpnote,[data-egp-note]')) continue;
      if (parent.querySelector('.egpunder')) continue;
      var txt = node.nodeValue || '';
      if (txt.indexOf('$') < 0 && txt.indexOf('€') < 0 && txt.indexOf('EUR') < 0 && txt.indexOf('جنيه') < 0) continue;
      /* the rate note is not a price: converting it printed "≈ 1 USD" under it */
      if (/سعر الصرف|rate published|1 USD =|1 EUR =|الدولار =|اليورو =/.test(txt)) continue;
      var usd = pick(USD, txt), eur = pick(EUR1, txt).concat(pick(EUR2, txt));
      if (!usd.length && !eur.length) {
        /* the mirror case: a price that is already in pounds gets its dollar equivalent */
        var rng = /([0-9][0-9]{2,})\s*(?:إلى|الى|-|–)\s*([0-9][0-9]{2,})\s*جنيه/.exec(txt);
        var egp = rng ? [parseFloat(rng[1].replace(/,/g, '')), parseFloat(rng[2].replace(/,/g, ''))] : pick(EGP, txt);
        if (egp.length) {
          var nxt = parent.nextElementSibling, prv = parent.previousElementSibling;
          var hasUsd = (nxt && (nxt.textContent || '').indexOf('دولار') >= 0) || (prv && (prv.textContent || '').indexOf('دولار') >= 0);
          if (!hasUsd && !parent.closest('[data-egp]')) hits.push([parent, [], [], egp]);
        }
        continue;
      }
      hits.push([parent, usd, eur, []]);
    }
    hits.forEach(function (h) {
      var parent = h[0];
      var parts = [];
      if (h[1].length) parts.push(range(h[1], FX.usdEgp));
      if (h[2].length) parts.push(range(h[2], FX.eurEgp));
      if (h[3] && h[3].length) {
        var vals = h[3].map(function (v) { return Math.round(v / FX.usdEgp); });
        var body = vals.length > 1 ? (vals[0] + ' إلى ' + vals[vals.length - 1]) : String(vals[0]);
        var bodyEn = vals.length > 1 ? (vals[0] + ' - ' + vals[vals.length - 1]) : String(vals[0]);
        parts.push(LANG === 'en' ? ('≈ USD ' + bodyEn + ' (approx.)') : ('≈ ' + body + ' دولار (تقريبي)'));
      }
      var span = document.createElement('span');
      span.className = 'egpunder';
      span.textContent = parts.join(' · ');
      parent.appendChild(document.createElement('br'));
      parent.appendChild(span);
      parent.setAttribute('data-egp', '1');
    });
    if (hits.length && !root.querySelector('.egpnote')) {
      var holder = root.querySelector('.screen') || root;
      var note = document.createElement('div');
      note.className = 'egpnote';
      note.setAttribute('data-egp-note', '1');
      note.textContent = noteText();
      holder.appendChild(note);
    }
  }
  var timer = 0;
  function schedule() { clearTimeout(timer); timer = setTimeout(run, 90); }
  injectStyle();
  run();
  document.addEventListener('hashchange', schedule);
  if (window.MutationObserver) __gmWatch(schedule);
  try {
    fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (l) { if (l && l.rates && l.rates.EGP) return { usdEgp: Math.round(l.rates.EGP * 100) / 100, eurEgp: Math.round((l.rates.EGP / l.rates.EUR) * 100) / 100, asOf: new Date().toISOString().slice(0, 10), source: 'open.er-api.com' }; return fetch('fx.json', { cache: 'no-store' }).then(function (r) { return r.json(); }); }).then(function (d) {
      if (d && d.usdEgp) {
        FX = { usdEgp: Number(d.usdEgp), eurEgp: Number(d.eurEgp || FX.eurEgp), asOf: d.asOf || FX.asOf, source: d.source || FX.source };
        var nt = document.querySelector('.egpnote');
        if (nt) nt.textContent = noteText();
        schedule();
      }
    }).catch(function () {});
  } catch (e) { console.error('fx load', e); }
})();

/* ---- date fields: month + year dropdowns (western digits, site colours) ---- */
(function(){
  var EN = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var AR = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  function build(inp){
    if (inp.getAttribute('data-mmy')) return;
    inp.setAttribute('data-mmy','1');
    inp.style.display = 'none';
    var isEn = document.documentElement.lang === 'en';
    var wrap = document.createElement('div');
    wrap.className = 'mmy';
    var selM = document.createElement('select'), selY = document.createElement('select');
    selM.className = 'in'; selY.className = 'in';
    selM.style.flex = '1'; selY.style.flex = '1';
    var cur = new Date(), val = String(inp.value || '').slice(0,10);
    var vm = val ? parseInt(val.slice(5,7),10) : 0, vy = val ? parseInt(val.slice(0,4),10) : 0;
    selM.innerHTML = '<option value="">' + (isEn ? 'Month' : 'الشهر') + '</option>' +
      (isEn ? EN : AR).map(function(m,i){ return '<option value="'+(i+1)+'">'+(i+1)+' — '+m+'</option>'; }).join('');
    var ys = '';
    for (var y = cur.getFullYear(); y <= cur.getFullYear()+4; y++) ys += '<option value="'+y+'">'+y+'</option>';
    selY.innerHTML = '<option value="">' + (isEn ? 'Year' : 'السنة') + '</option>' + ys;
    if (vm) selM.value = String(vm);
    selY.value = String(vy || cur.getFullYear());
    function sync(){
      if (!selM.value || !selY.value) { inp.value = ''; return; }
      var _d=inp.closest('form')?inp.closest('form').querySelector('select[name="travel_day"]'):null;inp.value = selY.value + '-' + String(selM.value).padStart(2,'0') + '-' + String((_d&&_d.value)||1).padStart(2,'0');
      inp.dispatchEvent(new Event('change', { bubbles: true }));
    }
    selM.addEventListener('change', sync);
    selY.addEventListener('change', sync);
    if (vm && vy) sync();
    inp.parentNode.insertBefore(wrap, inp.nextSibling);
    wrap.appendChild(selM); wrap.appendChild(selY);
  }
  function scan(){
    var list = document.querySelectorAll('input[type="date"]');
    for (var i = 0; i < list.length; i++) build(list[i]);
  }
  __gmWatch(scan);
  scan();
})();

/* ---- contact guards: email confirmation + mail-domain check, international phone, bounced-email flag ---- */
function intlPhone(raw) {
  let s = String(raw || '').trim();
  const plus = s.startsWith('+');
  let d = s.replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  else if (!plus && d.startsWith('0')) { const local = d.replace(/^0+/, ''); d = /^1[0125]\d{8}$/.test(local) ? '20' + local : local; }
  return d.length >= 8 ? d : '';
}
function waPhone(a) { return (a && (a.phone_intl || intlPhone(a.phone))) || ''; }
async function mailDomainOk(domain) {
  const ask = async type => {
    const r = await fetch('https://dns.google/resolve?name=' + encodeURIComponent(domain) + '&type=' + type, { headers: { Accept: 'application/dns-json' }, cache: 'no-store' });
    if (!r.ok) throw new Error('dns ' + r.status);
    return r.json();
  };
  try {
    const mx = await ask('MX');
    if (mx && mx.Status === 3) return false;
    if (mx && Array.isArray(mx.Answer) && mx.Answer.some(x => x.type === 15)) return true;
    const a = await ask('A');
    return !!(a && Array.isArray(a.Answer) && a.Answer.some(x => x.type === 1 || x.type === 28));
  } catch (e) { return true; }
}
const EMAIL_MSG = {
  mismatch: ['البريد الإلكتروني وتأكيده غير متطابقين. اكتب البريد نفسه في الخانتين.', 'The email and its confirmation do not match. Type the same address in both fields.'],
  domain: ['تعذر العثور على خادم بريد لنطاق هذا البريد. راجع البريد الإلكتروني (مثال: name@gmail.com).', 'We could not find a mail server for that email domain. Check the address (for example name@gmail.com).']
};
document.addEventListener('submit', function (e) {
  const f = e.target;
  if (!f || !f.querySelector) return;
  const em = f.querySelector('input[name="email"]');
  const em2 = f.querySelector('input[name="email2"]');
  if (!em) return;
  if (f.dataset.emailChecked === '1') { delete f.dataset.emailChecked; return; }
  const a = String(em.value || '').trim().toLowerCase();
  const b = a;
  if (!a && !b) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const msg = k => (typeof LANG !== 'undefined' && LANG === 'en' ? EMAIL_MSG[k][1] : EMAIL_MSG[k][0]);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a)) { toast(msg('mismatch')); em.focus(); return; }
  const domain = a.split('@')[1] || '';
  mailDomainOk(domain).then(ok => {
    if (!ok) { toast(msg('domain')); return; }
    f.dataset.emailChecked = '1';
    if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  });
}, true);
document.addEventListener('click', async function (e) {
  const btn = e.target && e.target.closest ? e.target.closest('#obounce') : null;
  if (!btn) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const oid = btn.getAttribute('data-oid');
  const on = btn.getAttribute('data-on') === '1';
  btn.disabled = true;
  const { data, error } = await sb.from('orders').select('applicant').eq('id', oid).single();
  if (error) { toast(error.message); btn.disabled = false; return; }
  const ap = Object.assign({}, data.applicant || {});
  if (on) delete ap.email_bounced; else ap.email_bounced = new Date().toISOString();
  const up = await sb.from('orders').update({ applicant: ap, updated_at: new Date().toISOString() }).eq('id', oid);
  if (up.error) { toast(up.error.message); btn.disabled = false; return; }
  toast(on ? 'تم إلغاء تعليم البريد المرتجع' : 'تم تعليم البريد الإلكتروني كمرتجع');
  location.hash = '#/owner';
  setTimeout(() => { location.hash = '#/owner/order/' + oid; }, 60);
}, true);


/* ===== Owner entry, 20 December 2026 =====
   The person icon is the owner's way into the dashboard, and it must not be visible to a
   visitor. It is painted only when a real owner session exists, so a normal visitor sees the
   normal header and the owner still finds the icon on his own device. */
;(function () {
  var ICON = '<a class="icobtn" href="#/owner" aria-label="لوحة المالك · Owner dashboard" title="لوحة المالك · Owner dashboard"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 12a4.4 4.4 0 100-8.8A4.4 4.4 0 0012 12zm0 2.2c-3 0-8.8 1.5-8.8 4.4V21h17.6v-2.4c0-2.9-5.8-4.4-8.8-4.4z"/></svg></a>';
  var busy = false;
  async function paint() {
    var slot = document.getElementById('ownerEntry');
    if (!slot || busy) return;
    if (slot.getAttribute('data-done') === '1') return;
    busy = true;
    var ok = false;
    try { ok = !!(await ownerSession()); } catch (e) { ok = false; }
    busy = false;
    if (!ok) { slot.innerHTML = ''; return; }
    slot.innerHTML = ICON;
    slot.setAttribute('data-done', '1');
  }
  var t = setInterval(paint, 700);
  setTimeout(function () { clearInterval(t); }, 15000);
  document.addEventListener('hashchange', function () { paint(); });
  document.addEventListener('DOMContentLoaded', paint);
  paint();
})();


/* 2026-12-20: Afghanistan and the UAE were removed from the visa list. Their old
   destination links now go to the visa list instead of rendering a page. */
(function () {
  function guard() {
    var h = location.hash || '';
    if (/^#\/dest\/(United%20Arab%20Emirates|Afghanistan|Kosovo|Azerbaijan|Mexico|El%20Salvador|Russia|Pakistan|Mozambique|Sao%20Tome%20and%20Principe)/i.test(h) ||
        h.indexOf('#/dest/الإمارات') === 0 || h.indexOf('#/dest/أفغانستان') === 0) {
      location.replace('#/visas');
    }
  }
  window.addEventListener('hashchange', guard);
  guard();
})();


/* 2026-12-20: Pakistan visa fee from the official DGIP fee table
   (https://dgip.gov.pk/visa/fee.php, read 21 Dec 2026): visit/tourist, single entry, in USD.
   Egypt 25, Morocco 20. Other nationalities stay unpriced until read from the same table. */
try {
  RETAIL_NAT['Pakistan'] = [{ nats: ['مصري'], usd: 25 }, { nats: ['مغربي'], usd: 20 }];
} catch (e) { console.error('pakistan fee', e); }


/* ==========================================================================
   Owner site editor (2026-12-23)
   Lets the owner edit the live site himself: texts (AR and EN separately),
   section visibility and order, page visibility, colours and images.
   Everything is stored in the existing site_overrides table under new keys,
   so a page falls back to its built-in text whenever nothing is edited:
     texts  { "ar|<original>": "new", "en|<original>": "new" }
     sec    { home: { order: [0,2,1], hidden: [3] } }
     pages  { hidden: ["flights"] }
     theme  { map: { "#0b4f3f": "#0d5a47" } }
     imgmap { "logo.png": "https://…" }
     hist   [ { at, label, snap: { key: value|null } } ]
   Nothing here touches orders, create_order or any backend behaviour.
   ========================================================================== */
const SE_PAGES = [
  ['', 'الرئيسية', 'Home'],
  ['visas', 'التأشيرات', 'Visas'],
  ['albania', 'ألبانيا', 'Albania'],
  ['investor', 'تأسيس الشركة', 'Company formation'],
  ['eu', 'مواعيد الاتحاد الأوروبي', 'EU appointments'],
  ['exh', 'دعوات المعارض', 'Exhibitions'],
  ['flights', 'حجز الطيران', 'Flights'],
  ['trips', 'الرحلات الكاملة', 'Full trips'],
  ['about', 'تفاصيل عننا', 'About'],
  ['support', 'خدمة العملاء', 'Support'],
  ['orders', 'الطلبات', 'Orders'],
  ['track', 'تتبع الطلب', 'Track'],
  ['privacy', 'الخصوصية', 'Privacy'],
  ['stats', 'الإحصائيات', 'Statistics'],
];
const SE_TOGGLE_PAGES = ['orders', 'visas', 'about', 'support', 'flights', 'trips', 'eu', 'exh'];
const SE_PALETTE = [
  ['#0b4f3f', 'الأخضر الأساسي', 'Primary green'],
  ['#0a3d31', 'الأخضر الغامق', 'Deep green'],
  ['#c9a961', 'الذهبي', 'Gold'],
  ['#6b7f76', 'الرمادي', 'Muted grey'],
  ['#f6f0e1', 'الكريمي', 'Cream'],
  ['#ffcc00', 'الأصفر', 'Yellow'],
];
let SE = { draft: null, css: null, edit: false, textmode: true, raf: 0, tab: 'prices', page: '' };
const seL = (a, e) => (LANG === 'en' ? e : a);
const seN = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const seIsNum = s => /^[\d\s.,:;%$€£+\-/()٠-٩]+$/.test(s);
const seSkip = el => !el || ['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'IFRAME'].includes(el.tagName) || !!(el.closest && (el.closest('[data-se-ui]') || el.closest('#gm-editbar')));

function seDraft() {
  if (SE.draft === null) { try { SE.draft = JSON.parse(sessionStorage.getItem('gm_draft') || 'null'); } catch { SE.draft = null; } }
  return SE.draft;
}
function seSetDraft(d) { SE.draft = d || null; try { if (d) sessionStorage.setItem('gm_draft', JSON.stringify(d)); else sessionStorage.removeItem('gm_draft'); } catch (e) { } }
function sePut(k, v) { const dr = Object.assign({}, seDraft() || {}); dr[k] = v; seSetDraft(dr); }
function seEff(k, d) { const dr = seDraft(); if (dr && dr[k] !== undefined && dr[k] !== null) return dr[k]; const v = ovGet(k, d); return v === undefined || v === null ? d : v; }
const seHasDraft = () => { const d = seDraft(); return !!(d && Object.keys(d).length); };

/* ---------- texts ---------- */
function seApplyTexts(root) {
  const map = seEff('texts', {}) || {};
  const keys = Object.keys(map); if (!keys.length) return;
  for (let pass = 0; pass < 3; pass++) {
    let changed = 0;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const pe = n.parentElement;
      if (seSkip(pe)) continue;
      const t = seN(n.textContent);
      if (t.length < 2 || seIsNum(t)) continue;
      const nv = map[LANG + '|' + t];
      if (nv != null && nv !== n.textContent) {
        if (pe && !pe.getAttribute('data-se-orig')) pe.setAttribute('data-se-orig', n.textContent);
        n.textContent = nv; changed++;
      }
    }
    if (!changed) break;
  }
  root.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(e => {
    if (seSkip(e)) return;
    ['placeholder', 'title', 'aria-label', 'alt'].forEach(a => {
      const v = e.getAttribute(a); if (!v) return;
      const nv = map[LANG + '|' + seN(v)];
      if (nv != null && nv !== v) e.setAttribute(a, nv);
    });
  });
}
function seTextSet(orig, next) {
  const texts = Object.assign({}, seEff('texts', {}) || {});
  const key = LANG + '|' + seN(orig);
  const nextN = seN(next);
  let chained = false;
  for (const k of Object.keys(texts)) {
    if (k.slice(0, 3) === LANG + '|' && seN(texts[k]) === seN(orig)) { texts[k] = nextN; chained = true; }
  }
  if (!chained) {
    if (nextN && nextN !== seN(orig)) texts[key] = nextN; else delete texts[key];
  }
  sePut('texts', texts);
  seApplyTexts($app);
}
function seTextReset(orig) {
  const texts = Object.assign({}, seEff('texts', {}) || {});
  delete texts[LANG + '|' + seN(orig)];
  for (const k of Object.keys(texts)) if (k.slice(0, 3) === LANG + '|' && seN(texts[k]) === seN(orig)) delete texts[k];
  sePut('texts', texts);
  if (!Object.keys(texts).length) { const dr = Object.assign({}, seDraft() || {}); delete dr.texts; seSetDraft(Object.keys(dr).length ? dr : null); }
  location.reload();
}

/* ---------- theme ---------- */
function sePairs() {
  const th = seEff('theme', {}) || {}, map = th.map || {};
  return Object.keys(map).filter(a => /^#[0-9a-f]{6}$/i.test(a) && /^#[0-9a-f]{6}$/i.test(map[a]) && a.toLowerCase() !== String(map[a]).toLowerCase()).map(a => [a, map[a]]);
}
function seThemeInline(root) {
  const pairs = sePairs(); if (!pairs.length) return;
  root.querySelectorAll('[style]').forEach(el => {
    let s = el.getAttribute('style'), o = s;
    pairs.forEach(([a, b]) => { s = s.replace(new RegExp(a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![0-9a-f])', 'gi'), b); });
    if (s !== o) el.setAttribute('style', s);
  });
}
let SE_SIG = '';
function seThemeCss() {
  const pairs = sePairs();
  const old = document.getElementById('gm-theme');
  if (!pairs.length) { if (old) old.remove(); SE_SIG = ''; return; }
  const sig = pairs.map(p => p.join('>')).join(',');
  if (sig === SE_SIG && old) return;
  SE_SIG = sig;
  if (SE.css == null) {
    fetch('/style.css').then(r => r.text()).then(css => { SE.css = css; seThemeCss(); }).catch(() => { SE.css = ''; });
    return;
  }
  if (!SE.css) return;
  let out = SE.css;
  pairs.forEach(([a, b]) => {
    out = out.split(a).join(b);
    out = out.split(a.toUpperCase()).join(b);
    out = out.split(a.replace('#', '#').toUpperCase()).join(b);
  });
  const st = old || document.createElement('style');
  st.id = 'gm-theme'; st.textContent = out;
  if (!old) document.head.appendChild(st);
}

/* ---------- images ---------- */
function seApplyImages(root) {
  const map = seEff('imgmap', {}) || {};
  const keys = Object.keys(map); if (!keys.length) return;
  root.querySelectorAll('img').forEach(img => {
    const src = img.getAttribute('src'); if (!src) return;
    const k = src.replace(/^\.?\//, '');
    const nv = map[k] || map[src];
    if (nv && img.getAttribute('src') !== nv) img.setAttribute('src', nv);
  });
}

/* ---------- sections and pages ---------- */
function seSecAll() { return seEff('sec', {}) || {}; }
function seTagSections() {
  const sc = $app.querySelector('.screen'); if (!sc) return;
  Array.from(sc.children).forEach((el, i) => el.setAttribute('data-se-sec', String(i)));
}
function seApplySections(pageKey) {
  if (!pageKey) return;
  const sc = $app.querySelector('.screen'); if (!sc) return;
  const cfg = (seSecAll())[pageKey] || {};
  const kids = Array.from(sc.children);
  if (!kids.length) return;
  const idxOf = el => { const v = el.getAttribute('data-se-sec'); return v === null ? kids.indexOf(el) : Number(v); };
  const hidden = (cfg.hidden || []).map(Number);
  kids.forEach(el => { if (hidden.includes(idxOf(el))) el.style.setProperty('display', 'none', 'important'); else el.style.removeProperty('display'); });
  const order = Array.isArray(cfg.order) ? cfg.order.map(Number) : null;
  if (!order || !order.length) return;
  const byIdx = new Map(kids.map(el => [idxOf(el), el]));
  const seq = order.filter(i => byIdx.has(i));
  kids.forEach(el => { const i = idxOf(el); if (!seq.includes(i)) seq.push(i); });
  const wanted = seq.map(i => byIdx.get(i)).filter(Boolean);
  const same = wanted.length === kids.length && wanted.every((el, k) => kids[k] === el);
  if (!same) wanted.forEach(el => sc.appendChild(el));
}
function seApplyPages(a) {
  const cfg = seEff('pages', {}) || {};
  const hidden = cfg.hidden || [];
  if (!hidden.length) return false;
  $app.querySelectorAll('.navitem').forEach(el => {
    const h = (el.getAttribute('href') || '').replace(/^#\/?/, '').split('/')[0];
    if (hidden.includes(h || 'home')) el.style.display = 'none';
  });
  if (hidden.includes(a || 'home')) { location.replace('#/'); return true; }
  return false;
}
function seApplyPage(a) {
  if (a === 'owner') return;
  seApplyTexts($app);
  seApplyImages($app);
  seThemeInline($app);
  seThemeCss();
  if (seApplyPages(a)) return;
  seApplySections(a || 'home');
  if (SE.edit) seEditDecorate();
}
function seReapply() {
  if (SE.raf) return;
  SE.raf = requestAnimationFrame(() => { SE.raf = 0; try { seApplyPage((location.hash.replace(/^#\/?/, '').split('/')[0]) || 'home'); } catch (e) { } });
}
const seApplyLangBase = applyLang;
applyLang = function () { seApplyLangBase(); try { seReapply(); } catch (e) { } };

/* ---------- draft + publish + undo ---------- */
async function seHistoryPush(label, keys) {
  const hist = (ovGet('hist', []) || []).slice();
  const snap = {};
  keys.forEach(k => { snap[k] = OV[k] === undefined ? null : OV[k]; });
  hist.push({ at: new Date().toISOString(), label, snap });
  while (hist.length > 12) hist.shift();
  await ovSave('hist', hist);
}
async function seDropKey(k) {
  try { const { error } = await sb.from('site_overrides').delete().eq('key', k); if (!error) { delete OV[k]; return true; } } catch (e) { }
  return await ovSave(k, null);
}
async function sePublish() {
  const dr = seDraft(); if (!dr) { toast(seL('لا يوجد تعديل', 'Nothing to save')); return false; }
  const keys = Object.keys(dr);
  if (!keys.length) { toast(seL('لا يوجد تعديل', 'Nothing to save')); return false; }
  await seHistoryPush(seL('نشر تعديلات الموقع', 'Publish site edits'), keys);
  let ok = true;
  for (const k of keys) { if (!(await ovSave(k, dr[k]))) ok = false; }
  if (!ok) { toast(seL('تعذر الحفظ', 'Save failed')); return false; }
  seSetDraft(null);
  toast(seL('تم النشر على الموقع والأبلكيشن', 'Published to the site and the app'));
  return true;
}
async function seUndoTo(idx) {
  const hist = (ovGet('hist', []) || []).slice();
  const item = hist[idx]; if (!item) return false;
  for (const k of Object.keys(item.snap)) {
    const v = item.snap[k];
    if (v === null) await seDropKey(k); else await ovSave(k, v);
  }
  hist.splice(idx, 1);
  await ovSave('hist', hist);
  toast(seL('تم الرجوع للنسخة السابقة', 'Reverted to the previous version'));
  return true;
}

/* ---------- editor page ---------- */
function seTabsBar(active) {
  const t = (k, a, e) => `<a class="se-tab ${active === k ? 'on' : ''}" href="#/owner/site${k === 'prices' ? '' : '/' + k}">${seL(a, e)}</a>`;
  return `<div class="se-tabs" data-se-ui="1" data-notr>${t('prices', 'الدول والأسعار', 'Prices')}${t('texts', 'النصوص', 'Texts')}${t('sections', 'الأقسام', 'Sections')}${t('pages', 'الصفحات', 'Pages')}${t('theme', 'الألوان والصور', 'Colours and images')}${t('hist', 'التراجع', 'History')}</div>`;
}
function sePreviewBtn(label) {
  return `<button class="bigbtn" data-se-preview="1" style="margin-top:10px">${label || seL('معاينة وتعديل الموقع', 'Preview and edit the site')}</button>`;
}
async function seOwnerPage(tab) {
  await loadOV(8000);
  const head = topbar(seL('تعديل الموقع', 'Edit site'), seL('محرر الموقع — عربي وإنجليزي', 'Site editor — Arabic and English'), { owner: true });
  let body = '';
  if (tab === 'texts') {
    const texts = seEff('texts', {}) || {};
    const rows = Object.keys(texts).sort().map(k => {
      const lang = k.slice(0, 2), orig = k.slice(3);
      return `<div class="card" style="margin-bottom:8px" data-se-row="${esc(k)}">
        <div class="muted" style="font-size:11px">${lang === 'ar' ? 'عربي' : 'English'}</div>
        <div style="font-size:13px;margin:4px 0"><s style="color:#8a8a8a">${esc(orig)}</s></div>
        <div style="font-size:13.5px;font-weight:700">${esc(texts[k])}</div>
        <div style="display:flex;gap:6px;margin-top:6px"><button class="sbtn" data-se-edittext="${esc(k)}">${seL('تعديل', 'Edit')}</button><button class="sbtn" data-se-resettext="${esc(k)}">${seL('رجوع للأصل', 'Reset')}</button></div></div>`;
    }).join('');
    body = `<div class="note" data-notr>${seL('اضغط «معاينة وتعديل الموقع» واختار أي نص على أي صفحة لتغييره. التعديل يظهر كمعاينة فقط، ولا ينشر إلا لما تضغط «حفظ ونشر».', 'Tap “Preview and edit the site”, then pick any text on any page. Edits show as a preview and are only published when you press Save and publish.')}</div>
      ${sePreviewBtn()}
      <div class="card" style="margin-top:12px"><b>${seL('النصوص المعدّلة', 'Edited texts')}</b>
      <div class="muted" style="margin-top:4px">${seL('كل نص هنا بيستبدل النص الأصلي في كل مكان يظهر فيه على الموقع.', 'Each text here replaces the original wherever it appears on the site.')}</div>
      <div style="margin-top:8px">${rows || `<div class="muted">${seL('لا يوجد نص معدّل بعد.', 'No edited text yet.')}</div>`}</div></div>`;
  } else if (tab === 'sections') {
    const pages = [['home', 'الرئيسية', 'Home'], ['visas', 'التأشيرات', 'Visas'], ['about', 'تفاصيل عننا', 'About'], ['support', 'خدمة العملاء', 'Support'], ['trips', 'الرحلات الكاملة', 'Full trips'], ['flights', 'حجز الطيران', 'Flights']];
    const cur = pages.some(p => p[0] === SE.page) ? SE.page : 'home';
    const secs = seSectionList(cur);
    const cfg = (seSecAll())[cur] || {};
    const order = Array.isArray(cfg.order) && cfg.order.length ? cfg.order.slice() : secs.map((s, i) => i);
    const hidden = (cfg.hidden || []).map(Number);
    const list = order.map((i, pos) => {
      const s = secs[i]; if (!s) return '';
      return `<div class="orow" style="border-bottom:1px solid #e6ece9;padding:7px 0" data-se-sec="${i}">
        <span style="font-size:13px;${hidden.includes(i) ? 'opacity:.45' : ''}">${esc(s.label || ('#' + (i + 1)))}</span>
        <span style="display:flex;gap:4px"><button class="sbtn" data-se-secmove="up:${pos}">↑</button><button class="sbtn" data-se-secmove="down:${pos}">↓</button>
        <button class="sbtn" data-se-sechide="${i}">${hidden.includes(i) ? seL('إظهار', 'Show') : seL('إخفاء', 'Hide')}</button></span></div>`;
    }).join('');
    body = `<div class="note" data-notr>${seL('رتّب أقسام الصفحة الرئيسية أو أخفي أي قسم. التغيير ينشر مع باقي التعديلات لما تضغط حفظ.', 'Reorder the home page sections or hide any of them. Changes publish with the rest when you save.')}</div>
      <div class="chips" style="margin-bottom:8px">${pages.map(p => `<a class="chip ${cur === p[0] ? 'on' : ''}" href="#/owner/site/sections/${p[0]}">${seL(p[1], p[2])}</a>`).join('')}</div>
      <div class="card"><b>${seL('أقسام الصفحة', 'Page sections')}</b><div style="margin-top:6px">${list || `<div class="muted">${seL('لا توجد أقسام', 'No sections')}</div>`}</div></div>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="bigbtn" data-se-save="1">${seL('حفظ ونشر', 'Save and publish')}</button><button class="ghost" data-se-preview="1">${seL('معاينة', 'Preview')}</button></div>`;
  } else if (tab === 'pages') {
    const cfg = seEff('pages', {}) || {}; const hidden = cfg.hidden || [];
    const rows = SE_TOGGLE_PAGES.map(k => {
      const p = SE_PAGES.find(x => x[0] === k) || [k, k, k];
      const on = !hidden.includes(k);
      return `<div class="orow" style="border-bottom:1px solid #e6ece9;padding:8px 0"><span style="font-size:13.5px">${seL(p[1], p[2])}</span><button class="sbtn" data-se-page="${k}" style="${on ? '' : 'opacity:.5'}">${on ? seL('ظاهرة', 'Visible') : seL('مخفية', 'Hidden')}</button></div>`;
    }).join('');
    body = `<div class="note" data-notr>${seL('إخفاء صفحة يشيلها من القائمة السفلية ومن الموقع، وأي حد يفتح رابطها القديم يرجع للرئيسية.', 'Hiding a page removes it from the bottom bar; old links to it open the home page instead.')}</div>
      <div class="card"><b>${seL('الصفحات', 'Pages')}</b><div style="margin-top:6px">${rows}</div></div>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="bigbtn" data-se-save="1">${seL('حفظ ونشر', 'Save and publish')}</button></div>`;
  } else if (tab === 'theme') {
    const th = seEff('theme', {}) || {}, map = th.map || {};
    const rows = SE_PALETTE.map(([hex, ar, en]) => {
      const cur = map[hex] || hex;
      return `<div class="orow" style="border-bottom:1px solid #e6ece9;padding:8px 0"><span style="font-size:13.5px">${seL(ar, en)}<div class="muted" style="font-size:11px">${hex}</div></span>
        <span style="display:flex;gap:6px;align-items:center"><input type="color" data-se-color="${hex}" value="${cur}" style="width:46px;height:32px;border:none;background:none"><button class="sbtn" data-se-colorreset="${hex}">${seL('الأصلي', 'Default')}</button></span></div>`;
    }).join('');
    const imgs = seEff('imgmap', {}) || {};
    const imgRows = Object.keys(imgs).map(k => `<div class="orow" style="border-bottom:1px solid #e6ece9;padding:6px 0"><span style="font-size:12.5px">${esc(k)}</span><img src="${esc(imgs[k])}" style="height:26px;border-radius:4px"><button class="sbtn" data-se-imgreset="${esc(k)}">${seL('رجوع للأصلي', 'Reset')}</button></div>`).join('');
    body = `<div class="note" data-notr>${seL('الألوان تتغير في الموقع والأبلكيشن مع بعض. التعديل يظهر كمعاينة لحد ما تحفظ.', 'Colours change on the site and the app together. Edits stay a preview until you save.')}</div>
      <div class="card"><b>${seL('الألوان', 'Colours')}</b><div style="margin-top:6px">${rows}</div></div>
      <div class="card" style="margin-top:10px"><b>${seL('الصور', 'Images')}</b>
        <div class="muted" style="margin-top:4px">${seL('غيّر أي صورة من الموقع: اضغط «معاينة وتعديل» وبعدين اضغط على الصورة نفسها.', 'Replace any image on the site: open “Preview and edit” and tap the image itself.')}</div>
        <div style="margin-top:8px">${imgRows || `<div class="muted">${seL('لا توجد صور مبدّلة', 'No replaced images')}</div>`}</div></div>
      <div style="display:flex;gap:8px;margin-top:10px"><button class="bigbtn" data-se-save="1">${seL('حفظ ونشر', 'Save and publish')}</button><button class="ghost" data-se-preview="1">${seL('معاينة', 'Preview')}</button></div>`;
  } else if (tab === 'hist') {
    const hist = (ovGet('hist', []) || []).slice().reverse();
    const rows = hist.map((h, i) => `<div class="orow" style="border-bottom:1px solid #e6ece9;padding:8px 0"><span style="font-size:12.5px">${esc(new Date(h.at).toLocaleString('en-GB'))}<div class="muted" style="font-size:11px">${esc(h.label || '')}</div></span><button class="sbtn" data-se-undo="${hist.length - 1 - i}">${seL('رجوع لهذه النسخة', 'Restore')}</button></div>`).join('');
    body = `<div class="note" data-notr>${seL('كل حفظ بيتسجل هنا. اضغط «رجوع لهذه النسخة» لترجع الموقع لحالته قبل التعديل.', 'Every save is recorded here. Restore returns the site to that version.')}</div>
      <div class="card"><b>${seL('النسخ السابقة', 'Previous versions')}</b><div style="margin-top:6px">${rows || `<div class="muted">${seL('لا توجد نسخ محفوظة بعد.', 'No saved versions yet.')}</div>`}</div></div>`;
  }
  return `${head}<div class="screen">${seTabsBar(tab)}${body}</div>`;
}
function seSectionList(pageKey) {
  try {
    const v = { home: vHome, visas: vVisas, about: vAbout, support: vSupport, trips: vTrips, flights: vFlights }[pageKey];
    if (!v) return [];
    const d = document.createElement('div'); d.innerHTML = v();
    const sc = d.querySelector('.screen'); if (!sc) return [];
    return Array.from(sc.children).map(el => ({ label: seN(el.textContent).slice(0, 46) }));
  } catch (e) { return []; }
}

/* ---------- edit mode on the site itself ---------- */
function seEditBar() {
  const old = document.getElementById('gm-editbar');
  if (SE.edit && /^#\/owner/.test(location.hash || '')) { if (old) old.remove(); document.body.classList.remove('gm-textmode'); return; }
  if (!SE.edit) { if (old) old.remove(); document.body.classList.remove('gm-textmode'); return; }
  const sig = SE.textmode + '|' + location.hash;
  if (old && old.getAttribute('data-sig') === sig) return;
  document.body.classList.add('gm-textmode');
  if (old) old.remove();
  const pages = SE_PAGES.map(p => `<option value="${p[0]}" ${(location.hash.replace(/^#\/?/, '').split('/')[0] || '') === p[0] ? 'selected' : ''}>${seL(p[1], p[2])}</option>`).join('');
  const bar = document.createElement('div');
  bar.id = 'gm-editbar'; bar.setAttribute('data-se-ui', '1'); bar.setAttribute('data-notr', '1'); bar.setAttribute('data-sig', sig); bar.dir = 'rtl';
  bar.innerHTML = `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
    <b style="font-size:12px">${seL('وضع التعديل', 'Edit mode')}</b>
    <select id="gm-se-page" style="font-family:inherit;font-size:12px;padding:4px;border-radius:8px">${pages}</select>
    <button data-se-mode="1" style="font-size:12px;padding:5px 9px;border-radius:8px;border:1px solid #ffffff55;background:${SE.textmode ? '#c9a961' : '#ffffff22'};color:#fff">${SE.textmode ? seL('تعديل النصوص: شغّال', 'Text edit: on') : seL('تعديل النصوص: مقفول', 'Text edit: off')}</button>
    <button data-se-publish="1" style="font-size:12px;padding:5px 9px;border-radius:8px;border:none;background:#c9a961;color:#0a3d31;font-weight:800">${seL('حفظ ونشر', 'Save and publish')}</button>
    <button data-se-cancel="1" style="font-size:12px;padding:5px 9px;border-radius:8px;border:1px solid #ffffff55;background:transparent;color:#fff">${seL('إلغاء', 'Cancel')}</button>
    <a href="#/owner/site" style="font-size:12px;padding:5px 9px;border-radius:8px;border:1px solid #ffffff55;color:#fff;text-decoration:none">${seL('لوحة المحرر', 'Editor panel')}</a>
    <span style="font-size:11px;opacity:.85">${seL('اضغط أي نص لتغييره', 'Tap any text to change it')}</span></div>`;
  bar.setAttribute('style', 'position:fixed;left:8px;right:8px;bottom:8px;z-index:99998;background:#0a3d31;color:#fff;border-radius:14px;padding:8px 10px;box-shadow:0 10px 30px #0006;font-family:inherit');
  document.body.appendChild(bar);
}
function seEditDecorate() {
  { $app.querySelectorAll("[data-secmove]").forEach(e=>e.remove()); return; }
  seEditBar();
}
function seTextDialog(el, node) {
  const pe = el;
  if (!node || node.nodeType !== 3) {
    node = null;
    for (const n of Array.from(pe.childNodes)) if (n.nodeType === 3 && seN(n.textContent).length > 1) { node = n; break; }
  }
  if (!node) return;
  const orig = pe.getAttribute('data-se-orig') || node.textContent;
  const cur = node.textContent;
  const dlg = document.createElement('div');
  dlg.setAttribute('data-se-ui', '1'); dlg.setAttribute('data-notr', '1'); dlg.dir = LANG === 'en' ? 'ltr' : 'rtl';
  dlg.setAttribute('style', 'position:fixed;inset:0;z-index:99999;background:#0008;display:flex;align-items:flex-end;justify-content:center;padding:12px 12px calc(12px + env(safe-area-inset-bottom));font-family:inherit;overflow:auto');
  dlg.innerHTML = `<div style="background:#fff;border-radius:16px;padding:14px;width:100%;max-width:520px;max-height:88vh;overflow:auto">
    <b style="font-size:14px">${seL('تعديل النص', 'Edit text')}</b>
    <div class="muted" style="font-size:11.5px;margin:4px 0">${seL('الأصل:', 'Original:')} ${esc(seN(orig))}</div>
    <textarea id="gm-se-ta" style="width:100%;min-height:84px;font-family:inherit;font-size:15px;padding:8px;border:1px solid #cfd8d3;border-radius:10px" dir="${LANG === 'en' ? 'ltr' : 'rtl'}">${esc(cur)}</textarea>
    <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap">
      <button data-se-tsave="1" style="flex:1;background:#0b4f3f;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;font-family:inherit">${seL('تم', 'Done')}</button>
      <button data-se-treset="1" style="background:#eee;border:none;border-radius:10px;padding:10px;font-family:inherit">${seL('رجوع للأصل', 'Reset')}</button>
      <button data-se-tclose="1" style="background:#eee;border:none;border-radius:10px;padding:10px;font-family:inherit">${seL('إلغاء', 'Cancel')}</button></div></div>`;
  document.body.appendChild(dlg);
  const ta = dlg.querySelector('#gm-se-ta'); ta.focus(); ta.select();
  dlg.addEventListener('click', e => {
    const b = e.target.closest('[data-se-tsave],[data-se-treset],[data-se-tclose]'); if (!b) { if (e.target === dlg) dlg.remove(); return; }
    if (b.hasAttribute('data-se-tsave')) { seTextSet(seN(orig), ta.value); toast(seL('تم كمعاينة — اضغط حفظ ونشر', 'Preview only — press Save and publish')); }
    else if (b.hasAttribute('data-se-treset')) { seTextSet(seN(orig), seN(orig)); node.textContent = orig; pe.removeAttribute('data-se-orig'); }
    dlg.remove(); seEditBar();
  });
}
function seImageDialog(img) {
  const dlg = document.createElement('div');
  dlg.setAttribute('data-se-ui', '1'); dlg.setAttribute('data-notr', '1'); dlg.dir = LANG === 'en' ? 'ltr' : 'rtl';
  dlg.setAttribute('style', 'position:fixed;inset:0;z-index:99999;background:#0008;display:flex;align-items:flex-end;justify-content:center;padding:12px;font-family:inherit');
  dlg.innerHTML = `<div style="background:#fff;border-radius:16px;padding:14px;width:100%;max-width:520px">
    <b style="font-size:14px">${seL('تغيير الصورة', 'Change image')}</b>
    <div class="muted" style="font-size:11.5px;margin:4px 0" dir="ltr">${esc(img.getAttribute('src'))}</div>
    <img src="${esc(img.getAttribute('src'))}" style="max-height:90px;border-radius:8px;margin:6px 0">
    <input type="file" accept="image/*" id="gm-se-file" style="margin-top:6px">
    <div style="display:flex;gap:8px;margin-top:10px"><button data-se-iclose="1" style="background:#eee;border:none;border-radius:10px;padding:10px;font-family:inherit">${seL('إغلاق', 'Close')}</button></div></div>`;
  document.body.appendChild(dlg);
  dlg.querySelector('#gm-se-file').addEventListener('change', async e => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    const orig = img.getAttribute('src').replace(/^\.?\//, '');
    const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = 'edit-' + Date.now() + '.' + ext;
    const up = await sb.storage.from('site-images').upload(path, file, { upsert: true, contentType: file.type });
    if (up.error) { toast(up.error.message); return; }
    const url = sb.storage.from('site-images').getPublicUrl(path).data.publicUrl;
    const map = Object.assign({}, seEff('imgmap', {}) || {}); map[orig] = url; sePut('imgmap', map);
    img.setAttribute('src', url); dlg.remove(); seEditBar();
    toast(seL('تم كمعاينة — اضغط حفظ ونشر', 'Preview only — press Save and publish'));
  });
  dlg.addEventListener('click', e => { if (e.target.closest('[data-se-iclose]') || e.target === dlg) dlg.remove(); });
}

/* ---------- editor events ---------- */
document.addEventListener('click', async e => {
  const bar = e.target.closest('#gm-editbar');
  if (bar) {
    if (e.target.closest('[data-se-mode]')) { SE.textmode = !SE.textmode; seEditBar(); return; }
    if (e.target.closest('[data-se-publish]')) { await sePublish(); seEditBar(); return; }
    if (e.target.closest('[data-se-cancel]')) { seSetDraft(null); SE.edit = false; try { sessionStorage.removeItem('gm_edit'); } catch (x) { } location.hash = '#/'; location.reload(); return; }
    return;
  }
  if (SE.edit && SE.textmode && e.target.closest('#app') && !/^#\/owner/.test(location.hash || '')) {
    const t = e.target.closest('#app *'); if (!t || t.closest('[data-se-ui]')) return;
    const img = e.target.closest('img');
    e.preventDefault(); e.stopPropagation();
    if (img) { seImageDialog(img); return; }
    let tn = null;
    try { const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null; if (r && r.startContainer && r.startContainer.nodeType === 3) tn = r.startContainer; } catch (x) { }
    seTextDialog(tn ? tn.parentElement : t, tn); return;
  }
  const prev = e.target.closest('[data-se-preview]');
  if (prev) {
    e.preventDefault();
    if (!(await ownerSession())) { location.hash = '#/owner/site'; return; }
    SE.edit = true; try { sessionStorage.setItem('gm_edit', '1'); } catch (x) { }
    if (!seHasDraft()) { seSetDraft({}); }
    location.hash = '#/'; route(); return;
  }
  const tabEl = e.target.closest('[data-se-save]');
  if (tabEl) { if (await sePublish()) location.reload(); return; }
  const ed = e.target.closest('[data-se-edittext]');
  if (ed) {
    const k = ed.getAttribute('data-se-edittext'), texts = seEff('texts', {}) || {};
    const val = window.prompt(seL('النص الجديد', 'New text'), texts[k] || '');
    if (val == null) return;
    const next = Object.assign({}, texts); if (seN(val)) next[k] = val; else delete next[k];
    sePut('texts', next); await sePublish(); location.reload(); return;
  }
  const rs = e.target.closest('[data-se-resettext]');
  if (rs) {
    const k = rs.getAttribute('data-se-resettext');
    const texts = Object.assign({}, seEff('texts', {}) || {}); delete texts[k];
    sePut('texts', texts); await sePublish(); location.reload(); return;
  }
  const mv = e.target.closest('[data-se-secmove]');
  if (mv) {
    const [dir, posS] = mv.getAttribute('data-se-secmove').split(':'), pos = Number(posS);
    const page = (seSectionList(SE.page).length ? SE.page : 'home');
    const secs = seSectionList(page); const all = Object.assign({}, seSecAll());
    const base = secs.map((s, i) => i);
    const cfg = Object.assign({ hidden: [] }, all[page] || {});
    const order = (Array.isArray(cfg.order) && cfg.order.length ? cfg.order.slice() : base.slice());
    const to = dir === 'up' ? pos - 1 : pos + 1;
    if (to < 0 || to >= order.length) return;
    const tmp = order[pos]; order[pos] = order[to]; order[to] = tmp;
    cfg.order = order; all[page] = cfg; sePut('sec', all); location.reload(); return;
  }
  const hd = e.target.closest('[data-se-sechide]');
  if (hd) {
    const i = Number(hd.getAttribute('data-se-sechide'));
    const page = (seSectionList(SE.page).length ? SE.page : 'home');
    const all = Object.assign({}, seSecAll());
    const cfg = Object.assign({ hidden: [] }, all[page] || {});
    const base = seSectionList(page).map((s, k) => k);
    if (!Array.isArray(cfg.order) || !cfg.order.length) cfg.order = base;
    const hid = (cfg.hidden || []).map(Number);
    cfg.hidden = hid.includes(i) ? hid.filter(x => x !== i) : hid.concat([i]);
    all[page] = cfg; sePut('sec', all); location.reload(); return;
  }
  const pg = e.target.closest('[data-se-page]');
  if (pg) {
    const k = pg.getAttribute('data-se-page');
    const cfg = Object.assign({ hidden: [] }, seEff('pages', {}) || {});
    const hid = (cfg.hidden || []).slice();
    cfg.hidden = hid.includes(k) ? hid.filter(x => x !== k) : hid.concat([k]);
    sePut('pages', cfg); location.reload(); return;
  }
  const und = e.target.closest('[data-se-undo]');
  if (und) { if (await seUndoTo(Number(und.getAttribute('data-se-undo')))) location.reload(); return; }
  const ir = e.target.closest('[data-se-imgreset]');
  if (ir) {
    const k = ir.getAttribute('data-se-imgreset');
    const map = Object.assign({}, seEff('imgmap', {}) || {}); delete map[k]; sePut('imgmap', map); location.reload(); return;
  }
  const cr = e.target.closest('[data-se-colorreset]');
  if (cr) {
    const hex = cr.getAttribute('data-se-colorreset');
    const th = Object.assign({ map: {} }, seEff('theme', {}) || {});
    delete th.map[hex]; sePut('theme', th); location.reload(); return;
  }
});
document.addEventListener('input', e => {
  const c = e.target.closest('[data-se-color]'); if (!c) return;
  const hex = c.getAttribute('data-se-color');
  const th = Object.assign({ map: {} }, seEff('theme', {}) || {});
  th.map = Object.assign({}, th.map); th.map[hex] = c.value.toLowerCase();
  sePut('theme', th); seThemeInline($app); seThemeCss();
});
document.addEventListener('change', e => {
  const sel = e.target.closest('#gm-se-page');
  if (sel) { location.hash = '#/' + sel.value; }
});

/* editor chrome styles + boot state */
(function seChrome() {
  if (document.getElementById('gm-se-style')) return;
  const st = document.createElement('style'); st.id = 'gm-se-style';
  st.textContent = '.se-tabs{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 9px;margin-bottom:6px}'
    + '.se-tab{flex:0 0 auto;padding:7px 11px;border-radius:999px;border:1px solid #cfd8d3;background:#fff;color:#0b4f3f;font-size:12.5px;font-weight:700;text-decoration:none;font-family:inherit;white-space:nowrap}'
    + '.se-tab.on{background:#0b4f3f;color:#fff;border-color:#0b4f3f}'
    + 'body.gm-textmode #app *:hover{outline:1.5px dashed #c9a961!important;outline-offset:2px;cursor:text}'
    + 'body.gm-textmode #gm-a2hs,body.gm-textmode #gm-rate,body.gm-textmode .gm-update{display:none!important}'
    + 'body.gm-textmode{padding-bottom:84px}';
  document.head.appendChild(st);
})();
try { if (sessionStorage.getItem('gm_edit') === '1') { SE.edit = true; seEditBar(); } } catch (e) { }
(async () => {
  try {
    if (SE.edit) { const s = await ownerSession(); SE.verified = !!s; if (!s) { SE.edit = false; sessionStorage.removeItem('gm_edit'); seEditBar(); } else { seEditBar(); seApplyPage((location.hash.replace(/^#\/?/, '').split('/')[0]) || 'home'); } }
  } catch (e) { }
})();

/* owner order stat cards (display only) */
(() => {
  let busy = false;
  const cards = [['إجمالي الطلبات','#fff','all'],['جديدة','#fff','جديد'],['بانتظار الإيصال','#fff','بانتظار إيصال الدفع'],['مدفوعة','#fff','اتدفع'],['قيد التنفيذ','#fff','قيد التنفيذ'],['منتهية','#fff','خلص'],['ملغاة','#fff','ملغي'],['تحتاج قرارك','#fff','needs'],['غير مدفوعة','#fff','unpaid']];
  async function inject() {
    try {
      if (busy || document.querySelector('.dstats') || !document.querySelector('#dashq')) return;
      busy = true;
      const { data, error } = await sb.from('orders').select('*').order('created_at', { ascending: false });
      if (error || !data) { busy = false; return; }
      let rows = data.filter(o => { try { return !isAgentReg(o); } catch (e) { return true; } });
      try { rows = rows.map(o => orderForDisplay(o)); } catch (e) {}
      const cnt = { all: rows.length, needs: 0, unpaid: 0 };
      DASH_ST.forEach(s => cnt[s] = 0);
      rows.forEach(o => {
        const s = dashStatus(o); if (cnt[s] != null) cnt[s]++;
        try { if (dashNeeds(o)) cnt.needs++; } catch (e) {}
        try { if (dashUnpaid(o)) cnt.unpaid++; } catch (e) {}
      });
      const chips = document.querySelector('.chips');
      if (!chips || document.querySelector('.dstats')) { busy = false; return; }
      const div = document.createElement('div');
      div.className = 'dstats';
      div.innerHTML = '<style>.dstats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}@media(min-width:700px){.dstats{grid-template-columns:repeat(9,1fr)}}.dstat{background:#fff;border:1px solid #1565C0;border-radius:10px;color:#1565C0;padding:6px 4px;font:inherit;cursor:pointer;text-align:center}.dstat b{display:block;font-size:16px;line-height:1.2}.dstat span{font-size:11px}</style>'
        + cards.map(c => '<button type="button" class="dstat" data-k="' + c[2] + '" style="background:' + c[1] + '"><b>' + (cnt[c[2]] || 0) + '</b><span>' + c[0] + '</span></button>').join('');
      div.addEventListener('click', e => {
        const b = e.target.closest('.dstat'); if (!b) return;
        const k = b.dataset.k;
        if (k === 'needs' || k === 'unpaid') {
          const txt = k === 'needs' ? 'تحتاج قرارك' : 'طلبات غير مدفوعة';
          const el = [...document.querySelectorAll('.dtitle,h2,h3')].find(x => x.textContent.trim().startsWith(txt));
          if (el) el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        const chip = document.querySelector('[data-dashf="' + k + '"]');
        if (chip) chip.click();
      });
      chips.parentNode.insertBefore(div, chips);
      busy = false;
    } catch (e) { busy = false; }
  }
  setInterval(inject, 1200);
  document.addEventListener('hashchange', () => setTimeout(inject, 400));
  inject();
})();

/* document gate: no next step until this service's documents are fully uploaded and checked */ (() => { function complete(f){ if (window.__gmChecking) return false; try { if (f.id === 'finv') return !!draft.files.passport; if (f.id === 'feu') return !!draft.files.eupass; if (f.id === 'fexh') return !!draft.files.exhpass; if (f.id === 'f2') { const p = productFor(draft.kind, draft.en); const eff = d => d[0] === 'salary' ? ['gov','private','business'].includes(draft.data.emptype) : d[0] === 'student' ? draft.data.emptype === 'student' : d[2]; return p.docs.filter(eff).every(d => !!draft.files[d[0]]); } } catch (e) {} return true; } function tick(){ document.querySelectorAll('#finv,#feu,#fexh,#f2').forEach(f => { const btn = f.querySelector('#send') || f.querySelector('button[type="submit"]'); if (!btn) return; const ok = complete(f); if (!/جارٍ|…/.test(btn.textContent || '')) { btn.disabled = !ok; btn.style.opacity = ok ? '' : '0.55'; btn.title = ok ? '' : (typeof LANG !== 'undefined' && LANG === 'en' ? 'Upload all required documents first' : 'ارفع جميع المستندات المطلوبة أولًا'); } let note = f.querySelector('#gm-docgate'); if (!ok && !note) { note = document.createElement('div'); note.id = 'gm-docgate'; note.className = 'note'; btn.parentNode.insertBefore(note, btn); } if (note) { note.style.display = ok ? 'none' : ''; note.textContent = (typeof LANG !== 'undefined' && LANG === 'en') ? 'Upload all documents for this service in full to proceed to the next step.' : 'ارفع جميع مستندات هذه الخدمة كاملة للانتقال إلى الخطوة التالية.'; } }); } setInterval(tick, 400); document.addEventListener('change', () => setTimeout(tick, 50)); tick(); })(); /* owner required-documents review (display + review state in applicant._dash.docs) */
(() => {
  const ENR = (typeof LANG !== 'undefined' && LANG === 'en'); const REQ_ALL = [['passport',ENR?'Passport photo':'صورة جواز السفر',/passport|جواز/i],['bank',ENR?'Bank statement':'كشف حساب بنكي',/bank|حساب بنكي|كشف/i],['photo',ENR?'Personal photo':'صورة شخصية',/photo|شخصية/i],['work',ENR?'Proof of employment':'إثبات عمل',/work|employment|إثبات عمل|وظيفة/i],['receipt',ENR?'Payment receipt':'إيصال الدفع',/receipt|إيصال/i]]; const reqFor = o => { const vk = String(o.visa_kind || ''); const tx = String(o.destination_ar || '') + ' ' + String(o.destination_en || '') + ' ' + String((o.applicant || {}).product_title || ''); const isInv = vk === 'inv' || /دعوة ألبانيا|Albania[^]*invitation|invitation[^]*Albania/i.test(tx); const isExh = vk === 'exh_inv' || vk === 'eu_appt' || /دعوة[^]*(معرض|مؤتمر)|exhibition|conference invitation|حجز مواعيد|appointment/i.test(tx); if (isInv) return REQ_ALL.filter(r => r[0] === 'passport' || r[0] === 'receipt'); if (isExh) return REQ_ALL.filter(r => r[0] === 'passport' || r[0] === 'receipt'); const det = (typeof DETAILS !== 'undefined' && DETAILS[o.destination_en]) || null; if (det && Array.isArray(det.form) && det.form.length) { const rows = det.form.filter(d => d[2]).map(d => [d[0], ENR ? (d[3] || d[1]) : d[1], new RegExp(String(d[0]).replace(/[^a-z0-9_-]/gi, ''), 'i')]); rows.push(REQ_ALL[4]); return rows; } return REQ_ALL; }; /* invitations/appointments: passport (+receipt) only; country visas: that country's required documents only, complete before the order can proceed */
  const LBL = ENR ? { missing:'Not uploaded', pending:'Uploaded, awaiting review', accepted:'Accepted', rejected:'Rejected' } : { missing:'لم تُرفع', pending:'مرفوعة بانتظار المراجعة', accepted:'مقبولة', rejected:'مرفوضة' };
  let busy = false;
  async function inject() {
    try {
      const m = location.hash.match(/owner\/order\/([^/?#]+)/);
      if (!m || busy || document.querySelector('.docrev')) return;
      const screen = document.querySelector('.screen[data-id]');
      if (!screen) return;
      busy = true;
      const id = decodeURIComponent(m[1]);
      const { data: o, error } = await sb.from('orders').select('*').eq('id', id).single();
      if (error || !o || document.querySelector('.docrev')) { busy = false; return; }
      const docs = (Array.isArray(o.docs) ? o.docs : []).filter(d => d && d.path).slice();
      if (o.receipt_path && !docs.some(d => d.path === o.receipt_path)) docs.push({ name: 'إيصال الدفع', path: o.receipt_path });
      const review = ((o.applicant || {})._dash || {}).docs || {};
      const rows = [];
      for (const [key, label, re] of reqFor(o)) {
        const doc = docs.find(d => re.test(String(d.name || '') + ' ' + String(d.path || '')));
        const rv = review[key] || {};
        const st = doc ? (rv.status || 'pending') : 'missing';
        let warn = '';
        if (doc) {
          const ext = (String(doc.path).split('.').pop() || '').toLowerCase();
          if (!['pdf','jpg','jpeg','png','webp'].includes(ext)) warn = 'تنبيه: نوع الملف غير معتاد (' + ext + ')، تحقق منه قبل القبول.';
          if (/screenshot|screen|لقطة/i.test(String(doc.name || '') + ' ' + String(doc.path || ''))) warn = 'تنبيه: يبدو الملف لقطة شاشة وليس مستندًا، تحقق منه قبل القبول.';
        }
        let url = null;
        if (doc) { try { url = await signed(doc.path); } catch (e) {} }
        rows.push({ key, label, doc, st, note: rv.note || '', warn, url });
      }
      const notAccepted = rows.filter(r => r.st !== 'accepted');
      const div = document.createElement('div');
      div.className = 'card docrev';
      div.innerHTML = '<b>' + (ENR ? 'Required documents review' : 'مراجعة الأوراق المطلوبة') + '</b>' + (((o.applicant || {}).travel_from && reqFor(o).length <= 2) ? '<div class="muted" style="margin-top:8px"><b>' + (ENR ? 'Travel date' : 'موعد السفر') + '</b> — ' + esc(o.applicant.travel_from) + '</div>' : '')
        + (notAccepted.length ? '<div class="note red" style="margin-top:8px">' + (ENR ? 'Note: this order does not move to in-progress before all required documents for this service are accepted and payment is confirmed. Not yet accepted: ' : 'تنبيه: لا ينتقل الطلب إلى مرحلة قيد التنفيذ قبل قبول جميع أوراق هذه الخدمة وتأكيد الدفع. غير المقبولة حتى الآن: ') + notAccepted.map(r => r.label).join(ENR ? ', ' : '، ') + '.</div>' : '<div class="note" style="margin-top:8px">' + (ENR ? 'All required documents for this service are accepted.' : 'جميع أوراق هذه الخدمة مقبولة.') + '</div>')
        + rows.map(r => '<div style="margin-top:10px;border-top:1px solid #e3ece6;padding-top:8px"><b>' + r.label + '</b> — ' + LBL[r.st]
          + (r.doc ? '<div class="muted">الملف: ' + esc(r.doc.name || r.doc.path) + '</div>' : '')
          + (r.warn ? '<div class="note red">' + r.warn + '</div>' : '')
          + (r.note ? '<div class="muted">ملحوظة للعميل: ' + esc(r.note) + '</div>' : '')
          + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">'
          + (r.url ? '<a class="ghost" target="_blank" rel="noopener" href="' + r.url + '">فتح الورقة</a>' : '')
          + (r.doc ? '<button class="sbtn" data-docrev="accepted" data-k="' + r.key + '">مقبولة</button><button class="ghost" style="color:#C62828;border-color:#C62828" data-docrev="rejected" data-k="' + r.key + '">مرفوضة</button>' : '')
          + '</div></div>').join('');
      div.addEventListener('click', async e => {
        const b = e.target.closest('[data-docrev]'); if (!b) return;
        const status = b.dataset.docrev, key = b.dataset.k;
        let note = '';
        if (status === 'rejected') {
          note = window.prompt('سبب الرفض وملحوظة للعميل (مثال: الصورة غير واضحة، أو هذا لقطة شاشة وليس مستندًا، أعد الرفع بصورة واضحة أو PDF)', '');
          if (note === null) return; if (!String(note).trim()) { window.alert('اكتب سبب الرفض أولًا، حتى يصل إلى العميل بالبريد الإلكتروني.'); return; }
        }
        b.disabled = true;
        try {
          const { data: row, error: e1 } = await sb.from('orders').select('applicant').eq('id', id).single();
          if (e1) throw e1;
          const ap = Object.assign({}, row.applicant || {});
          ap._dash = Object.assign({}, ap._dash || {});
          ap._dash.docs = Object.assign({}, ap._dash.docs || {}, { [key]: { status, note: String(note || '').trim(), at: new Date().toISOString() } });
          const { error: e2 } = await sb.from('orders').update({ applicant: ap, updated_at: new Date().toISOString() }).eq('id', id);
          if (e2) throw e2;
          if (status === 'rejected') { try { const rowD = rows.find(r => r.key === key) || {}; const { data: mailD, error: mailE } = await sb.functions.invoke('notify-order', { body: { event: 'doc_rejected', order_id: id, doc_key: key, doc_label: rowD.label || key, note: String(note || '').trim() } }); if (mailE || !mailD || mailD.sent !== true) window.alert('حُفظ رفض الورقة، لكن تعذر إرسال البريد الإلكتروني إلى العميل' + (mailD && mailD.skipped ? ' (' + mailD.skipped + ')' : '') + '.'); else window.alert('حُفظ رفض الورقة، وأُرسل البريد الإلكتروني إلى العميل.'); } catch (mailErr) { window.alert('حُفظ رفض الورقة، لكن تعذر إرسال البريد الإلكتروني إلى العميل.'); } } div.remove(); busy = false; inject();
        } catch (err) { b.disabled = false; window.alert('تعذر حفظ المراجعة: ' + (err.message || err)); }
      });
      screen.insertBefore(div, screen.firstChild);
      busy = false;
    } catch (e) { busy = false; }
  }
  setInterval(inject, 1200);
  document.addEventListener('hashchange', () => setTimeout(inject, 400));
  inject();
})();

/* Priority-11 country documents review 2026-12-24: verified additions only; Nicaragua and Cuba left untouched (official sites unverified). No prices changed. */
;(function(){try{if(typeof DETAILS!=='object'||!DETAILS)return;var SAL=['salary','تعريف راتب أو إثبات وظيفة أو HR letter أو سجل تجاري وبطاقة ضريبية',true,'Salary certificate or proof of employment or HR letter or commercial register and tax card'];var PP=['passport','صورة الجواز (صفحة البيانات)',true,'Passport bio page copy'];var PH=['photo','صورة شخصية حديثة بخلفية بيضاء',true,'Recent photo on a white background'];var BK=['bank','كشف حساب بنكي',true,'Bank statement'];function set(k,docs,docs_en,form,note,noteEn){var b=DETAILS[k]||{};DETAILS[k]=Object.assign({},b,{docs:docs,docs_en:docs_en,form:form});if(note){DETAILS[k].note=note;DETAILS[k].noteEn=noteEn;DETAILS[k].cond_ar=note;DETAILS[k].cond_en=noteEn;}}
set('Bahamas',['صورة جواز السفر (صفحة البيانات)','صورة شخصية حديثة بخلفية بيضاء','كشف حساب بنكي يثبت القدرة على تغطية تكاليف الرحلة','خطاب من جهة العمل','تقرير/شهادة شرطة (حسن سير وسلوك)','تأشيرات سابقة إن وجدت','شهادات الأطفال والأبوستيل عند الانطباق'],['Passport bio page copy','Recent photo on a white background','Bank statement showing you can cover the trip costs','Employment letter','Police report / certificate of good conduct','Previous visas, if any','Children certificates and apostille where applicable'],[PP,PH,BK,SAL,['police','تقرير/شهادة شرطة',true,'Police report / certificate'],['prevvisas','تأشيرات سابقة إن وجدت',false,'Previous visas, if any'],['children','شهادات الأطفال والأبوستيل عند الانطباق',false,'Children certificates and apostille where applicable']]);
set('Australia',['صورة جواز السفر (صفحة البيانات)','مستند هوية','إثبات أموال مفصّل لآخر 3 أشهر','خطط الزيارة ومسار الرحلة','أسباب العودة وروابطك ببلد الإقامة','نماذج إضافية لمن هم تحت 18 سنة عند الانطباق','ترجمات معتمدة للمستندات غير الإنجليزية'],['Passport bio page copy','Identity document','Detailed evidence of funds for the last 3 months','Reasons to return and ties to your home country','Additional forms for applicants under 18, where applicable','Certified translations of non-English documents'],[PP,['identity','مستند هوية',true,'Identity document'],['bank','إثبات أموال مفصّل لآخر 3 أشهر',true,'Detailed evidence of funds for the last 3 months'],['ties','أسباب العودة وروابطك ببلد الإقامة',true,'Reasons to return and home-country ties'],['minor','نماذج تحت 18 سنة عند الانطباق',false,'Under-18 forms where applicable'],['translation','ترجمات معتمدة عند الحاجة',false,'Certified translations where needed']]);
set('Kazakhstan',['جواز سفر سليم لا ينتهي قبل 3 أشهر على الأقل من انتهاء التأشيرة المطلوبة، وبه صفحتان فارغتان على الأقل','دعوة كازاخية معتمدة برقمها — إلزامية','الدخول عبر مطاري أستانا أو ألماتي فقط'],['Valid passport expiring at least 3 months after the requested visa ends, with at least two blank pages','Approved Kazakh invitation with its number — mandatory','Entry through Astana or Almaty airports only'],[PP,['invite','الدعوة الكازاخية المعتمدة برقمها',true,'Approved Kazakh invitation with its number']],'لا تصدر التأشيرة إلا بدعوة كازاخية معتمدة برقمها، والدخول عبر مطاري أستانا أو ألماتي فقط.','The visa is issued only with an approved Kazakh invitation bearing its number, and entry is through Astana or Almaty airports only.');
set('Sri Lanka',['جواز سفر ساري 6 أشهر على الأقل من تاريخ الوصول','أموال كافية لتغطية نفقات الإقامة'],['Passport valid for at least 6 months from arrival','Sufficient funds to cover the stay'],[PP,BK],'السوريون يتقدمون عبر كفيل، وليس عبر ETA عادية.','Syrian nationals apply through a sponsor, not through a normal ETA.');
set('South Korea',['صورة جواز السفر (صفحة البيانات)','صورة شخصية حديثة بخلفية بيضاء','كشف حساب بنكي — إلزامي للسوري والسوداني','إقامة قانونية سارية عند التقديم من خارج بلد الجنسية'],['Passport bio page copy','Recent photo on a white background','Bank statement — mandatory','Valid legal residence when applying outside your country of citizenship'],[PP,PH,BK,['residence','إقامة قانونية عند التقديم من خارج بلد الجنسية',false,'Legal residence when applying outside your country of citizenship']],'المتطلبات تختلف حسب القنصلية؛ كشف الحساب إلزامي للسوري والسوداني.','Requirements vary by consulate; a Bank statement — mandatory');
set('Suriname',['صورة جواز السفر (صفحة البيانات)','صورة شخصية حديثة بخلفية بيضاء','أموال كافية لتغطية نفقات الإقامة'],['Passport bio page copy','Recent photo on a white background','Sufficient funds to cover the stay'],[PP,PH,BK]);
set('New Zealand',['صورة جواز السفر (صفحة البيانات)','صورة شخصية حديثة','أموال لا تقل عن NZD 1,000 شهريًا، أو NZD 400 شهريًا مع إقامة مدفوعة مسبقًا','شهادة شرطة وفحص طبي إن طُلبا','مستندات المعالين أو الكفالة عند الانطباق','ترجمات معتمدة للمستندات غير الإنجليزية'],['Passport bio page copy','Recent personal photograph','Funds of at least NZD 1,000 per month, or NZD 400 per month with prepaid accommodation','Police certificate and medical examination if requested','Dependent or sponsorship documents where applicable','Certified translations of non-English documents'],[PP,PH,['bank','إثبات الأموال (NZD 1,000 شهريًا أو 400 مع إقامة مدفوعة)',true,'Evidence of funds (NZD 1,000/month or 400 with prepaid accommodation)'],['police','شهادة شرطة/فحص طبي إن طُلبا',false,'Police certificate / medical if requested'],['dependents','مستندات المعالين أو الكفالة عند الانطباق',false,'Dependent or sponsorship documents where applicable'],['translation','ترجمات معتمدة عند الحاجة',false,'Certified translations where needed']],'يُرجى مراجعة قيد الستة أشهر المطبق على حالتك قبل التقديم.','Please check the six-month restriction applying to your case before applying.');
set('Tajikistan',['جواز سفر ساري 6 أشهر على الأقل','صورة شخصية حديثة بخلفية بيضاء','متطلبات إضافية حسب الجنسية عند الانطباق','تصريح GBAO عند زيارة منطقة غورنو-باداخشان'],['Passport valid for at least 6 months','Recent photo on a white background','Additional requirements by nationality where applicable','GBAO permit when visiting the Gorno-Badakhshan region'],[PP,PH,['extra','متطلبات إضافية حسب الجنسية عند الانطباق',false,'Additional requirements by nationality where applicable'],['gbao','تصريح GBAO عند الانطباق',false,'GBAO permit where applicable']],'المتطلبات تختلف حسب الجنسية، وتصريح GBAO لازم عند زيارة غورنو-باداخشان.','Requirements vary by nationality, and a GBAO permit is required for Gorno-Badakhshan.');
set('Uzbekistan',['صورة شخصية بمواصفات ICAO DOC9303','نسخة واضحة من صفحة بيانات جواز السفر بحجم لا يزيد عن 500 كيلوبايت'],['Personal photo to ICAO DOC9303 specifications','Clear copy of the passport bio page, no larger than 500 KB'],[PP,PH]);
}catch(e){}})();

/* Re-apply priority-11 docs after legacy e-visa batches re-run on render. */
;(function(){try{var K=['Bahamas','Australia','Kazakhstan','Sri Lanka','South Korea','Suriname','New Zealand','Tajikistan','Uzbekistan'];var S={};K.forEach(function(k){if(DETAILS[k])S[k]=JSON.parse(JSON.stringify({docs:DETAILS[k].docs,docs_en:DETAILS[k].docs_en,form:DETAILS[k].form,note:DETAILS[k].note,noteEn:DETAILS[k].noteEn,cond_ar:DETAILS[k].cond_ar,cond_en:DETAILS[k].cond_en}));});function re(){K.forEach(function(k){if(S[k])DETAILS[k]=Object.assign({},DETAILS[k]||{},JSON.parse(JSON.stringify(S[k])));});}if(typeof applyEvisaBatch2==='function'){var _p=applyEvisaBatch2;applyEvisaBatch2=function(){var r=_p.apply(this,arguments);re();return r;};}re();}catch(e){}})();

/* Owner 2026-12-24: Back/Next pair in apply steps; visa-list dedupe for every nationality; Saudi Arabia in e-visas at EGP 17,000 incl. visa + barcode, docs passport photo + personal photo + travel date only; Brazil with Montenegro and Schengen, embassy-visa text. */
;(function(){try{
var SA='Saudi Arabia';
var saPrice=function(){return LANG==='en'?'EGP 17,000 including the visa + barcode':'17,000 جنيه شامل التأشيرة + الباركود';};
var saDocs=function(){try{RETAIL_EGP[SA]=17000;DETAILS[SA]=Object.assign({},DETAILS[SA]||{},{docs:['صورة الجواز','الصورة الشخصية','موعد السفر'],docs_en:['Passport photo','Personal photo','Travel date'],form:[['passport','صورة الجواز',true,'Passport photo'],['photo','الصورة الشخصية',true,'Personal photo']]});}catch(e){}};
saDocs();
var _pf=productFor;productFor=function(kind,en){saDocs();var p=_pf.apply(this,arguments);if(en===SA){p.ptext=saPrice();p.usd=null;p.egp=null;p.docs=DETAILS[SA].form;}return p;};
var _va=vApply;vApply=function(kind,en){saDocs();var html=_va.apply(this,arguments);try{
if(typeof html!=='string'||kind==='inv')return html;
if(en===SA){html=html.replace(/<label class="f"><span>هل لديك كشف حساب بنكي حديث؟<\/span>[\s\S]*?<\/label>/,'<input type="hidden" name="hasbank" value="yes">').replace(/<label class="f"><span>هل لديك إثبات عمل \/ تعريف راتب؟<\/span>[\s\S]*?<\/label>/,'<input type="hidden" name="haswork" value="yes">');html=html.replace(/(17,000 جنيه شامل التأشيرة \+ الباركود) · \$[\d,]+/,'$1');}
var back='<button class="ghost" type="button" data-backstep="1" style="flex:1;margin:0">'+(LANG==='en'?'Back':'الخلف')+'</button>';
var row=function(n){return '<div style="display:flex;gap:10px;direction:rtl">'+back+n+'</div>';};
if(html.indexOf('id="prev"')>-1){html=html.replace(/<button class="bigbtn" type="submit" id="send">([\s\S]*?)<\/button>\s*<button class="ghost" type="button" id="prev"[^>]*>[\s\S]*?<\/button>/,function(m,label){return row('<button class="bigbtn" type="submit" id="send" style="flex:2;margin:0">'+(LANG==='en'?'Submit the application and proceed to payment':label)+'</button>');});}
else{html=html.replace(/<button class="bigbtn" type="submit">([\s\S]*?)<\/button>/,function(){return row('<button class="bigbtn" type="submit" style="flex:2;margin:0">'+(LANG==='en'?'Next':'التالي')+'</button>');});}
}catch(e){}return html;};
var _vd=vDest;vDest=function(en){saDocs();var html=_vd.apply(this,arguments);try{
if(typeof html!=='string')return html;
if(en==='Brazil'){var txt=LANG==='en'?'Embassy visa required':'مطلوب تأشيرة من السفارة';html=html.split('تتطلب تأشيرة').join('مطلوب تأشيرة من السفارة');if(html.indexOf(txt)===-1)html=html.replace('</h2>','</h2><div class="muted" style="font-weight:700;margin-top:4px">'+txt+'</div>');}
if(en===SA){var doc=new DOMParser().parseFromString(html,'text/html');var heads=doc.querySelectorAll('.sec-title,b,h2,h3');heads.forEach(function(h){if(/Required documents|المستندات المطلوبة/.test(h.textContent)){var ul=h.parentElement?h.parentElement.querySelector('ul'):null;if(ul)ul.innerHTML=(LANG==='en'?['Passport photo','Personal photo','Travel date']:['صورة الجواز','الصورة الشخصية','موعد السفر']).map(function(x){return '<li>'+x+'</li>';}).join('');}});
var pb=doc.querySelector('.pricebox');if(pb){var sp=pb.querySelector('span');if(sp)sp.textContent=LANG==='en'?'Price':'السعر';var b=pb.querySelector('b');if(b)b.textContent=saPrice();pb.querySelectorAll('.fxn').forEach(function(x){x.remove();});}
if(!doc.querySelector('a[href="#/apply/dest/Saudi%20Arabia"]')){var a=doc.createElement('a');a.className='bigbtn';a.href='#/apply/dest/Saudi%20Arabia';a.style.cssText='display:block;text-align:center;margin-top:12px';a.textContent=LANG==='en'?'Apply now':'قدم الآن';var hero=doc.querySelector('.dest-hero');if(hero&&hero.parentElement)hero.parentElement.insertBefore(a,hero.nextSibling);}
html=doc.body.innerHTML;}
}catch(e){}return html;};
var _vv=vVisas;vVisas=function(){saDocs();var html=_vv.apply(this,arguments);try{
var doc=new DOMParser().parseFromString(html,'text/html');var screen=doc.querySelector('.screen');if(!screen)return html;
var groups=[].slice.call(screen.querySelectorAll('.items'));if(groups.length<2)return html;
var evisa=groups[0],req=groups[groups.length-1];
var rows=function(g){return [].slice.call(g.children);};
var rowEn=function(r){var a=r.querySelector('a[href]');if(!a)return '';var h=a.getAttribute('href')||'';if(h==='#/albania')return 'Albania';var m=h.match(/^#\/dest\/(.+)$/);return m?decodeURIComponent(m[1]):'';};
var pinned=[].slice.call(screen.querySelectorAll(':scope > .card'));
var pinnedEn=function(c){var a=c.querySelector('a[href^="#/apply/dest/"]');if(a)return decodeURIComponent(a.getAttribute('href').slice(13));var t=c.textContent;if(/البرازيل|Brazil/.test(t))return 'Brazil';if(/البحرين|Bahrain/.test(t))return 'Bahrain';if(/قطر|Qatar/.test(t))return 'Qatar';if(/تركيا|Turkey/.test(t))return 'Turkey';if(/ألبانيا|Albania/.test(t))return 'Albania';return '';};
var hasRow=function(en){return rows(evisa).concat(rows(req)).some(function(r){return rowEn(r)===en;});};
pinned.forEach(function(c){var en=pinnedEn(c);if((en==='Montenegro'||en==='Brazil')&&hasRow(en))c.remove();});
var kept={};pinned.forEach(function(c){if(c.isConnected){var en=pinnedEn(c);if(en)kept[en]=1;}});
rows(req).forEach(function(r){if(rowEn(r)===SA)evisa.appendChild(r);});
rows(evisa).forEach(function(r){if(rowEn(r)==='Brazil')req.appendChild(r);});
var seen={};[evisa,req].forEach(function(g){rows(g).forEach(function(r){var en=rowEn(r);if(!en)return;if(kept[en]||seen[en])r.remove();else seen[en]=1;});});
var order=['Schengen','Montenegro','Brazil','Egypt'];rows(req).sort(function(x,y){var i=order.indexOf(rowEn(x)),j=order.indexOf(rowEn(y));return (i<0?9:i)-(j<0?9:j);}).forEach(function(r){req.appendChild(r);});
var applyLink=function(r,en){if(r.querySelector('a[href^="#/apply/"]'))return;var src=screen.querySelector('.items a[href^="#/apply/dest/"]');if(!src)return;var a=src.cloneNode(true);a.href='#/apply/dest/'+encodeURIComponent(en);r.appendChild(a);};
var priceDiv=function(r,txt){var info=r.querySelector('.info');if(!info||info.textContent.indexOf(txt)>-1)return;var d=doc.createElement('div');d.style.cssText='font-size:11.5px;font-weight:800;color:#0B4F3F;margin-top:2px';d.textContent=txt;info.appendChild(d);};
rows(evisa).concat(rows(req)).forEach(function(r){var en=rowEn(r);
if(en===SA){priceDiv(r,saPrice());applyLink(r,SA);var notes=r.querySelectorAll('div');notes.forEach(function(n){if(n.children.length===0&&n.textContent.length>40)n.textContent=LANG==='en'?'Documents: passport photo, personal photo and travel month only.':'المستندات: صورة الجواز والصورة الشخصية وشهر السفر فقط.';});}
if(en==='Brazil'){var t=LANG==='en'?'Embassy visa required':'مطلوب تأشيرة من السفارة';r.querySelectorAll('div').forEach(function(n){if(n.children.length===0){n.textContent=n.textContent.split('تتطلب تأشيرة').join('مطلوب تأشيرة من السفارة').replace('تأشيرة من السفارة','مطلوب تأشيرة من السفارة').replace('Visa from the embassy','Embassy visa required');}});if(r.textContent.indexOf(t)===-1){var d=doc.createElement('div');d.style.cssText='flex:1 0 100%;font-size:11px;font-weight:700;color:#0B4F3F;margin-top:3px';d.textContent=t;r.appendChild(d);}applyLink(r,'Brazil');}
if(en==='Montenegro'){priceDiv(r,LANG==='en'?'EUR 300':'300 يورو');applyLink(r,'Montenegro');}});
var titles=[].slice.call(screen.querySelectorAll(':scope > .sec-title'));
var total=rows(evisa).length+rows(req).length+Object.keys(kept).length;
if(titles[0])titles[0].textContent=titles[0].textContent.replace(/^\d+/,String(total));
var gt=titles.filter(function(x){return x.querySelector('span');});
if(gt[0]){var s=gt[0].querySelectorAll('span');if(s[1])s[1].textContent=String(rows(evisa).length);}
if(gt[1]){var s2=gt[1].querySelectorAll('span');if(s2[0])s2[0].textContent=LANG==='en'?'Embassy visa required':'مطلوب تأشيرة من السفارة';if(s2[1])s2[1].textContent=String(rows(req).length);}
return doc.body.innerHTML;
}catch(e){}return html;};
}catch(e){}})();

/* Saudi price also shows its USD equivalent at the site exchange rate. */
;(function(){try{var SA='Saudi Arabia';var _pf2=productFor;productFor=function(kind,en){var p=_pf2.apply(this,arguments);if(en===SA)p.egp=17000;return p;};
var _vd2=vDest;vDest=function(en){var html=_vd2.apply(this,arguments);try{if(en===SA&&typeof html==='string'&&html.indexOf('17,000')>-1){var doc=new DOMParser().parseFromString(html,'text/html');var pb=doc.querySelector('.pricebox');if(pb&&!pb.querySelector('.gm-usd-eq')){var d=doc.createElement('div');d.className='gm-usd-eq';d.innerHTML=usdEq(17000);pb.appendChild(d);}html=doc.body.innerHTML;}}catch(e){}return html;};
var _vv2=vVisas;vVisas=function(){var html=_vv2.apply(this,arguments);try{var doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('.items > div').forEach(function(r){var a=r.querySelector('a[href]');if(a&&(a.getAttribute('href')||'')==='#/dest/Saudi%20Arabia'){var info=r.querySelector('.info');if(info&&!info.querySelector('.gm-usd-eq')){var d=doc.createElement('div');d.className='gm-usd-eq';d.innerHTML=usdEq(17000);info.appendChild(d);}}});html=doc.body.innerHTML;}catch(e){}return html;};
}catch(e){}})();

/* Colombia: no application-study fee receipt among required papers (Gomia pays it). Montenegro/Brazil only in the lower embassy section. */
;(function(){try{var bad=/إيصال سداد|رسم دراسة الطلب|رسوم دراسة الطلب|receipt of payment of the application study fee|application study fee receipt|study fee receipt/i;
var clean=function(){try{var d=DETAILS.Colombia;if(!d)return;['docs','docs_en'].forEach(function(k){if(Array.isArray(d[k]))d[k]=d[k].filter(function(x){return !bad.test(String(x));});});if(Array.isArray(d.form))d.form=d.form.filter(function(x){return !bad.test(String(x[1]||''))&&!bad.test(String(x[3]||''));});}catch(e){}};
clean();
var _pf3=productFor;productFor=function(kind,en){clean();var p=_pf3.apply(this,arguments);if(en==='Colombia'&&p.docs)p.docs=p.docs.filter(function(x){return !bad.test(String(x[1]||''))&&!bad.test(String(x[3]||''));});return p;};
var _vd3=vDest;vDest=function(en){clean();var html=_vd3.apply(this,arguments);try{if(en==='Colombia'&&typeof html==='string'){var doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('li').forEach(function(li){if(bad.test(li.textContent))li.remove();});html=doc.body.innerHTML;}}catch(e){}return html;};
var _vv3=vVisas;vVisas=function(){var html=_vv3.apply(this,arguments);try{var doc=new DOMParser().parseFromString(html,'text/html');var screen=doc.querySelector('.screen');if(!screen)return html;var groups=screen.querySelectorAll('.items');if(groups.length<2)return html;var req=groups[groups.length-1];var moved=false;[].slice.call(screen.querySelectorAll(':scope > .card')).forEach(function(c){var a=c.querySelector('a[href^="#/apply/dest/"]');var en=a?decodeURIComponent(a.getAttribute('href').slice(13)):'';if(en==='Montenegro'||/البرازيل|Brazil/.test(c.textContent)){req.appendChild(c);moved=true;}});if(moved){var titles=[].slice.call(screen.querySelectorAll(':scope > .sec-title')).filter(function(x){return x.querySelector('span');});if(titles[1]){var s=titles[1].querySelectorAll('span');if(s[1])s[1].textContent=String(req.children.length);}}html=doc.body.innerHTML;}catch(e){}return html;};
}catch(e){}})();

/* Saudi (and Montenegro/Brazil) apply button sits in the same row, aligned like the other visa rows. */
;(function(){try{var _vv4=vVisas;vVisas=function(){var html=_vv4.apply(this,arguments);try{var doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('.items > div').forEach(function(r){var a=r.querySelector('a[href^="#/apply/"]');if(!a)return;var first=r.querySelector('a[href]');if(first&&first!==a&&a.previousElementSibling!==first)r.insertBefore(a,first.nextSibling);});html=doc.body.innerHTML;}catch(e){}return html;};}catch(e){}})();

/* Saudi form: no job, bank statement or commercial register. Nationality, month and travel date, then straight to uploading personal photo + passport only. */
;(function(){try{var SA='Saudi Arabia';var _va2=vApply;vApply=function(kind,en){var html=_va2.apply(this,arguments);try{if(en!==SA||typeof html!=='string')return html;var doc=new DOMParser().parseFromString(html,'text/html');var f=doc.querySelector('#f0');if(f){f.querySelectorAll('label').forEach(function(l){if(/الوظيفة|كشف حساب|إثبات عمل|سجل تجاري/.test(l.textContent))l.remove();});var en2=LANG==='en';var extra='<label class="f"><span>'+(en2?'Full name *':'الاسم الكامل *')+'</span><input class="in" name="name" required value="'+esc(draft.data.name||'')+'"></label><label class="f"><span>'+(en2?'Contact number (calls and WhatsApp) *':'رقم التواصل (اتصال واتساب) *')+'</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" value="'+esc(draft.data.phone||'')+'"></label><label class="f"><span>'+(en2?'Email *':'البريد الإلكتروني *')+'</span><input class="in ltr" name="email" type="email" required value="'+esc(draft.data.email||'')+'"></label><label class="f"><span>'+(en2?'Month *':'الشهر *')+'</span><input class="in ltr" name="travel_month" type="month" required value="'+esc(draft.data.travel_month||'')+'"></label>';var btn=f.querySelector('div[style*="display:flex"]');if(btn)btn.insertAdjacentHTML('beforebegin',extra);var note=f.querySelector('.note');if(note)note.textContent=en2?'Required documents only: personal photo and passport photo.':'المستندات المطلوبة فقط: الصورة الشخصية وصورة الجواز.';html=doc.body.innerHTML;}}catch(e){}return html;};
document.addEventListener('submit',function(e){try{if(e.target.id==='f0'&&draft.en===SA){e.preventDefault();e.stopImmediatePropagation();var fd=Object.fromEntries(new FormData(e.target));if((fd.phone||'').replace(/\D/g,'').length<8){toast(LANG==='en'?'Invalid mobile number':'رقم الموبايل غير صحيح');return;}Object.assign(draft.data,fd);draft.data.notready='';state.nat=fd.nationality;draft.step=2;route();}}catch(err){}},true);
document.addEventListener('click',function(e){try{var t=e.target.closest('[data-backstep],#prev');if(t&&draft.en===SA&&draft.step===2&&/apply/.test(location.hash)){e.preventDefault();e.stopImmediatePropagation();draft.step=0;route();}}catch(err){}},true);
}catch(e){}})();

/* General rule: destinations whose required documents are only passport photo + personal photo skip job/bank/work-proof; nationality + travel month/year, then straight to document upload. Others unchanged. */
;(function(){try{var simple=function(kind,en){try{if(kind!=='dest'||!en)return false;var p=productFor(kind,en);var ks=(p.docs||[]).map(function(d){return d[0];}).sort().join(',');return ks==='passport,photo';}catch(e){return false;}};
var _va3=vApply;vApply=function(kind,en){var html=_va3.apply(this,arguments);try{if(!simple(kind,en)||typeof html!=='string')return html;var doc=new DOMParser().parseFromString(html,'text/html');var f=doc.querySelector('#f0');if(f){f.querySelectorAll('label').forEach(function(l){if(/الوظيفة|كشف حساب|إثبات عمل|سجل تجاري/.test(l.textContent))l.remove();});var en2=LANG==='en';f.querySelectorAll('label span').forEach(function(s){if(s.textContent.trim()==='الشهر *')s.textContent='الشهر والسنة *';if(s.textContent.trim()==='Month *')s.textContent='Month and year *';});if(!f.querySelector('[name="travel_month"]')){var extra='<label class="f"><span>'+(en2?'Full name *':'الاسم الكامل *')+'</span><input class="in" name="name" required value="'+esc(draft.data.name||'')+'"></label><label class="f"><span>'+(en2?'Contact number (calls and WhatsApp) *':'رقم التواصل (اتصال واتساب) *')+'</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" value="'+esc(draft.data.phone||'')+'"></label><label class="f"><span>'+(en2?'Email *':'البريد الإلكتروني *')+'</span><input class="in ltr" name="email" type="email" required value="'+esc(draft.data.email||'')+'"></label><label class="f"><span>'+(en2?'Month and year *':'الشهر والسنة *')+'</span><input class="in ltr" name="travel_month" type="month" required value="'+esc(draft.data.travel_month||'')+'"></label>';var btn=f.querySelector('div[style*="display:flex"]');if(btn)btn.insertAdjacentHTML('beforebegin',extra);}var note=f.querySelector('.note');if(note)note.textContent=en2?'Required documents only: personal photo and passport photo.':'المستندات المطلوبة فقط: الصورة الشخصية وصورة الجواز.';html=doc.body.innerHTML;}}catch(e){}return html;};
document.addEventListener('submit',function(e){try{if(e.target.id==='f0'&&simple(draft.kind,draft.en)){e.preventDefault();e.stopImmediatePropagation();var fd=Object.fromEntries(new FormData(e.target));if((fd.phone||'').replace(/\D/g,'').length<8){toast(LANG==='en'?'Invalid mobile number':'رقم الموبايل غير صحيح');return;}Object.assign(draft.data,fd);draft.data.notready='';state.nat=fd.nationality;draft.step=2;route();}}catch(err){}},true);
document.addEventListener('click',function(e){try{var t=e.target.closest('[data-backstep],#prev');if(t&&simple(draft.kind,draft.en)&&draft.step===2&&/apply/.test(location.hash)){e.preventDefault();e.stopImmediatePropagation();draft.step=0;route();}}catch(err){}},true);
}catch(e){}})();

/* One travel month/year field only: the planned travel date month/year selects stay, the duplicate month/year input is removed in every apply form. */
;(function(){try{var _va4=vApply;vApply=function(kind,en){var html=_va4.apply(this,arguments);try{if(typeof html==='string'&&html.indexOf('travel_month')>-1){var doc=new DOMParser().parseFromString(html,'text/html');doc.querySelectorAll('[name="travel_month"]').forEach(function(i){var l=i.closest('label');if(l)l.remove();else i.remove();});html=doc.body.innerHTML;}}catch(e){}return html;};}catch(e){}})();

/* Simplified date picker, once only: year, then month below it, then the days of that month below.
   Visas (all countries): full day/month/year in one field; the duplicate month/year input is removed above.
   Albania invitation: month + year only, no country question. Exhibition/conference invitations
   (EU, Canada, Australia, others): country + search range from month to month (maximum). */
;(function(){try{
function fix(){try{document.querySelectorAll('.mmy:not([data-ymd])').forEach(function(w){
var inp=w.previousElementSibling;if(!inp||(inp.type!=='date'&&inp.type!=='month'))return;
var sels=w.querySelectorAll('select');if(sels.length<2)return;
w.setAttribute('data-ymd','1');
var form=inp.closest('form'),fid=form?form.id:'';
var en=document.documentElement.lang==='en';
var selM=sels[0],selY=sels[1];
w.style.display='flex';w.style.flexDirection='column';w.style.gap='8px';
selY.style.width='100%';selM.style.width='100%';
w.appendChild(selY);w.appendChild(selM);
var lab=inp.closest('label'),sp=lab?lab.querySelector('span'):null;
if(fid==='finv'){if(sp)sp.textContent=en?'Travel date *':'تاريخ السفر *';if(inp.closest('form')&&inp.closest('form').querySelector('select[name="travel_day"]'))return;}
if(fid==='fexh'){if(sp)sp.textContent=inp.name==='travel_to'?(en?'Up to which month at the latest? (maximum search range)':'لحد شهر كام كحد أقصى؟ (أقصى مدى للبحث)'):(en?'From which month do you want it? *':'عايزها من شهر كام؟ *');return;}
var selD=document.createElement('select');selD.className='in';selD.style.width='100%';selD.name='travel_day';selD.required=true;
selD.setAttribute('aria-label',en?'Day':'اليوم');
var initDay=inp.value?parseInt(inp.value.slice(8,10),10):0;
function days(){var y=+selY.value,m=+selM.value;
if(!y||!m){var curD=selD.value;selD.innerHTML='<option value="">'+(en?'Day':'اليوم')+'</option>';for(var dd=1;dd<=31;dd++)selD.innerHTML+='<option value="'+dd+'">'+dd+'</option>';if(curD)selD.value=curD;selD.style.display='';return;}
var n=new Date(y,m,0).getDate(),cur=+selD.value||initDay;
selD.innerHTML='<option value="">'+(en?'Day':'اليوم')+'</option>';
for(var d=1;d<=n;d++)selD.innerHTML+='<option value="'+d+'">'+d+'</option>';
if(cur&&cur<=n)selD.value=String(cur);
selD.style.display='';}
function sync(){days();
if(inp.type==='month'){inp.value=(selY.value&&selM.value)?selY.value+'-'+String(selM.value).padStart(2,'0'):'';}else if(selY.value&&selM.value&&selD.value){inp.value=selY.value+'-'+String(selM.value).padStart(2,'0')+'-'+String(selD.value).padStart(2,'0');}
else{inp.value='';}
inp.dispatchEvent(new Event('change',{bubbles:true}));}
selY.addEventListener('change',sync);selM.addEventListener('change',sync);selD.addEventListener('change',sync);
w.appendChild(selD);days();if(selD.value)sync();else inp.value='';
});}catch(e){}}
__gmWatch(fix);fix();
}catch(e){}})();

/* Check fixes: Saudi page docs/USD once for every nationality; clean English footer links;
   English file-picker buttons; no Arabic line in the English exhibition price. */
;(function(){try{
var FOOT={'/ar/albania-visa':'Albania visa guide','/ar/albania-visa-all-nationalities':'Albania visa for all nationalities','/ar/invitation-letter':'Albania invitation letter','/ar/albania-evisa-steps':'Albania e-visa steps','/ar/albania-visa-cost':'Albania visa cost and processing time','/ar/albania-visa-egypt':'Albania visa for Egyptians','/ar/albania-visa-saudi':'Albania visa from Saudi Arabia','/ar/albania-visa-uae':'Albania visa from the UAE','/ar/albania-visa-kuwait':'Albania visa from Kuwait','/ar/albania-visa-qatar':'Albania visa from Qatar','/ar/albania-visa-bahrain':'Albania visa for Bahrainis and Bahrain residents','/ar/albania-visa-oman':'Albania visa for Omanis and Oman residents','/ar/albania-visa-gulf-residents':'Albania visa for Gulf residents','/ar/albania-visa-morocco':'Albania visa for Moroccans','/ar/albania-visa-algeria':'Albania visa for Algerians','/ar/albania-visa-tunisia':'Albania visa for Tunisians','/ar/albania-visa-iraq':'Albania visa for Iraqis','/ar/albania-visa-lebanon':'Albania visa for Lebanese','/ar/albania-visa-sudan':'Albania visa for Sudanese','/ar/albania-visa-yemen':'Albania visa for Yemenis','/ar/albania-visa-syria':'Albania visa for Syrians','/ar/albania-visa-jordan':'Albania visa for Jordanians','/ar/albania-travel-iraq':'Travelling from Iraq to Albania','/ar/albania-travel-lebanon':'Travelling from Lebanon to Albania','/ar/albania-travel-saudi':'Travelling from Saudi Arabia to Albania','/ar/albania-travel-services':'Travel services in Albania','/ar/albania-travel-sudan':'Travelling from Sudan to Albania','/ar/albania-travel-syria':'Travelling from Syria to Albania','/ar/albania-travel-yemen':'Travelling from Yemen to Albania'};
function fix(){try{
var en=document.documentElement.lang==='en';
if(en){document.querySelectorAll('.site-index').forEach(function(sec,i){if(sec.getAttribute('data-enfoot'))return;sec.setAttribute('data-enfoot','1');sec.setAttribute('dir','ltr');var h=sec.querySelector('h2');if(h)h.textContent=['Visa pages','Detailed visa pages','Other pages'][i]||'Visa pages';sec.querySelectorAll('a').forEach(function(a){var t=FOOT[a.getAttribute('href')];if(t)a.textContent=t;});});
document.querySelectorAll('input[type="file"]:not([data-enfile])').forEach(function(inp){inp.setAttribute('data-enfile','1');inp.style.display='none';var b=document.createElement('button');b.type='button';b.className='ghost';b.textContent='Choose files';var s=document.createElement('span');s.textContent=' No file chosen';s.style.marginInlineStart='8px';b.addEventListener('click',function(){inp.click();});inp.addEventListener('change',function(){s.textContent=inp.files&&inp.files.length?(' '+Array.prototype.map.call(inp.files,function(f){return f.name;}).join(', ')):' No file chosen';});inp.parentNode.insertBefore(b,inp.nextSibling);inp.parentNode.insertBefore(s,b.nextSibling);});
var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var node;while(node=walker.nextNode()){if(node.nodeValue.indexOf('أو ما يعادلها بعملة بلدك بسعر الصرف المعلن')>-1)node.nodeValue=node.nodeValue.replace('أو ما يعادلها بعملة بلدك بسعر الصرف المعلن','or the equivalent in your country currency at the published exchange rate');}}
if(location.hash.indexOf('Saudi')>-1&&location.hash.indexOf('/dest/')>-1){
var extra=/خط سير|إثبات إقامة|حجز إقامة|itinerary|accommodation|proof of stay|contact method/i;
document.querySelectorAll('li,div,p').forEach(function(el){if(el.children.length===0&&extra.test(el.textContent)&&el.textContent.length<140){var row=el.closest('li')||el;row.remove();}});
var seen=false;document.querySelectorAll('div,span,p,small').forEach(function(el){if(el.children.length)return;var t=el.textContent.trim();if(/USD\s*[\d,]+\s*\(approx\.\)/.test(t)||/^ما يعادل .*دولار/.test(t)){if(seen)el.remove();else seen=true;}});}
}catch(e){}}
__gmWatch(fix);fix();
}catch(e){}})();

/* Thailand: EGP 4,700 everywhere (list, destination page and form), one price inside and out. */
;(function(){try{function fix(){try{var en=document.documentElement.lang==='en';var price=en?'EGP 4,700':'4,700 جنيه';
document.querySelectorAll('a[href="#/dest/Thailand"]').forEach(function(a){a.querySelectorAll('div,span,b,strong').forEach(function(el){if(!el.children.length&&/^\$\s*[\d,]+$/.test(el.textContent.trim()))el.textContent=price;});});
if(location.hash.indexOf('/dest/Thailand')>-1){document.querySelectorAll('div,span,b,strong').forEach(function(el){if(!el.children.length&&/^\$\s*[\d,]+$/.test(el.textContent.trim()))el.textContent=price;});}
}catch(e){}}__gmWatch(fix);fix();}catch(e){}})();

/* Saudi page: documents are passport photo, personal photo and travel date only, every nationality. */
;(function(){try{function fix(){try{if(location.hash.indexOf('/dest/Saudi')<0)return;var en=document.documentElement.lang==='en';document.querySelectorAll('li,div,p,span').forEach(function(el){if(el.children.length)return;var t=el.textContent.trim();if(/^(Contact details|وسيلة تواصل|بيانات التواصل)/.test(t))el.textContent=en?'Travel date':'موعد السفر';});}catch(e){}}__gmWatch(fix);fix();}catch(e){}})();

/* Passport + personal photo only destinations (incl. Qatar): no job, bank statement or work-proof questions. */
;(function(){try{var SIMPLE={'Qatar':1,'Vietnam':1,'Saudi Arabia':1,'Fiji':1,'Djibouti':1,'Gabon':1,'Botswana':1,'Zimbabwe':1,'Laos':1,'Canada':1,'Jordan':1,'Bolivia':1,'Nepal':1,'Colombia':1,'Togo':1,'Ethiopia':1,'Pakistan':1,'Zambia':1,'Seychelles':1,'Angola':1,'Kenya':1,'Tanzania':1,'Uzbekistan':1,'Uganda':1,'Cambodia':1};var _pf=productFor;productFor=function(kind,en){var p=_pf.apply(this,arguments);try{if(kind==='dest'&&SIMPLE[en]&&p){var ar=typeof LANG!=='undefined'&&LANG!=='en';p.docs=[['passport',ar?'صورة الجواز':'Passport photo',true],['photo',ar?'الصورة الشخصية':'Personal photo',true]];}}catch(e){}return p;};}catch(e){}})();

/* Qatar: EGP 4,500 everywhere (list, destination page and form); passport + personal photo only. */
;(function(){try{var qa=function(){try{RETAIL_EGP['Qatar']=4500;DETAILS['Qatar']=Object.assign({},DETAILS['Qatar']||{},{docs:['صورة الجواز','الصورة الشخصية','موعد السفر'],docs_en:['Passport photo','Personal photo','Travel date'],form:[['passport','صورة الجواز',true,'Passport photo'],['photo','الصورة الشخصية',true,'Personal photo']]});}catch(e){}};qa();var _pf2=productFor;productFor=function(kind,en){qa();var p=_pf2.apply(this,arguments);try{if((en==='Qatar'||/qatar|hayya/i.test(en||'')||location.hash.indexOf('/apply/qa')>-1)&&p){p.ptext=(typeof LANG!=='undefined'&&LANG==='en')?'EGP 4,500':'4,500 جنيه';p.usd=null;p.egp=4500;p.docs=DETAILS['Qatar'].form;}}catch(e){}return p;};function fix(){try{var en=document.documentElement.lang==='en';var price=en?'EGP 4,500':'4,500 جنيه';document.querySelectorAll('a[href="#/dest/Qatar"]').forEach(function(a){a.querySelectorAll('div,span,b,strong').forEach(function(el){if(!el.children.length&&/^\$\s*77$/.test(el.textContent.trim()))el.textContent=price;});});if(/Qatar/.test(location.hash)){document.querySelectorAll('div,span,b,strong,p').forEach(function(el){if(el.children.length)return;var t=el.textContent.trim();if(/^\$\s*77$/.test(t))el.textContent=price;if(/4,170/.test(t)&&t.length<80)el.remove();});}}catch(e){}}__gmWatch(fix);fix();}catch(e){}})();

/* Qatar text: e-visa valid 30 days in Qatar, passport + personal photo only, issuance 4 days for women and 21 days to one month for men. EGP 4,500. */
;(function(){try{var AR='تأشيرة إلكترونية صالحة لمدة 30 يوم داخل قطر، وصورة الجواز وصورة شخصية فقط، ومدة الإصدار للسيدات 4 أيام وللرجالة من 21 يوم لشهر.';var EN='Electronic visa valid for 30 days in Qatar. Passport photo and personal photo only. Issuance takes 4 days for women and 21 days to one month for men.';try{DETAILS['Qatar']=Object.assign({},DETAILS['Qatar']||{},{sub:AR,sub_en:EN,desc:AR,desc_en:EN});}catch(e){}function fix(){try{var en=document.documentElement.lang==='en';var txt=en?EN:AR;var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var node;while(node=walker.nextNode()){var v=node.nodeValue;if(/حجز الفندق وتفاصيل السفر|جواز ساري 3 أشهر|hotel reservation, the return ticket|passport valid for 3 months|valid for at least 3 months/.test(v)&&/قطر|Qatar|هيّا|Hayya/.test(v))node.nodeValue=txt;}document.querySelectorAll('a[href*="wa.me"],a[href*="whatsapp"]').forEach(function(a){try{var href=a.getAttribute('href')||'';var dec=decodeURIComponent(href);if(/قطر|Qatar/.test(dec)&&!/4,500|4500/.test(dec)){var base=href.split('?')[0];var msg=(en?'Hello Gomia Travel, I am asking about the Qatar visa (EGP 4,500). ':'مرحبًا Gomia Travel، أنا بسأل عن تأشيرة قطر (4,500 جنيه). ')+txt;a.setAttribute('href',base+'?text='+encodeURIComponent(msg));}}catch(e){}});}catch(e){}}__gmWatch(fix);fix();}catch(e){}})();

/* Qatar card/list: EGP 4,500 and the new text everywhere, no $77 or old hotel text. */
;(function(){try{function fix(){try{var en=document.documentElement.lang==='en';var price=en?'EGP 4,500':'4,500 جنيه';var txt=en?'Electronic visa valid for 30 days in Qatar. Passport photo and personal photo only. Issuance takes 4 days for women and 21 days to one month for men.':'تأشيرة إلكترونية صالحة لمدة 30 يوم داخل قطر، وصورة الجواز وصورة شخصية فقط، ومدة الإصدار للسيدات 4 أيام وللرجالة من 21 يوم لشهر.';document.querySelectorAll('div,span,b,strong,p').forEach(function(el){if(el.children.length)return;var t=el.textContent.trim();if(/^\$\s*77$/.test(t)){var card=el;for(var i=0;i<6&&card;i++){if(/Qatar|قطر/.test(card.textContent||'')){el.textContent=price;break;}card=card.parentElement;}}if(/Tourist e-visa via Hayya|تأشيرة سياحية إلكترونية عبر هيّا/.test(t))el.textContent=txt;if(/4,170|4,200/.test(t)&&t.length<90){var c2=el;for(var j=0;j<6&&c2;j++){if(/Qatar|قطر/.test(c2.textContent||'')){el.remove();break;}c2=c2.parentElement;}}});}catch(e){}}__gmWatch(fix);fix();}catch(e){}})();

/* Owner 2026-12-25 final fixes */ ;(function(){try{if(typeof DETAILS!=='undefined'){delete DETAILS['Canada'];DETAILS['Qatar']=Object.assign({},DETAILS['Qatar']||{},{docs:['صورة الجواز','الصورة الشخصية'],docs_en:['Passport photo','Personal photo'],form:[['passport','صورة الجواز',true,'Passport photo'],['photo','الصورة الشخصية',true,'Personal photo']]});var A=['جواز سفر ساري','صورة شخصية حديثة','كشف حساب بنكي لآخر 3 أشهر','إثبات عمل أو سجل تجاري'];var E=['Valid passport','Recent personal photo','Bank statement for the last 3 months','Proof of employment or commercial register'];['Schengen','Montenegro'].forEach(function(k){DETAILS[k]=Object.assign({},DETAILS[k]||{},{docs:A,docs_en:E,form:[['passport','صورة الجواز',true,'Passport photo'],['photo','الصورة الشخصية',true,'Personal photo'],['bank','كشف حساب بنكي لآخر 3 أشهر',true,'Bank statement (3 months)'],['work','إثبات عمل أو سجل تجاري',true,'Proof of employment']]});});}function ca(){if(/Canada/.test(location.hash))location.hash='#/visas';}window.addEventListener('hashchange',ca);ca();document.addEventListener('change',function(e){if(e.target&&e.target.type==='date'&&e.target.value)try{sessionStorage.setItem('gm_travel_date',e.target.value);}catch(x){}},true);function fix(){try{var en=document.documentElement.lang==='en';document.querySelectorAll('a[href*="Canada"]').forEach(function(a){a.remove();});document.querySelectorAll('p,div,span,li').forEach(function(el){if(el.children.length)return;var t=el.textContent;var n=t.replace(/NIPT (M12030013O)/g,'NUIS $1');if(n!==t)el.textContent=n;});if(en)document.querySelectorAll('footer a,.lang a').forEach(function(a){if(a.textContent.trim()==='English')a.textContent='العربية';});var today=new Date().toISOString().slice(0,10);var saved='';try{saved=sessionStorage.getItem('gm_travel_date')||'';}catch(x){}document.querySelectorAll('input[type="date"]').forEach(function(i){i.min=today;if(!i.value&&saved)i.value=saved;});}catch(e){}}__gmWatch(fix);fix();}catch(e){}})(); /* Owner 2026-12-25b Schengen price, outer sections, approx dedupe */ ;(function(){function fix(){try{var en=document.documentElement.lang==='en';var home=!location.hash||location.hash==='#/'||location.hash==='#';/* all home and menu sections stay visible */document.querySelectorAll('div,span,p').forEach(function(el){if(el.children.length)return;var t=el.textContent.trim();if(/^≈\s*92\s*(دولار|USD)/.test(t)||t==='≈ 92 دولار (تقريبي)')el.remove();if(/NIPT M12030013O/.test(t))el.textContent=t.replace('NIPT M12030013O','NUIS M12030013O');if(/رقم الترخيص:M12030013O/.test(t))el.textContent=t.replace('رقم الترخيص:M12030013O','رقم التسجيل: M12030013O');});document.querySelectorAll('a[href*="Schengen"]').forEach(function(a){if(!/3,500/.test(a.textContent)){var s=document.createElement('div');s.textContent=en?'EGP 3,500 to 5,000 — embassy appointment booking, embassy visa required':'من 3,500 إلى 5,000 جنيه — حجز موعد، ومطلوب تأشيرة من السفارة';s.style.cssText='font-size:11.5px;font-weight:800;color:#0B4F3F';a.appendChild(s);}});if(/Schengen/.test(location.hash)){document.querySelectorAll('.pricebox b,.pricebox').forEach(function(el){if(!/3,500/.test(el.textContent))el.textContent=en?'EGP 3,500 to 5,000':'من 3,500 إلى 5,000 جنيه';});}document.querySelectorAll('p,div').forEach(function(el){if(el.children.length)return;var t=el.textContent;if(/ويُسمح بالدخول لمدة 30 يومًا لحاملي تأشيرة شنغن/.test(t))el.textContent='تأشيرة مطلوبة من السفارة، ونجهّز الملف ونحجز الموعد. الأسعار ثابتة كما هي معروضة.';if(/Holders of a valid Schengen, Australian/.test(t))el.textContent='Embassy visa required; we prepare the file and book the appointment. Prices are fixed as shown.';});}catch(e){}}__gmWatch(fix);fix();})(); /* Owner 2026-12-25c Montenegro embassy only, approx removal, Canada mentions, splash one language, form back one step, about title */ ;(function(){function fix(){try{var en=document.documentElement.lang==='en';var sp=document.getElementById('splash');if(sp){sp.querySelectorAll('.sp-en').forEach(function(e){e.style.display=en?'':'none';});sp.querySelectorAll('.sp-ar').forEach(function(e){e.style.display=en?'none':'';});sp.querySelectorAll('.sp-lic-en').forEach(function(e){e.style.display=en?'':'none';});sp.querySelectorAll('.sp-lic-ar').forEach(function(e){e.style.display=en?'none':'';});}document.querySelectorAll('p,div,span,li').forEach(function(el){if(el.children.length)return;var t=el.textContent;var n=t.replace(/NIPT (M12030013O)/g,'NUIS $1').replace(/رقم(M12030013O)/g,'رقم $1').replace(/NO\.(M12030013O)/g,'NO. $1');if(/ويُسمح بالدخول/.test(n)&&/شنغن|أمريكا|بريطانيا/.test(n))n='مطلوب تأشيرة من السفارة، وورق سفارة كامل. 300 يورو ثابت.';if(/Holders of a valid Schengen/.test(n))n='Embassy visa required, with full embassy papers. EUR 300 fixed.';n=n.replace(/أو كندا/g,'').replace(/، كندا/g,'').replace(/Canada, /g,'').replace(/, Canada/g,'');if(n!==t)el.textContent=n;if(/^≈\s*(83|55)\s*(دولار|USD)/.test(el.textContent.trim()))el.remove();});if(/about/.test(location.hash)&&en)document.title='About us | Gomia Travel';}catch(e){}}__gmWatch(fix);fix();document.addEventListener('click',function(e){try{var a=e.target.closest('button,a');if(!a)return;var t=(a.textContent||'').trim();if((t==='←'||t==='→'||t==='‹'||t==='›')&&a.getBoundingClientRect().top<140){var back=document.querySelector('[data-backstep]');if(back&&back!==a){e.preventDefault();e.stopPropagation();back.click();}}}catch(x){}},true);})(); /* ---- Full official documents audit: countries needing more than passport+photo ---- */
;(function(){var FULL={CanadaRemoved:[['passport','نسخة صفحات الجواز مع صفحة فارغة تمامًا',true,'Passport pages copy with one completely blank page'],['photo','صورتان بمواصفات صورة التأشيرة',true,'Two visa-specification photos'],['bank','إثبات الدعم المالي وكشف حساب بنكي',true,'Proof of financial support and bank statements'],['salary','إثبات العمل والدخل وروابط العودة',false,'Proof of employment, income and ties to home country'],['family','نموذج معلومات الأسرة IMM 5707',true,'Family Information form IMM 5707']],Colombia:[['passport','صورة الجواز (صفحة البيانات)',true,'Passport photo (bio page)'],['photo','صورتان شخصيتان حديثتان 3×3 بخلفية بيضاء',true,'Two recent 3x3 photos on a white background'],['bank','كشف حساب بنكي حديث يوضح القدرة المالية',true,'Recent bank statement showing sufficient funds'],['work','إثبات عمل أو سجل تجاري',true,'Proof of employment or commercial register']],Bolivia:[['passport','صورة الجواز (صفحة البيانات)',true,'Passport bio page'],['photo','صورة حديثة 4x4 بخلفية حمراء',true,'Recent 4x4 photo on a red background'],['bank','إثبات القدرة المالية بكشف حساب بنكي',true,'Proof of financial capacity with bank statements'],['vaccination','شهادة تطعيم الحمى الصفراء عند زيارة مناطق عالية الخطورة',false,'Yellow fever vaccination certificate if visiting high-risk areas']],Fiji:[['passport','نسخة موثقة من صفحة بيانات الجواز',true,'Certified copy of passport bio page'],['photo','صورتان شخصيتان حديثتان',true,'Two recent personal photos'],['bank','إثبات القدرة المالية للإقامة (كشف حساب حديث)',true,'Proof of financial capacity for the stay (recent bank statements)'],['host','خطاب كفالة المضيف المحلي عند الإقامة لدى عائلة أو أصدقاء',false,'Local host sponsorship letter if staying with family or friends']],Angola:[['passport','صورة الجواز (صفحة البيانات)',true,'Passport bio page'],['photo','صورة شخصية بخلفية بيضاء',true,'Personal photo on a white background'],['vaccination','شهادة تطعيم دولية سارية',true,'Valid international vaccination certificate']],Zambia:[['passport','نسخة من جواز السفر',true,'Copy of passport'],['photo','صورة شخصية بحجم صورة الجواز',true,'Passport-size personal photo'],['letter','خطاب مقدم الطلب الموجه إلى المدير العام والموقّع منه',true,'Signed applicant letter addressed to the Director General']],Zimbabwe:[['passport','صورة ممسوحة من صفحة بيانات الجواز',true,'Scanned passport bio page'],['photo','صورة شخصية',true,'Personal photo'],['host','إثبات إقامة المضيف أو هويته',true,'Host residence proof or host ID']],Botswana:[['passport','نسخة موثقة من الصفحتين 1 و2 من الجواز',true,'Certified copy of passport pages 1 and 2'],['photo','صورتان شخصيتان حديثتان ملونتان',true,'Two recent colour personal photos'],['declaration','إقرار بنية مغادرة بوتسوانا بعد الرحلة وتصريح إعادة الدخول إن كان مطلوبًا',false,'Declaration of intent to leave Botswana and re-entry permit if required']]};var orig=productFor;productFor=function(kind,en){var p=orig(kind,en);var name=en||(p&&(p.dest_en||p.en));if(p&&FULL[name]){p.docs=FULL[name].map(function(d){return d.slice();});}return p;};var origA=vApply;vApply=function(kind,en){var html=origA.apply(this,arguments);try{if(!FULL[en]||typeof html!=='string')return html;var doc=new DOMParser().parseFromString(html,'text/html');var ar=LANG!=='en';var labels=FULL[en].map(function(d){return ar?d[1]:d[3];});var note=doc.querySelector('.note');if(note)note.textContent=(ar?'المستندات المطلوبة: ':'Required documents: ')+labels.join(ar?'، ':', ')+'.';var f=doc.querySelector('#f0');var _ppOnly=false;try{var _ks=((productFor(kind,en)||{}).docs||[]).map(function(d){return d[0];}).sort().join(',');_ppOnly=(_ks==='passport,photo');}catch(e){}if(f&&!_ppOnly&&!/emptype|اختر وظيفتك|Select your job/.test(f.innerHTML)){var q='<label class="f"><span>'+(ar?'اختر وظيفتك':'Select your job')+'</span><select class="in" name="emptype"><option value="gov">'+(ar?'موظف حكومي':'Government employee')+'</option><option value="private">'+(ar?'موظف قطاع خاص':'Private sector employee')+'</option><option value="business">'+(ar?'صاحب عمل / سجل تجاري':'Business owner / commercial register')+'</option><option value="student">'+(ar?'طالب':'Student')+'</option><option value="other">'+(ar?'أخرى':'Other')+'</option></select></label><label class="f"><span>'+(ar?'معاك كشف حساب بنكي؟':'Do you have a bank statement?')+'</span><select class="in" name="hasbank"><option value="yes">'+(ar?'نعم':'Yes')+'</option><option value="no">'+(ar?'لا':'No')+'</option></select></label><label class="f"><span>'+(ar?'معاك إثبات عمل / سجل تجاري؟':'Do you have proof of employment / commercial register?')+'</span><select class="in" name="haswork"><option value="yes">'+(ar?'نعم':'Yes')+'</option><option value="no">'+(ar?'لا':'No')+'</option></select></label>';var btn=f.querySelector('div[style*="display:flex"]');if(btn)btn.insertAdjacentHTML('beforebegin',q);else f.insertAdjacentHTML('beforeend',q);}html=doc.body.innerHTML;}catch(e){}return html;};})();

/* Owner 2026-12-25 defect fixes: Qatar EGP 4,500 passport+photo only; Saudi EGP 17,000 incl barcode, passport+photo+travel date, no USD 314; Montenegro EUR 300 embassy visa full papers; Schengen embassy appointment; Thailand no USD 87; travel date no past, keep day, back one step; Canada removed from exhibitions and supporting-visa mentions; home shows only the three sections. Approved prices and payment data unchanged. */
;(function(){try{
if(typeof ALB!=='undefined'&&ALB.qa){ALB.qa.egp=4500;delete ALB.qa.usd;ALB.qa.title_en='Qatar visa (Hayya)';ALB.qa.sub='تأشيرة إلكترونية صالحة لمدة 30 يوم داخل قطر، وصورة الجواز وصورة شخصية فقط، ومدة الإصدار للسيدات 4 أيام وللرجالة من 21 يوم لشهر.';ALB.qa.sub_en='Electronic visa valid for 30 days in Qatar. Passport photo and personal photo only. Issuance takes 4 days for women and 21 days to one month for men.';ALB.qa.docs=[['passport','صورة الجواز',true,'Passport photo'],['photo','الصورة الشخصية',true,'Personal photo']];}
if(typeof ALB!=='undefined'&&ALB.me){ALB.me.eur=300;ALB.me.title_en='Montenegro visa';ALB.me.sub='مطلوب تأشيرة من السفارة، وورق سفارة كامل. 300 يورو ثابت.';ALB.me.sub_en='Embassy visa required, with full embassy papers. EUR 300 fixed.';ALB.me.docs=[['passport','جواز سفر ساري',true,'Valid passport'],['photo','صورة شخصية حديثة',true,'Recent personal photo'],['bank','كشف حساب بنكي لآخر 3 أشهر',true,'Bank statement for the last 3 months'],['salary','إثبات عمل أو سجل تجاري',true,'Proof of employment or commercial register']];}
try{delete DETAILS['Canada'];}catch(e){}
var keepDay='';var restoring=false;
window.addEventListener('change',function(e){try{var s=e.target;if(s&&s.tagName==='SELECT'){var vals=[].map.call(s.options,function(o){return o.value;});if(vals.indexOf('31')>-1&&vals.indexOf('2026')<0&&s.value)keepDay=s.value;}}catch(err){}},true);
window.addEventListener('click',function(e){try{var t=e.target.closest&&e.target.closest('[data-backstep],#prev');if(!t)return;var seg=location.hash.replace(/^#\/?/,'').split('/');e.preventDefault();e.stopImmediatePropagation();if(seg[0]==='apply'){if(typeof draft!=='undefined'&&draft.kind==='inv'){location.hash='#/albania';}else if(typeof draft!=='undefined'&&draft.step>0){var _ks='';try{_ks=(productFor(draft.kind,draft.en).docs||[]).map(function(d){return d[0];}).sort().join(',');}catch(e){}draft.step=(draft.step===2&&(_ks==='passport,photo'||draft.kind==='qa'))?0:draft.step-1;route();}else location.hash='#/visas';}else if(seg[0]==='pay'&&typeof draft!=='undefined'&&draft.kind){draft.step=draft.kind==='inv'?1:2;var target='#/apply/'+draft.kind+(draft.en?'/'+encodeURIComponent(draft.en):'');if(location.hash===target)route();else location.hash=target;}else location.hash='#/visas';}catch(err){}},true);
function ctx(el,words){var c=el;for(var i=0;i<7&&c;i++){var tx=c.textContent||'';for(var j=0;j<words.length;j++)if(tx.indexOf(words[j])>-1)return true;c=c.parentElement;}return false;}
function fix(){try{
var h=location.hash||'';var en=document.documentElement.lang==='en';
if(!h||h==='#'||h==='#/'){/* three main sections stay visible */var sq=document.querySelector('.squares');if(sq){sq.style.display='';/* agents section restored */}}
if(h.indexOf('/exh')>-1){document.querySelectorAll('button,a,div,span,h2,h3').forEach(function(el){var t=(el.textContent||'').trim();});}
if(h.indexOf('/apply/qa')>-1||h.indexOf('/dest/Qatar')>-1||h.indexOf('/apply/dest/Qatar')>-1){document.querySelectorAll('label').forEach(function(l){if(/job title|bank statement|proof of employment|commercial register|المسمى الوظيفي|كشف حساب|إثبات عمل|سجل تجاري/i.test(l.textContent))l.remove();});}
var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var node;var nodes=[];while(node=walker.nextNode())nodes.push(node);
nodes.forEach(function(n){try{if(n.parentElement&&/OPTION|SCRIPT|STYLE/.test(n.parentElement.tagName))return;var v=n.nodeValue;var orig=v;
if(h.indexOf('Saudi')>-1||ctx(n.parentElement,['Saudi Arabia','المملكة العربية السعودية'])){v=v.replace(/\s*·\s*USD\s*314\s*\(approx\.\)/g,'').replace(/≈\s*314\s*دولار\s*\(تقريبي\)/g,'');}
if(h.indexOf('Thailand')>-1||ctx(n.parentElement,['Thailand','تايلاند'])){v=v.replace(/\s*·\s*USD\s*87\s*\(approx\.\)/g,'').replace(/≈\s*87\s*دولار\s*\(تقريبي\)/g,'');}
if(/Embassy visa required — we prepare the file and book the appointment/.test(v))v=v.replace('Embassy visa required — we prepare the file and book the appointment. Prices are fixed and final.','Embassy visa required, with full embassy papers — we prepare the file and book the appointment. EUR 300 fixed.');
if(/بدون تأشيرة جبل الأسود|without a Montenegro visa|visa-free.*Montenegro|Montenegro.*visa-free/i.test(v))v=en?'Embassy visa required, with full embassy papers. EUR 300 fixed.':'مطلوب تأشيرة من السفارة، وورق سفارة كامل. 300 يورو ثابت.';
if(h.indexOf('/eu')>-1||h.indexOf('Schengen')>-1){v=v.replace(/Schengen e-visa/gi,'Schengen embassy appointment').replace(/تأشيرة شنغن الإلكترونية/g,'موعد سفارة شنغن');}
if(h.indexOf('/flights')<0){v=v.replace(/\bCanadian,\s*/g,'').replace(/\bCanada,\s*/g,'').replace(/,\s*Canada\b/g,'').replace(/\s*أو كندا/g,'').replace(/كندا أو\s*/g,'').replace(/وكندا\s*/g,'');}
if(v!==orig)n.nodeValue=v;}catch(e){}});
var now=new Date();var ty=now.getFullYear(),tm=now.getMonth()+1,td=now.getDate();
document.querySelectorAll('select').forEach(function(s){try{var opts=[].slice.call(s.options);var vals=opts.map(function(o){return o.value;});
opts.forEach(function(o){var m=/^(\d{4})-(\d{2})/.exec(o.value);if(m){var y=+m[1],mo=+m[2];if(y<ty||(y===ty&&mo<tm))o.disabled=true;}});
var isYear=vals.indexOf(String(ty))>-1&&vals.indexOf(String(ty+1))>-1;var isMonth=vals.indexOf('12')>-1&&vals.indexOf('13')<0&&opts.some(function(o){return /January|يناير|December|ديسمبر/.test(o.textContent);});var isDay=vals.indexOf('31')>-1&&vals.indexOf('2026')<0;
var form=s.closest('form')||s.parentElement;var sibs=form?[].slice.call(form.querySelectorAll('select')):[];
var ySel=sibs.find(function(x){var vv=[].map.call(x.options,function(o){return o.value;});return vv.indexOf(String(ty))>-1&&vv.indexOf(String(ty+1))>-1;});
var mSel=sibs.find(function(x){return [].some.call(x.options,function(o){return /January|يناير|December|ديسمبر/.test(o.textContent);});});
var y=ySel&&ySel.value?+ySel.value:ty;var mo=mSel&&mSel.value?+mSel.value:null;
if(isYear)opts.forEach(function(o){if(+o.value<ty)o.disabled=true;});
if(isMonth&&y===ty)opts.forEach(function(o){if(o.value&&+o.value<tm)o.disabled=true;});
if(isDay){opts.forEach(function(o){if(o.value&&y===ty&&mo===tm&&+o.value<td)o.disabled=true;});if(!s.value&&keepDay&&!restoring){var ok=opts.find(function(o){return o.value===keepDay&&!o.disabled;});if(ok){restoring=true;s.value=keepDay;s.dispatchEvent(new Event('change',{bubbles:true}));restoring=false;}}if(s.value)keepDay=s.value;}
}catch(e){}});
}catch(e){}}
__gmWatch(fix);fix();
}catch(e){}})();

/* Home: only the three outer sections; hide the extra squares below them. */
;(function(){try{function fix(){try{var h=location.hash||'';if(h&&h!=='#'&&h!=='#/')return;document.querySelectorAll('a[href="#/apply/inv"],a[href="#/eu"],a[href="#/exh"]').forEach(function(a){a.style.display='';});/* home sections restored */}catch(e){}}__gmWatch(fix);fix();}catch(e){}})();

/* Defect fixes follow-up: approx duplicates, Qatar job field, Montenegro wording, home squares removed. */
;(function(){try{function near(el,words){var c=el;for(var i=0;i<6&&c;i++){var tx=c.textContent||'';if(tx.length>700)break;for(var j=0;j<words.length;j++)if(tx.indexOf(words[j])>-1)return true;c=c.parentElement;}return false;}
function fix(){try{var h=location.hash||'';
/* home sections restored: visas, flights, hotels, agents, trips, support */
if(h.indexOf('/apply/qa')>-1){document.querySelectorAll('label').forEach(function(l){if(/select your job|your job|اختر وظيفتك|وظيفتك|الوظيفة/i.test(l.textContent))l.remove();});}
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;var arr=[];while(n=w.nextNode())arr.push(n);
arr.forEach(function(node){try{if(node.parentElement&&/OPTION|SCRIPT|STYLE/.test(node.parentElement.tagName))return;var v=node.nodeValue;var o=v;
if(h.indexOf('Saudi')>-1||near(node.parentElement,['Saudi Arabia','المملكة العربية السعودية']))v=v.replace(/\s*·?\s*≈?\s*USD\s*314\s*\(approx\.\)/g,'').replace(/≈\s*314\s*دولار\s*\(تقريبي\)/g,'');
if(h.indexOf('Thailand')>-1||near(node.parentElement,['Thailand','تايلاند']))v=v.replace(/\s*·?\s*≈?\s*USD\s*87\s*\(approx\.\)/g,'').replace(/≈\s*87\s*دولار\s*\(تقريبي\)/g,'');
if(h.indexOf('/apply/qa')>-1||near(node.parentElement,['Qatar visa','تأشيرة قطر']))v=v.replace(/\s*·\s*USD\s*83\s*\(approx\.\)/g,'').replace(/≈\s*83\s*دولار\s*\(تقريبي\)/g,'');
v=v.replace('Embassy visa required — we prepare the file and book the appointment. Prices are fixed as shown.','Embassy visa required, with full embassy papers — we prepare the file and book the appointment. EUR 300 fixed.');
if(v!==o)node.nodeValue=v;}catch(e){}});
}catch(e){}}
__gmWatch(fix);fix();}catch(e){}})();

/* Qatar next without job/bank/work; future months enabled; day kept; Montenegro full papers after translation. */
;(function(){try{var keep='';var busy=false;
window.addEventListener('change',function(e){try{var s=e.target;if(s&&s.tagName==='SELECT'){var vals=[].map.call(s.options,function(o){return o.value;});if(vals.indexOf('31')>-1&&vals.indexOf('2026')<0&&s.value)keep=s.value;}}catch(err){}},true);
window.addEventListener('click',function(e){try{if(location.hash.indexOf('/apply/qa')<0)return;var b=e.target.closest&&e.target.closest('button');if(!b||!/^(Next|التالي)$/.test(b.textContent.trim()))return;if(typeof draft==='undefined'||draft.step!==0)return;var sels=[].slice.call(document.querySelectorAll('select'));var y=sels.find(function(s){return [].some.call(s.options,function(o){return o.value==='2030';});});var m=sels.find(function(s){return [].some.call(s.options,function(o){return /December|ديسمبر/.test(o.textContent);});});var d=sels.find(function(s){var v=[].map.call(s.options,function(o){return o.value;});return v.indexOf('31')>-1&&v.indexOf('2026')<0;});if(!y||!m||!d||!m.value||!d.value)return;var dt=new Date(+y.value,+m.value-1,+d.value);var now=new Date();now.setHours(0,0,0,0);if(dt<now)return;var _f=document.querySelector('#f0');if(_f){var _fd=Object.fromEntries(new FormData(_f));if((_fd.phone||'').replace(/\D/g,'').length<8||!_fd.name||!_fd.email)return;Object.assign(draft.data,_fd);state.nat=_fd.nationality;}e.preventDefault();e.stopImmediatePropagation();draft.step=2;route();}catch(err){}},true);
function fix(){try{var now=new Date();var ty=now.getFullYear(),tm=now.getMonth()+1,td=now.getDate();
document.querySelectorAll('select').forEach(function(s){try{var opts=[].slice.call(s.options);var vals=opts.map(function(o){return o.value;});var form=s.closest('form')||s.parentElement;var sibs=form?[].slice.call(form.querySelectorAll('select')):[];var ySel=sibs.find(function(x){return [].some.call(x.options,function(o){return o.value==='2030';});});var mSel=sibs.find(function(x){return [].some.call(x.options,function(o){return /December|ديسمبر/.test(o.textContent);});});var y=ySel&&ySel.value?+ySel.value:ty;var mo=mSel&&mSel.value?+mSel.value:null;var isMonth=opts.some(function(o){return /December|ديسمبر/.test(o.textContent);});var isDay=vals.indexOf('31')>-1&&vals.indexOf('2026')<0;
if(isMonth)opts.forEach(function(o){if(o.value)o.disabled=(y===ty&&+o.value<tm);});
if(isDay){opts.forEach(function(o){if(o.value)o.disabled=(y===ty&&mo===tm&&+o.value<td);});if(keep&&s.value!==keep&&!busy){var ok=opts.find(function(o){return o.value===keep&&!o.disabled;});if(ok){busy=true;s.value=keep;s.dispatchEvent(new Event('change',{bubbles:true}));busy=false;}}}
}catch(e){}});
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;while(n=w.nextNode()){try{if(n.parentElement&&/OPTION|SCRIPT|STYLE/.test(n.parentElement.tagName))continue;var v=n.nodeValue;var nv=v.replace('Embassy visa required — we prepare the file and book the appointment. Prices are fixed as shown.','Embassy visa required, with full embassy papers — we prepare the file and book the appointment. EUR 300 fixed.');if(nv!==v)n.nodeValue=nv;}catch(e){}}
}catch(e){}}
__gmWatch(fix);fix();}catch(e){}})();

/* Montenegro wording variant; travel date year/month/day kept across steps. */
;(function(){try{var keep={y:'',m:'',d:''};var busy=false;
function kind(s){var vals=[].map.call(s.options,function(o){return o.value;});if(vals.indexOf('2030')>-1)return'y';if([].some.call(s.options,function(o){return/December|ديسمبر/.test(o.textContent);}))return'm';if(vals.indexOf('31')>-1&&vals.indexOf('2026')<0)return'd';return'';}
window.addEventListener('change',function(e){try{var s=e.target;if(s&&s.tagName==='SELECT'&&!busy){var k=kind(s);if(k&&s.value)keep[k]=s.value;}}catch(err){}},true);
function fix(){try{document.querySelectorAll('select').forEach(function(s){try{var k=kind(s);if(k&&keep[k]&&s.value!==keep[k]&&!busy){var ok=[].some.call(s.options,function(o){return o.value===keep[k]&&!o.disabled;});if(ok){busy=true;s.value=keep[k];s.dispatchEvent(new Event('change',{bubbles:true}));busy=false;}}}catch(e){}});
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;while(n=w.nextNode()){try{if(n.parentElement&&/OPTION|SCRIPT|STYLE/.test(n.parentElement.tagName))continue;var v=n.nodeValue;var nv=v.replace('Embassy visa required; we prepare the file and book the appointment. Prices are fixed as shown.','Embassy visa required, with full embassy papers; we prepare the file and book the appointment. EUR 300 fixed.');if(nv!==v)n.nodeValue=nv;}catch(e){}}
}catch(e){}}
__gmWatch(fix);fix();}catch(e){}})();

/* Qatar Arabic: no approx duplicate. */
;(function(){try{function fix(){try{if(location.hash.indexOf('/apply/qa')<0)return;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;while(n=w.nextNode()){var v=n.nodeValue;var nv=v.replace(/\s*·\s*83\s*دولار\s*\(تقريبي\)/g,'');if(nv!==v)n.nodeValue=nv;}}catch(e){}}__gmWatch(fix);fix();}catch(e){}})();


/* Travel month fix: past months are disabled only in the current year; changing the year re-enables its months (Arabic and English). */
;(function(){try{
function kind(s){var v=[].map.call(s.options,function(o){return o.value;});if(v.indexOf('2030')>-1)return'y';if([].some.call(s.options,function(o){return/December|ديسمبر/.test(o.textContent);}))return'm';if(v.indexOf('31')>-1)return'd';return'';}
function fix(){try{var now=new Date(),ty=now.getFullYear(),tm=now.getMonth()+1,td=now.getDate();
document.querySelectorAll('.mmy').forEach(function(w){var sels=[].slice.call(w.querySelectorAll('select'));var yS=sels.find(function(s){return kind(s)==='y';}),mS=sels.find(function(s){return kind(s)==='m';}),dS=sels.find(function(s){return kind(s)==='d';});if(!yS||!mS)return;var y=+yS.value||ty;
[].forEach.call(mS.options,function(o){if(o.value)o.disabled=(y<ty)||(y===ty&&+o.value<tm);});
if(mS.value&&mS.options[mS.selectedIndex]&&mS.options[mS.selectedIndex].disabled){mS.value='';mS.dispatchEvent(new Event('change',{bubbles:true}));}
if(dS){var m=+mS.value;[].forEach.call(dS.options,function(o){if(o.value)o.disabled=(y===ty&&m===tm&&+o.value<td);});if(dS.value&&dS.options[dS.selectedIndex]&&dS.options[dS.selectedIndex].disabled){dS.value='';dS.dispatchEvent(new Event('change',{bubbles:true}));}}
});}catch(e){}}
window.addEventListener('change',function(){setTimeout(fix,0);},true);
__gmWatch(fix);fix();
}catch(e){}})();


/* Vodafone Cash receipt: strict OCR check (fail closed).
   A receipt is accepted only when the screenshot itself shows ALL of:
   Vodafone Cash branding, a successful-transfer phrase, our full number
   01016667714, the order total in EGP, a transaction/reference number,
   and a recent date. Any other image is cleared and cannot be submitted. */
;(function () {
  var VF_NUMBER = '01016667714';
  var okSig = '';
  function sig(f) { return f ? [f.name, f.size, f.lastModified].join(':') : ''; }
  function normDigits(s) {
    return String(s || '')
      .replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); });
  }
  function recentDate(t) {
    if (/اليوم|الآن|الان|today/i.test(t)) return true;
    var now = new Date(); now.setHours(23, 59, 59, 999);
    var min = new Date(now.getTime() - 7 * 864e5); min.setHours(0, 0, 0, 0);
    var re = /(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})|(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/g, m;
    while ((m = re.exec(t))) {
      var y, mo, d;
      if (m[4]) { y = +m[4]; mo = +m[5]; d = +m[6]; }
      else { d = +m[1]; mo = +m[2]; y = +m[3]; if (y < 100) y += 2000; }
      if (mo > 12 && d <= 12) { var tmp = d; d = mo; mo = tmp; }
      var dt = new Date(y, mo - 1, d);
      if (!isNaN(dt) && dt >= min && dt <= new Date(now.getTime() + 864e5)) return true;
    }
    return false;
  }
  function textOk(raw, expectedEgp) {
    var t = normDigits(raw).toLowerCase();
    var missing = [];
    if (!/فودافون\s*كاش|vodafone\s*cash/.test(t)) missing.push('فودافون كاش');
    if (!/تم\s*(التحويل|تحويل|الدفع)|تمت\s*(العملية|العمليه)|تحويل\s*ناجح|عملية\s*ناجحة|عمليه\s*ناجحه|successful|successfully|transfer\s*completed/.test(t)) missing.push('تم التحويل');
    var digitsOnly = t.replace(/[^0-9+]/g, '');
    if (digitsOnly.indexOf(VF_NUMBER) < 0 && digitsOnly.indexOf('20' + VF_NUMBER.slice(1)) < 0) missing.push('الرقم ' + VF_NUMBER);
    var expected = Number(expectedEgp) || 0;
    var amounts = (t.match(/[0-9][0-9,٬]*(?:\.[0-9]{1,2})?/g) || []).map(function (x) { return Number(x.replace(/[,٬]/g, '')); });
    if (!expected || !amounts.some(function (n) { return Math.abs(n - expected) <= 2; })) missing.push('المبلغ ' + expected + ' جنيه');
    var noPhone = t.replace(/\+?20\s*1016667714/g, ' ').replace(/01016667714/g, ' ');
    if (!/(?:رقم\s*(?:العملية|العمليه)|transaction|reference|مرجع|ref)[^0-9]{0,25}[0-9]{8,}/.test(noPhone) && !/\b[0-9]{12,}\b/.test(noPhone.replace(/[^0-9a-z\s]/g, ' '))) missing.push('رقم العملية');
    if (!recentDate(t)) missing.push('تاريخ حديث');
    return { ok: missing.length === 0, missing: missing };
  }
  window.__gmVodafoneReceiptTextOk = textOk;
  function isVodafone() { return !!document.querySelector('[data-method="vodafone"].on'); }
  function expectedEgp() {
    var scopes = [document.querySelector('.pay-detail'), document.body];
    for (var i = 0; i < scopes.length; i++) {
      if (!scopes[i]) continue;
      var txt = normDigits(scopes[i].textContent || '');
      var m = txt.match(/([0-9][0-9,٬]*(?:\.[0-9]+)?)\s*(?:جنيه|EGP)/i);
      if (m) return Math.round(Number(m[1].replace(/[,٬]/g, '')));
    }
    return 0;
  }
  function note(msg, bad) {
    var el = document.getElementById('rcpt-ok');
    if (el) { el.textContent = msg; el.style.color = bad ? '#C62828' : ''; el.style.fontWeight = bad ? '700' : ''; }
  }
  function gate() {
    var btn = document.getElementById('subrcpt');
    var input = document.getElementById('rcpt');
    if (!btn) return;
    if (isVodafone()) btn.disabled = !(input && input.files[0] && okSig === sig(input.files[0]));
    else if (btn.disabled && btn.dataset.gmVfGate) btn.disabled = false;
    btn.dataset.gmVfGate = isVodafone() ? '1' : '';
  }
  async function validate(file) {
    var expected = expectedEgp();
    if (!expected) return 'تعذر تحديد مبلغ الطلب بالجنيه، تواصل معنا على واتساب قبل الدفع.';
    if (!file || !/^image\//.test(file.type || '')) return 'ارفع سكرين شوت إيصال فودافون كاش كصورة، وليس ملفًا آخر.';
    if (file.size < 15000) return 'الصورة صغيرة وغير واضحة، ارفع سكرين شوت إيصال فودافون كاش كاملًا وواضحًا.';
    var bmp;
    try { bmp = await createImageBitmap(file); } catch (e) { return 'تعذر قراءة الصورة، ارفع سكرين شوت إيصال فودافون كاش واضحًا.'; }
    if (bmp.width < 600 || bmp.height < bmp.width * 1.1) return 'الصورة لا تبدو سكرين شوت إيصال فودافون كاش كاملًا، ارفع الإيصال كله بصورة عمودية واضحة.';
    try {
      if (!window.Tesseract) await new Promise(function (res, rej) { var s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
      var worker = await Tesseract.createWorker('ara+eng');
      var texts = [];
      try {
        var r1 = await worker.recognize(bmp); texts.push(String(r1.data.text || ''));
        var sc = Math.min(2.5, Math.max(1, 1600 / bmp.width));
        var c = document.createElement('canvas'); c.width = Math.round(bmp.width * sc); c.height = Math.round(bmp.height * sc);
        var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
        var r2 = await worker.recognize(c); texts.push(String(r2.data.text || ''));
      } finally { await worker.terminate(); }
      var res = textOk(texts.join(' \n '), expected);
      if (!res.ok) return 'الإيصال مرفوض: لا يظهر فيه ' + res.missing.join('، ') + '. ارفع سكرين شوت إيصال فودافون كاش الحقيقي للتحويل إلى ' + VF_NUMBER + ' بمبلغ ' + expected.toLocaleString('en') + ' جنيه.';
      return null;
    } catch (e) {
      return 'تعذر التحقق من الإيصال الآن، جرّب صورة أوضح أو أعد المحاولة بعد قليل.';
    }
  }
  window.__gmValidateVodafoneReceipt = validate;
  document.addEventListener('change', function (e) {
    if (!e.target || e.target.id !== 'rcpt' || !isVodafone()) return;
    var input = e.target, file = input.files[0];
    okSig = ''; gate();
    if (!file) return;
    note('جاري التحقق من إيصال فودافون كاش…', false);
    validate(file).then(function (msg) {
      if (msg) { input.value = ''; okSig = ''; note(msg, true); gate(); }
      else { okSig = sig(file); note('✓ تم التحقق من إيصال فودافون كاش: ' + file.name, false); gate(); }
    });
  }, true);
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('#subrcpt') : null;
    if (!btn || !isVodafone()) return;
    var input = document.getElementById('rcpt');
    var file = input && input.files[0];
    if (file && okSig === sig(file)) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    if (!file) { note('اختر سكرين شوت إيصال فودافون كاش أولًا.', true); return; }
    note('جاري التحقق من إيصال فودافون كاش قبل الإرسال…', false);
    validate(file).then(function (msg) {
      if (msg) { input.value = ''; okSig = ''; note(msg, true); gate(); }
      else { okSig = sig(file); note('✓ تم التحقق من إيصال فودافون كاش، اضغط إرسال الإيصال.', false); gate(); }
    });
  }, true);
  __gmWatch(gate);
  gate();
})();

/* gm-fix-20261225: Saudi/Thailand/Montenegro/Schengen/Brazil/Colombia/visas headings/footer links (prices unchanged) */
;(function(){try{
var R=function(h,a,b){return h.split(a).join(b);};
var dedupe=function(h,s){var p=h.split(s);if(p.length>2)return p[0]+s+p.slice(1).join('');return h;};
try{var co=DETAILS.Colombia;if(co){co.docs=['جواز سفر ساري بحالة جيدة وبه صفحتان فارغتان على الأقل','صورتان شخصيتان حديثتان 3x3 ملونتان بخلفية بيضاء','إثبات قدرة مالية كافية للإقامة كسائح (كشف حساب بنكي)','إثبات عمل'];co.docs_en=['A valid passport in good condition with at least two blank pages','Two recent 3x3 colour photos on a white background','Proof of sufficient funds for a tourist stay (bank statement)','Proof of employment','Return or onward ticket'];if(co.form&&!co.form.some(function(f){return f[0]==='employment';}))co.form.push(['employment','إثبات العمل',true,'Proof of employment']);}}catch(e){}
var _vd=vDest;vDest=function(en){var h=_vd.apply(this,arguments);try{if(typeof h!=='string')return h;
if(en==='Saudi Arabia'){h=R(h,'تأشيرة عند الوصول لجنسيتك.','تأشيرة إلكترونية تُقدَّم قبل السفر.');h=R(h,'Visa on arrival for your nationality.','An e-visa applied for before travel.');h=R(h,'تُطلب هذه التأشيرة من السفارة أو مركز التأشيرات قبل السفر. نراجع متطلباتك، ونؤكد لك المستندات والرسوم قبل أي دفع.','');h=R(h,'This visa is applied for at the embassy or the visa centre before travel. We check your requirements and confirm the papers and the fee before anything is paid.','');h=R(h,'الشروط تُؤكدها السفارة وشركة الطيران وقت السفر.','الشروط تؤكدها شركة الطيران وقت السفر.');h=R(h,'The embassy and the airline confirm the conditions at travel time.','The airline confirms the conditions at travel time.');}
if((en==='Qatar'||/qatar|hayya/i.test(en||'')||location.hash.indexOf('/apply/qa')>-1)){h=R(h,'تأشيرة عند الوصول لجنسيتك، تُستخرج عند الوصول، ولا يوجد تقديم من خلالنا.','تأشيرة هيّا إلكترونية تُقدَّم قبل السفر، إقامة 30 يومًا.');h=R(h,'تأشيرة عند الوصول لجنسيتك.','تأشيرة هيّا إلكترونية تُقدَّم قبل السفر، إقامة 30 يومًا.');h=R(h,'Visa on arrival for your nationality. It is issued at the border; no application through us.','Hayya e-visa applied for before travel, 30-day stay.');h=R(h,'Visa on arrival for your nationality.','Hayya e-visa applied for before travel, 30-day stay.');} if(en==='Thailand'){h=dedupe(h,'تأشيرة إلكترونية تُقدَّم قبل السفر.');h=dedupe(h,'An e-visa applied for before travel.');}
if(en==='Montenegro'){h=R(h,'بدون تأشيرة لجنسيتك.','مطلوب تأشيرة من السفارة.');h=R(h,'Visa-free for your nationality.','Embassy visa required.');h=R(h,'<li>بيانات التواصل (واتساب وبريد إلكتروني)</li>','<li>كشف حساب بنكي</li><li>إثبات عمل</li><li>بيانات التواصل (واتساب وبريد إلكتروني)</li>');h=R(h,'<li>Contact details (WhatsApp and email)</li>','<li>Bank statement</li><li>Proof of employment</li><li>Contact details (WhatsApp and email)</li>');}
if(en==='Schengen'){h=R(h,'شامل كل الرسوم','حجز موعد سفارة');h=R(h,'All fees included','Embassy appointment booking');h=R(h,'تأشيرة إلكترونية تُقدَّم قبل السفر.','حجز موعد في السفارة، ومطلوب تأشيرة من السفارة.');h=R(h,'An e-visa applied for before travel.','Embassy appointment booking; an embassy visa is required.');h=R(h,'<li>بيانات التواصل (واتساب وبريد إلكتروني)</li>','<li>كشف حساب بنكي</li><li>إثبات عمل</li><li>بيانات التواصل (واتساب وبريد إلكتروني)</li>');h=R(h,'<li>Contact details (WhatsApp and email)</li>','<li>Bank statement</li><li>Proof of employment</li><li>Contact details (WhatsApp and email)</li>');} if((en==='Qatar'||/qatar|hayya/i.test(en||'')||location.hash.indexOf('/apply/qa')>-1)){h=R(h,'تأشيرة عند الوصول لجنسيتك، تُستخرج عند الوصول، ولا يوجد تقديم من خلالنا.','تأشيرة هيّا إلكترونية تُقدَّم قبل السفر، إقامة 30 يومًا.');h=R(h,'تأشيرة عند الوصول لجنسيتك.','تأشيرة هيّا إلكترونية تُقدَّم قبل السفر، إقامة 30 يومًا.');h=R(h,'Visa on arrival for your nationality. It is issued at the border; no application through us.','Hayya e-visa applied for before travel, 30-day stay.');h=R(h,'Visa on arrival for your nationality.','Hayya e-visa applied for before travel, 30-day stay.');}
}catch(e){}return h;};
var _vv=vVisas;vVisas=function(){var h=_vv.apply(this,arguments);try{if(typeof h!=='string')return h;
h=h.replace(/<\/span><span class="muted" style="font-size:12px">(\d+)<\/span>/g,'</span> <span class="muted" style="font-size:12px">$1</span>');
h=R(h,'مطلوب مطلوب تأشيرة من السفارة','مطلوب تأشيرة من السفارة');
h=R(h,'Required Embassy visa required','Embassy visa required');
if(h.indexOf('#/apply/dest/Schengen')===-1){var link='<span class="apply-link" data-apply="#/apply/dest/Schengen" style="display:inline-block;cursor:pointer;margin-top:6px;padding:5px 10px;border:1.5px solid #0B4F3F;border-radius:9px;color:#0B4F3F;background:#F4FAF6;font-size:11px;font-weight:800;text-decoration:none" >\u2192 '+(LANG==='en'?'Apply for the visa here':'قدم لطلب التأشيرة من هنا')+'</a>';var pt=LANG==='en'?'EGP 3,500 to 5,000':'من 3,500 إلى 5,000 جنيه';var pi=h.indexOf(pt);if(pi>-1){var pe=h.indexOf('</div>',pi);if(pe>-1)h=h.slice(0,pe+6)+link+h.slice(pe+6);}}
}catch(e){}return h;};
var _va=vApply;vApply=function(kind,en){var h=_va.apply(this,arguments);try{if(typeof h!=='string')return h;
if(en==='Brazil'){try{h=h.replace(/(<div class="hdr-sub">\s*(?:Price|السعر):\s*<bdi>[^<]*<\/bdi>)/,function(m0){return m0+(LANG==='en'?' + about USD 80 separate embassy fee':' + نحو 80 دولارًا رسم سفارة منفصل');});}catch(e){}h=R(h,'السعر: 3,000 جنيه','السعر: 3,000 جنيه + نحو 80 دولارًا رسم سفارة منفصل');h=R(h,'Price: EGP 3,000','Price: EGP 3,000 + about USD 80 separate embassy fee');h=R(h,'Price: 3,000 EGP','Price: 3,000 EGP + about USD 80 separate embassy fee');}
if(en==='Schengen'){h=R(h,'تُطلب من السفارة — السعر يُؤكَّد قبل الدفع','حجز موعد سفارة — السعر: 3,500–5,000 جنيه');h=R(h,'Embassy visa \u2014 price confirmed before payment','Embassy appointment booking \u2014 Price: EGP 3,500\u20135,000');}
}catch(e){}return h;};
var _al=applyLang;applyLang=function(){var r=_al.apply(this,arguments);try{
document.querySelectorAll('.site-index a[href^="/ar/"], .site-index a[href^="/en/"]').forEach(function(a){var href=a.getAttribute('href');a.setAttribute('href',LANG==='en'?href.replace(/^\/ar\//,'/en/'):href.replace(/^\/en\//,'/ar/'));});
document.querySelectorAll('footer .lang a').forEach(function(a){a.setAttribute('href',LANG==='en'?'/ar/':'/en/');});
}catch(e){}return r;};
}catch(e){}})();

/* gm-fix3-20261225: tolerant text fixes */
;(function(){try{
var _vd2=vDest;vDest=function(en){var h=_vd2.apply(this,arguments);try{if(typeof h!=='string')return h;
if(en==='Saudi Arabia'){h=h.replace(/عند الوصول[^<.]*لجنسيتك/,'إلكترونية قبل السفر');h=h.replace(/Visa on arrival for your nationality\./,'An e-visa applied for before travel.');h=h.replace(/<li[^>]*>[^<]*تواريخ السفر وخط الرحلة[^<]*<\/li>/g,'');h=h.replace(/<li[^>]*>[^<]*بيانات الإقامة[^<]*<\/li>/g,'');h=h.replace(/<li[^>]*>[^<]*Travel dates and itinerary[^<]*<\/li>/g,'');h=h.replace(/<li[^>]*>[^<]*Accommodation[^<]*<\/li>/g,'');}
if(en==='Thailand'){var seen=0;h=h.replace(/تأشيرة إلكترونية[^<]*قبل السفر\./g,function(m){seen++;return seen>1?'':m;});var seenEn=0;h=h.replace(/An e-visa applied for before travel\./g,function(m){seenEn++;return seenEn>1?'':m;});}
if(en==='Montenegro'){h=h.replace(/بدون[^<.]*لجنسيتك\.?/,'مطلوب تأشيرة من السفارة.');h=h.replace(/Visa-free for your nationality\./,'Embassy visa required.');if(h.indexOf('كشف حساب بنكي</li>')===-1)h=h.replace('بيانات التواصل','كشف حساب بنكي</li><li>إثبات عمل</li><li>بيانات التواصل');if(h.indexOf('Bank statement</li>')===-1)h=h.replace('Contact details','Bank statement</li><li>Proof of employment</li><li>Contact details');}
if(en==='Schengen'){h=h.replace(/تأشيرة إلكترونية[^<]*قبل السفر\./,'حجز موعد في السفارة، ومطلوب تأشيرة من السفارة.');h=h.replace(/An e-visa applied for before travel\./,'Embassy appointment booking; an embassy visa is required.');}
}catch(e){}return h;};
var _vv2=vVisas;vVisas=function(){var h=_vv2.apply(this,arguments);try{if(typeof h!=='string')return h;h=h.replace(/(تأشيرة إلكترونية|مطلوب تأشيرة من السفارة|E-visa|Embassy visa required)(\d+)/g,'$1 $2');h=h.replace(/مطلوب\s+مطلوب/g,'مطلوب');}catch(e){}return h;};
var _va2=vApply;vApply=function(kind,en){var h=_va2.apply(this,arguments);try{if(typeof h!=='string')return h;if(en==='Brazil'&&h.indexOf('80 دولار')===-1)h=h.replace('3,000 جنيه','3,000 جنيه + نحو 80 دولارًا رسم سفارة منفصل');if(en==='Brazil'&&h.indexOf('USD 80')===-1)h=h.replace('EGP 3,000','EGP 3,000 + about USD 80 separate embassy fee');}catch(e){}return h;};
}catch(e){}})();

/* gm-fix4-20261225: dest renderer + heading count spacing */
;(function(){try{
var fix=function(en,h){try{if(typeof h!=='string')return h;
if(en==='Saudi Arabia'){h=h.replace(/عند الوصول[^<.]*لجنسيتك/,'إلكترونية قبل السفر');h=h.replace(/Visa on arrival for your nationality\./,'An e-visa applied for before travel.');h=h.replace(/تُطلب هذه التأشيرة من السفارة[^<]*قبل أي دفع\./,'');h=h.replace(/This visa is applied for at the embassy[^<]*before anything is paid\./,'');h=h.replace(/<li[^>]*>[^<]*تواريخ السفر وخط الرحلة[^<]*<\/li>/g,'');h=h.replace(/<li[^>]*>[^<]*بيانات الإقامة[^<]*<\/li>/g,'');}
if(en==='Thailand'){var seen=0;h=h.replace(/تأشيرة إلكترونية[^<]*قبل السفر\./g,function(m){seen++;return seen>1?'':m;});var seenEn=0;h=h.replace(/An e-visa applied for before travel\./g,function(m){seenEn++;return seenEn>1?'':m;});}
if(en==='Montenegro'){h=h.replace(/بدون[^<.]*لجنسيتك\.?/,'مطلوب تأشيرة من السفارة.');h=h.replace(/Visa-free for your nationality\./,'Embassy visa required.');if(h.indexOf('كشف حساب بنكي</li>')===-1)h=h.replace('بيانات التواصل','كشف حساب بنكي</li><li>إثبات عمل</li><li>بيانات التواصل');if(h.indexOf('Bank statement</li>')===-1)h=h.replace('Contact details','Bank statement</li><li>Proof of employment</li><li>Contact details');}
if(en==='Schengen'){h=h.replace(/شامل كل الرسوم/g,'حجز موعد سفارة');h=h.replace(/All fees included/g,'Embassy appointment booking');h=h.replace(/تأشيرة إلكترونية[^<]*قبل السفر\./,'حجز موعد في السفارة، ومطلوب تأشيرة من السفارة.');h=h.replace(/An e-visa applied for before travel\./,'Embassy appointment booking; an embassy visa is required.');}
}catch(e){}return h;};
if(typeof vDest5==='function'){var _v5=vDest5;vDest5=function(en){return fix(en,_v5.apply(this,arguments));};}
var _vd4=vDest;vDest=function(en){return fix(en,_vd4.apply(this,arguments));};
var _vv4=vVisas;vVisas=function(){var h=_vv4.apply(this,arguments);try{if(typeof h==='string')h=h.replace(/(تأشيرة إلكترونية|مطلوب تأشيرة من السفارة|E-visa|Embassy visa required)(<\/span><span[^>]*>)(\d+)/g,'$1 $2$3');}catch(e){}return h;};
}catch(e){}})();

/* gm-fix5-20261225: post-render dest note/docs correction */
;(function(){try{var _al5=applyLang;applyLang=function(){var r=_al5.apply(this,arguments);try{var hsh=decodeURIComponent(location.hash||'');var en=LANG==='en';var notes=document.querySelectorAll('#app .note:not(.red)');var setNote=function(txt){notes.forEach(function(el){el.textContent=txt;});};
if(hsh.indexOf('#/dest/Saudi Arabia')>-1){setNote(en?'An e-visa applied for before travel.':'تأشيرة إلكترونية تُقدَّم قبل السفر.');document.querySelectorAll('#app li').forEach(function(li){if(/تواريخ السفر وخط الرحلة|بيانات الإقامة|Travel dates and itinerary|Accommodation details/.test(li.textContent))li.remove();});}
if(hsh.indexOf('#/dest/Thailand')>-1&&notes.length>1){for(var i=1;i<notes.length;i++)notes[i].remove();}
if(hsh.indexOf('#/dest/Montenegro')>-1){setNote(en?'Embassy visa required.':'مطلوب تأشيرة من السفارة.');var lis=document.querySelectorAll('#app li');var hasBank=false;lis.forEach(function(li){if(/كشف حساب بنكي|Bank statement/.test(li.textContent))hasBank=true;});if(!hasBank)lis.forEach(function(li){if(/بيانات التواصل|Contact details/.test(li.textContent)){var b=document.createElement('li');b.textContent=en?'Bank statement':'كشف حساب بنكي';var j=document.createElement('li');j.textContent=en?'Proof of employment':'إثبات عمل';li.parentNode.insertBefore(b,li);li.parentNode.insertBefore(j,li);}});}
if(hsh.indexOf('#/dest/Schengen')>-1){setNote(en?'Embassy appointment booking; an embassy visa is required.':'حجز موعد في السفارة، ومطلوب تأشيرة من السفارة.');}
}catch(e){}return r;};}catch(e){}})();

/* gm-fix6-20261225: visas section heading count spacing */
;(function(){try{var _al6=applyLang;applyLang=function(){var r=_al6.apply(this,arguments);try{document.querySelectorAll('#app .sec-title').forEach(function(el){el.childNodes.forEach(function(n){if(n.nodeType===3)n.textContent=n.textContent.replace(/(E-visa|Embassy visa required|تأشيرة إلكترونية|مطلوب تأشيرة من السفارة)(\d+)/g,'$1 $2');});var spans=el.querySelectorAll('span');if(spans.length>1&&/^\d+$/.test(spans[spans.length-1].textContent.trim())&&!/\s$/.test(spans[0].textContent))spans[0].textContent=spans[0].textContent+' ';});}catch(e){}return r;};}catch(e){}})();

/* gm-fix7-20261225: Qatar/contact once; every country docs complete in page+form ar/en;
   passport+photo-only countries have no extra docs slot and no job/bank/work questions;
   Bangladeshi nationality in form; Turkey title for all nationalities; Madagascar tier price;
   approx duplicates removed for Qatar/Saudi/Thailand/Brazil/Turkey; invitation month+year only. */
;(function(){try{
var PAS=['passport','صورة الجواز (صفحة البيانات)',true,'Passport photo (bio page)'];
var PHO=['photo','صورة شخصية حديثة بخلفية بيضاء',true,'Recent personal photo on a white background'];
var BAN=['bank','كشف حساب بنكي حديث يوضح القدرة المالية',true,'Recent bank statement showing sufficient funds'];
var WRK=['work','إثبات عمل أو سجل تجاري',true,'Proof of employment or commercial register'];
var FLI=['flight',true];
var HOT=['hotel',true];
var INS=['insurance',true,'Valid travel medical insurance'];
var VAC=['vaccination','شهادة تطعيم دولية سارية (الحمى الصفراء عند الانطباق)',false,'Valid international vaccination certificate (yellow fever if applicable)'];
var PP=[PAS,PHO];
var FULL=[PAS,PHO,BAN,WRK];
var DOCS={
'Serbia':[['passport','جواز سفر ساري 90 يومًا على الأقل بعد مغادرة صربيا، به صفحتان فارغتان متتاليتان وصادر خلال آخر 10 سنوات',true,'Valid passport (at least 90 days after leaving Serbia, two consecutive blank pages, issued within the last 10 years)'],['photo','صورة شخصية 3.5×4.5 سم',true,'Photo 3.5x4.5 cm'],['purpose','إثبات غرض وسبب الإقامة في صربيا',true,'Proof of the purpose and reasons for the stay in Serbia'],BAN],
'Moldova':FULL,'Bhutan':[PAS,PHO],'Burkina Faso':[PAS,PHO,BAN,VAC],
'DR Congo':[PAS,PHO,VAC],'Equatorial Guinea':[PAS,PHO,BAN],
'Guinea':[PAS,PHO,VAC],'Ivory Coast':[PAS,PHO],
'Lesotho':[PAS,PHO,BAN],'Malawi':[PAS,PHO,BAN],
'Nicaragua':[PAS,PHO,BAN,WRK],'Papua New Guinea':[PAS,PHO,BAN],
'Sierra Leone':[PAS,PHO,BAN,VAC],'South Sudan':[PAS,PHO,VAC],
'Somalia':[PAS,PHO],'Chad':[PAS,PHO,VAC],
'Solomon Islands':[PAS,PHO,BAN],'Brazil':FULL,'Malaysia':[PAS],
'Montserrat':[PAS,PHO,BAN],'Philippines':[PAS,PHO,['bank','كشف حساب بنكي برصيد 3,000 دولار أمريكي على الأقل أو ما يعادله، يوضح اسم صاحب الحساب ورقمه والرصيد والعملة',true,'Bank statement with at least USD 3,000 or equivalent, showing account holder name, number, balance and currency']],
'South Korea':[PAS,PHO,['bank','كشف حساب بنكي لآخر 3 شهور',true,'Bank statement for the last 3 months'],WRK,['residence','إقامة قانونية عند التقديم من خارج بلد الجنسية',false,'Legal residence when applying outside the country of nationality']],
'Georgia':PP,'Oman':PP,'India':PP,'Myanmar':PP,'Kyrgyzstan':PP,'Cuba':PP,'Madagascar':PP,'Benin':PP,
'Turkey':[PAS,PHO,['supporting','تأشيرة أو إقامة سارية من شنغن أو أمريكا أو بريطانيا أو أيرلندا إن كانت مطلوبة لجنسيتك وسنك',false,'Valid Schengen, US, UK or Ireland visa or residence permit if required for your nationality and age']] };
try{if(typeof DETAILS!=='undefined'){Object.keys(DOCS).forEach(function(k){DETAILS[k]=Object.assign({},DETAILS[k]||{},{docs:DOCS[k].map(function(d){return d[1];}),docs_en:DOCS[k].map(function(d){return d[3];}),form:DOCS[k]});});}}catch(e){}
var _pf7=productFor;productFor=function(kind,en){var p=_pf7.apply(this,arguments);try{if(p&&DOCS[en])p.docs=DOCS[en].map(function(d){return d.slice();});
if(p&&en==='Turkey'){p.title=(typeof LANG!=='undefined'&&LANG==='en')?'Turkey e-visa':'تأشيرة تركيا الإلكترونية';p.title_en='Turkey e-visa';}
if(p&&en==='Madagascar'){p.ptext=(typeof LANG!=='undefined'&&LANG==='en')?'from $91 to $97':'من $91 إلى $97';}
}catch(e){}return p;};
var _va7=vApply;vApply=function(kind,en){var h=_va7.apply(this,arguments);try{if(typeof h!=='string')return h;
var doc=new DOMParser().parseFromString(h,'text/html');var ar=typeof LANG==='undefined'||LANG!=='en';
var nat=doc.querySelector('select[name="nationality"]');
if(nat&&!nat.querySelector('option[value="بنغلاديشي"]')){var o=doc.createElement('option');o.value='بنغلاديشي';o.textContent=ar?'بنغلاديشي':'Bangladeshi';if(typeof state!=='undefined'&&(state.nat==='بنغلاديشي'||state.nat==='بنغلاديش')){nat.querySelectorAll('option').forEach(function(x){x.removeAttribute('selected');});o.selected=true;o.setAttribute('selected','');}nat.appendChild(o);}
var f=doc.querySelector('#f0');
if(f&&DOCS[en]){var ks=DOCS[en].map(function(d){return d[0];}).sort().join(',');
  if(ks==='passport,photo'){f.querySelectorAll('label').forEach(function(l){if(/الوظيفة|كشف حساب|إثبات عمل|سجل تجاري|job|bank statement|proof of employment/i.test(l.textContent))l.remove();});}
  var note=f.querySelector('.note');if(note)note.textContent=(ar?'المستندات المطلوبة: ':'Required documents: ')+DOCS[en].map(function(d){return ar?d[1]:d[3];}).join(ar?'، ':', ')+'.';}
if(f&&kind==='qa'&&!f.querySelector('[name="name"]')){
  f.querySelectorAll('label').forEach(function(l){if(/الوظيفة|كشف حساب|إثبات عمل|سجل تجاري|job|bank statement|proof of employment/i.test(l.textContent))l.remove();});
  var extra='<label class="f"><span>'+(ar?'الاسم الكامل *':'Full name *')+'</span><input class="in" name="name" required value="'+esc(draft.data.name||'')+'"></label><label class="f"><span>'+(ar?'رقم التواصل (اتصال واتساب) *':'Contact number (calls and WhatsApp) *')+'</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" value="'+esc(draft.data.phone||'')+'"></label><label class="f"><span>'+(ar?'البريد الإلكتروني *':'Email *')+'</span><input class="in ltr" name="email" type="email" required value="'+esc(draft.data.email||'')+'"></label>';
  var btn=f.querySelector('div[style*="display:flex"]');if(btn)btn.insertAdjacentHTML('beforebegin',extra);else f.insertAdjacentHTML('beforeend',extra);
  var qn=f.querySelector('.note');if(qn)qn.textContent=ar?'المستندات المطلوبة: صورة الجواز، الصورة الشخصية.':'Required documents: Passport photo, Personal photo.';}
if(f&&en==='Madagascar'&&!f.querySelector('[name="tier"]')){
  var tier='<label class="f"><span>'+(ar?'مدة التأشيرة *':'Visa duration *')+'</span><select class="in" name="tier" required><option value="30">'+(ar?'حتى 30 يومًا - $91':'Up to 30 days - $91')+'</option><option value="60">'+(ar?'من 31 إلى 60 يومًا - $97':'31 to 60 days - $97')+'</option></select></label>';
  var b2=f.querySelector('div[style*="display:flex"]');if(b2)b2.insertAdjacentHTML('beforebegin',tier);}
h=doc.body.innerHTML;}catch(e){}return h;};
document.addEventListener('submit',function(e){try{if(e.target.id==='f0'&&draft.kind==='qa'){e.preventDefault();e.stopImmediatePropagation();var fd=Object.fromEntries(new FormData(e.target));if((fd.phone||'').replace(/\D/g,'').length<8){toast(LANG==='en'?'Invalid mobile number':'رقم الموبايل غير صحيح');return;}Object.assign(draft.data,fd);draft.data.notready='';state.nat=fd.nationality;draft.step=2;route();}}catch(err){}},true);
function fix(){try{var en=document.documentElement.lang==='en';var hsh=location.hash||'';
if(hsh.indexOf('/apply/inv')>-1){document.querySelectorAll('select[aria-label="اليوم"],select[aria-label="Day"]').forEach(function(s){if(!s.value){s.value='1';s.dispatchEvent(new Event('change',{bubbles:true}));}var l=s.closest('label');s.style.display='none';});}
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var n;var arr=[];while(n=w.nextNode())arr.push(n);
arr.forEach(function(node){try{if(node.parentElement&&/OPTION|SCRIPT|STYLE/.test(node.parentElement.tagName))return;var v=node.nodeValue;var o=v;
v=v.replace(/NIPT (M12030013O)/g,'NUIS $1');
v=v.replace(/(تأشيرة إلكترونية|مطلوب تأشيرة من السفارة|E-visa|Embassy visa required)(\d+)/g,'$1 $2');
if(/apply\/(qa|dest\/(Qatar|Saudi|Thailand|Brazil|Turkey))/.test(hsh))v=v.replace(/\s*·\s*(83|87|314|55)\s*(دولار|USD)\s*\(تقريبي\)/g,'').replace(/\s*·\s*USD\s*(83|87|314|55)\s*\(approx\.\)/g,'');
if(v!==o)node.nodeValue=v;}catch(e){}});
}catch(e){}}
__gmWatch(fix);fix();
}catch(e){}})();


// Audit fix 2026-12-26b
(function(){var busy=false;function fix(){if(busy||!document.body)return;busy=true;try{
var en=(typeof LANG!=='undefined'&&LANG==='en');
if(!document.getElementById('gm-audit-css')){var st=document.createElement('style');st.id='gm-audit-css';st.textContent='.sec-title{gap:8px!important}.gm-upload-btn{margin:4px 0}.gm-file-list{font-size:13px;margin:4px 0}.gm-file-del{margin-inline-start:6px;cursor:pointer}';document.head.appendChild(st);}
document.querySelectorAll('input[type=file]').forEach(function(inp){if(inp.dataset.gmFix)return;inp.dataset.gmFix='1';inp.style.display='none';var btn=document.createElement('button');btn.type='button';btn.className='btn secondary gm-upload-btn';btn.textContent=en?(inp.multiple?'Choose files':'Choose file'):(inp.multiple?'اختر الملفات':'اختر ملفًا');btn.addEventListener('click',function(){inp.click();});var list=document.createElement('div');list.className='gm-file-list';inp.parentNode.insertBefore(btn,inp);inp.parentNode.insertBefore(list,inp.nextSibling);function render(){list.innerHTML='';Array.prototype.forEach.call(inp.files||[],function(f,i){var row=document.createElement('div');row.textContent=f.name;var del=document.createElement('button');del.type='button';del.className='gm-file-del';del.textContent='✕ '+(en?'Delete':'حذف');del.addEventListener('click',function(){try{var dt=new DataTransfer();Array.prototype.forEach.call(inp.files,function(g,j){if(j!==i)dt.items.add(g);});inp.files=dt.files;}catch(e){inp.value='';}inp.dispatchEvent(new Event('change',{bubbles:true}));render();});row.appendChild(del);list.appendChild(row);});}inp.addEventListener('change',render);});
var f2=document.getElementById('f2');if(f2&&f2.offsetParent!==null&&!f2.querySelector('.gm-docs-title')){var h=document.createElement('div');h.className='sec-title gm-docs-title';h.textContent=en?'Required documents':'المستندات المطلوبة';f2.insertBefore(h,f2.firstChild);}
document.querySelectorAll('button').forEach(function(b){var t=(b.textContent||'').trim();if(t==='التالي'||t==='Next'){var p=b.parentElement;if(p)p.querySelectorAll('button').forEach(function(x){var xt=(x.textContent||'').trim();if(xt==='الخلف'||xt==='Back')x.style.display='none';});}});
var reps=[[/في أي شهر تريد الدعوة؟/g,'في أي شهر تريد الدعوة؟'],[/اختار الدولة/g,'اختر الدولة'],[/عشان ندور/g,'للبحث'],[/License No\.:M/g,'Registration No.: M'],[/Address:Rruga/g,'Address: Rruga']];
var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);var arr=[];var n;while(n=w.nextNode())arr.push(n);arr.forEach(function(node){if(node.parentElement&&/OPTION|SCRIPT|STYLE/.test(node.parentElement.tagName))return;var v=node.nodeValue;if(!v)return;var nv=v;reps.forEach(function(r){nv=nv.replace(r[0],r[1]);});if(nv!==v)node.nodeValue=nv;});
}catch(e){}busy=false;}
__gmWatch(function(){setTimeout(fix,60);});setInterval(fix,1500);fix();})();
/* scroll restore 20261227 */;(function(){try{var K='gomia-scroll:';document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#/dest/"],a[href^="#/apply/"]');if(a){try{sessionStorage.setItem(K+location.hash,window.scrollY);sessionStorage.setItem('gomia-last-dest',a.getAttribute('href'));}catch(_){}}},true);function restore(){var y=null;try{y=sessionStorage.getItem(K+location.hash);}catch(_){}if(y!==null){var t=0;var iv=setInterval(function(){window.scrollTo(0,parseInt(y,10)||0);if(++t>8)clearInterval(iv);},80);}}window.addEventListener('hashchange',function(){setTimeout(restore,60);});}catch(_){}})();
/* schengen apply span 20261227 */document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-apply]");if(b){e.preventDefault();e.stopPropagation();location.hash=b.getAttribute("data-apply");}},true);
/* schengen visible apply 20261227 */;(function(){try{function add(){document.querySelectorAll('a[href="#/dest/Schengen"]').forEach(function(card){if(card.querySelector('[data-schengen-apply]'))return;var en=document.documentElement.lang==='en';var b=document.createElement('span');b.setAttribute('data-schengen-apply','1');b.setAttribute('data-apply','#/apply/dest/Schengen');b.textContent=(en?'\u2190 Apply for the visa here':'\u2192 قدم لطلب التأشيرة من هنا');b.style.cssText='flex:0 0 100px;min-width:0;display:flex;align-items:center;justify-content:center;gap:2px;border:1.5px solid #0B4F3F;border-radius:9px;padding:5px 3px;margin:0 2px;color:#0B4F3F;font-size:10px;font-weight:800;line-height:1.2;text-align:center;background:#F4FAF6;cursor:pointer';card.appendChild(b);});}add();window.addEventListener('hashchange',function(){setTimeout(add,80);});}catch(_){}})();
/* schengen visible apply v2 20261227 */;(function(){function add(){try{document.querySelectorAll('a[href="#/dest/Schengen"]').forEach(function(card){if(card.querySelector('[data-schengen-apply]'))return;var en=document.documentElement.lang==='en';var b=document.createElement('span');b.setAttribute('data-schengen-apply','1');b.setAttribute('data-apply','#/apply/dest/Schengen');b.textContent=(en?'Apply for the visa here':'قدم لطلب التأشيرة من هنا');b.style.cssText='flex:0 0 100px;min-width:0;display:flex;align-items:center;justify-content:center;border:1.5px solid #0B4F3F;border-radius:9px;padding:5px 3px;margin:0 2px;color:#0B4F3F;font-size:10px;font-weight:800;line-height:1.2;text-align:center;background:#F4FAF6;cursor:pointer';card.appendChild(b);});}catch(_){}}var _sn=0,_si=setInterval(function(){add();if(++_sn>12||document.querySelector("[data-schengen-apply]"))clearInterval(_si);},700);add();})();
/*form-action-row*/(function(){function fix(){document.querySelectorAll('button').forEach(function(b){if(!/(إرسال الطلب|Submit|Send application)/i.test(b.textContent))return;var row=b.parentElement;if(!row||row.dataset.tidyRow)return;row.dataset.tidyRow='1';row.style.cssText+=';display:flex;gap:8px;align-items:stretch;flex-wrap:nowrap;margin-bottom:calc(84px + env(safe-area-inset-bottom))';[].slice.call(row.children).forEach(function(c,i){c.style.cssText+=';flex:'+(i===0?'0 1 76px':'1 1 0')+';min-width:0;font-size:12px;line-height:1.35;padding:10px 8px;text-align:center;display:flex;align-items:center;justify-content:center'})})}var n=0,iv;function run(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},500)}addEventListener('hashchange',run);document.addEventListener('click',function(){setTimeout(run,300)},true);run()})();

/*malaysia-permit-fix*/(function(){function en(){return document.documentElement.lang==='en'||/Visas by nationality/.test(document.body.innerText||'')}function fix(){var E=en();document.querySelectorAll('a[href*="Malaysia"]').forEach(function(a){a.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=el.textContent;if(/Malaysia|ماليزيا/.test(t)&&t.length<60)el.textContent=E?'Malaysia entry permit':'تصريح دخول ماليزيا';else if(/(جنيه|EGP)/.test(t)&&/[0-9]/.test(t)&&t.length<80)el.textContent=E?'EGP 3,000':'3,000 جنيه';else if(/(تأشيرة|visa|eVisa)/i.test(t)&&t.length<140)el.textContent=E?'Required: passport photo and travel dates (from and to) only.':'المطلوب: صورة الجواز ومواعيد السفر من تاريخ إلى تاريخ فقط.'})});if(!/Malaysia/.test(location.hash))return;var app=document.getElementById('app')||document.body;app.querySelectorAll('h1,h2,.title,.dname').forEach(function(el){if(/Malaysia|ماليزيا/.test(el.textContent))el.textContent=E?'Malaysia entry permit':'تصريح دخول ماليزيا'});app.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=el.textContent;if(/(جنيه|EGP)/.test(t)&&/[0-9]/.test(t)&&t.length<90&&!/3,000/.test(t))el.textContent=t.replace(/[0-9][0-9,]*/,'3,000')});var files=[].slice.call(app.querySelectorAll('input[type=file]'));files.forEach(function(f,i){var box=f.closest('label,div');var txt=box?box.textContent:'';if(i>0&&!/جواز|passport/i.test(txt)){var wrap=f.closest('.doc,.upload,.field,label,div');if(wrap)wrap.style.display='none'}});app.querySelectorAll('li,.doc-item').forEach(function(el){var t=el.textContent;if(/(كشف حساب|صورة شخصية|bank|personal photo|إثبات عمل|شهادة تحركات|قيد عائلي)/i.test(t))el.style.display='none'});if(/apply/.test(location.hash)&&!document.getElementById('my-dates')){var dates=app.querySelectorAll('input[type=date]');if(dates.length<2){var d=document.createElement('div');d.id='my-dates';d.style.cssText='display:flex;gap:10px;margin:12px 0';d.innerHTML='<label style="flex:1">'+(E?'Travel from':'السفر من')+'<input type="date" required style="width:100%;padding:10px;border:1px solid #ccc;border-radius:10px"></label><label style="flex:1">'+(E?'Travel to':'السفر إلى')+'<input type="date" required style="width:100%;padding:10px;border:1px solid #ccc;border-radius:10px"></label>';var anchor=app.querySelector('input[type=file]');var host=anchor?anchor.closest('form,div'):app;if(host&&host.parentNode)host.parentNode.insertBefore(d,host.nextSibling);else app.appendChild(d)}}var note=document.getElementById('my-note');if(!note){note=document.createElement('p');note.id='my-note';note.textContent=E?'Required: passport photo and travel dates (from and to) only.':'المطلوب: صورة الجواز ومواعيد السفر من تاريخ إلى تاريخ فقط.';app.insertBefore(note,app.firstChild)}}var n=0,iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},600);addEventListener('hashchange',function(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},600)});fix()})();
/*malaysia-form-v2*/(function(){function fix(){if(!/Malaysia/.test(location.hash)||!/apply/.test(location.hash))return;var bad=/(كشف حساب|إثبات عمل|سجل تجاري|صورة شخصية|شهادة تحركات|قيد عائلي|إيصال|bank statement|proof of work|commercial register|personal photo|movement certificate|family record|receipt)/i;document.querySelectorAll('input[type=file]').forEach(function(f){var el=f;for(var i=0;i<5&&el;i++){if(bad.test(el.textContent||'')){el.remove();return}el=el.parentElement}});document.querySelectorAll('*').forEach(function(el){if(el.children.length===0&&bad.test(el.textContent||'')&&el.textContent.length<90){var b=el.closest('label,div');if(b&&b.querySelector('input[type=file]'))b.remove()}})}var n=0,iv;function run(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>25)clearInterval(iv)},500)}addEventListener('hashchange',run);document.addEventListener('click',function(){setTimeout(run,300)},true);run()})();
/*thailand-baht-equiv*/(function(){var MAP=[[/(مصري|Egypt)/i,'EGP','جنيه مصري','Egyptian pounds'],[/(يمني|Yemen)/i,'YER','ريال يمني','Yemeni rials'],[/(عراقي|Iraq)/i,'IQD','دينار عراقي','Iraqi dinars'],[/(سوري|Syria)/i,'SYP','ليرة سورية','Syrian pounds'],[/(لبناني|Lebanon)/i,'LBP','ليرة لبنانية','Lebanese pounds'],[/(فلسطيني|Palestin)/i,'ILS','شيكل','shekels'],[/(مغربي|Morocco)/i,'MAD','درهم مغربي','Moroccan dirhams'],[/(تونسي|Tunisia)/i,'TND','دينار تونسي','Tunisian dinars'],[/(جزائري|Algeria)/i,'DZD','دينار جزائري','Algerian dinars'],[/(سوداني|Sudan)/i,'SDG','جنيه سوداني','Sudanese pounds'],[/(ليبي|Libya)/i,'LYD','دينار ليبي','Libyan dinars'],[/(بنغلاديش|Bangladesh)/i,'BDT','تاكا','taka']];var rates=null,when='';function cur(){var s='';document.querySelectorAll('select').forEach(function(x){s+=' '+(x.value||'')+' '+(x.options[x.selectedIndex]?x.options[x.selectedIndex].text:'')});try{s+=' '+(localStorage.getItem('gomia-nat')||'')+' '+(localStorage.getItem('nat')||'')}catch(e){}for(var i=0;i<MAP.length;i++)if(MAP[i][0].test(s))return MAP[i];return MAP[0]}function fix(){if(!/Thailand/.test(location.hash)||!rates)return;var E=document.documentElement.lang==='en';var m=cur(),r=rates[m[1]];if(!r)return;var amt=Math.round(20000*r).toLocaleString('en-US');var txt=E?('Equivalent to approximately '+amt+' '+m[3]+' at the exchange rate ('+when+').'):('يعادل تقريبًا '+amt+' '+m[2]+' بسعر الصرف ('+when+').');var el=document.getElementById('thb-equiv');if(!el){el=document.createElement('p');el.id='thb-equiv';el.style.cssText='font-weight:700;margin:8px 0';var anchor=null;document.querySelectorAll('*').forEach(function(x){if(!anchor&&x.children.length===0&&/(20,000|20000)/.test(x.textContent)&&/(بات|baht|THB)/i.test(x.textContent))anchor=x});if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(el,anchor.nextSibling);else{var app=document.getElementById('app');if(app)app.appendChild(el)}}if(el.textContent!==txt)el.textContent=txt}fetch('https://open.er-api.com/v6/latest/THB').then(function(r){return r.json()}).then(function(j){rates=j.rates;when=(j.time_last_update_utc||'').slice(0,16);run()}).catch(function(){});var n=0,iv;function run(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},600)}addEventListener('hashchange',run);document.addEventListener('change',function(){setTimeout(run,300)},true);document.addEventListener('click',function(){setTimeout(run,300)},true)})();
/*remove-egypt-dest*/(function(){function fix(){document.querySelectorAll('a[href="#/dest/Egypt"],a[href="#/apply/dest/Egypt"]').forEach(function(a){a.remove()});var mon=document.querySelector('a[href="#/dest/Montenegro"]'),bra=document.querySelector('a[href="#/dest/Brazil"]');if(mon&&bra&&mon.parentNode===bra.parentNode&&mon.nextElementSibling!==bra)mon.parentNode.insertBefore(bra,mon.nextSibling)}var n=0,iv;function run(){n=0;clearInterval(iv);iv=setInterval(function(){fix();if(++n>20)clearInterval(iv)},600)}addEventListener('hashchange',run);run()})();

/*turkey-price-all-nats-20261229*/(function(){var _b2=applyEvisaBatch2;applyEvisaBatch2=function(){_b2();try{delete RETAIL_NAT['Turkey'];delete RETAIL_EGP_FROM['Turkey'];delete RETAIL_EUR['Turkey'];delete RETAIL['Turkey'];delete DEST_PRICE['Turkey'];RETAIL_EGP['Turkey']=3000;if(typeof ALB!=='undefined'&&ALB.tr45)ALB.tr45.egp=3000;}catch(e){}};})(); /*turkey-eligibility-20261228*/(function(){var _vaTR=vApply;vApply=function(kind,en){var h=_vaTR.apply(this,arguments);try{if(typeof h!=='string'||!(en==='Turkey'||kind==='tr45'))return h;var doc=new DOMParser().parseFromString(h,'text/html');var ar=typeof LANG==='undefined'||LANG!=='en';var f=doc.querySelector('#f0');if(!f||f.querySelector('[name="turkey_age"]'))return h;f.querySelectorAll('label').forEach(function(l){if(/كشف حساب|إثبات عمل|سجل تجاري|شهادة قيد|bank statement|proof of employment|commercial register|enrollment certificate/i.test(l.textContent))l.remove();});var yes=ar?'نعم':'Yes',no=ar?'لا':'No';function q(name,label){return '<label class="f"><span>'+label+' *</span><select class="in" name="'+name+'" required><option value="yes">'+yes+'</option><option value="no">'+no+'</option></select></label>';}var extra='<input type="hidden" name="hasbank" value="yes"><input type="hidden" name="haswork" value="yes">' + '<label class="f"><span>'+(ar?'ما سنّك؟ أهلية التأشيرة الإلكترونية التركية: فوق 45 سنة، أو أقل من 15 سنة، أو معك تأشيرة شنغن سارية *':'What is your age? Turkey e-visa eligibility: over 45, under 15, or holding a valid Schengen visa *')+'</span><select class="in" name="turkey_age" required><option value="over45">'+(ar?'عمري فوق 45 سنة':'I am over 45 years old')+'</option><option value="under15">'+(ar?'عمري أقل من 15 سنة':'I am under 15 years old')+'</option><option value="15to45">'+(ar?'عمري من 15 إلى 45 سنة':'I am 15 to 45 years old')+'</option></select></label>' + q('turkey_schengen',ar?'هل معك تأشيرة أو إقامة شنغن سارية؟':'Do you hold a valid Schengen visa or residence permit?') + q('turkey_return',ar?'هل معك تذكرة عودة مؤكدة؟':'Do you have a confirmed return ticket?') + q('turkey_hotel',ar?'هل معك حجز فندق؟':'Do you have a hotel booking?') + q('turkey_funds',ar?'هل معك إثبات مالي بمبلغ 50 دولارًا عن كل يوم إقامة؟':'Do you have proof of funds of USD 50 for each day of your stay?') + '<div class="note">'+(ar?'التأشيرة الإلكترونية التركية لمن سنّه فوق 45 سنة، أو أقل من 15 سنة، أو معه تأشيرة شنغن سارية، مع تذكرة عودة مؤكدة وحجز فندق وإثبات مالي بمبلغ 50 دولارًا عن كل يوم إقامة. ومن لا تنطبق عليه هذه الشروط فتأشيرته من السفارة.':'The Turkey e-visa is for applicants over 45, under 15, or holding a valid Schengen visa, with a confirmed return ticket, a hotel booking and proof of funds of USD 50 for each day of stay. If none of these applies to you, your visa is obtained from the embassy.')+'</div>';var btn=f.querySelector('div[style*="display:flex"]');if(btn)btn.insertAdjacentHTML('beforebegin',extra);else f.insertAdjacentHTML('beforeend',extra);h=doc.body.innerHTML;}catch(e){}return h;};})(); /*gm-ar-home-footer*/(function(){function f(){try{document.querySelectorAll('footer a').forEach(function(a){if((a.textContent||'').trim()==='\u0627\u0644\u0639\u0631\u0628\u064a\u0629'){if(a.getAttribute('href')!=='/#/')a.setAttribute('href','/#/');a.onclick=function(){try{localStorage.setItem('gm_lang','ar');}catch(e){}};}});}catch(e){}}new MutationObserver(function(){setTimeout(f,50);}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});setInterval(f,300);f();})();
/* gm-exh-canada-form-v1: Canada stays in invitations (USD 100-200), out of visas; choosing any invitation country goes straight to the data form */
;(function(){if(window.__gmExhFormV1)return;window.__gmExhFormV1=1;
function isExh(){return location.hash.indexOf('/exh')>-1;}
function isEn(){return (document.documentElement.lang||'').indexOf('en')===0;}
function ensureCanada(){if(!isExh())return;if(document.getElementById('gm-exh-head'))return;var f=document.getElementById('fexh');if(!f)return;var btns=[].slice.call(f.querySelectorAll('button[data-c]'));if(!btns.length)return;btns.forEach(function(x){if(/^(Canada|كندا)$/.test((x.textContent||'').trim())){x.disabled=false;x.removeAttribute('disabled');x.style.setProperty('pointer-events','auto','important');x.style.setProperty('position','relative','important');x.style.setProperty('z-index','9999','important');x.style.setProperty('visibility','visible','important');x.style.setProperty('opacity','1','important');try{var r=x.getBoundingClientRect();var el=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(el&&el!==x&&!x.contains(el)&&!el.contains(x))el.style.pointerEvents='none';}catch(e){}x.style.opacity='1';x.setAttribute('data-c','Canada');if(x.tagName==='BUTTON')x.type='button';if('value' in x)x.value='Canada';x.onclick=function(){showForm(x);};}});var has=btns.some(function(b){return b.offsetParent!==null&&(b.getAttribute('data-c')==='Canada'||/^(Canada|كندا)$/.test((b.textContent||'').trim()));});if(has)return;var us=btns.filter(function(b){return b.getAttribute('data-c')==='United States'||/United States|الولايات المتحدة/.test(b.textContent||'');})[0]||btns[0];var b=us.cloneNode(true);b.setAttribute('data-c','Canada');b.textContent=isEn()?'Canada':'كندا';b.style.cssText=us.style.cssText;us.parentNode.insertBefore(b,us);}
function showForm(btn){try{showFormInner(btn);}catch(e){var f=document.getElementById('fexh');if(f){var ci=f.querySelector('input[name=country]');if(ci)ci.value=btn.getAttribute('data-c')||'Canada';window.scrollTo(0,0);}}}function showFormInner(btn){var f=document.getElementById('fexh');if(!f)return;var ci=f.querySelector('input[name=country]');if(ci){ci.value=btn.getAttribute('data-c')||(btn.textContent||'').trim();ci.dispatchEvent(new Event('input',{bubbles:true}));ci.dispatchEvent(new Event('change',{bubbles:true}));}var name=(btn.textContent||'').trim();var en=isEn();var hidden=[];[].slice.call(f.children).forEach(function(k){if(k.querySelector&&k.querySelector('button[data-c]')){k.style.display='none';k.setAttribute('data-gm-picker','1');hidden.push(k);}});var old=document.getElementById('gm-exh-head');if(old)old.remove();var head=document.createElement('div');head.id='gm-exh-head';head.style.cssText='margin:0 0 14px;padding:14px;border:1px solid #d9e2ec;border-radius:14px;background:#f7fafc';var price=(btn.getAttribute('data-c')==='Canada')?'<div style="margin-top:6px;font-weight:700">'+(en?'Invitation price: USD 100\u2013200':'سعر الدعوة: من 100 إلى 200 دولار')+'</div>':'';head.innerHTML='<div style="font-size:18px;font-weight:800">'+(en?'Invitation to ':'دعوة إلى ')+name+'</div>'+price+'<button type="button" id="gm-exh-change" style="margin-top:10px;padding:8px 14px;border-radius:999px;border:1px solid #b8c6d6;background:#fff;font-weight:700">'+(en?'Change country':'تغيير الدولة')+'</button>';f.insertBefore(head,f.firstChild);var ch=document.getElementById('gm-exh-change');if(ch)ch.addEventListener('click',function(){head.remove();hidden.forEach(function(k){k.style.display='';});ensureCanada();window.scrollTo(0,0);});window.scrollTo(0,0);}
var gmClick=function(e){var b=e.target&&e.target.closest?e.target.closest('#fexh button[data-c],#fexh label[data-c],#fexh input[data-c]'):null;if(!b&&e.target&&e.target.closest){var t=e.target.closest('#fexh button,#fexh label');if(t&&/^(Canada|كندا)$/.test((t.textContent||'').trim())){t.setAttribute('data-c','Canada');b=t;}}if(!b){var f=document.getElementById('fexh');if(f){var cs=[].slice.call(f.querySelectorAll('button,label')).filter(function(x){return /^(Canada|كندا)$/.test((x.textContent||'').trim());});for(var i=0;i<cs.length;i++){var r=cs[i].getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){b=cs[i];b.setAttribute('data-c','Canada');break;}}}}if(!b)return;window.__gmExhSel=b;setTimeout(function(){showForm(b);},40);var n=0;var iv=setInterval(function(){n++;if(!document.getElementById('gm-exh-head')&&window.__gmExhSel)showForm(window.__gmExhSel);if(n>12)clearInterval(iv);},350);};window.addEventListener('click',gmClick,true);window.addEventListener('pointerdown',gmClick,true);
var mo=new MutationObserver(function(){ensureCanada();});
function start(){if(document.body){mo.observe(document.body,{childList:true,subtree:true});ensureCanada();}else setTimeout(start,200);}
start();setInterval(ensureCanada,500);window.addEventListener('hashchange',function(){setTimeout(ensureCanada,60);setTimeout(ensureCanada,400);setTimeout(ensureCanada,1200);});})();

/* ===== 2026-12-31 audit fix list (29 items). Appended last on purpose: it must win over every
   earlier patch layer. Data mutations run before each render; form rules wrap vApply. ===== */
;(function(){
  if (window.__gmF1231) return; window.__gmF1231 = 1;
  var EN = function(){ return typeof LANG !== 'undefined' && LANG === 'en'; };

  /* ---- papers: client's own documents only (items 2,3,4,5,6,7,8,9,10,11,12,15,16,17,18,19,23) ---- */
  var PAS  = ['passport','صورة الجواز (صفحة البيانات)',true,'Passport photo (bio page)'];
  var PHO  = ['photo','صورة شخصية حديثة بخلفية بيضاء',true,'Recent personal photo on a white background'];
  var BANK = ['bank','كشف حساب بنكي حديث يوضح القدرة المالية',true,'Recent bank statement showing sufficient funds'];
  var WORK = ['work','إثبات عمل أو سجل تجاري',true,'Proof of employment or commercial register'];
  var PP   = [PAS, PHO];

  var DOCS2 = {
    /* item 3: Qatar is passport + photo only */
    'Qatar': PP,
    /* item 4: Seychelles is passport + photo only */
    'Seychelles': PP,
    /* item 5: Tanzania is passport + photo only; the visa fee is not a client paper */
    'Tanzania': PP,
    /* item 6: Cambodia is passport + photo only */
    'Cambodia': PP,
    /* item 7: Ethiopia and Gabon are passport + photo only */
    'Ethiopia': PP,
    'Gabon': PP,
    /* item 8: Kenya is passport + photo only */
    'Kenya': PP,
    /* item 9: Malaysia entry permit is passport (+ travel dates, not a paper) */
    'Malaysia': [PAS],
    /* item 23: Djibouti is passport only; no contact details listed as a paper */
    'Djibouti': [PAS],
    /* item 17: Schengen is an appointment-only service: passport + payment receipt */
    'Schengen': [PAS, ['receipt','إيصال دفع رسوم الموعد',true,'Appointment fee payment receipt']],
    /* item 19: Côte d'Ivoire, one list for page and form */
    'Ivory Coast': PP,
    /* item 15: Albania tourist, passport + photo only for Egyptians */
    'Albania': PP,
    /* item 12: Colombia, the full client file in both languages and the form */
    'Colombia': [PAS, ['photo','صورتان شخصيتان حديثتان 3×3 بخلفية بيضاء',true,'Two recent 3x3 photos on a white background'], BANK, WORK],
    /* item 11: Australia, official papers only; visit plans and itinerary are ours, not the client's */
    'Australia': [PAS,
      ['identity','مستند هوية',true,'Identity document'],
      ['bank','إثبات أموال مفصّل لآخر 3 أشهر',true,'Detailed evidence of funds for the last 3 months'],
      ['ties','أسباب العودة وروابطك ببلد الإقامة',true,'Reasons to return and ties to your home country'],
      ['minor','نماذج إضافية لمن هم تحت 18 سنة عند الانطباق',false,'Additional forms for applicants under 18, where applicable'],
      ['translation','ترجمات معتمدة للمستندات غير الإنجليزية',false,'Certified translations of non-English documents']],
    /* item 10: Korea, bank statement for the last 3 months, mandatory for every nationality */
    'South Korea': [PAS, PHO,
      ['bank','كشف حساب بنكي لآخر 3 شهور',true,'Bank statement for the last 3 months'],
      WORK,
      ['residence','إقامة قانونية عند التقديم من خارج بلد الجنسية',false,'Legal residence when applying outside the country of nationality']],
    /* item 18: Kazakhstan, the invitation is ours to arrange, not a client paper */
    'Kazakhstan': [PAS],
    /* item 16: Montenegro, the full file in the form too */
    'Montenegro': [PAS, PHO, ['bank','كشف حساب بنكي لآخر 3 أشهر',true,'Bank statement for the last 3 months'], WORK],
    /* item 2: Bahrain, a clear papers box in the form */
    'Bahrain': [PAS, PHO, ['bank','كشف حساب بنكي لآخر 3 شهور',true,'Bank statement for the last 3 months']],
    'Bhutan': PP
  };

  /* countries whose requirement is passport + photo only: no travel date, no job/bank/work questions
     (the file's binding rule) */
  var NO_TRAVEL = ['Qatar','Seychelles','Tanzania','Cambodia','Ethiopia','Gabon','Kenya','Djibouti','Ivory Coast','Albania','Bhutan'];
  /* countries where the generic job / bank / work questions must go */
  var NO_QUESTIONS = NO_TRAVEL.concat(['Malaysia','Schengen','Bahrain','Montenegro','Antigua and Barbuda']);
  var WANT_DOCS_BOX = ['Bahrain','Montenegro','Schengen','Albania','Qatar','Seychelles','Tanzania','Cambodia','Ethiopia','Gabon','Kenya','Djibouti','Ivory Coast','Colombia','Australia','South Korea','Kazakhstan','Malaysia','Bhutan','Antigua and Barbuda'];

  /* ---- 1. papers into DETAILS (country page + productFor default) ---- */
  function applyDocs() {
    if (typeof DETAILS === 'undefined') return;
    Object.keys(DOCS2).forEach(function (k) {
      var rows = DOCS2[k];
      DETAILS[k] = Object.assign({}, DETAILS[k] || {}, {
        docs: rows.map(function (d) { return d[1]; }),
        docs_en: rows.map(function (d) { return d[3]; }),
        form: rows
      });
    });
    /* item 18: say who arranges the Kazakh invitation */
    DETAILS['Kazakhstan'] = Object.assign({}, DETAILS['Kazakhstan'] || {}, {
      cond_ar: 'تأشيرة إلكترونية تُطلب قبل السفر. الدخول عبر مطاري أستانا أو ألماتي فقط. الدعوة الكازاخية المعتمدة نستخرجها نحن، وليست ورقة مطلوبة منك.',
      cond_en: 'An e-visa applied for before travel. Entry is through Astana or Almaty airports only. We obtain the approved Kazakh invitation ourselves; it is not a paper you provide.'
    });
    /* item 13: Bhutan, honest inclusion wording in both languages */
    DETAILS['Bhutan'] = Object.assign({}, DETAILS['Bhutan'] || {}, {
      note: 'رسوم التأشيرة الرسمية 40 دولارًا للشخص (غير قابلة للاسترداد). رسم التنمية المستدامة (SDF) إلزامي ومنفصل ويدفعه المسافر: 100 دولار للشخص في الليلة (ساري حتى 31 أغسطس 2027). السعر المعروض يشمل رسوم التأشيرة وخدمتنا فقط.',
      noteEn: 'The official visa fee is USD 40 per person (non-refundable). The Sustainable Development Fee (SDF) is mandatory and separate, paid by the traveller: USD 100 per person per night (valid until 31 August 2027). The price shown covers the visa fee and our service only.'
    });
  }

  /* ---- 2. product docs (beats the older DOCS map) and travel/price flags ---- */
  function applyProducts() {
    if (typeof ALB !== 'undefined' && ALB) {
      var t = { inv:'Albania tourist invitation', tour:'Albania tourist e-visa', bh14:'Bahrain visa, 14 days', bh3m:'Bahrain visa, 3 months', bh1y:'Bahrain visa, 1 year', me:'Montenegro visa', inves:'Albania investor visa' };
      Object.keys(t).forEach(function (k) { if (ALB[k] && !ALB[k].title_en) ALB[k].title_en = t[k]; });
      if (ALB.tour) ALB.tour.docs = PP.slice();                       /* item 15 */
      if (ALB.me) ALB.me.docs = DOCS2['Montenegro'].slice();           /* item 16 */
      if (ALB.qa) ALB.qa.docs = PP.slice();                           /* item 3  */
      if (ALB.my) ALB.my.docs = [PAS].slice();                        /* item 9  */
      ['bh14','bh3m','bh1y'].forEach(function (k) { if (ALB[k]) ALB[k].docs = DOCS2['Bahrain'].slice(); }); /* item 2 */
      if (ALB.inves) ALB.inves.docs = [PAS, ['poa','توكيل (POA) مصدَّق من الخارجية وسفارة ألبانيا',true,'Power of attorney, attested by the foreign ministry and the Albanian embassy']];
    }
  }

  /* ---- 3. destination rows and prices (items 1,6,9,23) ---- */
  function applyRows() {
    if (typeof CAT === 'undefined' || !CAT || !CAT.byNat) return;
    function move(nat, en, ar, cc, to) {
      var L = (typeof STATS !== 'undefined' && STATS && STATS.lists) ? STATS.lists[nat] : null;
      if (!L) return;
      ['free','voa','eta','evisa','req'].forEach(function (k) { if (Array.isArray(L[k])) L[k] = L[k].filter(function (x) { return x[0] !== en; }); });
      if (!Array.isArray(L[to])) L[to] = [];
      L[to].push([en, ar, cc]);
      if (STATS.stats && STATS.stats[nat]) { ['free','voa','eta','evisa','req'].forEach(function (k) { STATS.stats[nat][k] = (L[k] || []).length; }); }
    }
    function row(nat, en) {
      var rows = CAT.byNat[nat] || [];
      return rows.filter(function (x) { return x.en === en; })[0] || null;
    }
    /* the lists drive the card category, so move them there too */
    function inList(nat, en) {
      var L = (typeof STATS !== 'undefined' && STATS && STATS.lists) ? STATS.lists[nat] : null;
      if (!L) return false;
      return ['free','voa','eta','evisa','req'].some(function (k) { return Array.isArray(L[k]) && L[k].some(function (x) { return x[0] === en; }); });
    }
    Object.keys((typeof STATS !== 'undefined' && STATS && STATS.lists) || {}).forEach(function (nat) {
      if (inList(nat, 'Antigua and Barbuda')) move(nat, 'Antigua and Barbuda', 'أنتيغوا وبربودا', 'ag', 'evisa');
      if (inList(nat, 'Cambodia')) move(nat, 'Cambodia', 'كمبوديا', 'kh', 'evisa');
      if (inList(nat, 'Malaysia') && (nat === 'مصري' || nat === 'يمني')) move(nat, 'Malaysia', 'ماليزيا', 'my', 'eta');
    });
    /* item 1: Antigua is an e-visa for Egyptians, not visa-free */
    Object.keys(CAT.byNat).forEach(function (nat) {
      var r = row(nat, 'Antigua and Barbuda');
      if (r) { r.st = 'تأشيرة إلكترونية'; r.cond = true; move(nat, 'Antigua and Barbuda', 'أنتيغوا وبربودا', 'ag', 'evisa'); }
      /* item 6: Cambodia is an e-visa, not on arrival */
      var c = row(nat, 'Cambodia');
      if (c) { c.st = 'تأشيرة إلكترونية'; c.cond = true; move(nat, 'Cambodia', 'كمبوديا', 'kh', 'evisa'); }
      /* item 9: Malaysia is an entry permit, shown as a service for Egyptians and Yemenis */
      var m = row(nat, 'Malaysia');
      if (m && (nat === 'مصري' || nat === 'يمني')) { m.st = 'تصريح دخول إلكتروني'; m.cond = true; move(nat, 'Malaysia', 'ماليزيا', 'my', 'eta'); }
    });
    /* item 9: the permit service is 3,000 EGP for Egyptians and Yemenis */
    if (typeof RETAIL_EGP !== 'undefined') RETAIL_EGP['Malaysia'] = 3000;
  }

  /* ---- 4. texts the list calls out (items 6,10,13,14,22) ---- */
  function applyTexts() {
    if (typeof DETAILS === 'undefined') return;
    /* item 6: Cambodia service type */
    DETAILS['Cambodia'] = Object.assign({}, DETAILS['Cambodia'] || {}, {
      cond_ar: 'تأشيرة إلكترونية تُطلب قبل السفر ولا تُمنح عند الوصول.',
      cond_en: 'An e-visa applied for before travel; it is not issued on arrival.'
    });
    /* item 6: Qatar is a paid e-visa, not visa on arrival */
    DETAILS['Qatar'] = Object.assign({}, DETAILS['Qatar'] || {}, {
      cond_ar: 'تأشيرة إلكترونية تُطلب قبل السفر ولا تُمنح عند الوصول.',
      cond_en: 'An e-visa applied for before travel; it is not issued on arrival.'
    });
    /* item 10: Korea, no per-nationality restriction on the bank statement */
    DETAILS['South Korea'] = Object.assign({}, DETAILS['South Korea'] || {}, {
      cond_ar: 'المتطلبات تختلف حسب القنصلية، وكشف حساب بنكي لآخر 3 شهور إلزامي لكل الجنسيات.',
      cond_en: 'Requirements vary by consulate; a bank statement for the last 3 months is mandatory for every nationality.'
    });
  }

  /* ---- 5. form rules: travel date, generic questions, papers box ---- */
  var _vApply1231 = vApply;
  vApply = function (kind, en) {
    var html = _vApply1231.apply(this, arguments);
    try {
      if (typeof html !== 'string' || !en || kind === 'inv') return html;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var f = doc.querySelector('#f0');
      if (!f) return html;
      var isEn = EN();
      var noTravel = kind === 'dest' && NO_TRAVEL.indexOf(en) > -1;
      var noQ = kind === 'dest' && NO_QUESTIONS.indexOf(en) > -1;
      f.querySelectorAll('label.f').forEach(function (l) {
        var s = l.querySelector('span');
        var t = s ? s.textContent : '';
        if (noTravel && /تاريخ السفر|Travel date|الشهر|Month/i.test(t)) l.remove();
        if (noQ && /الوظيفة|كشف حساب|إثبات عمل|سجل تجاري|job|bank statement|proof of employment|commercial register/i.test(t)) l.remove();
      });
      /* item 25: the form keeps the full union list (12 served + Gulf + African), same in AR and EN */
      /* a passport + photo order still needs someone to deliver to */
      if (!f.querySelector('[name="name"]')) {
        var extra = '<label class="f"><span>' + (isEn ? 'Full name *' : 'الاسم الكامل *') + '</span><input class="in" name="name" required value="' + esc(draft.data.name || '') + '"></label>'
          + '<label class="f"><span>' + (isEn ? 'Contact number (calls and WhatsApp) *' : 'رقم التواصل (اتصال واتساب) *') + '</span><input class="in ltr" name="phone" type="tel" required inputmode="tel" value="' + esc(draft.data.phone || '') + '"></label>'
          + '<label class="f"><span>' + (isEn ? 'Email *' : 'البريد الإلكتروني *') + '</span><input class="in ltr" name="email" type="email" required value="' + esc(draft.data.email || '') + '"></label>';
        var btn0 = f.querySelector('button.bigbtn');
        if (btn0) btn0.insertAdjacentHTML('beforebegin', extra); else f.insertAdjacentHTML('beforeend', extra);
      }
      /* a clear papers box, so the price and the papers are visible before any data (items 2,21) */
      var p = null;
      try { p = productFor(kind, en); } catch (e) { p = null; }
      var rows = (p && p.docs && p.docs.length) ? p.docs : (DOCS2[en] || null);
      if (rows && rows.length && !f.querySelector('.gm-papers')) {
        var box = '<div class="card gm-papers"><div class="sec-title" style="margin-top:0">' + (isEn ? 'Papers you provide' : 'الورق المطلوب منك')
          + '</div><ul class="gmp-list" style="margin:0;padding:0 18px;list-style:disc">' + rows.map(function (d) { return '<li style="margin:6px 0;line-height:1.6">' + esc(isEn && d[3] ? d[3] : d[1]) + '' + '</li>'; }).join('')
          + '</ul></div>';
        var nat = f.querySelector('label.f');
        if (nat) nat.insertAdjacentHTML('afterend', box); else f.insertAdjacentHTML('afterbegin', box);
      }
      /* the papers banner must not claim a travel date for passport + photo countries (items 3,6,7,8) */
      var note = f.querySelector('.note');
      if (note && noTravel) {
        note.textContent = isEn ? 'Required documents only: passport photo and personal photo.' : 'المستندات المطلوبة فقط: صورة الجواز والصورة الشخصية.';
      }
      html = doc.body.innerHTML;
    } catch (e) {}
    return html;
  };

  /* ---- 6. invitation form: one full date, working back button, mobile upload (items 27,28) ---- */
  var _vApplyInv = vApply;
  vApply = function (kind, en) {
    var html = _vApplyInv.apply(this, arguments);
    try {
      if (kind !== 'inv' || typeof html !== 'string') return html;
      var doc = new DOMParser().parseFromString(html, 'text/html');
      var f = doc.querySelector('#finv');
      if (f) {
        /* the separate day select duplicated the full travel date */
        f.querySelectorAll('label.f').forEach(function (l) {
          var s = l.querySelector('span');
          if (s && /^(اليوم|Day)\s*\*?$/.test(s.textContent.trim())) l.remove();
        });
        f.querySelectorAll('div,span,p').forEach(function (n) {
          if (n.children.length) return;
          var t = n.textContent || '';
          var v = t.replace(/\s*=?\s*EGP\s*[\d,]+\s*[-–]\s*[\d,]+\s*$/, '').replace(/\s*=?\s*[\d,]+\s*جنيه\s*[-–]\s*[\d,]+\s*$/, '');
          if (v !== t) n.textContent = v;
        });
        html = doc.body.innerHTML;
      }
    } catch (e) {}
    return html;
  };

  /* ---- 7. data-dependent pass, run before every render ---- */
  function run() {
    try { applyDocs(); } catch (e) {}
    try { applyProducts(); } catch (e) {}
    try { applyTexts(); } catch (e) {}
    try { if (!window.__gmF1231rows && typeof STATS !== 'undefined' && STATS && STATS.lists && Object.keys(STATS.lists).length) { applyRows(); window.__gmF1231rows = 1; } } catch (e) {}
  }
  var _route1231 = route;
  route = function () { try { run(); } catch (e) {} return _route1231.apply(this, arguments); };
  try { run(); } catch (e) {}
})();

/* ===== 2026-12-31 items 22, 24, 25, 27: DOM pass ===== */
;(function(){
  if (window.__gmF1231dom) return; window.__gmF1231dom = 1;
  function isEn() { return (document.documentElement.lang || '').indexOf('en') === 0; }
  var ENMAP = [
    ['مقالات Albania · Albania travel guides', 'Articles · Albania travel guides'],
    ['مقالات ', ''],
    ['Albania visa · Albania visa', 'Albania visa'],
    ['خطاب دعوة للVisa', 'Invitation letter'],
    ['تأسيس شركة في Albania', 'Company formation in Albania'],
    ['Albania للSaudiين visa', 'Albania visa for Saudis'],
    ['Albania للQatariين visa', 'Albania visa for Qataris'],
    ['Albania للKuwaitiين visa', 'Albania visa for Kuwaitis'],
    ['Albania للEmiratiين visa', 'Albania visa for Emiratis'],
    ['المدونة', 'Blog'],
    ['ثبّت Gomia Travel على جهازك', 'Install Gomia Travel on your device'],
    ['ثبّت جوميا ترافيل على جهازك', 'Install Gomia Travel on your device'],
    ['وصول أسرع لVisa Albania وخدماتك من الشاشة Home', 'Faster access to your Albania visa and services from the home screen'],
    ['تثبيت على الشاشة Home', 'Install on home screen'],
    ['إغلاق', 'Close'],
    ['تفاصيل عننا', 'About us'],
    ['عننا', 'About'],
    ['الرئيسية', 'Home'],
    ['الطلبات', 'Orders'],
    ['التأشيرات', 'Visas'],
    ['الدعم', 'Support'],
    ['صفحات التأشيرة', 'Visa pages'],
    ['صفحات التأشيرة المفصلة', 'Detailed visa pages'],
    ['صفحات أخرى', 'Other pages'],
    ['تثبيت على الشاشة الرئيسية', 'Install on home screen'],
    ['دليل تأشيرة ألبانيا', 'Albania visa guide']
  ];
  function fix() {
    try {
      var en = isEn();
      /* item 27: the invitation passport upload and its side note on a narrow phone */
      if (!document.getElementById('gm-fix1231-css')) {
        var st = document.createElement('style');
        st.id = 'gm-fix1231-css';
        st.textContent = '@media(max-width:430px){'
          + '#finv .upl{display:block!important;position:relative!important;overflow:visible!important;padding:10px!important}'
          + '#finv .upl .t{display:block!important;width:100%!important;max-width:100%!important;gap:6px!important}'
          + '#finv .upl .t>span{display:inline-block!important;white-space:normal!important;word-break:normal!important;overflow-wrap:break-word!important;max-width:100%!important}'
          + '#finv .upl .req{display:inline-block!important;white-space:nowrap!important}'
          + '#finv .upl .note,#finv .upl>div:not(.t):not(.ok){position:static!important;float:none!important;width:auto!important;max-width:100%!important;margin:10px 0 0!important;box-sizing:border-box!important;font-size:11.5px!important}'
          + '#finv .upl input[type=file]{display:none!important}'
          + '#finv .upl .gm-upload-btn,#finv .upl button{display:block!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;margin:8px 0!important}'
          + '#finv .upl .ok,#finv .upl .gm-file-list{width:100%!important;max-width:100%!important;overflow-wrap:break-word!important}'
          + '#finv{padding-bottom:calc(170px + env(safe-area-inset-bottom))!important}'
          + '#finv .note{max-width:100%!important;box-sizing:border-box!important;margin:8px 0!important}}';
        document.head.appendChild(st);
      }

      /* invitation form: duplicated EGP range and the year/month/day hint */
      if (/apply\/inv/.test(location.hash)) {
        document.querySelectorAll('#finv div,#finv span,#finv p').forEach(function (el) {
          if (el.children.length) return;
          var t = el.textContent || ''; if (!t) return;
          var v = t.replace(/\s*=?\s*EGP\s*[\d,]+\s*[-–]\s*[\d,]+\s*$/, '').replace(/\s*=?\s*[\d,]+\s*جنيه\s*[-–]\s*[\d,]+\s*$/, '');
          /* 2027-01-01 owner fix: the invitation form asks for the full travel date, day included */
          if (v !== t) el.textContent = v;
        });
      }
      /* notes and labels that a later layer rewrites */
      var NOTES = [
        ['تأشيرة عند الوصول لجنسيتك.', 'تأشيرة إلكترونية تُطلب قبل السفر.', ['Qatar','Cambodia']],
        ['Visa on arrival for your nationality.', 'An e-visa applied for before travel.', ['Qatar','Cambodia']],
        ['بدون تأشيرة لجنسيتك.', 'تأشيرة إلكترونية تُطلب قبل السفر.', ['Antigua and Barbuda','Malaysia']],
        ['Visa-free for your nationality.', 'An e-visa applied for before travel.', ['Antigua and Barbuda','Malaysia']],
        ['شامل كل الرسوم', 'رسوم التأشيرة وخدمتنا فقط', ['Bhutan']],
        ['All fees included', 'Visa fee and our service only', ['Bhutan']]
      ];
      var h = location.hash || '';
      NOTES.forEach(function (r) {
        if (!r[2].some(function (k) { return h.indexOf(encodeURIComponent(k)) > -1 || h.indexOf(k) > -1; })) return;
        document.querySelectorAll('.note,.pricebox span,.pricebox b').forEach(function (el) {
          if (el.children.length) return;
          if ((el.textContent || '').trim() === r[0]) el.textContent = r[1];
        });
      });
      /* item 22: the garbled line under the Montserrat price in the visa list */
      if (/visas|cat|stats/.test(h) || !h) {
        document.querySelectorAll('a[href*="Montserrat"]').forEach(function (a) {
          var card = a.parentElement; if (!card) return;
          card.querySelectorAll('div').forEach(function (d) {
            if (d.children.length) return;
            var t = (d.textContent || '').trim();
            if (t.length > 40 && /تأشيرة إلكترونية متعددة الدخول|multiple-entry e-visa/i.test(t)) d.remove();
          });
        });
      }
      /* item 24: English footer and header, no Arabic left in them */
      if (en) {
        var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), arr = [], n;
        while ((n = walk.nextNode())) arr.push(n);
        arr.forEach(function (node) {
          if (node.parentElement && /OPTION|SCRIPT|STYLE/.test(node.parentElement.tagName)) return;
          var v = node.nodeValue; if (!v) return;
          var nv = v;
          ENMAP.forEach(function (m) { if (nv.indexOf(m[0]) > -1) nv = nv.split(m[0]).join(m[1]); });
          if (nv !== v) node.nodeValue = nv;
        });
        document.querySelectorAll('footer a, .lang a, header a').forEach(function (a) {
          var t = (a.textContent || '').trim();
          if (t === 'English') a.textContent = 'العربية';
          if (/blog|مدونة/i.test(a.getAttribute('href') || '') || t === 'Blog') a.setAttribute('href', '/en/blog');
        });
      }
    } catch (e) {}
  }
  if (typeof __gmWatch === 'function') { __gmWatch(function () { setTimeout(fix, 60); }); }
  if (document.body) { fix(); } else document.addEventListener('DOMContentLoaded', fix);
  setInterval(fix, 1200);
})();


;(function(){if(window.__gmRegSpace)return;window.__gmRegSpace=1;function fix(){try{var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;while(n=w.nextNode()){var v=n.nodeValue;if(v.indexOf('(NUIS) M12030013O')>-1)n.nodeValue=v.replace('(NUIS) M12030013O','(NUIS) M12030013O');else if(v.indexOf('NIPT M12030013O')>-1)n.nodeValue=v.replace('NIPT M12030013O','NUIS M12030013O');else if(/M12030013O/.test(v)&&n.parentElement){var p=n.parentElement.previousSibling;var t=p?(p.nodeType===3?p.nodeValue:(p.textContent||'')):'';if(/(\(NUIS\)|NIPT )$/.test(t.trim())&&p.parentNode)p.parentNode.insertBefore(document.createTextNode(' '),n.parentElement);}}}catch(e){}}fix();new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});})();

/* gm-night-20261231: named fixes, client papers only */
(function(){
  function isEn(){ try{ return /[?&]lang=en/.test(location.search) || document.documentElement.lang==='en' || (document.getElementById('langBtn')||{}).textContent.trim()==='عربي'; }catch(e){ return false; } }
  function fixText(){
    try{
      var en=isEn();
      var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); var n;
      while(n=w.nextNode()){
        var v=n.nodeValue; if(!v) continue; var o=v;
        v=v.replace(/NUISM12030013O/g,'NUIS M12030013O').replace(/NIPTM12030013O/g,'NUIS M12030013O').replace(/\(NUIS\)M12030013O/g,'(NUIS) M12030013O');
        if(en){
          v=v.replace(/هل معك Bank statement حديث؟/g,'Do you have a recent bank statement?')
             .replace(/هل معك كشف حساب حديث؟/g,'Do you have a recent bank statement?')
             .replace(/هل لديك كشف حساب[^؟]*؟/g,'Do you have a recent bank statement?');
        }
        if(v!==o) n.nodeValue=v;
      }
      document.querySelectorAll('span,bdi,b').forEach(function(el){ if(el.textContent.trim()==='M12030013O' && el.previousSibling && /(NIPT|\(NUIS\))$/.test((el.previousSibling.textContent||'').replace(/\s+$/,'')) && !/ $/.test(el.previousSibling.textContent||'')) el.parentNode.insertBefore(document.createTextNode(' '),el); });                 document.querySelectorAll('p,div,span,li,footer').forEach(function(el){ if(el.children.length===1 && /(NIPT|\(NUIS\))M12030013O/.test(el.textContent||'')){ var c=el.children[0]; if(c.textContent.trim()==='M12030013O') el.insertBefore(document.createTextNode(' '),c); } });
                /* Antigua: visa required, never visa-free (AR/EN), same price/papers */
      document.querySelectorAll('a,li,.card,div').forEach(function(el){
        var t=(el.textContent||'');
        if(t.length>320) return;
        if(!/Antigua and Barbuda|أنتيغوا/.test(t)) return;
        if(!/Visa-free|visa-free|بدون تأشيرة/.test(t)) return;
        var ww=document.createTreeWalker(el,NodeFilter.SHOW_TEXT); var m;
        while(m=ww.nextNode()){
          if(/Visa-free|visa-free/.test(m.nodeValue)) m.nodeValue=m.nodeValue.replace(/Visa-free|visa-free/g,'E-visa required');
          if(m.nodeValue.indexOf('بدون تأشيرة')>=0) m.nodeValue=m.nodeValue.replace(/بدون تأشيرة/g,'تأشيرة إلكترونية مطلوبة');
        }
      });
      /* Bahrain: clear client-papers box, exact order, no company papers */
      var head=document.querySelector('h1,h2');
      var ht=head?(head.textContent||''):'';
      if(/Bahrain|البحرين/.test(ht) && /apply/.test(location.hash||'')){
        var items=en?['Passport photo (bio page)','Recent personal photo on a white background','Bank statement for the last 3 months']:['صورة جواز السفر (صفحة البيانات)','صورة شخصية حديثة بخلفية بيضاء','كشف حساب بنكي لآخر 3 شهور'];
        var box=document.querySelector('.gm-papers');
        if(!box){
          var f=document.querySelector('form')||document.getElementById('app');
          if(f){
            var d=document.createElement('div'); d.className='card gm-papers';
            d.innerHTML='<div class="sec-title" style="margin-top:0">'+(en?'Papers you provide':'الورق المطلوب منك')+'</div><ul class="gmp-list" style="margin:0;padding:0 18px;list-style:disc">'+items.map(function(x){return '<li style="margin:6px 0;line-height:1.6">'+x+'</li>';}).join('')+'</ul>';
            var lab=f.querySelector('label.f');
            if(lab) lab.insertAdjacentHTML('afterend',d.outerHTML); else f.insertAdjacentHTML('afterbegin',d.outerHTML);
          }
        } else {
          box.querySelectorAll('.small').forEach(function(s){ if(/Everything else|وكل ما عدا ذلك/.test(s.textContent||'')) s.remove(); });
          var lis=box.querySelectorAll('li');
          if(lis.length>=3){ lis[2].textContent=items[2]; }
        }
      }
    }catch(e){}
  }
  fixText();
  
  setInterval(fixText,1200);
})();

/* gm-night3-20261231 footer registration spacing */
(function(){ function f(){ try{ document.querySelectorAll('span,bdi,b').forEach(function(el){ if(el.textContent.trim()==='M12030013O' && el.parentNode && /(NIPT|\(NUIS\))M12030013O/.test(el.parentNode.textContent||'') && !el.dataset.gmSp){ el.dataset.gmSp='1'; el.parentNode.insertBefore(document.createTextNode(' '),el); } }); }catch(e){} } f(); setInterval(f,1200); })();


/* gm-20270101: Albania invitation form — full travel date, day included (owner fix) */
;(function(){
  if (window.__gmInvDay) return; window.__gmInvDay = 1;
  function fix(){
    try{
      if (!/apply\/inv/.test(location.hash || '')) return;
      var f = document.getElementById('finv'); if (!f) return;
      var en = (document.documentElement.lang || '').indexOf('en') === 0;
      var dateInp = f.querySelector('input[name="travel_from"]'); if (!dateInp) return;
      var wrap = dateInp.parentNode ? dateInp.parentNode.querySelector('.mmy') : null; if (!wrap) return;
      var sels = [].slice.call(wrap.querySelectorAll('select'));
      var selY = sels.find(function(s){ return s.options.length > 3 && /^20\d\d$/.test(s.options[1] ? s.options[1].value : ''); });
      var selM = sels.find(function(s){ return /December|ديسمبر/.test(s.textContent || ''); });
      if (!selY || !selM) return;
      var selD = wrap.querySelector('select[name="travel_day"]');
      if (!selD){
        selD = document.createElement('select');
        selD.className = 'in'; selD.name = 'travel_day';
        wrap.appendChild(selD);
      }
      selD.setAttribute('aria-label', en ? 'Day' : 'اليوم');
      var y = +selY.value, m = +selM.value, keep = selD.value;
      var max = (y && m) ? new Date(y, m, 0).getDate() : 31;
      if (selD.getAttribute('data-gm-max') !== String(max)){
        var html = '<option value="">' + (en ? 'Day' : 'اليوم') + '</option>';
        for (var d = 1; d <= max; d++) html += '<option value="' + d + '">' + d + '</option>';
        selD.innerHTML = html;
        selD.setAttribute('data-gm-max', String(max));
        if (keep && +keep <= max) selD.value = keep;
      }
      selD.style.display = 'block'; selD.style.width = '100%'; selD.required = true;
      function sync(){
        if (!selY.value || !selM.value){ dateInp.value = ''; return; }
        dateInp.value = selY.value + '-' + String(selM.value).padStart(2,'0') + '-' + String(selD.value || 1).padStart(2,'0');
        dateInp.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (!selD.__gmBound){ selD.__gmBound = 1; selD.addEventListener('change', sync); }
      if (!selM.__gmBoundD){ selM.__gmBoundD = 1; selM.addEventListener('change', function(){ setTimeout(fix, 0); }); }
      if (!selY.__gmBoundD){ selY.__gmBoundD = 1; selY.addEventListener('change', function(){ setTimeout(fix, 0); }); }
      if (selM.value && selY.value && !dateInp.value) sync();
      f.querySelectorAll('.note').forEach(function(n){
        var t = n.textContent || '';
        if (/السنة والشهر\./.test(t)) n.textContent = t.replace('السنة والشهر.', 'السنة والشهر واليوم.');
        else if (/year and month\./i.test(t)) n.textContent = t.replace(/year and month\./i, 'year, month and day.');
      });
    }catch(e){}
  }
  __gmWatch(fix);
  window.addEventListener('hashchange', function(){ setTimeout(fix, 60); });
  setInterval(fix, 600);
  fix();
})();

/* gm-20270101: English About page — the registration label in English, number keeps the letter O */
;(function(){
  function fix(){
    try{
      if ((document.documentElement.lang || '').indexOf('en') !== 0) return;
      document.querySelectorAll('.about-screen li').forEach(function(li){
        if (!/رقم التسجيل \(NUIS\)/.test(li.textContent || '')) return;
        for (var i = 0; i < li.childNodes.length; i++){
          var n = li.childNodes[i];
          if (n.nodeType === 3 && /رقم التسجيل/.test(n.nodeValue)) n.nodeValue = 'Registration No. (NUIS) : ';
        }
      });
    }catch(e){}
  }
  __gmWatch(fix); fix(); setInterval(fix, 700);
})();
;(function(){try{var st=document.createElement('style');st.id='gm-form-stack';st.textContent="form label.f,form .f{display:block!important;width:100%!important;float:none!important;clear:both!important;margin:0 0 12px!important}form label.f>span,form .f>span{display:block!important;width:auto!important;float:none!important;margin:0 0 5px!important;text-align:start!important}form label.f>input,form label.f>select,form label.f>textarea,form .f>input,form .f>select{display:block!important;width:100%!important;max-width:100%!important;float:none!important;margin:0!important}form div:has(>label.f),form div:has(>.f){display:block!important;width:100%!important}form>button,form>button[type=submit],form>.bigbtn,form>a.bigbtn,form div:has(>label.f)>button,form div:has(>label.f)>.bigbtn{display:flex!important;width:100%!important;max-width:420px!important;margin:16px auto 6px!important;position:static!important;float:none!important;inset:auto!important;left:auto!important;right:auto!important}";document.head.appendChild(st);}catch(e){}})();


/* 2027-01-02 batch: footer links deduped and titled in the page language, the date fields stop
   flashing mm/dd/yyyy, and the exhibitions card prints its EGP range at the published rate. */
;(function(){try{
function egpRate(){ try{ if(typeof FXR!=='undefined'&&FXR&&FXR.usd) return 1/FXR.usd; }catch(e){}
  try{ var j=JSON.parse(localStorage.getItem('gm_fx')||'{}'); if(j&&j.usd) return 1/j.usd; }catch(e){} return null; }
function num(n){ var r=Math.round(n*100)/100; var s=String(r); var p=s.split('.');
  var i=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); return p[1]?(i+'.'+(p[1].length<2?p[1]+'0':p[1])):i; }
function exh(){
  var r=egpRate(); if(!r) return;
  var en=document.documentElement.lang==='en';
  var txt=en?('EGP '+num(100*r)+' to '+num(200*r)):('من '+num(100*r)+' إلى '+num(200*r)+' جنيه');
  [].slice.call(document.querySelectorAll('#app div')).forEach(function(d){
    if(d.children.length) return;
    var t=(d.textContent||'').trim();
    if(/^(EGP )?5,415 to 10,830$/.test(t)||/^من 5,415 إلى 10,830 جنيه$/.test(t)) d.textContent=txt;
  });
}
function dropLink(a){
  var li=a.closest('li');
  var nx=a.nextSibling, pv=a.previousSibling;
  if(nx&&nx.nodeType===3&&/^\s*·/.test(nx.nodeValue)) nx.parentNode.removeChild(nx);
  else if(pv&&pv.nodeType===3&&/·\s*$/.test(pv.nodeValue)) pv.parentNode.removeChild(pv);
  if(a.parentNode) a.parentNode.removeChild(a);
  if(li&&!li.querySelector('a')&&li.parentNode) li.parentNode.removeChild(li);
}
function foot(){
  var secs=[].slice.call(document.querySelectorAll('.site-index'));
  if(!secs.length) return;
  var seen={};
  secs.forEach(function(sec){
    [].slice.call(sec.querySelectorAll('a')).forEach(function(a){
      var h=a.getAttribute('href')||'';
      if(!h) return;
      if(seen[h]){ dropLink(a); return; }
      seen[h]=1;
    });
  });
  if(document.documentElement.lang==='en'){
    var s4=secs[3];
    if(s4){
      var h2=s4.querySelector('h2'); if(h2) h2.textContent='Blog and more';
      [].slice.call(s4.querySelectorAll('a')).forEach(function(a){
        var h=a.getAttribute('href')||'';
        if(/\/blog$/.test(h)&&(a.textContent||'').trim()==='Albania') a.textContent='Albania travel guides';
      });
    }
  }
}
function dates(){
  [].slice.call(document.querySelectorAll('input[type="date"]')).forEach(function(i){
    if(!!i.value!==i.classList.contains('gm-dv')) i.classList.toggle('gm-dv',!!i.value);
  });
}
function fix(){ try{foot();}catch(e){} try{exh();}catch(e){} try{dates();}catch(e){} }
if(!document.querySelector('style[data-gm-date]')){
  var st=document.createElement('style'); st.setAttribute('data-gm-date','1');
  st.textContent='input[type="date"]:not(.gm-dv):not(:focus)::-webkit-datetime-edit{color:transparent!important}';
  document.head.appendChild(st);
}
['input','change','blur'].forEach(function(ev){
  document.addEventListener(ev,function(e){ var t=e.target;
    if(t&&t.tagName==='INPUT'&&t.type==='date') t.classList.toggle('gm-dv',!!t.value); },true);
});
__gmWatch(fix); fix();
var n=0, iv=setInterval(function(){ fix(); if(++n>25) clearInterval(iv); },1200);
}catch(e){}})();

/* 2027-01-02: the registration label reads NUIS, not NIPT, wherever the footer prints it. */
;(function(){try{
function f(){try{
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
  while(n=w.nextNode()){ var v=n.nodeValue; if(v&&v.indexOf('NIPT')>-1) n.nodeValue=v.replace(/NIPT/g,'NUIS'); }
}catch(e){}}
__gmWatch(f); f();
}catch(e){}})();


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
