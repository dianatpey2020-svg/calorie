// محاسبات خالص (بدون رابط کاربری) تا قابل آزمون باشد
(function(){
const ACT=[[1.2,'کم‌تحرک (پشت‌میزی)'],[1.375,'سبک: ۱ تا ۳ روز ورزش'],[1.55,'متوسط: ۳ تا ۵ روز ورزش'],[1.725,'زیاد: ۶ تا ۷ روز ورزش'],[1.9,'خیلی زیاد: ورزشکار یا کار سنگین']];
function bmiOf(w,h){return w/((h/100)**2)}
function bmiClass(b){return b<18.5?'کم‌وزن':b<25?'وزن طبیعی':b<30?'اضافه‌وزن':'چاقی'}
function valid(p){return p&&p.age>=10&&p.age<=100&&p.h>=120&&p.h<=230&&p.w>=30&&p.w<=300}
function calc(p){
  if(!valid(p))return null;
  const cd=p.cond||{},notes=[];
  if(cd.ed)return {hide:true,notes:['با توجه به سابقهٔ اختلال خوردن، عددهای کالری و وزن نمایش داده نمی‌شود. لطفاً برنامهٔ غذایی را با پزشک یا متخصص تغذیهٔ خود تنظیم کنید.']};
  if(p.age<18)return {noTarget:true,notes:['زیر ۱۸ سال، ارزیابی رشد و تغذیه با فرمول بزرگسالان درست نیست. لطفاً به پزشک یا متخصص تغذیه مراجعه کنید.']};
  const bmi=bmiOf(p.w,p.h);
  if(cd.preg)return {noTarget:true,notes:['در بارداری و شیردهی، نیاز بدن متفاوت است و کاهش وزن توصیه نمی‌شود. هدف روزانه را پزشک تعیین کند.']};
  const bmr=10*p.w+6.25*p.h-5*p.age+(p.sex==='m'?5:-161);
  const tdee=bmr*p.act, floor=p.sex==='m'?1500:1200;
  let goal=p.goal;
  const medical=cd.kidney||cd.diab||cd.other;
  if(goal==='lose'&&medical){goal='keep';notes.push('به‌علت بیماری ثبت‌شده، کسری کالری محاسبه نشد. پیش از رژیم با پزشک مشورت کنید.')}
  if(goal==='lose'&&bmi<18.5){goal='keep';notes.push('وزن شما کمتر از حد طبیعی است؛ کاهش وزن توصیه نمی‌شود.')}
  let target=tdee;
  if(goal==='lose'){
    const def=Math.min(p.pace,0.25*tdee);
    target=Math.min(tdee,Math.max(tdee-def,floor));
    if(tdee-target<p.pace-1)notes.push('برای ایمنی، کسری کالری محدود شد (حداکثر ۲۵٪ نیاز روزانه و کف '+floor.toLocaleString('fa-IR')+' کیلوکالری).');
  }else if(goal==='gain')target=tdee+Math.min(p.pace,500);
  // پروتئین: برای BMI بالای ۲۵ از وزن مرجع استفاده می‌شود
  const ref=Math.min(p.w,25*(p.h/100)**2);
  let pk=goal==='lose'?(p.act>=1.55?1.6:1.2):goal==='gain'?(p.act>=1.725?1.8:1.6):(p.act>=1.55?1.4:p.act>=1.375?1.0:0.8);
  if(p.age>=65)pk=Math.max(pk,1.2);
  let protein=Math.round(ref*pk);
  if(cd.kidney){protein=null;notes.push('در بیماری کلیه، مقدار پروتئین فقط با نظر پزشک تعیین می‌شود.')}
  const m=(p.h/100)**2;
  return {bmi,bmr:Math.round(bmr),tdee:Math.round(tdee),target:Math.round(target),deficit:Math.round(tdee-target),goal,protein,pk,ref,floor,min:18.5*m,max:24.9*m,notes};
}
function sum(items){return (items||[]).filter(i=>!i.plan).reduce((s,i)=>({k:s.k+i.k,p:s.p+i.p,c:s.c+i.c,f:s.f+i.f}),{k:0,p:0,c:0,f:0})}
function planSum(items){return sum((items||[]).map(i=>({...i,plan:false})))}
const api={ACT,bmiOf,bmiClass,calc,sum,planSum,valid};
if(typeof module!=='undefined')module.exports=api;else window.CORE=api;
})();
