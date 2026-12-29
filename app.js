(function(){
const h=React.createElement, html=htm.bind(h), {useState,useEffect}=React;
const {ACT,bmiClass,calc,sum,planSum,valid}=CORE;
const KEY='calyar-v1';
const fa=(n,d=0)=>Number(n||0).toLocaleString('fa-IR',{maximumFractionDigits:d,useGrouping:Math.abs(n)>=10000});
const en=s=>String(s).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫]/g,'.');
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addDays=(k,n)=>{const d=new Date(k+'T12:00:00');d.setDate(d.getDate()+n);return iso(d)};
const today=()=>iso(new Date());
const jal=(k,o)=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',o||{weekday:'long',day:'numeric',month:'long'}).format(new Date(k+'T12:00:00'));
const short=k=>jal(k,{day:'numeric',month:'short'});
const dayName=k=>k===today()?'امروز':k===addDays(today(),-1)?'دیروز':k===addDays(today(),1)?'فردا':jal(k,{weekday:'long'});
const MEALS=['صبحانه','ناهار','شام','میان‌وعده'];
const MC={'صبحانه':'#f0bd72','ناهار':'#5fd0a0','شام':'#93a2ff','میان‌وعده':'#e893b8'};
// آیکون‌های خطی: طلوع، بشقاب با قاشق و چنگال، ماه و ستاره، سیب
const MI={'صبحانه':['M3 18.500h18','M6.500 18.500a5.500 5.500 0 0 1 11 0','M12 5v3.500','M5.200 9.200l2 2','M18.800 9.200l-2 2','M7 21.500h10'],
  'ناهار':['M12 6.500a5.500 5.500 0 1 0 0 11a5.500 5.500 0 1 0 0-11','M12 9.500a2.500 2.500 0 1 0 0 5a2.500 2.500 0 1 0 0-5','M3 4v5a1.500 1.500 0 0 0 1.500 1.500V20','M3 10.500','M4.500 4v4','M21 20V4c-1.700 1.200-2.500 3.500-2.500 7H21'],
  'شام':['M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10Z','M17 4v4','M15 6h4'],
  'میان‌وعده':['M12 8.500c-1.500-1.500-6.500-2-7 3.500-.400 4.500 2.500 9 4.800 9 .900 0 1.400-.500 2.200-.500s1.300.500 2.200.500c2.300 0 5.200-4.500 4.800-9-.500-5.500-5.500-5-7-3.500Z','M12 8.500c0-2.500 1-4.300 3.200-5.300']};
