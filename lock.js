/* قفل ورود با Face ID (کلید عبور WebAuthn روی خود گوشی). قفلِ ورود است، نه رمزنگاری داده‌ها. */
(function(){
const h=React.createElement,html=htm.bind(h),{useState,useEffect,useRef}=React;
document.head.appendChild(Object.assign(document.createElement('style'),{textContent:`.lock{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;min-height:calc(100vh - 130px);min-height:calc(100dvh - 130px);gap:6px}
.lk-orb{position:relative;width:176px;height:176px;border-radius:50%;box-shadow:var(--up);display:flex;align-items:center;justify-content:center;margin-bottom:22px}
.lk-orb i{position:absolute;inset:9px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 45%,var(--bl) 75%,var(--bl2) 100%);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 0);mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 0);animation:lkspin 3.5s linear infinite}
.lk-orb div{width:122px;height:122px;border-radius:50%;box-shadow:var(--dn);display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 0 14px rgba(59,108,246,.25))}
.lk-title{display:flex;align-items:center;gap:10px;font-size:26px;font-weight:800}.lk-title img{width:40px;height:40px;border-radius:50%;object-fit:cover;border:2px solid var(--bl)}
.lk-box{width:100%;max-width:360px;margin:20px 0 0}
button.lk-link{box-shadow:none;background:none;color:var(--bl2);width:100%;margin-top:10px}
.lk-by{margin-top:22px}.lk-by b{color:var(--bl2)}
@keyframes lkspin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){.lk-orb i{animation:none}}
`}));
const K='calyar-lock',GRACE=60000,ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rnd=n=>crypto.getRandomValues(new Uint8Array(n));
const b64=a=>btoa(String.fromCharCode(...new Uint8Array(a))),unb=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const sha=async s=>b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const read=()=>{try{return JSON.parse(localStorage.getItem(K))}catch(e){return null}};
const clean=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'');
const supported=async()=>!!(window.isSecureContext&&window.PublicKeyCredential&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
const verified=d=>!!(new Uint8Array(d)[32]&4); // پرچم «هویت کاربر تأیید شد»
async function verify(l){const c=await navigator.credentials.get({publicKey:{challenge:rnd(32),allowCredentials:[{type:'public-key',id:unb(l.id),transports:['internal']}],userVerification:'required',timeout:60000}});
  if(!c||b64(c.rawId)!==l.id||!verified(c.response.authenticatorData))throw new Error('uv')}
async function enable(code){const c=await navigator.credentials.create({publicKey:{challenge:rnd(32),rp:{name:'کالری‌یار'},user:{id:rnd(16),name:'کالری‌یار',displayName:'کالری‌یار'},
    pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},attestation:'none',timeout:60000}});
  const salt=b64(rnd(16));localStorage.setItem(K,JSON.stringify({id:b64(c.rawId),salt,rec:await sha(salt+clean(code))}))}

const logo=()=>{try{const v=localStorage.getItem('calyar-logo');return v&&v.startsWith('data:image/')?v:null}catch(e){return null}};
// آیکون اختصاصی: سپر و قفل با رنگ‌های تم
const Shield=({size})=>html`<svg width=${size} height=${size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9cc2ff"/><stop offset="1" stop-color="#3b6cf6"/></linearGradient></defs>
  <path d="M32 4 55 12.5V30c0 14.6-9.400 24.800-23 30C18.400 54.800 9 44.600 9 30V12.500Z" stroke="url(#lg)" stroke-width="3" stroke-linejoin="round" fill="rgba(59,108,246,.12)"/>
  <path d="M24.500 30v-5.500a7.500 7.500 0 0 1 15 0V30" stroke="url(#lg)" stroke-width="3.400" stroke-linecap="round"/>
  <rect x="20.500" y="29.500" width="23" height="18" rx="5" fill="url(#lg)"/>
  <circle cx="32" cy="36.800" r="3" fill="#1d2025"/><path d="M32 38v4.500" stroke="#1d2025" stroke-width="2.600" stroke-linecap="round"/></svg>`;
function Screen({onOpen}){
  const [err,setErr]=useState(''),[rec,setRec]=useState(false),[code,setCode]=useState('');
  const face=async()=>{setErr('');try{await verify(read());onOpen()}catch(e){setErr('تأیید نشد. دوباره تلاش کنید.')}};
  const byCode=async()=>{const l=read();if(await sha(l.salt+clean(code))===l.rec){localStorage.removeItem(K);onOpen()}else setErr('کد بازیابی درست نیست.')};
  const pic=logo();
  return html`<div class="lock">
    <div class="lk-orb"><i></i><div><${Shield} size=${76}/></div></div>
    <div class="lk-title">${pic&&html`<img src=${pic} alt="" width="40" height="40"/>`}<span>کالری‌یار</span></div>
    <div class="mu">برای ورود، هویت خود را تأیید کنید</div>
    <div class="card lk-box">
      <button class="pri" onClick=${face}>ورود با Face ID</button>
      ${rec?html`<div style=${{marginTop:14}}><input id="rec" dir="ltr" autocomplete="off" aria-label="کد بازیابی" placeholder="XXXX-XXXX-XXXX" value=${code} onInput=${e=>setCode(e.target.value)}/>
        <button style=${{marginTop:12,width:'100%'}} onClick=${byCode}>باز کردن و برداشتن قفل</button></div>`
        :html`<button class="lk-link" onClick=${()=>setRec(true)}>کد بازیابی دارم</button>`}
      ${err&&html`<div class="note" role="alert" style=${{marginTop:12}}>${err}</div>`}</div>
    <div class="mu lk-by">تهیه و تنظیم: <b>رشید دیانت پی</b></div>
  </div>`;
}
function Gate({children}){
  const [locked,setLocked]=useState(()=>!!read()),[opened,setOpened]=useState(()=>!read()),away=useRef(0);
  useEffect(()=>{const f=()=>{if(document.hidden)away.current=Date.now();else{if(read()&&away.current&&Date.now()-away.current>GRACE)setLocked(true);away.current=0}};
    document.addEventListener('visibilitychange',f);return()=>document.removeEventListener('visibilitychange',f)},[]);
  return html`<div>${locked&&html`<${Screen} onOpen=${()=>{setLocked(false);setOpened(true)}}/>`}${opened&&html`<div style=${{display:locked?'none':'block'}}>${children}</div>`}</div>`;
}
function Card(){
  const [on,setOn]=useState(()=>!!read()),[can,setCan]=useState(null),[code,setCode]=useState(''),[err,setErr]=useState('');
  useEffect(()=>{supported().then(setCan,()=>setCan(false))},[]);
  const make=()=>{const s=Array.from(rnd(12),x=>ABC[x%ABC.length]).join('');setErr('');setCode(s.match(/.{4}/g).join('-'))};
  const save=async()=>{setErr('');try{await enable(code);setOn(true);setCode('')}catch(e){setErr('فعال نشد. Face ID و «رمزها و کلیدهای عبور iCloud» را بررسی کنید.')}};
  const stop=async()=>{setErr('');try{await verify(read());localStorage.removeItem(K);setOn(false)}catch(e){setErr('تأیید نشد؛ قفل همچنان فعال است.')}};
  return html`<div class="card" id="lockcard"><h2 style=${{display:'flex',alignItems:'center',gap:8}}><${Shield} size=${24}/>قفل ورود با Face ID</h2>
    ${!window.ONLINE?html`<div class="mu">در این نسخهٔ پیش‌نمایش فعال نیست؛ فقط در نسخهٔ نصبی (PWA) روی نشانی https کار می‌کند.</div>`
    :on?html`<div><div class="mu">فعال است. پس از بستن برنامه، یا بیش از یک دقیقه خروج، دوباره تأیید می‌خواهد.</div><button style=${{marginTop:10,width:'100%'}} onClick=${stop}>خاموش کردن قفل</button></div>`
    :can===false?html`<div class="mu">این دستگاه یا مرورگر از Face ID وب پشتیبانی نمی‌کند.</div>`
    :code?html`<div><div class="mu">این کد بازیابی فقط همین یک بار نشان داده می‌شود. آن را جایی بیرون از برنامه یادداشت کنید.</div>
      <div class="well big" id="code" dir="ltr" style=${{textAlign:'center',margin:'10px 0',fontSize:22}}>${code}</div>
      <button class="pri" onClick=${save}>یادداشت کردم؛ فعال شود</button><button style=${{marginTop:10,width:'100%'}} onClick=${()=>setCode('')}>انصراف</button></div>`
    :html`<button class="pri" disabled=${!can} onClick=${make}>فعال کردن قفل</button>`}
    ${err&&html`<div class="note" role="alert" style=${{marginTop:10}}>${err}</div>`}</div>`;
}
window.LOCK={Gate,Card};
})();
