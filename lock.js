/* قفل ورود با Face ID (کلید عبور WebAuthn روی خود گوشی). قفلِ ورود است، نه رمزنگاری داده‌ها. */
(function(){
const h=React.createElement,html=htm.bind(h),{useState,useEffect,useRef}=React;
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

function Screen({onOpen}){
  const [err,setErr]=useState(''),[rec,setRec]=useState(false),[code,setCode]=useState('');
  const face=async()=>{setErr('');try{await verify(read());onOpen()}catch(e){setErr('تأیید نشد. دوباره تلاش کنید.')}};
  const byCode=async()=>{const l=read();if(await sha(l.salt+clean(code))===l.rec){localStorage.removeItem(K);onOpen()}else setErr('کد بازیابی درست نیست.')};
  return html`<div class="card" style=${{marginTop:'18vh',textAlign:'center'}}><div style=${{fontSize:46}}>🔒</div><h2>کالری‌یار قفل است</h2>
    <button class="pri" onClick=${face}>ورود با Face ID</button>
    ${rec?html`<div style=${{marginTop:14}}><input id="rec" dir="ltr" autocomplete="off" placeholder="XXXX-XXXX-XXXX" value=${code} onInput=${e=>setCode(e.target.value)}/>
      <button style=${{marginTop:10,width:'100%'}} onClick=${byCode}>باز کردن و برداشتن قفل</button></div>`
      :html`<button style=${{marginTop:12,width:'100%'}} onClick=${()=>setRec(true)}>کد بازیابی دارم</button>`}
    ${err&&html`<div class="note" role="alert" style=${{marginTop:12}}>${err}</div>`}</div>`;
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
  return html`<div class="card" id="lockcard"><h2>🔒 قفل ورود با Face ID</h2>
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
