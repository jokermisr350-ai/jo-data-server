// JO Data Server — بدون أي مكتبات خارجية (Node.js فقط)
// تحديث رابط الإحالة العام + نظام إحالة محمي (كوينز معلقة حتى إثبات الرقم ونشاط مؤكد أو أول طلب مدفوع مؤكد)
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000;
const OWNER_TOKEN=process.env.OWNER_TOKEN||'';
const ACTIVITY_CALLBACK_SECRET=process.env.ACTIVITY_CALLBACK_SECRET||'';
const DB_FILE=path.join(__dirname,'data.json');
const DAILY_EARN_CAP=100;              // حد الكسب اليومي: 100 كوينز
const REFERRAL_OWNER_COINS=5;          // صاحب الرابط
const REFERRAL_FRIEND_COINS=3;         // الصديق الداخل بالرابط
const REFERRAL_DAILY_LIMIT=10;         // أقصى إحالات جديدة يوميًا لصاحب الرابط
const REFERRAL_ACTIVITY_REQUIRED=15;   // نشاط حقيقي مؤكد من شبكة إعلانات/مهام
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
  if(typeof a.coins!=='number')a.coins=0;
  if(typeof a.pendingCoins!=='number')a.pendingCoins=0;
  if(typeof a.referrals!=='number')a.referrals=0;
  if(typeof a.phoneVerified!=='boolean')a.phoneVerified=false;
  if(typeof a.confirmedActivity!=='number')a.confirmedActivity=0;
  if(typeof a.dailyEarned!=='number')a.dailyEarned=0;
  if(!a.dailyEarnedDate)a.dailyEarnedDate=cairoDay();
  return a;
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
function send(res,code,obj){const b=JSON.stringify(obj);res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,Authorization,X-Activity-Secret','Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS'});res.end(b);}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>{d+=c;if(d.length>5*1024*1024)req.destroy();});req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch(e){r({})}});req.on('error',()=>r({}));});}
function safeEqual(a,b){const x=Buffer.from(String(a||'')),y=Buffer.from(String(b||''));return x.length===y.length&&x.length>0&&crypto.timingSafeEqual(x,y);}
function isOwner(req){return !!OWNER_TOKEN&&safeEqual(req.headers.authorization||'','Bearer '+OWNER_TOKEN);}
function onlineCount(){const now=Date.now();return Object.values(db.presence).filter(t=>now-t<70000).length;}
function refCode(phone){return 'JO-'+crypto.createHash('sha256').update(phone).digest('hex').slice(0,6).toUpperCase();}
function accountByRef(code){return Object.values(db.accounts).find(a=>a.refCode===code);}
function referralsToday(ownerCode){
  const today=cairoDay();
  return Object.values(db.accounts).filter(a=>a.referredBy===ownerCode&&a.referralCreatedDate===today).length;
}
function creditWithinDailyCap(acc,amount){
  ensureAccountFields(acc);
  const today=cairoDay();
  if(acc.dailyEarnedDate!==today){acc.dailyEarnedDate=today;acc.dailyEarned=0;}
  const room=Math.max(0,DAILY_EARN_CAP-acc.dailyEarned);
  const credited=Math.min(room,amount);
  acc.coins+=credited;acc.dailyEarned+=credited;acc.pendingCoins=Math.max(0,acc.pendingCoins-credited);
  return credited;
}
// فتح الإحالة: فقط بعد إثبات الرقم + (نشاط مؤكد كفاية أو أول طلب مدفوع مؤكد). الباقي بسبب حد اليوم يفضل معلق.
function tryUnlockReferral(friend){
  if(!friend||!friend.referralPending||!friend.referredBy)return false;
  const ready=!!friend.phoneVerified&&((friend.confirmedActivity||0)>=REFERRAL_ACTIVITY_REQUIRED||!!friend.referralPaidOrderConfirmed);
  if(!ready)return false;
  const owner=accountByRef(friend.referredBy);
  let changed=false;
  const friendDue=friend.referralPendingFriendCoins||0;
  if(friendDue>0){const c=creditWithinDailyCap(friend,friendDue);friend.referralPendingFriendCoins=friendDue-c;changed=changed||c>0;}
  const ownerDue=friend.referralPendingOwnerCoins||0;
  if(owner&&ownerDue>0){const c=creditWithinDailyCap(owner,ownerDue);friend.referralPendingOwnerCoins=ownerDue-c;changed=changed||c>0;}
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
const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x');const p=u.pathname;
  if(req.method==='OPTIONS')return send(res,200,{});
  try{
    if(p==='/api/health')return send(res,200,{ok:true,app:'JO Data',online:onlineCount()});
    // الكتالوج: باقات + عروض + أكواد — قابل للتحديث من لوحة المالك
    if(p==='/api/catalog'&&req.method==='GET'){const since=+u.searchParams.get('since')||0;if(since>=(db.catalog.version||0))return send(res,200,{version:db.catalog.version,unchanged:true});return send(res,200,db.catalog);}
    if(p==='/api/catalog'&&req.method==='PUT'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const err=catalogError(b);if(err)return send(res,400,{error:err});
      b.version=(db.catalog.version||0)+1;b.updatedAt=new Date().toISOString();db.catalog=b;save();return send(res,200,{ok:true,version:b.version});}
    // المتصلون الآن
    if(p==='/api/presence'&&req.method==='POST'){const b=await body(req);if(b.deviceId)db.presence[b.deviceId]=Date.now();return send(res,200,{online:onlineCount()});}
    if(p==='/api/presence')return send(res,200,{online:onlineCount()});
    // الحسابات والإحالات المحمية: 5 لصاحب الرابط و3 للصديق تظهر معلقة فورًا وغير قابلة للاستخدام
    if(p==='/api/accounts'&&req.method==='POST'){const b=await body(req);
      const phone=String(b.phone||'').trim(),deviceId=String(b.deviceId||'').trim();
      if(!phone||!deviceId)return send(res,400,{error:'phone and deviceId required'});
      if(db.accounts[phone]){const a=ensureAccountFields(db.accounts[phone]);if(tryAttachDeferred(a)||tryUnlockReferral(a))save();return send(res,200,{account:a,existing:true});}
      if(Object.values(db.accounts).some(a=>a.deviceId===deviceId))return send(res,409,{error:'device already registered'});
      const acc=ensureAccountFields({phone,deviceId,name:b.name||'',coins:0,pendingCoins:0,refCode:refCode(phone),referrals:0,phoneVerified:false,confirmedActivity:0,createdAt:new Date().toISOString()});
      let referralStatus='none';
      const code=String(b.ref||'').trim().toUpperCase();
      if(code){
        const owner=accountByRef(code);
        if(!owner||code===acc.refCode||owner.phone===phone||owner.deviceId===deviceId)referralStatus='invalid';
        else if(referralsToday(owner.refCode)>=REFERRAL_DAILY_LIMIT){acc.referralDeferredCode=code;referralStatus='daily_limit_deferred';}
        else{attachReferral(acc,owner);referralStatus='pending';}
      }
      db.accounts[phone]=acc;save();return send(res,201,{account:acc,referralStatus});}
    if(p==='/api/accounts'&&req.method==='GET'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});return send(res,200,{accounts:Object.values(db.accounts)});}
    if(p==='/api/account'&&req.method==='GET'){const a=db.accounts[u.searchParams.get('phone')];
      if(!a)return send(res,404,{error:'not found'});
      ensureAccountFields(a);if(tryAttachDeferred(a)||tryUnlockReferral(a))save();
      return send(res,200,{account:a});}
    // إثبات الرقم: اعتماد المالك حاليًا فقط (لا يُضبط تلقائيًا من العميل)
    const vm=p.match(/^\/api\/accounts\/([^/]+)\/verify$/);
    if(vm&&req.method==='POST'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});
      const a=db.accounts[decodeURIComponent(vm[1])];if(!a)return send(res,404,{error:'not found'});
      ensureAccountFields(a);a.phoneVerified=true;a.verifiedAt=new Date().toISOString();tryUnlockReferral(a);save();
      return send(res,200,{account:a});}
    // نشاط حقيقي مؤكد: callback من شبكة إعلانات/مهام بسرّ خادمي فقط. لو السر غير مضبوط فالمسار غير مفعّل.
    if(p==='/api/activity/callback'&&req.method==='POST'){
      if(!ACTIVITY_CALLBACK_SECRET)return send(res,501,{error:'activity callback not linked yet'});
      if(!safeEqual(req.headers['x-activity-secret']||'',ACTIVITY_CALLBACK_SECRET))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const a=db.accounts[String(b.phone||'').trim()];
      const tx=String(b.transactionId||'').trim();
      if(!a||!tx)return send(res,400,{error:'phone and transactionId required'});
      if(db.activityTransactions[tx])return send(res,200,{ok:true,duplicate:true,account:a});
      const count=Math.max(1,Math.min(100,parseInt(b.count,10)||1));
      ensureAccountFields(a);a.confirmedActivity+=count;
      db.activityTransactions[tx]={phone:a.phone,count,type:String(b.type||'activity'),at:new Date().toISOString()};
      tryUnlockReferral(a);save();return send(res,200,{ok:true,account:a});}
    // الطلبات: تصل للمالك في لوحة التحكم
    if(p==='/api/orders'&&req.method==='POST'){const b=await body(req);
      const o={id:'MRJ-'+crypto.randomBytes(3).toString('hex').toUpperCase(),phone:b.phone||'',carrier:b.carrier||'',bundle:b.bundle||'',price:b.price||0,payWith:b.payWith||'cash',status:'pending',createdAt:new Date().toISOString()};
      db.orders.unshift(o);save();return send(res,201,{order:o});}
    if(p==='/api/orders'&&req.method==='GET'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});return send(res,200,{orders:db.orders});}
    const om=p.match(/^\/api\/orders\/([\w-]+)\/status$/);
    if(om&&req.method==='POST'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const o=db.orders.find(x=>x.id===om[1]);if(!o)return send(res,404,{error:'not found'});
      const was=o.status,next=b.status||o.status;
      if((was==='confirmed'||was==='done')&&(next==='cancelled'||next==='rejected'))return send(res,409,{error:'confirmed order cannot be cancelled'});
      o.status=next;
      // أول طلب مدفوع مؤكد يفتح الإحالة بشرط إثبات الرقم (طلب الكوينز لا يُحسب طلبًا مدفوعًا)
      if((o.status==='confirmed'||o.status==='done')&&o.payWith!=='coins'){
        const acc=db.accounts[o.phone];
        if(acc){ensureAccountFields(acc);acc.referralPaidOrderConfirmed=true;tryUnlockReferral(acc);}
      }
      save();return send(res,200,{order:o});}
    // استبدال الكوينز برصيد: حجز ثم موافقة/رفض المالك مع رجوع الكوينز عند الرفض (20 كوينز = 1 جنيه)
    if(p==='/api/redeem'&&req.method==='POST'){const b=await body(req);const a=db.accounts[b.phone];
      if(!a)return send(res,404,{error:'account not found'});
      ensureAccountFields(a);
      const coins=b.coins|0;if(coins<100||coins>2000||coins%100!==0||a.coins<coins)return send(res,400,{error:'invalid coins'});
      a.coins-=coins;const r={id:'RDM-'+crypto.randomBytes(3).toString('hex').toUpperCase(),phone:b.phone,coins,egp:coins/20,status:'pending',createdAt:new Date().toISOString()};
      db.redemptions.unshift(r);save();return send(res,201,{redemption:r,balance:a.coins});}
    const rm=p.match(/^\/api\/redeem\/([\w-]+)\/status$/);
    if(rm&&req.method==='POST'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const r=db.redemptions.find(x=>x.id===rm[1]);if(!r)return send(res,404,{error:'not found'});
      if(b.status==='rejected'&&r.status==='pending'&&db.accounts[r.phone])db.accounts[r.phone].coins+=r.coins;
      r.status=b.status||r.status;save();return send(res,200,{redemption:r});}
    if(p==='/api/redemptions'&&req.method==='GET'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});return send(res,200,{redemptions:db.redemptions});}
    // صفحة رابط الإحالة العام
    const refMatch=p.match(/^\/ref\/([A-Za-z0-9-]+)$/);
    if(refMatch&&req.method==='GET'){
      const code=refMatch[1].toUpperCase();
      const downloadUrl=process.env.APP_DOWNLOAD_URL||'';
      const validDownload=/^https?:\/\//i.test(downloadUrl);
      const downloadButton=validDownload?'<a class="btn" href="'+escapeHtml(downloadUrl)+'">تحميل تطبيق JO Data</a>':'<p class="note">رابط تحميل التطبيق هيظهر هنا قريبًا.</p>';
      const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>JO Data 👑</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at top,#7a0d16,#2b0207 70%);color:#fff;font-family:Arial,sans-serif;padding:20px;box-sizing:border-box}.card{width:min(430px,100%);text-align:center;background:rgba(255,255,255,.08);border:1px solid rgba(255,215,120,.55);border-radius:28px;padding:34px 24px;box-shadow:0 24px 70px rgba(0,0,0,.45)}h1{margin:0 0 8px;color:#ffd778;font-size:42px}p{line-height:1.8;color:#fff4d6}.code{direction:ltr;font-size:28px;font-weight:800;letter-spacing:2px;background:#fff;color:#6d0711;border-radius:16px;padding:14px;margin:20px 0}.btn{display:block;background:linear-gradient(135deg,#ffd778,#c9922e);color:#3a050b;text-decoration:none;font-weight:800;border-radius:16px;padding:16px;margin-top:18px}.note{font-size:14px;opacity:.9}</style></head><body><main class="card"><h1>JO Data 👑</h1><p>أهلًا بيك في JO Data لطلب باقات الإنترنت وكسب الكوينز.</p><p>كود دعوة صاحب الرابط:</p><div class="code">'+escapeHtml(code)+'</div>'+downloadButton+'<p class="note">بعد تثبيت التطبيق وفتحه، استخدم كود الدعوة ده عند التسجيل. مكافأة الدعوة بتظهر معلقة، وبتتفتح بعد إثبات رقمك وإتمام نشاط حقيقي مؤكد أو أول طلب مدفوع مؤكد.</p></main><script>try{localStorage.setItem("joDataReferralCode","'+escapeHtml(code)+'")}catch(e){}</script></body></html>';
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(html);
    }
    if(p==='/admin'){const adminPaths=[path.join(__dirname,'admin.html'),path.join(__dirname,'public','admin.html')];const adminFile=adminPaths.find(f=>fs.existsSync(f));if(!adminFile)return send(res,404,{error:'admin.html not found'});res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(adminFile));}
    send(res,404,{error:'not found'});
  }catch(e){send(res,500,{error:String(e)});}
});
server.listen(PORT,()=>console.log('JO Data server on port '+PORT));
