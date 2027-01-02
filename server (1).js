// JO Data Server — بدون أي مكتبات خارجية (Node.js فقط)
// رابط الإحالة العام + إحالة محمية 5/3 (معلقة حتى إثبات الرقم ونشاط مؤكد أو أول طلب مدفوع مؤكد)
// + تجهيز ربط AdMob rewarded SSV وayeT-Studios Offerwall S2S (لا يمنح أي كوينز من ادعاء العميل وحده).
// + عجلة حتى 3 لفات يوميًا (5 أنشطة مؤكدة منفصلة لكل لفة، جائزة 2 ثابتة) وهدية يوم بسلسلة 1،1،2،2،3،4،5، الكل داخل حد 100 يوميًا.
// + هدية ترحيبية 5 كوينز مرة واحدة للحساب/الجهاز، وتتبع طلب برقمه+رقم صاحبه، وإلغاء استبدال معلق من العميل.
// + شحن كوينز خاص (carrier:"coins"، باقات 200/500/1000/2000/4000 بسعر السيرفر) يُضاف مرة واحدة عند تأكيد المالك،
//   وفك ربط جهاز من اللوحة بـ{phone} فقط مع إلغاء إثبات الرقم حتى إعادة الإثبات بعد الربط الجديد.
// التفعيل الحقيقي مشروط بمتغيرات البيئة الموثقة أسفل، وبمراجعة/اختبار خارج هذا الملف.
//
// متغيرات البيئة:
//   PORT, OWNER_TOKEN (لازم يكون طويل وعشوائي), ACTIVITY_CALLBACK_SECRET
//   DATA_FILE أو DB_FILE: مسار data.json الصريح. أو DATA_DIR: مجلد البيانات (يفضل volume دائم في Railway).
//     الافتراضي: data.json جنب هذا الملف. النسخة الاحتياطية دائمًا <data>.bak جنبه.
//   CATALOG_SEED_FILE: مسار catalog.seed.json (الافتراضي جنب هذا الملف).
//   تنبيه تيليجرام للمالك (8.9): ربط حساب المالك من لوحة التحكم فقط بكود قصير العمر
//     + مشاركة الرقم بالزر الرسمي، وتنبيه فوري بزرّي تأكيد الدفع/الرفض عند كل طلب
//     نقدي جديد (باقة/خدمة/شراء كوينز). لا توكن ولا كلمة سر في الشات أبدًا.
//     OWNER_TELEGRAM_LINK_TTL_MS (افتراضي 10 دقائق) وOWNER_TELEGRAM_RETRY_BASE_MS
//     (افتراضي 30 ثانية، محاولات محدودة) للضبط/الاختبار.
//   BACKUP_INTERVAL_MS: فترة فحص النسخ الاحتياطي التلقائي (افتراضي ساعة)،
//     وBACKUP_KEEP: عدد النسخ المحفوظة في مجلد backups جنب ملف البيانات (افتراضي 24).
//     النسخة لا تحتوي أي سر من متغيرات البيئة، وتنزيلها للمالك فقط من اللوحة.
//   APP_DOWNLOAD_URL: رابط تحميل التطبيق الاحتياطي لصفحة /ref لو إعداد تحديث التطبيق في اللوحة فاضي (https فقط).
//   ملف jo-data.apk جنب هذا الملف يُقدَّم من دومين السيرفر نفسه على /download/jo-data.apk
//   (و/jo-data.apk) باسم تنزيل واضح jo-data.apk، حتى يرى العميل اسم JO Data لا اسم خدمة استضافة.
//   إعلان تحديث التطبيق تلقائي من النسخة المستضافة هنا (jo-data.apk + HOSTED_APK_VERSION_*)
//   عبر GET /api/app-version، من غير أي ضبط يدوي من لوحة المالك. إعداد اللوحة القديم
//   احتياطي فقط لو ملف الـAPK المستضاف مش موجود، ولا يغطي نسخة مستضافة أحدث أبدًا.
//   CORS_ALLOWED_ORIGINS: أصول إضافية مسموحة مفصولة بفواصل (غير file/null وlocalhost ونفس الأصل).
//   ADMOB_*, AYET_* كما في أقسامها أسفل. بدون مفاتيح شركات تظل callbacks مقفولة.
//   AYET_OFFERWALL_URL: رابط Offerwall الرسمي (https) ليظهر في /api/reward-integration؛ بدونه لا رابط مهام.
//   CATALOG_MIN_TOTAL_BUNDLES / CATALOG_MIN_PER_CARRIER: حد أدنى لنشر كتالوج (افتراضي 20 / 3) ضد اللصق الناقص.
//   OWNER_LOCK_BASE_MS: مدة أول قفل لتوكن المالك (افتراضي 60000، وتتصاعد ×5 حتى ساعة). للاختبار أساسًا.
//   PRESENCE_TTL_MS: عمر حضور «المتصلون الآن» (افتراضي 70000). للاختبار أساسًا.
//   WHATSAPP_OTP_ENABLED=true + WHATSAPP_ACCESS_TOKEN + WHATSAPP_PHONE_NUMBER_ID
//     + WHATSAPP_OTP_TEMPLATE_NAME + WHATSAPP_OTP_PEPPER (طويل وعشوائي):
//     إثبات رقم العميل تلقائيًا بكود قالب Authentication رسمي على واتساب.
//     WHATSAPP_OTP_TEMPLATE_LANGUAGE (افتراضي ar)، WHATSAPP_GRAPH_API_VERSION،
//     WHATSAPP_OTP_DAILY_CAP (سقف إرسال يومي لكل العملاء ضد التكلفة/الإغراق).
//     من غير الضبط الكامل تظل الخدمة مقفولة ولا يُرسل أي كود ولا يظهر للعميل وعد كاذب.
//   PAYMENT_CONFIRMATION_ENABLED=true + PAYMENT_CONFIRMATION_SECRET (32+ حرفًا):
//     نقطة تأكيد دفع رسمية مستقبلية لبوابة دفع فقط، مقفولة افتراضيًا.
//     التوقيع HMAC-SHA256 على جسم JSON الخام في X-JO-Data-Payment-Signature.
//     من غير التفعيل والسر لا يُعتمد أي طلب نقدي تلقائيًا أبدًا.
//   إثبات مجاني بديل: العميل نفسه يبعت رسالة واتساب جاهزة فيها كود قصير
//     إلى رقم واتساب أعمال JO Data الثابت 01133730687، والمالك يوافق من اللوحة بعد مطابقة
//     رقم المرسل والكود. لا تكلفة إرسال على محمد ولا أتمتة واتساب غير رسمية.
//
// قرارات موثقة:
//   CORS: التطبيق WebView من file:// يرسل Origin: null، ولوحة المالك نفس الأصل فلا تحتاج CORS أصلًا.
//     لذلك نعكس Origin فقط لـ null/file وlocalhost/127.0.0.1 ونفس Host وما في CORS_ALLOWED_ORIGINS،
//     وأي موقع آخر لا يأخذ Access-Control-Allow-Origin فلا يستطيع قراءة الردود من متصفح.
//   عنوان العميل خلف Railway: آخر قيمة في X-Forwarded-For هي التي أضافها بروكسي Railway،
//     والقيم الأولى يكتبها العميل فيمكن تزويرها. لذلك نستخدم الأخيرة إن كانت IP صالحة، وإلا عنوان socket.
//     حدود المسارات الحساسة مقيدة بالرقم/الجهاز أيضًا حتى لا تُحظر شبكة NAT جماعية بلا داعٍ.
//   قفل المالك: بعد 5 محاولات خاطئة من نفس IP يُقفل 1د ثم 5د ثم 25د ثم ساعة كحد أقصى،
//     وأثناء القفل حتى التوكن الصحيح من نفس IP يُرفض 429 (قفل حقيقي لا مجرد تأخير).
const http=require('http'),https=require('https'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const PORT=process.env.PORT||3000;
const OWNER_TOKEN=process.env.OWNER_TOKEN||'';
const ACTIVITY_CALLBACK_SECRET=process.env.ACTIVITY_CALLBACK_SECRET||'';
// قفل باب كلمة السر القصيرة (قرار محمد بعد ما طولها ودخل بيها):
// رمز مالك أقل من 20 حرف مرفوض تمامًا ولا يعمل به السيرفر، من غير
// طبع أي قيمة في اللوج أو الردود.
const OWNER_TOKEN_MIN_LENGTH=20;
const OWNER_TOKEN_TOO_SHORT=!!OWNER_TOKEN&&OWNER_TOKEN.length<OWNER_TOKEN_MIN_LENGTH;
const OWNER_TOKEN_VALID=!!OWNER_TOKEN&&!OWNER_TOKEN_TOO_SHORT;
const OWNER_AUTH_STATUS=OWNER_TOKEN_VALID?'ok':(OWNER_TOKEN_TOO_SHORT?'too-short':'missing');
const OWNER_AUTH_MESSAGE=OWNER_TOKEN_VALID?'رمز المالك مضبوط.':(OWNER_TOKEN_TOO_SHORT?'رمز المالك قصير (أقل من 20 حرف) ومرفوض: لوحة التحكم مقفولة لحد ما يتحط رمز طويل.':'رمز المالك مش مضبوط: لوحة التحكم مقفولة.');
if(OWNER_TOKEN_TOO_SHORT)
  console.error('ERROR: OWNER_TOKEN is too short (minimum 20 characters); owner endpoints are disabled.');
if(!OWNER_TOKEN)
  console.error('WARNING: OWNER_TOKEN is not set; owner endpoints are disabled.');
// --- AdMob (معرّفات غير سرية؛ لا توجد مفاتيح سرية لـAdMob في هذا الربط) ---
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
// مكافأة الإعلان 1 كوينز دائمًا (قرار محمد): مقفولة في الكود، فلا ضبط بيئة
// غلط (ADMOB_MAX_COINS_PER_CALLBACK=50 مثلًا) يقدر يكبّرها ويكسر اقتصاد الكوينز.
const ADMOB_MAX_COINS_PER_CALLBACK=1;
const ADMOB_SSV_MAX_AGE_MS=Math.max(60000,parseInt(process.env.ADMOB_SSV_MAX_AGE_MS,10)||24*60*60*1000);
// --- ayeT-Studios Offerwall (السر من البيئة فقط؛ لا يُكتب أي مفتاح حقيقي في الملف) ---
const AYET_API_KEY=process.env.AYET_API_KEY||process.env.AYET_CALLBACK_SECRET||'';
// إن وُجد السر يعمل المسار، إلا إذا أوقفه المالك صراحة بـ AYET_CALLBACK_ENABLED=false.
const AYET_CALLBACK_ENABLED=!!AYET_API_KEY&&process.env.AYET_CALLBACK_ENABLED!=='false';
const AYET_PLACEMENT_IDENTIFIER=process.env.AYET_PLACEMENT_IDENTIFIER||'';
const AYET_ADSLOT_ID=process.env.AYET_ADSLOT_ID||'';
// رابط Offerwall الرسمي من لوحة ayeT (https فقط)؛ بدونه لا يظهر رابط مهام للعميل.
const AYET_OFFERWALL_URL=process.env.AYET_OFFERWALL_URL||'';
// --- إثبات الرقم بكود واتساب رسمي (Meta WhatsApp Business Platform) ---
// مقفول افتراضيًا تمامًا. التفعيل يحتاج رقم واتساب أعمال مخصص/مؤهل، قالب
// Authentication معتمد بزر Copy code، وسيلة دفع عند Meta، والأسرار في البيئة فقط.
// لا يُحفظ الكود نفسه أبدًا: HMAC فقط، ولا يُطبع في اللوج ولا يرجع في أي رد.
const WHATSAPP_ACCESS_TOKEN=process.env.WHATSAPP_ACCESS_TOKEN||'';
const WHATSAPP_PHONE_NUMBER_ID=String(process.env.WHATSAPP_PHONE_NUMBER_ID||'').trim();
const WHATSAPP_OTP_TEMPLATE_NAME=String(process.env.WHATSAPP_OTP_TEMPLATE_NAME||'').trim();
const WHATSAPP_OTP_TEMPLATE_LANGUAGE=String(process.env.WHATSAPP_OTP_TEMPLATE_LANGUAGE||'ar').trim()||'ar';
const WHATSAPP_OTP_PEPPER=process.env.WHATSAPP_OTP_PEPPER||'';
const WHATSAPP_GRAPH_API_VERSION=/^v\d+\.\d+$/.test(String(process.env.WHATSAPP_GRAPH_API_VERSION||'').trim())
  ?String(process.env.WHATSAPP_GRAPH_API_VERSION).trim():'v21.0';
// تجاوز عنوان Graph للاختبار المحلي فقط: https://graph.facebook.com أو http على localhost.
const WHATSAPP_GRAPH_API_BASE_URL=String(process.env.WHATSAPP_GRAPH_API_BASE_URL||'https://graph.facebook.com').replace(/\/+$/,'');
const WHATSAPP_OTP_TTL_MS=10*60*1000;
const WHATSAPP_OTP_RESEND_MS=60*1000;
const WHATSAPP_OTP_MAX_SENDS_PER_DAY=3;
const WHATSAPP_OTP_MAX_ATTEMPTS=5;
const WHATSAPP_OTP_DAILY_CAP=Math.max(1,Math.min(100000,parseInt(process.env.WHATSAPP_OTP_DAILY_CAP,10)||50));
// رقمان منفصلان بقرار محمد: الدعم العام والتحويل 01122164070،
// ورسائل إثبات الرقم فقط تروح لواتساب الأعمال 01133730687.
// ولا يأتي أي منهما من الكتالوج أو إعدادات قابلة للتغيير.
const SUPPORT_WHATSAPP_NUMBER='01122164070';
const FREE_WHATSAPP_VERIFICATION_NUMBER='01133730687';
const FREE_VERIFICATION_TTL_MS=30*60*1000;
const FREE_VERIFICATION_RESEND_MS=60*1000;
const FREE_VERIFICATION_MAX_REQUESTS_PER_DAY=5;
// --- إثبات الرقم تلقائيًا من تيليجرام (مجاني) ---
// العميل يدوس زر تيليجرام في التطبيق، يفتح البوت برمز ربط مرة واحدة
// قصير العمر، والبوت يطلب مشاركة رقم التليفون بالزر الرسمي. السيرفر
// يتحقق إن الرقم المشارك هو رقم الحساب الأساسي نفسه والجهاز نفسه،
// فيثبت الرقم تلقائيًا من غير تدخل محمد. مفتاح البوت من متغيرات
// السيرفر بس (Railway)، والميزة مقفولة بأمان لحد ما محمد يحطه بنفسه:
// من غير المفتاح واسم البوت وسر الويب هوك مفيش أي إثبات تيليجرام.
// لا يُحفظ رمز الربط نفسه أبدًا: هاش فقط، ولا يُطبع المفتاح في اللوج.
const TELEGRAM_BOT_TOKEN=String(process.env.TELEGRAM_BOT_TOKEN||'').trim();
const TELEGRAM_BOT_USERNAME=String(process.env.TELEGRAM_BOT_USERNAME||'').trim().replace(/^@/,'');
const TELEGRAM_WEBHOOK_SECRET=String(process.env.TELEGRAM_WEBHOOK_SECRET||'').trim();
// تجاوز عنوان API للاختبار المحلي فقط: https://api.telegram.org أو http على localhost.
const TELEGRAM_API_BASE_URL=String(process.env.TELEGRAM_API_BASE_URL||'https://api.telegram.org').replace(/\/+$/,'');
const TELEGRAM_LINK_TTL_MS=Math.max(1000,Math.min(60*60*1000,parseInt(process.env.TELEGRAM_LINK_TTL_MS,10)||15*60*1000));
const TELEGRAM_MAX_REQUESTS_PER_DAY=5;
// ربط تيليجرام المالك: كود من اللوحة المسجلة فقط، قصير العمر ومرة واحدة.
const OWNER_TELEGRAM_LINK_TTL_MS=Math.max(1000,Math.min(30*60*1000,parseInt(process.env.OWNER_TELEGRAM_LINK_TTL_MS,10)||10*60*1000));
const OWNER_TELEGRAM_RETRY_BASE_MS=Math.max(100,Math.min(60*60*1000,parseInt(process.env.OWNER_TELEGRAM_RETRY_BASE_MS,10)||30*1000));
const OWNER_TELEGRAM_MAX_ATTEMPTS=5;
function telegramConfigured(){
  if(!/^\d{5,20}:[A-Za-z0-9_-]{20,}$/.test(TELEGRAM_BOT_TOKEN))return false;
  if(!/^[A-Za-z][A-Za-z0-9_]{4,63}$/.test(TELEGRAM_BOT_USERNAME))return false;
  if(TELEGRAM_WEBHOOK_SECRET.length<16)return false;
  try{
    const u=new URL(TELEGRAM_API_BASE_URL);
    const local=u.protocol==='http:'&&(u.hostname==='localhost'||u.hostname==='127.0.0.1');
    if(!local&&!(u.protocol==='https:'&&u.hostname==='api.telegram.org'))return false;
  }catch(e){return false;}
  return true;
}
function whatsappOtpConfigured(){
  if(process.env.WHATSAPP_OTP_ENABLED!=='true')return false;
  if(!WHATSAPP_ACCESS_TOKEN||!/^\d{5,30}$/.test(WHATSAPP_PHONE_NUMBER_ID))return false;
  if(!/^[a-z0-9_]{1,128}$/.test(WHATSAPP_OTP_TEMPLATE_NAME))return false;
  if(WHATSAPP_OTP_PEPPER.length<24)return false;
  try{
    const u=new URL(WHATSAPP_GRAPH_API_BASE_URL);
    const local=u.protocol==='http:'&&(u.hostname==='localhost'||u.hostname==='127.0.0.1');
    if(!local&&!(u.protocol==='https:'&&u.hostname==='graph.facebook.com'))return false;
  }catch(e){return false;}
  return true;
}
// --- مسار البيانات: يحترم متغيرات البيئة، والافتراضي جنب الملف كما كان ---
const DB_FILE=process.env.DATA_FILE||process.env.DB_FILE||(process.env.DATA_DIR?path.join(process.env.DATA_DIR,'data.json'):path.join(__dirname,'data.json'));
const DB_BAK_FILE=DB_FILE+'.bak';
const BACKUP_DIR=path.join(path.dirname(DB_FILE),'backups');
const BACKUP_INTERVAL_MS=Math.max(1000,Math.min(7*24*60*60*1000,parseInt(process.env.BACKUP_INTERVAL_MS,10)||60*60*1000));
const BACKUP_KEEP=Math.max(1,Math.min(100,parseInt(process.env.BACKUP_KEEP,10)||24));
const CATALOG_SEED_FILE=process.env.CATALOG_SEED_FILE||path.join(__dirname,'catalog.seed.json');
// النسخة المستضافة على السيرفر نفسه (jo-data.apk جنب هذا الملف أو في public/).
// آلية الإصدار الثابتة: مع كل نسخة جديدة استبدل jo-data.apk وحدّث الرقمين دول
// في نفس الـCommit/الرفع؛ بعد نشر Railway تُعلن تلقائيًا من /api/app-version
// برابط الدومين، وتعرضها لوحة المالك للقراءة فقط من غير حفظ يدوي.
const HOSTED_APK_VERSION_CODE=87;
const HOSTED_APK_VERSION_NAME='9.6';
// تأكيد دفع رسمي مستقبلي: مقفول افتراضيًا، ولا يعمل إلا بتفعيل صريح وسر طويل
// من متغيرات البيئة. ادعاء العميل أو سكرين شوت لا يمر من هنا أبدًا.
const PAYMENT_CONFIRMATION_SECRET=String(process.env.PAYMENT_CONFIRMATION_SECRET||'');
const PAYMENT_CONFIRMATION_ENABLED=process.env.PAYMENT_CONFIRMATION_ENABLED==='true'&&PAYMENT_CONFIRMATION_SECRET.length>=32;
const PAYMENT_CONFIRMATION_TTL_MS=7*24*60*60*1000;
const HOSTED_APK_PATHS=[path.join(__dirname,'jo-data.apk'),path.join(__dirname,'public','jo-data.apk')];
function hostedApkFile(){return HOSTED_APK_PATHS.find(f=>{try{return fs.statSync(f).isFile();}catch(e){return false;}})||'';}
const CORS_ALLOWED_ORIGINS=String(process.env.CORS_ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
const CATALOG_MIN_TOTAL_BUNDLES=Math.max(4,parseInt(process.env.CATALOG_MIN_TOTAL_BUNDLES,10)||20);
// حد أقصى سخي (الحالي 286 باقة): لصق كتالوج ضخم بالغلط لا يحوّل تنزيل كل عميل
// لملف ميجابايتات ولا يبطئ مطابقة الطلبات. الرفع من اللوحة فقط، فهذا حماية من الغلط.
const CATALOG_MAX_TOTAL_BUNDLES=2000;
const CATALOG_MAX_PER_CARRIER=1000;
const CATALOG_MIN_PER_CARRIER=Math.max(1,parseInt(process.env.CATALOG_MIN_PER_CARRIER,10)||3);
const OWNER_LOCK_BASE_MS=Math.max(100,parseInt(process.env.OWNER_LOCK_BASE_MS,10)||60000);
const PRESENCE_TTL_MS=Math.max(100,parseInt(process.env.PRESENCE_TTL_MS,10)||70000);
const PRESENCE_MAX_TOTAL=10000;
const PRESENCE_MAX_PER_IP=20;
const DAILY_EARN_CAP=100;              // حد الكسب اليومي: 100 كوينز
const WELCOME_GIFT_COINS=5;            // هدية ترحيبية مرة واحدة للحساب/الجهاز
const REFERRAL_OWNER_COINS=5;          // صاحب الرابط
const REFERRAL_FRIEND_COINS=3;         // الصديق الداخل بالرابط
const REFERRAL_DAILY_LIMIT=10;         // أقصى إحالات جديدة يوميًا لصاحب الرابط
const REFERRAL_ACTIVITY_REQUIRED=15;   // نشاط حقيقي مؤكد من شبكة إعلانات/مهام
const WHEEL_MAX_SPINS_PER_DAY=3;
const WHEEL_ACTIVITY_PER_SPIN=5;
const WHEEL_PRIZE_COINS=2;
const DAILY_GIFT_ACTIVITY_REQUIRED_TODAY=1;
const DAILY_GIFT_STREAK_REWARDS=[1,1,2,2,3,4,5];
const CARRIER_KEYS=['vodafone','etisalat','orange','we'];
// شحن/شراء الكوينز من التطبيق: باقات ثابتة فقط، والسعر دائمًا من السيرفر (20 كوينز = 1 جنيه).
const COIN_TOPUP_PACKS=[200,500,1000,2000,4000];
// نظام الربح الآمن + خصم JO Data (قرار محمد 2027-01-01): أسعار الباقات
// في كتالوج 19 نهائية بعد خصم دايمًا أقل من عمولة الموزع حوالي 0.6% من
// الإجمالي شامل الضريبة (مقرب لتحت لأقرب 5 قروش، وبحد أقصى 0.5 للصغيرة
// أقل من 100 و0.75 للمتوسطة و1 للكبيرة 200+)، فمكسب كل باقة موجب ومحمد
// مش بيدفع من جيبه. الخدمات عمولتها مش مؤكدة، فعليها رسم خدمة معلن
// 0.5 جنيه فوق مبلغ الشحن/الفاتورة والتنفيذ بالمبلغ الكامل. وكروت
// حكاية ميني وكروت فكة (ومعاها أجدع شحنة بتاعة WE) عليها إضافة سعر
// 2.5 جنيه فوق سعر الكارت، محسوبة أصلًا جوه السعر النهائي في الكتالوج
// (قرار محمد 2027-01-02: العميل يشوف السعر النهائي على طول من غير ذكر
// الإضافة في أي كلام ظاهر له)، فالسيرفر ما بيزودهاش تاني عند الطلب/الكوينز. الكوينز
// بقيمتها الدقيقة 20 = جنيه، وطلب الكوينز على النهائي من غير خصم تاني.
const UTILITY_SERVICE_FEE=0.5;
// مبلغ خدمة صحيح بقرشين: مقارنة بتسامح صغير ضد خطأ الفاصلة العائمة
// (10.20*100=1019.999...) وتقريب لقرشين. 3 خانات عشرية أو سالب أو صفر
// أو برّه 10..10000 يترفض. بيرجع المبلغ المقرب أو null.
function validUtilityAmount(raw){
  if(typeof raw!=='number'||!Number.isFinite(raw))return null;
  const piasters=raw*100;
  if(Math.abs(piasters-Math.round(piasters))>1e-6)return null;
  const amount=Math.round(piasters)/100;
  return amount>=10&&amount<=10000?amount:null;
}
function sellingPrice(baseAmount){
  return Math.round((Number(baseAmount)+UTILITY_SERVICE_FEE)*100)/100;
}
const DANGEROUS_KEYS=new Set(['__proto__','constructor','prototype']);
let db;
let storageStatus='ok'; // ok | recovered-from-backup | quarantined-corrupt-fresh | save-error | backup-error
function isPlainObject(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function nullProtoMap(obj){return Object.assign(Object.create(null),isPlainObject(obj)?obj:{});}
// كتابة ذرية: ملف مؤقت في نفس المجلد ثم rename، مع fsync للملف والمجلد قدر الإمكان.
// لو انقطع التيار في المنتصف يبقى إما القديم كاملًا أو الجديد كاملًا، لا نصف ملف.
function atomicWriteFile(file,content){
  const dir=path.dirname(file);
  fs.mkdirSync(dir,{recursive:true});
  const tmp=file+'.tmp-'+process.pid+'-'+crypto.randomBytes(6).toString('hex');
  try{
    const fd=fs.openSync(tmp,'w');
    try{fs.writeSync(fd,content);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
    fs.renameSync(tmp,file);
  }catch(e){try{fs.unlinkSync(tmp);}catch(_){}throw e;}
  try{const dfd=fs.openSync(dir,'r');try{fs.fsyncSync(dfd);}finally{fs.closeSync(dfd);}}catch(e){}
}
// حضور «المتصلون الآن» في الذاكرة فقط (ينتهي خلال ثوانٍ، ولا يستحق الكتابة على القرص).
const presenceByDevice=new Map(); // hash(deviceId) -> {ip, at}
// حفظ عدّاد تفاعلات بوت تيليجرام: أول تفاعل لمستخدم قديم بعد فترة هدوء
// يتحفظ فورًا، والإغراق اللي بعده يتجمع في كتابة واحدة مؤجلة بدل كتابة
// ملف مع كل رسالة. أي save() ناجح تاني بيحفظ العدّاد معاه ويلغي التأجيل.
let telegramBotUsersDirty=false;
let telegramBotUsersSaveTimer=null;
let lastTelegramBotUsersSaveAt=0;
const TELEGRAM_BOT_USER_SAVE_WINDOW_MS=2000;
function prunePresence(){
  const now=Date.now();
  for(const [k,v] of presenceByDevice)if(now-v.at>=PRESENCE_TTL_MS)presenceByDevice.delete(k);
  return now;
}
function onlineCount(){prunePresence();return presenceByDevice.size;}
let lastStorageOkAt=0; // آخر إثبات ناجح أن التخزين يكتب (حفظ أو فحص)
// آخر حالة اتكتبت فعلًا على القرص. لو كتابة جديدة فشلت نرجع بالذاكرة
// ليها، فلا يفضل تعديل «ناجح» في الذاكرة وهو مش محفوظ ويضيع أو يتلخبط
// مع أول حفظ جاي. التعديلات والحفظ متزامنة في كل مسار (لا await بينهما)،
// فالتراجع لا يمس تعديل طلب تاني شغال في نفس اللحظة.
let lastPersistedDbJson=null;
function rollbackToLastPersisted(){
  if(!lastPersistedDbJson)return false;
  try{
    db=JSON.parse(lastPersistedDbJson);
    for(const field of ['accounts','activityTransactions','idempotency','welcomeGiftDevices',
      'phoneOtps','phoneVerificationRequests','telegramVerifications','telegramBotUsers','pendingRegistrations','paidOrderConfirmations','paymentConfirmations'])
      db[field]=nullProtoMap(db[field]);
    db.presence={};
    return true;
  }catch(e){console.error('CRITICAL: rollback to last persisted state failed:',e);return false;}
}
function save(){
  try{
    if(isPlainObject(db))db.presence={}; // الشكل القديم محفوظ في الملف، والقيم الحية في الذاكرة
    const content=JSON.stringify(db,null,2);
    atomicWriteFile(DB_FILE,content);
    lastPersistedDbJson=content;
    // نسخة احتياطية بعد كل حفظ ناجح: .bak دائمًا آخر حالة سليمة معروفة.
    // فشلها لا يوقع الطلب (الأساسي اتحفظ) لكنه يظهر في /api/health
    // كـbackup-error بدل ok، لحد ما نسخة احتياطية تنجح تاني.
    let backupOk=true;
    try{atomicWriteFile(DB_BAK_FILE,content);}
    catch(e){backupOk=false;console.error('WARNING: backup write failed:',e.message);}
    if(backupOk){
      if(storageStatus==='save-error'||storageStatus==='backup-error')storageStatus='ok';
    }else storageStatus='backup-error';
    lastStorageOkAt=Date.now();
    telegramBotUsersDirty=false;lastTelegramBotUsersSaveAt=Date.now();
    if(telegramBotUsersSaveTimer){clearTimeout(telegramBotUsersSaveTimer);telegramBotUsersSaveTimer=null;}
    return true;
  }catch(e){
    // الكتابة الأساسية فشلت: نرجع بالذاكرة لآخر حالة محفوظة فعلًا،
    // ونصرخ في اللوج ونظهر الحالة في /api/health والطلب ياخد 503.
    console.error('CRITICAL: data save failed, rolling back in-memory state:',e);
    storageStatus='save-error';
    lastStorageOkAt=0;
    rollbackToLastPersisted();
    const err=new Error('storage unavailable');err.statusCode=503;throw err;
  }
}
// قبل أي تعديل على البيانات: نتأكد إن مجلد البيانات قابل للكتابة فعلًا.
// لو التخزين واقع (volume مفصول/ممتلئ/غير قابل للكتابة) نرفض التعديل بـ503
// بدل ما نقول للعميل «نجح» والبيانات تضيع مع أول إعادة تشغيل.
// لو رجع التخزين، نحفظ الحالة الحالية في الذاكرة أولًا ثم نكمل.
function storageReady(){
  // فحص الكتابة فيه fsync، فلا نكرره مع كل طلب: إثبات ناجح من أقل من ثانية
  // يكفي، وsave() نفسه يظل الحكم النهائي ويرمي 503 لو الكتابة فشلت فعلًا.
  // كده إغراق بطلبات معدّلة مجهولة لا يتحول لإغراق قرص.
  if(storageStatus!=='save-error'&&Date.now()-lastStorageOkAt<1000)return true;
  const dir=path.dirname(DB_FILE);
  const probe=path.join(dir,'.write-probe-'+process.pid+'-'+crypto.randomBytes(4).toString('hex'));
  try{
    fs.mkdirSync(dir,{recursive:true});
    const fd=fs.openSync(probe,'w');
    try{fs.writeSync(fd,'ok');fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
    fs.unlinkSync(probe);
  }catch(e){
    try{fs.unlinkSync(probe);}catch(_){}
    if(storageStatus!=='save-error')
      console.error('CRITICAL: data directory not writable, mutations blocked:',e.message);
    storageStatus='save-error';
    const err=new Error('storage unavailable');err.statusCode=503;throw err;
  }
  lastStorageOkAt=Date.now();
  if(storageStatus==='save-error'||storageStatus==='backup-error')return save();
  return true;
}
// ---------- النسخ الاحتياطي التلقائي أول بأول ----------
// نسخة مؤرخة داخل volume البيانات نفسه (مجلد backups جنب data.json):
// عند تشغيل السيرفر، ثم فحص دوري كل ساعة افتراضيًا، وتُنشأ نسخة جديدة
// فقط لو البيانات اتغيرت من آخر نسخة. الاحتفاظ بآخر BACKUP_KEEP نسخة
// (24 افتراضيًا) وحذف الأقدم تلقائيًا. اللقطة تُؤخذ متزامنة من الذاكرة
// (نفس اتساق save) والكتابة غير متزامنة فلا توقف الطلبات.
// لا أسرار بيئة داخل النسخة أبدًا: أي قيمة سرية معروفة أو مفتاح باسم
// token/secret/password يُحذف/يُستبدل، وأكواد الإثبات المؤقتة لا تُنسخ.
let backupInFlight=null;
let lastBackupHash='';
let lastBackupAt=0;
let lastBackupError='';
function backupSecretValues(){
  return [OWNER_TOKEN,ACTIVITY_CALLBACK_SECRET,AYET_API_KEY,WHATSAPP_ACCESS_TOKEN,
    WHATSAPP_OTP_PEPPER,TELEGRAM_BOT_TOKEN,TELEGRAM_WEBHOOK_SECRET,PAYMENT_CONFIRMATION_SECRET]
    .filter(v=>typeof v==='string'&&v.length>=8);
}
function scrubBackupValue(value,secrets,depth){
  if((depth||0)>20)return null;
  if(typeof value==='string'){
    let out=value;
    for(const secret of secrets)if(out.includes(secret))out=out.split(secret).join('[redacted]');
    return out;
  }
  if(Array.isArray(value))return value.map(v=>scrubBackupValue(v,secrets,(depth||0)+1));
  if(isPlainObject(value)){
    const out={};
    for(const [k,v] of Object.entries(value)){
      if(/token|secret|password|passwd|pepper|api[-_]?key|authorization/i.test(k))continue;
      out[k]=scrubBackupValue(v,secrets,(depth||0)+1);
    }
    return out;
  }
  return value;
}
function backupSnapshot(){
  const copy=JSON.parse(JSON.stringify(db));
  copy.presence={};
  // أكواد الإثبات الفعالة نفسها لا تسافر في ملف النسخة (سر قصير العمر)،
  // لكن سجل الحدود اليومية والطلبات المعلقة يفضل محفوظًا حتى لا يتصفر
  // حد الإرسال/الطلبات بعد الاسترجاع. العميل يطلب كودًا جديدًا بعد الاسترجاع.
  for(const v of Object.values(copy.phoneOtps||{}))if(isPlainObject(v)){delete v.codeHash;delete v.expiresAt;}
  for(const v of Object.values(copy.phoneVerificationRequests||{}))if(isPlainObject(v)){delete v.code;delete v.expiresAt;}
  {
    const clean={};
    for(const v of Object.values(copy.telegramVerifications||{})){
      if(!isPlainObject(v)||!v.phone||!v.deviceId)continue;
      // مفتاح الرابط هاش ومعرفات تيليجرام الخام لا تُنسخ؛ السجل يرجع منتهيًا
      // بسجل طلباته اليومي فقط، فلا رابط قديم يشتغل بعد الاسترجاع.
      clean[v.phone+'|'+v.deviceId]={phone:v.phone,deviceId:v.deviceId,
        requests:Array.isArray(v.requests)?v.requests:[],expired:true};
    }
    // شكل السيرفر يتوقع مفاتيح هاش؛ سجل منتهي بمفتاح غير هاش يتشال عند
    // التحميل، لذلك نحفظه تحت هاش ثابت مشتق من الرقم والجهاز.
    const rekeyed={};
    for(const v of Object.values(clean))
      rekeyed[crypto.createHash('sha256').update('backup-expired:'+v.phone+'|'+v.deviceId).digest('hex')]=v;
    copy.telegramVerifications=rekeyed;
  }
  // أكواد ربط تيليجرام المالك الفعالة سر قصير العمر لا تسافر في النسخة؛
  // ربط المالك المشفر نفسه (ownerTelegram) يفضل محفوظًا كما هو.
  copy.ownerTelegramLinkRequests={};
  const data=scrubBackupValue(copy,backupSecretValues(),0);
  const dataJson=JSON.stringify(data);
  const sha256=crypto.createHash('sha256').update(dataJson).digest('hex');
  return {data,sha256};
}
async function listBackups(){
  let names=[];
  try{names=await fs.promises.readdir(BACKUP_DIR);}catch(e){if(e.code!=='ENOENT')throw e;}
  const items=[];
  for(const name of names){
    if(!/^jo-data-backup-\d{4}-\d{2}-\d{2}T[\d-]+Z-[0-9a-f]{6}\.json$/.test(name))continue;
    try{
      const st=await fs.promises.stat(path.join(BACKUP_DIR,name));
      if(st.isFile())items.push({fileName:name,sizeBytes:st.size,modifiedAt:st.mtime.toISOString(),mtimeMs:st.mtimeMs});
    }catch(e){}
  }
  items.sort((a,b)=>b.mtimeMs-a.mtimeMs||b.fileName.localeCompare(a.fileName));
  return items;
}
async function pruneBackups(){
  const items=await listBackups();
  for(const old of items.slice(BACKUP_KEEP)){
    try{await fs.promises.unlink(path.join(BACKUP_DIR,old.fileName));}catch(e){}
  }
  return listBackups();
}
async function createBackup(reason,force){
  if(backupInFlight)return backupInFlight;
  backupInFlight=(async()=>{
    if(storageStatus==='quarantined-corrupt-fresh')
      throw new Error('backup skipped: storage recovered empty after corruption');
    const {data,sha256}=backupSnapshot();
    if(!force&&sha256===lastBackupHash){
      const existing=await listBackups();
      if(existing.length)return {created:false,unchanged:true,latest:existing[0],count:existing.length};
    }
    const createdAt=new Date().toISOString();
    const stamp=createdAt.replace(/[:.]/g,'-');
    const fileName='jo-data-backup-'+stamp+'-'+crypto.randomBytes(3).toString('hex')+'.json';
    const payload={
      format:'jo-data-backup',formatVersion:1,app:'JO Data',
      appVersion:HOSTED_APK_VERSION_NAME,createdAt,reason:String(reason||'auto').slice(0,40),
      catalogVersion:(data.catalog&&data.catalog.version)||0,
      sections:Object.keys(data).sort(),
      counts:Object.fromEntries(Object.entries(data).map(([k,v])=>[k,
        Array.isArray(v)?v.length:(isPlainObject(v)?Object.keys(v).length:1)])),
      excluded:['environment secrets (owner/telegram/payment/whatsapp/ayet tokens)',
        'active verification codes and code hashes (request a new code after restore)',
        'active owner telegram link codes (generate a new code from the panel after restore)',
        'live presence (in-memory only)'], 
      dataSha256:sha256,data
    };
    const content=JSON.stringify(payload,null,2);
    await fs.promises.mkdir(BACKUP_DIR,{recursive:true});
    const target=path.join(BACKUP_DIR,fileName);
    const tmp=target+'.tmp-'+process.pid+'-'+crypto.randomBytes(4).toString('hex');
    try{
      const fh=await fs.promises.open(tmp,'w');
      try{await fh.writeFile(content);await fh.sync();}finally{await fh.close();}
      await fs.promises.rename(tmp,target);
    }catch(e){try{await fs.promises.unlink(tmp);}catch(_){}throw e;}
    try{const dh=await fs.promises.open(BACKUP_DIR,'r');try{await dh.sync();}finally{await dh.close();}}catch(e){}
    lastBackupHash=sha256;lastBackupAt=Date.now();lastBackupError='';
    const items=await pruneBackups();
    const latest=items.find(i=>i.fileName===fileName)||items[0]||null;
    return {created:true,unchanged:false,latest,count:items.length,createdAt,dataSha256:sha256};
  })();
  try{return await backupInFlight;}
  catch(e){
    lastBackupError=String(e&&e.message||e).slice(0,200);
    console.error('WARNING: automatic backup failed:',lastBackupError);
    throw e;
  }finally{backupInFlight=null;}
}
async function backupStatus(){
  const items=await listBackups();
  const latest=items[0]||null;
  return {enabled:true,intervalMs:BACKUP_INTERVAL_MS,keep:BACKUP_KEEP,count:items.length,
    latest:latest?{fileName:latest.fileName,sizeBytes:latest.sizeBytes,createdAt:latest.modifiedAt}:null,
    lastBackupAt:lastBackupAt?new Date(lastBackupAt).toISOString():null,
    lastError:lastBackupError||null,storage:storageStatus};
}
function startAutomaticBackups(){
  const run=reason=>{createBackup(reason,false).catch(()=>{});};
  const first=setTimeout(()=>run('startup'),250);if(first.unref)first.unref();
  const timer=setInterval(()=>run('periodic'),BACKUP_INTERVAL_MS);if(timer.unref)timer.unref();
}
// الطلب كما يراه العميل: من غير معرّف الجهاز الداخلي، ومن غير كشف هل الرقم مسجل حساب كوينز
// (طلب كاش سريع من غير تسجيل لا يجب أن يتحول لأداة فحص تسجيل أي رقم).
function publicOrder(o){
  if(!isPlainObject(o))return o;
  const copy=Object.assign({},o);
  delete copy.deviceId;
  delete copy.ipHash;
  delete copy.registered;
  delete copy.accountPhone;
  delete copy.payerPhone;
  delete copy.customerName;
  delete copy.note;
  delete copy.giftName;
  delete copy.giftMessage;
  delete copy.referralCode;
  delete copy.telegramNotified;
  delete copy.ownerTelegramAlert;
  delete copy.ownerDecisionVia;
  delete copy.ownerDecisionAt;
  delete copy.baseAmount;
  delete copy.markupAmount;
  delete copy.autoApprovedAt;
  delete copy.autoApprovalReason;
  delete copy.autoApprovalSource;
  delete copy.paymentConfirmedAt;
  delete copy.paymentProvider;
  delete copy.paymentEventId;
  delete copy.paymentConfirmationExpiresAt;
  return copy;
}
function publicRedemption(r){
  if(!isPlainObject(r))return r;
  const copy=Object.assign({},r);
  delete copy.telegramNotified;delete copy.autoApprovedAt;
  delete copy.autoApprovalReason;delete copy.autoApprovalSource;
  return copy;
}
function hasDangerousKey(value,depth){
  if(!value||typeof value!=='object'||(depth||0)>12)return false;
  if(Array.isArray(value))return value.some(v=>hasDangerousKey(v,(depth||0)+1));
  for(const k of Object.keys(value)){
    if(DANGEROUS_KEYS.has(k))return true;
    if(hasDangerousKey(value[k],(depth||0)+1))return true;
  }
  return false;
}
// فحص أساسي للكتالوج المحفوظ/seed: 4 شركات وكل شركة عندها باقات.
function catalogBasicError(c){
  if(!isPlainObject(c))return 'الكتالوج غير صالح';
  if(!isPlainObject(c.carriers)||!Object.keys(c.carriers).length)
    return 'الكتالوج ناقص: carriers غير موجودة — غالبًا اللصق اتقطع، انسخ الملف كله وحاول تاني';
  for(const k of CARRIER_KEYS){
    const car=c.carriers[k];
    if(!isPlainObject(car))return 'الكتالوج ناقص: شركة '+k+' غير موجودة — غالبًا اللصق اتقطع';
    if(!Array.isArray(car.bundles)||!car.bundles.length)
      return 'الكتالوج ناقص: باقات '+k+' فاضية — غالبًا اللصق اتقطع، انسخ الملف كله وحاول تاني';
    for(const bun of car.bundles){
      if(!isPlainObject(bun)||typeof bun.name!=='string'||!bun.name.trim()||
         typeof bun.price!=='number'||!Number.isFinite(bun.price)||bun.price<=0)
        return 'الكتالوج فيه باقة مشوهة في '+k+' (اسم/سعر غير صالح)';
    }
  }
  return null;
}
// رقم موبايل مصري غريب في أي نص بالكتالوج (إعدادات/إعلان/عرض/باقة) ممنوع:
// رقم دعم وتحويل JO Data الرسمي 01122164070، فلا لصق كتالوج يحوّل العميل لرقم آخر.
function strangePhoneInCatalog(value,depth){
  if((depth||0)>12)return false;
  if(typeof value==='string'){
    const cleaned=value.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[\s\-()]/g,'');
    const matches=cleaned.match(/(?:\+20|0020)?01[0125]\d{8}/g)||[];
    return matches.some(m=>m.replace(/^\+20/,'0').replace(/^0020/,'0')!=='01122164070');
  }
  if(Array.isArray(value))return value.some(v=>strangePhoneInCatalog(v,(depth||0)+1));
  if(isPlainObject(value))return Object.values(value).some(v=>strangePhoneInCatalog(v,(depth||0)+1));
  return false;
}
// ذكر إضافة/زيادة الـ2.5 جنيه ممنوع في أي نص كتالوج ظاهر للعميل (قرار محمد
// 2027-01-02: السعر النهائي بس، من غير ذكر الإضافة). نشر كتالوج قديم من
// اللوحة أو استعادته لا يرجّع الذكر للكتالوج العام والبوت. أسماء المنتجات
// الرسمية اللي فيها كلمة «إضافة» لوحدها (زي «إضافة Primo») مسموحة.
function feeMentionInCatalog(value,depth){
  if((depth||0)>12)return false;
  if(typeof value==='string'){
    const cleaned=value
      .replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/٫/g,'.');
    return /(?:إضافة|اضافة|زيادة)\s*2\.5|عليها\s+(?:إضافة|اضافة)|(?:إضافة|اضافة)\s+معلنة/.test(cleaned);
  }
  if(Array.isArray(value))return value.some(v=>feeMentionInCatalog(v,(depth||0)+1));
  if(isPlainObject(value))return Object.values(value).some(v=>feeMentionInCatalog(v,(depth||0)+1));
  return false;
}
const HIDDEN_PRICE_KEY=/(sale|offer|final|special|discounted|new|old|after|before)[a-z]*price|price[a-z]*(sale|offer|final|special|discount|after|before)/i;
const BUNDLE_CODE_KEY=/^(code|ussd|dial.*|activation(?!steps$).*)$/i;
// فحص كامل قبل نشر كتالوج من اللوحة: يرفض الشبه فارغ والأسعار غير الرقمية والحقول الناقصة.
function catalogPublishError(c){
  const basic=catalogBasicError(c);
  if(basic)return basic;
  if(hasDangerousKey(c))return 'الكتالوج فيه مفاتيح غير مسموحة';
  if(strangePhoneInCatalog(c))
    return 'الكتالوج فيه رقم موبايل غير رقم دعم وتحويل JO Data الرسمي 01122164070';
  if(feeMentionInCatalog(c))
    return 'الكتالوج فيه ذكر إضافة/زيادة 2.5 جنيه: العميل يشوف السعر النهائي بس من غير ذكر الإضافة';
  // قوائم سماح صارمة: أي حقل غريب بأي اسم بديل (final_price/promoCode/coupon...)
  // يُرفض، فلا سعر مخفي ولا كود مخفي يتسرب في الكتالوج العام بأي صياغة.
  const TOP_KEYS=['announcement','discountPercent','note','updatedAt','version','carriers','settings'];
  for(const f of Object.keys(c))
    if(!TOP_KEYS.includes(f))return 'حقل غير مسموح في الكتالوج: '+f;
  const SETTINGS_KEYS=['shopName','walletType','walletNumber','whatsappNumber','announcement','welcomeBonusCoins','bundleDiscountPercent','discountPercent','appLink'];
  if(isPlainObject(c.settings))
    for(const f of Object.keys(c.settings))
      if(!SETTINGS_KEYS.includes(f))return 'حقل غير مسموح في settings: '+f;
  const CARRIER_KEYS_ALLOWED=['name','bundles','offers','freeCodes'];
  const BUNDLE_KEYS=['id','name','price','validity','details','section','activationCode','activationSteps','needsConfirmation'];
  const OFFER_KEYS=['title','status','details','code','steps'];
  for(const k of CARRIER_KEYS){
    const car=c.carriers[k];
    for(const f of Object.keys(car))
      if(!CARRIER_KEYS_ALLOWED.includes(f))return 'حقل غير مسموح في شركة '+k+': '+f;
    for(const bun of car.bundles)
      for(const f of Object.keys(bun))
        if(!BUNDLE_KEYS.includes(f))return 'حقل غير مسموح في باقة «'+bun.name+'» في '+k+': '+f;
    for(const field of ['offers','freeCodes'])
      if(Array.isArray(car[field]))
        for(const item of car[field])
          if(isPlainObject(item))
            for(const f of Object.keys(item))
              if(!OFFER_KEYS.includes(f))return 'حقل غير مسموح في '+field+' في '+k+': '+f;
  }
  for(const [f,v] of Object.entries(c))
    if(/discount/i.test(f)&&Number(v)!==0)
      return f+' لازم يكون 0: سعر بيع واحد من غير خصم';
  const carrierKeys=Object.keys(c.carriers);
  if(carrierKeys.length!==CARRIER_KEYS.length||carrierKeys.some(k=>!CARRIER_KEYS.includes(k)))
    return 'الكتالوج لازم يحتوي الشركات الأربع فقط: '+CARRIER_KEYS.join(', ');
  // سعر بيع واحد بصفر خصم دائمًا (قرار محمد): أي discountPercent غير صفر يُرفض،
  // حتى لا يصل العميل سعر مخفض لا يغطيه هامش الموزع.
  if(c.discountPercent!==undefined&&c.discountPercent!==0)
    return 'discountPercent لازم يكون 0: سعر بيع واحد من غير خصم';
  // إعدادات الكتالوج يقدر التطبيق يقرأها (رقم واتساب/تحويل/خصم/هدية ترحيبية):
  // لا لصق كتالوج من مصدر غلط يغيّر رقم الدعم/التحويل عن رقم محمد أو يعمل خصمًا.
  if(c.settings!==undefined){
    if(!isPlainObject(c.settings))return 'settings لازم يكون كائنًا';
    const st=c.settings;
    for(const f of ['discountPercent','bundleDiscountPercent']){
      if(st[f]!==undefined&&Number(st[f])!==0)
        return 'settings.'+f+' لازم يكون 0: سعر بيع واحد من غير خصم';
    }
    for(const f of ['whatsappNumber','walletNumber']){
      if(st[f]!==undefined&&String(st[f]).replace(/[\s\-()]/g,'').replace(/^\+20/,'0').replace(/^0020/,'0')!=='01122164070')
        return 'settings.'+f+' لازم يكون رقم دعم وتحويل JO Data الرسمي 01122164070';
    }
    if(st.welcomeBonusCoins!==undefined&&Number(st.welcomeBonusCoins)!==WELCOME_GIFT_COINS)
      return 'settings.welcomeBonusCoins لازم يكون '+WELCOME_GIFT_COINS+' زي السيرفر';
    if(st.appLink!==undefined&&st.appLink!==''&&!validHttpsUrl(st.appLink))
      return 'settings.appLink لازم يكون رابط https صحيحًا أو فاضيًا';
    for(const [f,v] of Object.entries(st)){
      if(/discount/i.test(f)&&Number(v)!==0)
        return 'settings.'+f+' لازم يكون 0: سعر بيع واحد من غير خصم';
      if(typeof v==='string'&&v.length>1000)return 'settings.'+f+' طويل جدًا';
      if(v&&typeof v==='object')return 'settings.'+f+' لازم يكون قيمة بسيطة';
    }
  }
  for(const field of ['announcement','note']){
    if(c[field]!==undefined&&(typeof c[field]!=='string'||c[field].length>1000))
      return field+' لازم يكون نصًا لا يزيد عن 1000 حرف';
  }
  let total=0;
  for(const k of CARRIER_KEYS){
    const car=c.carriers[k];
    if(typeof car.name!=='string'||!car.name.trim()||car.name.length>60)
      return 'اسم شركة '+k+' ناقص أو غير صالح';
    if(car.bundles.length<CATALOG_MIN_PER_CARRIER)
      return 'باقات '+k+' قليلة جدًا ('+car.bundles.length+') — غالبًا اللصق اتقطع';
    total+=car.bundles.length;
    const seenNames=new Set();const seenIds=new Set();
    for(const bun of car.bundles){
      if(!isPlainObject(bun))return 'باقة غير صالحة في '+k;
      if(typeof bun.name!=='string'||!bun.name.trim()||bun.name.length>200)
        return 'اسم باقة ناقص أو طويل جدًا في '+k;
      const nameKey=bun.name.trim();
      if(seenNames.has(nameKey))return 'اسم باقة مكرر في '+k+': '+nameKey;
      seenNames.add(nameKey);
      if(bun.id!==undefined){const idKey=String(bun.id);if(seenIds.has(idKey))return 'id باقة مكرر في '+k+': '+idKey;seenIds.add(idKey);}
      if(typeof bun.price!=='number'||!Number.isFinite(bun.price)||bun.price<=0||bun.price>100000)
        return 'سعر باقة «'+nameKey+'» في '+k+' لازم يكون رقمًا موجبًا';
      // الأسعار دقيقة بالقرش (قرار محمد): السعر بقرشين عشريين كحد أقصى،
      // والدفع بالكوينز (20 = 1 جنيه) يتقرب لأعلى لعدد كوينز صحيح.
      if(Math.abs(bun.price*100-Math.round(bun.price*100))>1e-6)
        return 'سعر باقة «'+nameKey+'» في '+k+' لازم يكون دقيقًا بالقرش (خانتين عشريتين كحد أقصى)، زي 52.56 — السعر الحالي '+bun.price+' مش مقبول';
      for(const field of ['validity','details','section','activationCode','activationSteps']){
        if(bun[field]!==undefined&&(typeof bun[field]!=='string'||bun[field].length>2000))
          return 'حقل '+field+' في باقة «'+nameKey+'» لازم يكون نصًا';
      }
      // الباقات المدفوعة بلا أكواد تفعيل: JO Data يشحن للعميل، والأكواد مكانها
      // offers/freeCodes فقط. الكتالوج عام (/api/catalog) فأي كود هنا يتسرب للجميع.
      for(const [f,v] of Object.entries(bun)){
        if(/discount/i.test(f)&&Number(v)!==0)
          return 'باقة «'+nameKey+'» فيها '+f+': سعر بيع واحد من غير خصم';
        if(HIDDEN_PRICE_KEY.test(f))
          return 'باقة «'+nameKey+'» فيها حقل سعر بديل '+f+': سعر بيع واحد من غير خصم';
        if(BUNDLE_CODE_KEY.test(f)&&typeof v==='string'&&v.trim())
          return 'باقة «'+nameKey+'» فيها '+f+': الأكواد في العروض والأكواد المجانية بس، مش في الباقات المدفوعة';
      }
      if(typeof bun.activationCode==='string'&&bun.activationCode.trim())
        return 'باقة «'+nameKey+'» فيها activationCode: الأكواد في العروض والأكواد المجانية بس، مش في الباقات المدفوعة';
      for(const [field,value] of Object.entries(bun)){
        if(typeof value==='string'&&value.length>2000)
          return 'حقل '+field+' في باقة «'+nameKey+'» طويل جدًا';
        if(value&&typeof value==='object')
          return 'حقل '+field+' في باقة «'+nameKey+'» لازم يكون قيمة بسيطة';
      }
      if(bun.needsConfirmation!==undefined&&typeof bun.needsConfirmation!=='boolean')
        return 'needsConfirmation في باقة «'+nameKey+'» لازم يكون true/false';
    }
    for(const field of ['offers','freeCodes']){
      if(car[field]!==undefined&&!Array.isArray(car[field]))
        return field+' في '+k+' لازم تكون قائمة';
      if(Array.isArray(car[field])){
        if(car[field].length>100)return field+' في '+k+' عناصرها كتير جدًا (الحد 100)';
        for(const item of car[field]){
          if(typeof item==='string'){
            if(item.length>6000)return field+' في '+k+' فيها نص طويل جدًا';
          }else if(isPlainObject(item)){
            for(const [f,v] of Object.entries(item)){
              if(typeof v==='string'&&v.length>6000)
                return field+' في '+k+' حقل '+f+' طويل جدًا';
              if(v&&typeof v==='object')
                return field+' في '+k+' حقل '+f+' لازم يكون قيمة بسيطة';
            }
          }else return field+' في '+k+' فيها عناصر غير صالحة';
        }
      }
    }
  }
  if(total<CATALOG_MIN_TOTAL_BUNDLES)
    return 'الكتالوج شبه فارغ: '+total+' باقة فقط (الحد الأدنى '+CATALOG_MIN_TOTAL_BUNDLES+') — غالبًا اللصق اتقطع';
  if(total>CATALOG_MAX_TOTAL_BUNDLES)
    return 'الكتالوج ضخم جدًا: '+total+' باقة (الحد الأقصى '+CATALOG_MAX_TOTAL_BUNDLES+') — غالبًا لصق غلط';
  for(const k of CARRIER_KEYS)
    if(c.carriers[k].bundles.length>CATALOG_MAX_PER_CARRIER)
      return 'باقات '+k+' كتير جدًا ('+c.carriers[k].bundles.length+'، الحد الأقصى '+CATALOG_MAX_PER_CARRIER+')';
  return null;
}
function emptyCatalog(){
  const carriers={};
  for(const k of CARRIER_KEYS)carriers[k]={name:k,bundles:[],offers:[],freeCodes:[]};
  return {version:0,carriers};
}
function freshDb(catalog){
  return {catalog:catalog||emptyCatalog(),accounts:Object.create(null),orders:[],redemptions:[],
    presence:{},activityTransactions:Object.create(null),idempotency:Object.create(null),
    welcomeGiftDevices:Object.create(null),phoneOtps:Object.create(null),phoneVerificationRequests:Object.create(null),telegramVerifications:Object.create(null),telegramLinks:Object.create(null),telegramBotUsers:Object.create(null),telegramBotCounterStartedAt:0,pendingRegistrations:Object.create(null),paidOrderConfirmations:Object.create(null),paymentConfirmations:Object.create(null),ownerSettings:{autoApprovalEnabled:true},autoApprovalAudit:[],catalogBackup:null,ownerTelegram:null,ownerTelegramGeneration:0,ownerTelegramLinkRequests:Object.create(null),
    appUpdate:{latestVersionCode:0,latestVersionName:'',downloadUrl:''}};
}
function tryLoadJsonFile(file){
  try{
    const raw=fs.readFileSync(file,'utf8');
    const obj=JSON.parse(raw);
    if(!isPlainObject(obj))return {error:new Error('not a JSON object')};
    // ملف النسخة الاحتياطية المنزّل مغلف {format:'jo-data-backup',data:{...}}:
    // لو اتحط مكانه مباشرة وقت الاستعادة نفك التغليف بعد التحقق من البصمة،
    // بدل ما يبدأ السيرفر فاضيًا ويمسح البيانات ظنًا إن الاستعادة نجحت.
    if(obj.format==='jo-data-backup'){
      if(!isPlainObject(obj.data))return {error:new Error('backup file without data')};
      const sha=crypto.createHash('sha256').update(JSON.stringify(obj.data)).digest('hex');
      if(typeof obj.dataSha256!=='string'||sha!==obj.dataSha256)
        return {error:new Error('backup file fingerprint mismatch')};
      console.error('NOTICE: restoring from wrapped jo-data-backup file (data unwrapped after fingerprint check)');
      return {obj:obj.data,raw};
    }
    return {obj,raw};
  }catch(e){
    return {error:e,missing:e&&e.code==='ENOENT'};
  }
}
function quarantineFile(file,label){
  try{
    if(!fs.existsSync(file))return null;
    const stamp=new Date().toISOString().replace(/[:.]/g,'-');
    const dest=file+'.corrupt-'+stamp+'-'+crypto.randomBytes(3).toString('hex');
    fs.renameSync(file,dest);
    console.error('CRITICAL: corrupt '+label+' quarantined to '+dest+' (not overwritten, not deleted)');
    return dest;
  }catch(e){
    console.error('CRITICAL: could not quarantine corrupt '+label+' '+file+':',e);
    return null;
  }
}
// تحميل البيانات: التالف لا يمسح السليم أبدًا.
// main سليم -> نستخدمه. main تالف و.bak سليم -> نعزل التالف ونرجع من .bak.
// الاتنين تالفين -> نعزل الاتنين بأسماء مؤرخة ونبدأ فاضيًا بتحذير صريح (الملفات محفوظة للاسترجاع اليدوي).
let seedCatalog=null;
try{
  const parsedSeed=JSON.parse(fs.readFileSync(CATALOG_SEED_FILE,'utf8'));
  if(!catalogBasicError(parsedSeed))seedCatalog=parsedSeed;
  else console.error('WARNING: catalog seed invalid:',catalogBasicError(parsedSeed));
}catch(e){console.error('WARNING: catalog seed unreadable ('+CATALOG_SEED_FILE+'):',e.message);}
(function loadDb(){
  const main=tryLoadJsonFile(DB_FILE);
  if(main.obj){db=main.obj;return;}
  const bak=tryLoadJsonFile(DB_BAK_FILE);
  if(bak.obj){
    if(!main.missing)quarantineFile(DB_FILE,'data file');
    db=bak.obj;
    storageStatus='recovered-from-backup';
    console.error('CRITICAL: main data file '+(main.missing?'missing':'corrupt')+'; recovered from backup '+DB_BAK_FILE);
    return;
  }
  if(main.missing&&bak.missing){db=freshDb(seedCatalog);return;}
  // موجود لكن تالف (واحد أو الاتنين): عزل ثم بداية نظيفة، ولا كتابة فوق التالف نفسه.
  quarantineFile(DB_FILE,'data file');
  quarantineFile(DB_BAK_FILE,'backup data file');
  db=freshDb(seedCatalog);
  storageStatus='quarantined-corrupt-fresh';
  console.error('CRITICAL: data file and backup both unreadable; quarantined and starting fresh. Restore manually from the .corrupt-* files if needed.');
})();
db.accounts=nullProtoMap(db.accounts);
db.orders=Array.isArray(db.orders)?db.orders:[];
db.redemptions=Array.isArray(db.redemptions)?db.redemptions:[];
db.presence={};
db.activityTransactions=nullProtoMap(db.activityTransactions);
db.idempotency=nullProtoMap(db.idempotency);
db.welcomeGiftDevices=nullProtoMap(db.welcomeGiftDevices);
db.phoneOtps=nullProtoMap(db.phoneOtps);
db.phoneVerificationRequests=nullProtoMap(db.phoneVerificationRequests);
db.telegramVerifications=nullProtoMap(db.telegramVerifications);
db.telegramLinks=nullProtoMap(db.telegramLinks);
db.telegramBotUsers=nullProtoMap(db.telegramBotUsers);
if(!Number.isFinite(Number(db.telegramBotCounterStartedAt))||Number(db.telegramBotCounterStartedAt)<0)db.telegramBotCounterStartedAt=0;
db.pendingRegistrations=nullProtoMap(db.pendingRegistrations);
db.paidOrderConfirmations=nullProtoMap(db.paidOrderConfirmations);
db.paymentConfirmations=nullProtoMap(db.paymentConfirmations);
if(!isPlainObject(db.ownerTelegram))db.ownerTelegram=null;
if(!Number.isSafeInteger(Number(db.ownerTelegramGeneration))||Number(db.ownerTelegramGeneration)<0)db.ownerTelegramGeneration=0;
db.ownerTelegramLinkRequests=nullProtoMap(db.ownerTelegramLinkRequests);
if(!isPlainObject(db.ownerSettings))db.ownerSettings={autoApprovalEnabled:true};
if(typeof db.ownerSettings.autoApprovalEnabled!=='boolean')db.ownerSettings.autoApprovalEnabled=true;
db.autoApprovalAudit=Array.isArray(db.autoApprovalAudit)?db.autoApprovalAudit:[];
if(!isPlainObject(db.catalogBackup)||!isPlainObject(db.catalogBackup.catalog))db.catalogBackup=null;
db.appUpdate=normalizeAppUpdate(db.appUpdate);
// بيانات مشوهة الشكل (JSON سليم لكن قيم null/نصوص مكان كائنات) لا توقّع السيرفر:
// نرمي العناصر غير الصالحة فقط ونصلح رقم الحساب من مفتاحه، والسليم يفضل زي ما هو.
(function sanitizeDbShape(){
  const cleanAccounts=Object.create(null);
  for(const [key,a] of Object.entries(db.accounts)){
    if(!isPlainObject(a))continue;
    const phone=normalizePhone(a.phone)||normalizePhone(key);
    if(!phone)continue;
    a.phone=phone;cleanAccounts[phone]=a;
  }
  db.accounts=cleanAccounts;
  const cleanList=(list,isRedemption)=>{
    // كود مكرر مخزّن (تلف/استرجاع مدموج) يخلي التتبع والدفع والحالة
    // غامضين بين طلبين: نحتفظ بالأول ونشيل المكرر بس.
    const seenIds=new Set();
    return list.filter(o=>{
    if(!isPlainObject(o)||typeof o.id!=='string'||!o.id||!normalizePhone(o.phone))return false;
    if(seenIds.has(o.id))return false;
    seenIds.add(o.id);
    o.phone=normalizePhone(o.phone);
    const allowedStatuses=isRedemption?['pending','approved','done','rejected','cancelled']
      :['pending','confirmed','done','cancelled','rejected'];
    if(!allowedStatuses.includes(o.status))o.status='pending';
    // تاريخ تالف مخزّن لا يوقّع الاستبدال/التتبع (cairoDay على تاريخ غير صالح يرمي):
    // يتحسب من دلوقتي، فالمعلق يفضل محسوبًا في حد اليوم بدل ما يفلت منه.
    if(!Number.isFinite(Date.parse(o.createdAt||'')))o.createdAt=new Date().toISOString();
    if(o.updatedAt!==undefined&&!Number.isFinite(Date.parse(o.updatedAt||'')))o.updatedAt=o.createdAt;
    if(isRedemption){
      o.coins=Math.max(0,Math.floor(Number(o.coins)||0));
      o.egp=o.coins/20;
    }else{
      o.coinsHeld=Math.max(0,Math.floor(Number(o.coinsHeld)||0));
      o.coinsHeldPurchased=Math.max(0,Math.min(o.coinsHeld,Math.floor(Number(o.coinsHeldPurchased)||0)));
      o.coinsHeldEarned=o.coinsHeld-o.coinsHeldPurchased;
      if(typeof o.price!=='number'||!Number.isFinite(o.price))o.price=Number(o.price)||0;
    }
    return true;
    });
  };
  db.orders=cleanList(db.orders,false);
  db.redemptions=cleanList(db.redemptions,true);
  for(const field of ['activityTransactions','idempotency','welcomeGiftDevices','phoneOtps','phoneVerificationRequests','pendingRegistrations','paidOrderConfirmations','paymentConfirmations']){
    const clean=Object.create(null);
    for(const [k,v] of Object.entries(db[field]))if(isPlainObject(v))clean[k]=v;
    db[field]=clean;
  }
  {
    const cleanPaid=Object.create(null);
    for(const [key,v] of Object.entries(db.paidOrderConfirmations)){
      const phone=normalizePhone(v&&v.phone)||normalizePhone(key);
      if(phone)cleanPaid[phone]={phone,orderId:typeof v.orderId==='string'?v.orderId.slice(0,64):'',
        confirmedAt:typeof v.confirmedAt==='string'?v.confirmedAt:''};
    }
    db.paidOrderConfirmations=cleanPaid;
  }
  {
    const cleanPayments=Object.create(null);
    for(const [key,v] of Object.entries(db.paymentConfirmations)){
      if(!/^[A-Za-z0-9._:-]{8,128}$/.test(key)||!isPlainObject(v)||typeof v.orderId!=='string'||!v.orderId)continue;
      cleanPayments[key]={eventId:key,orderId:v.orderId.slice(0,64),
        amountPiasters:Math.max(0,Math.floor(Number(v.amountPiasters)||0)),currency:'EGP',
        provider:typeof v.provider==='string'?v.provider.slice(0,40):'',
        confirmedAt:typeof v.confirmedAt==='string'?v.confirmedAt:'',
        autoApproved:v.autoApproved===true};
    }
    db.paymentConfirmations=cleanPayments;
    db.autoApprovalAudit=db.autoApprovalAudit.filter(v=>isPlainObject(v)&&typeof v.orderId==='string'&&v.orderId)
      .slice(-500).map(v=>({at:typeof v.at==='string'?v.at:'',orderId:v.orderId.slice(0,64),
        orderType:typeof v.orderType==='string'?v.orderType.slice(0,40):'order',
        reason:typeof v.reason==='string'?v.reason.slice(0,80):'',
        source:typeof v.source==='string'?v.source.slice(0,40):''}));
  }
  for(const o of db.orders){
    const payer=normalizePhone(o.payerPhone)||normalizePhone(o.accountPhone)||'';
    if(payer)o.payerPhone=payer;else delete o.payerPhone;
    if(typeof o.giftName!=='string')o.giftName='';
    if(typeof o.giftMessage!=='string')o.giftMessage='';
    o.giftName=o.giftName.slice(0,80);o.giftMessage=o.giftMessage.slice(0,300);
    o.gift=o.gift===true||(!!o.payerPhone&&o.payerPhone!==o.phone);
    if(o.gift)o.referralCode='';
  }
  // اسم صاحب الرقم لكل حساب: اسم شكله رقم تليفون يتشال، والحساب القديم
  // اللي اسمه ناقص يكمل من أحدث طلب لنفس الرقم من نفس جهازه (مش هدية)،
  // عشان كل رقم يظهر باسمه الحقيقي المسجل في لوحة المالك.
  for(const a of Object.values(db.accounts)){
    a.name=cleanAccountName(a.name)||nameFromOwnOrders(a.phone,a.deviceId);
  }
  for(const v of Object.values(db.pendingRegistrations)){
    if(isPlainObject(v))v.name=cleanAccountName(v.name);
  }
  // أكواد إثبات محفوظة: هاش فقط وصلاحية قصيرة. أي شكل غريب/منتهي يتشال،
  // وسجل الإرسال اليومي يفضل عشان حد التكلفة ما يتصفرش بإعادة التشغيل.
  {
    const now=Date.now(),today=cairoDay();
    for(const [key,v] of Object.entries(db.phoneOtps)){
      const phone=normalizePhone(key);
      if(!phone||!isPlainObject(v)){delete db.phoneOtps[key];continue;}
      const sends=Array.isArray(v.sends)?v.sends.filter(t=>Number.isFinite(Number(t))&&now-Number(t)<24*60*60*1000).slice(-10):[];
      const validHash=typeof v.codeHash==='string'&&/^[a-f0-9]{64}$/.test(v.codeHash);
      const expiresAt=Number(v.expiresAt)||0;
      if(!validHash||expiresAt<=now||typeof v.deviceId!=='string'||!v.deviceId){
        if(sends.length)db.phoneOtps[phone]={sends,sendDay:today};
        else delete db.phoneOtps[key];
        continue;
      }
      db.phoneOtps[phone]={codeHash:v.codeHash,deviceId:String(v.deviceId).slice(0,128),
        expiresAt,attempts:Math.max(0,Math.min(WHATSAPP_OTP_MAX_ATTEMPTS,Math.floor(Number(v.attempts)||0))),
        lastSentAt:Number(v.lastSentAt)||0,sends,sendDay:today};
      if(key!==phone)delete db.phoneOtps[key];
    }
  }
  // طلبات الإثبات المجاني: كود قصير العمر مربوط بالرقم والجهاز، وأي
  // شكل غريب أو منتهي يتشال. المفتاح رقم|جهاز عشان طلب من جهاز تاني
  // ما يمسحش كود صاحب الرقم ولا يستهلك حد يومه. المفتاح القديم (رقم بس)
  // يفضل مقروء ويتحول للمفتاح الجديد.
  {
    const now=Date.now();
    for(const [key,v] of Object.entries(db.phoneVerificationRequests)){
      const phone=normalizePhone(v&&v.phone)||normalizePhone(String(key).split('|')[0]);
      const deviceId=v&&typeof v.deviceId==='string'?validDeviceId(v.deviceId):'';
      if(!phone||!isPlainObject(v)||!deviceId){delete db.phoneVerificationRequests[key];continue;}
      const requests=Array.isArray(v.requests)?v.requests.filter(t=>Number.isFinite(Number(t))&&now-Number(t)<24*60*60*1000).slice(-10):[];
      const validCode=typeof v.code==='string'&&/^\d{6}$/.test(v.code);
      const expiresAt=Number(v.expiresAt)||0;
      const newKey=phone+'|'+deviceId;
      if(!validCode||expiresAt<=now){
        if(requests.length)db.phoneVerificationRequests[newKey]={phone,deviceId,requests};
        else delete db.phoneVerificationRequests[newKey];
      }else{
        db.phoneVerificationRequests[newKey]={phone,code:v.code,deviceId:deviceId.slice(0,128),
          createdAt:Number(v.createdAt)||now,expiresAt,requests};
      }
      if(key!==newKey)delete db.phoneVerificationRequests[key];
    }
    // تسجيلات معلقة (إثبات قبل الربط): لا تحجز الرقم ولا الجهاز، وتنتهي
    // بعد أسبوع. أي شكل غريب يتشال، والحسابات الحالية ما بتتلمسش.
    for(const [key,v] of Object.entries(db.pendingRegistrations)){
      const phone=normalizePhone(v&&v.phone)||normalizePhone(String(key).split('|')[0]);
      const deviceId=v&&typeof v.deviceId==='string'?validDeviceId(v.deviceId):'';
      const expiresAt=Number(v&&v.expiresAt)||0;
      if(!phone||!deviceId||!isPlainObject(v)||expiresAt<=now){delete db.pendingRegistrations[key];continue;}
      const newKey=phone+'|'+deviceId;
      db.pendingRegistrations[newKey]={phone,deviceId:deviceId.slice(0,128),
        name:cleanAccountName(v.name),
        ref:typeof v.ref==='string'?v.ref.trim().toUpperCase().slice(0,40):'',
        existingAccount:v.existingAccount===true,
        createdAt:Number(v.createdAt)||now,expiresAt};
      if(key!==newKey)delete db.pendingRegistrations[key];
    }
  }
  // روابط إثبات تيليجرام: هاش فقط وصلاحية قصيرة مربوطة بالرقم والجهاز.
  // أي شكل غريب أو منتهي يتشال، وسجل الطلبات اليومي يفضل لحد اليوم.
  {
    const now=Date.now();
    for(const [key,v] of Object.entries(db.telegramVerifications)){
      const phone=normalizePhone(v&&v.phone);
      const deviceId=v&&typeof v.deviceId==='string'?validDeviceId(v.deviceId):'';
      if(!phone||!isPlainObject(v)||!deviceId||!/^[a-f0-9]{64}$/.test(key)){delete db.telegramVerifications[key];continue;}
      const requests=Array.isArray(v.requests)?v.requests.filter(t=>Number.isFinite(Number(t))&&now-Number(t)<24*60*60*1000).slice(-10):[];
      const expiresAt=Number(v.expiresAt)||0;
      if(expiresAt<=now||v.used===true){
        if(requests.length)db.telegramVerifications[key]={phone,deviceId,requests,expired:true};
        else delete db.telegramVerifications[key];
        continue;
      }
      db.telegramVerifications[key]={phone,deviceId:deviceId.slice(0,128),
        createdAt:Number(v.createdAt)||now,expiresAt,requests,
        telegramUserId:Number.isSafeInteger(Number(v.telegramUserId))?Number(v.telegramUserId):0,
        telegramChatId:Number.isSafeInteger(Number(v.telegramChatId))?Number(v.telegramChatId):0};
    }
  }
  // روابط تيليجرام الدائمة للإشعارات: معرفات مشفرة فقط، وأي شكل غريب يتشال.
  for(const [key,v] of Object.entries(db.telegramLinks)){
    const phone=normalizePhone(key);
    if(!phone||phone!==key||!isPlainObject(v)||v.v!==1||!/^[a-f0-9]{64}$/.test(String(v.deviceHash||''))||
       typeof v.cipher!=='string'||v.cipher.length<40||v.cipher.length>500){delete db.telegramLinks[key];continue;}
    db.telegramLinks[key]={v:1,deviceHash:v.deviceHash,cipher:v.cipher,
      linkedAt:Number(v.linkedAt)||Date.now(),updatedAt:Number(v.updatedAt)||Number(v.linkedAt)||Date.now()};
  }
  for(const item of [...db.orders,...db.redemptions]){
    if(!isPlainObject(item.telegramNotified)){delete item.telegramNotified;continue;}
    const clean={};
    for(const [st,at] of Object.entries(item.telegramNotified))
      if(['pending','confirmed','approved','done','rejected','cancelled'].includes(st)&&Number.isFinite(Number(at)))clean[st]=Number(at);
    if(Object.keys(clean).length)item.telegramNotified=clean;else delete item.telegramNotified;
  }
  // ربط تيليجرام المالك: معرفات مشفرة فقط، وأي شكل غريب يتشال فيبقى غير مربوط.
  if(db.ownerTelegram!==null){
    const v=db.ownerTelegram;
    if(!isPlainObject(v)||v.v!==1||typeof v.cipher!=='string'||v.cipher.length<40||v.cipher.length>600)
      db.ownerTelegram=null;
    else db.ownerTelegram={v:1,cipher:v.cipher,generation:Math.max(1,Math.floor(Number(v.generation)||1)),
      linkedAt:Number(v.linkedAt)||Date.now(),updatedAt:Number(v.updatedAt)||Number(v.linkedAt)||Date.now()};
  }
  {
    const now=Date.now();
    for(const [key,v] of Object.entries(db.ownerTelegramLinkRequests)){
      if(!/^[a-f0-9]{64}$/.test(key)||!isPlainObject(v)||!(Number(v.expiresAt)>now)){
        delete db.ownerTelegramLinkRequests[key];continue;}
      db.ownerTelegramLinkRequests[key]={createdAt:Number(v.createdAt)||now,expiresAt:Number(v.expiresAt),
        telegramUserId:Number.isSafeInteger(Number(v.telegramUserId))?Number(v.telegramUserId):0,
        telegramChatId:Number.isSafeInteger(Number(v.telegramChatId))?Number(v.telegramChatId):0};
    }
  }
  for(const o of db.orders){
    if(o.ownerTelegramAlert!==undefined){
      const v=o.ownerTelegramAlert;
      if(!isPlainObject(v))delete o.ownerTelegramAlert;
      else o.ownerTelegramAlert={
        attempts:Math.max(0,Math.min(1000,Math.floor(Number(v.attempts)||0))),
        lastAttemptAt:Number(v.lastAttemptAt)||0,
        sentAt:Number(v.sentAt)||0,
        messageId:Number.isSafeInteger(Number(v.messageId))?Number(v.messageId):0,
        ownerKey:typeof v.ownerKey==='string'&&/^[a-f0-9]{24}$/.test(v.ownerKey)?v.ownerKey:''};
    }
    if(o.ownerDecisionVia!==undefined&&!['telegram','panel'].includes(o.ownerDecisionVia))delete o.ownerDecisionVia;
    if(o.ownerDecisionAt!==undefined&&!Number.isFinite(Date.parse(o.ownerDecisionAt||'')))delete o.ownerDecisionAt;
  }
  // عدّاد مستخدمي بوت تيليجرام: هاش المعرف بس، من غير اسم أو رقم أو
  // معرف خام. العدّ يبدأ من أول تشغيل للميزة لأن تيليجرام ما بيديش
  // إجمالي المستخدمين القدام. أي شكل غريب يتشال والسليم يفضل.
  {
    const now=Date.now();
    for(const [key,v] of Object.entries(db.telegramBotUsers)){
      if(!/^[a-f0-9]{64}$/.test(key)||!isPlainObject(v)){delete db.telegramBotUsers[key];continue;}
      const firstSeenAt=Number(v.firstSeenAt)||0;
      const lastSeenAt=Number(v.lastSeenAt)||0;
      if(!firstSeenAt||!lastSeenAt||firstSeenAt>now+86400000||lastSeenAt<firstSeenAt){delete db.telegramBotUsers[key];continue;}
      db.telegramBotUsers[key]={firstSeenAt,lastSeenAt:Math.min(lastSeenAt,now+86400000),
        interactions:Math.max(1,Math.min(1000000000,Math.floor(Number(v.interactions)||1)))};
    }
    if(!db.telegramBotCounterStartedAt){
      const firsts=Object.values(db.telegramBotUsers).map(v=>v.firstSeenAt);
      db.telegramBotCounterStartedAt=firsts.length?Math.min(...firsts):now;
    }
  }
  // إعدادات كتالوج محفوظة من قبل قفل الإعدادات: نشيل أي تحويل/خصم مخالف بدل ما يفضل شغال.
  if(isPlainObject(db.catalog)&&isPlainObject(db.catalog.settings)){
    const st=db.catalog.settings;
    for(const f of ['whatsappNumber','walletNumber'])
      if(st[f]!==undefined&&String(st[f]).replace(/[\s\-()]/g,'').replace(/^\+20/,'0').replace(/^0020/,'0')!=='01122164070')delete st[f];
    for(const f of ['discountPercent','bundleDiscountPercent'])
      if(st[f]!==undefined&&Number(st[f])!==0)st[f]=0;
    if(st.welcomeBonusCoins!==undefined&&Number(st.welcomeBonusCoins)!==WELCOME_GIFT_COINS)delete st.welcomeBonusCoins;
  }
  if(isPlainObject(db.catalog)&&db.catalog.discountPercent!==undefined&&db.catalog.discountPercent!==0)
    db.catalog.discountPercent=0;
  if(isPlainObject(db.catalog)){
    // تنضيف أي حقول غريبة محفوظة من قبل قوائم السماح (سعر/كود مخفي بأي اسم بديل)،
    // ونفس قواعد النشر على المخزّن: لا رقم غريب ولا شركة زيادة ولا رابط غير https
    // يفضل معروضًا للعملاء لمجرد إنه اتحفظ قبل ما القفل يتعمل.
    const TOP_KEYS=['announcement','discountPercent','note','updatedAt','version','carriers','settings'];
    for(const f of Object.keys(db.catalog))if(!TOP_KEYS.includes(f))delete db.catalog[f];
    if(typeof db.catalog.version!=='number'||!Number.isFinite(db.catalog.version))db.catalog.version=0;
    if(db.catalog.updatedAt!==undefined&&typeof db.catalog.updatedAt!=='string')delete db.catalog.updatedAt;
    for(const field of ['announcement','note']){
      if(db.catalog[field]!==undefined&&
         (typeof db.catalog[field]!=='string'||strangePhoneInCatalog(db.catalog[field])))
        db.catalog[field]='';
      else if(typeof db.catalog[field]==='string')db.catalog[field]=db.catalog[field].slice(0,1000);
    }
    if(isPlainObject(db.catalog.settings)){
      const SETTINGS_KEYS=['shopName','walletType','walletNumber','whatsappNumber','announcement','welcomeBonusCoins','bundleDiscountPercent','discountPercent','appLink'];
      const st=db.catalog.settings;
      for(const f of Object.keys(st)){
        if(!SETTINGS_KEYS.includes(f)){delete st[f];continue;}
        if(st[f]&&typeof st[f]==='object'){delete st[f];continue;}
        if(typeof st[f]==='string'&&strangePhoneInCatalog(st[f])){delete st[f];continue;}
        if(typeof st[f]==='string')st[f]=st[f].slice(0,1000);
      }
      if(st.appLink!==undefined&&st.appLink!==''&&!validHttpsUrl(st.appLink))delete st.appLink;
    }else if(db.catalog.settings!==undefined)delete db.catalog.settings;
    for(const f of Object.keys(db.catalog))
      if(/discount/i.test(f)&&Number(db.catalog[f])!==0)db.catalog[f]=0;
    if(isPlainObject(db.catalog.carriers)){
      for(const k of Object.keys(db.catalog.carriers))
        if(!CARRIER_KEYS.includes(k))delete db.catalog.carriers[k];
      for(const k of CARRIER_KEYS){
        const car=db.catalog.carriers[k];
        if(!isPlainObject(car))continue;
        for(const f of Object.keys(car))
          if(!['name','bundles','offers','freeCodes'].includes(f))delete car[f];
        if(typeof car.name!=='string'||!car.name.trim()||strangePhoneInCatalog(car.name))car.name=k;
        else car.name=car.name.slice(0,60);
        for(const field of ['offers','freeCodes']){
          if(car[field]!==undefined&&!Array.isArray(car[field])){car[field]=[];continue;}
          if(!Array.isArray(car[field]))continue;
          car[field]=car[field].slice(0,100).filter(item=>{
            if(typeof item==='string')return !strangePhoneInCatalog(item);
            if(!isPlainObject(item))return false;
            for(const f of Object.keys(item)){
              if(!['title','status','details','code','steps'].includes(f)){delete item[f];continue;}
              if(typeof item[f]!=='string'||strangePhoneInCatalog(item[f]))item[f]='';
              else item[f]=item[f].slice(0,6000);
            }
            return true;
          });
        }
        if(!Array.isArray(car.bundles))continue;
        const seenNames=new Set();
        car.bundles=car.bundles.filter(bun=>{
          if(!isPlainObject(bun))return true; // الشكل التالف يعالجه فحص الأساس بالرجوع للـseed
          if(typeof bun.price==='number'&&bun.price>100000)return false;
          if(typeof bun.name==='string'){
            if(strangePhoneInCatalog(bun.name))
              bun.name=bun.name.replace(/(?:\+20|0020)?01[0125][\d\s\-()]{8,}/g,'').trim();
            const nameKey=bun.name.trim();
            if(seenNames.has(nameKey))return false;
            seenNames.add(nameKey);
          }
          return true;
        });
        for(const bun of car.bundles){
          if(!isPlainObject(bun))continue;
          for(const f of Object.keys(bun)){
            if(!['id','name','price','validity','details','section','activationCode','activationSteps','needsConfirmation'].includes(f)){delete bun[f];continue;}
            if(/(sale|offer|final|special|discounted|new|old|after|before)[a-z]*price|price[a-z]*(sale|offer|final|special|discount|after|before)/i.test(f))delete bun[f];
            else if(/^(code|ussd|dial.*|activation(?!steps$).*)$/i.test(f)&&f!=='activationCode')delete bun[f];
            else if(/discount/i.test(f)&&Number(bun[f])!==0)delete bun[f];
          }
          if(bun.id!==undefined&&typeof bun.id!=='string'&&typeof bun.id!=='number')delete bun.id;
          for(const field of ['validity','details','section','activationSteps']){
            if(bun[field]===undefined)continue;
            if(typeof bun[field]!=='string'||strangePhoneInCatalog(bun[field]))bun[field]='';
            else bun[field]=bun[field].slice(0,2000);
          }
          if(bun.needsConfirmation!==undefined&&typeof bun.needsConfirmation!=='boolean')
            bun.needsConfirmation=!!bun.needsConfirmation;
          if(bun.activationCode!==undefined&&bun.activationCode!=='')bun.activationCode='';
        }
      }
    }
  }
})();
// لو المحفوظ ناقص أو نسخة seed أعلى، نستخدم seed الكامل
if(catalogBasicError(db.catalog)){
  if(seedCatalog){db.catalog=seedCatalog;console.log('Catalog restored from seed, version '+seedCatalog.version);}
  else db.catalog=emptyCatalog();
}else if(seedCatalog&&(seedCatalog.version||0)>(db.catalog.version||0)){
  db.catalogBackup={catalog:db.catalog,savedAt:new Date().toISOString(),reason:'seed-upgrade'};
  db.catalog=seedCatalog;
  console.log('Catalog restored from seed, version '+seedCatalog.version);
}
// تنضيف سجلات idempotency القديمة (أكتر من 30 يوم) حتى لا تكبر بلا نهاية
(function pruneIdempotency(){
  const cutoff=Date.now()-30*24*60*60*1000;
  for(const k of Object.keys(db.idempotency)){
    const at=Date.parse(db.idempotency[k]&&db.idempotency[k].createdAt||'');
    if(!Number.isFinite(at)||at<cutoff)delete db.idempotency[k];
  }
})();
// إعداد تحديث التطبيق: المالك يضبطه من اللوحة. الرابط https فقط، ومن غيره لا تنبيه للعميل.
function validHttpsUrl(value){
  const url=String(value||'').trim();
  if(!url||url.length>500||/[\s"'<>]/.test(url))return '';
  try{const u=new URL(url);return u.protocol==='https:'&&u.hostname?url:'';}catch(e){return '';}
}
function normalizeAppUpdate(v){
  const o=isPlainObject(v)?v:{};
  const code=Math.floor(Number(o.latestVersionCode)||0);
  const name=String(o.latestVersionName||'').trim().slice(0,20);
  return {latestVersionCode:code>0&&code<=1000000?code:0,
    latestVersionName:/^[0-9]+(\.[0-9]+){0,3}$/.test(name)?name:'',
    downloadUrl:validHttpsUrl(o.downloadUrl)};
}
function hostedAppUpdate(req){
  const reqHost=String((req&&req.headers&&req.headers.host)||'').trim().toLowerCase();
  const officialHost=reqHost==='jo-data-server-production.up.railway.app'||/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(reqHost);
  if(hostedApkFile()&&officialHost)
    return {latestVersionCode:HOSTED_APK_VERSION_CODE,latestVersionName:HOSTED_APK_VERSION_NAME,
      downloadUrl:'https://'+reqHost+'/download/jo-data.apk'};
  return null;
}
function publicAppUpdate(req){
  // النسخة المستضافة على دومين JO Data هي المصدر التلقائي الرسمي دائمًا.
  // أي إعداد يدوي قديم في البيانات لا يغطيها، حتى لا تفضل رسالة تحديث غلط
  // ظاهرة بعد ما العميل يثبت أحدث نسخة، وحتى لا يحتاج المالك ضبط اللوحة كل مرة.
  const hosted=hostedAppUpdate(req);
  if(hosted)return hosted;
  // احتياطي فقط لو ملف الـAPK المستضاف مفقود. رابط تجربة قديم على muse.ai
  // لا يُعلن للعملاء أبدًا لأنه كان يسبب رسالة تحديث لا تنتهي.
  const u=normalizeAppUpdate(db.appUpdate);
  let host='';try{host=new URL(u.downloadUrl).hostname;}catch(e){}
  if(u.latestVersionCode>0&&u.downloadUrl&&host!=='muse.ai')
    return {latestVersionCode:u.latestVersionCode,latestVersionName:u.latestVersionName,downloadUrl:u.downloadUrl};
  return {latestVersionCode:0,latestVersionName:'',downloadUrl:''};
}
function appUpdateSource(req){
  if(hostedAppUpdate(req))return 'hosted';
  const u=publicAppUpdate(req);
  return u.latestVersionCode>0&&u.downloadUrl?'manual-fallback':'none';
}
function cairoDay(d){return new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).format(d||new Date());}
function accountByRef(code){
  const wanted=String(code||'').trim().toUpperCase();
  if(!wanted)return null;
  return Object.values(db.accounts).find(a=>String(a.refCode||'').toUpperCase()===wanted)||null;
}
// كود إحالة جديد: أطول وعشوائي (10 حروف من أبجدية واضحة بلا 0/O/1/I) مع فحص تصادم.
// الأكواد القديمة القصيرة المخزنة تفضل شغالة لأن البحث دائمًا في الحسابات المخزنة.
function newRefCode(){
  const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  for(let attempt=0;attempt<50;attempt++){
    const bytes=crypto.randomBytes(10);
    let code='JO-';
    for(const byte of bytes)code+=alphabet[byte%alphabet.length];
    if(!accountByRef(code))return code;
  }
  return 'JO-'+crypto.randomBytes(8).toString('hex').toUpperCase();
}
function isVerified(acc){return !!(acc&&(acc.phoneVerified||acc.deviceVerified||acc.verified));}
function ensureAccountFields(a){
  if(typeof a.coins!=='number'||!Number.isFinite(a.coins))a.coins=0;
  a.coins=Math.max(0,Math.floor(a.coins));
  // Earned vs purchased buckets: purchased coins are for bundles only,
  // redemption is from earned coins only. Legacy balances (before this
  // split) are treated as earned because they cannot be separated.
  if(typeof a.purchasedCoins!=='number'||!Number.isFinite(a.purchasedCoins))a.purchasedCoins=0;
  a.purchasedCoins=Math.max(0,Math.min(a.coins,Math.floor(a.purchasedCoins)));
  a.earnedCoins=a.coins-a.purchasedCoins;
  if(typeof a.pendingCoins!=='number'||!Number.isFinite(a.pendingCoins))a.pendingCoins=0;
  a.pendingCoins=Math.max(0,Math.floor(a.pendingCoins));
  if(typeof a.referrals!=='number'||!Number.isFinite(a.referrals))a.referrals=0;
  a.referrals=Math.max(0,Math.floor(a.referrals));
  // كوينز الإحالات اللي اتفتحت فعلًا لصاحب الرابط (للعرض الصحيح في التطبيق).
  // حسابات قديمة من قبل الحقل: التقدير الوحيد الممكن 5 لكل إحالة مكتملة.
  if(typeof a.referralEarnedCoins!=='number'||!Number.isFinite(a.referralEarnedCoins))
    a.referralEarnedCoins=a.referrals*REFERRAL_OWNER_COINS;
  a.referralEarnedCoins=Math.max(0,Math.floor(a.referralEarnedCoins));
  if(typeof a.phoneVerified!=='boolean')a.phoneVerified=false;
  if(a.deviceVerified||a.verified)a.phoneVerified=true; // توحيد أسماء الإثبات القديمة
  if(typeof a.confirmedActivity!=='number'||!Number.isFinite(a.confirmedActivity))a.confirmedActivity=0;
  a.confirmedActivity=Math.max(0,Math.floor(a.confirmedActivity));
  // عداد يومي سالب مخزّن كان هيكبّر غرفة حد الـ100؛ والمعلقة أكبر من 5/3 لا تُفتح.
  if(typeof a.dailyEarned!=='number'||!Number.isFinite(a.dailyEarned))a.dailyEarned=0;
  a.dailyEarned=Math.max(0,Math.floor(a.dailyEarned));
  if(typeof a.referralPendingFriendCoins!=='number'||!Number.isFinite(a.referralPendingFriendCoins))
    a.referralPendingFriendCoins=0;
  a.referralPendingFriendCoins=Math.max(0,Math.min(REFERRAL_FRIEND_COINS,Math.floor(a.referralPendingFriendCoins)));
  if(typeof a.referralPendingOwnerCoins!=='number'||!Number.isFinite(a.referralPendingOwnerCoins))
    a.referralPendingOwnerCoins=0;
  a.referralPendingOwnerCoins=Math.max(0,Math.min(REFERRAL_OWNER_COINS,Math.floor(a.referralPendingOwnerCoins)));
  if(!Number.isFinite(Date.parse(a.createdAt||'')))a.createdAt=new Date().toISOString();
  if(!a.dailyEarnedDate)a.dailyEarnedDate=cairoDay();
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
  if(typeof a.dailyGiftStreak!=='number'||!Number.isFinite(a.dailyGiftStreak))a.dailyGiftStreak=0;
  a.dailyGiftStreak=Math.max(0,Math.min(DAILY_GIFT_STREAK_REWARDS.length,Math.floor(a.dailyGiftStreak)));
  if(!a.refCode||typeof a.refCode!=='string')a.refCode=newRefCode();
  if(typeof a.deviceId!=='string')a.deviceId=a.deviceId?String(a.deviceId):'';
  if(!a.welcomeGiftClaimedAt)a.welcomeGiftClaimedAt='';
  return a;
}
function accountByActivityId(id){return Object.values(db.accounts).find(a=>a.activityId===id)||null;}
function previousDay(day){
  const t=Date.parse(String(day||'')+'T12:00:00Z');
  if(!Number.isFinite(t))return '';
  return new Date(t-24*60*60*1000).toISOString().slice(0,10);
}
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
// كود إحالة أو معرّف نشاط مكرر مخزّن (تلف/استرجاع مدموج) كان هيوجّه
// كوينز الإحالة أو مكافآت المهام لأول حساب مطابق بدل صاحبها: الأول
// يفضل زي ما هو، والمكرر ياخد معرّفًا جديدًا فريدًا عند التحميل.
{
  const seenRef=new Set(),seenActivity=new Set();
  for(const a of Object.values(db.accounts)){
    const refKey=String(a.refCode||'').toUpperCase();
    if(seenRef.has(refKey))a.refCode=newRefCode();
    seenRef.add(String(a.refCode||'').toUpperCase());
    if(seenActivity.has(a.activityId))
      a.activityId='JOACT-'+crypto.randomBytes(12).toString('hex');
    seenActivity.add(a.activityId);
  }
}
// ترحيل آمن: إحالة معلقة قديمة من غير حقول المعلقة الجديدة تتحول لمعلقة ظاهرة 3/5 مرة واحدة
for(const a of Object.values(db.accounts)){
  if(a.referralPending&&a.referredBy&&!a.referralPendingRecorded){
    a.referralPendingFriendCoins=REFERRAL_FRIEND_COINS;
    a.referralPendingOwnerCoins=REFERRAL_OWNER_COINS;
    a.pendingCoins+=REFERRAL_FRIEND_COINS;
    const owner=accountByRef(a.referredBy);
    if(owner)owner.pendingCoins+=REFERRAL_OWNER_COINS;
    a.referralPendingRecorded=true;
  }
}
try{lastPersistedDbJson=JSON.stringify(db);}catch(e){}
try{save();}catch(e){console.error('WARNING: initial save failed, storageStatus='+storageStatus);}
// ---------- HTTP helpers ----------
function corsHeaders(req){
  const origin=req&&req.headers&&req.headers.origin;
  if(!origin)return {};
  let allowed=false;
  if(origin==='null'||origin.startsWith('file://'))allowed=true; // WebView التطبيق
  else if(CORS_ALLOWED_ORIGINS.includes(origin))allowed=true;
  else{
    try{
      const u=new URL(origin);
      if(u.host===String(req.headers.host||''))allowed=true; // نفس الأصل (لوحة المالك)
      if(u.hostname==='localhost'||u.hostname==='127.0.0.1')allowed=true; // WebView محلي/تطوير
    }catch(e){}
  }
  if(!allowed)return {'Vary':'Origin'};
  return {'Access-Control-Allow-Origin':origin,'Vary':'Origin',
    'Access-Control-Allow-Headers':'Content-Type,Authorization,X-Activity-Secret,X-Device-Id,Idempotency-Key',
    'Access-Control-Allow-Methods':'GET,POST,PUT,OPTIONS','Access-Control-Max-Age':'600'};
}
function securityHeaders(req){
  return Object.assign({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
    // HSTS: المتصفحات تتجاهله على HTTP وتطبقه على HTTPS (Railway ينهي TLS ويمرر الطلب).
    'Strict-Transport-Security':'max-age=31536000; includeSubDomains'},corsHeaders(req));
}
function send(req,res,code,obj){
  if(res.headersSent)return;
  const b=JSON.stringify(obj);
  res.writeHead(code,Object.assign({'Content-Type':'application/json; charset=utf-8'},securityHeaders(req)));
  res.end(b);
}
function httpError(statusCode,message){
  const e=new Error(message);e.statusCode=statusCode;return e;
}
// جسم الطلب: Buffers تتجمع وتتفك UTF-8 مرة واحدة، فلا تنكسر الحروف العربية على حدود الـchunks.
// JSON تالف -> 400، وجسم أكبر من الحد -> 413 (لا صمت ولا كائن فاضي مضلل).
function body(req,limit){
  return new Promise((resolve,reject)=>{
    const max=limit||64*1024;
    const chunks=[];let total=0,tooLarge=false,settled=false;
    const finish=(fn,value)=>{if(!settled){settled=true;fn(value);}};
    req.on('data',chunk=>{
      total+=chunk.length;
      if(total>max){tooLarge=true;chunks.length=0;
        if(total>max+10*1024*1024){finish(reject,httpError(413,'request body too large'));req.destroy();}
        return;
      }
      chunks.push(chunk);
    });
    req.on('end',()=>{
      if(tooLarge)return finish(reject,httpError(413,'request body too large'));
      const text=Buffer.concat(chunks).toString('utf8');
      if(!text.trim())return finish(resolve,{});
      let parsed;
      try{parsed=JSON.parse(text);}catch(e){return finish(reject,httpError(400,'invalid json'));}
      if(!isPlainObject(parsed))return finish(reject,httpError(400,'json object required'));
      finish(resolve,parsed);
    });
    req.on('error',()=>finish(reject,httpError(400,'request body error')));
    req.on('aborted',()=>finish(reject,httpError(400,'request aborted')));
  });
}
// جسم خام + JSON لنقطة تأكيد الدفع: التوقيع على البايتات كما وصلت بالضبط.
function rawBodyJson(req,limit){
  return new Promise((resolve,reject)=>{
    const max=limit||64*1024;const chunks=[];let total=0,tooLarge=false,settled=false;
    const finish=(fn,value)=>{if(!settled){settled=true;fn(value);}};
    req.on('data',chunk=>{total+=chunk.length;
      if(total>max){tooLarge=true;chunks.length=0;
        if(total>max+10*1024*1024){finish(reject,httpError(413,'request body too large'));req.destroy();}return;}
      chunks.push(chunk);});
    req.on('end',()=>{if(tooLarge)return finish(reject,httpError(413,'request body too large'));
      const raw=Buffer.concat(chunks);const text=raw.toString('utf8');
      if(!text.trim())return finish(resolve,{raw,parsed:{}});
      let parsed;try{parsed=JSON.parse(text);}catch(e){return finish(reject,httpError(400,'invalid json'));}
      if(!isPlainObject(parsed))return finish(reject,httpError(400,'json object required'));
      finish(resolve,{raw,parsed});});
    req.on('error',()=>finish(reject,httpError(400,'request body error')));
    req.on('aborted',()=>finish(reject,httpError(400,'request aborted')));
  });
}
// مقارنة آمنة زمنيًا: نهشّم الطرفين أولًا فتتساوى الأطوال دائمًا ولا يتسرب طول السر.
function safeEqual(a,b){
  const x=crypto.createHash('sha256').update(String(a||'')).digest();
  const y=crypto.createHash('sha256').update(String(b||'')).digest();
  return String(b||'').length>0&&crypto.timingSafeEqual(x,y);
}
function isOwner(req){return OWNER_TOKEN_VALID&&safeEqual(req.headers.authorization||'','Bearer '+OWNER_TOKEN);}
// توحيد أرقام الموبايل المصرية: بادئات 010/011/012/015 فقط، و+20 والمسافات والأرقام العربية لا تصنع حسابًا آخر.
function normalizePhone(value){
  if(typeof value!=='string'&&typeof value!=='number')return '';
  let x=String(value).trim()
    .replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[\s\-()]/g,'');
  if(x.startsWith('+20'))x='0'+x.slice(3);
  else if(x.startsWith('0020'))x='0'+x.slice(4);
  else if(/^20\d{10}$/.test(x))x='0'+x.slice(2);
  else if(/^1\d{9}$/.test(x))x='0'+x;
  return /^01[0125]\d{8}$/.test(x)?x:'';
}
// بحث حساب آمن ضد تلوث prototype: لا بحث بمفتاح خام من العميل أبدًا (__proto__ إلخ)،
// فقط رقم مصري موحّد مع فحص hasOwnProperty، أو مطابقة رقم الحساب المخزن.
function findAccount(value){
  const phone=normalizePhone(value);
  if(!phone)return null;
  if(Object.prototype.hasOwnProperty.call(db.accounts,phone))return db.accounts[phone];
  return Object.values(db.accounts).find(a=>normalizePhone(a.phone)===phone)||null;
}
function validDeviceId(value){
  if(typeof value!=='string')return '';
  const deviceId=value.trim();
  if(!deviceId||deviceId.length>128||DANGEROUS_KEYS.has(deviceId))return '';
  return deviceId;
}
// اسم صاحب الرقم الحقيقي المسجل: نفس قاعدة التطبيق بالظبط — اسم حقيقي
// مش رقم تليفون متنكر في صورة اسم، ومسافات موحدة وحد أقصى 80 حرفًا.
// أي قيمة غير صالحة ترجع فاضية فلا تظهر في اللوحة ولا تحل محل اسم سليم.
function cleanAccountName(value){
  if(typeof value!=='string')return '';
  const name=value.trim().replace(/\s+/g,' ').slice(0,80);
  if(name.length<2)return '';
  const digits=name.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[\s\-()]/g,'');
  if(/^\+?20?1[0125]\d{8}$/.test(digits)||/^\+?\d{7,}$/.test(digits))return '';
  return name;
}
// أحدث اسم مسجل في طلبات نفس الجهاز لنفس الرقم (مش هدية لرقم تاني):
// بيكمل اسم حساب قديم اتفتح قبل ما الاسم يتخزن، من غير ما اسم المرسل
// يتلزق في حساب اللي اتشحن له.
function nameFromOwnOrders(phone,deviceId){
  const p=normalizePhone(phone);
  if(!p||!deviceId)return '';
  for(const o of db.orders){
    if(!isPlainObject(o)||o.gift===true)continue;
    if(normalizePhone(o.phone)!==p)continue;
    if(String(o.deviceId||'')!==String(deviceId))continue;
    const name=cleanAccountName(o.customerName);
    if(name)return name;
  }
  return '';
}
// الاسم اللي يظهر للمالك لأي رقم: اسم الحساب المسجل، ولو ناقص يكمل من
// طلبات نفس الجهاز، ولو الرقم من غير حساب يبقى اسم الطلب نفسه بس.
function registeredNameFor(phone,deviceId,orderName){
  const acc=findAccount(phone);
  const own=acc?cleanAccountName(acc.name):'';
  if(own)return own;
  const fromOrders=nameFromOwnOrders(phone,deviceId||(acc&&acc.deviceId)||'');
  if(fromOrders)return fromOrders;
  // اسم التسجيل المنتظر غير المُثبت ما يظهرش كاسم صاحب الرقم أبدًا:
  // أي جهاز غريب يقدر يعمل تسجيل منتظر برقم غيره واسم مزيف.
  return cleanAccountName(orderName);
}
// تحديث اسم الحساب من جهازه المربوط بس: العميل غيّر اسمه في التطبيق
// فيظهر الاسم الحقيقي الحالي في اللوحة، ومحدش يقدر يغير اسم غيره.
function syncAccountName(acc,rawName){
  const name=cleanAccountName(rawName);
  if(!acc||!name||cleanAccountName(acc.name)===name)return false;
  acc.name=name;
  return true;
}
function referralStats(acc,statsMap){
  // المعلقة منفصلة المصدر: من دعواتي (5 لكل صديق) غير معلقة دخولي برابط
  // صاحب (3). pendingCoins الإجمالية وحدها كانت تنسب الكل لمصدر واحد غلط.
  const invited=Object.values(db.accounts).filter(a=>String(a.referredBy||'').toUpperCase()===String(acc.refCode||'').toUpperCase());
  const pendingFromInvites=invited.reduce((sum,a)=>sum+Math.max(0,Math.min(REFERRAL_OWNER_COINS,Math.floor(Number(a.referralPendingOwnerCoins)||0))),0);
  const pendingFromFriend=Math.max(0,Math.min(REFERRAL_FRIEND_COINS,Math.floor(Number(acc.referralPendingFriendCoins)||0)));
  const recent=invited.slice()
    .sort((x,y)=>String(y.referralCreatedAt||y.createdAt||'').localeCompare(String(x.referralCreatedAt||x.createdAt||'')))
    .slice(0,8)
    .map(a=>({friendMasked:String(a.phone||'').slice(0,3)+'••••'+String(a.phone||'').slice(-4),
      createdAt:a.referralCreatedAt||a.createdAt||'',
      status:a.referralPending?'pending':'credited',coins:REFERRAL_OWNER_COINS}));
  const base={unlocked:acc.referrals||0,earnedCoins:acc.referralEarnedCoins||0,
    pendingCoins:pendingFromInvites,pendingFromInvites,pendingFromFriend,recent};
  if(statsMap){
    const entry=statsMap.get(String(acc.refCode||'').toUpperCase())||{invited:0,pending:0};
    return Object.assign({invited:entry.invited,invitedCount:entry.invited,pending:entry.pending,pendingCount:entry.pending},base);
  }
  const pending=invited.filter(a=>a.referralPending).length;
  return Object.assign({invited:invited.length,invitedCount:invited.length,pending,pendingCount:pending},base);
}
function buildReferralStatsMap(){
  const map=new Map();
  for(const a of Object.values(db.accounts)){
    if(!a.referredBy)continue;
    const key=String(a.referredBy).toUpperCase();
    const entry=map.get(key)||{invited:0,pending:0};
    entry.invited++;if(a.referralPending)entry.pending++;
    map.set(key,entry);
  }
  return map;
}
function freeVerificationKey(phone,deviceId){return phone+'|'+deviceId;}
function freeVerificationRecords(phone){
  return Object.entries(db.phoneVerificationRequests)
    .filter(([key,r])=>isPlainObject(r)&&(normalizePhone(r.phone)===phone||normalizePhone(String(key).split('|')[0])===phone))
    .map(([key,r])=>({key,record:r}));
}
function activeFreeVerification(phone,now,deviceId){
  const at=now||Date.now();
  const found=freeVerificationRecords(phone).find(({record:r})=>
    /^\d{6}$/.test(String(r.code||''))&&Number(r.expiresAt)>at&&
    (!deviceId||r.deviceId===deviceId));
  return found?found.record:null;
}
function activeFreeVerificationForAccount(a,now){
  return a?activeFreeVerification(a.phone,now,a.deviceId):null;
}
function deleteFreeVerificationsForPhone(phone){
  for(const {key} of freeVerificationRecords(phone))delete db.phoneVerificationRequests[key];
}
function pruneFreeVerifications(now){
  const at=now||Date.now();
  for(const [key,record] of Object.entries(db.phoneVerificationRequests)){
    if(!isPlainObject(record)){delete db.phoneVerificationRequests[key];continue;}
    record.requests=Array.isArray(record.requests)?record.requests.filter(t=>at-Number(t)<24*60*60*1000):[];
    if(Number(record.expiresAt)<=at){
      delete record.code;delete record.createdAt;delete record.expiresAt;
    }
    if(!record.code&&!record.requests.length)delete db.phoneVerificationRequests[key];
  }
}
function freeVerificationMessage(phone,code){
  return 'أهلاً JO Data 👑\nأنا صاحب الرقم '+phone+'\nكود إثبات رقمي: '+code+'\nمن فضلك أكّد رقمي في التطبيق.';
}
function freeVerificationPayload(phone,record){
  const message=freeVerificationMessage(phone,record.code);
  return {pending:true,code:record.code,verificationNumber:FREE_WHATSAPP_VERIFICATION_NUMBER,
    message,whatsappUrl:'https://wa.me/20'+FREE_WHATSAPP_VERIFICATION_NUMBER.slice(1)+'?text='+encodeURIComponent(message),
    createdAt:new Date(record.createdAt).toISOString(),expiresAt:new Date(record.expiresAt).toISOString(),
    expiresInSeconds:Math.max(0,Math.floor((record.expiresAt-Date.now())/1000))};
}
// ---------- إثبات تيليجرام التلقائي ----------
function telegramTokenHash(token){
  return crypto.createHash('sha256').update('jo-data-telegram|'+String(token||'')).digest('hex');
}
// عدّاد مستخدمي البوت للمالك بس: كل مستخدم تيليجرام يتحسب مرة واحدة
// مهما كرر الرسائل أو الأزرار. المعرف الخام ما بيتحفظش ولا بيظهر؛
// هاش ثابت بس مع أول وآخر ظهور وعدد التفاعلات، من غير أي بيانات
// شخصية. مستخدم جديد يتحفظ فورًا. تفاعلات مستخدم قديم: أول تفاعل بعد
// فترة هدوء (ثانيتين من آخر حفظ) يتحفظ فورًا فما يضيعش مع إعادة
// التشغيل، والإغراق جوه الفترة يتجمع ويتحفظ مرة واحدة في آخرها بدل
// كتابة ملف مع كل رسالة؛ والإغلاق الرشيق بيحفظ أي باقي قبل الخروج.
function telegramBotUserHash(fromId){
  return crypto.createHash('sha256').update('jo-data-telegram-bot-user|'+String(fromId)).digest('hex');
}
function recordTelegramBotUser(fromId,now){
  const id=Number(fromId);
  if(!Number.isSafeInteger(id)||id<=0)return false;
  const at=Number(now)||Date.now();
  if(!db.telegramBotCounterStartedAt)db.telegramBotCounterStartedAt=at;
  const key=telegramBotUserHash(id);
  const existing=db.telegramBotUsers[key];
  if(isPlainObject(existing)){
    existing.lastSeenAt=Math.max(Number(existing.lastSeenAt)||at,at);
    existing.interactions=Math.min(1000000000,(Math.floor(Number(existing.interactions)||1))+1);
    telegramBotUsersDirty=true;
    const nowMs=Date.now();
    if(nowMs-lastTelegramBotUsersSaveAt>=TELEGRAM_BOT_USER_SAVE_WINDOW_MS){
      try{save();}catch(e){/* save سجّل الخطأ ورجع بالذاكرة؛ العدّاد إحصائية بس */}
    }else if(!telegramBotUsersSaveTimer){
      telegramBotUsersSaveTimer=setTimeout(()=>{
        telegramBotUsersSaveTimer=null;
        if(telegramBotUsersDirty){try{save();}catch(e){}}
      },TELEGRAM_BOT_USER_SAVE_WINDOW_MS-(nowMs-lastTelegramBotUsersSaveAt));
      if(telegramBotUsersSaveTimer.unref)telegramBotUsersSaveTimer.unref();
    }
    return false;
  }
  db.telegramBotUsers[key]={firstSeenAt:at,lastSeenAt:at,interactions:1};
  save();
  return true;
}
// إغلاق رشيق (إعادة تشغيل/نشر): أي تفاعلات لسه ما اتحفظتش تتحفظ قبل
// الخروج، فالعدّاد ما يرجعش لورا مع إعادة التشغيل العادية.
for(const sig of ['SIGTERM','SIGINT']){
  process.once(sig,()=>{
    if(telegramBotUsersDirty){try{save();}catch(e){}}
    process.exit(0);
  });
}
function telegramBotUserStats(){
  const users=Object.values(db.telegramBotUsers).filter(isPlainObject);
  return {count:users.length,
    interactions:users.reduce((sum,v)=>sum+(Math.floor(Number(v.interactions)||0)),0),
    counterStartedAt:db.telegramBotCounterStartedAt?new Date(db.telegramBotCounterStartedAt).toISOString():null};
}
function telegramRecords(phone){
  return Object.entries(db.telegramVerifications)
    .filter(([,r])=>isPlainObject(r)&&normalizePhone(r.phone)===phone)
    .map(([key,record])=>({key,record}));
}
function activeTelegramVerification(phone,now,deviceId){
  const at=now||Date.now();
  const found=telegramRecords(phone).find(({record:r})=>
    Number(r.expiresAt)>at&&r.used!==true&&(!deviceId||r.deviceId===deviceId));
  return found?found.record:null;
}
function deleteTelegramVerificationsForPhone(phone){
  for(const {key} of telegramRecords(phone))delete db.telegramVerifications[key];
}
// حرق رابط الإثبات (رقم مختلف/تعارض): الرابط يموت فورًا وما يتعادش
// استخدامه، بس سجل عدّاد الطلبات اليومي يفضل (tombstone) لحد ما يعدي
// 24 ساعة، فالحرق المتكرر ما يصفّرش الحد اليومي (5) ولا يتجاوزه.
function burnTelegramVerification(key,record){
  db.telegramVerifications[key]={phone:record.phone,deviceId:record.deviceId,
    requests:Array.isArray(record.requests)?record.requests:[],expired:true};
}
function pruneTelegramVerifications(now){
  const at=now||Date.now();
  for(const [key,record] of Object.entries(db.telegramVerifications)){
    if(!isPlainObject(record)){delete db.telegramVerifications[key];continue;}
    record.requests=Array.isArray(record.requests)?record.requests.filter(t=>at-Number(t)<24*60*60*1000):[];
    if(!(Number(record.expiresAt)>at)||record.used===true){
      // السجل يفضل لعدّاد الحد اليومي بس، وexpired علامة صريحة إن الرابط
      // مات: من غيرها Number(undefined)=NaN كان بيعدي فحص /start ويطلب
      // مشاركة الرقم وبعدين يرفض.
      record.expired=true;
      delete record.expiresAt;delete record.createdAt;delete record.used;
      delete record.telegramUserId;delete record.telegramChatId;
    }
    if(!record.expiresAt&&!record.requests.length)delete db.telegramVerifications[key];
  }
}
// رد البوت على تيليجرام بس؛ المفتاح في العنوان ولا يُطبع أبدًا في اللوج.
function telegramApiCall(method,bodyObject){
  return new Promise((resolve)=>{
    let url;
    try{url=new URL(TELEGRAM_API_BASE_URL+'/bot'+TELEGRAM_BOT_TOKEN+'/'+method);}
    catch(e){resolve(false);return;}
    const payload=JSON.stringify(bodyObject||{});
    const lib=url.protocol==='https:'?https:http;
    const request=lib.request(url,{method:'POST',timeout:10000,headers:{
      'Content-Type':'application/json','Content-Length':Buffer.byteLength(payload),
    }},(response)=>{
      const chunks=[];let rawBytes=0;
      response.on('data',c=>{if(rawBytes<65536){chunks.push(c);rawBytes+=c.length;}});
      response.on('end',()=>{
        if(!(response.statusCode>=200&&response.statusCode<300)){resolve(false);return;}
        // نتيجة تيليجرام (فيها message_id لتنبيه المالك) أو true لو الجسم مش JSON.
        // التجميع بالبايتات عشان حرف عربي ما ينقسمش بين أجزاء الشبكة.
        try{const parsed=JSON.parse(Buffer.concat(chunks).toString('utf8'));resolve(parsed&&parsed.ok!==false?(parsed.result||true):false);}
        catch(e){resolve(true);}
      });
    });
    request.on('timeout',()=>{request.destroy();resolve(false);});
    request.on('error',()=>resolve(false));
    request.end(payload);
  });
}
function telegramSendMessage(chatId,text,extra){
  return telegramApiCall('sendMessage',Object.assign({chat_id:chatId,text},extra||{}));
}

// ---------- ربط تيليجرام الدائم وإشعارات الأكواد ----------
// إثبات الرقم مرة واحدة باختيار العميل واتساب أو تيليجرام. لو اختار
// تيليجرام وشارك رقمه، نحفظ معرف المستخدم/الشات مشفرين AES-256-GCM
// بمفتاح مشتق من أسرار السيرفر، عشان أكواد التتبع وحالات الطلب توصله
// تلقائيًا. المعرفات الخام لا تظهر في اللوحة ولا في أي رد للعميل.
function telegramLinkKey(){
  if(!telegramConfigured())return null;
  return crypto.createHash('sha256').update('jo-data-telegram-link-v1|'+TELEGRAM_BOT_TOKEN+'|'+TELEGRAM_WEBHOOK_SECRET).digest();
}
function telegramDeviceHash(deviceId){
  return crypto.createHash('sha256').update('jo-data-telegram-device|'+String(deviceId||'')).digest('hex');
}
function encryptTelegramLink(phone,deviceId,userId,chatId){
  const key=telegramLinkKey();if(!key)return '';
  const iv=crypto.randomBytes(12);
  const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(Buffer.from('jo-data-telegram-link|'+phone));
  const body=Buffer.concat([cipher.update(JSON.stringify({userId,chatId}),'utf8'),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),body]).toString('base64url');
}
function decryptTelegramLink(phone,record){
  const key=telegramLinkKey();if(!key||!isPlainObject(record))return null;
  try{
    const raw=Buffer.from(String(record.cipher||''),'base64url');
    if(raw.length<45)return null;
    const decipher=crypto.createDecipheriv('aes-256-gcm',key,raw.subarray(0,12));
    decipher.setAAD(Buffer.from('jo-data-telegram-link|'+phone));
    decipher.setAuthTag(raw.subarray(12,28));
    const data=JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)),decipher.final()]).toString('utf8'));
    const userId=Number(data.userId),chatId=Number(data.chatId);
    if(!Number.isSafeInteger(userId)||userId<=0||!Number.isSafeInteger(chatId)||chatId===0)return null;
    return {userId,chatId};
  }catch(e){return null;}
}
function telegramLinkForAccount(account){
  if(!account||!isVerified(account)||!account.deviceId)return null;
  const record=db.telegramLinks[account.phone];
  if(!isPlainObject(record)||record.deviceHash!==telegramDeviceHash(account.deviceId))return null;
  return decryptTelegramLink(account.phone,record);
}
function linkTelegramAccount(account,deviceId,userId,chatId){
  if(!account||account.deviceId!==deviceId||!telegramConfigured())return false;
  userId=Number(userId);chatId=Number(chatId);
  if(!Number.isSafeInteger(userId)||userId<=0||!Number.isSafeInteger(chatId)||chatId===0)return false;
  // حساب تيليجرام واحد لرقم JO Data واحد: لا نسرق ربط رقم تاني ولا نكشف وجوده.
  for(const [phone,record] of Object.entries(db.telegramLinks)){
    if(phone===account.phone)continue;
    const other=decryptTelegramLink(phone,record);
    if(other&&other.userId===userId)return false;
  }
  const cipher=encryptTelegramLink(account.phone,deviceId,userId,chatId);
  if(!cipher)return false;
  const old=db.telegramLinks[account.phone];
  db.telegramLinks[account.phone]={v:1,deviceHash:telegramDeviceHash(deviceId),cipher,
    linkedAt:isPlainObject(old)&&Number(old.linkedAt)?Number(old.linkedAt):Date.now(),updatedAt:Date.now()};
  return true;
}
function deleteTelegramLinkForPhone(phone){delete db.telegramLinks[normalizePhone(phone)];}
const TELEGRAM_ORDER_STATUS_AR={pending:'قيد مراجعة الدفع ⏳',confirmed:'تمت الموافقة وفي قائمة التنفيذ ✅',
  approved:'تمت الموافقة وفي قائمة التنفيذ ✅',done:'تم التنفيذ 🎉',rejected:'تم رفض الطلب ❌',cancelled:'تم إلغاء الطلب ❌'};
function telegramOrderMessage(item,isRedemption){
  const status=item.status==='pending'&&(isRedemption||item.payWith==='coins')?'قيد المراجعة ⏳':(TELEGRAM_ORDER_STATUS_AR[item.status]||item.status);
  const title=isRedemption?'طلب استبدال الكوينز':'طلبك في JO Data';
  const detail=isRedemption?'استبدال كوينز برصيد':String(item.bundle||item.serviceName||'طلب JO Data').slice(0,160);
  let extra='';
  if(item.status==='pending')extra=(isRedemption||item.payWith==='coins')
    ?'\nالكوينز محجوزة، وهنبعتلك تحديث هنا أول ما الحالة تتغير.'
    :'\nطلب التحويل منتظر تأكيد وصول المبلغ، وهنبعتلك تحديث هنا أول ما الحالة تتغير.';
  else if(item.status==='confirmed'||item.status==='approved')extra='\nطلبك في قائمة التنفيذ، وهنبعتلك تحديث هنا أول ما يكتمل.';
  else if(item.status==='rejected'||item.status==='cancelled')extra='\nلو كنت حوّلت فعلًا، كلّمنا واتساب بكود التتبع عشان نراجع التحويل.';
  return 'JO Data 👑\n'+title+'\n'+detail+'\n\nهذا كود تتبع الطلب\n'+item.id+'\n\nحالة الطلب: '+status+extra;
}
// إرسال مرة واحدة لكل حالة: العلامة تتحفظ قبل الإرسال ضد التكرار، ولو
// فشل الإرسال تتمسح عشان إعادة نفس الحالة من اللوحة تحاول تاني. لا
// إرسال لغير المرتبط، ولا لطلب اتعمل من جهاز غير جهاز صاحب الحساب.
function notifyTelegramOrder(item,accountPhone,isRedemption){
  try{
    if(!telegramConfigured()||!isPlainObject(item)||!item.id)return false;
    const account=findAccount(normalizePhone(accountPhone));
    if(!account)return false;
    ensureAccountFields(account);
    if(!isRedemption&&item.deviceId&&item.deviceId!==account.deviceId)return false;
    const link=telegramLinkForAccount(account);
    if(!link)return false;
    if(!isPlainObject(item.telegramNotified))item.telegramNotified={};
    if(item.telegramNotified[item.status])return false;
    item.telegramNotified[item.status]=Date.now();save();
    telegramSendMessage(link.chatId,telegramOrderMessage(item,isRedemption)).then(ok=>{
      if(!ok){delete item.telegramNotified[item.status];try{save();}catch(e){}}
    }).catch(()=>{delete item.telegramNotified[item.status];try{save();}catch(e){}});
    return true;
  }catch(e){return false;}
}
function notifyTelegramNewOrder(order){
  const payer=normalizePhone(order.payerPhone)||normalizePhone(order.accountPhone)||normalizePhone(order.phone);
  return notifyTelegramOrder(order,payer,false);
}

// ---------- تنبيه تيليجرام الفوري للمالك عند طلب نقدي جديد ----------
// الربط من لوحة التحكم المسجلة فقط: المالك يولّد كودًا قصير العمر مرة
// واحدة (هاش فقط في db)، يفتحه في البوت، ويشارك رقمه بالزر الرسمي.
// مراسلة البوت وحدها لا تجعل أي مستخدم مالكًا أبدًا. معرف المالك ورقمه
// محفوظان مشفرين AES-256-GCM كروابط العملاء، ولا يظهران خامًا في اللوحة
// أو أي رد. التنبيه للطلبات النقدية المعلقة فقط (باقة/خدمة/شراء كوينز)،
// بزرّي «تأكيد الدفع ✅» و«رفض ❌» موقّعين HMAC ومربوطين بالطلب، ولا
// يعملان إلا من حساب/شات المالك المرتبط نفسه وفي الخاص.
function ownerTelegramLinkKey(){
  if(!telegramConfigured())return null;
  return crypto.createHash('sha256').update('jo-data-owner-telegram-link-v1|'+TELEGRAM_BOT_TOKEN+'|'+TELEGRAM_WEBHOOK_SECRET).digest();
}
function encryptOwnerTelegram(userId,chatId,phone){
  const key=ownerTelegramLinkKey();if(!key)return '';
  const iv=crypto.randomBytes(12);
  const cipher=crypto.createCipheriv('aes-256-gcm',key,iv);
  cipher.setAAD(Buffer.from('jo-data-owner-telegram'));
  const body=Buffer.concat([cipher.update(JSON.stringify({userId,chatId,phone}),'utf8'),cipher.final()]);
  return Buffer.concat([iv,cipher.getAuthTag(),body]).toString('base64url');
}
function decryptOwnerTelegram(){
  const key=ownerTelegramLinkKey();
  if(!key||!isPlainObject(db.ownerTelegram))return null;
  try{
    const raw=Buffer.from(String(db.ownerTelegram.cipher||''),'base64url');
    if(raw.length<45)return null;
    const decipher=crypto.createDecipheriv('aes-256-gcm',key,raw.subarray(0,12));
    decipher.setAAD(Buffer.from('jo-data-owner-telegram'));
    decipher.setAuthTag(raw.subarray(12,28));
    const data=JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)),decipher.final()]).toString('utf8'));
    const userId=Number(data.userId),chatId=Number(data.chatId);
    const phone=normalizePhone(data.phone);
    if(!Number.isSafeInteger(userId)||userId<=0||!Number.isSafeInteger(chatId)||chatId===0||!phone)return null;
    return {userId,chatId,phone,generation:Math.max(1,Math.floor(Number(db.ownerTelegram.generation)||1))};
  }catch(e){return null;}
}
function ownerTelegramStatus(){
  const link=decryptOwnerTelegram();
  pruneOwnerTelegramLinkRequests(Date.now());
  const pending=Object.values(db.ownerTelegramLinkRequests)
    .filter(v=>isPlainObject(v)&&Number(v.expiresAt)>Date.now())
    .sort((a,b)=>b.expiresAt-a.expiresAt)[0];
  return {configured:telegramConfigured(),linked:!!link,
    linkedAt:link&&db.ownerTelegram?new Date(db.ownerTelegram.linkedAt).toISOString():null,
    phoneMasked:link?link.phone.slice(0,3)+'*****'+link.phone.slice(-2):null,
    pendingLinkExpiresAt:pending?new Date(pending.expiresAt).toISOString():null};
}
function pruneOwnerTelegramLinkRequests(now){
  for(const [key,v] of Object.entries(db.ownerTelegramLinkRequests))
    if(!isPlainObject(v)||!(Number(v.expiresAt)>now))delete db.ownerTelegramLinkRequests[key];
}
function ownerTelegramActionSignature(action,orderId){
  const key=crypto.createHash('sha256')
    .update('jo-data-owner-telegram-action-v1|'+TELEGRAM_BOT_TOKEN+'|'+TELEGRAM_WEBHOOK_SECRET).digest();
  const generation=isPlainObject(db.ownerTelegram)?Math.max(1,Math.floor(Number(db.ownerTelegram.generation)||1)):Math.max(0,Math.floor(Number(db.ownerTelegramGeneration)||0));
  return crypto.createHmac('sha256',key).update(action+'|'+orderId+'|'+generation).digest('hex').slice(0,24);
}
function ownerTelegramAlertOwnerKey(link){
  return crypto.createHash('sha256')
    .update('jo-data-owner-telegram-alert-owner-v1|'+link.userId+'|'+link.chatId+'|'+(link.generation||1))
    .digest('hex').slice(0,24);
}
function ownerTelegramKeyboard(o){
  return {reply_markup:{inline_keyboard:[[
    {text:'تأكيد الدفع ✅',callback_data:'own:c:'+o.id+':'+ownerTelegramActionSignature('c',o.id)},
    {text:'رفض ❌',callback_data:'own:r:'+o.id+':'+ownerTelegramActionSignature('r',o.id)},
  ]]}};
}
function ownerAlertClean(v,max){return String(v||'').replace(/[\r\n\u2028\u2029]+/g,' ').trim().slice(0,max||160);}
function ownerOrderTypeAr(o){
  if(o.type==='utility')return 'خدمة — '+ownerAlertClean(o.serviceName||'خدمة',80);
  if(o.type==='coin-topup')return 'شراء كوينز — '+(o.packCoins||0)+' كوينز';
  return 'باقة — '+ownerAlertClean(o.carrierName||o.carrier||'باقة',80);
}
function ownerTelegramAlertText(o){
  const lines=['👑 طلب نقدي جديد في JO Data','النوع: '+ownerOrderTypeAr(o),
    'التفصيل: '+ownerAlertClean(o.bundle||'طلب JO Data',160)];
  if(o.type==='utility'){
    lines.push('رقم المشترك/العداد/الخط: '+ownerAlertClean(o.subscriberId||'—',80));
    lines.push('رقم موبايل العميل: '+o.phone);
  }else lines.push('الرقم المطلوب شحنه: '+o.phone);
  if(o.gift){
    lines.push('دي هدية 🎁'+(o.giftName?' للمهدى إليه: '+ownerAlertClean(o.giftName,80):''));
    const payer=normalizePhone(o.payerPhone)||normalizePhone(o.accountPhone);
    if(payer&&payer!==o.phone)lines.push('رقم الدافع (المفروض حوّل): '+payer);
  }
  lines.push('المبلغ المطلوب تأكيد وصوله: '+o.price+' جنيه');
  if(o.paymentMethod){
    const paymentAr={vodafone_cash:'فودافون كاش',etisalat_cash:'اتصالات كاش',
      orange_cash:'أورنج كاش',we_pay:'WE Pay',instapay:'إنستاباي',
      bank_wallet:'محفظة بنكية',any_other:'وسيلة دفع أخرى'};
    lines.push('طريقة الدفع اللي اختارها العميل: '+(paymentAr[o.paymentMethod]||'وسيلة دفع أخرى'));
  }
  lines.push('كود التتبع: '+o.id);
  if(o.status==='pending')
    lines.push('الحالة: منتظر تأكيد وصول المبلغ ⏳\n⚠️ ما تدوسش «تأكيد الدفع» غير بعد ما تتأكد إن المبلغ وصلك فعلًا.');
  else if(o.status==='confirmed')
    lines.push('الحالة: تم تأكيد الدفع والطلب في قائمة التنفيذ ✅');
  else if(o.status==='done')
    lines.push('الحالة: تم تنفيذ الطلب ✅');
  else if(o.status==='rejected')lines.push('الحالة: تم رفض الطلب ❌');
  else if(o.status==='cancelled')lines.push('الحالة: تم إلغاء الطلب ❌');
  else lines.push('الحالة: '+o.status);
  return lines.join('\n');
}
const ownerAlertInFlight=new Map();
const ownerAlertRetryTimers=new Map();
function scheduleOwnerAlertRetry(o){
  if(ownerAlertRetryTimers.has(o.id))return;
  const alert=isPlainObject(o.ownerTelegramAlert)?o.ownerTelegramAlert:{attempts:0};
  if(alert.sentAt)return;
  // محاولات محدودة فعلًا: بعد الحد يقف التلقائي ويبقى زر إعادة الإرسال في اللوحة.
  if((alert.attempts||0)>=OWNER_TELEGRAM_MAX_ATTEMPTS)return;
  const delay=Math.min(OWNER_TELEGRAM_RETRY_BASE_MS*Math.pow(2,Math.min(10,Math.max(0,alert.attempts-1))),
    Math.max(OWNER_TELEGRAM_RETRY_BASE_MS*16,60*60*1000));
  const timer=setTimeout(()=>{
    ownerAlertRetryTimers.delete(o.id);
    const fresh=db.orders.find(x=>x.id===o.id);
    if(fresh)notifyOwnerTelegramCashOrder(fresh,false).catch(()=>false);
  },delay);
  if(timer.unref)timer.unref();
  ownerAlertRetryTimers.set(o.id,timer);
}
// إرسال مرة واحدة ناجحة لكل طلب (علامة sentAt محفوظة). فشل تيليجرام لا
// يفشل الطلب أبدًا: محاولات محدودة بتراجع، وبعدها زر إعادة إرسال اللوحة.
function notifyOwnerTelegramCashOrder(o,force){
  if(!telegramConfigured()||!isPlainObject(o)||o.payWith!=='cash'||o.status!=='pending')
    return Promise.resolve(false);
  const existing=ownerAlertInFlight.get(o.id);
  if(existing)return existing;
  const run=(async()=>{
    try{
      const link=decryptOwnerTelegram();
      if(!link)return false;
      if(!isPlainObject(o.ownerTelegramAlert))
        o.ownerTelegramAlert={attempts:0,lastAttemptAt:0,sentAt:0,messageId:0,ownerKey:''};
      const ownerKey=ownerTelegramAlertOwnerKey(link);
      // لو حساب المالك اتغيّر، تنبيه الحساب القديم لا يمنع تنبيه الحساب
      // الجديد، ومعرف رسالة القديم لا يُستخدم في شات الجديد أبدًا.
      if(o.ownerTelegramAlert.ownerKey!==ownerKey){
        o.ownerTelegramAlert={attempts:0,lastAttemptAt:0,sentAt:0,messageId:0,ownerKey};
      }
      if(o.ownerTelegramAlert.sentAt&&!force)return false;
      if(!force&&(o.ownerTelegramAlert.attempts||0)>=OWNER_TELEGRAM_MAX_ATTEMPTS)return false;
      // إعادة الإرسال اليدوية من اللوحة تبدأ دورة محاولات جديدة.
      if(force&&(o.ownerTelegramAlert.attempts||0)>=OWNER_TELEGRAM_MAX_ATTEMPTS)
        o.ownerTelegramAlert.attempts=0;
      o.ownerTelegramAlert.attempts+=1;
      o.ownerTelegramAlert.lastAttemptAt=Date.now();
      try{save();}catch(e){}
      const result=await telegramSendMessage(link.chatId,ownerTelegramAlertText(o),ownerTelegramKeyboard(o));
      const messageId=result&&Number.isSafeInteger(Number(result.message_id))?Number(result.message_id):0;
      // المالك اتغيّر أثناء الإرسال: الرسالة اللي وصلت للقديم ما تتحسبش
      // تنبيهًا للحالي، ونعيد التنبيه للحساب الحالي فورًا.
      const currentLink=decryptOwnerTelegram();
      const currentKey=currentLink?ownerTelegramAlertOwnerKey(currentLink):'';
      if(currentKey!==ownerKey){
        o.ownerTelegramAlert={attempts:0,lastAttemptAt:0,sentAt:0,messageId:0,ownerKey:currentKey};
        try{save();}catch(e){}
        if(currentLink&&o.status==='pending'){
          ownerAlertInFlight.delete(o.id);
          return notifyOwnerTelegramCashOrder(o,false);
        }
        return false;
      }
      if(result&&messageId){
        o.ownerTelegramAlert.sentAt=Date.now();
        o.ownerTelegramAlert.ownerKey=ownerKey;
        o.ownerTelegramAlert.messageId=messageId;
        try{save();}catch(e){}
        if(o.status!=='pending')refreshOwnerAlertMessage(o);
        return true;
      }
      try{save();}catch(e){}
      scheduleOwnerAlertRetry(o);
      return false;
    }catch(e){return false;}
  })();
  ownerAlertInFlight.set(o.id,run);
  run.finally(()=>{if(ownerAlertInFlight.get(o.id)===run)ownerAlertInFlight.delete(o.id);});
  return run;
}
// تحديث رسالة التنبيه بعد أي قرار (تيليجرام/لوحة/بوابة/انتهاء): الحالة
// الجديدة من غير أزرار لو الطلب ما عادش معلقًا، فلا ضغطة قديمة تشتغل.
function refreshOwnerAlertMessage(o){
  try{
    if(!telegramConfigured()||!isPlainObject(o)||o.payWith!=='cash')return false;
    const alert=isPlainObject(o.ownerTelegramAlert)?o.ownerTelegramAlert:null;
    if(!alert||!alert.messageId)return false;
    const link=decryptOwnerTelegram();
    if(!link||alert.ownerKey!==ownerTelegramAlertOwnerKey(link))return false;
    const extra=o.status==='pending'?ownerTelegramKeyboard(o)
      :{reply_markup:{inline_keyboard:[]}};
    telegramApiCall('editMessageText',Object.assign(
      {chat_id:link.chatId,message_id:alert.messageId,text:ownerTelegramAlertText(o)},extra))
      .catch(()=>false);
    return true;
  }catch(e){return false;}
}
// عند ربط المالك أو تشغيل السيرفر: تنبيه للطلبات النقدية المعلقة اللي
// لسه ما اتبعتلهاش تنبيه (أحدث 20)، من غير تكرار للي اتبعت قبل كده.
let pendingOwnerAlertsScanTimer=null;
function schedulePendingOwnerAlertsScan(){
  if(pendingOwnerAlertsScanTimer)return;
  pendingOwnerAlertsScanTimer=setTimeout(()=>{
    pendingOwnerAlertsScanTimer=null;
    try{notifyPendingOwnerAlerts();}catch(e){}
  },Math.max(1000,OWNER_TELEGRAM_RETRY_BASE_MS));
  if(pendingOwnerAlertsScanTimer.unref)pendingOwnerAlertsScanTimer.unref();
}
function notifyPendingOwnerAlerts(){
  const link=telegramConfigured()?decryptOwnerTelegram():null;
  if(!link)return 0;
  const ownerKey=ownerTelegramAlertOwnerKey(link);
  // المؤهل للتنبيه التلقائي: معلق نقدي لسه ما اتبعتش للحساب الحالي،
  // ومحاولاته التلقائية ما خلصتش. اللي خلصت محاولاته يفضل لزر إعادة
  // الإرسال اليدوي في اللوحة، ولا يحجز مكان غيره في الدفعة ولا يخلي
  // المسح يعيد نفسه للأبد. الأقدم الأول: المنتظر من زمان قبل الجديد.
  const eligible=db.orders.filter(o=>{
    if(o.payWith!=='cash'||o.status!=='pending')return false;
    const alert=isPlainObject(o.ownerTelegramAlert)?o.ownerTelegramAlert:null;
    if(alert&&alert.ownerKey===ownerKey&&alert.sentAt)return false;
    if(alert&&alert.ownerKey===ownerKey&&(alert.attempts||0)>=OWNER_TELEGRAM_MAX_ATTEMPTS)return false;
    return true;
  }).sort((x,y)=>String(x.createdAt||'').localeCompare(String(y.createdAt||'')));
  const pending=eligible.slice(0,20);
  for(const o of pending)notifyOwnerTelegramCashOrder(o,false).catch(()=>false);
  // أكتر من دفعة مؤهلة: مسح لاحق يكمل الباقي بدل ما يفضل صامتًا.
  if(eligible.length>pending.length)schedulePendingOwnerAlertsScan();
  return pending.length;
}
// زرار قائمة الأوامر في شات البوت: العميل يدوس الزرار ويختار الأمر
// بدل ما يكتبه. بيتنادى مرة واحدة بس عند إقلاع السيرفر، ولو تيليجرام
// مش مهيأ أو النداء فشل، السيرفر بيكمل عادي وإثبات الرقم والرد على
// الأسئلة ما بيتأثروش. المفتاح من متغيرات البيئة بس ولا يُطبع أبدًا.
let telegramMenuSetupStarted=false;
function setupTelegramMenuButton(){
  if(telegramMenuSetupStarted)return;
  telegramMenuSetupStarted=true;
  if(!telegramConfigured())return;
  try{
    telegramApiCall('setMyCommands',{commands:[
      {command:'start',description:'ابدأ وافتح القائمة'},
      {command:'help',description:'المساعدة والأسئلة'},
      {command:'support',description:'الدعم'},
      {command:'download',description:'تحميل أو تحديث التطبيق'},
    ]}).catch(()=>false);
    telegramApiCall('setChatMenuButton',{menu_button:{type:'commands'}}).catch(()=>false);
  }catch(e){/* فشل إعداد الزرار ما يوقعش السيرفر أبدًا */}
}
// ---------- رد بوت تيليجرام على أسئلة الناس ----------
// إجابات ثابتة وآمنة بس: مفيش قراءة لبيانات عميل أو طلب، ومفيش أسعار
// مخترعة، ومفيش وعد بشحن فوري/تلقائي أو مهام وإعلانات شغالة. البوت
// بيوجّه العميل للتطبيق أو دعم واتساب، وإثبات الرقم زي ما هو بالظبط.
const TELEGRAM_DOWNLOAD_URL='https://jo-data-server-production.up.railway.app/download/jo-data.apk';
const TELEGRAM_SUPPORT_URL='https://wa.me/20'+SUPPORT_WHATSAPP_NUMBER.slice(1);
const TELEGRAM_FAQ_TEXTS={
  menu:'أهلًا بيك في JO Data 👑✨\nانت مش مجرد عميل، انت شريك نجاحنا 🤝\nأنا هنا أساعدك في إثبات رقمك وأجاوب على أسئلتك.\nاختار من الأزرار اللي تحت، أو اكتب سؤالك على طول.',
  download:'📲 تحميل / تحديث\nاختار اللي محتاجه من الأزرار اللي تحت.',
  bundles:'📦 الباقات والأسعار\nاختار شركتك من الأزرار اللي تحت، وهنوضحلك تلاقي باقاتها وأسعارها النهائية في التطبيق ازاي، وكل باقة بسعرها النهائي واضح قدامك قبل ما تطلب، بدون أي مفاجآت 👑',
  bundles_vodafone:'🔴 باقات فودافون\nافتح التطبيق واختار «فودافون»، أو ابحث باسم الباقة اللي عايزها. هتلاقي كل باقة بسعرها النهائي مكتوب بوضوح قبل ما تطلب. الأسعار بتتحدث في التطبيق، فاعتمد على السعر اللي شايفه هناك وقت الطلب، بدون أي مفاجآت 👑',
  bundles_etisalat:'🟢 باقات اتصالات\nافتح التطبيق واختار «اتصالات»، أو ابحث باسم الباقة اللي عايزها. هتلاقي كل باقة بسعرها النهائي مكتوب بوضوح قبل ما تطلب. الأسعار بتتحدث في التطبيق، فاعتمد على السعر اللي شايفه هناك وقت الطلب، بدون أي مفاجآت 👑',
  bundles_orange:'🟠 باقات أورانج\nافتح التطبيق واختار «أورانج»، أو ابحث باسم الباقة اللي عايزها. هتلاقي كل باقة بسعرها النهائي مكتوب بوضوح قبل ما تطلب. الأسعار بتتحدث في التطبيق، فاعتمد على السعر اللي شايفه هناك وقت الطلب، بدون أي مفاجآت 👑',
  bundles_we:'🟣 باقات WE\nافتح التطبيق واختار «WE»، أو ابحث باسم الباقة اللي عايزها. هتلاقي كل باقة بسعرها النهائي مكتوب بوضوح قبل ما تطلب. الأسعار بتتحدث في التطبيق، فاعتمد على السعر اللي شايفه هناك وقت الطلب، بدون أي مفاجآت 👑',
  order:'🛒 الطلب والدفع\nاختار اللي محتاجه من الأزرار اللي تحت.',
  verify:'✅ إثبات الرقم\nاختار طريقة الإثبات من الأزرار اللي تحت.',
  coins:'🪙 الكوينز والكسب\nاختار اللي محتاجه من الأزرار اللي تحت.',
  services:'🧾 خدمات وفواتير\nاختار الخدمة من الأزرار اللي تحت.',
  tracking:'🔎 تتبع الطلب\nاختار اللي محتاجه من الأزرار اللي تحت.',
  cancel:'🚫 عروض الإلغاء الرسمية\nاختار شركتك من الأزرار اللي تحت.',
  support:'💬 دعم JO Data\nاختار طريقة التواصل من الأزرار اللي تحت.',
  legal:'📜 الشروط والخصوصية\nاختار اللي عايز تعرفه من الأزرار اللي تحت 👑',
  legal_terms:'📜 شروط استخدام جو داتا\nهتلاقي شروط الاستخدام كاملة جوه التطبيق في قسم «شروط استخدام جو داتا» 👑 باختصار: طلبك بيتنفذ بعد تأكيد وصول المبلغ، الأسعار النهائية والرسوم واضحة قبل التأكيد، والكوينز ليها قواعدها المعلنة في التطبيق.',
  legal_privacy:'🔒 سياسة خصوصية جو داتا\nهتلاقي سياسة الخصوصية كاملة جوه التطبيق في قسم «سياسة خصوصية جو داتا» 👑 بياناتك عندنا لتنفيذ طلبك وخدمتك بس، ومش بنبيعها لحد، ومش بنطلب الرقم السري لمحفظتك أبدًا. ولو عايز تطلب حذف بياناتك، كلّم الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+'.',
  download_app:'📲 تحميل التطبيق\nحمّل JO Data من الرابط الرسمي ده:\n'+TELEGRAM_DOWNLOAD_URL+'\nنزّل الملف وثبّته، ولو موبايلك سألك عن السماح بالتثبيت وافق من الإعدادات.',
  download_update:'🔄 تحديث النسخة\nنزّل النسخة الجديدة من نفس الرابط الرسمي:\n'+TELEGRAM_DOWNLOAD_URL+'\nوثبّتها فوق النسخة اللي عندك على طول، وبياناتك وحسابك هيفضلوا زي ما هما. ما تمسحش التطبيق القديم قبل التحديث.',
  download_install:'🛠️ مشكلة في التثبيت\nاتأكد إن عندك مساحة فاضية على الموبايل، ونزّل الملف من الرابط الرسمي تاني. لو الموبايل منع التثبيت، اسمح بالتثبيت من المتصفح اللي نزّلت منه من إعدادات الموبايل. ولو لسه في مشكلة، كلّم الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+' وابعت صورة رسالة الخطأ.',
  order_how:'🛒 طريقة الطلب\n1) افتح التطبيق واختار الشركة والباقة أو الخدمة.\n2) اكتب الرقم اللي هيتشحن صح.\n3) اختار طريقة الدفع وحوّل المبلغ زي ما التطبيق موضّح.\n4) احتفظ بكود تتبع الطلب. طلبك بيتراجع وبيتنفذ بعد تأكيد وصول التحويل.',
  order_pay:'💳 طرق الدفع\nادفع بالطريقة اللي التطبيق موضّحها وقت الطلب، وحوّل المبلغ بالظبط زي ما هو مكتوب. في طلبات الخدمات والفواتير، رسوم خدمة JO Data نص جنيه (0.5 جنيه)، وبتظهر في تفصيل الإجمالي قبل تأكيد الطلب: مبلغ الخدمة أو الفاتورة + 0.5 = الإجمالي. مثال: فاتورة 19.5 جنيه إجماليها 20 جنيه. الرسوم واضحة قدامك قبل التأكيد، بدون أي مفاجآت 👑 احتفظ بإثبات التحويل وكود تتبع الطلب. متبعتش الرقم السري لمحفظتك لأي حد أبدًا، إحنا مش بنطلبه.',
  order_gift:'🎁 إهداء باقة\nمن التطبيق اختار الباقة، ودوس إهداء، واكتب رقم اللي هتهديه واسمه ورسالتك. الباقة هتتشحن على رقمه هو بعد تأكيد الدفع، وتقدر تتابع الطلب من حسابك.',
  verify_telegram:'✅ إثبات الرقم من تيليجرام\nافتح التطبيق وروح قسم «اكسب» ودوس «أكّد رقمي من تيليجرام»، وبعدين شارك رقمك من الزر الرسمي هنا في البوت. لازم تيليجرام يكون على نفس رقم حسابك الأساسي، والإثبات بيتم تلقائيًا.',
  verify_whatsapp:'✅ إثبات الرقم من واتساب\nافتح التطبيق وروح قسم «اكسب» وجهّز رسالة إثبات الرقم، وابعتها من واتسابك برقم حسابك نفسه إلى واتساب أعمال JO Data على '+FREE_WHATSAPP_VERIFICATION_NUMBER+'. الكود صالح 30 دقيقة، والرقم بيتأكد بعد مراجعة الرسالة والموافقة عليها، فاستنى شوية وارجع حدّث حالتك في التطبيق.',
  verify_problem:'⚠️ الرقم مختلف / مشكلة إثبات\nلازم رقم تيليجرام أو واتساب يكون هو رقم حسابك الأساسي نفسه، وكل جهاز ليه رقم أساسي واحد. لو شاركت رقم مختلف أو الرابط انتهى، ارجع للتطبيق ودوس زر الإثبات تاني عشان يوصلك رابط جديد. ولو لسه المشكلة موجودة، كلّم الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+'.',
  coins_earn:'🪙 اكسب كوينز\n20 كوينز = 1 جنيه، وتقدر تكسب لحد 100 كوينز في اليوم من كل الطرق مع بعض. هتلاقي الهدية الترحيبية وهدية اليوم وعجلة الحظ ودعوة الأصدقاء في قسم «اكسب»، والمهام والإعلانات هتظهر هناك لما تتفتح 👑',
  coins_redeem:'💰 استبدل الكوينز\nالاستبدال بيبدأ من 100 كوينز من الكوينز اللي كسبتها، من قسم «اكسب» في التطبيق. الكوينز اللي اشتريتها بتتصرف على الباقات جوه التطبيق بس. ولازم رقمك يكون مؤكد قبل الاستبدال.',
  coins_gift:'🎁 اهدي بالكوينز\nاختار الباقة من التطبيق وادفع بالكوينز، أو اهدي باقة لحد بتحبه من كوينزك بكتابة رقمه واسمه. لو الطلب اتلغى قبل التنفيذ، الكوينز بترجع لحسابك زي ما هي.',
  coins_referral:'👥 دعوة صديق\nهتلاقي رابط الدعوة بتاعك في قسم «اكسب». ابعته لصحابك، وكوينز الدعوة بتظهر معلقة وبتتفتح بعد ما صاحبك يأكد رقمه ويكمل نشاط مؤكد أو أول طلب مدفوع، في حدود حد الكسب اليومي.',
  services_gas:'🔥 الغاز\nمن قسم «خدمات» في التطبيق اختار الغاز وشركتك، واكتب بياناتك صح. المبلغ النهائي هيتأكد معاك قبل التنفيذ. رسوم خدمة JO Data نص جنيه (0.5 جنيه) ثابتة على طلبات الخدمات، وبتظهر في تفصيل الإجمالي قبل تأكيد الطلب: مبلغ الخدمة أو الفاتورة + 0.5 = الإجمالي اللي هتدفعه. مثال: فاتورة 19.5 جنيه إجماليها 20 جنيه. الرسوم واضحة قدامك قبل التأكيد، بدون أي مفاجآت 👑',
  services_electricity:'💡 الكهرباء\nمن قسم «خدمات» في التطبيق اختار الكهرباء وشركتك، واكتب بياناتك صح. المبلغ النهائي هيتأكد معاك قبل التنفيذ. رسوم خدمة JO Data نص جنيه (0.5 جنيه) ثابتة على طلبات الخدمات، وبتظهر في تفصيل الإجمالي قبل تأكيد الطلب: مبلغ الخدمة أو الفاتورة + 0.5 = الإجمالي اللي هتدفعه. مثال: فاتورة 19.5 جنيه إجماليها 20 جنيه. الرسوم واضحة قدامك قبل التأكيد، بدون أي مفاجآت 👑',
  services_water:'💧 المياه\nمن قسم «خدمات» في التطبيق اختار المياه وشركتك، واكتب بياناتك صح. المبلغ النهائي هيتأكد معاك قبل التنفيذ. رسوم خدمة JO Data نص جنيه (0.5 جنيه) ثابتة على طلبات الخدمات، وبتظهر في تفصيل الإجمالي قبل تأكيد الطلب: مبلغ الخدمة أو الفاتورة + 0.5 = الإجمالي اللي هتدفعه. مثال: فاتورة 19.5 جنيه إجماليها 20 جنيه. الرسوم واضحة قدامك قبل التأكيد، بدون أي مفاجآت 👑',
  services_landline:'☎️ خط أرضي ونت أرضي\nمن قسم «خدمات» في التطبيق اختار الخط الأرضي والنت الأرضي وشركتك، واكتب الرقم صح. المبلغ النهائي هيتأكد معاك قبل التنفيذ. رسوم خدمة JO Data نص جنيه (0.5 جنيه) ثابتة على طلبات الخدمات، وبتظهر في تفصيل الإجمالي قبل تأكيد الطلب: مبلغ الخدمة أو الفاتورة + 0.5 = الإجمالي اللي هتدفعه. مثال: فاتورة 19.5 جنيه إجماليها 20 جنيه. الرسوم واضحة قدامك قبل التأكيد، بدون أي مفاجآت 👑',
  tracking_status:'🔎 حالة الطلب\nلو ربطت تيليجرام من التطبيق، كود تتبع كل طلب جديد وتحديثات حالته هيوصلوك هنا تلقائيًا. وحالة طلبك بتبان كمان في التطبيق في طلباتك. عشان خصوصيتك، البوت مش بيعرض بيانات طلب قديم هنا. ولو عايز تلغي طلبك أو محتاج مساعدة، كلّم الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+' وابعت كود تتبع الطلب بس.',
  tracking_code:'🧾 كود التتبع\nكود تتبع الطلب بيظهرلك في التطبيق بعد ما تعمل الطلب، احتفظ بيه دايمًا. لو ضاع منك، هتلاقي طلبك في التطبيق، أو كلّم الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+' من رقمك.',
  tracking_late:'⏳ الطلب اتأخر\nالطلب بيتنفذ بعد مراجعة وتأكيد وصول التحويل، فاتأكد إنك حوّلت المبلغ بالظبط زي ما التطبيق موضّح. لو عدى وقت طويل، كلّم الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+' وابعت كود تتبع الطلب بس، من غير أي رقم سري.',
  cancel_vodafone:'🚫 إلغاء فودافون\nالكود الرسمي لإدارة باقتك وعروض الإلغاء في فودافون: *2000#\nالعرض حسب خطك وباقتك ومش مضمون لكل الخطوط. ومتديش أي كود أو رقم سري لحد بيكلمك على إنه من الشركة.',
  cancel_etisalat:'🚫 إلغاء اتصالات\nالكود الرسمي لإدارة باقتك وعروض الإلغاء في اتصالات: *566#\nالعرض حسب خطك وباقتك ومش مضمون لكل الخطوط. ومتديش أي كود أو رقم سري لحد بيكلمك على إنه من الشركة.',
  cancel_orange:'🚫 إلغاء أورانج\nالكود الرسمي لإدارة باقتك وعروض الإلغاء في أورانج: #0#\nالعرض حسب خطك وباقتك ومش مضمون لكل الخطوط. ومتديش أي كود أو رقم سري لحد بيكلمك على إنه من الشركة.',
  cancel_we:'🚫 إلغاء WE\nالكود الرسمي لإدارة باقتك وعروض الإلغاء في WE: *999#\nالعرض حسب خطك وباقتك ومش مضمون لكل الخطوط. ومتديش أي كود أو رقم سري لحد بيكلمك على إنه من الشركة.',
  support_whatsapp:'💬 الدعم واتساب\nكلّمنا واتساب على '+SUPPORT_WHATSAPP_NUMBER+'\n'+TELEGRAM_SUPPORT_URL+'\nابعت سؤالك أو كود تتبع الطلب، ومتشاركش الرقم السري لمحفظتك مع أي حد.',
  support_telegram:'💬 دعم تيليجرام\nإنت بتكلمنا هنا على البوت 👑 اختار من القائمة الرئيسية اللي تحت، أو اكتب سؤالك بكلمات بسيطة وهيرد عليك البوت. ولو محتاج حد يساعدك بنفسه، الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+'.',
  unknown:'معلش، مفهمتش سؤالك بالظبط 🙏\nاختار من الأزرار اللي تحت، أو اكتب سؤالك بكلمات بسيطة. ولو محتاج حد يساعدك، الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+'.',
  nontext:'وصلتني رسالتك 👑\nأنا أقدر أرد على الأسئلة المكتوبة. اكتب سؤالك، أو اختار من الأزرار اللي تحت.',
  busy:'رسايلك كتير ورا بعض 🙏 استنى دقيقة وجرّب تاني، أو كلّم الدعم واتساب على '+SUPPORT_WHATSAPP_NUMBER+'.'
};
function telegramFaqKeyboard(){
  return {reply_markup:{inline_keyboard:[
    [{text:'📲 تحميل / تحديث',callback_data:'faq:download'},{text:'📦 الباقات والأسعار',callback_data:'faq:bundles'}],
    [{text:'🛒 الطلب والدفع',callback_data:'faq:order'},{text:'✅ إثبات الرقم',callback_data:'faq:verify'}],
    [{text:'🪙 الكوينز والكسب',callback_data:'faq:coins'},{text:'🧾 خدمات وفواتير',callback_data:'faq:services'}],
    [{text:'🔎 تتبع الطلب',callback_data:'faq:tracking'},{text:'🚫 عروض الإلغاء',callback_data:'faq:cancel'}],
    [{text:'💬 الدعم',callback_data:'faq:support'},{text:'📜 الشروط والخصوصية',callback_data:'faq:legal'}],
    [{text:'🏠 القائمة الرئيسية',callback_data:'faq:menu'}],
  ]}};
}
// كل زرار رئيسي بيفتح اختيارات فرعية واضحة قبل الرد النصي، وكل رد
// فرعي معاه رجوع لقسمه والقائمة الرئيسية. مفيش أسعار مخترعة أو وعود.
const TELEGRAM_FAQ_SUBMENUS={
  download:[['📲 تحميل التطبيق','download_app'],['🔄 تحديث النسخة','download_update'],['🛠️ مشكلة في التثبيت','download_install']],
  bundles:[['🔴 فودافون','bundles_vodafone'],['🟢 اتصالات','bundles_etisalat'],['🟠 أورانج','bundles_orange'],['🟣 WE','bundles_we']],
  order:[['🛒 طريقة الطلب','order_how'],['💳 طرق الدفع','order_pay'],['🎁 إهداء باقة','order_gift']],
  verify:[['✈️ من تيليجرام','verify_telegram'],['💬 من واتساب','verify_whatsapp'],['⚠️ الرقم مختلف / مشكلة إثبات','verify_problem']],
  coins:[['🪙 اكسب كوينز','coins_earn'],['💰 استبدل الكوينز','coins_redeem'],['🎁 اهدي بالكوينز','coins_gift'],['👥 دعوة صديق','coins_referral']],
  services:[['🔥 غاز','services_gas'],['💡 كهرباء','services_electricity'],['💧 مياه','services_water'],['☎️ خط أرضي ونت أرضي','services_landline']],
  tracking:[['🔎 حالة الطلب','tracking_status'],['🧾 كود التتبع','tracking_code'],['⏳ الطلب اتأخر','tracking_late']],
  cancel:[['🔴 فودافون','cancel_vodafone'],['🟢 اتصالات','cancel_etisalat'],['🟠 أورانج','cancel_orange'],['🟣 WE','cancel_we']],
  support:[['💬 واتساب','support_whatsapp'],['✈️ تيليجرام / القائمة','support_telegram']],
  legal:[['📜 شروط استخدام جو داتا','legal_terms'],['🔒 سياسة خصوصية جو داتا','legal_privacy']],
};
const TELEGRAM_FAQ_PARENT={};
for(const [parent,items] of Object.entries(TELEGRAM_FAQ_SUBMENUS))
  for(const [,sub] of items)TELEGRAM_FAQ_PARENT[sub]=parent;
function telegramSubmenuKeyboard(topic){
  const items=TELEGRAM_FAQ_SUBMENUS[topic]||[];
  const rows=[];
  for(let i=0;i<items.length;i+=2)
    rows.push(items.slice(i,i+2).map(([text,sub])=>({text,callback_data:'faq:'+sub})));
  rows.push([{text:'🏠 القائمة الرئيسية',callback_data:'faq:menu'}]);
  return {reply_markup:{inline_keyboard:rows}};
}
function telegramBackKeyboard(parent){
  return {reply_markup:{inline_keyboard:[
    [{text:'⬅️ رجوع',callback_data:'faq:'+parent},{text:'🏠 القائمة الرئيسية',callback_data:'faq:menu'}],
  ]}};
}
function telegramFaqKeyboardFor(topic){
  if(TELEGRAM_FAQ_SUBMENUS[topic])return telegramSubmenuKeyboard(topic);
  if(TELEGRAM_FAQ_PARENT[topic])return telegramBackKeyboard(TELEGRAM_FAQ_PARENT[topic]);
  return telegramFaqKeyboard();
}
function normalizeFaqText(value){
  return String(value||'').slice(0,1000).toLowerCase()
    .replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[\u064B-\u065F\u0670\u0640]/g,'')
    .replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
    .replace(/ؤ/g,'و').replace(/ئ/g,'ي')
    .replace(/[^a-z0-9\u0600-\u06FF#* ]+/g,' ')
    .replace(/\s+/g,' ').trim();
}
function telegramFaqTopic(rawText){
  const t=' '+normalizeFaqText(rawText)+' ';
  const has=(...words)=>words.some(w=>t.includes(w));
  const carrier=()=>{
    if(has('المصريه للاتصالات')||/ (وي|we) /.test(t))return 'we';
    if(has('فودافون','vodafone'))return 'vodafone';
    if(has('اورانج','orange'))return 'orange';
    if(has('اتصالات','etisalat'))return 'etisalat';
    return '';
  };
  // الشروط والخصوصية: كلمة «شروط» لوحدها تروح للشروط، ولو الاتنين
  // مذكورين مع بعض يفتح قسم الشروط والخصوصية نفسه بزراريه.
  const wantsPrivacy=has('حذف بياناتي','احذف بياناتي','حذف حسابي','احذف حسابي','امسح حسابي','مسح حسابي','حذف الحساب','حذف حساب','احذف حساب','حذف بيانات','احذف بيانات','امسح بيانات','مسح بيانات','خصوصيه','خصوصيتي','بياناتي','privacy','delete my data','delete my account','delete account','remove my data');
  // «مشروط» (العرض مشروط بشراء) مش سؤال عن الشروط، فالكلمة لازم تبدأ
  // بنفسها أو بـ«ال/ب/و» قبلها، مش جزء من كلمة تانية.
  const wantsTerms=/(^| )(وال|ال|بال|لل|ب|و|ل)?شروط/.test(t)||has('terms','احكام الاستخدام');
  if(wantsPrivacy&&wantsTerms)return 'legal';
  if(wantsPrivacy)return 'legal_privacy';
  if(wantsTerms)return 'legal_terms';
  // تتبع الطلب وفروعه
  if(has('اتاخر','تاخير','لسه موصلش','موصلش','متاخر','order is late','my order is late')||/\b(late|delayed)\b/.test(t))return 'tracking_late';
  if(has('كود التتبع','كود تتبع','رقم التتبع'))return 'tracking_code';
  if(has('تتبع','طلبى فين','طلبي فين','حاله الطلب','حالة الطلب','الطلب وصل','وصل الطلب','tracking','order status','فين الطلب','حاله طلبي','my order','where is my order'))return 'tracking_status';
  // إلغاء طلب العميل نفسه يروح لتتبع الطلب، مش عروض إلغاء باقات الشركات.
  if(has('الغي','الغاء','cancel')&&has('طلبي','الطلب','الغي طلب','الغاء طلب','my order','cancel order')&&
     !has('عرض الالغاء','عروض الالغاء'))return 'tracking_status';
  // عروض الإلغاء: شركة معينة تروح لفرعها
  if(has('الغاء','إلغاء','كنسله','كنسلة','الغي','cancel','عرض الالغاء','عروض الالغاء')){
    const c=carrier();return c?'cancel_'+c:'cancel';
  }
  // تثبيت التطبيق نفسه قبل إثبات الرقم: «اثبت التطبيق» مش إثبات رقم.
  if(has('اثبت التطبيق','اثبت البرنامج','تثبيت التطبيق','مش عارف اثبت التطبيق','التطبيق مش بيتثبت','مش بيتثبت','بيتثبت','يتثبت','تثبيت','install'))return 'download_install';
  // إثبات الرقم وفروعه
  if(has('اثبات','اثبت','ثبت رقمي','اوثق','إثبات','تاكيد الرقم','تأكيد الرقم','اكد رقمي','أكد رقمي','توثيق','verify','verification','شارك رقم')){
    if(has('مختلف','مشكله','مشكلة','مش نافع','منفعش','انتهي','انتهى','غلط'))return 'verify_problem';
    if(has('واتساب','whatsapp'))return 'verify_whatsapp';
    if(has('تيليجرام','تليجرام','telegram'))return 'verify_telegram';
    return 'verify';
  }
  // تحميل / تحديث وفروعه
  if(has('تثبيت','بيتثبت','مش بيتثبت','install'))return 'download_install';
  if(has('تحديث','احدث','حدث التطبيق','ابديت','update'))return 'download_update';
  if(has('تحميل','تنزيل','داونلود','download','رابط التطبيق','لينك التطبيق','انزل التطبيق','أنزل التطبيق','احمل التطبيق','حمل التطبيق','نزل التطبيق','احمل البرنامج','حمل البرنامج','نزل البرنامج','عايز احمل','عايز انزل'))return 'download_app';
  // الهدية اليومية للكوينز قبل المياه: «يوميه» فيها «ميه» كجزء من الكلمة.
  if(has('هديه يوميه','الهديه اليوميه','يوميه','daily gift'))return 'coins_earn';
  // خدمات وفواتير وفروعها
  if(has('غاز'))return 'services_gas';
  if(has('كهربا','كهرباء','electricity','electric bill'))return 'services_electricity';
  if(/(^| )(ال)?(مياه|ميه)( |$)/.test(t))return 'services_water';
  if(has('ارضي','خط ارضي','نت ارضي','landline'))return 'services_landline';
  if(has('خدمات','فواتير','فاتوره','فاتورة','bill'))return 'services';
  // الكوينز وفروعها (قبل إهداء الباقة العام عشان «اهدي بالكوينز» تروح لفرعها)
  if(has('استبدال','استبدل','اصرف الكوينز'))return 'coins_redeem';
  if(has('احاله','إحالة','دعوه','دعوة','ريفيرال','referral','ادعو','دعيت'))return 'coins_referral';
  if(has('اهدي بالكوينز','اهداء بالكوينز','إهداء بالكوينز','ادفع بالكوينز','الدفع بالكوينز'))return 'coins_gift';
  if(has('اكسب','مهام','اعلانات','إعلانات','عجله','عجلة','هديه يوميه','الهديه'))return 'coins_earn';
  if(has('كوينز','coins'))return 'coins';
  // شحن رصيد/باقة: شركة معينة تروح لباقاتها، والعام لطريقة الطلب.
  // (بعد الخدمات والكوينز عشان «شحن كهرباء» و«اشحن كوينز» ما يتسرقوش.)
  if(has('اشحن','شحن رصيد','اشحنلي','شحنلي','recharge')){
    const rc=carrier();return rc?'bundles_'+rc:'order_how';
  }
  // الطلب والدفع وفروعه
  if(has('اهداء باقه','إهداء باقة','اهدي باقه','اهدي حد','هديه لحد','gift'))return 'order_gift';
  if(has('اطلب','طريقه الطلب','طريقة الطلب','ازاي اطلب','اشتري','شراء','order'))return 'order_how';
  if(has('ادفع','دفع','محفظه','محفظة','كاش','تحويل','payment','pay'))return 'order_pay';
  if(has('طلب'))return 'order';
  // الدعم وفروعه
  if(has('دعم','مساعده','مساعدة','تواصل','support','اكلمكم','كلمكم','رقمكم','خدمه العملاء','خدمه عملاء','customer service','اكلم حد','اكلم شخص','اكلم مين','عايز اكلم')){
    if(has('تيليجرام','تليجرام','telegram'))return 'support_telegram';
    if(has('واتساب','whatsapp'))return 'support_whatsapp';
    return 'support';
  }
  if(has('واتساب','whatsapp'))return 'support_whatsapp';
  // الباقات: شركة معينة تروح لفرعها، والعام يفتح اختيار الشركة
  const c=carrier();
  if(c)return 'bundles_'+c;
  if(has('باقات','باقه','باقة','اسعار','أسعار','سعر','bundle','bundles','price','prices'))return 'bundles';
  if(has('تيليجرام','تليجرام','telegram'))return 'verify_telegram';
  if(has('سلام','اهلا','هاي','مساء الخير','صباح الخير','قايمه')||/(^| )(hi|hello|help|menu)( |$)/.test(t))return 'menu';
  return 'unknown';
}
// حد إغراق لكل شات/مستخدم في الرد على الأسئلة بس (إثبات الرقم برّه الحد ده).
const telegramFaqHits=new Map();
function telegramFaqRateLimited(chatId,fromId){
  const now=Date.now(),key=chatId+':'+fromId;
  let hits=(telegramFaqHits.get(key)||[]).filter(t=>now-t<60*1000);
  hits.push(now);
  if(telegramFaqHits.size>5000){
    for(const [k,v] of telegramFaqHits)if(!v.length||now-v[v.length-1]>=60*1000)telegramFaqHits.delete(k);
    // سقف صلب للذاكرة ضد مستخدمين مميزين بلا نهاية داخل الدقيقة.
    for(const k of telegramFaqHits.keys()){
      if(telegramFaqHits.size<=5000)break;
      if(k!==key)telegramFaqHits.delete(k);
    }
  }
  telegramFaqHits.set(key,hits);
  if(hits.length<=15)return 0;
  return hits.length===16?1:2; // 1 = رسالة تهدئة مرة واحدة، 2 = سكوت
}
function publicAccount(a){
  const today=resetDailyCounters(a);
  const stats=referralStats(a);
  // تقدم اليوم للعميل نفسه فقط (عجلة/هدية يومية/دين كوينز): أرقام صحيحة
  // منقّاة في ensureAccountFields، وبلا أي معرّف جهاز أو سر في الرد.
  return {phone:a.phone,name:a.name||'',coins:a.coins,earnedCoins:a.earnedCoins,purchasedCoins:a.purchasedCoins,pendingCoins:a.pendingCoins,refCode:a.refCode,
    referrals:a.referrals,invitedCount:stats.invitedCount,pendingReferralCount:stats.pendingCount,
    referralStats:stats,phoneVerified:isVerified(a),whatsappOtpAvailable:whatsappOtpConfigured(),freeWhatsappVerificationAvailable:true,telegramVerificationAvailable:telegramConfigured(),telegramLinked:!!telegramLinkForAccount(a),phoneVerificationPending:!!activeFreeVerificationForAccount(a),
    confirmedActivity:a.confirmedActivity,
    activityId:a.activityId,dailyEarned:a.dailyEarned,dailyEarnedDate:a.dailyEarnedDate,
    activityToday:a.activityToday,wheelSpinsToday:a.wheelSpinsToday,
    dailyGiftStreak:a.dailyGiftStreak,dailyGiftClaimedToday:a.dailyGiftDate===today,
    coinDebt:a.coinDebt,
    referralPending:!!a.referralPending,welcomeGiftClaimed:!!a.welcomeGiftClaimedAt,createdAt:a.createdAt||'',
    deviceBound:!!a.deviceId,pendingVerification:false,registrationPending:false};
}
// ---------- الرقم الأساسي لكل جهاز (تركاية محمد) ----------
// أول رقم يكمل التسجيل وإثبات الرقم يبقى الرقم الأساسي للجهاز ويتربط
// بيه، وأي رقم تاني من نفس الجهاز يترفض تلقائيًا برسالة مريحة من غير
// كشف الرقم الأساسي كامل (آخر رقمين بس). كود الإثبات للرقم الأساسي بس،
// ومحاولة رقم تاني لا تستهلك حد الأساسي ولا تمسح كوده. الحسابات القديمة
// المكررة من نفس الجهاز تتعلم في اللوحة كمحتاجة قرار محمد، من غير حذف
// ولا موافقة تلقائية على أي حساب.
function accountsOnDevice(deviceId){
  if(!deviceId)return [];
  return Object.values(db.accounts).filter(a=>a&&a.deviceId===deviceId);
}
function primaryAccountForDevice(deviceId){
  const list=accountsOnDevice(deviceId);
  if(!list.length)return null;
  const verified=list.filter(a=>isVerified(a));
  const pool=verified.length?verified:list;
  return pool.slice().sort((x,y)=>String(x.verifiedAt||x.createdAt||'').localeCompare(String(y.verifiedAt||y.createdAt||'')))[0];
}
function duplicateDeviceInfo(a){
  if(!a||!a.deviceId)return {duplicateDevice:false,isDevicePrimary:false,devicePrimaryPhone:'',duplicateNeedsOwnerDecision:false};
  const list=accountsOnDevice(a.deviceId);
  const primary=primaryAccountForDevice(a.deviceId);
  const duplicate=list.length>1;
  return {duplicateDevice:duplicate,isDevicePrimary:!!primary&&primary.phone===a.phone,
    devicePrimaryPhone:duplicate&&primary?primary.phone:'',
    duplicateNeedsOwnerDecision:duplicate&&!!primary&&primary.phone!==a.phone};
}
function duplicateDeviceGroups(){
  const byDevice=new Map();
  for(const a of Object.values(db.accounts)){
    if(!a||!a.deviceId)continue;
    if(!byDevice.has(a.deviceId))byDevice.set(a.deviceId,[]);
    byDevice.get(a.deviceId).push(a);
  }
  const groups=[];
  for(const list of byDevice.values()){
    if(list.length<2)continue;
    const primary=primaryAccountForDevice(list[0].deviceId);
    groups.push({primaryPhone:primary?primary.phone:'',phones:list.map(a=>a.phone),
      needsOwnerDecision:true});
  }
  return groups;
}
function maskedPrimaryPhone(phone){
  const p=normalizePhone(phone)||String(phone||'');
  return p.length>=5?p.slice(0,3)+'••••'+p.slice(-2):'••••';
}
function devicePrimaryMessage(primaryPhone){
  return 'الجهاز ده مسجل برقم أساسي (ينتهي بـ'+maskedPrimaryPhone(primaryPhone).slice(-2)+') 👑 كل جهاز ليه رقم أساسي واحد بس عشان نحمي حسابك وكوينزك. ادخل برقمك الأساسي، ولو غيّرت رقمك كلّمنا واتساب وهنساعدك.';
}
function sendDevicePrimaryReject(req,res,primaryPhone,code){
  return send(req,res,409,{error:devicePrimaryMessage(primaryPhone),
    code:code||'device_primary_number',primaryPhoneMasked:maskedPrimaryPhone(primaryPhone)});
}
// تسجيل معلق برقم بدأ إثباته فعلًا (ليه كود شغال): ده مرشح الرقم الأساسي،
// وأي رقم تاني من نفس الجهاز يترفض لحد ما يكمل، من غير مسح كوده أو حدّه.
function pendingPrimaryForDevice(deviceId,exceptPhone){
  prunePendingRegistrations();
  for(const v of Object.values(db.pendingRegistrations)){
    if(!isPlainObject(v)||v.deviceId!==deviceId)continue;
    const phone=normalizePhone(v.phone);
    if(!phone||phone===exceptPhone)continue;
    if(activeFreeVerification(phone,Date.now(),deviceId)||activeTelegramVerification(phone,Date.now(),deviceId))return v;
  }
  return null;
}
function adminAccount(a,statsMap){
  resetDailyCounters(a);
  const stats=referralStats(a,statsMap);
  const freeRecord=activeFreeVerificationForAccount(a);
  // بيانات صاحب الرقم المسجلة للمالك بس: الاسم الحقيقي وكل بيانات
  // الحساب، من غير معرّف جهاز ولا أي سر أو كود إثبات غير كود الواتساب
  // اللي اللوحة بتعرضه أصلًا للمطابقة.
  return {phone:a.phone,name:registeredNameFor(a.phone,a.deviceId),refCode:typeof a.refCode==='string'?a.refCode:'',coins:a.coins,earnedCoins:a.earnedCoins,purchasedCoins:a.purchasedCoins,pendingCoins:a.pendingCoins,
    phoneVerified:isVerified(a),
    phoneVerifiedMethod:typeof a.phoneVerifiedMethod==='string'?a.phoneVerifiedMethod:'',
    verifiedAt:typeof a.verifiedAt==='string'?a.verifiedAt:'',
    telegramVerificationPending:!!activeTelegramVerification(a.phone,Date.now(),a.deviceId),telegramLinked:!!telegramLinkForAccount(a),
    freeVerification:freeRecord?{code:freeRecord.code,createdAt:new Date(freeRecord.createdAt).toISOString(),
      expiresAt:new Date(freeRecord.expiresAt).toISOString()}:null,
    confirmedActivity:a.confirmedActivity,referrals:a.referrals,
    invitedCount:stats.invitedCount,pendingReferralCount:stats.pendingCount,
    referralEarnedCoins:Math.max(0,Math.floor(Number(a.referralEarnedCoins)||0)),
    dailyEarned:Math.max(0,Math.floor(Number(a.dailyEarned)||0)),
    coinDebt:Math.max(0,Math.floor(Number(a.coinDebt)||0)),
    welcomeGiftClaimed:!!a.welcomeGiftClaimedAt,createdAt:a.createdAt||'',
    ...duplicateDeviceInfo(a)};
}
// ---------- إثبات الرقم قبل ربط الحساب بالجهاز (7.6) ----------
// التسجيل الجديد لا ينشئ حسابًا ولا يربط جهازًا ولا يحجز الرقم: يبقى
// «تسجيل معلق» لحد ما صاحب الرقم يثبته من واتساب رقمه نفسه، وساعتها
// بس يتنشئ الحساب (أو يتربط الحساب الموجود المفكوك) بالجهاز ده.
// الحسابات الحالية المربوطة والمتحقق منها والكوينز والطلبات زي ما هي.
const PENDING_REGISTRATION_TTL_MS=7*24*60*60*1000;
function pendingKey(phone,deviceId){return phone+'|'+deviceId;}
function prunePendingRegistrations(now){
  const at=now||Date.now();
  for(const [key,v] of Object.entries(db.pendingRegistrations))
    if(!isPlainObject(v)||Number(v.expiresAt)<=at)delete db.pendingRegistrations[key];
}
function findPendingRegistration(phone,deviceId){
  prunePendingRegistrations();
  const v=db.pendingRegistrations[pendingKey(phone,deviceId)];
  return isPlainObject(v)?v:null;
}
function deletePendingRegistrationsForPhone(phone){
  for(const [key,v] of Object.entries(db.pendingRegistrations))
    if(isPlainObject(v)&&normalizePhone(v.phone)===phone)delete db.pendingRegistrations[key];
}
function publicPendingAccount(pending){
  // شكل حساب مؤقت للعرض بس: من غير كوينز ولا كود إحالة ولا أي بيانات
  // من حساب موجود، عشان اللي بيحاول يسجل برقم غيره ما يشوفش حاجة.
  return {phone:pending.phone,name:pending.name||'',coins:0,earnedCoins:0,purchasedCoins:0,
    pendingCoins:0,refCode:'',referrals:0,invitedCount:0,pendingReferralCount:0,
    referralStats:{unlocked:0,earnedCoins:0,pendingCoins:0,pendingFromInvites:0,pendingFromFriend:0,recent:[],invited:0,invitedCount:0,pending:0,pendingCount:0},
    phoneVerified:false,whatsappOtpAvailable:whatsappOtpConfigured(),
    freeWhatsappVerificationAvailable:true,telegramVerificationAvailable:telegramConfigured(),
    phoneVerificationPending:!!activeFreeVerification(pending.phone,Date.now(),pending.deviceId),
    confirmedActivity:0,activityId:'',dailyEarned:0,dailyEarnedDate:cairoDay(),
    activityToday:0,wheelSpinsToday:0,dailyGiftStreak:0,dailyGiftClaimedToday:false,
    coinDebt:0,referralPending:false,welcomeGiftClaimed:false,
    createdAt:new Date(pending.createdAt||Date.now()).toISOString(),
    deviceBound:false,pendingVerification:true,registrationPending:true};
}
function adminPendingRegistration(pending){
  const freeRecord=activeFreeVerification(pending.phone,Date.now(),pending.deviceId);
  return {phone:pending.phone,name:cleanAccountName(pending.name)||registeredNameFor(pending.phone,pending.deviceId),coins:0,earnedCoins:0,purchasedCoins:0,
    pendingCoins:0,phoneVerified:false,pendingRegistration:true,
    existingAccount:pending.existingAccount===true,
    existingBoundToOtherDevice:(()=>{const a=findAccount(pending.phone);
      return !!(a&&a.deviceId&&a.deviceId!==pending.deviceId);})(),
    freeVerification:freeRecord?{code:freeRecord.code,
      createdAt:new Date(freeRecord.createdAt).toISOString(),
      expiresAt:new Date(freeRecord.expiresAt).toISOString()}:null,
    confirmedActivity:0,referrals:0,invitedCount:0,pendingReferralCount:0,
    welcomeGiftClaimed:false,
    duplicateDevice:!!primaryAccountForDevice(pending.deviceId),
    duplicateNeedsOwnerDecision:!!primaryAccountForDevice(pending.deviceId),
    createdAt:new Date(pending.createdAt||Date.now()).toISOString()};
}
// إتمام التسجيل بعد إثبات الرقم: إنشاء الحساب أو ربط الموجود المفكوك
// بنفس كوينزه وطلباته، وتسجيل الإحالة المعلقة، وحذف باقي التسجيلات
// المعلقة لنفس الرقم. لو الجهاز اتربط بحساب تاني في النص، تعارض واضح.
function finalizePendingRegistration(pending,method){
  const phone=pending.phone,deviceId=pending.deviceId;
  let acc=findAccount(phone);
  if(acc&&acc.deviceId&&acc.deviceId!==deviceId)
    return {error:'account already registered on another device'};
  const other=Object.values(db.accounts).find(a=>a!==acc&&a.deviceId===deviceId);
  if(other)return {error:devicePrimaryMessage(other.phone),code:'device_primary_number',primaryPhoneMasked:maskedPrimaryPhone(other.phone)};
  const isNew=!acc;
  if(isNew){
    acc=ensureAccountFields({phone,deviceId,name:cleanAccountName(pending.name),coins:0,pendingCoins:0,
      refCode:newRefCode(),referrals:0,phoneVerified:true,confirmedActivity:0,
      createdAt:new Date().toISOString()});
    db.accounts[phone]=acc;
  }else{
    ensureAccountFields(acc);
    acc.deviceId=deviceId;
    acc.deviceReboundAt=new Date().toISOString();
    syncAccountName(acc,pending.name);
  }
  acc.phoneVerified=true;acc.deviceVerified=false;acc.verified=false;
  acc.verifiedAt=new Date().toISOString();
  acc.phoneVerifiedMethod=method||'whatsapp_free_owner_approved';
  let referralStatus='none';
  const code=String(pending.ref||'').trim().toUpperCase();
  if(code&&!acc.referredBy){
    const owner=accountByRef(code);
    if(!owner||code===String(acc.refCode||'').toUpperCase()||owner.phone===phone||owner.deviceId===deviceId)
      referralStatus='invalid';
    else if(referralsToday(owner.refCode)>=REFERRAL_DAILY_LIMIT){
      acc.referralDeferredCode=code;referralStatus='daily_limit_deferred';
    }else{attachReferral(acc,owner);referralStatus='pending';}
  }
  deletePendingRegistrationsForPhone(phone);
  deleteFreeVerificationsForPhone(phone);deleteTelegramVerificationsForPhone(phone);
  delete db.phoneOtps[phone];
  applyStoredPaidOrderFlag(acc);
  tryUnlockReferral(acc);tryUnlockReferralsForOwner(acc);
  return {account:acc,referralStatus,isNew};
}
// ---------- إثبات الرقم بكود واتساب ----------
function otpCodeHash(phone,deviceId,code){
  return crypto.createHmac('sha256',WHATSAPP_OTP_PEPPER)
    .update(phone+'|'+deviceId+'|'+code).digest('hex');
}
function otpSendsToday(record,now){
  const sends=Array.isArray(record&&record.sends)?record.sends:[];
  return sends.filter(t=>Number.isFinite(Number(t))&&now-Number(t)<24*60*60*1000);
}
function otpGlobalSendsToday(now){
  let total=0;
  for(const record of Object.values(db.phoneOtps))total+=otpSendsToday(record,now).length;
  return total;
}
function prunePhoneOtps(now){
  for(const [phone,record] of Object.entries(db.phoneOtps)){
    if(!isPlainObject(record)){delete db.phoneOtps[phone];continue;}
    record.sends=otpSendsToday(record,now);
    if(record.expiresAt&&record.expiresAt<=now){
      delete record.codeHash;delete record.deviceId;delete record.expiresAt;delete record.attempts;
    }
    if(!record.codeHash&&!record.sends.length)delete db.phoneOtps[phone];
  }
}
// إرسال قالب Authentication الرسمي فقط. الكود يروح لواتساب العميل نفسه،
// ولا يرجع في الرد ولا يتسجل في اللوج. زر القالب لازم يكون Copy code.
function sendWhatsAppOtp(phone,code){
  return new Promise((resolve)=>{
    let url;
    try{
      url=new URL(WHATSAPP_GRAPH_API_BASE_URL+'/'+WHATSAPP_GRAPH_API_VERSION+'/'+
        encodeURIComponent(WHATSAPP_PHONE_NUMBER_ID)+'/messages');
    }catch(e){resolve(false);return;}
    const payload=JSON.stringify({
      messaging_product:'whatsapp',recipient_type:'individual',
      to:'20'+phone.slice(1),type:'template',
      template:{name:WHATSAPP_OTP_TEMPLATE_NAME,
        language:{code:WHATSAPP_OTP_TEMPLATE_LANGUAGE},
        components:[
          {type:'body',parameters:[{type:'text',text:code}]},
          {type:'button',sub_type:'copy_code',index:'0',
            parameters:[{type:'coupon_code',coupon_code:code}]},
        ]},
    });
    const lib=url.protocol==='https:'?https:http;
    const request=lib.request(url,{method:'POST',timeout:10000,headers:{
      'Authorization':'Bearer '+WHATSAPP_ACCESS_TOKEN,
      'Content-Type':'application/json','Content-Length':Buffer.byteLength(payload),
    }},(response)=>{
      let raw='';
      response.setEncoding('utf8');
      response.on('data',chunk=>{if(raw.length<65536)raw+=chunk;});
      response.on('end',()=>{
        let ok=response.statusCode>=200&&response.statusCode<300;
        if(ok){
          try{const data=JSON.parse(raw||'{}');ok=Array.isArray(data.messages)&&data.messages.length>0;}
          catch(e){ok=false;}
        }
        resolve(ok);
      });
    });
    request.on('timeout',()=>{request.destroy();resolve(false);});
    request.on('error',()=>resolve(false));
    request.end(payload);
  });
}

// ---------- حدود المحاولات ----------
// آخر قيمة في X-Forwarded-For أضافها بروكسي Railway؛ الأولى يكتبها العميل ويمكن تزويرها.
function isPrivateIp(ip){
  const v=String(ip||'').replace(/^::ffff:/i,'');
  if(v==='::1'||v==='127.0.0.1')return true;
  const m=v.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if(m){const a=Number(m[1]),b=Number(m[2]);
    return a===10||a===127||(a===172&&b>=16&&b<=31)||(a===192&&b===168)||(a===169&&b===254);}
  return /^(fc|fd|fe80):/i.test(v);
}
function clientIp(req){
  const remote=String(req.socket&&req.socket.remoteAddress||'unknown').replace(/^::ffff:/i,'');
  // X-Forwarded-For يُصدق فقط لو الاتصال جاي من بروكسي داخلي (Railway)؛
  // اتصال مباشر من الإنترنت يقدر يزوّر الهيدر فنتجاهله تمامًا.
  // وآخر قيمة في السلسلة هي اللي أضافها البروكسي، الأولى يكتبها العميل.
  if(isPrivateIp(remote)){
    const parts=String(req.headers['x-forwarded-for']||'').split(',');
    const forwarded=parts[parts.length-1].trim().replace(/^\[|\]$/g,'').split('%')[0].replace(/^::ffff:/i,'');
    const ipv4=/^\d{1,3}(\.\d{1,3}){3}$/.test(forwarded)&&forwarded.split('.').every(n=>Number(n)<=255);
    const ipv6=/^[0-9a-fA-F:]{3,45}$/.test(forwarded)&&forwarded.includes(':');
    if(ipv4||ipv6)return forwarded;
  }
  return remote;
}
const rateBuckets=new Map();
let rateBucketsLastSweep=0;
function rateLimitedKey(key,limit,windowMs){
  const now=Date.now();
  let b=rateBuckets.get(key);
  if(!b||now-b.start>=windowMs){b={start:now,count:0,windowMs};rateBuckets.set(key,b);}
  b.count++;
  if(rateBuckets.size>5000&&now-rateBucketsLastSweep>60000){
    rateBucketsLastSweep=now;
    for(const [k,v] of rateBuckets)if(now-v.start>=v.windowMs)rateBuckets.delete(k);
  }
  // سقف صلب للذاكرة: مفاتيح مميزة بلا نهاية (أرقام/أكواد/IPs مزورة)
  // لا تكبّر الخريطة للأبد؛ نشيل الأقدم ونحمي مفتاح الطلب الحالي.
  if(rateBuckets.size>10000)
    for(const k of rateBuckets.keys()){
      if(rateBuckets.size<=10000)break;
      if(k!==key)rateBuckets.delete(k);
    }
  return b.count>limit;
}
function rateLimited(req,key,limit,windowMs){
  return rateLimitedKey(key+':'+clientIp(req),limit,windowMs);
}
// قفل توكن المالك: عدّاد متزامن في الذاكرة (يُزاد قبل أي await فلا يلغيه التوازي)،
// وقفل تصاعدي حقيقي بعد 5 فشل من نفس IP: 1د، 5د، 25د، ساعة كحد أقصى.
const ownerAuthByIp=new Map();
let ownerGlobalFails={start:0,count:0};
async function requireOwner(req,res){
  if(!OWNER_TOKEN_VALID){send(req,res,503,{error:OWNER_AUTH_MESSAGE,code:'owner_token_'+OWNER_AUTH_STATUS.replace('-','_')});return false;}
  // طلب من غير توكن أصلًا ليس محاولة تخمين: 401 فوري من غير عدّ ولا قفل،
  // وإلا قفلت طلبات مجهولة (فحص/مسح) لوحة المالك على IP مشترك (CGNAT) حتى بالتوكن الصحيح.
  // التخمين الحقيقي لازم يبعت Authorization، فهو وحده الذي يُعدّ ويُقفل.
  if(!req.headers.authorization){send(req,res,401,{error:'unauthorized'});return false;}
  const ip=clientIp(req),now=Date.now();
  let st=ownerAuthByIp.get(ip);
  if(st&&st.lockUntil<=now&&now-st.lastFailAt>60*60*1000){ownerAuthByIp.delete(ip);st=null;}
  if(st&&st.lockUntil>now){
    const retryAfterSeconds=Math.ceil((st.lockUntil-now)/1000);
    res.setHeader('Retry-After',String(retryAfterSeconds));
    send(req,res,429,{error:'too many attempts, try later',retryAfterSeconds});
    return false;
  }
  if(isOwner(req)){ownerAuthByIp.delete(ip);return true;}
  // فشل: الزيادة متزامنة هنا قبل أي انتظار، فطلبات متوازية كثيرة تُعدّ كلها.
  if(!st){st={fails:0,level:0,lockUntil:0,lastFailAt:0};ownerAuthByIp.set(ip,st);}
  st.fails++;st.lastFailAt=now;
  if(now-ownerGlobalFails.start>=15*60*1000)ownerGlobalFails={start:now,count:0};
  ownerGlobalFails.count++;
  if(ownerAuthByIp.size>5000){
    for(const [k,v] of ownerAuthByIp)if(v.lockUntil<=now&&now-v.lastFailAt>60*60*1000)ownerAuthByIp.delete(k);
    // سقف صلب ضد نمو الذاكرة بتخمين موزع: نشيل الأقدم غير المقفول (المقفول يفضل).
    if(ownerAuthByIp.size>5000)
      for(const [k,v] of ownerAuthByIp){if(ownerAuthByIp.size<=5000)break;if(v.lockUntil<=now)ownerAuthByIp.delete(k);}
  }
  if(st.fails>=5){
    st.level++;
    const duration=Math.min(OWNER_LOCK_BASE_MS*Math.pow(5,st.level-1),60*60*1000);
    st.lockUntil=now+duration;st.fails=0;
    console.error('WARNING: owner auth locked for ip '+ip+' for '+Math.round(duration/1000)+'s after repeated failures');
    const retryAfterSeconds=Math.ceil(duration/1000);
    res.setHeader('Retry-After',String(retryAfterSeconds));
    send(req,res,429,{error:'too many attempts, try later',retryAfterSeconds});
    return false;
  }
  // إبطاء بسيط لكل فشل، وأقوى لو التخمين موزع على IPs كثيرة (بدون قفل عالمي يحبس المالك).
  await new Promise(r=>setTimeout(r,ownerGlobalFails.count>200?2000:300));
  send(req,res,401,{error:'unauthorized'});
  return false;
}
// ---------- الكوينز والإحالة ----------
// منح كوينز صحيحة فقط داخل حد 100 يوميًا (بتوقيت القاهرة). دين reversal يُسدد أولًا.
function creditWithinDailyCap(acc,amount,fromReferralPending){
  resetDailyCounters(acc);
  const requested=Math.max(0,Math.floor(Number(amount)||0));
  const room=Math.max(0,DAILY_EARN_CAP-acc.dailyEarned);
  const credited=Math.min(room,requested);
  const debtPaid=Math.min(acc.coinDebt,credited);
  acc.coinDebt-=debtPaid;
  acc.coins+=credited-debtPaid;acc.earnedCoins=(acc.earnedCoins||0)+credited-debtPaid;
  acc.dailyEarned+=credited;
  if(fromReferralPending)acc.pendingCoins=Math.max(0,acc.pendingCoins-credited);
  return credited;
}
function dailyRoom(acc){resetDailyCounters(acc);return Math.max(0,DAILY_EARN_CAP-acc.dailyEarned);}
function recordConfirmedActivity(acc,count){
  resetDailyCounters(acc);
  const n=Math.max(0,Math.floor(Number(count)||0));
  acc.confirmedActivity+=n;acc.activityToday+=n;
  return n;
}
function debitForReversal(acc,amount){
  ensureAccountFields(acc);
  const requested=Math.max(0,Math.floor(Number(amount)||0));
  // عكس كسب مهمة/إعلان يخصم من المكتسبة بس؛ المشتراة دفع العميل تمنها
  // فلا تُمس أبدًا، والباقي يبقى دينًا يُسدد من كسب جاي.
  const fromBalance=Math.min(acc.earnedCoins||0,requested);
  acc.earnedCoins=(acc.earnedCoins||0)-fromBalance;
  acc.coins-=fromBalance;
  const toDebt=requested-fromBalance;
  acc.coinDebt+=toDebt;
  return {debited:fromBalance,debtAdded:toDebt};
}
// رد كوينز مكتسبة محجوزة (طلب/استبدال اترفض): يسدد دين reversal الأول،
// وإلا العميل يسترد كوينز اتعكست مهمتها ويفضل الدين وهميًا.
function refundEarnedCoins(acc,amount){
  ensureAccountFields(acc);
  const n=Math.max(0,Math.floor(Number(amount)||0));
  const debtPaid=Math.min(acc.coinDebt,n);
  acc.coinDebt-=debtPaid;
  acc.coins+=n-debtPaid;acc.earnedCoins=(acc.earnedCoins||0)+n-debtPaid;
  return n-debtPaid;
}
function referralsToday(ownerCode){
  const today=cairoDay();
  return Object.values(db.accounts).filter(a=>String(a.referredBy||'').toUpperCase()===String(ownerCode).toUpperCase()&&a.referralCreatedDate===today).length;
}
// فتح الإحالة: فقط بعد إثبات الرقم + (15 نشاطًا مؤكدًا أو أول طلب مدفوع مؤكد سعره>0 ورقمه رقم الصديق نفسه).
function tryUnlockReferral(friend){
  if(!friend||!friend.referralPending||!friend.referredBy)return false;
  const ready=isVerified(friend)&&((friend.confirmedActivity||0)>=REFERRAL_ACTIVITY_REQUIRED||!!friend.referralPaidOrderConfirmed);
  if(!ready)return false;
  const owner=accountByRef(friend.referredBy);
  let changed=false;
  const friendDue=friend.referralPendingFriendCoins||0;
  if(friendDue>0){const c=creditWithinDailyCap(friend,friendDue,true);friend.referralPendingFriendCoins=friendDue-c;changed=changed||c>0;}
  const ownerDue=friend.referralPendingOwnerCoins||0;
  if(owner&&ownerDue>0){ensureAccountFields(owner);const c=creditWithinDailyCap(owner,ownerDue,true);owner.referralEarnedCoins=(owner.referralEarnedCoins||0)+c;friend.referralPendingOwnerCoins=ownerDue-c;changed=changed||c>0;}
  if((friend.referralPendingFriendCoins||0)<=0&&(friend.referralPendingOwnerCoins||0)<=0){
    friend.referralPending=false;friend.referralUnlockedAt=new Date().toISOString();
    if(owner&&!friend.referralCounted){owner.referrals=(owner.referrals||0)+1;friend.referralCounted=true;}
    changed=true;
  }
  return changed;
}
// باقي كوينز صاحب الرابط لو اتحجزت بحد اليوم: إعادة محاولة عند فتح صاحب الرابط حسابه،
// وإلا فضلت معلقة لحد ما الصديق نفسه يعمل نشاط/طلب جديد.
function tryUnlockReferralsForOwner(owner){
  if(!owner||!owner.refCode)return false;
  let changed=false;
  for(const a of Object.values(db.accounts)){
    if(a.referralPending&&String(a.referredBy||'').toUpperCase()===String(owner.refCode).toUpperCase())
      changed=tryUnlockReferral(a)||changed;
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
function tryAttachDeferred(friend){
  if(!friend||friend.referredBy||!friend.referralDeferredCode)return false;
  const owner=accountByRef(friend.referralDeferredCode);
  if(!owner||owner.phone===friend.phone||owner.deviceId===friend.deviceId)return false;
  if(referralsToday(owner.refCode)>=REFERRAL_DAILY_LIMIT)return false;
  attachReferral(friend,owner);return true;
}
// علم «أول طلب مدفوع مؤكد» بيتخزن على الرقم نفسه (paidOrderConfirmations)
// مش على الحساب بس: الصديق ممكن يطلب كاش ويتأكد طلبه قبل ما يسجل أصلًا،
// فالعلم يفضل محفوظ برقمه ويفتح إحالته بعد التسجيل وإثبات الرقم.
// طلب شحن كوينز لا يُحسب مدفوعًا إلا لو أكّده المالك وأُضيفت كوينزه فعلًا ولم يُلغَ بعدها.
function qualifyingPaidOrder(o,phone){
  return !!o&&normalizePhone(o.phone)===phone&&o.payWith==='cash'&&Number(o.price)>0&&
    (o.status==='confirmed'||o.status==='done')&&o.gift!==true&&
    (!normalizePhone(o.payerPhone)||normalizePhone(o.payerPhone)===normalizePhone(o.phone))&&
    (o.type!=='coin-topup'||(o.coinTopupCredited===true&&o.coinTopupReversed!==true));
}
// إعادة حساب العلم من الطلبات بعد تأكيد/إلغاء: لو لا طلب مدفوع مؤكد آخر
// يُسحب العلم من الرقم والحساب (الكوينز المفتوحة فعلًا لا تُسترد، لكن
// المعلقة لا تُفتح بسبب طلب أُلغي).
function refreshPaidOrderFlagForPhone(rawPhone){
  const phone=normalizePhone(rawPhone);
  if(!phone)return false;
  const order=db.orders.find(o=>qualifyingPaidOrder(o,phone));
  if(order){
    const previous=db.paidOrderConfirmations[phone];
    db.paidOrderConfirmations[phone]={phone,orderId:order.id||'',
      confirmedAt:(previous&&previous.confirmedAt)||new Date().toISOString()};
  }else delete db.paidOrderConfirmations[phone];
  const acc=findAccount(phone);
  if(acc)acc.referralPaidOrderConfirmed=!!order;
  return !!order;
}
function refreshPaidOrderFlag(acc){
  if(!acc)return;
  refreshPaidOrderFlagForPhone(acc.phone);
}
// عند إتمام التسجيل بعد الإثبات: العلم المخزن على الرقم (أو طلب مؤكد
// قديم من قبل تخزين العلم) يتنقل للحساب قبل محاولة فتح الإحالة.
function applyStoredPaidOrderFlag(acc){
  if(!acc)return false;
  const phone=normalizePhone(acc.phone);
  const stored=!!db.paidOrderConfirmations[phone];
  const order=db.orders.find(o=>qualifyingPaidOrder(o,phone));
  if(stored||order){
    acc.referralPaidOrderConfirmed=true;
    if(!stored)db.paidOrderConfirmations[phone]={phone,orderId:(order&&order.id)||'',
      confirmedAt:new Date().toISOString()};
    return true;
  }
  return false;
}
// طلب شحن كوينز مخزّن صالح فقط لو باقته من القائمة وسعره سعر السيرفر بالظبط ودفعه كاش.
function validCoinTopupOrder(o){
  return !!o&&o.type==='coin-topup'&&o.payWith==='cash'&&COIN_TOPUP_PACKS.includes(o.packCoins)&&
    Number(o.price)===o.packCoins/20;
}
// ---------- الموافقة التلقائية الآمنة ----------
// الكوينز المحجوزة فعليًا من حساب موثق على جهازه تُعتمد فورًا لدخول التنفيذ.
// النقدي لا يُعتمد إلا بتأكيد دفع رسمي موقّع من بوابة مستقبلية. التنفيذ الفعلي
// نفسه يظل يدويًا حتى ربط الموزع، فلا ادعاء اكتمال شحن هنا.
function autoApprovalEnabled(){return !isPlainObject(db.ownerSettings)||db.ownerSettings.autoApprovalEnabled!==false;}
function recordAutoApprovalAudit(item,orderType,reason,source){
  if(!Array.isArray(db.autoApprovalAudit))db.autoApprovalAudit=[];
  db.autoApprovalAudit.push({at:new Date().toISOString(),orderId:item.id,orderType,
    reason:String(reason||'').slice(0,80),source:String(source||'').slice(0,40)});
  if(db.autoApprovalAudit.length>500)db.autoApprovalAudit=db.autoApprovalAudit.slice(-500);
}
function creditCoinTopupOnce(o){
  if(!validCoinTopupOrder(o)||o.coinTopupCredited||o.coinTopupReversed)return false;
  const acc=findAccount(o.phone);if(!acc)return false;
  ensureAccountFields(acc);
  acc.coins+=o.packCoins;acc.purchasedCoins=(acc.purchasedCoins||0)+o.packCoins;
  o.coinTopupCredited=true;o.coinTopupCreditedCoins=o.packCoins;
  o.coinTopupCreditedAt=new Date().toISOString();return true;
}

// تغيير حالة طلب واحد بمصدر واحد للحقيقة: لوحة التحكم وزرّا تيليجرام
// المالك بيعدّوا من هنا، فالتأكيد/الرفض مرة واحدة وبنفس معالجة الكوينز
// (إضافة شراء الكوينز مرة واحدة، ورد المحجوز مرة واحدة، وعلم الإحالة).
// متزامنة بالكامل: الفحص والتغيير بلا await بينهما، فالضغط المكرر أو
// المتزامن يكسبه طرف واحد بس والتاني يلاقي الحالة اتغيرت.
function expireStalePendingCashOrder(o){
  if(!isPlainObject(o)||o.status!=='pending'||o.payWith!=='cash'||o.paymentConfirmedAt)return false;
  if(!(Date.parse(o.createdAt||'')<Date.now()-72*60*60*1000))return false;
  o.status='cancelled';o.expiredAt=new Date().toISOString();o.updatedAt=o.expiredAt;
  save();notifyTelegramNewOrder(o);refreshOwnerAlertMessage(o);notifyPendingOwnerAlerts();
  return true;
}
function applyOrderStatus(o,next,via){
  const was=o.status;
  if(!['pending','confirmed','done','cancelled','rejected'].includes(next))
    return {ok:false,status:400,error:'invalid status'};
  const allowed={pending:['pending','confirmed','done','cancelled','rejected'],
    confirmed:['confirmed','done','cancelled'],
    done:['done'],cancelled:['cancelled'],rejected:['rejected']};
  if(!(allowed[was]||[]).includes(next))
    return {ok:false,status:409,error:'invalid status transition',code:'invalid_status_transition',currentStatus:was};
  const isCoinTopup=o.type==='coin-topup';
  if(isCoinTopup&&!validCoinTopupOrder(o))
    return {ok:false,status:409,error:'طلب شحن الكوينز ده بياناته غير صالحة',code:'coin_topup_invalid_order'};
  const topupAccount=isCoinTopup?findAccount(o.phone):null;
  if(isCoinTopup&&(next==='confirmed'||next==='done')&&!o.coinTopupCredited&&!o.coinTopupReversed&&!topupAccount)
    return {ok:false,status:409,error:'حساب شحن الكوينز مش موجود، التأكيد اتوقف',code:'coin_topup_account_not_found'};
  if(isCoinTopup&&next==='cancelled'&&was==='confirmed'&&o.coinTopupCredited&&!o.coinTopupReversed){
    if(!topupAccount)
      return {ok:false,status:409,error:'حساب شحن الكوينز مش موجود، الإلغاء اتوقف',code:'coin_topup_account_not_found'};
    ensureAccountFields(topupAccount);
    if(topupAccount.coins<o.packCoins)
      return {ok:false,status:409,error:'مش قادر تلغي شحن الكوينز المؤكد لأن الكوينز اتصرفت والرصيد الحالي '+topupAccount.coins+' أقل من '+o.packCoins,
        code:'coin_topup_already_spent',balance:topupAccount.coins,packCoins:o.packCoins};
  }
  o.status=next;o.updatedAt=new Date().toISOString();
  if(was!==next&&(via==='telegram'||via==='panel')){
    o.ownerDecisionVia=via;o.ownerDecisionAt=o.updatedAt;
  }
  if(isCoinTopup&&(next==='confirmed'||next==='done')&&!o.coinTopupCredited&&!o.coinTopupReversed){
    ensureAccountFields(topupAccount);
    topupAccount.coins+=o.packCoins;topupAccount.purchasedCoins=(topupAccount.purchasedCoins||0)+o.packCoins;
    o.coinTopupCredited=true;
    o.coinTopupCreditedCoins=o.packCoins;
    o.coinTopupCreditedAt=new Date().toISOString();
  }
  if(isCoinTopup&&next==='cancelled'&&was==='confirmed'&&o.coinTopupCredited&&!o.coinTopupReversed){
    ensureAccountFields(topupAccount);
    const fromPurchased=Math.min(topupAccount.purchasedCoins||0,o.packCoins);
    topupAccount.purchasedCoins-=fromPurchased;
    topupAccount.earnedCoins=Math.max(0,(topupAccount.earnedCoins||0)-(o.packCoins-fromPurchased));
    topupAccount.coins-=o.packCoins;
    o.coinTopupReversed=true;
    o.coinTopupReversedAt=new Date().toISOString();
  }
  if((next==='cancelled'||next==='rejected')&&o.coinsHeld>0&&!o.coinsRefunded){
    const acc=findAccount(normalizePhone(o.payerPhone)||normalizePhone(o.accountPhone)||o.phone);
    if(acc){ensureAccountFields(acc);
      const rp=Math.max(0,Math.min(o.coinsHeld,Math.floor(Number(o.coinsHeldPurchased)||0)));
      acc.coins+=rp;acc.purchasedCoins=(acc.purchasedCoins||0)+rp;
      refundEarnedCoins(acc,o.coinsHeld-rp);}
    o.coinsRefunded=true;
  }
  if((o.status==='confirmed'||o.status==='done')&&qualifyingPaidOrder(o,normalizePhone(o.phone))){
    refreshPaidOrderFlagForPhone(o.phone);
    const acc=findAccount(o.phone);
    if(acc){ensureAccountFields(acc);tryUnlockReferral(acc);}
  }
  if(next==='cancelled'&&was==='confirmed'){
    const acc=findAccount(o.phone);
    if(acc)ensureAccountFields(acc);
    refreshPaidOrderFlagForPhone(o.phone);
  }
  return {ok:true,was};
}
function ownerOrderOut(o){
  const c=Object.assign({},o);
  // اسم صاحب الرقم الحقيقي المسجل جنب كل رقم في اللوحة: رقم اللي
  // هيتشحن وحساب الدافع، من غير معرّف جهاز أو أي بيانات حساسة زيادة.
  c.accountName=registeredNameFor(o.phone,o.deviceId,o.gift?'':o.customerName);
  const payer=normalizePhone(o.payerPhone)||normalizePhone(o.accountPhone);
  c.payerName=payer?registeredNameFor(payer,'',(o.payWith==='coins'||payer!==normalizePhone(o.phone))?o.customerName:''):'';
  delete c.deviceId;delete c.ipHash;delete c.telegramNotified;delete c.paymentEventId;
  const alert=isPlainObject(o.ownerTelegramAlert)?o.ownerTelegramAlert:null;
  delete c.ownerTelegramAlert;
  const currentOwnerLink=decryptOwnerTelegram();
  c.ownerTelegramAlertSent=!!(alert&&alert.sentAt&&currentOwnerLink&&
    alert.ownerKey===ownerTelegramAlertOwnerKey(currentOwnerLink));
  c.ownerTelegramAlertAttempts=alert?alert.attempts||0:0;
  return c;
}
function autoApproveOrder(o,reason,source){
  if(!autoApprovalEnabled()||!isPlainObject(o)||o.status!=='pending')return false;
  if(o.type==='coin-topup'&&!validCoinTopupOrder(o))return false;
  if(o.type==='coin-topup'&&!findAccount(o.phone))return false;
  o.status='confirmed';o.updatedAt=new Date().toISOString();
  o.autoApprovedAt=o.updatedAt;o.autoApprovalReason=reason;o.autoApprovalSource=source;
  if(o.type==='coin-topup')creditCoinTopupOnce(o);
  recordAutoApprovalAudit(o,o.type||'bundle',reason,source);
  if(qualifyingPaidOrder(o,normalizePhone(o.phone))){
    refreshPaidOrderFlagForPhone(o.phone);
    const acc=findAccount(o.phone);
    if(acc){ensureAccountFields(acc);tryUnlockReferral(acc);}
  }
  return true;
}
function autoApproveRedemption(r){
  if(!autoApprovalEnabled()||!isPlainObject(r)||r.status!=='pending')return false;
  r.status='approved';r.updatedAt=new Date().toISOString();
  r.autoApprovedAt=r.updatedAt;r.autoApprovalReason='coins_held';r.autoApprovalSource='coins';
  recordAutoApprovalAudit(r,'redemption','coins_held','coins');
  return true;
}
function paymentExpiryFromNow(){return new Date(Date.now()+PAYMENT_CONFIRMATION_TTL_MS).toISOString();}
function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function rawQuery(req){const i=String(req.url||'').indexOf('?');return i===-1?'':String(req.url).slice(i+1);}
function isIntegerString(s){return /^-?\d+$/.test(String(s||'').trim());}
// ---------- أكواد طلبات/استبدال أطول مع فحص تصادم ----------
function newCode(prefix,existingIds){
  for(let attempt=0;attempt<50;attempt++){
    const code=prefix+crypto.randomBytes(6).toString('hex').toUpperCase(); // 12 خانة hex
    if(!existingIds.has(code))return code;
  }
  return prefix+crypto.randomBytes(10).toString('hex').toUpperCase();
}
function newOrderId(){return newCode('MRJ-',new Set(db.orders.map(o=>o.id)));}
function newRedemptionId(){return newCode('RDM-',new Set(db.redemptions.map(r=>r.id)));}
// ---------- idempotency ----------
function idempotencyKeyOf(req,b){
  const raw=b.idempotencyKey!==undefined?b.idempotencyKey:(b.idempotency_key!==undefined?b.idempotency_key:req.headers['idempotency-key']);
  if(raw===undefined||raw===null||raw==='')return '';
  if(typeof raw!=='string')return null;
  const key=raw.trim();
  if(key.length<8||key.length>128)return null; // موجود لكن غير صالح
  return key;
}
function idempotencyStoreKey(scope,key){
  return crypto.createHash('sha256').update(scope+':'+key).digest('hex');
}
function idempotencyLookup(scope,key){
  if(!key)return null;
  const rec=db.idempotency[idempotencyStoreKey(scope,key)];
  return isPlainObject(rec)?rec:null;
}
function idempotencyRecord(scope,key,type,refId,phone,fingerprint){
  if(!key)return;
  db.idempotency[idempotencyStoreKey(scope,key)]={type,refId,phone,fingerprint:fingerprint||'',createdAt:new Date().toISOString()};
}
function idempotencyConflict(rec,fingerprint){
  return !!(rec&&rec.fingerprint&&fingerprint&&rec.fingerprint!==fingerprint);
}
// ---------- مطابقة الكتالوج للطلبات ----------
function normalizeCarrierText(value){
  return String(value||'').trim().toLowerCase()
    .replace(/[إأآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\s_-]+/g,'');
}
const CARRIER_ALIASES={
  vodafone:'vodafone','فودافون':'vodafone',
  etisalat:'etisalat','اتصالات':'etisalat',
  orange:'orange','اورانج':'orange','أورانج':'orange',
  we:'we','وي':'we','المصريه':'we','المصرية':'we'
};
function resolveCarrierKey(input){
  const wanted=normalizeCarrierText(input);
  if(!wanted)return null;
  if(CARRIER_ALIASES[wanted])return CARRIER_ALIASES[wanted];
  for(const k of CARRIER_KEYS){
    const car=db.catalog.carriers&&db.catalog.carriers[k];
    if(car&&normalizeCarrierText(car.name)===wanted)return k;
  }
  return null;
}
function findBundleInCarrier(carrierKey,bundleInput){
  const car=db.catalog.carriers&&db.catalog.carriers[carrierKey];
  if(!car||!Array.isArray(car.bundles))return null;
  const wanted=String(bundleInput||'').trim();
  if(!wanted)return null;
  return car.bundles.find(bun=>String(bun.name||'').trim()===wanted||
    (bun.id!==undefined&&String(bun.id)===wanted))||null;
}
// التحقق من طلب (كاش أو كوينز) ضد كتالوج السيرفر: الباقة موجودة، الشركة صح، السعر من السيرفر.
// الشركة اختيارية فقط لو اسم الباقة فريد في الكتالوج كله (توافق الشحن السريع)، ولو ذُكرت لازم تطابق.
function lookupOrderBundle(b){
  const bundleInput=b.bundle!==undefined?b.bundle:(b.bundleName!==undefined?b.bundleName:b.bundleId);
  if(bundleInput===undefined||(typeof bundleInput!=='string'&&typeof bundleInput!=='number')||String(bundleInput).trim()==='')
    return {error:'bundle required',status:400};
  if(b.carrier!==undefined&&typeof b.carrier!=='string')return {error:'unknown carrier',status:400};
  const carrierInput=b.carrier!==undefined?b.carrier.trim():'';
  let carrierKey=carrierInput?resolveCarrierKey(carrierInput):null;
  if(carrierInput&&!carrierKey)return {error:'unknown carrier',status:400};
  let bundle=null;
  if(carrierKey){
    bundle=findBundleInCarrier(carrierKey,bundleInput);
    if(!bundle)return {error:'unknown bundle',status:400};
  }else{
    const matches=[];
    for(const k of CARRIER_KEYS){
      const found=findBundleInCarrier(k,bundleInput);
      if(found)matches.push({carrierKey:k,bundle:found});
    }
    if(!matches.length)return {error:'unknown bundle',status:400};
    if(matches.length>1)return {error:'carrier required',status:400};
    carrierKey=matches[0].carrierKey;bundle=matches[0].bundle;
  }
  if(bundle.needsConfirmation===true)
    return {error:'الباقة دي محتاجة تأكيد الأول ومش متاحة للطلب دلوقتي',code:'bundle_needs_confirmation',status:400};
  const price=Number(bundle.price);
  if(!Number.isFinite(price)||price<=0)return {error:'unknown bundle',status:400};
  const car=db.catalog.carriers[carrierKey];
  return {carrierKey,carrierName:car.name||carrierKey,bundle,price};
}
// ---------- AdMob rewarded SSV ----------
// صيغة الربط المطلوبة من التطبيق عند عرض الإعلان المكافئ:
//   user_id     = account.activityId
//   custom_data = account.activityId (من غير deviceId؛ الصيغة القديمة
//   activityId:deviceId لسه مقبولة في الـcallback لو الجهاز مطابق)
let admobKeysCache={at:0,keys:{}};
let admobKeysInFlight=null;
let admobKeysLastFailAt=0;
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
        return resolve(fetchAdmobKeysFrom(next,redirectsLeft-1));
      }
      const chunks=[];let total=0;
      resp.on('data',c=>{total+=c.length;if(total>1024*1024){request.destroy(new Error('admob keys too large'));return;}chunks.push(c);});
      resp.on('end',()=>{
        if(resp.statusCode!==200)return reject(new Error('admob keys HTTP '+resp.statusCode));
        try{
          const parsed=JSON.parse(Buffer.concat(chunks).toString('utf8'));const keys={};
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
// كاش مفاتيح AdMob: أقل من 24 ساعة، طلب واحد متزامن فقط (in-flight)،
// ومهلة/تهدئة بعد الفشل حتى لا تتحول callbacks كثيرة إلى إغراق لخادم المفاتيح.
async function admobPublicKey(keyId){
  const now=Date.now(),age=now-admobKeysCache.at;
  if(age<12*60*60*1000&&admobKeysCache.keys[String(keyId)])return admobKeysCache.keys[String(keyId)];
  if(age<5*60*1000&&admobKeysCache.at&&!admobKeysCache.keys[String(keyId)])return null; // مفتاح غير معروف: لا إعادة جلب مع كل محاولة
  if(now-admobKeysLastFailAt<60*1000){
    if(admobKeysCache.keys[String(keyId)])return admobKeysCache.keys[String(keyId)]; // مفتاح مخزن عند تعذر الجلب
    throw new Error('admob keys fetch cooling down');
  }
  if(!admobKeysInFlight){
    let url;try{url=new URL(ADMOB_SSV_KEYS_URL);}catch(e){throw new Error('invalid ADMOB_SSV_KEYS_URL');}
    admobKeysInFlight=fetchAdmobKeysFrom(url,3)
      .catch(e=>{admobKeysLastFailAt=Date.now();throw e;})
      .finally(()=>{admobKeysInFlight=null;});
  }
  try{
    const keys=await admobKeysInFlight;
    return keys[String(keyId)]||null;
  }catch(e){
    if(admobKeysCache.keys[String(keyId)]){
      console.error('WARNING: admob keys fetch failed, using cached key:',e.message);
      return admobKeysCache.keys[String(keyId)];
    }
    throw e;
  }
}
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
  const params=Object.create(null);
  for(const pair of signedContent.split('&')){
    const eq=pair.indexOf('=');if(eq===-1)continue;
    const name=decodeURIComponent(pair.slice(0,eq).replace(/\+/g,' '));
    if(DANGEROUS_KEYS.has(name))throw new Error('dangerous parameter');
    if(Object.prototype.hasOwnProperty.call(params,name))throw new Error('duplicate parameter');
    params[name]=decodeURIComponent(pair.slice(eq+1).replace(/\+/g,' '));
  }
  params.key_id=keyId;
  return params;
}
// ---------- ayeT-Studios Offerwall S2S ----------
// التطبيق يمرّر external_identifier=account.activityId فقط (deviceId مفتاح حساب لا يخرج لشركة خارجية).
// التوقيع: header X-Ayetstudios-Security-Hash = HMAC-SHA256 بالمفتاح، على query بعد ترتيب الأسماء
// بايت-بايت وإعادة ترميزها بقواعد PHP urlencode (مسافة +، و* و~ تُرمّز). نرفض الأسماء المكررة/غير المدعومة.
// Weekly collection rate shown in the app (100% day 1 down to 40% day 7,
// then renews). Applied to task-network coin rewards only; the rewarded
// ad stays 1 coin. Whole coins, minimum 1.
const WEEKLY_RATES=[100,90,80,70,60,50,40];
function weeklyRatePercent(acc){
  let created=acc&&acc.createdAt?new Date(acc.createdAt):new Date();
  if(!Number.isFinite(created.getTime()))created=new Date();
  const dayMs=24*60*60*1000;
  const ageDays=Math.max(0,Math.floor((Date.parse(cairoDay()+'T12:00:00Z')-Date.parse(cairoDay(created)+'T12:00:00Z'))/dayMs));
  return WEEKLY_RATES[ageDays%7];
}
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
  const pairs=new Map(),values=Object.create(null);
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
// سجلات المعاملات: المؤكدة/المعكوسة نهائية (تكرارها duplicate)، أما المرفوضة لسبب قابل للتصحيح
// (رقم غير مُثبت، حساب/جهاز غير مطابق وقتها، إعداد placement) فلا تُحرق: إعادة إرسالها بعد التصحيح
// تُعالج من جديد مرة واحدة وتنجح، وبعد نجاحها تصبح نهائية.
function txIsTerminal(rec){
  return !!rec&&['confirmed','reversed','partially_reversed'].includes(rec.status);
}
function recordTx(txKey,fields){
  const previous=db.activityTransactions[txKey];
  const attempts=(previous&&Number(previous.attempts)||0)+1;
  db.activityTransactions[txKey]=Object.assign({},fields,{attempts,at:new Date().toISOString()});
  return db.activityTransactions[txKey];
}
// ---------- السيرفر ----------
const server=http.createServer(async(req,res)=>{
  try{
    if(!req.url||req.url.length>16384)return send(req,res,414,{error:'uri too long'});
    let u;
    try{u=new URL(req.url,'http://x');}
    catch(e){return send(req,res,400,{error:'invalid url'});}
    const p=u.pathname;
    if(req.method==='OPTIONS')return send(req,res,200,{});
    // أي طلب بيعدّل بيانات (أو callback بيمنح كوينز) لازم التخزين يكون شغال الأول،
    // وإلا 503 صريح والعميل/الشركة يعيدوا المحاولة بدل نجاح وهمي يضيع.
    const mutating=((req.method==='POST'||req.method==='PUT')&&p!=='/api/presence')
      ||(req.method==='GET'&&(p==='/api/admob/ssv'||p==='/api/ayet/callback'));
    // مسارات المالك بتوكن غلط/من غير توكن هتترفض 401/429 في requireOwner،
    // فلا داعي لفحص تخزين قبلها: إغراقها لا يلمس القرص أصلًا.
    const ownerOnlyPath=p.startsWith('/api/owner/')||p==='/api/catalog'&&req.method==='PUT'
      ||p==='/api/catalog/restore'||/^\/api\/orders\/[\w-]+\/status$/.test(p)
      ||/^\/api\/redeem\/[\w-]+\/status$/.test(p)||/^\/api\/accounts\/[^/]+\/verify$/.test(p)
      ||/^\/api\/phone-verification\/free-requests\/[^/]+\/(approve|reject)$/.test(p);
    if(mutating&&!(ownerOnlyPath&&!isOwner(req))&&!storageReady())
      return send(req,res,503,{ok:false,error:'التخزين مش متاح دلوقتي، جرّب تاني بعد شوية',code:'storage_unavailable'});
    if(p==='/api/health'&&req.method==='GET'){
      if(rateLimited(req,'health',600,60*1000))return send(req,res,429,{error:'too many requests'});
      // صحة عامة فقط: لا معرّفات شركات إعلانات/مهام ولا حالة ربط داخلية لأي زائر.
      const catalogBundles=CARRIER_KEYS.reduce((n,k)=>n+((db.catalog.carriers[k]||{}).bundles||[]).length,0);
      // الاسترجاع من النسخة الاحتياطية خدمة شغالة (ok) مع بقاء الحالة ظاهرة
      // للتشخيص في storage؛ البداية الفاضية بعد عزل التالف تظل ok:false تنبيهًا للمالك.
      return send(req,res,200,{ok:(storageStatus==='ok'||storageStatus==='recovered-from-backup')&&catalogBundles>0&&OWNER_TOKEN_VALID,ownerAuth:OWNER_AUTH_STATUS,ownerAuthMessage:OWNER_AUTH_MESSAGE,app:'JO Data',online:onlineCount(),storage:storageStatus,catalogVersion:db.catalog.version||0,dailyGiftStreakRewards:DAILY_GIFT_STREAK_REWARDS,wheelMaxSpinsPerDay:WHEEL_MAX_SPINS_PER_DAY,wheelActivityPerSpin:WHEEL_ACTIVITY_PER_SPIN,wheelPrizeCoins:WHEEL_PRIZE_COINS});
    }
    // إصدار التطبيق: التطبيق يقارن رقمه بالنسخة المستضافة المعلنة تلقائيًا،
    // ويعرض تنبيهًا اختياريًا بس لو في نسخة أحدث ورابط تنزيل https حقيقي.
    if(p==='/api/app-version'&&req.method==='GET'){
      if(rateLimited(req,'app-version',600,60*1000))return send(req,res,429,{error:'too many requests'});
      return send(req,res,200,publicAppUpdate(req));
    }
    if(p==='/api/owner/app-update'&&req.method==='GET'){
      if(!(await requireOwner(req,res)))return;
      return send(req,res,200,{appUpdate:publicAppUpdate(req),source:appUpdateSource(req)});
    }
    if(p==='/api/owner/app-update'&&req.method==='PUT'){
      if(!(await requireOwner(req,res)))return;
      const b=await body(req);
      const code=Math.floor(Number(b.latestVersionCode)||0);
      const name=String(b.latestVersionName||'').trim();
      const url=String(b.downloadUrl||'').trim();
      if(code<0||code>1000000||String(b.latestVersionCode).trim()===''||!/^\d+$/.test(String(b.latestVersionCode).trim()))
        return send(req,res,400,{error:'رقم الإصدار لازم يكون رقمًا صحيحًا (مثال: 47).'});
      if(name&&!/^[0-9]+(\.[0-9]+){0,3}$/.test(name))
        return send(req,res,400,{error:'اسم الإصدار لازم يكون أرقامًا ونقطًا (مثال: 5.6).'});
      if(url&&!validHttpsUrl(url))
        return send(req,res,400,{error:'رابط التنزيل لازم يبدأ بـ https:// ويكون رابطًا صحيحًا، أو سيبه فاضيًا لإيقاف التنبيه.'});
      if(code>0&&!name)
        return send(req,res,400,{error:'اكتب اسم الإصدار الظاهر للعميل (مثال: 5.6).'});
      db.appUpdate={latestVersionCode:code,latestVersionName:name,downloadUrl:validHttpsUrl(url)};
      save();
      return send(req,res,200,{ok:true,appUpdate:publicAppUpdate(req),source:appUpdateSource(req)});
    }
    // مفتاح الموافقة التلقائية: للمالك فقط، ولا يظهر للعملاء في أي رد عام.
    if(p==='/api/owner/auto-approval'&&req.method==='GET'){
      if(!(await requireOwner(req,res)))return;
      return send(req,res,200,{autoApproval:{enabled:autoApprovalEnabled(),
        paymentConfirmationConfigured:PAYMENT_CONFIRMATION_ENABLED,
        audit:(db.autoApprovalAudit||[]).slice(-50).reverse()}});
    }
    if(p==='/api/owner/auto-approval'&&req.method==='PUT'){
      if(!(await requireOwner(req,res)))return;
      const b=await body(req);
      if(typeof b.enabled!=='boolean')
        return send(req,res,400,{error:'اختار تشغيل أو إيقاف الموافقة التلقائية',code:'auto_approval_enabled_required'});
      if(!isPlainObject(db.ownerSettings))db.ownerSettings={};
      db.ownerSettings.autoApprovalEnabled=b.enabled;save();
      return send(req,res,200,{ok:true,autoApproval:{enabled:autoApprovalEnabled(),
        paymentConfirmationConfigured:PAYMENT_CONFIRMATION_ENABLED,
        audit:(db.autoApprovalAudit||[]).slice(-50).reverse()}});
    }
    // النسخ الاحتياطي: حالة وإنشاء وتنزيل للمالك فقط. لا مسار عام يعرض
    // بيانات العملاء، والملف نفسه بلا أي سر من متغيرات البيئة.
    if(p==='/api/owner/backup-status'&&req.method==='GET'){
      if(!(await requireOwner(req,res)))return;
      try{return send(req,res,200,{backup:await backupStatus()});}
      catch(e){return send(req,res,503,{error:'تعذر قراءة حالة النسخ الاحتياطي',code:'backup_status_failed'});}
    }
    if(p==='/api/owner/backup'&&req.method==='POST'){
      if(rateLimited(req,'owner-backup-create',30,60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!(await requireOwner(req,res)))return;
      await body(req);
      try{
        const result=await createBackup('manual',true);
        return send(req,res,200,{ok:true,backup:await backupStatus(),created:result.created});
      }catch(e){return send(req,res,503,{error:'تعذر إنشاء النسخة الاحتياطية دلوقتي',code:'backup_create_failed'});}
    }
    if(p==='/api/owner/backup/download'&&req.method==='GET'){
      if(rateLimited(req,'owner-backup-download',30,60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!(await requireOwner(req,res)))return;
      try{
        // أحدث نسخة فعلًا: لو البيانات اتغيرت من آخر نسخة نعمل واحدة جديدة الأول.
        await createBackup('download',false);
        const items=await listBackups();
        const latest=items[0];
        if(!latest)return send(req,res,404,{error:'لا توجد نسخة احتياطية بعد',code:'backup_not_found'});
        const file=path.join(BACKUP_DIR,latest.fileName);
        const headers=Object.assign({
          'Content-Type':'application/json; charset=utf-8',
          'Content-Disposition':'attachment; filename="'+latest.fileName+'"',
          'Content-Length':latest.sizeBytes,
          'Cache-Control':'no-store'},securityHeaders(req),{'Cache-Control':'no-store'});
        res.writeHead(200,headers);
        const stream=fs.createReadStream(file);
        stream.on('error',()=>{try{res.destroy();}catch(e){}});
        return stream.pipe(res);
      }catch(e){
        if(!res.headersSent)return send(req,res,503,{error:'تعذر تنزيل النسخة الاحتياطية دلوقتي',code:'backup_download_failed'});
        try{res.destroy();}catch(_){}
        return;
      }
    }

    // تنبيه تيليجرام المالك: حالة/ربط/فك/اختبار/إعادة إرسال — للمالك
    // المسجل في اللوحة فقط. الربط بكود قصير العمر مرة واحدة يفتحه المالك
    // في البوت ويشارك رقمه بالزر الرسمي؛ لا توكن ولا كلمة سر في الشات.
    if(p==='/api/owner/telegram'&&req.method==='GET'){
      if(!(await requireOwner(req,res)))return;
      return send(req,res,200,{ownerTelegram:ownerTelegramStatus()});
    }
    if(p==='/api/owner/telegram/link-request'&&req.method==='POST'){
      if(rateLimited(req,'owner-telegram-link',30,60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!(await requireOwner(req,res)))return;
      await body(req);
      if(!telegramConfigured())
        return send(req,res,503,{error:'بوت تيليجرام لسه مش مهيأ في متغيرات السيرفر، فربط تنبيهات المالك مقفول دلوقتي',code:'telegram_not_configured'});
      const now=Date.now();
      pruneOwnerTelegramLinkRequests(now);
      // كود جديد يلغي أي كود ربط مالك قديم: رابط واحد شغال بس.
      db.ownerTelegramLinkRequests=Object.create(null);
      const token='own_'+crypto.randomBytes(24).toString('base64url');
      db.ownerTelegramLinkRequests[telegramTokenHash(token)]={createdAt:now,
        expiresAt:now+OWNER_TELEGRAM_LINK_TTL_MS,telegramUserId:0,telegramChatId:0};
      save();
      return send(req,res,200,{ok:true,
        telegramUrl:'https://t.me/'+TELEGRAM_BOT_USERNAME+'?start='+token,
        expiresAt:new Date(now+OWNER_TELEGRAM_LINK_TTL_MS).toISOString(),
        expiresInSeconds:Math.floor(OWNER_TELEGRAM_LINK_TTL_MS/1000),
        ownerTelegram:ownerTelegramStatus()});
    }
    if(p==='/api/owner/telegram/unlink'&&req.method==='POST'){
      if(rateLimited(req,'owner-telegram-unlink',30,60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!(await requireOwner(req,res)))return;
      await body(req);
      db.ownerTelegram=null;
      db.ownerTelegramGeneration=(Number(db.ownerTelegramGeneration)||0)+1;
      db.ownerTelegramLinkRequests=Object.create(null);
      save();
      return send(req,res,200,{ok:true,ownerTelegram:ownerTelegramStatus()});
    }
    if(p==='/api/owner/telegram/test'&&req.method==='POST'){
      if(rateLimited(req,'owner-telegram-test',30,60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!(await requireOwner(req,res)))return;
      await body(req);
      const link=decryptOwnerTelegram();
      if(!telegramConfigured()||!link)
        return send(req,res,409,{error:'حساب تيليجرام المالك لسه مش مربوط، اربطه من اللوحة الأول',code:'owner_telegram_not_linked'});
      const sent=await telegramSendMessage(link.chatId,
        '👑 تنبيه تجريبي من JO Data\nربط تيليجرام المالك شغال ✅\nأي طلب نقدي جديد هيوصلك هنا فورًا بزرّي «تأكيد الدفع ✅» و«رفض ❌».\n⚠️ ما تأكدش أي دفع غير بعد ما تتأكد إن المبلغ وصلك فعلًا.');
      if(!sent)return send(req,res,502,{error:'تعذر إرسال التنبيه التجريبي لتيليجرام دلوقتي، جرّب تاني',code:'owner_telegram_test_failed'});
      return send(req,res,200,{ok:true,sent:true,ownerTelegram:ownerTelegramStatus()});
    }
    if(p==='/api/owner/telegram/resend'&&req.method==='POST'){
      if(rateLimited(req,'owner-telegram-resend',60,60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!(await requireOwner(req,res)))return;
      const b=await body(req);
      const orderId=typeof b.orderId==='string'?b.orderId.trim():'';
      const o=db.orders.find(x=>x.id===orderId);
      if(!o)return send(req,res,404,{error:'الطلب مش موجود',code:'order_not_found'});
      if(o.payWith!=='cash'||o.status!=='pending')
        return send(req,res,409,{error:'تنبيه المالك للطلبات النقدية المعلقة بس، والطلب ده مش معلق نقدي',code:'owner_telegram_not_pending_cash',status:o.status});
      if(!telegramConfigured()||!decryptOwnerTelegram())
        return send(req,res,409,{error:'حساب تيليجرام المالك لسه مش مربوط، اربطه من اللوحة الأول',code:'owner_telegram_not_linked'});
      const sent=await notifyOwnerTelegramCashOrder(o,true);
      if(!sent)return send(req,res,502,{error:'تعذر إرسال التنبيه لتيليجرام دلوقتي، الطلب زي ما هو وتقدر تعيد المحاولة',code:'owner_telegram_send_failed'});
      return send(req,res,200,{ok:true,sent:true,order:ownerOrderOut(o)});
    }
    // تأكيد دفع رسمي مستقبلي من بوابة دفع فقط. مقفول افتراضيًا؛ التوقيع
    // HMAC-SHA256 على الجسم الخام، والمبلغ والعملة والطلب لازم يطابقوا بالضبط.
    if(p==='/api/payment-confirmations'&&req.method==='POST'){
      if(rateLimited(req,'payment-confirmations',300,60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!PAYMENT_CONFIRMATION_ENABLED)
        return send(req,res,503,{error:'payment confirmation is not enabled',code:'payment_confirmation_disabled'});
      const {raw,parsed:b}=await rawBodyJson(req);
      const supplied=String(req.headers['x-jo-data-payment-signature']||'').trim().replace(/^sha256=/i,'').toLowerCase();
      const expected=crypto.createHmac('sha256',PAYMENT_CONFIRMATION_SECRET).update(raw).digest('hex');
      if(!/^[0-9a-f]{64}$/.test(supplied)||!crypto.timingSafeEqual(Buffer.from(supplied,'hex'),Buffer.from(expected,'hex')))
        return send(req,res,403,{error:'invalid payment signature',code:'payment_signature_invalid'});
      const eventId=typeof b.eventId==='string'?b.eventId.trim():'';
      const orderId=typeof b.orderId==='string'?b.orderId.trim():'';
      const provider=typeof b.provider==='string'?b.provider.trim().slice(0,40):'';
      const amountPiasters=(typeof b.amount==='number'&&Number.isFinite(b.amount)&&Math.abs(b.amount*100-Math.round(b.amount*100))<=1e-6)
        ?Math.round(b.amount*100):-1;
      if(!/^[A-Za-z0-9._:-]{8,128}$/.test(eventId)||!/^[A-Za-z0-9-]{3,64}$/.test(orderId)||
         b.currency!=='EGP'||b.status!=='paid'||amountPiasters<=0||!provider)
        return send(req,res,400,{error:'invalid payment confirmation',code:'payment_confirmation_invalid'});
      const previous=db.paymentConfirmations[eventId];
      if(previous){
        if(previous.orderId===orderId&&previous.amountPiasters===amountPiasters&&previous.currency==='EGP'&&previous.provider===provider)
          return send(req,res,200,{ok:true,duplicate:true,orderId,autoApproved:previous.autoApproved===true});
        // نفس eventId بتفاصيل أو مزوّد مختلف: تعارض مسجل، لا اعتماد مكرر.
        if(!Array.isArray(db.paymentConfirmationConflicts))db.paymentConfirmationConflicts=[];
        db.paymentConfirmationConflicts.push({eventId,orderId,provider,previousProvider:previous.provider||'',
          amountPiasters,at:new Date().toISOString()});
        if(db.paymentConfirmationConflicts.length>200)
          db.paymentConfirmationConflicts=db.paymentConfirmationConflicts.slice(-200);
        save();
        return send(req,res,409,{error:'payment event already used for different details',code:'payment_event_conflict'});
      }
      const o=db.orders.find(x=>x.id===orderId);
      if(!o)return send(req,res,404,{error:'order not found',code:'payment_order_not_found'});
      if(o.payWith!=='cash')
        return send(req,res,409,{error:'order is not a cash payment order',code:'payment_order_not_cash'});
      if(o.status!=='pending')
        return send(req,res,409,{error:'order is not pending',code:'payment_order_not_pending',status:o.status});
      const expiresAt=Date.parse(o.paymentConfirmationExpiresAt||'');
      if(!Number.isFinite(expiresAt)||expiresAt<=Date.now())
        return send(req,res,409,{error:'payment confirmation window expired',code:'payment_confirmation_expired'});
      if(amountPiasters!==Math.round(Number(o.price)*100))
        return send(req,res,409,{error:'payment amount does not match order total',code:'payment_amount_mismatch'});
      if(o.type==='coin-topup'&&(!validCoinTopupOrder(o)||!findAccount(o.phone)))
        return send(req,res,409,{error:'coin topup order cannot be credited',code:'coin_topup_invalid_order'});
      const confirmedAt=new Date().toISOString();
      o.paymentConfirmedAt=confirmedAt;o.paymentProvider=provider;o.paymentEventId=eventId;
      const autoApproved=autoApproveOrder(o,'official_payment_confirmed','payment_gateway');
      db.paymentConfirmations[eventId]={eventId,orderId,amountPiasters,currency:'EGP',provider,
        confirmedAt,autoApproved};
      save();notifyTelegramNewOrder(o);refreshOwnerAlertMessage(o);
      return send(req,res,200,{ok:true,duplicate:false,orderId,status:o.status,autoApproved});
    }
    // الكتالوج: باقات + عروض + أكواد — قابل للتحديث من لوحة المالك مع نسخة احتياطية وإمكانية رجوع
    if(p==='/api/catalog'&&req.method==='GET'){
      if(rateLimited(req,'catalog',600,60*1000))return send(req,res,429,{error:'too many requests'});
      const since=Number(u.searchParams.get('since'))||0;
      if(since>0&&since===(db.catalog.version||0))return send(req,res,200,{version:db.catalog.version,unchanged:true});
      const publicCatalog=Object.assign({},db.catalog);delete publicCatalog.note;
      return send(req,res,200,publicCatalog);
    }
    if(p==='/api/catalog'&&req.method==='PUT'){
      if(!(await requireOwner(req,res)))return;
      const b=await body(req,5*1024*1024);
      const err=catalogPublishError(b);
      if(err)return send(req,res,400,{error:err});
      // نسخة احتياطية من الكتالوج الحالي قبل الاستبدال (للرجوع من /api/catalog/restore)
      db.catalogBackup={catalog:JSON.parse(JSON.stringify(db.catalog)),version:db.catalog.version||0,savedAt:new Date().toISOString()};
      b.version=(db.catalog.version||0)+1;
      b.updatedAt=new Date().toISOString();
      db.catalog=b;save();
      return send(req,res,200,{ok:true,version:b.version});
    }
    if((p==='/api/catalog/restore'||p==='/api/owner/catalog/restore')&&req.method==='POST'){
      if(!(await requireOwner(req,res)))return;
      await body(req);
      if(!db.catalogBackup||catalogBasicError(db.catalogBackup.catalog))
        return send(req,res,404,{error:'no catalog backup'});
      const restoreErr=catalogPublishError(db.catalogBackup.catalog);
      if(restoreErr)return send(req,res,409,{error:'النسخة الاحتياطية مش صالحة للنشر: '+restoreErr});
      const backupCatalog=db.catalogBackup.catalog;
      const restoredFromVersion=db.catalogBackup.version||backupCatalog.version||0;
      // تبديل: الحالي يصبح هو النسخة الاحتياطية، فالرجوع نفسه قابل للتراجع عنه.
      db.catalogBackup={catalog:JSON.parse(JSON.stringify(db.catalog)),version:db.catalog.version||0,savedAt:new Date().toISOString()};
      backupCatalog.version=(db.catalogBackup.version||0)+1;
      backupCatalog.updatedAt=new Date().toISOString();
      db.catalog=backupCatalog;save();
      return send(req,res,200,{ok:true,version:db.catalog.version,restoredFromVersion});
    }
    // المتصلون الآن: انتهاء صلاحية وحد أقصى لكل IP وللإجمالي، فلا يتضخم بلا نهاية.
    if(p==='/api/presence'&&req.method==='POST'){
      if(rateLimited(req,'presence',600,60*1000))return send(req,res,429,{error:'too many requests'});
      const b=await body(req);
      const deviceId=validDeviceId(b.deviceId);
      const now=prunePresence();
      if(deviceId){
        const key=crypto.createHash('sha256').update(deviceId).digest('hex');
        const ip=clientIp(req);
        if(presenceByDevice.has(key)){
          presenceByDevice.set(key,{ip,at:now});
        }else if(presenceByDevice.size<PRESENCE_MAX_TOTAL){
          let perIp=0;
          for(const v of presenceByDevice.values())if(v.ip===ip)perIp++;
          if(perIp<PRESENCE_MAX_PER_IP)presenceByDevice.set(key,{ip,at:now});
        }
      }
      return send(req,res,200,{online:onlineCount()});
    }
    if(p==='/api/presence'&&req.method==='GET'){
      if(rateLimited(req,'presence-get',600,60*1000))return send(req,res,429,{error:'too many requests'});
      return send(req,res,200,{online:onlineCount()});
    }
    // ربط المكافآت كما يطلبه التطبيق: حساب+جهاز مطابقان فقط، وروابط/معرّفات من السيرفر.
    // بدون AYET_OFFERWALL_URL في البيئة لا يظهر رابط مهام، وAdMob يظل مقفولًا حتى تفعيله صراحة.
    if(p==='/api/reward-integration'&&req.method==='GET'){
      if(rateLimited(req,'reward-integration',600,60*60*1000))return send(req,res,429,{error:'too many requests'});
      const acc=findAccount(u.searchParams.get('phone')||'');
      const deviceId=validDeviceId(String(u.searchParams.get('deviceId')||req.headers['x-device-id']||''));
      if(!acc||!deviceId||acc.deviceId!==deviceId)return send(req,res,404,{error:'not found'});
      ensureAccountFields(acc);
      let offerwallUrl='';
      const baseOfferwall=validHttpsUrl(AYET_OFFERWALL_URL);
      if(baseOfferwall&&AYET_CALLBACK_ENABLED){
        const sep=baseOfferwall.includes('?')?'&':'?';
        // لا نضع deviceId في الرابط أبدًا: هو مفتاح الحساب، والرابط يمر على
        // متصفح العميل وسيرفرات شركة المهام وسجلاتها. activityId وحده يكفي.
        offerwallUrl=baseOfferwall+sep+'external_identifier='+encodeURIComponent(acc.activityId);
      }
      return send(req,res,200,{
        admob:{enabled:ADMOB_SSV_ENABLED,appId:ADMOB_APP_ID,rewardedAdUnitId:ADMOB_REWARDED_AD_UNIT_ID,
          userId:acc.activityId,customData:acc.activityId},
        ayet:{enabled:!!offerwallUrl,offerwallUrl},
        offerwallUrl});
    }
    // الحسابات والإحالات المحمية: 5 لصاحب الرابط و3 للصديق تظهر معلقة فورًا وغير قابلة للاستخدام
    if(p==='/api/accounts'&&req.method==='POST'){
      if(rateLimited(req,'register',120,60*60*1000))return send(req,res,429,{error:'too many requests'});
      const b=await body(req);
      const phone=normalizePhone(b.phone),deviceId=validDeviceId(b.deviceId);
      if(!phone)return send(req,res,400,{error:'invalid egyptian mobile number'});
      if(!deviceId)return send(req,res,400,{error:'deviceId required'});
      if(rateLimitedKey('register-phone:'+phone,30,60*60*1000))return send(req,res,429,{error:'too many requests'});
      const existing=findAccount(phone);
      const devicePrimary=primaryAccountForDevice(deviceId);
      if(devicePrimary&&devicePrimary.phone!==phone)
        return sendDevicePrimaryReject(req,res,devicePrimary.phone);
      if(existing&&existing.deviceId===deviceId){
        // حساب حالي مربوط بنفس الجهاز (متحقق أو قديم): زي ما هو بالظبط.
        // معرفة معرّف الجهاز المربوط نفسه هي الإثبات هنا، والرد من غير
        // حقل existing فلا يتسرب وجود الرقم لأي حد تاني.
        const a=ensureAccountFields(existing);
        // الاسم الحقيقي الحالي من جهاز صاحب الرقم نفسه: بيكمل اسم
        // الحسابات القديمة وبيتحدث لو العميل غيّر اسمه في التطبيق.
        let changedExisting=syncAccountName(a,b.name);
        changedExisting=tryAttachDeferred(a)||changedExisting;
        changedExisting=tryUnlockReferral(a)||changedExisting;
        changedExisting=tryUnlockReferralsForOwner(a)||changedExisting;
        if(changedExisting)save();
        return send(req,res,200,{account:publicAccount(a)});
      }
      // رقم بدأ إثباته من الجهاز ده: أي رقم تاني يترفض تلقائيًا وكود
      // الرقم الأول وحدّه يفضلوا زي ما هما. تصحيح رقم لسه ما طلبش كود
      // مسموح، عشان غلطة كتابة ما تقفلش العميل أسبوع.
      const pendingPrimary=pendingPrimaryForDevice(deviceId,phone);
      if(pendingPrimary)
        return sendDevicePrimaryReject(req,res,pendingPrimary.phone,'device_primary_pending');
      // أي رقم تاني — جديد، أو حساب موجود مفكوك الربط، أو مربوط بجهاز
      // تاني — بياخد نفس رد التسجيل المعلق بالظبط (202 ونفس الشكل ومن
      // غير existing)، فالرد لا يكشف هل الرقم مسجل أصلًا. التعارض
      // الحقيقي (مربوط بجهاز تاني) بيظهر بس بعد إثبات الرقم من واتساب
      // صاحبه في finalizePendingRegistration، وساعتها المالك يفك الربط.
      // التسجيل المعلق من غير إنشاء حساب ومن غير ربط جهاز ومن غير حجز
      // الرقم، فمحدش يقدر يحجز رقم غيره.
      prunePendingRegistrations();
      // جهاز واحد = تسجيل معلق واحد؛ تصحيح الرقم يستبدل المعلّق القديم.
      for(const [key,v] of Object.entries(db.pendingRegistrations))
        if(isPlainObject(v)&&v.deviceId===deviceId&&normalizePhone(v.phone)!==phone)
          delete db.pendingRegistrations[key];
      const code=typeof b.ref==='string'?b.ref.trim().toUpperCase():'';
      const previous=findPendingRegistration(phone,deviceId);
      const pending={phone,deviceId,
        name:cleanAccountName(b.name)||cleanAccountName(previous&&previous.name),
        ref:code||(previous&&previous.ref)||'',
        existingAccount:!!existing,
        createdAt:(previous&&previous.createdAt)||Date.now(),
        expiresAt:Date.now()+PENDING_REGISTRATION_TTL_MS};
      db.pendingRegistrations[pendingKey(phone,deviceId)]=pending;
      let referralStatus='none';
      if(pending.ref){
        const owner=accountByRef(pending.ref);
        // كود مش موجود أصلًا: invalid واضحة للعميل ولا تكشف رقمًا.
        // كود موجود (حتى لو إحالة ذاتية): نفس pending_verification،
        // عشان الرد ما يكشفش إن الكود بتاع الرقم ده؛ والحسم النهائي
        // للإحالة الذاتية بيحصل بعد الإثبات في finalize.
        referralStatus=!owner?'invalid':'pending_verification';
        if(referralStatus==='invalid')pending.ref='';
      }
      save();
      return send(req,res,202,{account:publicPendingAccount(pending),
        pendingVerification:true,registrationPending:true,
        referralStatus});
    }
    if(p==='/api/accounts'&&req.method==='GET'){
      if(!(await requireOwner(req,res)))return;
      const statsMap=buildReferralStatsMap();
      prunePendingRegistrations();
      return send(req,res,200,{accounts:Object.values(db.accounts).map(a=>adminAccount(a,statsMap)),
        pendingRegistrations:Object.values(db.pendingRegistrations).map(adminPendingRegistration),
        duplicateDeviceGroups:duplicateDeviceGroups(),telegramVerificationAvailable:telegramConfigured(),telegramBotUsers:telegramBotUserStats()});
    }
    if(p==='/api/account'&&req.method==='GET'){
      const phoneParam=u.searchParams.get('phone')||'';
      if(rateLimited(req,'account',600,60*60*1000)||rateLimitedKey('account-phone:'+normalizePhone(phoneParam)+':'+clientIp(req),120,60*60*1000))
        return send(req,res,429,{error:'too many requests'});
      const a=findAccount(phoneParam);
      const deviceId=validDeviceId(String(u.searchParams.get('deviceId')||req.headers['x-device-id']||''));
      // تسجيل معلق من نفس الجهاز: يرجع شكله المؤقت عشان العميل يكمل
      // إثبات رقمه بعد ما يقفل التطبيق ويفتحه، من غير أي بيانات حساب.
      if((!a||a.deviceId!==deviceId)&&deviceId){
        const pending=findPendingRegistration(normalizePhone(phoneParam),deviceId);
        if(pending)return send(req,res,200,{account:publicPendingAccount(pending),
          pendingVerification:true,registrationPending:true});
      }
      // رد موحّد: لا يُكشف من الرقم وحده هل الحساب مسجل
      if(!a||!deviceId||a.deviceId!==deviceId)return send(req,res,404,{error:'not found'});
      ensureAccountFields(a);
      let changedAccount=tryAttachDeferred(a);
      changedAccount=tryUnlockReferral(a)||changedAccount;
      changedAccount=tryUnlockReferralsForOwner(a)||changedAccount;
      if(changedAccount)save();
      return send(req,res,200,{account:publicAccount(a)});
    }

    // إثبات الرقم تلقائيًا: العميل يطلب الكود على واتساب رقمه نفسه ويدخله،
    // إثبات مجاني: العميل يبعت بنفسه رسالة واتساب جاهزة من رقمه إلى رقم
    // واتساب الأعمال الثابت، والمالك يطابق رقم المرسل والكود ثم يوافق بضغطة واحدة.
    // لا إرسال آلي ولا تكلفة على محمد، ولا إثبات من ادعاء التطبيق وحده.
    if(p==='/api/phone-verification/free-request'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'phone-free-verification-request',60,60*60*1000)||
         rateLimitedKey('phone-free-verification-request-phone:'+phone+':'+clientIp(req),20,60*60*1000))
        return send(req,res,429,{error:'طلبات كتير، استنى شوية وجرّب تاني',code:'too_many_requests'});
      const acc=findAccount(phone);
      const deviceId=validDeviceId(b.deviceId);
      const boundAccount=acc&&deviceId&&acc.deviceId===deviceId?acc:null;
      const pending=deviceId?findPendingRegistration(phone,deviceId):null;
      // كود الإثبات للرقم الأساسي بس: محاولة رقم تاني من نفس الجهاز
      // تترفض قبل أي استهلاك لحد الطلبات أو مسح لكود الأساسي.
      const primaryForCode=deviceId?primaryAccountForDevice(deviceId):null;
      if(primaryForCode&&primaryForCode.phone!==phone)
        return sendDevicePrimaryReject(req,res,primaryForCode.phone);
      const pendingPrimaryForCode=deviceId?pendingPrimaryForDevice(deviceId,phone):null;
      if(pendingPrimaryForCode)
        return sendDevicePrimaryReject(req,res,pendingPrimaryForCode.phone,'device_primary_pending');
      if(!boundAccount&&!pending)
        return send(req,res,404,{error:'افتح حساب الكوينز برقمك من جهازك الأول',code:'account_not_found'});
      if(boundAccount){
        ensureAccountFields(boundAccount);
        if(isVerified(boundAccount))
          return send(req,res,200,{ok:true,alreadyVerified:true,account:publicAccount(boundAccount)});
      }
      const now=Date.now();
      pruneFreeVerifications(now);
      const key=freeVerificationKey(phone,deviceId);
      const previous=isPlainObject(db.phoneVerificationRequests[key])?db.phoneVerificationRequests[key]:{};
      const requests=Array.isArray(previous.requests)?previous.requests:[];
      const active=activeFreeVerification(phone,now,deviceId);
      if(active){
        const retryAfterSeconds=Math.max(0,Math.ceil((FREE_VERIFICATION_RESEND_MS-(now-Number(active.createdAt||now)))/1000));
        return send(req,res,200,Object.assign({ok:true,alreadyPending:true,retryAfterSeconds,
          pendingVerification:!!pending},freeVerificationPayload(phone,active)));
      }
      if(requests.length>=FREE_VERIFICATION_MAX_REQUESTS_PER_DAY)
        return send(req,res,429,{error:'وصلت لحد طلبات إثبات الرقم النهاردة، جرّب بكرة أو كلّمنا واتساب',code:'free_verification_daily_limit'});
      let code='';
      for(let attempt=0;attempt<50;attempt++){
        code=String(crypto.randomInt(0,1000000)).padStart(6,'0');
        if(!Object.values(db.phoneVerificationRequests).some(r=>isPlainObject(r)&&
          /^\d{6}$/.test(String(r.code||''))&&Number(r.expiresAt)>now&&r.code===code))break;
      }
      const record={phone,code,deviceId,createdAt:now,expiresAt:now+FREE_VERIFICATION_TTL_MS,requests:[...requests,now]};
      db.phoneVerificationRequests[key]=record;save();
      return send(req,res,200,Object.assign({ok:true,pendingVerification:!!pending},
        freeVerificationPayload(phone,record)));
    }
    if(p==='/api/phone-verification/free-status'&&req.method==='GET'){
      const phone=normalizePhone(u.searchParams.get('phone')||'');
      if(rateLimited(req,'phone-free-verification-status',600,60*60*1000)||
         rateLimitedKey('phone-free-verification-status-phone:'+phone+':'+clientIp(req),120,60*60*1000))
        return send(req,res,429,{error:'طلبات كتير، استنى شوية وجرّب تاني',code:'too_many_requests'});
      const acc=findAccount(phone);
      const deviceId=validDeviceId(String(u.searchParams.get('deviceId')||req.headers['x-device-id']||''));
      const boundAccount=acc&&deviceId&&acc.deviceId===deviceId?acc:null;
      const pending=deviceId?findPendingRegistration(phone,deviceId):null;
      if(!boundAccount&&!pending)
        return send(req,res,404,{error:'افتح حساب الكوينز برقمك من جهازك الأول',code:'account_not_found'});
      if(boundAccount){
        ensureAccountFields(boundAccount);
        let changed=tryUnlockReferral(boundAccount);changed=tryUnlockReferralsForOwner(boundAccount)||changed;
        if(changed)save();
        if(isVerified(boundAccount))
          return send(req,res,200,{ok:true,verified:true,pending:false,account:publicAccount(boundAccount)});
      }
      pruneFreeVerifications(Date.now());
      const active=activeFreeVerification(phone,Date.now(),deviceId);
      const shownAccount=boundAccount?publicAccount(boundAccount):publicPendingAccount(pending);
      if(active)
        return send(req,res,200,Object.assign({ok:true,verified:false,pendingVerification:!!pending},
          freeVerificationPayload(phone,active),{account:shownAccount}));
      return send(req,res,200,{ok:true,verified:false,pending:false,expired:true,
        pendingVerification:!!pending,account:shownAccount});
    }
    // إثبات تيليجرام التلقائي المجاني: رمز ربط مرة واحدة قصير العمر
    // للرقم الأساسي بس. مقفول بأمان لحد ما محمد يحط مفتاح البوت بنفسه
    // في متغيرات السيرفر؛ واتساب يفضل اختيار تاني بموافقة مرة واحدة.
    if(p==='/api/phone-verification/telegram-request'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'phone-telegram-verification-request',60,60*60*1000)||
         rateLimitedKey('phone-telegram-verification-request-phone:'+phone+':'+clientIp(req),20,60*60*1000))
        return send(req,res,429,{error:'طلبات كتير، استنى شوية وجرّب تاني',code:'too_many_requests'});
      if(!telegramConfigured())
        return send(req,res,503,{error:'إثبات الرقم من تيليجرام هيتفتح قريبًا، أكّد رقمك من واتساب دلوقتي',code:'telegram_verification_not_available'});
      const acc=findAccount(phone);
      const deviceId=validDeviceId(b.deviceId);
      const boundAccount=acc&&deviceId&&acc.deviceId===deviceId?acc:null;
      const pending=deviceId?findPendingRegistration(phone,deviceId):null;
      const primaryForTelegram=deviceId?primaryAccountForDevice(deviceId):null;
      if(primaryForTelegram&&primaryForTelegram.phone!==phone)
        return sendDevicePrimaryReject(req,res,primaryForTelegram.phone);
      const pendingPrimaryForTelegram=deviceId?pendingPrimaryForDevice(deviceId,phone):null;
      if(pendingPrimaryForTelegram)
        return sendDevicePrimaryReject(req,res,pendingPrimaryForTelegram.phone,'device_primary_pending');
      if(!boundAccount&&!pending)
        return send(req,res,404,{error:'افتح حساب الكوينز برقمك من جهازك الأول',code:'account_not_found'});
      if(boundAccount){
        ensureAccountFields(boundAccount);
        if(isVerified(boundAccount)&&telegramLinkForAccount(boundAccount))
          return send(req,res,200,{ok:true,alreadyVerified:true,telegramLinked:true,account:publicAccount(boundAccount)});
        if(duplicateDeviceInfo(boundAccount).duplicateNeedsOwnerDecision)
          return send(req,res,409,{error:'الحساب ده مكرر من نفس الجهاز ومحتاج قرار صاحب المتجر الأول، كلّمنا واتساب وهنساعدك',code:'duplicate_device_needs_decision'});
      }
      const now=Date.now();
      pruneTelegramVerifications(now);
      const previousRequests=telegramRecords(phone)
        .filter(({record:r})=>r.deviceId===deviceId)
        .flatMap(({record:r})=>Array.isArray(r.requests)?r.requests:[]);
      if(previousRequests.length>=TELEGRAM_MAX_REQUESTS_PER_DAY)
        return send(req,res,429,{error:'وصلت لحد طلبات إثبات الرقم النهاردة، جرّب بكرة أو كلّمنا واتساب',code:'telegram_verification_daily_limit'});
      // رمز جديد يلغي أي رمز قديم لنفس الرقم والجهاز: رابط واحد شغال بس.
      for(const {key,record} of telegramRecords(phone))
        if(record.deviceId===deviceId)delete db.telegramVerifications[key];
      const token=crypto.randomBytes(24).toString('base64url');
      db.telegramVerifications[telegramTokenHash(token)]={phone,deviceId,createdAt:now,
        expiresAt:now+TELEGRAM_LINK_TTL_MS,requests:[...previousRequests,now],
        telegramUserId:0,telegramChatId:0};
      save();
      return send(req,res,200,{ok:true,pendingVerification:!!pending,
        telegramUrl:'https://t.me/'+TELEGRAM_BOT_USERNAME+'?start='+token,
        expiresAt:new Date(now+TELEGRAM_LINK_TTL_MS).toISOString(),
        expiresInSeconds:Math.floor(TELEGRAM_LINK_TTL_MS/1000)});
    }
    // ويب هوك بوت تيليجرام: سر الويب هوك في الهيدر الرسمي، ومشاركة
    // الرقم بالزر الرسمي بس. الرقم المشارك لازم يكون رقم الحساب الأساسي
    // نفسه ومن نفس مستخدم تيليجرام اللي فتح الرابط، وإلا رفض من غير
    // كشف أي بيانات. الرد دايمًا 200 لتيليجرام عشان ما يعيدش الإرسال.
    if(p==='/api/telegram/webhook'&&req.method==='POST'){
      if(rateLimited(req,'telegram-webhook',600,60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!telegramConfigured())
        return send(req,res,503,{error:'telegram verification not available',code:'telegram_verification_not_available'});
      const secret=String(req.headers['x-telegram-bot-api-secret-token']||'');
      const secretOk=secret.length===TELEGRAM_WEBHOOK_SECRET.length&&
        crypto.timingSafeEqual(Buffer.from(secret),Buffer.from(TELEGRAM_WEBHOOK_SECRET));
      if(!secretOk)return send(req,res,401,{error:'unauthorized'});
      const update=await body(req);
      const now=Date.now();
      pruneTelegramVerifications(now);
      const faqKeyboard=telegramFaqKeyboard();
      // أزرار القائمة: callback_data من قائمة ثابتة بس، وأي قيمة غريبة
      // أو مزورة ما تنفذش حاجة وترجع للقائمة من غير كشف أي بيانات.
      const callback=isPlainObject(update.callback_query)?update.callback_query:null;
      if(callback){
        const cbId=typeof callback.id==='string'?callback.id:'';
        const cbFrom=isPlainObject(callback.from)?callback.from:null;
        const cbFromId=cbFrom&&Number.isSafeInteger(Number(cbFrom.id))?Number(cbFrom.id):0;
        const cbMessage=isPlainObject(callback.message)?callback.message:null;
        const cbChat=cbMessage&&isPlainObject(cbMessage.chat)?cbMessage.chat:null;
        const cbChatId=cbChat&&Number.isSafeInteger(Number(cbChat.id))?Number(cbChat.id):0;
        const cbChatType=cbChat&&typeof cbChat.type==='string'?cbChat.type:'';
        const answerCallback=(text)=>cbId?telegramApiCall('answerCallbackQuery',
          {callback_query_id:cbId,text:String(text||'').slice(0,200)}):Promise.resolve(false);
        if(!cbId||!cbFromId||!cbChatId||cbFrom.is_bot===true)return send(req,res,200,{ok:true});
        recordTelegramBotUser(cbFromId,now);
        // زرّا تأكيد/رفض المالك: توقيع HMAC على الإجراء والطلب، ولا يعملان
        // إلا من حساب/شات المالك المرتبط نفسه وفي الخاص، ولأحدث رسالة
        // تنبيه بس. القرار والتغيير متزامنان بلا await بين الفحص والتغيير،
        // فالضغط المكرر/المتزامن لا يؤكد ولا يرفض ولا يضيف كوينز مرتين.
        const ownMatch=typeof callback.data==='string'?
          callback.data.match(/^own:(c|r):([A-Za-z0-9-]{3,64}):([a-f0-9]{24})$/):null;
        if(ownMatch){
          const action=ownMatch[1],orderId=ownMatch[2];
          const expectedSig=ownerTelegramActionSignature(action,orderId);
          const sigOk=crypto.timingSafeEqual(Buffer.from(ownMatch[3]),Buffer.from(expectedSig));
          const ownerLink=decryptOwnerTelegram();
          const isOwner=!!ownerLink&&ownerLink.userId===cbFromId&&ownerLink.chatId===cbChatId&&cbChatType==='private';
          if(!sigOk||!isOwner){
            await answerCallback('الزرار ده للمالك بس 👑');
            return send(req,res,200,{ok:true});
          }
          const o=db.orders.find(x=>x.id===orderId);
          if(!o||o.payWith!=='cash'){
            await answerCallback('الطلب ده مش موجود أو مش طلب نقدي.');
            return send(req,res,200,{ok:true});
          }
          const alert=isPlainObject(o.ownerTelegramAlert)?o.ownerTelegramAlert:null;
          const cbMessageId=cbMessage&&Number.isSafeInteger(Number(cbMessage.message_id))?Number(cbMessage.message_id):0;
          if(!alert||!alert.messageId||!cbMessageId||cbMessageId!==alert.messageId){
            await answerCallback('التنبيه ده قديم، استخدم أحدث تنبيه للطلب ده 👑');
            return send(req,res,200,{ok:true});
          }
          if(expireStalePendingCashOrder(o)){
            await answerCallback('الطلب ده انتهى بعد 72 ساعة من غير تأكيد دفع واتلغى ⏳');
            return send(req,res,200,{ok:true});
          }
          if(o.status!=='pending'){
            await answerCallback('الطلب ده اتقرر قبل كده وحالته: '+(TELEGRAM_ORDER_STATUS_AR[o.status]||o.status));
            refreshOwnerAlertMessage(o);
            return send(req,res,200,{ok:true});
          }
          const applied=applyOrderStatus(o,action==='c'?'confirmed':'rejected','telegram');
          if(!applied.ok){
            await answerCallback('معرفناش ننفذ القرار ده: '+applied.error);
            return send(req,res,200,{ok:true});
          }
          save();
          await answerCallback(action==='c'?'تم تأكيد الدفع ✅ الطلب في قائمة التنفيذ':'تم رفض الطلب ❌');
          refreshOwnerAlertMessage(o);
          notifyTelegramNewOrder(o);notifyPendingOwnerAlerts();
          return send(req,res,200,{ok:true});
        }
        if(typeof callback.data==='string'&&callback.data.startsWith('own:')){
          await answerCallback('الزرار ده للمالك بس 👑');
          return send(req,res,200,{ok:true});
        }
        const cbLimited=telegramFaqRateLimited(cbChatId,cbFromId);
        if(cbLimited){await answerCallback(TELEGRAM_FAQ_TEXTS.busy);return send(req,res,200,{ok:true});}
        const cbMatch=typeof callback.data==='string'?
          callback.data.match(/^faq:(menu|download|bundles|order|verify|coins|services|tracking|cancel|support|legal|download_app|download_update|download_install|bundles_vodafone|bundles_etisalat|bundles_orange|bundles_we|order_how|order_pay|order_gift|verify_telegram|verify_whatsapp|verify_problem|coins_earn|coins_redeem|coins_gift|coins_referral|services_gas|services_electricity|services_water|services_landline|tracking_status|tracking_code|tracking_late|cancel_vodafone|cancel_etisalat|cancel_orange|cancel_we|support_whatsapp|support_telegram|legal_terms|legal_privacy)$/):null;
        if(!cbMatch){
          await answerCallback('اختار من القائمة 👑');
          if(cbChatType==='private')
            await telegramSendMessage(cbChatId,TELEGRAM_FAQ_TEXTS.unknown,faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        await answerCallback('');
        if(cbChatType!=='private'){
          // المجموعات: رد قصير آمن بس، والتفاصيل في خاص البوت.
          await telegramSendMessage(cbChatId,'أهلًا بيك في JO Data 👑 كمّل مع البوت في الخاص عشان نساعدك بأمان.',
            {reply_markup:{inline_keyboard:[[{text:'✈️ افتح البوت في الخاص',url:'https://t.me/'+TELEGRAM_BOT_USERNAME}]]}});
          return send(req,res,200,{ok:true});
        }
        await telegramSendMessage(cbChatId,TELEGRAM_FAQ_TEXTS[cbMatch[1]],telegramFaqKeyboardFor(cbMatch[1]));
        return send(req,res,200,{ok:true});
      }
      const message=isPlainObject(update.message)?update.message:null;
      const chat=isPlainObject(message&&message.chat)?message.chat:null;
      const chatId=chat&&Number.isSafeInteger(Number(chat.id))?Number(chat.id):0;
      const chatType=chat&&typeof chat.type==='string'?chat.type:'';
      const from=isPlainObject(message&&message.from)?message.from:null;
      const fromId=from&&Number.isSafeInteger(Number(from.id))?Number(from.id):0;
      const reply=async(text,extra)=>{if(chatId)await telegramSendMessage(chatId,text,extra);};
      const shareKeyboard={reply_markup:{keyboard:[[{text:'📱 شارك رقم تليفونك',request_contact:true}]],
        resize_keyboard:true,one_time_keyboard:true}};
      if(!message||!chatId||!fromId||from.is_bot===true)return send(req,res,200,{ok:true});
      const text=typeof message.text==='string'?message.text.trim():'';
      const startMatch=text.match(/^\/start(?:@[A-Za-z0-9_]+)?\s+([A-Za-z0-9_-]{20,64})$/);
      const commandMatch=text.match(/^\/([a-z_]+)(?:@([A-Za-z0-9_]+))?(?:\s+[\s\S]*)?$/i);
      const addressedToUs=!!(commandMatch&&commandMatch[2]&&
        commandMatch[2].toLowerCase()===TELEGRAM_BOT_USERNAME.toLowerCase());
      const addressedToOther=!!(commandMatch&&commandMatch[2]&&!addressedToUs);
      // رد الأسئلة بحد إغراق لكل شات؛ إثبات الرقم نفسه برّه الحد ده.
      const faqReply=async(topic)=>{
        const limited=telegramFaqRateLimited(chatId,fromId);
        if(limited===1)await reply(TELEGRAM_FAQ_TEXTS.busy,faqKeyboard);
        else if(!limited)await reply(TELEGRAM_FAQ_TEXTS[topic]||TELEGRAM_FAQ_TEXTS.unknown,telegramFaqKeyboardFor(topic));
      };
      if(chatType!=='private'){
        // الجروبات: مفيش إثبات رقم ولا محتوى طويل ولا بيانات. أمر موجه
        // للبوت باسمه يترد عليه برد قصير آمن وزر فتح البوت في الخاص.
        // أمر موجه لبوت تاني بالاسم صمت كامل، حتى لو معاه رمز /start.
        if(addressedToOther)return send(req,res,200,{ok:true});
        if(!commandMatch&&!startMatch&&!isPlainObject(message.contact))return send(req,res,200,{ok:true});
        if(!addressedToUs&&!startMatch)return send(req,res,200,{ok:true});
        recordTelegramBotUser(fromId,now);
        const limited=telegramFaqRateLimited(chatId,fromId);
        if(!limited)await reply('أهلًا بيك في JO Data 👑 كمّل مع البوت في الخاص عشان نساعدك بأمان.',
          {reply_markup:{inline_keyboard:[[{text:'✈️ افتح البوت في الخاص',url:'https://t.me/'+TELEGRAM_BOT_USERNAME}]]}});
        return send(req,res,200,{ok:true});
      }
      if(addressedToOther)return send(req,res,200,{ok:true});
      recordTelegramBotUser(fromId,now);
      if(commandMatch&&!startMatch){
        const command=commandMatch[1].toLowerCase();
        await faqReply(command==='support'?'support':
          command==='download'?'download':
          command==='privacy'?'legal_privacy':
          command==='terms'?'legal_terms':'menu');
        return send(req,res,200,{ok:true});
      }
      if(startMatch&&startMatch[1].startsWith('own_')){
        // ربط المالك: الكود من اللوحة بس، مرة واحدة وقصير العمر، وأول
        // مستخدم يفتحه يتربط بيه لحد مشاركة الرقم بالزر الرسمي.
        pruneOwnerTelegramLinkRequests(now);
        const key=telegramTokenHash(startMatch[1]);
        const record=db.ownerTelegramLinkRequests[key];
        if(!isPlainObject(record)||!(Number(record.expiresAt)>now)){
          await reply('رابط ربط المالك انتهى أو اتستخدم قبل كده. ولّد رابط ربط جديد من لوحة تحكم JO Data.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        if(record.telegramUserId&&record.telegramUserId!==fromId){
          await reply('رابط الربط ده مش ليك. الربط بيتم من لوحة تحكم JO Data بس.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        record.telegramUserId=fromId;record.telegramChatId=chatId;save();
        await reply('أهلًا بيك يا مالك JO Data 👑 دوس زر «شارك رقم تليفونك» اللي تحت عشان نربط حساب تيليجرام ده بتنبيهات الطلبات النقدية. بعد الربط، أي طلب نقدي جديد هيوصلك هنا فورًا بزرّي تأكيد الدفع والرفض.',shareKeyboard);
        return send(req,res,200,{ok:true});
      }
      if(startMatch){
        const key=telegramTokenHash(startMatch[1]);
        const record=db.telegramVerifications[key];
        if(!isPlainObject(record)||record.expired===true||!(Number(record.expiresAt)>now)||record.used===true){
          await reply('رابط الإثبات انتهى أو اتستخدم قبل كده. ارجع للتطبيق ودوس زر إثبات تيليجرام تاني عشان يوصلك رابط جديد.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        // أول مستخدم يفتح الرابط يتربط بيه؛ أي مستخدم تاني مرفوض.
        if(record.telegramUserId&&record.telegramUserId!==fromId){
          await reply('رابط الإثبات ده مش ليك. افتح التطبيق من جهازك ودوس زر إثبات تيليجرام عشان يوصلك رابطك.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        record.telegramUserId=fromId;record.telegramChatId=chatId;save();
        await reply('أهلًا بيك في JO Data 👑 دوس زر «شارك رقم تليفونك» اللي تحت عشان نأكد رقمك تلقائيًا. لازم الرقم يكون هو رقم حسابك الأساسي نفسه.',shareKeyboard);
        return send(req,res,200,{ok:true});
      }
      if(isPlainObject(message.contact)){
        const contact=message.contact;
        // مشاركة رقم حد تاني (من جهات الاتصال) مرفوضة: لازم user_id
        // يكون هو مرسل الرسالة نفسه، يعني الرقم رقمه هو على تيليجرام.
        if(Number(contact.user_id)!==fromId){
          await reply('لازم تشارك رقمك إنت من زر «شارك رقم تليفونك»، مش رقم حد تاني.',shareKeyboard);
          return send(req,res,200,{ok:true});
        }
        // مشاركة رقم المالك أثناء ربطه من اللوحة: الكود يُحرق في كل
        // محاولة، والربط المشفر يتبدل للحساب ده بس (القديم يفقد قوته).
        pruneOwnerTelegramLinkRequests(now);
        const ownerEntry=Object.entries(db.ownerTelegramLinkRequests).find(([,r])=>
          isPlainObject(r)&&r.telegramUserId===fromId&&r.telegramChatId===chatId&&
          Number(r.expiresAt)>now);
        if(ownerEntry){
          delete db.ownerTelegramLinkRequests[ownerEntry[0]];
          const sharedOwnerPhone=normalizePhone(contact.phone_number);
          if(!sharedOwnerPhone){
            save();
            await reply('الرقم اللي شاركته مش رقم موبايل مصري صالح، فما اتربطش حاجة. ولّد رابط ربط جديد من لوحة التحكم وجرّب تاني.',faqKeyboard);
            return send(req,res,200,{ok:true});
          }
          const cipher=encryptOwnerTelegram(fromId,chatId,sharedOwnerPhone);
          if(!cipher){
            save();
            await reply('معرفناش نربط حساب المالك دلوقتي. ولّد رابط ربط جديد من لوحة التحكم وجرّب تاني.',faqKeyboard);
            return send(req,res,200,{ok:true});
          }
          const oldLink=db.ownerTelegram;
          db.ownerTelegramGeneration=(Number(db.ownerTelegramGeneration)||0)+1;
          db.ownerTelegram={v:1,cipher,generation:db.ownerTelegramGeneration,
            linkedAt:isPlainObject(oldLink)&&Number(oldLink.linkedAt)?Number(oldLink.linkedAt):now,
            updatedAt:now};
          save();
          await reply('تم ربط حساب تيليجرام المالك بنجاح 👑✅\nأي طلب نقدي جديد (باقة/خدمة/شراء كوينز) هيوصلك هنا فورًا بزرّي «تأكيد الدفع ✅» و«رفض ❌».\n⚠️ ما تأكدش أي دفع غير بعد ما تتأكد إن المبلغ وصلك فعلًا.',faqKeyboard);
          notifyPendingOwnerAlerts();
          return send(req,res,200,{ok:true});
        }
        const entry=Object.entries(db.telegramVerifications).find(([,r])=>
          isPlainObject(r)&&r.telegramUserId===fromId&&r.telegramChatId===chatId&&
          Number(r.expiresAt)>now&&r.used!==true);
        if(!entry){
          await reply('رابط الإثبات انتهى أو اتستخدم قبل كده. ارجع للتطبيق ودوس زر إثبات تيليجرام تاني عشان يوصلك رابط جديد.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        const [key,record]=entry;
        const sharedPhone=normalizePhone(contact.phone_number);
        // أي محاولة برقم مختلف تحرق الرابط، فمفيش تخمين ولا كشف بيانات.
        // الحرق بيحتفظ بعدّاد الطلبات اليومي، فالحد اليومي ما يتجاوزش.
        burnTelegramVerification(key,record);
        if(!sharedPhone||sharedPhone!==record.phone){
          save();
          await reply('الرقم اللي شاركته مش هو رقم حسابك الأساسي، فما اتأكدش حاجة. اتأكد إن تيليجرامك على نفس رقم حسابك، أو أكّد رقمك من واتساب في التطبيق.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        const phone=record.phone,deviceId=record.deviceId;
        const acc=findAccount(phone);
        const boundAccount=acc&&acc.deviceId===deviceId?acc:null;
        const pending=findPendingRegistration(phone,deviceId);
        const primary=primaryAccountForDevice(deviceId);
        if((primary&&primary.phone!==phone)||(!boundAccount&&!pending)){
          save();
          await reply('معرفناش نأكد رقمك من الرابط ده. ارجع للتطبيق وجرّب تاني، أو كلّمنا واتساب وهنساعدك.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        if(pending){
          const done=finalizePendingRegistration(pending,'telegram_contact');
          if(done.error){
            save();
            await reply('رقمك اتأكد، بس الحساب مربوط بجهاز تاني. كلّمنا واتساب وهنساعدك تربطه بجهازك.',faqKeyboard);
            return send(req,res,200,{ok:true});
          }
          const linked=linkTelegramAccount(done.account,deviceId,fromId,chatId);save();
          await reply('رقمك اتأكد ✓ ارجع لتطبيق JO Data وهتلاقي حسابك جاهز والدفع بالكوينز مفتوح.'+(linked?' أكواد تتبع طلباتك وحالاتها هتوصلك هنا على تيليجرام تلقائيًا 👑':'')+' ولو عندك سؤال، اختار من الأزرار اللي تحت.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        ensureAccountFields(boundAccount);
        if(duplicateDeviceInfo(boundAccount).duplicateNeedsOwnerDecision){
          save();
          await reply('الحساب ده محتاج مراجعة صاحب المتجر الأول. كلّمنا واتساب وهنساعدك.',faqKeyboard);
          return send(req,res,200,{ok:true});
        }
        const wasVerified=isVerified(boundAccount);
        boundAccount.phoneVerified=true;if(!wasVerified)boundAccount.verifiedAt=new Date().toISOString();
        if(!wasVerified)boundAccount.phoneVerifiedMethod='telegram_contact';
        const linked=linkTelegramAccount(boundAccount,deviceId,fromId,chatId);
        deleteFreeVerificationsForPhone(phone);delete db.phoneOtps[phone];
        tryUnlockReferral(boundAccount);tryUnlockReferralsForOwner(boundAccount);save();
        await reply((wasVerified?'تيليجرام اتربط بحسابك ✓':'رقمك اتأكد ✓ ارجع لتطبيق JO Data وهتلاقي الدفع بالكوينز مفتوح لحسابك.')+(linked?' أكواد تتبع طلباتك وحالاتها هتوصلك هنا على تيليجرام تلقائيًا 👑':' معرفناش نربط الإشعارات دلوقتي، كلّمنا واتساب وهنساعدك.')+' ولو عندك سؤال، اختار من الأزرار اللي تحت.',faqKeyboard);
        return send(req,res,200,{ok:true});
      }
      // أسئلة نصية حرة، وغير النصي يترد عليه بأدب مع القائمة.
      await faqReply(text?telegramFaqTopic(text):'nontext');
      return send(req,res,200,{ok:true});
    }
    // موافقة المالك على طلب الإثبات المجاني بعد ما يشوف الرسالة على واتساب
    // الأعمال ويتأكد إن رقم المرسل هو رقم الحساب نفسه والكود مطابق.
    // للتسجيل المعلق: الموافقة دي هي لحظة إنشاء الحساب وربطه بالجهاز.
    const freeApprove=p.match(/^\/api\/phone-verification\/free-requests\/([^/]+)\/approve$/);
    if(freeApprove&&req.method==='POST'){
      if(!(await requireOwner(req,res)))return;
      const b=await body(req);
      let phonePart;
      try{phonePart=decodeURIComponent(freeApprove[1]);}catch(e){return send(req,res,400,{error:'invalid phone'});}
      const phone=normalizePhone(phonePart);
      const acc=findAccount(phone);
      prunePendingRegistrations();
      const pendings=Object.values(db.pendingRegistrations)
        .filter(v=>isPlainObject(v)&&normalizePhone(v.phone)===phone);
      if(!acc&&!pendings.length)return send(req,res,404,{error:'not found'});
      if(acc)ensureAccountFields(acc);
      // لا اختصار alreadyVerified قبل مطابقة الكود: تسجيل معلق من جهاز
      // جديد لرقم مربوط بجهاز تاني (تليفون اتغير) لازم يفضل موجود لحد
      // ما المالك يطابق رسالة واتساب، وبعدها finalize يوضح التعارض
      // والمالك يفك ربط الجهاز القديم. مسحه بدري كان هيضيع الطلب.
      pruneFreeVerifications(Date.now());
      const senderPhone=normalizePhone(b.senderPhone);
      const code=String(b.code??'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim();
      // اللوحة تبعت الكود اللي شافته عشان نميز طلب الجهاز الصح لو فيه
      // أكتر من تسجيل معلق لنفس الرقم، أو رقم المرسل والكود.
      const actives=freeVerificationRecords(phone).map(({record})=>record)
        .filter(r=>/^\d{6}$/.test(String(r.code||''))&&Number(r.expiresAt)>Date.now());
      const active=code?actives.find(r=>r.code===code):(actives.length===1?actives[0]:null);
      if(!actives.length)
        return send(req,res,409,{error:'طلب الإثبات انتهى أو مش موجود، خلي العميل يطلب كود جديد من التطبيق',code:'free_verification_expired'});
      if(!active)
        return send(req,res,400,{error:'كود رسالة واتساب مش مطابق لطلب الإثبات',code:'free_verification_code_mismatch'});
      const ownerMatched=b.senderMatchesAccount===true&&b.codeMatchesRequest===true;
      if(!ownerMatched&&senderPhone!==phone)
        return send(req,res,400,{error:'رقم مرسل رسالة واتساب لازم يكون هو رقم الحساب نفسه',code:'free_verification_sender_mismatch'});
      if(!ownerMatched&&code!==active.code)
        return send(req,res,400,{error:'كود رسالة واتساب مش مطابق لطلب الإثبات',code:'free_verification_code_mismatch'});
      const pending=pendings.find(v=>v.deviceId===active.deviceId)||null;
      if(!pending&&acc&&isVerified(acc)&&acc.deviceId===active.deviceId){
        deleteFreeVerificationsForPhone(phone);deleteTelegramVerificationsForPhone(phone);save();
        return send(req,res,200,{ok:true,alreadyVerified:true,account:adminAccount(acc)});
      }
      if(pending){
        const done=finalizePendingRegistration(pending,'whatsapp_free_owner_approved');
        if(done.error)return send(req,res,409,{error:done.error,code:done.code||'registration_conflict',primaryPhoneMasked:done.primaryPhoneMasked||''});
        save();
        return send(req,res,200,{ok:true,verified:true,account:adminAccount(done.account),
          referralStatus:done.referralStatus});
      }
      if(!acc||acc.deviceId!==active.deviceId)
        return send(req,res,409,{error:'جهاز الحساب اتغير بعد طلب الإثبات، خلي العميل يطلب كود جديد',code:'free_verification_device_changed'});
      if(duplicateDeviceInfo(acc).duplicateNeedsOwnerDecision)
        return send(req,res,409,{error:'الحساب ده مكرر من نفس الجهاز ومحتاج قرارك الأول: الرقم الأساسي للجهاز هو '+duplicateDeviceInfo(acc).devicePrimaryPhone,code:'duplicate_device_needs_decision'});
      acc.phoneVerified=true;acc.verifiedAt=new Date().toISOString();
      acc.phoneVerifiedMethod='whatsapp_free_owner_approved';
      deleteFreeVerificationsForPhone(phone);delete db.phoneOtps[phone];
      tryUnlockReferral(acc);tryUnlockReferralsForOwner(acc);save();
      return send(req,res,200,{ok:true,verified:true,account:adminAccount(acc)});
    }
    const freeReject=p.match(/^\/api\/phone-verification\/free-requests\/([^/]+)\/reject$/);
    if(freeReject&&req.method==='POST'){
      if(!(await requireOwner(req,res)))return;
      const b=await body(req);
      let phonePart;
      try{phonePart=decodeURIComponent(freeReject[1]);}catch(e){return send(req,res,400,{error:'invalid phone'});}
      const phone=normalizePhone(phonePart);
      const acc=findAccount(phone);
      prunePendingRegistrations();
      const pendings=Object.values(db.pendingRegistrations)
        .filter(v=>isPlainObject(v)&&normalizePhone(v.phone)===phone);
      if(!acc&&!pendings.length)return send(req,res,404,{error:'not found'});
      const code=String(b.code??'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim();
      let hadRequest=false;
      for(const {key,record} of freeVerificationRecords(phone)){
        if(code&&record.code!==code)continue;
        if(activeFreeVerification(phone,Date.now(),record.deviceId))hadRequest=true;
        const requests=Array.isArray(record.requests)?record.requests:[];
        if(requests.length)db.phoneVerificationRequests[key]={phone,deviceId:record.deviceId,requests};
        else delete db.phoneVerificationRequests[key];
      }
      save();
      return send(req,res,200,{ok:true,rejected:hadRequest,
        account:acc?adminAccount(acc):adminPendingRegistration(pendings[0])});
    }
    // من غير أي موافقة يدوية من المالك. مقفول تمامًا لحد ربط الخدمة الرسمية.
    if(p==='/api/phone-verification/request'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'phone-otp-request',30,60*60*1000)||
         rateLimitedKey('phone-otp-request-phone:'+phone+':'+clientIp(req),10,60*60*1000))
        return send(req,res,429,{error:'طلبات كتير، استنى شوية وجرّب تاني',code:'too_many_requests'});
      const acc=findAccount(phone);
      const deviceId=validDeviceId(b.deviceId);
      const boundAccount=acc&&deviceId&&acc.deviceId===deviceId?acc:null;
      const pending=deviceId?findPendingRegistration(phone,deviceId):null;
      const primaryForOtp=deviceId?primaryAccountForDevice(deviceId):null;
      if(primaryForOtp&&primaryForOtp.phone!==phone)
        return sendDevicePrimaryReject(req,res,primaryForOtp.phone);
      const pendingPrimaryForOtp=deviceId?pendingPrimaryForDevice(deviceId,phone):null;
      if(pendingPrimaryForOtp)
        return sendDevicePrimaryReject(req,res,pendingPrimaryForOtp.phone,'device_primary_pending');
      // رد موحّد لا يكشف هل الرقم مسجل أو مربوط بجهاز تاني.
      if(!boundAccount&&!pending)
        return send(req,res,404,{error:'افتح حساب الكوينز برقمك من جهازك الأول',code:'account_not_found'});
      if(boundAccount){
        ensureAccountFields(boundAccount);
        if(isVerified(boundAccount))
          return send(req,res,200,{ok:true,alreadyVerified:true,account:publicAccount(boundAccount)});
      }
      if(!whatsappOtpConfigured())
        return send(req,res,503,{error:'إثبات الرقم بكود واتساب هيتفتح قريبًا',code:'whatsapp_otp_not_available'});
      const now=Date.now();
      prunePhoneOtps(now);
      const previous=isPlainObject(db.phoneOtps[phone])?db.phoneOtps[phone]:{};
      const sends=otpSendsToday(previous,now);
      const lastSentAt=sends.length?Math.max(...sends.map(Number)):0;
      if(lastSentAt&&now-lastSentAt<WHATSAPP_OTP_RESEND_MS){
        const retryAfterSeconds=Math.ceil((WHATSAPP_OTP_RESEND_MS-(now-lastSentAt))/1000);
        res.setHeader('Retry-After',String(retryAfterSeconds));
        return send(req,res,429,{error:'استنى دقيقة قبل ما تطلب كود جديد',code:'otp_resend_too_soon',retryAfterSeconds});
      }
      if(sends.length>=WHATSAPP_OTP_MAX_SENDS_PER_DAY)
        return send(req,res,429,{error:'وصلت لحد أكواد النهاردة، جرّب بكرة أو كلّمنا واتساب',code:'otp_daily_limit'});
      if(otpGlobalSendsToday(now)>=WHATSAPP_OTP_DAILY_CAP)
        return send(req,res,503,{error:'إثبات الرقم مش متاح دلوقتي، جرّب بعد شوية',code:'otp_capacity_reached'});
      const code=String(crypto.randomInt(0,1000000)).padStart(6,'0');
      // نحجز محاولة الإرسال قبل النداء الخارجي عشان التوازي ما يعديش حدود
      // التكلفة، لكن الكود نفسه لا يبقى صالحًا إلا لو واتساب قبل الإرسال.
      const record={sends:[...sends,now],sendDay:cairoDay()};
      db.phoneOtps[phone]=record;save();
      const delivered=await sendWhatsAppOtp(phone,code);
      if(!delivered)
        return send(req,res,502,{error:'معرفناش نبعت الكود دلوقتي، اتأكد إن الرقم عليه واتساب وجرّب تاني',code:'otp_send_failed'});
      record.codeHash=otpCodeHash(phone,deviceId,code);
      record.deviceId=deviceId;
      record.expiresAt=now+WHATSAPP_OTP_TTL_MS;
      record.attempts=0;
      record.lastSentAt=now;
      save();
      return send(req,res,200,{ok:true,sent:true,
        expiresInSeconds:Math.floor(WHATSAPP_OTP_TTL_MS/1000),
        resendAfterSeconds:Math.floor(WHATSAPP_OTP_RESEND_MS/1000),
        maskedPhone:phone.slice(0,3)+'••••'+phone.slice(-4)});
    }
    if(p==='/api/phone-verification/confirm'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'phone-otp-confirm',60,60*60*1000)||
         rateLimitedKey('phone-otp-confirm-phone:'+phone+':'+clientIp(req),20,60*60*1000))
        return send(req,res,429,{error:'محاولات كتير، استنى شوية وجرّب تاني',code:'too_many_requests'});
      const acc=findAccount(phone);
      const deviceId=validDeviceId(b.deviceId);
      const boundAccount=acc&&deviceId&&acc.deviceId===deviceId?acc:null;
      const pending=deviceId?findPendingRegistration(phone,deviceId):null;
      if(!boundAccount&&!pending)
        return send(req,res,404,{error:'افتح حساب الكوينز برقمك من جهازك الأول',code:'account_not_found'});
      if(boundAccount){
        ensureAccountFields(boundAccount);
        if(isVerified(boundAccount))
          return send(req,res,200,{ok:true,alreadyVerified:true,account:publicAccount(boundAccount)});
      }
      const code=String(b.code??'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim();
      if(!/^\d{6}$/.test(code))
        return send(req,res,400,{error:'اكتب الكود المكوّن من 6 أرقام اللي وصلك واتساب',code:'otp_invalid_format'});
      const now=Date.now();
      prunePhoneOtps(now);
      const record=db.phoneOtps[phone];
      if(!record||!record.codeHash||record.deviceId!==deviceId||record.expiresAt<=now)
        return send(req,res,400,{error:'الكود انتهى أو مش موجود، اطلب كود جديد',code:'otp_expired'});
      if((record.attempts||0)>=WHATSAPP_OTP_MAX_ATTEMPTS){
        delete record.codeHash;delete record.deviceId;delete record.expiresAt;save();
        return send(req,res,429,{error:'محاولات كتير غلط، اطلب كود جديد',code:'otp_too_many_attempts'});
      }
      const expected=Buffer.from(record.codeHash,'hex');
      const actual=Buffer.from(otpCodeHash(phone,deviceId,code),'hex');
      const matches=expected.length===actual.length&&crypto.timingSafeEqual(expected,actual);
      if(!matches){
        record.attempts=(record.attempts||0)+1;
        const attemptsLeft=Math.max(0,WHATSAPP_OTP_MAX_ATTEMPTS-record.attempts);
        if(attemptsLeft<=0){delete record.codeHash;delete record.deviceId;delete record.expiresAt;}
        save();
        return send(req,res,400,{error:'الكود غلط، اتأكد منه وجرّب تاني',code:'otp_wrong',attemptsLeft});
      }
      delete record.codeHash;delete record.deviceId;delete record.expiresAt;delete record.attempts;
      if(pending){
        const done=finalizePendingRegistration(pending,'whatsapp_otp');
        if(done.error)return send(req,res,409,{error:done.error,code:done.code||'registration_conflict',primaryPhoneMasked:done.primaryPhoneMasked||''});
        save();
        return send(req,res,200,{ok:true,verified:true,account:publicAccount(done.account),
          referralStatus:done.referralStatus});
      }
      boundAccount.phoneVerified=true;boundAccount.verifiedAt=new Date().toISOString();
      boundAccount.phoneVerifiedMethod='whatsapp_otp';deleteFreeVerificationsForPhone(phone);
      tryUnlockReferral(boundAccount);tryUnlockReferralsForOwner(boundAccount);
      save();
      return send(req,res,200,{ok:true,verified:true,account:publicAccount(boundAccount)});
    }
    // إثبات الرقم يدويًا من المالك: احتياطي فقط، والطريق الأساسي كود واتساب فوق.
    const vm=p.match(/^\/api\/accounts\/([^/]+)\/verify$/);
    if(vm&&req.method==='POST'){
      if(!(await requireOwner(req,res)))return;
      await body(req);
      let phonePart;
      try{phonePart=decodeURIComponent(vm[1]);}catch(e){return send(req,res,400,{error:'invalid phone'});}
      const a=findAccount(phonePart);
      if(!a)return send(req,res,409,{error:'التسجيل ده لسه منتظر إثبات الرقم من واتساب صاحب الرقم، وافق على طلب الإثبات من قائمة طلبات واتساب عشان الحساب يتنشئ ويتربط بجهازه',code:'pending_registration_needs_whatsapp'});
      ensureAccountFields(a);
      if(duplicateDeviceInfo(a).duplicateNeedsOwnerDecision)
        return send(req,res,409,{error:'الحساب ده مكرر من نفس الجهاز ومحتاج قرارك الأول: الرقم الأساسي للجهاز هو '+duplicateDeviceInfo(a).devicePrimaryPhone,code:'duplicate_device_needs_decision'});
      const alreadyVerified=isVerified(a);
      a.phoneVerified=true;
      if(!alreadyVerified){a.verifiedAt=new Date().toISOString();a.phoneVerifiedMethod='owner_manual';}
      deleteFreeVerificationsForPhone(a.phone);deleteTelegramVerificationsForPhone(a.phone);
      // إثبات يدوي لحساب مثبت أصلًا لا يمس ربط تيليجرام شغال؛ الحذف لأول إثبات بس.
      if(!alreadyVerified)deleteTelegramLinkForPhone(a.phone);
      delete db.phoneOtps[a.phone];
      tryUnlockReferral(a);tryUnlockReferralsForOwner(a);save();
      return send(req,res,200,{ok:true,alreadyVerified,account:adminAccount(a)});
    }
    // إعادة ربط جهاز/استرجاع رقم محجوز: للمالك فقط.
    // ربط: {phone, deviceId} أو {phone, deviceId, newDeviceId} (newDeviceId هو الجديد).
    // فك ربط: {phone} فقط (أو deviceId/newDeviceId فارغين): الجهاز يصبح فارغًا، ويُلغى إثبات الرقم
    // حتى يعيد المالك إثباته بعد الربط الجديد، فلا يستخدم الحساب المفكوك كوينز/مكافآت في المنتصف.
    if((p==='/api/owner/rebind-device'||p==='/api/owner/rebind')&&req.method==='POST'){
      if(!(await requireOwner(req,res)))return;
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(!phone)return send(req,res,400,{error:'invalid egyptian mobile number'});
      const candidate=b.newDeviceId!==undefined?b.newDeviceId:b.deviceId;
      const unbind=candidate===undefined||candidate===null||(typeof candidate==='string'&&candidate.trim()==='');
      if(!unbind&&typeof candidate!=='string')
        return send(req,res,400,{error:'deviceId required'});
      const newDeviceId=unbind?'':validDeviceId(candidate);
      if(!unbind&&!newDeviceId)return send(req,res,400,{error:'deviceId required'});
      const acc=findAccount(phone);
      if(!acc)return send(req,res,404,{error:'not found'});
      ensureAccountFields(acc);
      if(unbind){
        if(acc.deviceId){
          acc.previousDeviceId=acc.deviceId;
          acc.deviceId='';
          acc.deviceUnboundAt=new Date().toISOString();
        }else if(!acc.deviceUnboundAt){
          acc.deviceUnboundAt=new Date().toISOString();
        }
        // إلغاء كل صور الإثبات القديمة أيضًا، وإلا أعادها ensureAccountFields من deviceVerified/verified.
        acc.phoneVerified=false;acc.deviceVerified=false;acc.verified=false;
        acc.verifiedAt='';acc.phoneVerifiedRevokedAt=new Date().toISOString();delete db.phoneOtps[acc.phone];deleteFreeVerificationsForPhone(acc.phone);deleteTelegramVerificationsForPhone(acc.phone);deleteTelegramLinkForPhone(acc.phone);
        save();
        return send(req,res,200,{ok:true,unbound:true,phone:acc.phone,deviceId:'',
          previousDeviceId:acc.previousDeviceId||'',deviceUnboundAt:acc.deviceUnboundAt,
          phoneVerified:false,account:adminAccount(acc)});
      }
      const other=Object.values(db.accounts).find(a=>a!==acc&&a.deviceId===newDeviceId);
      if(other&&b.force!==true)return send(req,res,409,{error:'device already registered to another account'});
      if(other){
        ensureAccountFields(other);
        other.previousDeviceId=other.deviceId;other.deviceId='';
        other.deviceUnboundAt=new Date().toISOString();
        other.phoneVerified=false;other.deviceVerified=false;other.verified=false;
        other.verifiedAt='';other.phoneVerifiedRevokedAt=new Date().toISOString();delete db.phoneOtps[other.phone];deleteFreeVerificationsForPhone(other.phone);deleteTelegramVerificationsForPhone(other.phone);deleteTelegramLinkForPhone(other.phone);
      }
      // بعد فك ربط سابق deviceId فارغ: نحتفظ بـpreviousDeviceId المسجل بدل مسحه.
      const deviceChanged=acc.deviceId!==newDeviceId;
      acc.previousDeviceId=acc.deviceId||acc.previousDeviceId||'';
      acc.deviceId=newDeviceId;
      acc.deviceReboundAt=new Date().toISOString();
      // أي طلب إثبات مربوط بالجهاز القديم يموت مع تغيير الجهاز، فلا يظهر
      // في اللوحة كود قديم لا يمكن الموافقة عليه ولا يلخبط العميل.
      if(deviceChanged){acc.phoneVerified=false;acc.deviceVerified=false;acc.verified=false;acc.verifiedAt='';acc.phoneVerifiedRevokedAt=new Date().toISOString();delete db.phoneOtps[acc.phone];deleteFreeVerificationsForPhone(acc.phone);deleteTelegramVerificationsForPhone(acc.phone);deleteTelegramLinkForPhone(acc.phone);}
      save();
      return send(req,res,200,{ok:true,phone:acc.phone,deviceId:newDeviceId,account:adminAccount(acc)});
    }
    // هدية ترحيبية: 5 كوينز مرة واحدة للحساب/الجهاز داخل سقف 100/يوم.
    // لو سقف اليوم لا يكفيها كاملة لا تُستهلك، وتُطلب في يوم آخر.
    if(p==='/api/welcome-gift'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'welcome-gift',600,60*60*1000)||rateLimitedKey('welcome-gift-phone:'+phone+':'+clientIp(req),60,60*60*1000))
        return send(req,res,429,{error:'too many requests'});
      const acc=findAccount(phone);
      const deviceId=validDeviceId(b.deviceId);
      if(!acc||!deviceId||acc.deviceId!==deviceId)return send(req,res,404,{ok:false,error:'account not found'});
      ensureAccountFields(acc);
      const deviceKey=crypto.createHash('sha256').update(deviceId).digest('hex');
      if(acc.welcomeGiftClaimedAt||db.welcomeGiftDevices[deviceKey])
        return send(req,res,409,{ok:false,error:'الهدية الترحيبية اتاخدت قبل كده',code:'welcome_gift_already_claimed',balance:acc.coins});
      if(dailyRoom(acc)<WELCOME_GIFT_COINS)
        return send(req,res,409,{ok:false,error:'وصلت لحد الكسب اليومي، جرّب الهدية الترحيبية بكرة',code:'daily_cap_reached',balance:acc.coins});
      const credited=creditWithinDailyCap(acc,WELCOME_GIFT_COINS,false);
      acc.welcomeGiftClaimedAt=new Date().toISOString();
      db.welcomeGiftDevices[deviceKey]={phone:acc.phone,claimedAt:acc.welcomeGiftClaimedAt};
      save();
      return send(req,res,200,{ok:true,coins:WELCOME_GIFT_COINS,creditedCoins:credited,balance:acc.coins,account:publicAccount(acc)});
    }
    // تتبع طلب: الحالة فقط لو الرقم يطابق صاحب الطلب، وإلا 404 موحّد لا يكشف شيئًا.
    if(p==='/api/track'&&req.method==='GET'){
      const code=String(u.searchParams.get('code')||'').trim();
      const phone=normalizePhone(u.searchParams.get('phone')||'');
      if(rateLimited(req,'track',600,60*60*1000)||rateLimitedKey('track-code:'+code+':'+clientIp(req),60,60*60*1000))
        return send(req,res,429,{error:'too many requests'});
      const order=code?db.orders.find(o=>String(o.id).toUpperCase()===code.toUpperCase()):null;
      const payerPhone=order?normalizePhone(order.payerPhone||order.accountPhone||''):''; 
      if(order&&phone&&(normalizePhone(order.phone)===phone||(payerPhone&&payerPhone===phone)))
        return send(req,res,200,{ok:true,order:{id:order.id,status:order.status,phone:order.phone,
          carrier:order.carrier,carrierKey:order.carrierKey||'',bundle:order.bundle,price:order.price,
          payWith:order.payWith,coinsHeld:(payerPhone&&payerPhone===phone)?(order.coinsHeld||0):0,type:order.type||'',service:order.service||'',serviceName:order.serviceName||'',company:order.company||'',kind:order.kind||'',kindName:order.kindName||'',subscriberId:order.subscriberId||'',createdAt:order.createdAt,updatedAt:order.updatedAt||order.createdAt}});
      const redemption=code?db.redemptions.find(r=>String(r.id).toUpperCase()===code.toUpperCase()):null;
      if(redemption&&phone&&normalizePhone(redemption.phone)===phone)
        return send(req,res,200,{ok:true,redemption:{id:redemption.id,status:redemption.status,phone:redemption.phone,
          carrier:redemption.carrier||'',carrierId:redemption.carrierId||redemption.carrier||'',
          coins:redemption.coins,egp:redemption.egp,createdAt:redemption.createdAt,updatedAt:redemption.updatedAt||redemption.createdAt}});
      return send(req,res,404,{error:'not found'});
    }
    // نشاط حقيقي مؤكد: callback من شبكة إعلانات/مهام بسرّ خادمي فقط. لو السر غير مضبوط فالمسار غير مفعّل.
    if(p==='/api/activity/callback'&&req.method==='POST'){
      if(rateLimited(req,'activity-callback',300,60*1000))return send(req,res,429,{error:'too many requests'});
      if(!ACTIVITY_CALLBACK_SECRET)return send(req,res,501,{error:'activity callback not linked yet'});
      if(!safeEqual(req.headers['x-activity-secret']||'',ACTIVITY_CALLBACK_SECRET))return send(req,res,401,{error:'unauthorized'});
      const b=await body(req);
      const a=findAccount(b.phone);
      const tx=String(b.transactionId||'').trim().slice(0,160);
      if(!tx)return send(req,res,400,{error:'transactionId required'});
      const txKey='activity:'+tx;
      const existing=db.activityTransactions[txKey];
      if(txIsTerminal(existing))
        return send(req,res,200,{ok:true,duplicate:true,account:a?publicAccount(a):undefined});
      if(!a){
        recordTx(txKey,{source:'activity',transactionId:tx,status:'rejected_unknown_account',phone:String(b.phone||'')});
        save();
        return send(req,res,200,{ok:true,credited:false,reason:'unknown_account'});
      }
      ensureAccountFields(a);
      // قبل إثبات الرقم لا يُحتسب نشاط ولا تُفتح إحالة، لكن المعاملة لا تُحرق:
      // إعادة إرسالها بعد الإثبات تنجح مرة واحدة.
      if(!isVerified(a)){
        recordTx(txKey,{source:'activity',transactionId:tx,phone:a.phone,count:0,type:String(b.type||'activity'),status:'rejected_phone_not_verified'});
        save();
        return send(req,res,200,{ok:true,credited:false,reason:'phone_not_verified',account:publicAccount(a)});
      }
      const count=Math.max(1,Math.min(100,parseInt(b.count,10)||1));
      recordConfirmedActivity(a,count);
      recordTx(txKey,{source:'activity',transactionId:tx,phone:a.phone,count,type:String(b.type||'activity'),status:'confirmed'});
      tryUnlockReferral(a);save();
      return send(req,res,200,{ok:true,account:publicAccount(a)});
    }
    // AdMob rewarded SSV: GET من Google فقط بعد تفعيل صريح. لا كوينز من العميل، ولا قبل إثبات الرقم.
    if(p==='/api/admob/ssv'&&req.method==='GET'){
      if(!ADMOB_SSV_ENABLED)return send(req,res,503,{ok:false,error:'admob ssv not enabled'});
      if(rateLimited(req,'admob-ssv',300,60*1000))return send(req,res,429,{ok:false,error:'too many requests'});
      let params;
      try{params=await verifyAdmobSsv(req);}
      catch(e){return send(req,res,403,{ok:false,error:'invalid ssv callback'});}
      const tx=String(params.transaction_id||'').trim();
      if(!tx)return send(req,res,400,{ok:false,error:'transaction_id required'});
      const txKey='admob:'+tx;
      if(txIsTerminal(db.activityTransactions[txKey]))return send(req,res,200,{ok:true,duplicate:true});
      const record=(status,extra)=>{recordTx(txKey,Object.assign({source:'admob',transactionId:tx,status},extra||{}));save();};
      if(String(params.ad_unit||'')!==ADMOB_REWARDED_AD_UNIT_ID&&String(params.ad_unit||'')!==ADMOB_REWARDED_AD_UNIT_NUMERIC_ID){
        record('rejected_ad_unit',{adUnit:String(params.ad_unit||'')});
        return send(req,res,200,{ok:true,credited:false,reason:'ad_unit_mismatch'});
      }
      if(ADMOB_REWARD_ITEM&&String(params.reward_item||'')!==ADMOB_REWARD_ITEM){
        record('rejected_reward_item',{rewardItem:String(params.reward_item||'')});
        return send(req,res,200,{ok:true,credited:false,reason:'reward_item_mismatch'});
      }
      const ts=Number(params.timestamp);
      if(!Number.isFinite(ts)||ts>Date.now()+5*60*1000||ts<Date.now()-ADMOB_SSV_MAX_AGE_MS){
        record('rejected_timestamp',{timestamp:String(params.timestamp||'')});
        return send(req,res,200,{ok:true,credited:false,reason:'timestamp_out_of_range'});
      }
      if(!isIntegerString(params.reward_amount)||Number(params.reward_amount)<=0){
        record('rejected_reward_amount',{rewardAmount:String(params.reward_amount||'')});
        return send(req,res,200,{ok:true,credited:false,reason:'reward_amount_not_positive_integer'});
      }
      const userId=String(params.user_id||'').trim();
      const customData=String(params.custom_data||'').trim();
      const sep=customData.indexOf(':');
      const customActivityId=sep>0?customData.slice(0,sep):customData;
      const customDeviceId=sep>0?customData.slice(sep+1):'';
      const acc=accountByActivityId(userId);
      if(!acc||customActivityId!==userId||(customDeviceId&&customDeviceId!==acc.deviceId)){
        record('rejected_account_device',{userId});
        return send(req,res,200,{ok:true,credited:false,reason:'account_device_mismatch'});
      }
      ensureAccountFields(acc);
      if(!isVerified(acc)){
        record('rejected_phone_not_verified',{phone:acc.phone});
        return send(req,res,200,{ok:true,credited:false,reason:'phone_not_verified'});
      }
      const requested=Math.min(Number(params.reward_amount),ADMOB_MAX_COINS_PER_CALLBACK);
      const credited=creditWithinDailyCap(acc,requested,false);
      recordConfirmedActivity(acc,1);
      record('confirmed',{phone:acc.phone,requestedCoins:requested,creditedCoins:credited,rewardAmount:Number(params.reward_amount),adUnit:String(params.ad_unit||'')});
      tryUnlockReferral(acc);save();
      return send(req,res,200,{ok:true,credited:credited>0,creditedCoins:credited,requestedCoins:requested});
    }
    // ayeT Offerwall S2S: GET موقّع HMAC. بدون سر في البيئة يظل 501 ولا تُخترع مفاتيح.
    if(p==='/api/ayet/callback'&&req.method==='GET'){
      if(!AYET_CALLBACK_ENABLED)return send(req,res,501,{ok:false,error:'ayet callback not linked yet'});
      if(rateLimited(req,'ayet-callback',600,60*1000))return send(req,res,429,{ok:false,error:'too many requests'});
      const params=verifyAyetCallback(req);
      if(!params)return send(req,res,403,{ok:false,error:'invalid signature'});
      const tx=String(params.transaction_id||'').trim();
      const externalId=String(params.external_identifier||'').trim();
      if(!tx||!externalId)return send(req,res,400,{ok:false,error:'transaction_id and external_identifier required'});
      const isChargeback=params.is_chargeback==='1'||String(params.callback_type||'')==='chargeback'||tx.startsWith('r-');
      const callbackType=String(params.callback_type||(isChargeback?'chargeback':'conversion'));
      const originalId=tx.startsWith('r-')?tx.slice(2):tx;
      const txKey='ayet:'+originalId;
      const chargebackKey='ayet-chargeback:'+originalId;
      // إشعارات أحداث بلا مكافأة لا تمنح ولا تحجب conversion لاحقًا بنفس الرقم.
      if(!isChargeback&&callbackType!=='conversion'){
        const eventKey='ayet-event:'+tx+':'+callbackType;
        if(!db.activityTransactions[eventKey])
          db.activityTransactions[eventKey]={source:'ayet',transactionId:tx,callbackType,status:'event_only',at:new Date().toISOString()};
        save();
        return send(req,res,200,{ok:true,credited:false,reason:'event_only'});
      }
      if(params.is_sandbox==='1'){
        // sandbox لا يحرق رقم المعاملة الحقيقي
        const sandboxKey='ayet-sandbox:'+tx+':'+callbackType;
        if(!db.activityTransactions[sandboxKey])
          db.activityTransactions[sandboxKey]={source:'ayet',transactionId:tx,callbackType,status:'sandbox_ignored',externalIdentifier:externalId,at:new Date().toISOString()};
        save();
        return send(req,res,200,{ok:true,credited:false,reason:'sandbox'});
      }
      const recordConversion=(status,extra)=>{
        recordTx(txKey,Object.assign({source:'ayet',transactionId:originalId,callbackType:'conversion',status},extra||{}));save();
      };
      const recordChargeback=(status,extra)=>{
        recordTx(chargebackKey,Object.assign({source:'ayet',transactionId:tx,originalTransactionId:originalId,callbackType:'chargeback',status},extra||{}));save();
      };
      // تكرار نهائي فقط: conversion مؤكدة/معكوسة، أو chargeback مطبق فعلًا.
      // نفس رقم المعاملة مع نوع خصم يُعالج كخصم لا كتكرار لأن مفتاح الخصم منفصل.
      if(!isChargeback&&txIsTerminal(db.activityTransactions[txKey]))
        return send(req,res,200,{ok:true,duplicate:true});
      if(isChargeback){
        const existingCb=db.activityTransactions[chargebackKey];
        if(existingCb&&existingCb.applied){
          const orig=db.activityTransactions[txKey];
          const fullyReversed=!orig||(Number(orig.reversedCoinsTotal)||0)>=(Number(orig.creditedCoins)||0);
          if(fullyReversed)return send(req,res,200,{ok:true,duplicate:true});
          // خصم جزئي سابق: خصم لاحق لنفس المعاملة يطبق الباقي فقط، لا يخصم من جديد فوق الممنوح.
        }
      }
      if(AYET_PLACEMENT_IDENTIFIER&&String(params.placement_identifier||'')!==AYET_PLACEMENT_IDENTIFIER){
        if(isChargeback)recordChargeback('rejected_placement',{applied:false,externalIdentifier:externalId});
        else recordConversion('rejected_placement',{externalIdentifier:externalId});
        return send(req,res,200,{ok:true,credited:false,reason:'placement_mismatch'});
      }
      if(AYET_ADSLOT_ID&&String(params.adslot_id||'')!==AYET_ADSLOT_ID){
        if(isChargeback)recordChargeback('rejected_adslot',{applied:false,externalIdentifier:externalId});
        else recordConversion('rejected_adslot',{externalIdentifier:externalId});
        return send(req,res,200,{ok:true,credited:false,reason:'adslot_mismatch'});
      }
      const acc=accountByActivityId(externalId)||findAccount(externalId);
      if(!acc){
        if(isChargeback)recordChargeback('rejected_unknown_account',{applied:false,externalIdentifier:externalId});
        else recordConversion('rejected_unknown_account',{externalIdentifier:externalId});
        return send(req,res,200,{ok:true,credited:false,reason:'unknown_account'});
      }
      ensureAccountFields(acc);
      if(params.custom_1&&String(params.custom_1)!==acc.deviceId){
        if(isChargeback)recordChargeback('rejected_device',{applied:false,phone:acc.phone,externalIdentifier:externalId});
        else recordConversion('rejected_device',{phone:acc.phone,externalIdentifier:externalId});
        return send(req,res,200,{ok:true,credited:false,reason:'device_mismatch'});
      }
      const rawAmount=params.currency_amount===undefined?NaN:Number(params.currency_amount);
      if(isChargeback){
        const original=db.activityTransactions[txKey];
        // خصم لمعاملة أصلية غير موجودة/غير مؤكدة: لا خصم من رصيد لم يأتِ منها.
        // يُسجّل معلّقًا بأمان، ولو وصلت المعاملة الأصلية بعدها يُطبق الخصم عليها هي فقط.
        if(!original||!txIsTerminal(original)||typeof original.creditedCoins!=='number'){
          recordChargeback('chargeback_held_no_original',{applied:false,phone:acc.phone,externalIdentifier:externalId,currencyAmount:Number.isFinite(rawAmount)?rawAmount:null});
          return send(req,res,200,{ok:true,credited:false,reversed:false,reason:'chargeback_held_unknown_original',reversedCoins:0,balance:acc.coins});
        }
        if(original.phone&&original.phone!==acc.phone){
          recordChargeback('rejected_reversal_account_mismatch',{applied:false,phone:acc.phone,externalIdentifier:externalId});
          return send(req,res,200,{ok:true,credited:false,reversed:false,reason:'reversal_account_mismatch',reversedCoins:0});
        }
        // إعادة إرسال نفس الخصم (نفس المعاملة ونفس المبلغ) من ayeT عند ضياع الرد
        // لا تخصم مرة ثانية؛ خصم لاحق بمبلغ مختلف فقط يطبق الباقي حتى حد ما مُنح.
        const previousCb=db.activityTransactions[chargebackKey];
        if(previousCb&&previousCb.applied&&Number.isFinite(rawAmount)&&
          Number(previousCb.currencyAmount)===rawAmount)
          return send(req,res,200,{ok:true,duplicate:true,reversed:true,reversedCoins:0,balance:acc.coins,coinDebt:acc.coinDebt});
        const alreadyReversed=Number(original.reversedCoinsTotal)||0;
        const reversible=Math.max(0,original.creditedCoins-alreadyReversed);
        if(reversible<=0){
          recordChargeback('reversal_confirmed',{applied:true,phone:acc.phone,reversedCoins:0,debitedCoins:0,debtAdded:0});
          return send(req,res,200,{ok:true,duplicate:true,reversed:true,reversedCoins:0,balance:acc.coins,coinDebt:acc.coinDebt});
        }
        // مبلغ الخصم لو مذكور يحدّ الخصم، ولو صفر/غير مذكور نعكس ما مُنح فعلًا كله.
        const requestedReverse=Number.isFinite(rawAmount)&&Math.floor(Math.abs(rawAmount))>0
          ?Math.floor(Math.abs(rawAmount)):reversible;
        const toReverse=Math.min(reversible,requestedReverse);
        const result=debitForReversal(acc,toReverse);
        original.reversedCoinsTotal=alreadyReversed+toReverse;
        original.status=original.reversedCoinsTotal>=original.creditedCoins?'reversed':'partially_reversed';
        recordChargeback('reversal_confirmed',{applied:true,phone:acc.phone,externalIdentifier:externalId,
          reversedCoins:toReverse,debitedCoins:result.debited,debtAdded:result.debtAdded,
          currencyAmount:Number.isFinite(rawAmount)?rawAmount:null});
        save();
        return send(req,res,200,{ok:true,reversed:true,reversedCoins:toReverse,debitedCoins:result.debited,debtAdded:result.debtAdded,balance:acc.coins,coinDebt:acc.coinDebt});
      }
      // conversion
      if(!Number.isFinite(rawAmount)||rawAmount<=0){
        recordConversion('rejected_amount',{phone:acc.phone,externalIdentifier:externalId,currencyAmount:String(params.currency_amount||'')});
        return send(req,res,200,{ok:true,credited:false,reason:'invalid_currency_amount'});
      }
      if(!isVerified(acc)){
        recordConversion('rejected_phone_not_verified',{phone:acc.phone,externalIdentifier:externalId,currencyAmount:rawAmount});
        return send(req,res,200,{ok:true,credited:false,reason:'phone_not_verified'});
      }
      const ratePercent=weeklyRatePercent(acc);
      // مبلغ كسري أقل من كوينز كاملة لا يصنع كوينز: 0.5 لا تساوي 1.
      const wholeAmount=Math.floor(rawAmount);
      if(wholeAmount<1){
        recordConversion('rejected_amount_below_one_coin',{phone:acc.phone,externalIdentifier:externalId,currencyAmount:rawAmount});
        return send(req,res,200,{ok:true,credited:false,reason:'amount_below_one_coin'});
      }
      const requested=Math.max(1,Math.round(wholeAmount*ratePercent/100));
      const credited=creditWithinDailyCap(acc,requested,false);
      recordConfirmedActivity(acc,1);
      recordConversion('confirmed',{phone:acc.phone,externalIdentifier:externalId,requestedCoins:requested,ratePercent,
        creditedCoins:credited,reversedCoinsTotal:0,currencyAmount:rawAmount,payoutUsd:String(params.payout_usd||'')});
      // خصم معلّق وصل قبل المعاملة الأصلية: يُطبق الآن على ما مُنح منها فقط، لنفس الحساب فقط.
      let chargebackApplied=0;
      const heldCb=db.activityTransactions[chargebackKey];
      if(heldCb&&!heldCb.applied&&heldCb.status==='chargeback_held_no_original'){
        const cbAccount=accountByActivityId(heldCb.externalIdentifier||'')||findAccount(heldCb.externalIdentifier||'');
        if(cbAccount&&cbAccount.phone===acc.phone){
          const cbAmount=Number(heldCb.currencyAmount);
          const wanted=Number.isFinite(cbAmount)&&Math.floor(Math.abs(cbAmount))>0?Math.floor(Math.abs(cbAmount)):credited;
          chargebackApplied=Math.min(credited,wanted);
          const result=debitForReversal(acc,chargebackApplied);
          const original=db.activityTransactions[txKey];
          original.reversedCoinsTotal=chargebackApplied;
          original.status=chargebackApplied>=credited?'reversed':'partially_reversed';
          recordChargeback('reversal_confirmed',{applied:true,phone:acc.phone,externalIdentifier:heldCb.externalIdentifier,
            reversedCoins:chargebackApplied,debitedCoins:result.debited,debtAdded:result.debtAdded,appliedOnConversion:true,
            currencyAmount:heldCb.currencyAmount===undefined?null:heldCb.currencyAmount});
        }
      }
      tryUnlockReferral(acc);save();
      return send(req,res,200,{ok:true,credited:credited>0,creditedCoins:credited,requestedCoins:requested,chargebackAppliedCoins:chargebackApplied,balance:acc.coins});
    }
    // العجلة وهدية اليوم من الخادم فقط، داخل حد 100 يوميًا، وبعد إثبات الرقم وربط الجهاز.
    // حد 60 محاولة/ساعة لكل رقم+IP (لا تُحظر NAT جماعية)، مع سقف IP عام أعلى ضد الإغراق.
    if((p==='/api/rewards/wheel'||p==='/api/rewards/daily-gift')&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'rewards',600,60*60*1000)||rateLimitedKey('rewards-phone:'+phone+':'+clientIp(req),60,60*60*1000))
        return send(req,res,429,{error:'too many requests'});
      const acc=findAccount(phone);
      const rewardDeviceId=validDeviceId(b.deviceId);
      if(!acc||!rewardDeviceId||rewardDeviceId!==acc.deviceId)return send(req,res,404,{error:'account not found'});
      ensureAccountFields(acc);const today=resetDailyCounters(acc);
      if(!isVerified(acc))return send(req,res,403,{error:'phone not verified'});
      if(p==='/api/rewards/daily-gift'){
        if(acc.dailyGiftDate===today)
          return send(req,res,409,{error:'daily gift already claimed',dailyGiftStreak:acc.dailyGiftStreak,account:publicAccount(acc)});
        if(acc.activityToday<DAILY_GIFT_ACTIVITY_REQUIRED_TODAY)
          return send(req,res,403,{error:'confirmed activity required',requiredActivityToday:DAILY_GIFT_ACTIVITY_REQUIRED_TODAY,activityToday:acc.activityToday,dailyGiftStreak:acc.dailyGiftStreak,account:publicAccount(acc)});
        const streak=nextDailyGiftStreak(acc,today);
        const reward=DAILY_GIFT_STREAK_REWARDS[streak-1];
        if(dailyRoom(acc)<reward)
          return send(req,res,409,{error:'daily cap reached',rewardCoins:reward,dailyGiftStreak:acc.dailyGiftStreak,account:publicAccount(acc)});
        const credited=creditWithinDailyCap(acc,reward,false);
        acc.dailyGiftDate=today;acc.dailyGiftStreak=streak;save();
        return send(req,res,200,{ok:true,rewardCoins:reward,creditedCoins:credited,dailyGiftStreak:streak,nextStreakRewardCoins:DAILY_GIFT_STREAK_REWARDS[streak%DAILY_GIFT_STREAK_REWARDS.length],account:publicAccount(acc)});
      }
      const spinsToday=acc.wheelSpinsToday;
      if(spinsToday>=WHEEL_MAX_SPINS_PER_DAY)
        return send(req,res,409,{error:'wheel spins finished today',prizeCoins:WHEEL_PRIZE_COINS,spinsToday,spinsRemaining:0,activityToday:acc.activityToday,account:publicAccount(acc)});
      const requiredActivityToday=(spinsToday+1)*WHEEL_ACTIVITY_PER_SPIN;
      if(acc.activityToday<requiredActivityToday)
        return send(req,res,403,{error:'confirmed activity required',prizeCoins:WHEEL_PRIZE_COINS,requiredActivityToday,activityToday:acc.activityToday,activityRemaining:requiredActivityToday-acc.activityToday,spinsToday,spinsRemaining:WHEEL_MAX_SPINS_PER_DAY-spinsToday,account:publicAccount(acc)});
      if(dailyRoom(acc)<WHEEL_PRIZE_COINS)
        return send(req,res,409,{error:'daily cap reached',prizeCoins:WHEEL_PRIZE_COINS,requiredActivityToday,activityToday:acc.activityToday,spinsToday,spinsRemaining:WHEEL_MAX_SPINS_PER_DAY-spinsToday,account:publicAccount(acc)});
      const credited=creditWithinDailyCap(acc,WHEEL_PRIZE_COINS,false);
      acc.wheelSpinsToday+=1;save();
      return send(req,res,200,{ok:true,prize:WHEEL_PRIZE_COINS,prizeCoins:WHEEL_PRIZE_COINS,creditedCoins:credited,spinsToday:acc.wheelSpinsToday,spinsRemaining:WHEEL_MAX_SPINS_PER_DAY-acc.wheelSpinsToday,activityToday:acc.activityToday,nextRequiredActivityToday:acc.wheelSpinsToday<WHEEL_MAX_SPINS_PER_DAY?(acc.wheelSpinsToday+1)*WHEEL_ACTIVITY_PER_SPIN:null,account:publicAccount(acc)});
    }
    // تقليل حجز حد الطلبات المعلقة برقم الغير: الطلب النقدي المعلق أكثر
    // من 72 ساعة من غير تأكيد دفع ينتهي ويتلغي (لا كوينز محجوزة فيه)،
    // وطلبات نقدية معلقة لنفس الرقم من أكثر من 3 مصادر مختلفة تتوقف،
    // بينما الشحن السريع المشروع من نفس الجهاز يفضل لحد 10 زي ما هو.
    // الصرف نفسه يفضل مقفلًا بتأكيد محمد في كل الحالات.
    const expireStalePendingCash=()=>{
      const cutoff=Date.now()-72*60*60*1000;let changed=false;
      for(const o of db.orders){
        if(o.status==='pending'&&o.payWith==='cash'&&!o.paymentConfirmedAt&&
           Date.parse(o.createdAt||'')<cutoff){
          o.status='cancelled';o.expiredAt=new Date().toISOString();
          o.updatedAt=o.expiredAt;changed=true;notifyTelegramNewOrder(o);refreshOwnerAlertMessage(o);
        }
      }
      if(changed)save();
    };
    const pendingCashAbuse=(phone,ipHash,deviceId)=>{
      const pending=db.orders.filter(o=>o.phone===phone&&o.status==='pending'&&o.payWith==='cash');
      if(pending.length>=10)return true;
      const sources=new Set(pending.map(o=>o.deviceId||o.ipHash||'unknown'));
      const mine=deviceId||ipHash;
      return sources.size>=3&&!sources.has(mine)&&!sources.has(ipHash);
    };
    // الطلبات: كاش (شحن سريع بدون تسجيل مسموح) أو كوينز (جهاز مسجل + رقم مُثبت + حجز فوري).
    // هدية باقة بالكوينز: phone هو رقم الصديق اللي هيتشحن، وpayerPhone هو حساب
    // المرسل اللي تتخصم منه الكوينز وترجع له كاملة مرة واحدة لو اترفضت.
    // أو شحن كوينز خاص من التطبيق: carrier:"coins" بالظبط وbundle:"شحن كوينز <pack>" ودفع كاش.
    // الباقة والشركة والسعر دائمًا من كتالوج/قواعد السيرفر، لا من العميل.

    // طلبات الخدمات: شحن غاز/كهرباء/مياه وفاتورة خط أرضي لكل الشركات.
    // طلب حقيقي يوصل للمالك بكود تتبع، والتنفيذ بعد تأكيد وصول التحويل
    // ومراجعة المبلغ النهائي والرسوم مع العميل — لا وعد بشحن تلقائي.
    // العميل يكتب مبلغ الشحن/الفاتورة (amount)، ويدفع المبلغ + رسم خدمة
    // معلن 0.5 جنيه لأن عمولة الخدمات مش مؤكدة، والتنفيذ بالمبلغ الكامل.
    // markupAmount بيبقى موجب بقيمة رسم الخدمة للتوافق مع لوحة التحكم.
    if(p==='/api/utility-orders'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'utility-orders',600,60*60*1000)||rateLimitedKey('utility-orders-phone:'+phone+':'+clientIp(req),60,60*60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!phone)return send(req,res,400,{error:'invalid egyptian mobile number'});
      const UTILITY={
        gas:{name:'شحن الغاز',companies:['بتروتريد','تاون جاس','غاز مصر','ناتجاس','الشركة الحديثة للغاز الطبيعي (مودرن جاس)','طاقة غاز','الفيوم للغاز','ماي جاس','ريجاس (غاز الأقاليم)','النوبارية للغاز','ترانس جاس','سيتي جاس','شركة غاز أخرى']},
        electricity:{name:'شحن الكهرباء',companies:['شمال القاهرة لتوزيع الكهرباء','جنوب القاهرة لتوزيع الكهرباء','الإسكندرية لتوزيع الكهرباء','القناة لتوزيع الكهرباء','شمال الدلتا لتوزيع الكهرباء','جنوب الدلتا لتوزيع الكهرباء','البحيرة لتوزيع الكهرباء','مصر الوسطى لتوزيع الكهرباء','مصر العليا لتوزيع الكهرباء','شركة كهرباء أخرى']},
        water:{name:'شحن المياه',companies:['مياه الشرب بالقاهرة الكبرى','مياه الشرب والصرف الصحي بالجيزة','مياه الشرب بالإسكندرية','مياه الشرب والصرف الصحي بالغربية','مياه الشرب والصرف الصحي بالدقهلية','مياه الشرب والصرف الصحي بالشرقية','مياه الشرب والصرف الصحي بالقليوبية','مياه الشرب والصرف الصحي بالمنوفية','مياه الشرب والصرف الصحي بكفر الشيخ','مياه الشرب والصرف الصحي بالبحيرة','مياه الشرب والصرف الصحي بدمياط','مياه الشرب والصرف الصحي بمطروح','مياه الشرب والصرف الصحي بمحافظات القناة','مياه الشرب والصرف الصحي بشمال وجنوب سيناء','مياه الشرب والصرف الصحي بالبحر الأحمر','مياه الشرب والصرف الصحي بالفيوم','مياه الشرب والصرف الصحي ببني سويف','مياه الشرب والصرف الصحي بالمنيا','مياه الشرب والصرف الصحي بأسيوط والوادي الجديد','مياه الشرب والصرف الصحي بسوهاج','مياه الشرب والصرف الصحي بقنا','مياه الشرب والصرف الصحي بالأقصر','مياه الشرب والصرف الصحي بأسوان','شركة مياه أخرى']},
        landline:{name:'الخط الأرضي والنت الأرضي',companies:['WE — المصرية للاتصالات','فودافون مصر','أورانج مصر','إي آند مصر (اتصالات مصر)','نور (NOOR)','شركة نت أرضي أخرى']},
      };
      const KINDS={recharge:'شحن كارت مسبق الدفع',bill:'سداد فاتورة',renewal:'تجديد باقة النت الأرضي'};
      const service=typeof b.service==='string'?b.service:'';
      const svc=UTILITY[service];
      if(!svc)return send(req,res,400,{error:'اختار الخدمة: غاز أو كهرباء أو مياه أو خط ونت أرضي',code:'utility_service_required'});
      const company=typeof b.company==='string'?b.company.trim():'';
      if(!svc.companies.includes(company))
        return send(req,res,400,{error:'اختار شركة الخدمة من القائمة',code:'utility_company_required'});
      const kind=typeof b.kind==='string'?b.kind:'';
      if(!KINDS[kind]||(service==='landline'&&kind==='recharge')||(service!=='landline'&&kind==='renewal'))
        return send(req,res,400,{error:'اختار نوع الطلب الصح للخدمة دي',code:'utility_kind_invalid'});
      const subscriberId=String(b.subscriberId||'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[\s-]/g,'');
      if(!/^\d{5,20}$/.test(subscriberId))
        return send(req,res,400,{error:service==='landline'?'اكتب رقم الخط الأرضي بكود المحافظة أرقام بس':'اكتب رقم المشترك أو العداد أرقام بس زي ما هو مكتوب على الكارت أو الفاتورة',code:'utility_subscriber_invalid'});
      const amount=validUtilityAmount(b.amount);
      if(amount===null)
        return send(req,res,400,{error:'اكتب مبلغ الشحن أو الفاتورة من 10 لحد 10000 جنيه',code:'utility_amount_invalid'});
      const PAYMENT_METHODS=['vodafone_cash','etisalat_cash','orange_cash','we_pay','instapay','bank_wallet','any_other'];
      const paymentMethod=typeof b.paymentMethod==='string'?b.paymentMethod:'';
      if(!PAYMENT_METHODS.includes(paymentMethod))
        return send(req,res,400,{error:'اختار وسيلة الدفع',code:'utility_payment_required'});
      const idemKey=idempotencyKeyOf(req,b);
      if(idemKey===null)return send(req,res,400,{error:'invalid idempotencyKey'});
      const idemScope='utility-order:'+phone;
      const fingerprint=service+':'+company+':'+kind+':'+subscriberId+':'+amount+':'+paymentMethod;
      const previousIdem=idempotencyLookup(idemScope,idemKey);
      if(idempotencyConflict(previousIdem,fingerprint))
        return send(req,res,409,{error:'نفس مفتاح الطلب اتستخدم لطلب مختلف',code:'idempotency_conflict'});
      if(previousIdem){
        const previousOrder=db.orders.find(o=>o.id===previousIdem.refId);
        if(previousOrder)return send(req,res,200,{order:publicOrder(previousOrder),duplicate:true});
      }
      expireStalePendingCash();
      const ipHash=crypto.createHash('sha256').update(clientIp(req)).digest('hex');
      const pendingForIp=db.orders.filter(o=>o.ipHash===ipHash&&o.status==='pending').length;
      if(pendingCashAbuse(phone,ipHash,validDeviceId(b.deviceId)||'')||pendingForIp>=30)
        return send(req,res,429,{error:'عندك طلبات لسه بتتراجع، كلمنا على واتساب وهنراجعها معاك',code:'too_many_pending_orders'});
      const cleanText=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
      const account=findAccount(phone);
      const totalPrice=sellingPrice(amount);
      const o={id:newOrderId(),type:'utility',service,serviceName:svc.name,company,kind,kindName:KINDS[kind],subscriberId,
        phone,carrier:'utility',carrierKey:service,carrierName:svc.name,
        bundle:KINDS[kind]+' — '+svc.name+' ('+company+')',price:totalPrice,baseAmount:amount,markupAmount:Math.round((totalPrice-amount)*100)/100,payWith:'cash',coinsHeld:0,coinsHeldPurchased:0,coinsHeldEarned:0,
        gift:false,giftName:'',giftMessage:'',referralCode:'',
        customerName:cleanText(b.customerName,80),paymentMethod,note:cleanText(b.note,300),payerPhone:'',
        registered:!!account,accountPhone:account?account.phone:'',
        deviceId:validDeviceId(b.deviceId)||'',ipHash,
        status:'pending',paymentConfirmationExpiresAt:paymentExpiryFromNow(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
      if(account&&o.deviceId&&account.deviceId===o.deviceId)syncAccountName(account,o.customerName);
      db.orders.unshift(o);
      idempotencyRecord(idemScope,idemKey,'order',o.id,phone,fingerprint);
      save();notifyTelegramNewOrder(o);
      // تنبيه المالك الفوري للطلب النقدي المعلق بس؛ فشله لا يفشل الطلب.
      notifyOwnerTelegramCashOrder(o,false).catch(()=>false);
      return send(req,res,201,{order:publicOrder(o)});
    }
    if(p==='/api/orders'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'orders',600,60*60*1000)||rateLimitedKey('orders-phone:'+phone+':'+clientIp(req),60,60*60*1000))
        return send(req,res,429,{error:'too many requests'});
      if(!phone)return send(req,res,400,{error:'invalid egyptian mobile number'});
      // نوع الدفع قائمة بيضاء بالضبط: cash أو coins فقط.
      const payWith=b.payWith===undefined?'cash':b.payWith;
      if(payWith!=='cash'&&payWith!=='coins')return send(req,res,400,{error:'invalid payWith'});
      const idemKey=idempotencyKeyOf(req,b);
      if(idemKey===null)return send(req,res,400,{error:'invalid idempotencyKey'});
      const payerPhone=payWith==='coins'?(normalizePhone(b.payerPhone)||phone):phone;
      if(payWith==='coins'&&b.payerPhone!==undefined&&!normalizePhone(b.payerPhone))
        return send(req,res,400,{error:'invalid payer phone',code:'invalid_payer_phone'});
      const idemScope='order:'+payWith+':'+payerPhone;
      // شحن الكوينز: صيغة التطبيق بالحرف فقط. أي صيغة ملتوية أخرى لـcarrier (Coins/مسافات/كوينز/مصفوفة...)
      // لا تدخل هذا المسار وتسقط في تحقق الكتالوج أسفل كشركة غير معروفة فتُرفض.
      if(b.carrier==='coins'){
        if(payWith!=='cash')
          return send(req,res,400,{error:'شحن الكوينز بيتدفع كاش بس',code:'coin_topup_cash_only'});
        const bundleText=typeof b.bundle==='string'?b.bundle.trim():'';
        const packMatch=bundleText.match(/^شحن كوينز (200|500|1000|2000|4000)$/);
        if(!packMatch)
          return send(req,res,400,{error:'باقة شحن الكوينز غير مسموحة',code:'coin_topup_pack_not_allowed'});
        const packCoins=Number(packMatch[1]);
        const price=packCoins/20; // سعر السيرفر بالظبط: 20 كوينز = 1 جنيه
        if(b.packCoins!==undefined&&b.packCoins!==packCoins)
          return send(req,res,400,{error:'باقة شحن الكوينز غير مسموحة',code:'coin_topup_pack_not_allowed'});
        if(b.type!==undefined&&b.type!=='coin-topup')
          return send(req,res,400,{error:'طلب شحن كوينز غير صالح',code:'coin_topup_invalid'});
        // سعر مختلف عن سعر السيرفر (أو غير رقمي) يُرفض، ولا يُخزّن سعر العميل أبدًا.
        if(b.price!==undefined&&(typeof b.price!=='number'||!Number.isFinite(b.price)||b.price!==price))
          return send(req,res,400,{error:'سعر شحن الكوينز لازم يكون '+price+' جنيه',code:'coin_topup_price_mismatch',price});
        const account=findAccount(phone);
        const deviceId=validDeviceId(b.deviceId);
        if(!account||!deviceId||account.deviceId!==deviceId)
          return send(req,res,403,{error:'registered device required',code:'registered_device_required'});
        ensureAccountFields(account);
        // idempotency بعد التحقق من الحساب/الجهاز والباقة والسعر: التكرار يرجع نفس الطلب بلا إنشاء جديد.
        const previousIdem=idempotencyLookup(idemScope,idemKey);
        if(idempotencyConflict(previousIdem,'topup:'+packCoins))
          return send(req,res,409,{error:'نفس مفتاح الطلب اتستخدم لطلب مختلف',code:'idempotency_conflict'});
        if(previousIdem){
          const previousOrder=db.orders.find(o=>o.id===previousIdem.refId);
          if(previousOrder)return send(req,res,200,{order:publicOrder(previousOrder),duplicate:true});
        }
        const pendingForPhone=db.orders.filter(o=>o.phone===phone&&o.status==='pending').length;
        if(pendingForPhone>=10)
          return send(req,res,429,{error:'عندك طلبات لسه بتتراجع، كلمنا على واتساب وهنراجعها معاك',code:'too_many_pending_orders'});
        const cleanText=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
        const o={id:newOrderId(),type:'coin-topup',packCoins,phone,
          carrier:'coins',carrierKey:'coins',carrierName:'شحن كوينز',
          bundle:bundleText,price,payWith:'cash',coinsHeld:0,
          coinTopupCredited:false,coinTopupReversed:false,
          customerName:cleanText(b.customerName,80),paymentMethod:['vodafone_cash','etisalat_cash','orange_cash','we_pay','instapay','bank_wallet','any_other'].includes(b.paymentMethod)?b.paymentMethod:'any_other',
          note:cleanText(b.note,300),
          registered:true,accountPhone:account.phone,deviceId,
          status:'pending',paymentConfirmationExpiresAt:paymentExpiryFromNow(),createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
        syncAccountName(account,o.customerName);
        db.orders.unshift(o);
        idempotencyRecord(idemScope,idemKey,'order',o.id,phone,'topup:'+packCoins);
        save();notifyTelegramNewOrder(o);
        notifyOwnerTelegramCashOrder(o,false).catch(()=>false);
        return send(req,res,201,{order:publicOrder(o)});
      }
      const lookup=lookupOrderBundle(b);
      if(lookup.error)return send(req,res,lookup.status||400,{error:lookup.error,code:lookup.code||undefined});
      const price=lookup.price;
      const isCoinGift=payWith==='coins'&&(b.gift===true||payerPhone!==phone);
      if(isCoinGift&&payerPhone===phone)
        return send(req,res,400,{error:'رقم الصديق لازم يكون مختلف عن رقم حسابك',code:'gift_same_phone'});
      // أي هدية (كاش أو كوينز) لازم اسم المهدى إليه، زي ما التطبيق بيطلب:
      // علم هدية من غير اسم كان بيعدي في الكاش وبيمنع فتح الإحالة بلا سبب واضح.
      if((isCoinGift||b.gift===true)&&(!String(b.giftName||'').trim()))
        return send(req,res,400,{error:'اكتب اسم اللي هتهديه الباقة',code:'gift_name_required'});
      const account=findAccount(payerPhone);
      let coinsHeld=0;
      if(payWith==='coins'){
        const orderDeviceId=validDeviceId(b.deviceId);
        if(!account||!orderDeviceId||orderDeviceId!==account.deviceId)
          return send(req,res,403,{error:'registered device required'});
        ensureAccountFields(account);
        if(!isVerified(account))
          return send(req,res,403,{error:'لازم إثبات رقمك الأول قبل الطلب بالكوينز',code:'phone_not_verified'});
        coinsHeld=Math.ceil(price*20); // 20 كوينز = 1 جنيه
      }
      // idempotency بعد التحقق من الباقة وجهاز/إثبات طلب الكوينز: معرفة الرقم والمفتاح وحدهما
      // لا ترجع طلب كوينز لجهاز غلط. فحص الرصيد بعدها حتى التكرار يرجع الطلب الأصلي لا خطأ رصيد.
      const previousIdem=idempotencyLookup(idemScope,idemKey);
      const orderFingerprint=lookup.carrierKey+':'+lookup.bundle.name+':'+payWith+':'+phone+':'+
        (isCoinGift?'gift:'+String(b.giftName||'').trim().slice(0,80)+':'+String(b.giftMessage||'').trim().slice(0,300):'self');
      if(idempotencyConflict(previousIdem,orderFingerprint))
        return send(req,res,409,{error:'نفس مفتاح الطلب اتستخدم لطلب مختلف',code:'idempotency_conflict'});
      if(previousIdem){
        const previousOrder=db.orders.find(o=>o.id===previousIdem.refId);
        if(previousOrder)return send(req,res,200,{order:publicOrder(previousOrder),duplicate:true});
      }
      if(payWith==='coins'){
        if(coinsHeld<=0||account.coins<coinsHeld)return send(req,res,400,{error:'insufficient coins'});
      }else{
        if(!['vodafone_cash','etisalat_cash','orange_cash','we_pay','instapay','bank_wallet','any_other'].includes(String(b.paymentMethod||'')))
          return send(req,res,400,{error:'اختار وسيلة الدفع',code:'payment_method_required'});
        expireStalePendingCash();
        const ipHash=crypto.createHash('sha256').update(clientIp(req)).digest('hex');
        const pendingForIp=db.orders.filter(o=>o.ipHash===ipHash&&o.status==='pending').length;
        if(pendingCashAbuse(phone,ipHash,validDeviceId(b.deviceId)||'')||pendingForIp>=30)
          return send(req,res,429,{error:'عندك طلبات لسه بتتراجع، كلمنا على واتساب وهنراجعها معاك',code:'too_many_pending_orders'});
      }
      if(payWith==='coins'){
        const pendingForPayer=db.orders.filter(o=>o.status==='pending'&&
          normalizePhone(o.payerPhone||o.accountPhone||o.phone)===payerPhone).length;
        const pendingForRecipient=db.orders.filter(o=>o.phone===phone&&o.status==='pending').length;
        if(pendingForPayer>=10||pendingForRecipient>=10)
          return send(req,res,429,{error:'عندك طلبات لسه بتتراجع، كلمنا على واتساب وهنراجعها معاك',code:'too_many_pending_orders'});
      }
      let coinsHeldPurchased=0,coinsHeldEarned=0;
      if(payWith==='coins'){
        coinsHeldPurchased=Math.min(account.purchasedCoins||0,coinsHeld);
        coinsHeldEarned=coinsHeld-coinsHeldPurchased;
        account.purchasedCoins-=coinsHeldPurchased;
        account.earnedCoins-=coinsHeldEarned;
        account.coins-=coinsHeld;
      }
      const cleanText=(v,max)=>typeof v==='string'?v.trim().slice(0,max):'';
      const o={id:newOrderId(),phone,
        carrier:lookup.carrierKey,carrierKey:lookup.carrierKey,carrierName:lookup.carrierName,
        bundle:String(lookup.bundle.name).slice(0,200),price,payWith,coinsHeld,coinsHeldPurchased,coinsHeldEarned,
        gift:b.gift===true||payerPhone!==phone,
        giftName:(b.gift===true||payerPhone!==phone)?cleanText(b.giftName,80):'',
        giftMessage:(b.gift===true||payerPhone!==phone)?cleanText(b.giftMessage,300):'',
        referralCode:payerPhone===phone&&b.gift!==true?cleanText(b.referralCode,32).toUpperCase():'',
        customerName:cleanText(b.customerName,80),paymentMethod:cleanText(b.paymentMethod,60),
        note:cleanText(b.note,300),payerPhone:payWith==='coins'?payerPhone:'',
        registered:!!account,accountPhone:account?account.phone:'',
        deviceId:validDeviceId(b.deviceId)||'',ipHash:crypto.createHash('sha256').update(clientIp(req)).digest('hex'),
        status:'pending',paymentConfirmationExpiresAt:payWith==='cash'?paymentExpiryFromNow():'',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
      // اسم العميل في الطلب هو اسم المرسل: يتخزن في حسابه هو بس لما
      // الطلب بالكوينز من حسابه، أو كاش لنفس رقمه من نفس جهازه المربوط.
      // الهدية أو الشحن لرقم تاني عمره ما يغير اسم صاحب الرقم التاني.
      if(account&&payWith==='coins')syncAccountName(account,o.customerName);
      else if(account&&!o.gift&&o.deviceId&&account.deviceId===o.deviceId)syncAccountName(account,o.customerName);
      if(payWith==='coins')autoApproveOrder(o,'coins_held','coins');
      db.orders.unshift(o);
      idempotencyRecord(idemScope,idemKey,'order',o.id,phone,orderFingerprint);
      save();notifyTelegramNewOrder(o);
      // تنبيه المالك الفوري للطلب النقدي المعلق بس؛ فشله لا يفشل الطلب.
      notifyOwnerTelegramCashOrder(o,false).catch(()=>false);
      return send(req,res,201,{order:publicOrder(o)});
    }
    if(p==='/api/orders'&&req.method==='GET'){
      if(!(await requireOwner(req,res)))return;
      return send(req,res,200,{orders:db.orders.map(ownerOrderOut)});
    }
    const om=p.match(/^\/api\/orders\/([\w-]+)\/status$/);
    if(om&&req.method==='POST'){
      if(!(await requireOwner(req,res)))return;
      const b=await body(req);
      const o=db.orders.find(x=>x.id===om[1]);
      if(!o)return send(req,res,404,{error:'not found'});
      const next=b.status||o.status;
      if(expireStalePendingCashOrder(o)&&next!=='cancelled')
        return send(req,res,409,{error:'الطلب انتهى بعد 72 ساعة من غير تأكيد دفع واتلغى',code:'order_expired',status:o.status});
      // نفس انتقالات/معالجة زرّي تيليجرام المالك بالظبط (applyOrderStatus).
      const applied=applyOrderStatus(o,next,'panel');
      if(!applied.ok){
        const out={error:applied.error};
        if(applied.code)out.code=applied.code;
        if(applied.balance!==undefined)out.balance=applied.balance;
        if(applied.packCoins!==undefined)out.packCoins=applied.packCoins;
        return send(req,res,applied.status,out);
      }
      save();notifyTelegramNewOrder(o);refreshOwnerAlertMessage(o);notifyPendingOwnerAlerts();
      return send(req,res,200,{order:ownerOrderOut(o)});
    }
    // استبدال الكوينز برصيد: جهاز مسجل + رقم مُثبت + حجز فوري (20 كوينز = 1 جنيه، من 100 كوينز)
    if(p==='/api/redeem'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'redeem',600,60*60*1000)||rateLimitedKey('redeem-phone:'+phone+':'+clientIp(req),60,60*60*1000))
        return send(req,res,429,{error:'too many requests'});
      const a=findAccount(phone);
      const redeemDeviceId=validDeviceId(b.deviceId);
      if(!a||!redeemDeviceId||redeemDeviceId!==a.deviceId)return send(req,res,404,{error:'account not found'});
      ensureAccountFields(a);
      const idemKey=idempotencyKeyOf(req,b);
      if(idemKey===null)return send(req,res,400,{error:'invalid idempotencyKey'});
      const idemScope='redeem:'+a.phone;
      const coins=b.coins;
      const redeemCarrier=resolveCarrierKey(typeof b.carrier==='string'?b.carrier:(typeof b.carrierId==='string'?b.carrierId:''));
      // البصمة تشمل الشركة: نفس المفتاح لشركة تانية تعارض، مش تكرار يرجّع
      // استبدال شركة غير اللي العميل اختارها. البصمة القديمة (من غير شركة)
      // مقبولة لإعادة محاولة اتسجلت قبل التعديل ده بس.
      const redeemFingerprint='redeem:'+String(coins)+':'+(redeemCarrier||'');
      const previousIdem=idempotencyLookup(idemScope,idemKey);
      if(previousIdem&&previousIdem.fingerprint&&previousIdem.fingerprint!==redeemFingerprint&&
         previousIdem.fingerprint!=='redeem:'+String(coins))
        return send(req,res,409,{error:'نفس مفتاح الاستبدال اتستخدم لطلب مختلف',code:'idempotency_conflict'});
      if(previousIdem){
        const previousRedemption=db.redemptions.find(r=>r.id===previousIdem.refId);
        if(previousRedemption)return send(req,res,200,{redemption:publicRedemption(previousRedemption),balance:a.coins,duplicate:true});
      }
      if(!isVerified(a))
        return send(req,res,403,{error:'لازم إثبات رقمك الأول قبل استبدال الكوينز',code:'phone_not_verified'});
      if(!redeemCarrier)return send(req,res,400,{error:'اختار شركة الشحن الصح',code:'carrier_required'});
      if(typeof coins!=='number'||!Number.isInteger(coins)||coins<100||coins>2000||coins%100!==0||(a.earnedCoins||0)<coins)
        return send(req,res,400,{error:'invalid coins'});
      // حد الاستبدال اليومي 100 جنيه (2000 كوينز) شامل المعلق والمعتمد اليوم؛ المرفوض/الملغي لا يُحسب
      const today=cairoDay();
      const redeemedToday=db.redemptions
        .filter(x=>x.phone===a.phone&&x.status!=='rejected'&&x.status!=='cancelled'&&cairoDay(new Date(x.createdAt))===today)
        .reduce((s,x)=>s+(x.coins||0),0);
      if(redeemedToday+coins>2000)
        return send(req,res,409,{error:'daily redemption cap reached',redeemedTodayCoins:redeemedToday});
      // One redemption per day, as the app tells the customer (a
      // cancelled/rejected one does not block a new request).
      const redeemedCountToday=db.redemptions
        .filter(x=>x.phone===a.phone&&x.status!=='rejected'&&x.status!=='cancelled'&&cairoDay(new Date(x.createdAt))===today).length;
      if(redeemedCountToday>=1)
        return send(req,res,409,{error:'انت عملت استبدال النهاردة، الاستبدال مرة واحدة في اليوم، جرّب بكرة',code:'daily_redemption_once'});
      a.coins-=coins;a.earnedCoins-=coins;
      const r={id:newRedemptionId(),phone:a.phone,carrier:redeemCarrier,carrierId:redeemCarrier,coins,egp:coins/20,status:'pending',
        coinsRefunded:false,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};
      autoApproveRedemption(r);
      db.redemptions.unshift(r);
      idempotencyRecord(idemScope,idemKey,'redemption',r.id,a.phone,redeemFingerprint);
      save();notifyTelegramOrder(r,a.phone,true);
      return send(req,res,201,{redemption:publicRedemption(r),balance:a.coins});
    }
    // إلغاء العميل لاستبدال معلق أو معتمد تلقائيًا قبل تنفيذ المالك، من جهازه
    // المسجل: رد الكوينز مرة واحدة. الفحص وتغيير الحالة متزامنان بلا await
    // بينهما، فسباق الإلغاء مع إكمال المالك يكسبه طرف واحد بس.
    if(p==='/api/redemptions/cancel'&&req.method==='POST'){
      const b=await body(req);
      const phone=normalizePhone(b.phone);
      if(rateLimited(req,'redemption-cancel',600,60*60*1000)||rateLimitedKey('redemption-cancel-phone:'+phone+':'+clientIp(req),60,60*60*1000))
        return send(req,res,429,{error:'too many requests'});
      const a=findAccount(phone);
      const id=String(b.id!==undefined?b.id:(b.redemptionId||'')).trim();
      const r=id?db.redemptions.find(x=>x.id===id):null;
      // رد موحّد لأي اختلاف: حساب/جهاز/استبدال غير مطابق لا يكشف شيئًا
      const cancelDeviceId=validDeviceId(b.deviceId);
      if(!a||!cancelDeviceId||cancelDeviceId!==a.deviceId||!r||normalizePhone(r.phone)!==normalizePhone(a.phone))
        return send(req,res,404,{error:'not found'});
      ensureAccountFields(a);
      if(r.status==='cancelled'&&r.coinsRefunded)
        return send(req,res,200,{ok:true,redemption:publicRedemption(r),balance:a.coins,duplicate:true});
      if(r.status!=='pending'&&r.status!=='approved')
        return send(req,res,409,{error:'الاستبدال ده اتنفذ أو اتقفل ومش قابل للإلغاء من التطبيق',code:'redemption_not_cancellable',status:r.status});
      r.status='cancelled';r.updatedAt=new Date().toISOString();
      if(!r.coinsRefunded){refundEarnedCoins(a,r.coins);r.coinsRefunded=true;}
      save();notifyTelegramOrder(r,a.phone,true);
      return send(req,res,200,{ok:true,redemption:publicRedemption(r),balance:a.coins});
    }
    const rm=p.match(/^\/api\/redeem\/([\w-]+)\/status$/);
    if(rm&&req.method==='POST'){
      if(!(await requireOwner(req,res)))return;
      const b=await body(req);
      const r=db.redemptions.find(x=>x.id===rm[1]);
      if(!r)return send(req,res,404,{error:'not found'});
      const was=r.status,next=b.status||r.status;
      if(!['pending','approved','done','rejected','cancelled'].includes(next))
        return send(req,res,400,{error:'invalid status'});
      // المالك يقدر يلغي معتمدًا (approved->cancelled) مع رد الكوينز مرة واحدة، والنهائية مقفولة.
      const allowedR={pending:['pending','approved','done','rejected','cancelled'],
        approved:['approved','done','cancelled'],
        done:['done'],rejected:['rejected'],cancelled:['cancelled']};
      if(!(allowedR[was]||[]).includes(next))return send(req,res,409,{error:'invalid status transition'});
      r.status=next;r.updatedAt=new Date().toISOString();
      if((next==='rejected'||next==='cancelled')&&(was==='pending'||was==='approved')&&!r.coinsRefunded){
        const acc=findAccount(r.phone);
        if(acc){refundEarnedCoins(acc,r.coins);}
        r.coinsRefunded=true;
      }
      save();notifyTelegramOrder(r,r.phone,true);
      const redemptionOut=Object.assign({},r);delete redemptionOut.telegramNotified;
      return send(req,res,200,{redemption:redemptionOut});
    }
    if(p==='/api/redemptions'&&req.method==='GET'){
      if(!(await requireOwner(req,res)))return;
      return send(req,res,200,{redemptions:db.redemptions.map(r=>{const c=Object.assign({},r);c.accountName=registeredNameFor(r.phone);delete c.telegramNotified;return c;})});
    }
    // صفحة رابط الإحالة العام: زر التحميل من إعداد تحديث التطبيق في اللوحة، أو APP_DOWNLOAD_URL احتياطيًا.
    const refMatch=p.match(/^\/ref\/([A-Za-z0-9-]+)$/);
    if(refMatch&&(req.method==='GET'||req.method==='HEAD')){
      if(rateLimited(req,'ref-page',300,60*1000))return send(req,res,429,{error:'too many requests'});
      const code=refMatch[1].toUpperCase();
      const downloadUrl=publicAppUpdate(req).downloadUrl||validHttpsUrl(process.env.APP_DOWNLOAD_URL||'');
      const validDownload=!!downloadUrl;
      const downloadButton=validDownload?'<a class="btn" href="'+escapeHtml(downloadUrl)+'">تحميل تطبيق JO Data</a>':'<p class="note">رابط تحميل التطبيق هيظهر هنا قريبًا.</p>';
      const html='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>JO Data 👑</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(circle at top,#7a0d16,#2b0207 70%);color:#fff;font-family:Arial,sans-serif;padding:20px;box-sizing:border-box}.card{width:min(430px,100%);text-align:center;background:rgba(255,255,255,.08);border:1px solid rgba(255,215,120,.55);border-radius:28px;padding:34px 24px;box-shadow:0 24px 70px rgba(0,0,0,.45)}h1{margin:0 0 8px;color:#ffd778;font-size:42px}p{line-height:1.8;color:#fff4d6}.code{direction:ltr;font-size:28px;font-weight:800;letter-spacing:2px;background:#fff;color:#6d0711;border-radius:16px;padding:14px;margin:20px 0}.btn{display:block;background:linear-gradient(135deg,#ffd778,#c9922e);color:#3a050b;text-decoration:none;font-weight:800;border-radius:16px;padding:16px;margin-top:18px}.note{font-size:14px;opacity:.9}</style></head><body><main class="card"><h1>JO Data 👑</h1><p>أهلًا بيك في JO Data لطلب باقات الإنترنت وكسب الكوينز.</p><p>كود دعوة صاحب الرابط:</p><div class="code">'+escapeHtml(code)+'</div>'+downloadButton+'<p class="note">بعد تثبيت التطبيق وفتحه، استخدم كود الدعوة ده عند التسجيل. مكافأة الدعوة بتظهر معلقة، وبتتفتح بعد إثبات رقمك وإتمام نشاط حقيقي مؤكد أو أول طلب مدفوع مؤكد.</p></main><script>try{localStorage.setItem("joDataReferralCode","'+escapeHtml(code)+'")}catch(e){}</script></body></html>';
      res.writeHead(200,Object.assign({'Content-Type':'text/html; charset=utf-8',
        'Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"},securityHeaders(req)));
      return res.end(req.method==='HEAD'?undefined:html);
    }
    // تنزيل التطبيق من دومين JO Data نفسه باسم واضح jo-data.apk (مش اسم خدمة استضافة).
    // يدعم Range (استئناف التنزيل) عشان اتصال موبايل ضعيف ما يبدأش من الصفر كل مرة.
    if((p==='/download/jo-data.apk'||p==='/jo-data.apk')&&(req.method==='GET'||req.method==='HEAD')){
      if(rateLimited(req,'apk-download',120,60*1000))return send(req,res,429,{error:'too many requests'});
      const apkFile=hostedApkFile();
      if(!apkFile)return send(req,res,404,{error:'not found'});
      let size=0;try{size=fs.statSync(apkFile).size;}catch(e){return send(req,res,404,{error:'not found'});}
      let start=0,end=size-1,partial=false;
      const rangeMatch=/^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range||'').trim());
      if(rangeMatch&&(rangeMatch[1]!==''||rangeMatch[2]!=='')){
        if(rangeMatch[1]===''){ // آخر N بايت
          const suffix=Number(rangeMatch[2]);
          if(suffix>0){start=Math.max(0,size-suffix);partial=true;}
          else{
            res.writeHead(416,Object.assign({'Content-Range':'bytes */'+size},securityHeaders(req)));
            return res.end();
          }
        }else{
          start=Number(rangeMatch[1]);
          end=rangeMatch[2]===''?size-1:Math.min(Number(rangeMatch[2]),size-1);
          if(start<size&&end>=start)partial=true;
          else{
            res.writeHead(416,Object.assign({'Content-Range':'bytes */'+size},securityHeaders(req)));
            return res.end();
          }
        }
      }
      const headers=Object.assign({
        'Content-Type':'application/vnd.android.package-archive',
        'Content-Disposition':'attachment; filename="jo-data.apk"',
        'Accept-Ranges':'bytes',
        'Content-Length':end-start+1,
        'Cache-Control':'public, max-age=300'},securityHeaders(req),{'Cache-Control':'public, max-age=300'});
      if(partial)headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
      res.writeHead(partial?206:200,headers);
      if(req.method==='HEAD')return res.end();
      const stream=fs.createReadStream(apkFile,{start,end});
      stream.on('error',()=>{try{res.destroy();}catch(e){}});
      return stream.pipe(res);
    }
    if(p==='/admin'&&(req.method==='GET'||req.method==='HEAD')){
      if(rateLimited(req,'admin-page',120,60*1000))return send(req,res,429,{error:'too many requests'});
      const adminPaths=[path.join(__dirname,'admin.html'),path.join(__dirname,'public','admin.html')];
      const adminFile=adminPaths.find(f=>fs.existsSync(f));
      if(!adminFile)return send(req,res,404,{error:'admin.html not found'});
      res.writeHead(200,Object.assign({'Content-Type':'text/html; charset=utf-8',
        'Content-Security-Policy':"default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"},securityHeaders(req)));
      return res.end(req.method==='HEAD'?undefined:fs.readFileSync(adminFile));
    }
    return send(req,res,404,{error:'not found'});
  }catch(e){
    if(e&&e.statusCode)return send(req,res,e.statusCode,{error:e.message});
    console.error(e);
    if(!res.headersSent)return send(req,res,500,{error:'internal error'});
    try{res.end();}catch(_){}
  }
});
// طلب HTTP تالف على مستوى البروتوكول: رد 400 وإغلاق، لا وقوع للسيرفر.
server.on('clientError',(err,socket)=>{
  try{socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');}catch(e){}
});
server.headersTimeout=15000;server.requestTimeout=30000;
server.listen(PORT,()=>{console.log('JO Data server on port '+PORT+' (storage: '+storageStatus+')');setupTelegramMenuButton();startAutomaticBackups();
  // طلبات نقدية معلقة لسه ما وصلهاش تنبيه مالك (اتعملت قبل الربط أو فشل إرسالها): محاولة عند التشغيل.
  const t=setTimeout(()=>{try{notifyPendingOwnerAlerts();}catch(e){}},500);if(t.unref)t.unref();});
