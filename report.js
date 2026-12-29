// گزارش ماهانهٔ یک‌برگی A4: رسم روی canvas و ساخت PDF بدون کتابخانه و بدون اینترنت
(function(){
const {calc,sum}=CORE;
const fa=(n,d=0)=>Number(n||0).toLocaleString('fa-IR',{maximumFractionDigits:d,useGrouping:Math.abs(n)>=10000});
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const parts=new Intl.DateTimeFormat('en-US-u-ca-persian',{year:'numeric',month:'numeric'});
const jkey=k=>{const p=parts.formatToParts(new Date(k+'T12:00:00')),g=t=>p.find(x=>x.type===t).value;return g('year')+'-'+g('month').padStart(2,'0')};
const jfmt=(k,o)=>new Intl.DateTimeFormat('fa-IR-u-ca-persian',o).format(new Date(k+'T12:00:00'));
// ۱۲ ماه شمسی اخیر، تازه‌ترین اول
function months(){const out=[],d=new Date();d.setHours(12,0,0,0);
  for(let i=0;i<400;i++){const k=iso(d),m=jkey(k);let x=out[out.length-1];
    if(!x||x.key!==m){if(out.length===12)break;out.push(x={key:m,label:jfmt(k,{month:'long',year:'numeric'}),days:[]})}
    x.days.unshift(k);d.setDate(d.getDate()-1)}
  // ماه جاری تا آخر ماه ادامه می‌یابد (برای محور نمودار)
  const c=out[0],n=new Date(c.days[c.days.length-1]+'T12:00:00');for(;;){n.setDate(n.getDate()+1);if(jkey(iso(n))!==c.key)break;c.days.push(iso(n))}
  return out}
function stats(db,month,todayKey){
  const weights=Object.entries(db.weights||{}).sort();
  const rows=month.days.map(k=>{const items=((db.log||{})[k]||{}).items,s=sum(items);
    const before=weights.filter(w=>w[0]<=k).pop(),p=db.profile&&{...db.profile,w:before?before[1]:db.profile.w},t=p&&calc(p);
    const ex=(db.ex||{})[k]||[];
    return {k,past:k<=todayKey,in:s.k,p:s.p,c:s.c,f:s.f,out:t&&t.tdee||0,water:(db.water||{})[k]||0,exm:ex.reduce((a,e)=>a+e.m,0),exk:ex.reduce((a,e)=>a+e.k,0)}});
  const logged=rows.filter(r=>r.past&&r.in>0),full=logged.filter(r=>r.in>=800&&r.k<todayKey),add=(a,f)=>a.reduce((s,r)=>s+r[f],0);
  let cum=0;rows.forEach(r=>{if(full.includes(r)&&r.out){cum+=r.out-r.in}r.cum=cum});
  const inM=o=>Object.entries(o||{}).filter(e=>month.days.includes(e[0])).sort();
  return {rows,logged:logged.length,full:full.length,partial:logged.filter(r=>r.in<800).length,
    total:add(logged,'in'),avg:logged.length?add(logged,'in')/logged.length:0,inFull:add(full,'in'),outFull:full[0]&&full[0].out?add(full,'out'):0,
    p:add(logged,'p'),c:add(logged,'c'),f:add(logged,'f'),exm:add(rows,'exm'),exk:add(rows,'exk'),water:add(rows,'water'),waterDays:rows.filter(r=>r.water).length,
    weights:inM(db.weights),waist:inM(db.waist)};
}
const loadImg=src=>new Promise(r=>{if(!src)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src});

async function draw(db,month,logo,todayKey){
  try{await Promise.all([300,400,800].map(w=>document.fonts.load(w+' 30px Vazirmatn','گزارش ۱۲۳')))}catch(e){}
  const img=await loadImg(logo),S=stats(db,month,todayKey),t=calc(db.profile);
  const W=1654,H=2339,M=70,c=document.createElement('canvas');c.width=W;c.height=H;c.dir='rtl';
  const g=c.getContext('2d');
  const text=(s,x,y,size=28,o={})=>{g.font=(o.b?800:400)+' '+size+'px Vazirmatn, Tahoma';g.fillStyle=o.col||'#1c2230';g.textAlign=o.a||'right';g.direction='rtl';g.textBaseline='alphabetic';g.fillText(s,x,y)};
  const box=(x,y,w,h,fill,r=18)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fillStyle=fill;g.fill()};
  g.fillStyle='#fff';g.fillRect(0,0,W,H);
  // سربرگ
  box(M,60,W-2*M,210,'#1d2025',28);
  const cx=W-M-115,cy=165;g.save();g.beginPath();g.arc(cx,cy,78,0,7);g.clip();g.fillStyle='#3b6cf6';g.fillRect(cx-78,cy-78,156,156);if(img)g.drawImage(img,cx-78,cy-78,156,156);g.restore();
  g.lineWidth=6;g.strokeStyle='#4d82ff';g.beginPath();g.arc(cx,cy,80,0,7);g.stroke();
  text('گزارش ماهانهٔ کالری‌یار',W-M-230,140,46,{b:1,col:'#fff'});
  text(month.label+(month.days.includes(todayKey)?' (تا امروز)':''),W-M-230,195,32,{col:'#7fb0ff'});
  text('تهیه و تنظیم: رشید دیانت پی',W-M-230,240,26,{col:'#c3cad8'});
  text('تاریخ گزارش: '+jfmt(todayKey,{day:'numeric',month:'long',year:'numeric'}),M+40,240,24,{a:'left',col:'#c3cad8'});
  const pr=db.profile;
  text(pr?[pr.sex==='m'?'مرد':'زن',fa(pr.age)+' سال','قد '+fa(pr.h)+' سانتی‌متر','وزن '+fa(pr.w,1)+' کیلوگرم',t&&t.bmi?'BMI '+fa(t.bmi,1)+' ('+CORE.bmiClass(t.bmi)+')':'',t&&t.target?'هدف روزانه '+fa(t.target)+' کیلوکالری':''].filter(Boolean).join('  |  '):'مشخصات ثبت نشده است',W-M,318,25,{col:'#4a5266'});
  // شاخص‌ها
  const bal=S.outFull?S.outFull-S.inFull:null,dw=S.weights.length>1?S.weights[S.weights.length-1][1]-S.weights[0][1]:null;
  const kpi=[['کالری مصرفی کل',fa(S.total),'کیلوکالری در '+fa(S.logged)+' روز ثبت'],['میانگین ورودی',fa(S.avg),'کیلوکالری در روز'],
    ['ورودی روزهای کامل',fa(S.inFull),fa(S.full)+' روز'],['خروجی برآوردی',S.outFull?fa(S.outFull):'—','همان '+fa(S.full)+' روز'],
    [bal===null?'تراز کالری':bal>=0?'کسری کالری':'مازاد کالری',bal===null?'—':fa(Math.abs(bal)),bal===null?'داده کافی نیست':'معادل تقریبی '+fa(Math.abs(bal)/7700,1)+' کیلوگرم'],
    ['ورزش ثبت‌شده',fa(S.exm)+' دقیقه','حدود '+fa(S.exk)+' کیلوکالری'],['تغییر وزن',dw===null?'—':(dw<0?'کاهش ':dw>0?'افزایش ':'')+fa(Math.abs(dw),1),'کیلوگرم'],
    ['میانگین آب',S.waterDays?fa(S.water/S.waterDays,1):'—','لیوان در روزهای ثبت']];
  const kw=(W-2*M-3*18)/4;
  kpi.forEach((k,i)=>{const x=W-M-kw-(i%4)*(kw+18),y=345+Math.floor(i/4)*158;box(x,y,kw,142,'#eef3ff');
    text(k[0],x+kw-20,y+40,23,{col:'#5a6478'});text(k[1],x+kw-20,y+92,40,{b:1,col:'#2453d6'});text(k[2],x+kw-20,y+126,20,{col:'#5a6478'})});
  // نمودار عمومی؛ روز اول ماه سمت راست
  function chart(x,y,w,h,title,values,o={}){
    text(title,x+w,y+30,28,{b:1});
    const top=y+52,ph=h-90,pw=w-90,n=values.length,bw=pw/n,all=[...values,...(o.line||[]),o.target||0];
    const max=Math.max(1,...all)*1.1,min=Math.min(0,...all)*1.1,Y=v=>top+ph-(v-min)/(max-min)*ph,X=i=>x+pw-(i+.5)*bw;
    for(let j=0;j<=4;j++){const v=min+(max-min)*j/4;g.strokeStyle='#e3e7ef';g.lineWidth=1;g.beginPath();g.moveTo(x,Y(v));g.lineTo(x+pw,Y(v));g.stroke();text((v<-.5?'−':'')+fa(Math.abs(Math.round(v))),x+w,Y(v)+7,18,{col:'#7a8397'})}
    values.forEach((v,i)=>{if(v){g.fillStyle=v<0?'#f0a04b':o.col||'#4d82ff';g.fillRect(X(i)-bw*.32,Math.min(Y(v),Y(0)),bw*.64,Math.abs(Y(v)-Y(0)))}
      if(i%(n>16?3:2)===0)text(fa(i+1),X(i),top+ph+28,18,{a:'center',col:'#7a8397'})});
    if(o.target){g.setLineDash([10,7]);g.strokeStyle='#1f9d6b';g.lineWidth=2.5;g.beginPath();g.moveTo(x,Y(o.target));g.lineTo(x+pw,Y(o.target));g.stroke();g.setLineDash([])}
    if(o.line){g.strokeStyle='#e0663a';g.fillStyle='#e0663a';g.lineWidth=3.5;let pen=false;g.beginPath();o.line.forEach((v,i)=>{if(!v){pen=false;return}pen?g.lineTo(X(i),Y(v)):g.moveTo(X(i),Y(v));pen=true});g.stroke();
      o.line.forEach((v,i)=>{if(v){g.beginPath();g.arc(X(i),Y(v),4.5,0,7);g.fill()}})}
  }
  const R=S.rows,full=W-2*M,half=(full-40)/2;
  chart(M,690,full,430,'ورودی روزانه (ستون آبی)، خروجی برآوردی (خط نارنجی)، هدف (خط‌چین سبز) · کیلوکالری',R.map(r=>r.in),{line:R.map(r=>r.past?r.out:0),target:t&&t.target});
  chart(M,1140,full,330,'تراز تجمعی روزهای کامل: آبی کسری، نارنجی مازاد · کیلوکالری',R.map(r=>r.past?Math.round(r.cum):0));
  chart(M,1490,full,310,'پروتئین روزانه · گرم',R.map(r=>Math.round(r.p)),{target:t&&t.protein,col:'#6a5ae0'});
  chart(M+half+40,1820,half,290,'آب · لیوان',R.map(r=>r.water),{col:'#37a7d8'});
  chart(M,1820,half,290,'ورزش · دقیقه',R.map(r=>r.exm),{col:'#1f9d6b'});
  // سهم درشت‌مغذی‌ها
  const mk=[['پروتئین',S.p*4,'#6a5ae0'],['کربوهیدرات',S.c*4,'#4d82ff'],['چربی',S.f*9,'#f0a04b']],tot=mk.reduce((a,m)=>a+m[1],0);
  text('سهم انرژی درشت‌مغذی‌ها',W-M,2150,26,{b:1});
  let bx=W-M;if(tot)mk.forEach(m=>{const ww=full*m[1]/tot;g.fillStyle=m[2];g.fillRect(bx-ww,2168,ww,26);bx-=ww});else box(M,2168,full,26,'#eef1f6',8);
  mk.forEach((m,i)=>{const x=W-M-i*330;g.fillStyle=m[2];g.fillRect(x-18,2210,18,18);text(m[0]+' '+(tot?fa(m[1]/tot*100):'۰')+'٪',x-28,2227,23)});
  if(S.waist.length)text('دور کمر: '+fa(S.waist[S.waist.length-1][1],1)+' سانتی‌متر',M,2227,23,{a:'left'});
  text('خروجی، نیاز روزانهٔ برآوردی (TDEE) است و ورزشِ ثبت‌شده دوباره به آن اضافه نشده است.'+(S.partial?' '+fa(S.partial)+' روز ناقص (زیر ۸۰۰) در تراز نیامد.':''),W-M,2270,21,{col:'#6b7386'});
  text('همهٔ اعداد برآوردی‌اند و این گزارش جایگزین نظر پزشک یا متخصص تغذیه نیست.',W-M,2302,21,{col:'#6b7386'});
  return c;
}
// PDF یک‌صفحه‌ای A4 که تصویر JPEG را در خود دارد
function pdf(canvas){
  const bin=atob(canvas.toDataURL('image/jpeg',.92).split(',')[1]),jpg=Uint8Array.from(bin,ch=>ch.charCodeAt(0));
  const enc=new TextEncoder(),chunks=[],off=[];let len=0;
  const put=x=>{const b=typeof x==='string'?enc.encode(x):x;chunks.push(b);len+=b.length};
  const obj=(n,body,stream)=>{off[n]=len;put(n+' 0 obj\n'+body);if(stream){put('\nstream\n');put(stream);put('\nendstream')}put('\nendobj\n')};
  const content='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
  put('%PDF-1.4\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>');
  obj(4,'<< /Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>',jpg);
  obj(5,'<< /Length '+content.length+' >>',content);
  const x=len;put('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');
  put('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+x+'\n%%EOF');
  return new Blob(chunks,{type:'application/pdf'});
}
window.REPORT={months,stats,draw,pdf,jkey};
})();
