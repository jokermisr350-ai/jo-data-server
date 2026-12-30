// JO Data Server — بدون أي مكتبات خارجية (Node.js فقط)
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000;
const OWNER_TOKEN=process.env.OWNER_TOKEN||'change-me-owner-token';
const DB_FILE=path.join(__dirname,'data.json');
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
  db={catalog:seedCatalog,accounts:{},orders:[],redemptions:[],presence:{}};
  save();
}else{
  db.accounts=db.accounts||{};db.orders=db.orders||[];db.redemptions=db.redemptions||[];db.presence=db.presence||{};
  // لو المحفوظ ناقص أو نسخة seed أعلى، نستخدم seed الكامل
  if(catalogError(db.catalog)||(seedCatalog.version||0)>(db.catalog.version||0)){
    db.catalog=seedCatalog;save();
    console.log('Catalog restored from seed, version '+seedCatalog.version);
  }
}
function send(res,code,obj){const b=JSON.stringify(obj);res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,Authorization','Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS'});res.end(b);}
function body(req){return new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch(e){r({})}});});}
function isOwner(req){return (req.headers.authorization||'')==='Bearer '+OWNER_TOKEN;}
function onlineCount(){const now=Date.now();return Object.values(db.presence).filter(t=>now-t<70000).length;}
function refCode(phone){return 'JO-'+crypto.createHash('sha256').update(phone).digest('hex').slice(0,6).toUpperCase();}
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
    // الحسابات والإحالات: الداخل +3 وصاحب الرابط +5 تلقائيًا مرة واحدة لكل رقم/جهاز
    if(p==='/api/accounts'&&req.method==='POST'){const b=await body(req);
      if(!b.phone||!b.deviceId)return send(res,400,{error:'phone and deviceId required'});
      if(db.accounts[b.phone])return send(res,200,{account:db.accounts[b.phone],existing:true});
      if(Object.values(db.accounts).some(a=>a.deviceId===b.deviceId))return send(res,409,{error:'device already registered'});
      const acc={phone:b.phone,deviceId:b.deviceId,name:b.name||'',coins:0,refCode:refCode(b.phone),referrals:0,createdAt:new Date().toISOString()};
      if(b.ref){const owner=Object.values(db.accounts).find(a=>a.refCode===b.ref);
        if(owner&&owner.phone!==b.phone){acc.coins+=3;owner.coins+=5;owner.referrals++;acc.referredBy=owner.refCode;}}
      db.accounts[b.phone]=acc;save();return send(res,201,{account:acc});}
    if(p==='/api/account'&&req.method==='GET'){const a=db.accounts[u.searchParams.get('phone')];
      return a?send(res,200,{account:a}):send(res,404,{error:'not found'});}
    // الطلبات: تصل للمالك في لوحة التحكم
    if(p==='/api/orders'&&req.method==='POST'){const b=await body(req);
      const o={id:'MRJ-'+crypto.randomBytes(3).toString('hex').toUpperCase(),phone:b.phone||'',carrier:b.carrier||'',bundle:b.bundle||'',price:b.price||0,payWith:b.payWith||'cash',status:'pending',createdAt:new Date().toISOString()};
      db.orders.unshift(o);save();return send(res,201,{order:o});}
    if(p==='/api/orders'&&req.method==='GET'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});return send(res,200,{orders:db.orders});}
    const om=p.match(/^\/api\/orders\/([\w-]+)\/status$/);
    if(om&&req.method==='POST'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const o=db.orders.find(x=>x.id===om[1]);if(!o)return send(res,404,{error:'not found'});
      o.status=b.status||o.status;save();return send(res,200,{order:o});}
    // استبدال الكوينز برصيد: حجز ثم موافقة/رفض المالك مع رجوع الكوينز عند الرفض
    if(p==='/api/redeem'&&req.method==='POST'){const b=await body(req);const a=db.accounts[b.phone];
      if(!a)return send(res,404,{error:'account not found'});
      const coins=b.coins|0;if(coins<20||coins>200||a.coins<coins)return send(res,400,{error:'invalid coins'});
      a.coins-=coins;const r={id:'RDM-'+crypto.randomBytes(3).toString('hex').toUpperCase(),phone:b.phone,coins,egp:coins/2,status:'pending',createdAt:new Date().toISOString()};
      db.redemptions.unshift(r);save();return send(res,201,{redemption:r,balance:a.coins});}
    const rm=p.match(/^\/api\/redeem\/([\w-]+)\/status$/);
    if(rm&&req.method==='POST'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});
      const b=await body(req);const r=db.redemptions.find(x=>x.id===rm[1]);if(!r)return send(res,404,{error:'not found'});
      if(b.status==='rejected'&&r.status==='pending'&&db.accounts[r.phone])db.accounts[r.phone].coins+=r.coins;
      r.status=b.status||r.status;save();return send(res,200,{redemption:r});}
    if(p==='/api/redemptions'&&req.method==='GET'){if(!isOwner(req))return send(res,401,{error:'unauthorized'});return send(res,200,{redemptions:db.redemptions});}
    if(p==='/admin'){const adminPaths=[path.join(__dirname,'admin.html'),path.join(__dirname,'public','admin.html')];const adminFile=adminPaths.find(f=>fs.existsSync(f));if(!adminFile)return send(res,404,{error:'admin.html not found'});res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(fs.readFileSync(adminFile));}
    send(res,404,{error:'not found'});
  }catch(e){send(res,500,{error:String(e)});}
});
server.listen(PORT,()=>console.log('JO Data server on port '+PORT));