const MIcon=({m,size=22})=>html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MI[m].map(d=>html`<path key=${d} d=${d}/>`)}</svg>`;
const tint=m=>({'--mc':MC[m]});
const fresh={profile:null,log:{},weights:{},custom:[],water:{},ex:{},waist:{},email:'',sent:''};
const LOGO='calyar-logo';
const SPORTS=[['پیاده‌روی معمولی',3.5],['پیاده‌روی تند',4.3],['دویدن',9.8],['دوچرخه‌سواری متوسط',6.8],['شنا',5.8],['بدنسازی (متوسط)',3.5],['بدنسازی (سنگین)',6],['فوتبال',7],['والیبال',4],['یوگا',2.5],['کوهنوردی',6]];
const getLogo=()=>{try{return localStorage.getItem(LOGO)||''}catch(e){return ''}};
const srcName=s=>!s?'ثبت شما':s[0]==='u'?'USDA · کد '+s.slice(1):s==='r'?'محاسبه از دستور پخت':s==='off'?'Open Food Facts':'برآورد تأییدنشده';
const load=()=>{try{return {...fresh,...JSON.parse(localStorage.getItem(KEY))}}catch(e){return fresh}};

function Ring({value,max,label,sub}){
  const r=62,L=2*Math.PI*r,q=max?Math.min(value/max,1):0,over=max&&value>max;
  return html`<svg viewBox="0 0 160 160" width="170" height="170" style=${{filter:'drop-shadow(5px 5px 9px #121417)'}}>
    <circle cx="80" cy="80" r="74" fill="#1d2025"/>
    <circle cx="80" cy="80" r=${r} fill="none" stroke="#14161a" stroke-width="11"/>
    <circle cx="80" cy="80" r=${r} fill="none" stroke=${over?'#f07070':'#4d82ff'} stroke-width="11" stroke-linecap="round" stroke-dasharray=${L} stroke-dashoffset=${L*(1-q)} transform="rotate(-90 80 80)" style=${{transition:'stroke-dashoffset .8s',opacity:q?1:0}}/>
    <text x="80" y="80" text-anchor="middle" fill="#e9ecf3" font-size="30" font-weight="800">${label}</text>
    <text x="80" y="104" text-anchor="middle" fill="#8b93a3" font-size="12" direction="rtl">${sub}</text>
  </svg>`;
}

function Bars({days,values,planned,target,pick,sel}){
  const W=340,H=170,max=Math.max(target||0,...values,...planned,1)*1.12,bw=W/days.length;
  const y=v=>H-24-(v/max)*(H-40);
  return html`<svg viewBox="0 0 ${W} ${H}" width="100%" style=${{direction:'ltr'}}>
    ${days.map((d,i)=>{const x=i*bw+bw*.18,w=bw*.64,v=values[i],pl=planned[i];return html`<g key=${d} onClick=${()=>pick&&pick(d)}>
      <rect x=${i*bw} y="0" width=${bw} height=${H} fill="transparent"/>
      ${pl>v&&html`<rect x=${x} y=${y(pl)} width=${w} height=${H-24-y(pl)} rx=${Math.min(5,w/2)} fill="none" stroke="#7fb0ff" stroke-dasharray="3 3"/>`}
      ${v>0&&html`<rect x=${x} y=${y(v)} width=${w} height=${H-24-y(v)} rx=${Math.min(5,w/2)} fill=${target&&v>target*1.05?'#f0b35a':'#4d82ff'} opacity=${sel&&sel!==d?.65:1}/>`}
      ${(days.length<=8||i%Math.ceil(days.length/6)===0)&&html`<text x=${i*bw+bw/2} y=${H-7} text-anchor="middle" font-size="10" fill=${d===today()?'#e9ecf3':'#8b93a3'}>${jal(d,{day:'numeric'})}</text>`}
    </g>`})}
    ${target>0&&html`<g><line x1="0" x2=${W} y1=${y(target)} y2=${y(target)} stroke="#5fd0a0" stroke-dasharray="5 4"/><text x="2" y=${y(target)-4} font-size="10" fill="#5fd0a0">${fa(target)}</text></g>`}
  </svg>`;
}

function Line({pts,what='وزن'}){
  if(pts.length<2)return html`<div class="mu">برای رسم روند، ${what} را در دست‌کم دو روز ثبت کنید.</div>`;
  const W=340,H=120,ys=pts.map(p=>p[1]),lo=Math.min(...ys)-1,hi=Math.max(...ys)+1,t=k=>new Date(k+'T12:00:00').getTime(),a=t(pts[0][0]),b=t(pts[pts.length-1][0]);
  const xy=pts.map(p=>[14+(t(p[0])-a)/(b-a||1)*(W-28),H-22-(p[1]-lo)/(hi-lo)*(H-42)]);
  return html`<svg viewBox="0 0 ${W} ${H}" width="100%" style=${{direction:'ltr'}}>
    <polyline points=${xy.map(p=>p.join(',')).join(' ')} fill="none" stroke="#7fb0ff" stroke-width="2.5"/>
    ${xy.map((p,i)=>html`<circle key=${i} cx=${p[0]} cy=${p[1]} r="3.5" fill="#4d82ff"/>`)}
    <text x="14" y=${H-5} font-size="10" fill="#8b93a3">${short(pts[0][0])} · ${fa(pts[0][1],1)}</text>
    <text x=${W-14} y=${H-5} text-anchor="end" font-size="10" fill="#8b93a3">${short(pts[pts.length-1][0])} · ${fa(pts[pts.length-1][1],1)}</text>
  </svg>`;
}

const Notes=({list})=>(list||[]).map(n=>html`<div class="note" key=${n}>${n}</div>`);

function Brand(){
  const [logo,setLogo]=useState(getLogo),[img,setImg]=useState(null),[z,setZ]=useState(1),[x,setX]=useState(.5),[y,setY]=useState(.5),[msg,setMsg]=useState('');
  const cv=React.useRef(null);
  const draw=(c,size)=>{c.width=c.height=size;const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    const side=Math.min(img.naturalWidth,img.naturalHeight)/z;g.fillStyle='#fff';g.fillRect(0,0,size,size);
    g.drawImage(img,(img.naturalWidth-side)*x,(img.naturalHeight-side)*y,side,side,0,0,size,size)};
  useEffect(()=>{if(img&&cv.current)draw(cv.current,480)},[img,z,x,y]);
  const pickFile=e=>{const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;const u=URL.createObjectURL(f),i=new Image();
    i.onload=()=>{setImg(i);setZ(1);setX(.5);setY(.5);setMsg('')};i.onerror=()=>setMsg('این فایل تصویر باز نشد.');i.src=u};
  const save=()=>{const c=document.createElement('canvas');
    for(const size of [1024,768,512]){draw(c,Math.min(size,Math.round(Math.min(img.naturalWidth,img.naturalHeight)/z)||size));const d=c.toDataURL('image/jpeg',.92);
      try{localStorage.setItem(LOGO,d);setLogo(d);setImg(null);setMsg('');return}catch(e){}}
    setMsg('حافظهٔ مرورگر برای ذخیرهٔ عکس کافی نیست.')};
  const slider=(l,v,set,min,max)=>html`<label class="f"><span>${l}</span><input type="range" min=${min} max=${max} step="0.01" value=${v} onInput=${e=>set(+e.target.value)}/></label>`;
  return html`<div class="card" style=${{textAlign:'center'}}>
    <label class="logo" aria-label="انتخاب عکس لوگو از گالری">${logo?html`<img src=${logo} alt="لوگو"/>`:html`<span>＋<br/>انتخاب عکس</span>`}<input id="logo-file" type="file" accept="image/*" onChange=${pickFile}/></label>
    <div class="big" style=${{fontSize:22}}>کالری‌یار</div><div class="mu">تهیه و تنظیم: <b style=${{color:'var(--bl2)'}}>رشید دیانت پی</b></div>
    ${msg&&html`<div class="note" role="status">${msg}</div>`}
    ${img&&html`<div style=${{marginTop:12}}><canvas ref=${cv} style=${{width:200,height:200,borderRadius:'50%',boxShadow:'var(--up)'}}></canvas>
      ${slider('بزرگ‌نمایی',z,setZ,1,3)}${slider('جابه‌جایی افقی',x,setX,0,1)}${slider('جابه‌جایی عمودی',y,setY,0,1)}
      <div class="grid2"><button class="on" onClick=${save}>ذخیرهٔ لوگو</button><button onClick=${()=>setImg(null)}>انصراف</button></div></div>`}
  </div>`;
}

function Body({db,t,date,up}){
  const cd=(db.profile&&db.profile.cond)||{},w=(db.profile&&db.profile.w)||0,future=date>today();
  const [sp,setSp]=useState(0),[min,setMin]=useState('30'),[wv,setWv]=useState('');
  const glasses=(db.water||{})[date]||0,ex=(db.ex||{})[date]||[];
  const adult=db.profile&&db.profile.age>=18, limit=cd.kidney||cd.preg||cd.other;
  const goal=adult&&!limit?(db.profile.sex==='m'?8:6):null;
  const water=n=>up(d=>({...d,water:{...d.water,[date]:Math.max(0,Math.min(30,((d.water||{})[date]||0)+n))}}));
  const addEx=()=>{const m=parseFloat(en(min));if(!(m>0&&m<=600)||!w)return;const [n,met]=SPORTS[sp];up(d=>({...d,ex:{...d.ex,[date]:[...((d.ex||{})[date]||[]),{id:Date.now(),n,m,k:met*w*m/60}]}}))};
  const lastW=Object.entries(db.waist||{}).sort().pop(),ratio=lastW&&db.profile?Math.round(lastW[1]/db.profile.h*100)/100:0;
  const saveW=()=>{const v=parseFloat(en(wv));if(v>=40&&v<=220){up(d=>({...d,waist:{...d.waist,[date]:v}}));setWv('')}};
  if(future)return null;
  return html`<div>
    <div class="card"><div class="row sp"><h2>آب</h2><span class="mu">هر لیوان ۲۵۰ میلی‌لیتر</span></div>
      <div class="row sp"><button aria-label="کم کردن لیوان" onClick=${()=>water(-1)}>−</button><div style=${{textAlign:'center'}}><div class="big">${fa(glasses)}${goal?html`<span class="mu"> از ${fa(goal)}</span>`:''}</div><div class="mu">${fa(glasses*.25,2)} لیتر</div></div><button aria-label="افزودن لیوان" class="on" onClick=${()=>water(1)}>＋</button></div>
      ${goal&&html`<div class="bar" style=${{marginTop:10}}><i style=${{width:Math.min(glasses/goal*100,100)+'%'}}></i></div>`}
      ${limit&&html`<div class="mu">با شرایط ثبت‌شده، مقدار آب روزانه را پزشک تعیین کند.</div>`}</div>
    <div class="card"><h2>ورزش</h2>
      ${!w?html`<div class="mu">برای برآورد، اول وزن را در پروفایل وارد کنید.</div>`:html`<div>
        <label class="f"><span>نوع فعالیت</span><select id="ex-type" value=${sp} onChange=${e=>setSp(+e.target.value)}>${SPORTS.map((s,i)=>html`<option key=${i} value=${i}>${s[0]}</option>`)}</select></label>
        <div class="row"><input id="ex-min" class="col" inputmode="numeric" aria-label="دقیقه" value=${min} onInput=${e=>setMin(e.target.value)}/><span class="mu">دقیقه</span><button onClick=${addEx}>ثبت ورزش</button></div></div>`}
      ${ex.map(e=>html`<div class="item" key=${e.id}><div class="col">${e.n}<div class="mu">${fa(e.m)} دقیقه · حدود ${fa(e.k)} کیلوکالری</div></div><button class="x" aria-label="حذف" onClick=${()=>up(d=>({...d,ex:{...d.ex,[date]:ex.filter(i=>i.id!==e.id)}}))}>✕</button></div>`)}
      <div class="mu" style=${{marginTop:6}}>این عدد برآوردی است و به هدف غذا اضافه نمی‌شود؛ سطح فعالیت در هدف روزانه لحاظ شده است.</div></div>
    <div class="card"><h2>دور کمر</h2>
      <div class="row"><input id="waist" class="col" inputmode="decimal" placeholder="سانتی‌متر" value=${wv} onInput=${e=>setWv(e.target.value)}/><button onClick=${saveW}>ثبت</button></div>
      ${lastW&&html`<div class="well" style=${{marginTop:10}}>آخرین: <b>${fa(lastW[1],1)}</b> سانتی‌متر (${short(lastW[0])})
        ${ratio&&adult&&!cd.preg&&!(t&&t.bmi>=35)?html`<div class="mu">نسبت دور کمر به قد: ${fa(ratio,2)} · ${ratio<.4?'پایین‌تر از بازهٔ معمول':ratio<.5?'بازهٔ سالم':ratio<.6?'خطر افزایش‌یافته':'خطر زیاد'}</div>`:''}</div>`}
      <div class="mu">متر را وسط فاصلهٔ آخرین دنده و بالای لگن، بعد از بازدم عادی، دور شکم بگیرید.</div></div>
  </div>`;
}

function Today({db,t,date,setDate,up,go}){
  const items=(db.log[date]||{}).items||[],s=sum(items),pl=planSum(items),hide=t&&t.hide,future=date>today();
  let streak=0,k=today();if(!sum((db.log[k]||{}).items).k)k=addDays(k,-1);while(sum((db.log[k]||{}).items).k>0){streak++;k=addDays(k,-1)}
  const strip=[-3,-2,-1,0,1,2,3].map(n=>addDays(date,n));
  const del=id=>up(d=>({...d,log:{...d.log,[date]:{items:items.filter(i=>i.id!==id)}}}));
  const eat=id=>up(d=>({...d,log:{...d.log,[date]:{items:items.map(i=>i.id===id?{...i,plan:false}:i)}}}));
  const target=t&&t.target, shown=future?pl:s, left=target?target-shown.k:0;
  return html`<div>
    <${Brand}/>
    <div class="card">
      <div class="row sp"><button aria-label="روز قبل" onClick=${()=>setDate(addDays(date,-1))}>›</button>
        <div style=${{textAlign:'center'}}><b>${dayName(date)}</b><div class="mu">${jal(date,{day:'numeric',month:'long',year:'numeric'})}</div></div>
        <button aria-label="روز بعد" onClick=${()=>setDate(addDays(date,1))}>‹</button></div>
      <div style=${{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:6,marginTop:12}}>
        ${strip.map(d=>html`<button key=${d} class=${d===date?'on':''} style=${{padding:'4px 0'}} onClick=${()=>setDate(d)}><div class="mu">${jal(d,{weekday:'narrow'})}</div>${jal(d,{day:'numeric'})}</button>`)}
      </div>
      ${date!==today()&&html`<button style=${{width:'100%',marginTop:10}} onClick=${()=>setDate(today())}>برگشت به امروز</button>`}
    </div>
    ${t&&html`<${Notes} list=${t.notes}/>`}
    ${!db.profile&&html`<div class="card"><b>خوش آمدید</b><div class="mu">برای محاسبهٔ BMI، کالری و پروتئین، اول مشخصات خود را وارد کنید.</div><button class="pri" style=${{marginTop:10}} onClick=${()=>go('me')}>تکمیل مشخصات</button></div>`}
    ${!hide&&html`<div class="card" style=${{textAlign:'center'}}>
      <${Ring} value=${shown.k} max=${target} label=${fa(target?Math.abs(left):shown.k)} sub=${target?(left>=0?'کیلوکالری باقی‌مانده':'کیلوکالری بیش از هدف'):'کیلوکالری'}/>
      <div class="row" style=${{marginTop:10}}>
        <div class="col well"><div class="mu">${future?'برنامه':'دریافتی'}</div><b>${fa(shown.k)}</b></div>
        <div class="col well"><div class="mu">هدف</div><b>${target?fa(target):'—'}</b></div>
        <div class="col well"><div class="mu">${t&&t.tdee&&t.tdee-shown.k<0?'مازاد':date===today()?'کسری تاکنون':'کسری'}</div><b>${t&&t.tdee&&shown.k?fa(Math.abs(t.tdee-shown.k)):'—'}</b></div>
      </div>
      ${!future&&pl.k>s.k&&html`<div class="mu" style=${{marginTop:8}}>${fa(pl.k-s.k)} کیلوکالری برنامه‌ریزی‌شده و هنوز خورده‌نشده</div>`}
    </div>`}
    ${!hide&&html`<div class="row" style=${{alignItems:'stretch',marginBottom:16}}>
      <div class="card" style=${{margin:0,width:104,textAlign:'center',padding:'12px 6px'}}>
        <div class="mu">پروتئین</div><b>${fa(shown.p)} گرم</b>
        <div class="tube"><i style=${{height:(t&&t.protein?Math.min(shown.p/t.protein*100,100):0)+'%'}}></i></div>
        <div class="mu">${t&&t.protein?'از '+fa(t.protein):'بدون هدف'}</div></div>
      <div class="card col" style=${{margin:0}}>
        ${[['کربوهیدرات',shown.c,4],['چربی',shown.f,9]].map(([n,v,m])=>html`<div key=${n} style=${{marginBottom:12}}><div class="row sp"><span>${n}</span><b>${fa(v)} گرم</b></div><div class="bar"><i style=${{width:(shown.k?Math.min(v*m/shown.k*100,100):0)+'%'}}></i></div></div>`)}
        <div class="well row sp"><span class="mu">روزهای پیاپیِ ثبت</span><b class="big">${fa(streak)}</b></div>
      </div></div>`}
    <div class="card"><button class="pri" onClick=${()=>go('add')}>＋ ${future?'برنامه‌ریزی غذا':'ثبت غذا'}</button></div>
    ${MEALS.map(m=>{const list=items.filter(i=>i.meal===m);return html`<div class="card meal" style=${tint(m)} key=${m}>
      <div class="row sp"><h2><span class="mic"><${MIcon} m=${m}/></span>${m}</h2>${!hide&&list.length>0&&html`<span class="mu">${fa(planSum(list).k)} کیلوکالری</span>`}</div>
      ${list.map(i=>html`<div class="item" key=${i.id}><div class="col">${i.n}<div class="mu">${i.g?fa(i.g)+' گرم':'ثبت دستی'}${!hide?' · '+(i.k<0?'−':'')+fa(Math.abs(i.k))+' کیلوکالری'+(i.g?' · '+fa(i.p,1)+' گرم پروتئین':''):''}${i.plan?' · برنامه':''}</div></div>
        ${i.plan&&!future&&html`<button class="x" onClick=${()=>eat(i.id)}>خوردم</button>`}
        <button class="x" aria-label="حذف ${i.n}" onClick=${()=>del(i.id)}>✕</button></div>`)}
      ${!list.length&&html`<div class="mu">هنوز چیزی ثبت نشده</div>`}
    </div>`})}
    ${!hide&&html`<${Body} db=${db} t=${t} date=${date} up=${up}/>`}
  </div>`;
}

async function getJSON(u){const c=new AbortController(),tm=setTimeout(()=>c.abort(),12000);try{const r=await fetch(u,{signal:c.signal});if(!r.ok&&r.status!==404)throw 0;return await r.json()}finally{clearTimeout(tm)}}
function fromOFF(p){const n=p.nutriments||{},num=v=>Math.max(0,parseFloat(v)||0),k=num(n['energy-kcal_100g']);
  if(!p.product_name||!(k>0&&k<=900))return null;
  return {n:p.product_name+(p.brands?' · '+String(p.brands).split(',')[0]:''),g:'آنلاین',k,p:num(n.proteins_100g),c:num(n.carbohydrates_100g),f:num(n.fat_100g),u:'۱۰۰ گرم',w:100,s:'off'}}
async function searchOFF(term){
  const base='https://world.openfoodfacts.org',fields='product_name,brands,nutriments';
  if(/^\d{8,14}$/.test(term)){const d=await getJSON(base+'/api/v2/product/'+term+'.json?fields='+fields);const f=d.product&&fromOFF(d.product);return f?[f]:[]}
  const d=await getJSON(base+'/cgi/search.pl?search_simple=1&action=process&json=1&page_size=20&fields='+fields+'&search_terms='+encodeURIComponent(term));
  return (d.products||[]).map(fromOFF).filter(Boolean);
}

const norm=s=>String(s).toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/آ/g,'ا').replace(/\u200c/g,' ').trim();
const BASE=[...FOODS,...IRAN,...USDA];
const KEYS=new Map(),keyOf=f=>{let k=KEYS.get(f);if(!k){k=norm(f.n+' '+(f.en||''));KEYS.set(f,k)}return k};
const GROUPS=['همه',...new Set(BASE.map(f=>f.g))];
// همهٔ واژه‌ها باید باشند؛ غذاهای ایرانی و خودتان جلوتر، سپس تطبیق از ابتدای نام
function findFoods(all,q,g){const words=norm(en(q)).split(/\s+/).filter(Boolean),first=words[0]||'';
  const hit=all.filter(f=>(g==='همه'||f.g===g)&&words.every(w=>keyOf(f).includes(w)));
  if(!first)return hit;
  const score=f=>(keyOf(f).startsWith(first)?0:(' '+keyOf(f)).includes(' '+first)?2:4)+(f.en?1:0);
  return hit.map((f,i)=>[score(f),i,f]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])}

function Add({db,t,date,up,go}){
  const [quick,setQuick]=useState('');
  const [q,setQ]=useState(''),[g,setG]=useState('همه'),[meal,setMeal]=useState('صبحانه');
  const [pick,setPick]=useState(null),[mode,setMode]=useState('u'),[amt,setAmt]=useState('1'),[msg,setMsg]=useState(''),[own,setOwn]=useState(null);
  const all=React.useMemo(()=>[...db.custom,...BASE],[db.custom]),hide=t&&t.hide;
  const [more,setMore]=useState(60);
  useEffect(()=>setMore(60),[q,g]);
  const [net,setNet]=useState([]),[busy,setBusy]=useState(false),[netMsg,setNetMsg]=useState('');
  const online=async()=>{const term=en(q.trim());if(term.length<2){setNetMsg('نام محصول یا شمارهٔ بارکد را در کادر جست‌وجو بنویسید.');return}
    setBusy(true);setNetMsg('');setNet([]);
    try{const found=await searchOFF(term);setNet(found);if(!found.length)setNetMsg('محصولی با اطلاعات کالری پیدا نشد. نام انگلیسی یا بارکد را امتحان کنید.')}
    catch(e){setNetMsg('اتصال به بانک آنلاین برقرار نشد. اینترنت را بررسی کنید و کمی بعد دوباره بزنید.')}
    setBusy(false)};
  const list=React.useMemo(()=>findFoods(all,q,g),[all,q,g]);
  const groups=db.custom.length?[...GROUPS,'غذاهای من']:GROUPS;
  const grams=pick?(parseFloat(en(amt))||0)*(mode==='u'?pick.w:1):0, ok=grams>0&&grams<=3000, x=pick?grams/100:0;
  const save=()=>{const it={id:Date.now()+Math.random(),s:pick.s,n:pick.n,meal,g:Math.round(grams),k:pick.k*x,p:pick.p*x,c:pick.c*x,f:pick.f*x,plan:date>today()};
    up(d=>({...d,log:{...d.log,[date]:{items:[...((d.log[date]||{}).items||[]),it]}}}));setMsg('«'+pick.n+'» ثبت شد.');setPick(null)};
  const bump=dir=>{const step=mode==='u'?.5:10,v=parseFloat(en(amt))||0;setAmt(String(Math.max(0,Math.round((v+dir*step)*10)/10)))};
  // ثبت مستقیم: مثبت اضافه می‌کند، منفی از جمع همان روز کم می‌کند
  const dayTotal=planSum((db.log[date]||{}).items).k-(date>today()?0:planSum(((db.log[date]||{}).items||[]).filter(i=>i.plan)).k);
  const qv=parseFloat(en(quick).replace(/[−–]/g,'-'))||0;
  const flip=sign=>{const v=Math.abs(qv);setQuick(v?String(sign*v):sign<0?'-':'')};
  const stepQuick=d=>setQuick(String(Math.max(-5000,Math.min(5000,qv+d))));
  const saveQuick=()=>{if(!qv||Math.abs(qv)>5000){setMsg('عددی بین ۱ تا ۵۰۰۰ وارد کنید.');return}
    if(qv<0&&-qv>dayTotal){setMsg('بیشتر از کالری ثبت‌شدهٔ این روز ('+fa(dayTotal)+') نمی‌توان کم کرد.');return}
    const it={id:Date.now()+Math.random(),n:qv>0?'کالری دستی':'کسر کالری (اصلاح)',meal,g:0,k:qv,p:0,c:0,f:0,plan:date>today()};
    up(d=>({...d,log:{...d.log,[date]:{items:[...((d.log[date]||{}).items||[]),it]}}}));setQuick('');setMsg((qv>0?'＋':'−')+fa(Math.abs(qv))+' کیلوکالری در '+meal+' ثبت شد.')};
  const saveOwn=()=>{const n=own.n.trim(),num=v=>parseFloat(en(v||0))||0,k=num(own.k),p=num(own.p),c=num(own.c),f=num(own.f);
    if(!n||!(k>0&&k<=900)||p+c+f>100){setMsg('نام و کالری (۱ تا ۹۰۰ در هر ۱۰۰ گرم) را درست وارد کنید.');return}
    const food={n,g:'غذاهای من',k,p,c,f,u:'واحد',w:num(own.w)||100};up(d=>({...d,custom:[food,...d.custom]}));setOwn(null);setPick(food);setAmt('1');setMsg('')};
  return html`<div>
    <div class="card"><div class="row sp"><h2>${date>today()?'برنامه‌ریزی':'ثبت غذا'} · ${dayName(date)} ${short(date)}</h2><button class="x" onClick=${()=>go('home')}>بازگشت</button></div>
      <div class="chips">${MEALS.map(m=>html`<button key=${m} style=${tint(m)} class=${'mchip'+(m===meal?' on':'')} onClick=${()=>setMeal(m)}><${MIcon} m=${m} size=${20}/><span>${m}</span></button>`)}</div>
      <input id="q" class="search" placeholder="جست‌وجوی غذا، مثلاً قورمه" value=${q} onInput=${e=>setQ(e.target.value)}/>
      <div class="chips">${groups.map(x=>html`<button key=${x} class=${x===g?'on':''} onClick=${()=>setG(x)}>${x}</button>`)}</div>
      ${msg&&html`<div class="note" role="status">${msg}</div>`}</div>
    ${pick&&html`<div class="card" style=${{position:'sticky',top:8,zIndex:3,border:'1px solid #3b6cf6'}}>
      <h2>${pick.n}</h2>
      <div class="chips"><button class=${mode==='u'?'on':''} onClick=${()=>{setMode('u');setAmt('1')}}>${pick.u} (${fa(pick.w,1)} گرم)</button><button class=${mode==='g'?'on':''} onClick=${()=>{setMode('g');setAmt(String(pick.w))}}>گرم</button></div>
      <label class="f"><span>مقدار</span><div class="stepper"><button type="button" aria-label="کم کردن مقدار" onClick=${()=>bump(-1)}>−</button><input id="amt" inputmode="decimal" value=${amt} onInput=${e=>setAmt(e.target.value)}/><button type="button" aria-label="زیاد کردن مقدار" onClick=${()=>bump(1)}>＋</button></div></label>
      <div class="well" style=${{marginBottom:10}}>${fa(grams)} گرم${!hide?html` · <b>${fa(pick.k*x)}</b> کیلوکالری · ${fa(pick.p*x,1)} گرم پروتئین`:''}</div>
      <button class="pri mbtn" style=${tint(meal)} disabled=${!ok} onClick=${save}>افزودن به ${meal}</button>
      <button style=${{width:'100%',marginTop:10}} onClick=${()=>setPick(null)}>انصراف</button></div>`}
    ${!hide&&html`<div class="card"><h2>ثبت مستقیم کالری (＋ / −)</h2>
      <div class="grid2" style=${{marginBottom:10}}><button class=${quick.startsWith('-')?'':'on'} aria-pressed=${!quick.startsWith('-')} onClick=${()=>flip(1)}>＋ افزودن</button><button class=${quick.startsWith('-')?'on':''} aria-pressed=${quick.startsWith('-')} onClick=${()=>flip(-1)}>− کم کردن</button></div>
      <div class="stepper"><button aria-label="۵۰ کیلوکالری کمتر" onClick=${()=>stepQuick(-50)}>−</button><input id="quick" dir="ltr" inputmode="numeric" placeholder="0" value=${quick} onInput=${e=>setQuick(e.target.value)}/><button aria-label="۵۰ کیلوکالری بیشتر" onClick=${()=>stepQuick(50)}>＋</button></div>
      <button class="pri mbtn" style=${{marginTop:10,...tint(meal)}} disabled=${!qv} onClick=${saveQuick}>${qv<0?'کم کردن از':'افزودن به'} ${meal}</button></div>`}
    <div class="card"><div class="mu">${fa(list.length)} قلم${q||g!=='همه'?' پیدا شد':' در بانک غذای آفلاین'}</div>
      ${list.slice(0,more).map((f,i)=>html`<div class="item" key=${f.n+i}><div class="col">${f.n}${f.en&&f.en!==f.n?html`<div class="mu" dir="ltr" style=${{textAlign:'right',fontSize:11}}>${f.en}</div>`:''}<div class="mu">${f.g}${!hide?' · '+fa(f.k)+' کیلوکالری در ۱۰۰ گرم':''}</div><div class="mu" style=${{fontSize:11,opacity:.75}}>${srcName(f.s)}</div></div>
        <button class="x" aria-label="انتخاب ${f.n}" onClick=${()=>{setPick(f);setMode('u');setAmt('1');setMsg('')}}>＋</button></div>`)}
      ${!list.length&&html`<div class="mu">غذایی پیدا نشد. می‌توانید آن را خودتان اضافه کنید.</div>`}
      ${list.length>more&&html`<button style=${{width:'100%',marginTop:10}} onClick=${()=>setMore(more+60)}>نمایش بیشتر</button>`}
    </div>
    <div class="card"><h2>بانک آنلاین (محصولات بسته‌بندی)</h2>
      ${window.ONLINE?html`<div><button style=${{width:'100%'}} disabled=${busy} onClick=${online}>${busy?'در حال جست‌وجو…':'جست‌وجوی عبارت یا بارکد بالا'}</button>
        ${netMsg&&html`<div class="note" role="status">${netMsg}</div>`}
        ${net.map((f,i)=>html`<div class="item" key=${i}><div class="col">${f.n}<div class="mu">${!hide?fa(f.k)+' کیلوکالری در ۱۰۰ گرم':''}</div></div><button class="x" aria-label="انتخاب ${f.n}" onClick=${()=>{setPick(f);setMode('g');setAmt('100');setMsg('');window.scrollTo(0,0)}}>＋</button></div>`)}
        <div class="mu">داده از <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (مجوز ODbL)؛ کاربران آن را ثبت می‌کنند، پس با برچسب محصول تطبیق دهید.</div></div>`
      :html`<div class="mu">در این لینک آزمایشی، اتصال بیرونی مسدود است. جست‌وجوی آنلاین در نسخهٔ نصب‌شده روی هاست شما فعال است.</div>`}</div>
    <div class="card">${!own?html`<button style=${{width:'100%'}} onClick=${()=>setOwn({n:q,k:'',p:'',c:'',f:'',w:'100'})}>افزودن غذای جدید (از روی برچسب)</button>`:html`<div><h2>غذای جدید · مقادیر در ۱۰۰ گرم</h2>
      ${[['n','نام غذا'],['k','کالری'],['p','پروتئین (گرم)'],['c','کربوهیدرات (گرم)'],['f','چربی (گرم)'],['w','وزن هر واحد (گرم)']].map(([k,l])=>html`<label class="f" key=${k}><span>${l}</span><input id=${'own-'+k} inputmode=${k==='n'?'text':'decimal'} value=${own[k]} onInput=${e=>setOwn({...own,[k]:e.target.value})}/></label>`)}
      <button class="pri" onClick=${saveOwn}>ذخیرهٔ غذا</button></div>`}</div>
  </div>`;
}

function Charts({db,t,setDate,go}){
  const [n,setN]=useState(7),[m,setM]=useState('k'),[a,setA]=useState(addDays(today(),-1)),[b,setB]=useState(today());
  if(t&&t.hide)return html`<div class="card"><${Notes} list=${t.notes}/></div>`;
  const get=d=>(db.log[d]||{}).items;
  const future=3,days=[...Array(n+future)].map((_,i)=>addDays(today(),i-n+1));
  const vals=days.map(d=>Math.round(sum(get(d))[m])),plans=days.map(d=>Math.round(planSum(get(d))[m]));
  const logged=days.filter(d=>d<today()&&sum(get(d)).k>0);
  // روزهای زیر ۸۰۰ کیلوکالری احتمالاً ثبت ناقص‌اند و در میانگین نمی‌آیند
  const past=logged.filter(d=>sum(get(d)).k>=800),partial=logged.length-past.length;
  const avg=past.length?past.reduce((s,d)=>s+sum(get(d)).k,0)/past.length:0;
  const def=t&&t.tdee&&past.length?past.reduce((s,d)=>s+(t.tdee-sum(get(d)).k),0):0;
  const low=t&&t.floor&&past.some(d=>sum(get(d)).k<t.floor);
  const enough=past.length>=3;
  const daily=enough?def/past.length:(t&&t.deficit)||0;
  const proj=t&&t.tdee&&db.profile?Math.max(db.profile.w-daily*30/7700,Math.min(db.profile.w,t.min)):null;
  const opts=[...Array(45)].map((_,i)=>addDays(today(),7-i));
  const A=planSum(get(a)),B=planSum(get(b));
  const sel=(v,set,id)=>html`<select id=${id} value=${v} onChange=${e=>set(e.target.value)}>${opts.map(d=>html`<option key=${d} value=${d}>${dayName(d)} ${short(d)}</option>`)}</select>`;
  return html`<div>
    <div class="card"><h2>روند روزانه</h2>
      <div class="chips">${[7,14,30].map(x=>html`<button key=${x} class=${x===n?'on':''} onClick=${()=>setN(x)}>${fa(x)} روز</button>`)}<button class=${m==='k'?'on':''} onClick=${()=>setM('k')}>کالری</button><button class=${m==='p'?'on':''} onClick=${()=>setM('p')}>پروتئین</button></div>
      <${Bars} days=${days} values=${vals} planned=${plans} target=${t?(m==='k'?t.target:t.protein):0} pick=${d=>{setDate(d);go('home')}}/>
      <div class="mu">خط سبز: هدف فعلی · خط‌چین: برنامه · با لمس هر ستون، آن روز باز می‌شود.</div></div>
    <div class="card"><h2>کالری منفی (روزهای گذشتهٔ ثبت‌شده)</h2>
      ${past.length&&t&&t.tdee?html`<div><div class="grid2">
        <div class="well"><div class="mu">میانگین دریافت</div><b>${fa(avg)}</b></div>
        <div class="well"><div class="mu">${def>=0?'جمع کسری':'جمع مازاد'}</div><b>${fa(Math.abs(def))}</b></div></div>
        <p class="mu">معادل تقریبی ${fa(Math.abs(def)/7700,2)} کیلوگرم ${def>=0?'کاهش':'افزایش'} (برآورد ساده؛ تغییر واقعی معمولاً متفاوت است).</p>
        ${low&&html`<div class="note">در بعضی روزها دریافت ثبت‌شده کمتر از ${fa(t.floor)} کیلوکالری است. اگر ثبت کامل نبوده، نتیجه درست نیست؛ اگر کامل بوده، لطفاً کمتر از این نخورید.</div>`}</div>`:html`<div class="mu">پس از ثبت غذا در روزهای گذشته (و تکمیل مشخصات) محاسبه می‌شود.</div>`}
      ${partial>0&&html`<div class="note">${fa(partial)} روز با کمتر از ۸۰۰ کیلوکالری ناقص فرض شد و حساب نشد. اگر واقعاً همین‌قدر خورده‌اید، با پزشک مشورت کنید.</div>`}
      ${proj&&html`<div class="well">پیش‌بینی وزن ۳۰ روز بعد: حدود <b>${fa(proj,1)}</b> کیلوگرم<div class="mu">${enough?'با ادامهٔ میانگین روزهای کامل':'با فرض رعایت هدف فعلی (تا ثبت ۳ روز کامل)'}</div></div>`}</div>
    <div class="card"><h2>مقایسهٔ دو روز</h2><div class="grid2">${sel(a,setA,'cmpa')}${sel(b,setB,'cmpb')}</div>
      ${[['k','کالری'],['p','پروتئین'],['c','کربوهیدرات'],['f','چربی']].map(([k,l])=>{const mx=Math.max(A[k],B[k],1);return html`<div key=${k} style=${{marginTop:14}}><div class="row sp"><b>${l}</b><span class="mu">اختلاف: ${fa(Math.abs(B[k]-A[k]))}</span></div>
        ${[[a,A],[b,B]].map(([d,v],i)=>html`<div class="row" key=${i}><span class="mu" style=${{width:58}}>${short(d)}</span><div class="col bar"><i style=${{width:v[k]/mx*100+'%',opacity:i?1:.55}}></i></div><span style=${{width:44}}>${fa(v[k])}</span></div>`)}</div>`})}
      <div class="mu" style=${{marginTop:8}}>برای روزهای آینده، غذاهای برنامه‌ریزی‌شده حساب می‌شود.</div></div>
    <div class="card"><h2>روند وزن</h2><${Line} pts=${Object.entries(db.weights).sort()}/></div>
    <div class="card"><h2>روند دور کمر</h2><${Line} pts=${Object.entries(db.waist||{}).sort()} what="دور کمر"/></div>
    <div class="card"><h2>آب (لیوان)</h2><${Bars} days=${days} values=${days.map(d=>(db.water||{})[d]||0)} planned=${days.map(()=>0)} target=${0}/></div>
    <div class="card"><h2>ورزش (دقیقه)</h2><${Bars} days=${days} values=${days.map(d=>((db.ex||{})[d]||[]).reduce((a,e)=>a+e.m,0))} planned=${days.map(()=>0)} target=${0}/></div>
  </div>`;
}

function Me({db,t,up,go}){
  const p0=db.profile||{sex:'',age:'',h:'',w:'',act:1.375,goal:'keep',pace:500,cond:{},agree:false};
  const [p,setP]=useState(p0),[err,setErr]=useState(''),[bk,setBk]=useState(''),[bmsg,setBm]=useState(''),[wipe,setWipe]=useState(false);
  const set=(k,v)=>{setP({...p,[k]:v});setErr('')};
  const save=()=>{const q={...p,age:parseFloat(en(p.age)),h:parseFloat(en(p.h)),w:parseFloat(en(p.w)),act:+p.act,pace:+p.pace};
    if(!q.sex||!valid(q)){setErr('جنسیت، سن (۱۰ تا ۱۰۰)، قد (۱۲۰ تا ۲۳۰) و وزن (۳۰ تا ۳۰۰) را درست وارد کنید.');return}
    if(!q.agree){setErr('لطفاً تأیید کنید که برنامه جایگزین پزشک نیست.');return}
    up(d=>({...d,profile:q,weights:{...d.weights,[today()]:q.w}}));setErr('ذخیره شد ✓')};
  const num=(k,l)=>html`<label class="f"><span>${l}</span><input id=${'me-'+k} inputmode="decimal" value=${p[k]} onInput=${e=>set(k,e.target.value)}/></label>`;
  const restore=()=>{try{const d=JSON.parse(bk);if(!d||typeof d.log!=='object'||!d.log||!Array.isArray(d.custom)||typeof d.weights!=='object')throw 0;up(()=>({...fresh,...d}));if(d.profile)setP(d.profile);setBm('بازیابی شد ✓')}catch(e){setBm('متن پشتیبان معتبر نیست.')}};
  const backup=()=>{const s=JSON.stringify(db);setBk(s);try{navigator.clipboard.writeText(s).then(()=>setBm('کپی شد. آن را در یادداشت‌ها نگه دارید.'),()=>setBm('متن زیر را دستی کپی کنید.'))}catch(e){setBm('متن زیر را دستی کپی کنید.')}};
  return html`<div>
    ${db.profile&&t&&t.bmi&&html`<div class="card" style=${{textAlign:'center'}}><div class="mu">شاخص تودهٔ بدن (BMI)</div><div class="big">${fa(t.bmi,1)}</div><b>${bmiClass(t.bmi)}</b>
      <div style=${{direction:'ltr',position:'relative',height:12,borderRadius:9,margin:'14px 6px 4px',background:'linear-gradient(90deg,#7fb0ff 0 14%,#5fd0a0 14% 40%,#f0b35a 40% 60%,#f07070 60%)'}}><i style=${{position:'absolute',top:-4,width:4,height:20,borderRadius:3,background:'#fff',left:Math.max(0,Math.min(99,(t.bmi-15)/25*100))+'%'}}></i></div>
      <div class="mu">محدودهٔ وزن طبیعی برای قد شما: ${fa(t.min,1)} تا ${fa(t.max,1)} کیلوگرم</div>
      <div class="grid2" style=${{marginTop:12}}>
        ${[['کالری پایه (BMR)',t.bmr],['نیاز روزانه (TDEE)',t.tdee],['هدف کالری',t.target],[t.deficit<0?'مازاد برنامه':'کسری برنامه',Math.abs(t.deficit)]].map(([l,v])=>html`<div class="well" key=${l}><div class="mu">${l}</div><b>${fa(v)}</b></div>`)}
      </div>
      ${t.protein&&html`<div class="well" style=${{marginTop:10}}>پروتئین روزانه: <b>${fa(t.protein)} گرم</b><div class="mu">${fa(t.pk,1)} گرم × ${fa(t.ref,1)} کیلوگرم وزن مرجع</div></div>`}</div>`}
    ${t&&html`<${Notes} list=${t.notes}/>`}
    <div class="card"><h2>مشخصات من</h2>
      <div class="grid2" style=${{marginBottom:10}}>${[['m','مرد'],['f','زن']].map(([v,l])=>html`<button key=${v} class=${p.sex===v?'on':''} aria-pressed=${p.sex===v} onClick=${()=>set('sex',v)}>${l}</button>`)}</div>
      ${num('age','سن (سال)')}${num('h','قد (سانتی‌متر)')}${num('w','وزن امروز (کیلوگرم)')}
      <label class="f"><span>سطح فعالیت</span><select id="me-act" value=${p.act} onChange=${e=>set('act',e.target.value)}>${ACT.map(([v,l])=>html`<option key=${v} value=${v}>${l}</option>`)}</select></label>
      <label class="f"><span>هدف</span><select id="me-goal" value=${p.goal} onChange=${e=>set('goal',e.target.value)}><option value="lose">کاهش وزن</option><option value="keep">تثبیت وزن</option><option value="gain">افزایش وزن / عضله</option></select></label>
      ${p.goal!=='keep'&&html`<label class="f"><span>سرعت (کیلوکالری در روز)</span><select id="me-pace" value=${p.pace} onChange=${e=>set('pace',e.target.value)}><option value="250">آرام · ۲۵۰</option><option value="500">متعادل · ۵۰۰</option><option value="750">سریع‌تر · ۷۵۰</option></select></label>`}
      <div class="mu">اگر مورد زیر را دارید، علامت بزنید:</div>
      ${[['preg','بارداری یا شیردهی'],['kidney','بیماری کلیه'],['diab','دیابت'],['ed','سابقهٔ اختلال خوردن'],['other','بیماری دیگرِ تحت درمان']].map(([k,l])=>html`<label key=${k} class="row" style=${{padding:'6px 0'}}><input type="checkbox" style=${{width:22,height:22}} checked=${!!(p.cond||{})[k]} onChange=${e=>set('cond',{...p.cond,[k]:e.target.checked})}/><span>${l}</span></label>`)}
      <label class="row" style=${{padding:'10px 0'}}><input type="checkbox" style=${{width:22,height:22}} checked=${p.agree} onChange=${e=>set('agree',e.target.checked)}/><span>می‌دانم این برنامه برآورد آموزشی می‌دهد و جایگزین پزشک نیست.</span></label>
      ${err&&html`<div class="note" role="status">${err}</div>`}
      <button class="pri" onClick=${save}>ذخیره و محاسبه</button></div>
    <${LOCK.Card}/>
    <div class="card"><h2>منابع و روش محاسبه</h2><div class="mu">
      BMI: طبقه‌بندی <a href="https://apps.who.int/nutrition/landscape/help.aspx?helpid=420" target="_blank" rel="noopener">سازمان جهانی بهداشت</a><br/>
      کالری پایه: معادلهٔ <a href="https://www.ncbi.nlm.nih.gov/books/NBK278991/table/diet-treatment-obes.table12est/" target="_blank" rel="noopener">Mifflin-St Jeor</a><br/>
      پروتئین ورزشکاران: <a href="https://pubmed.ncbi.nlm.nih.gov/28642676/" target="_blank" rel="noopener">بیانیهٔ ISSN (۲۰۱۷)</a><br/>
      مواد غذایی: <a href="https://fdc.nal.usda.gov" target="_blank" rel="noopener">USDA</a> (نسخهٔ SR28)<br/>
      غذای ایرانی: محاسبه از دستور پخت فرضی با مواد USDA؛ روغن و دستور شما می‌تواند عدد را زیاد تغییر دهد.<br/>
      برخی نان‌ها و اقلام: برآورد تأییدنشده (در فهرست مشخص است).<br/>
      نام فارسی اقلام USDA ماشینی است؛ نام انگلیسی زیر آن معیار است.<br/>
      آب: برگرفته از مرجع اروپایی EFSA · دور کمر: آستانه‌های NICE · ورزش: مقادیر تقریبی MET</div></div>
    <div class="card"><h2>پشتیبان‌گیری</h2><div class="mu">اطلاعات فقط روی همین گوشی و مرورگر می‌ماند. عکس لوگو در متن پشتیبان نمی‌آید.</div>
      <button style=${{width:'100%',margin:'10px 0'}} onClick=${backup}>ساخت و کپی پشتیبان</button>
      <textarea id="bk" rows="3" placeholder="برای بازیابی، متن پشتیبان را اینجا بچسبانید" value=${bk} onInput=${e=>setBk(e.target.value)}></textarea>
      <button style=${{width:'100%',marginTop:10}} disabled=${!bk} onClick=${restore}>بازیابی (جایگزین اطلاعات فعلی)</button>
      <button style=${{width:'100%',marginTop:10,color:'#f07070'}} onClick=${()=>{if(!wipe){setWipe(true);return}up(()=>fresh);try{localStorage.removeItem(LOGO)}catch(e){}setP({sex:'',age:'',h:'',w:'',act:1.375,goal:'keep',pace:500,cond:{},agree:false});setWipe(false);setBm('همهٔ اطلاعات پاک شد.')}}>${wipe?'برای تأیید پاک‌کردن، دوباره بزنید':'پاک‌کردن همهٔ اطلاعات'}</button>
      ${bmsg&&html`<div class="mu" role="status">${bmsg}</div>`}</div>
  </div>`;
}

function Report({db,t,up}){
  const [list]=useState(()=>REPORT.months()),[key,setKey]=useState(()=>{const m=REPORT.months(),prev=m[1];return prev&&db.sent!==prev.key&&prev.days.some(d=>sum((db.log[d]||{}).items).k)?prev.key:m[0].key});
  const [file,setFile]=useState(null),[msg,setMsg]=useState(''),[dl,setDl]=useState(null);
  const month=list.find(m=>m.key===key)||list[0],hide=t&&t.hide;
  useEffect(()=>{let live=true;setFile(null);if(hide)return;
    REPORT.draw(db,month,getLogo(),today()).then(c=>{if(!live)return;const blob=REPORT.pdf(c),name='calorie-report-'+month.key+'.pdf';setFile({blob,name,img:c.toDataURL('image/jpeg',.8)})}).catch(()=>live&&setMsg('ساخت گزارش ممکن نشد.'));
    return ()=>{live=false}},[key,db.log,db.profile,db.water,db.ex,db.weights,db.waist]);
  useEffect(()=>{if(window.claude&&window.claude.use)window.claude.use('downloads').then(d=>d&&setDl(d)).catch(()=>{})},[]);
  const done=m=>{setMsg(m);up(d=>({...d,sent:month.key}))};
  const link=()=>{const u=URL.createObjectURL(file.blob),a=document.createElement('a');a.href=u;a.download=file.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);done('فایل PDF ذخیره شد.')};
  // اشتراک‌گذاری باید مستقیم از لمس دکمه اجرا شود
  const share=()=>{if(dl){dl.save({filename:file.name,data:file.blob}).then(()=>done('فایل ذخیره شد؛ آن را به ایمیل پیوست کنید.'),()=>setMsg('ذخیره انجام نشد.'));return}
    let f;try{f=new File([file.blob],file.name,{type:'application/pdf'})}catch(e){}
    if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'گزارش کالری '+month.label}).then(()=>done('گزارش به برنامهٔ انتخابی فرستاده شد.'),e=>{if(e.name!=='AbortError')link()})}else link()};
  const copy=()=>{try{navigator.clipboard.writeText(db.email).then(()=>setMsg('نشانی ایمیل کپی شد.'),()=>setMsg('نشانی را دستی کپی کنید.'))}catch(e){setMsg('نشانی را دستی کپی کنید.')}};
  if(hide)return html`<div class="card"><${Notes} list=${t.notes}/></div>`;
  return html`<div>
    <div class="card"><h2>گزارش ماهانه · یک برگ A4</h2>
      <label class="f"><span>ماه</span><select id="rep-month" value=${key} onChange=${e=>{setKey(e.target.value);setMsg('')}}>${list.map(m=>html`<option key=${m.key} value=${m.key}>${m.label}</option>`)}</select></label>
      <label class="f"><span>ایمیل شخصی</span><input id="rep-email" type="email" dir="ltr" autocapitalize="off" value=${db.email||''} onInput=${e=>{const v=e.target.value;up(d=>({...d,email:v}))}}/></label>
      <button style=${{width:'100%',marginBottom:10}} disabled=${!db.email} onClick=${copy}>۱. کپی نشانی ایمیل</button>
      <button class="pri" disabled=${!file} onClick=${share}>${!file?'در حال ساخت گزارش…':'۲. ارسال یا ذخیرهٔ PDF'}</button>
      <div class="mu" style=${{marginTop:8}}>در پنجرهٔ اشتراک‌گذاری، Mail را انتخاب کنید و نشانی را در گیرنده بچسبانید. بدون اینترنت، ایمیل در صندوق خروجی می‌ماند تا وصل شوید.</div>
      ${msg&&html`<div class="note" role="status">${msg}</div>`}</div>
    ${file&&html`<div class="card" style=${{padding:10}}><img alt="پیش‌نمایش گزارش" src=${file.img} style=${{width:'100%',borderRadius:14,display:'block'}}/></div>`}
  </div>`;
}

function App({init}){
  const [db,setDb]=useState(load),[tab,setTab]=useState(init.tab||'home'),[date,setDate]=useState(init.date||today()),[saveErr,setSaveErr]=useState(false);
  const up=fn=>setDb(fn);
  useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(db));setSaveErr(false)}catch(e){setSaveErr(true)}},[db]);
  useEffect(()=>{window.claude&&window.claude.hot&&window.claude.hot.snapshot&&window.claude.hot.snapshot(()=>({tab,date}))},[tab,date]);
  const [off,setOff]=useState(!navigator.onLine);
  useEffect(()=>{const f=()=>setOff(!navigator.onLine);addEventListener('online',f);addEventListener('offline',f);
    if(window.ONLINE&&navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
    return ()=>{removeEventListener('online',f);removeEventListener('offline',f)}},[]);
  const prev=REPORT.months()[1],due=prev&&db.sent!==prev.key&&prev.days.some(d=>sum((db.log[d]||{}).items).k);
  const go=x=>{setTab(x);window.scrollTo(0,0)};
  const t=calc(db.profile);
  const P={db,t,date,setDate,up,go};
  return html`<div>
    ${saveErr&&html`<div class="note">مرورگر اجازهٔ ذخیره نمی‌دهد؛ با بستن صفحه اطلاعات پاک می‌شود. از حالت خصوصی خارج شوید.</div>`}
    ${off&&html`<div class="note" role="status">آفلاین هستید؛ ثبت‌ها روی همین گوشی ذخیره می‌شود.</div>`}
    ${tab==='home'&&due&&html`<div class="card"><b>گزارش ${prev.label} آماده است</b><button class="pri" style=${{marginTop:10}} onClick=${()=>go('report')}>دیدن و ارسال</button></div>`}
    ${tab==='report'?h(Report,P):tab==='home'?h(Today,P):tab==='add'?h(Add,P):tab==='charts'?h(Charts,P):h(Me,P)}
    <nav><div>${[['home','امروز'],['add','ثبت غذا'],['charts','نمودارها'],['report','گزارش'],['me','پروفایل']].map(([k,l])=>html`<button key=${k} class=${tab===k?'on':''} onClick=${()=>go(k)}>${l}</button>`)}</div></nav>
  </div>`;
}
const start=d=>ReactDOM.createRoot(document.getElementById('root')).render(h(LOCK.Gate,null,h(App,{init:d||{}})));
const hot=window.claude&&window.claude.hot;
hot&&hot.ready?hot.ready(start):start(hot&&hot.data);
})();
