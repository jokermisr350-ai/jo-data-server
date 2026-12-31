// JO Data Server — بدون أي مكتبات خارجية (Node.js فقط)
// رابط الإحالة العام + إحالة محمية 5/3 (معلقة حتى إثبات الرقم ونشاط مؤكد أو أول طلب مدفوع مؤكد)
// + تجهيز ربط AdMob rewarded SSV وayeT-Studios Offerwall S2S (لا يمنح أي كوينز من ادعاء العميل وحده).
// + عجلة حتى 3 لفات يوميًا (5 أنشطة مؤكدة منفصلة لكل لفة، جائزة 2 ثابتة) وهدية يوم بسلسلة 1،1،2،2،3،4،5، الكل داخل حد 100 يوميًا.
// التفعيل الحقيقي مشروط بمتغيرات البيئة الموثقة أسفل، وبمراجعة/اختبار خارج هذا الملف.
const http=require('http'),https=require('https'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000;
const OWNER_TOKEN=process.env.OWNER_TOKEN||'';
const ACTIVITY_CALLBACK_SECRET=process.env.ACTIVITY_CALLBACK_SECRET||'';
// --- AdMob (معرّفات غير سرية؛ لا توجد مفاتيح سرية لـAdMob في هذا الربط) ---
// App ID ووحدة الإعلان المكافئ كما أُعطيا. يمكن تجاوزهما من البيئة عند تغيير الحساب/الوحدة لاحقًا.
const ADMOB_APP_ID=process.env.ADMOB_APP_ID||'ca-app-pub-2294539030021661~7409476171';
const ADMOB_REWARDED_AD_UNIT_ID=process.env.ADMOB_REWARDED_AD_UNIT_ID||'ca-app-pub-2294539030021661/5279861655';
// في SSV callback ترسل Google قيمة ad_unit رقمية عادة (الجزء بعد /)، فنقبل الصورتين ونرفض غيرهما.
const ADMOB_REWARDED_AD_UNIT_NUMERIC_ID=String(ADMOB_REWARDED_AD_UNIT_ID).split('/').pop();
// بوابة تفعيل صريحة: تظل 503 حتى يضبط المالك ADMOB_SSV_ENABLED=true بعد مراجعة AdMob واختبار الهاتف.
const ADMOB_SSV_ENABLED=process.env.ADMOB_SSV_ENABLED==='true';
// مفاتيح Google العامة للتحقق من توقيع SSV (ECDSA P-256/SHA-256/DER). تُجلب وتُخزّن مؤقتًا أقل من 24 ساعة.
// لا تُغيّر ADMOB_SSV_KEYS_URL في الإنتاج؛ التجاوز مسموح فقط https أو http على localhost للاختبار المحلي.
const ADMOB_SSV_KEYS_URL=process.env.ADMOB_SSV_KEYS_URL||'https://gstatic.com/admob/reward/verifier-keys.json';
const ADMOB_REWARD_ITEM=process.env.ADMOB_REWARD_ITEM||''; // اختياري: إن ضُبط يجب أن يطابق reward_item
const ADMOB_MAX_COINS_PER_CALLBACK=Math.max(1,Math.min(100,parseInt(process.env.ADMOB_MAX_COINS_PER_CALLBACK,10)||10));
const ADMOB_SSV_MAX_AGE_MS=Math.max(60000,parseInt(process.env.ADMOB_SSV_MAX_AGE_MS,10)||24*60*60*1000);
// --- ayeT-Studios Offerwall (السر من البيئة فقط؛ لا يُكتب أي مفتاح حقيقي في الملف) ---
// AYET_API_KEY هو Publisher API key المستخدم في HMAC. AYET_CALLBACK_SECRET اسم بديل مقبول لنفس السر.
const AYET_API_KEY=process.env.AYET_API_KEY||process.env.AYET_CALLBACK_SECRET||'';
// إن وُجد السر يعمل المسار، إلا إذا أوقفه المالك صراحة بـ AYET_CALLBACK_ENABLED=false.
const AYET_CALLBACK_ENABLED=!!AYET_API_KEY&&process.env.AYET_CALLBACK_ENABLED!=='false';
// اختياري: تقييد placement/adslot إن ضُبطا في البيئة بعد موافقة ayeT.
const AYET_PLACEMENT_IDENTIFIER=process.env.AYET_PLACEMENT_IDENTIFIER||'';
const AYET_ADSLOT_ID=process.env.AYET_ADSLOT_ID||'';
const DB_FILE=path.join(__dirname,'data.json');
const DAILY_EARN_CAP=100;              // حد الكسب اليومي: 100 كوينز
const REFERRAL_OWNER_COINS=5;          // صاحب الرابط
const REFERRAL_FRIEND_COINS=3;         // الصديق الداخل بالرابط
const REFERRAL_DAILY_LIMIT=10;         // أقصى إحالات جديدة يوميًا لصاحب الرابط
const REFERRAL_ACTIVITY_REQUIRED=15;   // نشاط حقيقي مؤكد من شبكة إعلانات/مهام
// العجلة: حتى 3 لفات يوميًا، كل لفة بعد 5 إعلانات/أنشطة مؤكدة منفصلة لها
// (اللفة الأولى عند 5 اليوم، والثانية عند 10، والثالثة عند 15)، والجائزة 2 كوينز ثابتة داخل حد 100.
// لا تُستهلك اللفة لو شرط النشاط غير مكتمل أو حد اليوم لا يكفي الجائزة كاملة.
const WHEEL_MAX_SPINS_PER_DAY=3;
const WHEEL_ACTIVITY_PER_SPIN=5;
const WHEEL_PRIZE_COINS=2;
// هدية اليوم: مرة يوميًا بعد نشاط مؤكد واحد على الأقل في اليوم، داخل حد 100،
// بسلسلة أيام متتالية 1،1،2،2،3،4،5 ثم تعيد من الأول. لا تعتمد على أي متغير بيئة للمبلغ.
const DAILY_GIFT_ACTIVITY_REQUIRED_TODAY=1;
const DAILY_GIFT_STREAK_REWARDS=[1,1,2,2,3,4,5];
let db;
function save(){fs.writeFileSync(DB_FILE,JSON.stringify(db,null,2));}
// التحقق من اكتمال الكتالوج: لازم carriers موجودة وكل شركة عندها باقات
function catalogError(c){
  if(!c||typeof c!=='object'||Array.isArray(c))return 'الكتالوج غير صالح';
  if(!c.carriers||typeof c.carriers!=='object'||Array.isArray(c.carriers)||!Object.keys(c.carriers).length)
    return 'الكتالوج ناقص: carriers غير موجودة — غالبًا اللصق اتقطع، انسخ الملف كله وحاول تاني';
  for(const k of['vodafone','etisalat','orange','we']){
    const car=c.carriers[k];
    if(!car||typeof car!=='object')return 'الكتالوج ناقص: شركة '+k+' غير موجودة — غالبًا اللصق اتقطع';
    if(!Array.isArray(car.bundles)||!car.bundles.length)
      return 'الكتالوج ناقص: باقات '+k+' فاضية — غالبًا اللصق اتقطع، انسخ الملف كله وحاول تاني';
  }
  return null;
}
const seedCatalog=JSON.parse(fs.readFileSync(path.join(__dirname,'catalog.seed.json'),'utf8'));
try{db=JSON.parse(fs.readFileSync(DB_FILE,'utf8'));}catch(e){db=null;}
if(!db||typeof db!=='object'){
  db={catalog:seedCatalog,accounts:{},orders:[],redemptions:[],presence:{},activityTransactions:{}};
  save();
}else{
  db.accounts=db.accounts||{};db.orders=db.orders||[];db.redemptions=db.redemptions||[];db.presence=db.presence||{};db.activityTransactions=db.activityTransactions||{};
  // لو المحفوظ ناقص أو نسخة seed أعلى، نستخدم seed الكامل
  if(catalogError(db.catalog)||(seedCatalog.version||0)>(db.catalog.version||0)){
    db.catalog=seedCatalog;
    console.log('Catalog restored from seed, version '+seedCatalog.version);
  }
}
function cairoDay(d){return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d||new Date());}
function ensureAccountFields(a){
  if(typeof a.coins!=='number'||!Number.isFinite(a.coins))a.coins=0;
  a.coins=Math.max(0,Math.floor(a.coins));
  if(typeof a.pendingCoins!=='number'||!Number.isFinite(a.pendingCoins))a.pendingCoins=0;
  a.pendingCoins=Math.max(0,Math.floor(a.pendingCoins));
  if(typeof a.referrals!=='number')a.referrals=0;
  if(typeof a.phoneVerified!=='boolean')a.phoneVerified=false;
  if(typeof a.confirmedActivity!=='number')a.confirmedActivity=0;
  if(typeof a.dailyEarned!=='number')a.dailyEarned=0;
  if(!a.dailyEarnedDate)a.dailyEarnedDate=cairoDay();
  // معرّف نشاط ثابت غير سري يربط callbacks بالحساب بدل إرسال رقم الهاتف للشبكات.
  // الأمان من توقيع الشبكة، وليس من سرية هذا المعرّف. يُولّد مرة واحدة للحسابات القديمة والجديدة.
  if(!a.activityId||typeof a.activityId!=='string')a.activityId='JOACT-'+crypto.randomBytes(12).toString('hex');
  if(typeof a.coinDebt!=='number'||!Number.isFinite(a.coinDebt))a.coinDebt=0;
  a.coinDebt=Math.max(0,Math.floor(a.coinDebt));
  if(typeof a.activityToday!=='number'||!Number.isFinite(a.activityToday))a.activityToday=0;
  a.activityToday=Math.max(0,Math.floor(a.activityToday));
  if(!a.activityTodayDate)a.activityTodayDate=cairoDay();
  if(typeof a.wheelSpinsToday!=='number'||!Number.isFinite(a.wheelSpinsToday))a.wheelSpinsToday=0;
  a.wheelSpinsToday=Math.max(0,Math.floor(a.wheelSpinsToday));
  if(!a.wheelDate)a.wheelDate=cairoDay();
  if(!a.dailyGiftDate)a.dailyGiftDate='';
  // موضع آخر هدية يومية داخل دورة 7 أيام (0 = لم يستلم بعد بالسلسلة الجديدة).
  if(typeof a.dailyGiftStreak!=='number'||!Number.isFinite(a.dailyGiftStreak))a.dailyGiftStreak=0;
  a.dailyGiftStreak=Math.max(0,Math.min(DAILY_GIFT_STREAK_REWARDS.length,Math.floor(a.dailyGiftStreak)));
  return a;
}
function accountByActivityId(id){return Object.values(db.accounts).find(a=>a.activityId===id);}
// اليوم السابق لتاريخ YYYY-MM-DD بتقويم القاهرة (حساب تقويمي بحت على نص التاريخ).
function previousDay(day){
  const t=Date.parse(String(day||'')+'T12:00:00Z');
  if(!Number.isFinite(t))return '';
  return new Date(t-24*60*60*1000).toISOString().slice(0,10);
}
// موضع هدية اليوم التالية في السلسلة: يكمل فقط لو آخر استلام كان أمس،
// ويعيد من الأول بعد اليوم السابع أو لو فات يوم من غير استلام.
function nextDailyGiftStreak(acc,today){
  if(acc.dailyGiftDate===previousDay(today)&&acc.dailyGiftStreak>=1&&acc.dailyGiftStreak<DAILY_GIFT_STREAK_REWARDS.length)
    return acc.dailyGiftStreak+1;
  return 1;
}
function resetDailyCounters(acc){
  ensureAccountFields(acc);
  const today=cairoDay();
  if(acc.dailyEarnedDate!==today){acc.dailyEarnedDate=today;acc.dailyEarned=0;}
  if(acc.activityTodayDate!==today){acc.activityTodayDate=today;acc.activityToday=0;}
  if(acc.wheelDate!==today){acc.wheelDate=today;acc.wheelSpinsToday=0;}
  return today;
}
Object.values(db.accounts).forEach(ensureAccountFields);
// ترحيل آمن: إحالة معلقة قديمة من غير حقول المعلقة الجديدة تتحول لمعلقة ظاهرة 3/5 مرة واحدة
for(const a of Object.values(db.accounts)){
  if(a.referralPending&&a.referredBy&&!a.referralPendingRecorded){
    a.referralPendingFriendCoins=REFERRAL_FRIEND_COINS;
    a.referralPendingOwnerCoins=REFERRAL_OWNER_COINS;
    a.pendingCoins+=REFERRAL_FRIEND_COINS;
    const owner=Object.values(db.accounts).find(x=>x.refCode===a.referredBy);
    if(owner)owner.pendingCoins+=REFERRAL_OWNER_COINS;
    a.referralPendingRecorded=true;
  }
}
save();
function send(res,code,obj){const b=JSON.stringify(obj);res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,Authorization,X-Activity-Secret','Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS'});res.end(b);}
function body(req,limit){return new Promise(r=>{let d='',done=false;const max=limit||64*1024;const finish=v=>{if(!done){done=true;r(v);}};req.on('data',c=>{d+=c;if(d.length>max){finish({});req.destroy();}});req.on('end',()=>{try{finish(JSON.parse(d||'{}'))}catch(e){finish({})}});req.on('error',()=>finish({}));});}
function safeEqual(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&x.length>0&&crypto.timingSafeEqual(x,y);}
function isOwner(req){return !!OWNER_TOKEN&&safeEqual(req.headers.authorization||'','Bearer '+OWNER_TOKEN);}
function onlineCount(){const now=Date.now();return Object.values(db.presence).filter(t=>now-t<70000).length;}
function refCode(phone){return 'JO-'+crypto.createHash('sha256').update(phone).digest('hex').slice(0,6).toUpperCase();}
function accountByRef(code){return Object.values(db.accounts).find(a=>a.refCode===code);}
function referralsToday(ownerCode){
  const today=cairoDay();
  return Object.values(db.accounts).filter(a=>a.referredBy===ownerCode&&a.referralCreatedDate===today).length;
}
// توحيد أرقام الموبايل المصرية حتى لا يصبح +20 أو المسافات أو الأرقام العربية حسابًا آخر.
function normalizePhone(value){
  let x=String(value||'').trim()
    .replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[\s\-()]/g,'');
  if(x.startsWith('+20'))x='0'+x.slice(3);
  else if(x.startsWith('0020'))x='0'+x.slice(4);
  else if(/^20\d{10}$/.test(x))x='0'+x.slice(2);
  else if(/^1\d{9}$/.test(x))x='0'+x;
  return /^01\d{9}$/.test(x)?x:'';
}
function findAccount(value){
  const raw=String(value||'').trim();
  if(db.accounts[raw])return db.accounts[raw];
  const phone=normalizePhone(raw);
  if(!phone)return null;
  return Object.values(db.accounts).find(a=>normalizePhone(a.phone)===phone)||null;
}
function publicAccount(a){
  ensureAccountFields(a);
  return {phone:a.phone,name:a.name||'',coins:a.coins,pendingCoins:a.pendingCoins,refCode:a.refCode,referrals:a.referrals,phoneVerified:a.phoneVerified,confirmedActivity:a.confirmedActivity,activityId:a.activityId,dailyEarned:a.dailyEarned,dailyEarnedDate:a.dailyEarnedDate,referralPending:!!a.referralPending,createdAt:a.createdAt||''};
}
function adminAccount(a){
  ensureAccountFields(a);
  return {phone:a.phone,name:a.name||'',coins:a.coins,pendingCoins:a.pendingCoins,phoneVerified:a.phoneVerified,confirmedActivity:a.confirmedActivity,referrals:a.referrals,createdAt:a.createdAt||''};
}
// حدود محاولات بسيطة في الذاكرة: حماية توكن المالك والمسارات العامة من التخمين والإغراق.
const rateBuckets=new Map();
function clientIp(req){
  // آخر عنوان في X-Forwarded-For هو الذي أضافه البروكسي الموثوق (Railway)؛
  // أول عنوان يكتبه العميل نفسه فيمكن تزويره لتجاوز حدود المحاولات.
  const parts=String(req.headers['x-forwarded-for']||'').split(',');
  const forwarded=parts[parts.length-1].trim();
  return /^[0-9a-fA-F:.]{3,64}$/.test(forwarded)?forwarded:String(req.socket&&req.socket.remoteAddress||'unknown');
}
function rateLimited(req,key,limit,windowMs){
  const now=Date.now(),id=key+':'+clientIp(req);
  let b=rateBuckets.get(id);
  if(!b||now-b.start>=windowMs){b={start:now,count:0};rateBuckets.set(id,b);}
  b.count++;
  if(rateBuckets.size>10000){for(const [k,v] of rateBuckets)if(now-v.start>=windowMs)rateBuckets.delete(k);}
  return b.count>limit;
}
async function ownerAuthorized(req){
  // التوكن الصحيح لا يُقفل بسبب محاولات خاطئة من نفس الشبكة؛ الفشل المتكرر يُبطأ فعليًا.
  if(isOwner(req)){rateBuckets.delete('owner-auth:'+clientIp(req));return true;}
  if(rateLimited(req,'owner-auth',10,15*60*1000))
    await new Promise(r=>setTimeout(r,2000)); // إبطاء التخمين بعد 10 محاولات فاشلة
  return false;
}
// منح كوينز صحيحة فقط داخل حد 100 يوميًا (بتوقيت القاهرة).
// أي دين داخلي من reversal سابق يُسدّد أولًا من المنحة، فلا يصبح الرصيد سالبًا ولا تُمنح كوينز فوق الدين.
// pendingCoins لا تُخصم إلا عند فتح الإحالة نفسها (fromReferralPending)، حتى لا يمحو نشاطٌ آخر كوينز الإحالة المعلقة من العرض.
function creditWithinDailyCap(acc,amount,fromReferralPending){
  resetDailyCounters(acc);
  const requested=Math.max(0,Math.floor(Number(amount)||0));
  const room=Math.max(0,DAILY_EARN_CAP-acc.dailyEarned);
  const credited=Math.min(room,requested);
  const debtPaid=Math.min(acc.coinDebt,credited);
  acc.coinDebt-=debtPaid;
  acc.coins+=credited-debtPaid;
  acc.dailyEarned+=credited;
  if(fromReferralPending)acc.pendingCoins=Math.max(0,acc.pendingCoins-credited);
  return credited;
}
function dailyRoom(acc){resetDailyCounters(acc);return Math.max(0,DAILY_EARN_CAP-acc.dailyEarned);}
// نشاط مؤكد فقط: يُستدعى بعد التحقق من توقيع الشبكة/سرّها وبعد إثبات الرقم، لا من العميل.
function recordConfirmedActivity(acc,count){
  resetDailyCounters(acc);
  const n=Math.max(0,Math.floor(Number(count)||0));
  acc.confirmedActivity+=n;acc.activityToday+=n;
  return n;
}
// خصم reversal آمن: من الرصيد المتاح أولًا، والباقي دين داخلي يُخصم من منح مستقبلية. الرصيد لا ينزل تحت صفر.
function debitForReversal(acc,amount){
  ensureAccountFields(acc);
  const requested=Math.max(0,Math.floor(Number(amount)||0));
  const fromBalance=Math.min(acc.coins,requested);
  acc.coins-=fromBalance;
  const toDebt=requested-fromBalance;
  acc.coinDebt+=toDebt;
  return {debited:fromBalance,debtAdded:toDebt};
}
// فتح الإحالة: فقط بعد إثبات الرقم + (نشاط مؤكد كفاية أو أول طلب مدفوع مؤكد). الباقي بسبب حد اليوم يفضل معلق.
function tryUnlockReferral(friend){
  if(!friend||!friend.referralPending||!friend.referredBy)return false;
  const ready=!!friend.phoneVerified&&((friend.confirmedActivity||0)>=REFERRAL_ACTIVITY_REQUIRED||!!friend.referralPaidOrderConfirmed);
  if(!ready)return false;
  const owner=accountByRef(friend.referredBy);
  let changed=false;
  const friendDue=friend.referralPendingFriendCoins||0;
  if(friendDue>0){const c=creditWithinDailyCap(friend,friendDue,true);friend.referralPendingFriendCoins=friendDue-c;changed=changed||c>0;}
  const ownerDue=friend.referralPendingOwnerCoins||0;
  if(owner&&ownerDue>0){const c=creditWithinDailyCap(owner,ownerDue,true);friend.referralPendingOwnerCoins=ownerDue-c;changed=changed||c>0;}
  if((friend.referralPendingFriendCoins||0)<=0&&(friend.referralPendingOwnerCoins||0)<=0){
    friend.referralPending=false;friend.referralUnlockedAt=new Date().toISOString();
    if(owner&&!friend.referralCounted){owner.referrals=(owner.referrals||0)+1;friend.referralCounted=true;}
    changed=true;
  }
  return changed;
}
function attachReferral(friend,owner){
  friend.referredBy=owner.refCode;
  friend.referralPending=true;
  friend.referralPendingRecorded=true;
  friend.referralPendingFriendCoins=REFERRAL_FRIEND_COINS;
  friend.referralPendingOwnerCoins=REFERRAL_OWNER_COINS;
  friend.referralCreatedAt=new Date().toISOString();
  friend.referralCreatedDate=cairoDay();
  friend.pendingCoins+=REFERRAL_FRIEND_COINS;
  owner.pendingCoins+=REFERRAL_OWNER_COINS;
  delete friend.referralDeferredCode;
}
// لو الإحالة اتأجلت بسبب حد 10 يوميًا، تتحاول تاني في يوم جديد من غير تكرار
function tryAttachDeferred(friend){
  if(!friend||friend.referredBy||!friend.referralDeferredCode)return false;
  const owner=accountByRef(friend.referralDeferredCode);
  if(!owner||owner.phone===friend.phone||owner.deviceId===friend.deviceId)return false;
  if(referralsToday(owner.refCode)>=REFERRAL_DAILY_LIMIT)return false;
  attachReferral(friend,owner);return true;
}
function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function rawQuery(req){const i=String(req.url||'').indexOf('?');return i===-1?'':String(req.url).slice(i+1);}
function isIntegerString(s){return /^-?\d+$/.test(String(s||'').trim());}
// ---------- AdMob rewarded SSV ----------
// صيغة الربط المطلوبة من التطبيق عند عرض الإعلان المكافئ:
//   user_id     = account.activityId
//   custom_data = account.activityId + ':' + account.deviceId
// بذلك يرتبط callback بالحساب وبالجهاز المسجل، ولا يُقبل ادعاء من العميل وحده.
let admobKeysCache={at:0,keys:{}};
function fetchAdmobKeysFrom(url,redirectsLeft){
  return new Promise((resolve,reject)=>{
    const local=url.hostname==='127.0.0.1'||url.hostname==='localhost';
    if(url.protocol!=='https:'&&!(local&&url.protocol==='http:'))return reject(new Error('ADMOB_SSV_KEYS_URL must be https'));
    const lib=url.protocol==='https:'?https:http;
    const request=lib.get(url,{timeout:5000,headers:{Accept:'application/json'}},resp=>{
      if([301,302,307,308].includes(resp.statusCode)&&resp.headers.location&&(redirectsLeft===undefined||redirectsLeft>0)){
        resp.resume();
        let next;try{next=new URL(resp.headers.location,url);}catch(e){return reject(e);}
        const nextLocal=next.hostname==='127.0.0.1'||next.hostname==='localhost';
        if(next.protocol!=='https:'&&!(nextLocal&&next.protocol==='http:'))return reject(new Error('admob keys redirect must be https'));
        // إعادة الجلب من عنوان التحويل مع الحفاظ على نفس قيود البروتوكول
        return resolve(fetchAdmobKeysFrom(next,redirectsLeft-1));
      }
      let data='';
      resp.on('data',c=>{data+=c;if(data.length>1024*1024)request.destroy(new Error('admob keys too large'));});
      resp.on('end',()=>{
        if(resp.statusCode!==200)return reject(new Error('admob keys HTTP '+resp.statusCode));
        try{
          const parsed=JSON.parse(data);const keys={};
          for(const k of(parsed.keys||[])){
            if(k&&k.keyId!==undefined&&(k.pem||k.base64)){
              keys[String(k.keyId)]=k.pem||('-----BEGIN PUBLIC KEY-----\n'+String(k.base64).replace(/(.{64})/g,'$1\n')+'\n-----END PUBLIC KEY-----');
            }
          }
          if(!Object.keys(keys).length)return reject(new Error('admob keys empty'));
          admobKeysCache={at:Date.now(),keys};resolve(keys);
        }catch(e){reject(e);}
      });
    });
    request.on('timeout',()=>request.destroy(new Error('admob keys timeout')));
    request.on('error',reject);
  });
}
async function admobPublicKey(keyId){
  const age=Date.now()-admobKeysCache.at;
  if(age<12*60*60*1000&&admobKeysCache.keys[String(keyId)])return admobKeysCache.keys[String(keyId)]; // أقل من حد Google الأقصى 24 ساعة
  if(age<5*60*1000&&admobKeysCache.at)return null; // مفتاح غير معروف: لا نعيد الجلب مع كل محاولة
  let url;try{url=new URL(ADMOB_SSV_KEYS_URL);}catch(e){throw new Error('invalid ADMOB_SSV_KEYS_URL');}
  const keys=await fetchAdmobKeysFrom(url,3);
  return keys[String(keyId)]||null;
}
// تحقق كامل قدر الإمكان بدون مكتبات: المحتوى الموقّع هو query string الخام قبل &signature= بالضبط،
// وsignature وkey_id آخر معاملين بهذا الترتيب، والتوقيع ECDSA/SHA-256 بصيغة DER وترميز base64url.
async function verifyAdmobSsv(req){
  const q=rawQuery(req);
  const marker='&signature=';
  const sigAt=q.indexOf(marker);
  if(sigAt<=0)throw new Error('missing signature');
  const signedContent=q.slice(0,sigAt);
  const tail=q.slice(sigAt+marker.length);
  const keyMarker='&key_id=';
  const keyAt=tail.indexOf(keyMarker);
  if(keyAt<=0)throw new Error('missing key_id');
  const signature=tail.slice(0,keyAt);
  const keyId=tail.slice(keyAt+keyMarker.length);
  if(!/^\d+$/.test(keyId)||tail.slice(keyAt+keyMarker.length).includes('&'))throw new Error('invalid key_id position');
  if(!/^[A-Za-z0-9_-]+={0,2}$/.test(signature))throw new Error('invalid signature encoding');
  const pem=await admobPublicKey(keyId);
  if(!pem)throw new Error('unknown key_id');
  const sigBytes=Buffer.from(signature.replace(/-/g,'+').replace(/_/g,'/'),'base64');
  const ok=crypto.verify('sha256',Buffer.from(signedContent,'utf8'),{key:pem,dsaEncoding:'der'},sigBytes);
  if(!ok)throw new Error('signature mismatch');
  // القيم تُقرأ فقط من المحتوى الذي تم التحقق من توقيعه.
  const params={};
  for(const pair of signedContent.split('&')){
    const eq=pair.indexOf('=');if(eq===-1)continue;
    const name=decodeURIComponent(pair.slice(0,eq).replace(/\+/g,' '));
    if(Object.prototype.hasOwnProperty.call(params,name))throw new Error('duplicate parameter');
    params[name]=decodeURIComponent(pair.slice(eq+1).replace(/\+/g,' '));
  }
  params.key_id=keyId;
  return params;
}
// ---------- ayeT-Studios Offerwall S2S ----------
// رابط callback الذي يُضبط في ayeT لاحقًا (أسماء المعاملات كما هي هنا):
//   https://<server>/api/ayet/callback?external_identifier={external_identifier}&transaction_id={transaction_id}
//     &callback_type={callback_type}&is_chargeback={is_chargeback}&currency_amount={currency_amount}
//     &payout_usd={payout_usd}&adslot_id={adslot_id}&placement_identifier={placement_identifier}
//     &currency_identifier={currency_identifier}&custom_1={custom_1}&is_sandbox={is_sandbox}
// التطبيق يمرّر external_identifier=account.activityId، واختياريًا custom_1=deviceId.
// التوقيع: header X-Ayetstudios-Security-Hash = HMAC-SHA256 بالمفتاح، على query بعد ترتيب الأسماء
// بايت-بايت وإعادة ترميزها بقواعد PHP urlencode (مسافة +، و* و~ تُرمّز). نرفض الأسماء المكررة/غير المدعومة.
function ayetDecode(text){
  const bytes=[];
  for(let i=0;i<text.length;i++){
    const pair=text.slice(i+1,i+3);
    if(text[i]==='%'&&/^[0-9A-Fa-f]{2}$/.test(pair)){bytes.push(parseInt(pair,16));i+=2;}
    else bytes.push(text[i]==='+'?0x20:text.charCodeAt(i));
  }
  return Buffer.from(bytes);
}
function ayetEncode(bytes){
  let out='';
  for(const byte of bytes){
    const ch=String.fromCharCode(byte);
    if(/^[A-Za-z0-9._-]$/.test(ch))out+=ch;
    else if(byte===0x20)out+='+';
    else out+='%'+byte.toString(16).toUpperCase().padStart(2,'0');
  }
  return out;
}
function verifyAyetCallback(req){
  if(!AYET_API_KEY)return null;
  const signature=String(req.headers['x-ayetstudios-security-hash']||'');
  if(!/^[0-9a-f]{64}$/.test(signature))return null;
  const q=rawQuery(req);
  if(!/^[\x21-\x7E]*$/.test(q))return null;
  const pairs=new Map(),values={};
  for(const part of q.split('&')){
    if(part==='')continue;
    const eq=part.indexOf('=');
    const key=ayetDecode(eq===-1?part:part.slice(0,eq)).toString('latin1');
    const valueBytes=ayetDecode(eq===-1?'':part.slice(eq+1));
    if(!/^[A-Za-z0-9_-]+$/.test(key)||pairs.has(key))return null;
    pairs.set(key,key+'='+ayetEncode(valueBytes));
    values[key]=valueBytes.toString('utf8');
  }
  const canonical=[...pairs.keys()].sort().map(k=>pairs.get(k)).join('&');
  const expected=crypto.createHmac('sha256',AYET_API_KEY).update(canonical).digest();
  return crypto.timingSafeEqual(expected,Buffer.from(signature,'hex'))?values:null;
}
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');const p=u.pathname;
  if(req.method==='OPTIONS')return send(res,200,{});
  try{
    if(p==='/api/health')return send(res,200,{ok:true,app:'JO Data',online:onlineCount(),admobAppId:ADMOB_APP_ID,admobRewardedAdUnitId:ADMOB_REWARDED_AD_UNIT_ID,admobSsvEnabled:ADMOB_SSV_ENABLED,ayetCallbackEnabled:AYET_CALLBACK_ENABLED,dailyGiftConfigured:true,dailyGiftStreakRewards:DAILY_GIFT_STREAK_REWARDS,wheelMaxSpinsPerDay:WHEEL_MAX_SPINS_PER_DAY,wheelActivityPerSpin:WHEEL_ACTIVITY_PER_SPIN,wheelPrizeCoins:WHEEL_PRIZE_COINS});
    // الكتالوج: باقات + عروض + أكواد — قابل للتحديث من لوحة المالك
    if(p==='/api/catalog'&&req.method==='GET'){const since=+u.searchParams.get('since')||0;if(since>=(db.catalog.version||0))return send(res,200,{version:db.catalog.version,unchanged:true});return send(res,200,db.catalog);}
    if(p==='/api/catalog'&&req.method==='PUT'){if(!(await ownerAuthorized(req)))return send(res,401,{error:'unauthorized'});
      const b=await body(req,5*1024*1024);const err=catalogError(b);if(err)return send(res,400,{error:err});
      b.version=(db.catalog.version||0)+1;b.updatedAt=new Date().toISOString();db.catalog=b;save();return send(res,200,{ok:true,version:b.version});}
    // المتصلون الآن
    if(p==='/api/presence'&&req.method==='POST'){if(rateLimited(req,'presence',600,60*1000))return send(res,429,{error:'too many requests'});const b=await body(req);const deviceId=String(b.deviceId||'').trim().slice(0,128);const now=Date.now();for(const k of Object.keys(db.presence))if(now-db.presence[k]>=70000)delete db.presence[k];if(deviceId&&Object.keys(db.presence).length<10000)db.presence[deviceId]=now;return send(res,200,{online:onlineCount()});}
    if(p==='/api/presence')return send(res,200,{online:onlineCount()});
    // الحسابات والإحالات المحمية: 5 لصاحب الرابط و3 للصديق تظهر معلقة فورًا وغير قابلة للاستخدام
    if(p==='/api/accounts'&&req.method==='POST'){if(rateLimited(req,'register',60,60*60*1000))return send(res,429,{error:'too many requests'});const b=await body(req);
      const phone=normalizePhone(b.phone),deviceId=String(b.deviceId||'').trim().slice(0,128);
      if(!phone)return send(res,400,{error:'invalid egyptian mobile number'});
      if(!deviceId)return send(res,400,{error:'deviceId required'});
      const existing=findAccount(phone);
      if(existing){
        if(existing.deviceId!==deviceId)return send(res,409,{error:'account already registered on another device'});
        const a=ensureAccountFields(existing);if(tryAttachDeferred(a)||tryUnlockReferral(a))save();return send(res,200,{account:publicAccount(a),existing:true});
      }
      if(Object.values(db.accounts).some(a=>a.deviceId===deviceId))return send(res,409,{error:'device already registered'});
      const acc=ensureAccountFields({phone,deviceId,name:String(b.name||'').trim().slice(0,80),coins:0,pendingCoins:0,refCode:refCode(phone),referrals:0,phoneVerified:false,confirmedActivity:0,createdAt:new Date().toISOString()});
      let referralStatus='none';
      const code=String(b.ref||'').trim().toUpperCase();
      if(code){
        const owner=accountByRef(code);
        if(!owner||code===acc.refCode||owner.phone===phone||owner.deviceId===deviceId)referralStatus='invalid';
        else if(referralsToday(owner.refCode)>=REFERRAL_DAILY_LIMIT){acc.referralDeferredCode=code;referralStatus='daily_limit_deferred';}
        else{attachReferral(acc,owner);referralStatus='pending';}
      }
      db.accounts[phone]=acc;save();return send(res,201,{account:publicAccount(acc),referralStatus});}
    if(p==='/api/accounts'&&req.method==='GET'){if(!(await ownerAuthorized(req)))return send(res,401,{error:'unauthorized'});return send(res,200,{accounts:Object.values(db.accounts).map(adminAccount)});}
    if(p==='/api/account'&&req.method==='GET'){if(rateLimited(req,'account',120,60*60*1000))return send(res,429,{error:'too many requests'});const a=findAccount(u.searchParams.get('phone'));
      const deviceId=String(u.searchParams.get('deviceId')||req.headers['x-device-id']||'').trim();
      if(!a||!deviceId||a.deviceId!==deviceId)return send(res,404,{error:'not found'});
      ensureAccountFields(a);if(tryAttachDeferred(a)||tryUnlockReferral(a))save();
      return send(res,200,{account:publicAccount(a)});}
    // إثبات الرقم: اعتماد المالك حاليًا فقط (لا يُضبط تلقائيًا من العميل)
    const vm=p.match(/^\/api\/accounts\/([^/]+)\/verify$/);
    if(vm&&req.method==='POST'){if(!(await ownerAuthorized(req)))return send(res,401,{error:'unauthorized'});
      const a=findAccount(decodeURIComponent(vm[1]));if(!a)return send(res,404,{error:'not found'});
      ensureAccountFields(a);const alreadyVerified=!!a.phoneVerified;a.phoneVerified=true;if(!alreadyVerified)a.verifiedAt=new Date().toISOString();tryUnlockReferral(a);save();
      return send(res,200,{ok:true,alreadyVerified,account:adminAccount(a)});}
    // نشاط حقيقي مؤكد: callback من شبكة إعلانات/مهام بسرّ خادمي فقط. لو السر غير مضبوط فالمسار غير مفعّل.
    if(p==='/api/activity/callback'&&req.method==='POST'){
      if(!ACTIVITY_CALLBACK_SECRET)return send(res,501,{error:'activity callback not linked yet'});
      if(!safeEqual(req.headers['x-activity-secret']||'',ACTIVITY_CALLBACK_SECRET))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const a=findAccount(b.phone);
      const tx=String(b.transactionId||'').trim().slice(0,160);
      if(!a||!tx)return send(res,400,{error:'phone and transactionId required'});
      const txKey='activity:'+tx;if(db.activityTransactions[txKey])return send(res,200,{ok:true,duplicate:true,account:publicAccount(a)});
      ensureAccountFields(a);
      // قبل إثبات الرقم لا يُحتسب نشاط ولا تُفتح إحالة، وتُسجّل المعاملة حتى لا تُعاد بعد الإثبات.
      if(!a.phoneVerified){
        db.activityTransactions[txKey]={phone:a.phone,count:0,type:String(b.type||'activity'),status:'rejected_phone_not_verified',at:new Date().toISOString()};
        save();return send(res,200,{ok:true,credited:false,reason:'phone_not_verified',account:publicAccount(a)});
      }
      const count=Math.max(1,Math.min(100,parseInt(b.count,10)||1));
      recordConfirmedActivity(a,count);
      db.activityTransactions[txKey]={phone:a.phone,count,type:String(b.type||'activity'),status:'confirmed',at:new Date().toISOString()};
      tryUnlockReferral(a);save();return send(res,200,{ok:true,account:publicAccount(a)});}
    // AdMob rewarded SSV: GET من Google فقط بعد تفعيل صريح. لا كوينز من العميل، ولا قبل إثبات الرقم.
    if(p==='/api/admob/ssv'&&req.method==='GET'){
      if(!ADMOB_SSV_ENABLED)return send(res,503,{ok:false,error:'admob ssv not enabled'});
      let params;
      try{params=await verifyAdmobSsv(req);}
      catch(e){return send(res,403,{ok:false,error:'invalid ssv callback'});}
      const tx=String(params.transaction_id||'').trim();
      if(!tx)return send(res,400,{ok:false,error:'transaction_id required'});
      const txKey='admob:'+tx;
      if(db.activityTransactions[txKey])return send(res,200,{ok:true,duplicate:true});
      const record=(status,extra)=>{db.activityTransactions[txKey]=Object.assign({source:'admob',transactionId:tx,status,at:new Date().toISOString()},extra||{});save();};
      if(String(params.ad_unit||'')!==ADMOB_REWARDED_AD_UNIT_ID&&String(params.ad_unit||'')!==ADMOB_REWARDED_AD_UNIT_NUMERIC_ID){
        record('rejected_ad_unit',{adUnit:String(params.ad_unit||'')});
        return send(res,200,{ok:true,credited:false,reason:'ad_unit_mismatch'});
      }
      if(ADMOB_REWARD_ITEM&&String(params.reward_item||'')!==ADMOB_REWARD_ITEM){
        record('rejected_reward_item',{rewardItem:String(params.reward_item||'')});
        return send(res,200,{ok:true,credited:false,reason:'reward_item_mismatch'});
      }
      const ts=Number(params.timestamp);
      if(!Number.isFinite(ts)||ts>Date.now()+5*60*1000||ts<Date.now()-ADMOB_SSV_MAX_AGE_MS){
        record('rejected_timestamp',{timestamp:String(params.timestamp||'')});
        return send(res,200,{ok:true,credited:false,reason:'timestamp_out_of_range'});
      }
      if(!isIntegerString(params.reward_amount)||Number(params.reward_amount)<=0){
        record('rejected_reward_amount',{rewardAmount:String(params.reward_amount||'')});
        return send(res,200,{ok:true,credited:false,reason:'reward_amount_not_positive_integer'});
      }
      const userId=String(params.user_id||'').trim();
      const customData=String(params.custom_data||'').trim();
      const sep=customData.indexOf(':');
      const customActivityId=sep>0?customData.slice(0,sep):'';
      const customDeviceId=sep>0?customData.slice(sep+1):'';
      const acc=accountByActivityId(userId);
      if(!acc||customActivityId!==userId||!customDeviceId||customDeviceId!==acc.deviceId){
        record('rejected_account_device',{userId});
        return send(res,200,{ok:true,credited:false,reason:'account_device_mismatch'});
      }
      ensureAccountFields(acc);
      if(!acc.phoneVerified){
        record('rejected_phone_not_verified',{phone:acc.phone});
        return send(res,200,{ok:true,credited:false,reason:'phone_not_verified'});
      }
      const requested=Math.min(Number(params.reward_amount),ADMOB_MAX_COINS_PER_CALLBACK);
      const credited=creditWithinDailyCap(acc,requested,false);
      recordConfirmedActivity(acc,1);
      record('confirmed',{phone:acc.phone,requestedCoins:requested,creditedCoins:credited,rewardAmount:Number(params.reward_amount),adUnit:String(params.ad_unit||'')});
      tryUnlockReferral(acc);save();
      return send(res,200,{ok:true,credited:credited>0,creditedCoins:credited,requestedCoins:requested});
    }
    // ayeT Offerwall S2S: GET موقّع HMAC. بدون سر في البيئة يظل 501 ولا تُخترع مفاتيح.
    if(p==='/api/ayet/callback'&&req.method==='GET'){
      if(!AYET_CALLBACK_ENABLED)return send(res,501,{ok:false,error:'ayet callback not linked yet'});
      const params=verifyAyetCallback(req);
      if(!params)return send(res,403,{ok:false,error:'invalid signature'});
      const tx=String(params.transaction_id||'').trim();
      const externalId=String(params.external_identifier||'').trim();
      if(!tx||!externalId)return send(res,400,{ok:false,error:'transaction_id and external_identifier required'});
      const isChargeback=params.is_chargeback==='1'||String(params.callback_type||'')==='chargeback'||tx.startsWith('r-');
      const callbackType=String(params.callback_type||(isChargeback?'chargeback':'conversion'));
      const txKey='ayet:'+tx;
      if(db.activityTransactions[txKey])return send(res,200,{ok:true,duplicate:true});
      const record=(status,extra)=>{db.activityTransactions[txKey]=Object.assign({source:'ayet',transactionId:tx,callbackType,status,at:new Date().toISOString()},extra||{});save();};
      // إشعارات أحداث بلا مكافأة لا تمنح ولا تحجب conversion لاحقًا بنفس الرقم: تُسجّل بمفتاح منفصل.
      if(!isChargeback&&callbackType!=='conversion'){
        const eventKey='ayet-event:'+tx+':'+callbackType;
        if(!db.activityTransactions[eventKey])db.activityTransactions[eventKey]={source:'ayet',transactionId:tx,callbackType,status:'event_only',at:new Date().toISOString()};
        save();return send(res,200,{ok:true,credited:false,reason:'event_only'});
      }
      if(params.is_sandbox==='1'){
        record('sandbox_ignored',{externalIdentifier:externalId});
        return send(res,200,{ok:true,credited:false,reason:'sandbox'});
      }
      if(AYET_PLACEMENT_IDENTIFIER&&String(params.placement_identifier||'')!==AYET_PLACEMENT_IDENTIFIER){
        record('rejected_placement',{externalIdentifier:externalId});
        return send(res,200,{ok:true,credited:false,reason:'placement_mismatch'});
      }
      if(AYET_ADSLOT_ID&&String(params.adslot_id||'')!==AYET_ADSLOT_ID){
        record('rejected_adslot',{externalIdentifier:externalId});
        return send(res,200,{ok:true,credited:false,reason:'adslot_mismatch'});
      }
      const acc=accountByActivityId(externalId)||findAccount(externalId);
      if(!acc){
        record('rejected_unknown_account',{externalIdentifier:externalId});
        return send(res,200,{ok:true,credited:false,reason:'unknown_account'});
      }
      ensureAccountFields(acc);
      if(params.custom_1&&String(params.custom_1)!==acc.deviceId){
        record('rejected_device',{phone:acc.phone});
        return send(res,200,{ok:true,credited:false,reason:'device_mismatch'});
      }
      const rawAmount=Number(params.currency_amount);
      if(!Number.isFinite(rawAmount)||rawAmount===0){
        record('rejected_amount',{phone:acc.phone,currencyAmount:String(params.currency_amount||'')});
        return send(res,200,{ok:true,credited:false,reason:'invalid_currency_amount'});
      }
      if(isChargeback){
        // reversal: الرقم الأصلي بدون r- إن وُجد. نخصم ما مُنح فعلًا فقط، لا مبلغًا لم يُمنح بسبب الحد/الإثبات.
        const originalId=tx.startsWith('r-')?tx.slice(2):tx;
        const original=db.activityTransactions['ayet:'+originalId];
        let toReverse;
        if(original&&original.status==='confirmed'&&typeof original.creditedCoins==='number')toReverse=original.creditedCoins;
        else if(original)toReverse=0;
        else toReverse=Math.floor(Math.abs(rawAmount));
        if(original&&original.phone&&original.phone!==acc.phone){
          record('rejected_reversal_account_mismatch',{phone:acc.phone,originalTransactionId:originalId});
          return send(res,200,{ok:true,credited:false,reason:'reversal_account_mismatch'});
        }
        const result=debitForReversal(acc,toReverse);
        if(original&&original.status==='confirmed')original.status='reversed';
        record('reversal_confirmed',{phone:acc.phone,originalTransactionId:originalId,reversedCoins:toReverse,debitedCoins:result.debited,debtAdded:result.debtAdded,currencyAmount:rawAmount});
        save();
        return send(res,200,{ok:true,reversed:true,reversedCoins:toReverse,debitedCoins:result.debited,debtAdded:result.debtAdded,balance:acc.coins,coinDebt:acc.coinDebt});
      }
      if(rawAmount<0){
        record('rejected_amount',{phone:acc.phone,currencyAmount:rawAmount});
        return send(res,200,{ok:true,credited:false,reason:'invalid_currency_amount'});
      }
      if(!acc.phoneVerified){
        record('rejected_phone_not_verified',{phone:acc.phone,currencyAmount:rawAmount});
        return send(res,200,{ok:true,credited:false,reason:'phone_not_verified'});
      }
      // currency_amount كما ضبطه المالك في ayeT بعملة الكوينز؛ الكسر لا يُمنح، والصحيح فقط داخل حد اليوم.
      const requested=Math.floor(rawAmount);
      if(requested<=0){
        record('rejected_amount_below_one_coin',{phone:acc.phone,currencyAmount:rawAmount});
        return send(res,200,{ok:true,credited:false,reason:'amount_below_one_coin'});
      }
      const credited=creditWithinDailyCap(acc,requested,false);
      recordConfirmedActivity(acc,1);
      record('confirmed',{phone:acc.phone,requestedCoins:requested,creditedCoins:credited,currencyAmount:rawAmount,payoutUsd:String(params.payout_usd||'')});
      tryUnlockReferral(acc);save();
      return send(res,200,{ok:true,credited:credited>0,creditedCoins:credited,requestedCoins:requested});
    }
    // العجلة وهدية اليوم من الخادم فقط، داخل حد 100 يوميًا، وبعد إثبات الرقم وربط الجهاز.
    // النشاط المؤكد يأتي من callbacks الشبكات/المهام فقط؛ ادعاء العميل وحده لا يفتح أيًا منهما.
    if((p==='/api/rewards/wheel'||p==='/api/rewards/daily-gift')&&req.method==='POST'){
      if(rateLimited(req,'rewards',60,60*60*1000))return send(res,429,{error:'too many requests'});
      const b=await body(req);
      const acc=findAccount(b.phone);
      // رد موحّد لعدم وجود الحساب أو اختلاف الجهاز، حتى لا يُكشف من رقم الهاتف وحده هل الحساب مسجل
      if(!acc||!b.deviceId||String(b.deviceId)!==acc.deviceId)return send(res,404,{error:'account not found'});
      ensureAccountFields(acc);const today=resetDailyCounters(acc);
      if(!acc.phoneVerified)return send(res,403,{error:'phone not verified'});
      if(p==='/api/rewards/daily-gift'){
        // مرة واحدة يوميًا، وبعد نشاط مؤكد في اليوم نفسه. أي رفض لا يستهلك هدية اليوم ولا يقدّم السلسلة.
        if(acc.dailyGiftDate===today)
          return send(res,409,{error:'daily gift already claimed',dailyGiftStreak:acc.dailyGiftStreak,account:publicAccount(acc)});
        if(acc.activityToday<DAILY_GIFT_ACTIVITY_REQUIRED_TODAY)
          return send(res,403,{error:'confirmed activity required',requiredActivityToday:DAILY_GIFT_ACTIVITY_REQUIRED_TODAY,activityToday:acc.activityToday,dailyGiftStreak:acc.dailyGiftStreak,account:publicAccount(acc)});
        const streak=nextDailyGiftStreak(acc,today);
        const reward=DAILY_GIFT_STREAK_REWARDS[streak-1];
        if(dailyRoom(acc)<reward)
          return send(res,409,{error:'daily cap reached',rewardCoins:reward,dailyGiftStreak:acc.dailyGiftStreak,account:publicAccount(acc)});
        const credited=creditWithinDailyCap(acc,reward,false);
        acc.dailyGiftDate=today;acc.dailyGiftStreak=streak;save();
        return send(res,200,{ok:true,rewardCoins:reward,creditedCoins:credited,dailyGiftStreak:streak,nextStreakRewardCoins:DAILY_GIFT_STREAK_REWARDS[streak%DAILY_GIFT_STREAK_REWARDS.length],account:publicAccount(acc)});
      }
      // العجلة: حتى 3 لفات، وكل لفة تحتاج 5 أنشطة مؤكدة منفصلة خاصة بها اليوم
      // (الأولى عند 5، والثانية عند 10، والثالثة عند 15). الجائزة 2 ثابتة.
      // أي رفض (شرط ناقص/حد ممتلئ/لفات خلصت) لا يستهلك لفة.
      const spinsToday=acc.wheelSpinsToday;
      if(spinsToday>=WHEEL_MAX_SPINS_PER_DAY)
        return send(res,409,{error:'wheel spins finished today',prizeCoins:WHEEL_PRIZE_COINS,spinsToday,spinsRemaining:0,activityToday:acc.activityToday,account:publicAccount(acc)});
      const requiredActivityToday=(spinsToday+1)*WHEEL_ACTIVITY_PER_SPIN;
      if(acc.activityToday<requiredActivityToday)
        return send(res,403,{error:'confirmed activity required',prizeCoins:WHEEL_PRIZE_COINS,requiredActivityToday,activityToday:acc.activityToday,activityRemaining:requiredActivityToday-acc.activityToday,spinsToday,spinsRemaining:WHEEL_MAX_SPINS_PER_DAY-spinsToday,account:publicAccount(acc)});
      if(dailyRoom(acc)<WHEEL_PRIZE_COINS)
        return send(res,409,{error:'daily cap reached',prizeCoins:WHEEL_PRIZE_COINS,requiredActivityToday,activityToday:acc.activityToday,spinsToday,spinsRemaining:WHEEL_MAX_SPINS_PER_DAY-spinsToday,account:publicAccount(acc)});
      const credited=creditWithinDailyCap(acc,WHEEL_PRIZE_COINS,false);
      acc.wheelSpinsToday+=1;save();
      return send(res,200,{ok:true,prize:WHEEL_PRIZE_COINS,prizeCoins:WHEEL_PRIZE_COINS,creditedCoins:credited,spinsToday:acc.wheelSpinsToday,spinsRemaining:WHEEL_MAX_SPINS_PER_DAY-acc.wheelSpinsToday,activityToday:acc.activityToday,nextRequiredActivityToday:acc.wheelSpinsToday<WHEEL_MAX_SPINS_PER_DAY?(acc.wheelSpinsToday+1)*WHEEL_ACTIVITY_PER_SPIN:null,account:publicAccount(acc)});
    }
    // الطلبات: تصل للمالك في لوحة التحكم
    if(p==='/api/orders'&&req.method==='POST'){if(rateLimited(req,'orders',120,60*60*1000))return send(res,429,{error:'too many requests'});const b=await body(req);
      const phone=normalizePhone(b.phone);if(!phone)return send(res,400,{error:'invalid egyptian mobile number'});
      // نوع الدفع قائمة بيضاء فقط: أي صيغة تانية (Coins / coins بمسافة / coin) كانت بتعدي كطلب
      // شكله مدفوع بالكوينز من غير حجز أي كوينز ولا فحص جهاز، ولو اتأكد يفتح الإحالة كطلب مدفوع.
      const payWith=String(b.payWith||'cash');
      if(payWith!=='cash'&&payWith!=='coins')return send(res,400,{error:'invalid payWith'});
      let price=Math.max(0,Math.min(100000,Number(b.price)||0));
      if(payWith==='coins'){
        // السعر من كتالوج السيرفر فقط، لا من العميل: مطابقة اسم الباقة والشركة بالضبط.
        const wantBundle=String(b.bundle||'').trim(),wantCarrier=String(b.carrier||'').trim().toLowerCase();
        const matches=[];
        for(const [key,car] of Object.entries(db.catalog.carriers||{})){
          if(wantCarrier&&wantCarrier!==key&&wantCarrier!==String(car.name||'').toLowerCase())continue;
          for(const bun of (car.bundles||[]))if(String(bun.name||'').trim()===wantBundle)matches.push(Number(bun.price)||0);
        }
        if(!matches.length||matches.some(x=>x!==matches[0]))return send(res,400,{error:'unknown bundle'});
        price=matches[0];
      }
      let coinsHeld=0;
      if(payWith==='coins'){
        // طلب بالكوينز: لازم جهاز مسجل ورصيد يكفي السعر (20 كوينز = جنيه)،
        // وتُحجز الكوينز فورًا وترجع مرة واحدة لو المالك رفض/ألغى.
        const acc=findAccount(phone);
        if(!acc||!b.deviceId||String(b.deviceId)!==acc.deviceId)return send(res,403,{error:'registered device required'});
        ensureAccountFields(acc);
        coinsHeld=Math.ceil(price*20);
        if(price<=0||coinsHeld<=0||acc.coins<coinsHeld)return send(res,400,{error:'insufficient coins'});
        acc.coins-=coinsHeld;
      }
      const o={id:'MRJ-'+crypto.randomBytes(3).toString('hex').toUpperCase(),phone,carrier:String(b.carrier||'').slice(0,40),bundle:String(b.bundle||'').slice(0,120),price,payWith,coinsHeld,status:'pending',createdAt:new Date().toISOString()};
      db.orders.unshift(o);save();return send(res,201,{order:o});}
    if(p==='/api/orders'&&req.method==='GET'){if(!(await ownerAuthorized(req)))return send(res,401,{error:'unauthorized'});return send(res,200,{orders:db.orders});}
    const om=p.match(/^\/api\/orders\/([\w-]+)\/status$/);
    if(om&&req.method==='POST'){if(!(await ownerAuthorized(req)))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const o=db.orders.find(x=>x.id===om[1]);if(!o)return send(res,404,{error:'not found'});
      const was=o.status,next=b.status||o.status;
      if(!['pending','confirmed','done','cancelled','rejected'].includes(next))return send(res,400,{error:'invalid status'});
      // انتقالات مسموحة فقط: لا رجوع من مؤكد/منتهي إلى معلق ثم إلغاء واسترداد
      const allowed={pending:['pending','confirmed','done','cancelled','rejected'],confirmed:['confirmed','done'],done:['done'],cancelled:['cancelled'],rejected:['rejected']};
      if(!(allowed[was]||[]).includes(next))return send(res,409,{error:'invalid status transition'});
      o.status=next;
      if((next==='cancelled'||next==='rejected')&&o.coinsHeld>0&&!o.coinsRefunded){
        const acc=findAccount(o.phone);if(acc){ensureAccountFields(acc);acc.coins+=o.coinsHeld;}
        o.coinsRefunded=true;
      }
      // أول طلب مدفوع مؤكد يفتح الإحالة بشرط إثبات الرقم (طلب الكوينز لا يُحسب طلبًا مدفوعًا)
      if((o.status==='confirmed'||o.status==='done')&&o.payWith!=='coins'){
        const acc=findAccount(o.phone);
        if(acc){ensureAccountFields(acc);acc.referralPaidOrderConfirmed=true;tryUnlockReferral(acc);}
      }
      save();return send(res,200,{order:o});}
    // استبدال الكوينز برصيد: حجز ثم موافقة/رفض المالك مع رجوع الكوينز عند الرفض (20 كوينز = 1 جنيه)
    if(p==='/api/redeem'&&req.method==='POST'){if(rateLimited(req,'redeem',60,60*60*1000))return send(res,429,{error:'too many requests'});const b=await body(req);const a=findAccount(b.phone);
      if(!a||!b.deviceId||String(b.deviceId)!==a.deviceId)return send(res,404,{error:'account not found'});
      ensureAccountFields(a);
      const coins=b.coins|0;if(coins<100||coins>2000||coins%100!==0||a.coins<coins)return send(res,400,{error:'invalid coins'});
      // حد الاستبدال اليومي 100 جنيه (2000 كوينز) شامل الطلبات المعلقة والمعتمدة اليوم بتوقيت القاهرة؛ المرفوض لا يُحسب
      const today=cairoDay();
      const redeemedToday=db.redemptions.filter(x=>x.phone===a.phone&&x.status!=='rejected'&&cairoDay(new Date(x.createdAt))===today).reduce((s,x)=>s+(x.coins||0),0);
      if(redeemedToday+coins>2000)return send(res,409,{error:'daily redemption cap reached',redeemedTodayCoins:redeemedToday});
      a.coins-=coins;const r={id:'RDM-'+crypto.randomBytes(3).toString('hex').toUpperCase(),phone:a.phone,coins,egp:coins/20,status:'pending',createdAt:new Date().toISOString()};
      db.redemptions.unshift(r);save();return send(res,201,{redemption:r,balance:a.coins});}
    const rm=p.match(/^\/api\/redeem\/([\w-]+)\/status$/);
    if(rm&&req.method==='POST'){if(!(await ownerAuthorized(req)))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const r=db.redemptions.find(x=>x.id===rm[1]);if(!r)return send(res,404,{error:'not found'});
      const next=b.status||r.status;
      if(!['pending','approved','done','rejected'].includes(next))return send(res,400,{error:'invalid status'});
      const allowedR={pending:['pending','approved','done','rejected'],approved:['approved','done'],done:['done'],rejected:['rejected']};
      if(!(allowedR[r.status]||[]).includes(next))return send(res,409,{error:'invalid status transition'});
      if(next==='rejected'&&r.status==='pending'&&findAccount(r.phone))findAccount(r.phone).coins+=r.coins;
      r.status=next;save();return send(res,200,{redemption:r});}
    if(p==='/api/redemptions'&&req.method==='GET'){if(!(await ownerAuthorized(req)))return send(res,401,{error:'unauthorized'});return send(res,200,{redemptions:db.redemptions});}
    // صفحة رابط الإحالة العام
    const refMatch=p.match(/^\/ref\/([A-Za-z0-9-]+)$/);
    if(refMatch&&req.method==='GET'){
      const code=refMatch[1].toUpperCase();
      const downloadUrl=process.env.APP_DOWNLOAD_URL||'';
      const validDownload=/^https?:\/\//i.test(downloadUrl);
      const downloadButton=validDownload?'<a class="btn" href="'+escapeHtml(downloadUrl)+'">تحميل تطبيق JO Data</a>':'<p class="note">رابط تحميل التطبيق هيظهر هنا قريبًا.</p>';
      const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>JO Data 👑</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at top,#7a0d16,#2b0207 70%);color:#fff;font-family:Arial,sans-serif;padding:20px;box-sizing:border-box}.card{width:min(430px,100%);text-align:center;background:rgba(255,255,255,.08);border:1px solid rgba(255,215,120,.55);border-radius:28px;padding:34px 24px;box-shadow:0 24px 70px rgba(0,0,0,.45)}h1{margin:0 0 8px;color:#ffd778;font-size:42px}p{line-height:1.8;color:#fff4d6}.code{direction:ltr;font-size:28px;font-weight:800;letter-spacing:2px;background:#fff;color:#6d0711;border-radius:16px;padding:14px;margin:20px 0}.btn{display:block;background:linear-gradient(135deg,#ffd778,#c9922e);color:#3a050b;text-decoration:none;font-weight:800;border-radius:16px;padding:16px;margin-top:18px}.note{font-size:14px;opacity:.9}</style></head><body><main class="card"><h1>JO Data 👑</h1><p>أهلًا بيك في JO Data لطلب باقات الإنترنت وكسب الكوينز.</p><p>كود دعوة صاحب الرابط:</p><div class="code">'+escapeHtml(code)+'</div>'+downloadButton+'<p class="note">بعد تثبيت التطبيق وفتحه، استخدم كود الدعوة ده عند التسجيل. مكافأة الدعوة بتظهر معلقة، وبتتفتح بعد إثبات رقمك وإتمام نشاط حقيقي مؤكد أو أول طلب مدفوع مؤكد.</p></main><script>try{localStorage.setItem("joDataReferralCode","'+escapeHtml(code)+'")}catch(e){}</script></body></html>';
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"});return res.end(html);
    }
    if(p==='/admin'){const adminPaths=[path.join(__dirname,'admin.html'),path.join(__dirname,'public','admin.html')];const adminFile=adminPaths.find(f=>fs.existsSync(f));if(!adminFile)return send(res,404,{error:'admin.html not found'});res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"});return res.end(fs.readFileSync(adminFile));}
    send(res,404,{error:'not found'});
  }catch(e){console.error(e);send(res,500,{error:'internal error'});}
});
server.headersTimeout=15000;server.requestTimeout=30000;
server.listen(PORT,()=>console.log('JO Data server on port '+PORT));
