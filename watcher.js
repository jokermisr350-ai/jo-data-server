// مراقب صفحات الشركات: ينبّه عند أي تغيير في صفحات الباقات/العروض الرسمية
// لتحديث الكتالوج من لوحة التحكم، فيصل التحديث لكل العملاء تلقائيًا خلال دقيقة.
// ملحوظة بصراحة: المراقب يكتشف التغيير وينبّه، ولا يستخرج الأسعار تلقائيًا؛
// التحديث نفسه يتم من لوحة /admin حتى لا تصل أكواد أو أسعار خاطئة للعملاء.
const https=require('https'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const PAGES=[
 {carrier:'WE',url:'https://te.eg/en/w/super-kix-37'},
 // أضف هنا روابط صفحات الباقات/العروض الرسمية لباقي الشركات عند توفرها
];
const STATE=path.join(__dirname,'watcher-state.json');
let state={};try{state=JSON.parse(fs.readFileSync(STATE,'utf8'));}catch(e){}
function fetchPage(url){return new Promise(resolve=>{
  https.get(url,{headers:{'User-Agent':'Mozilla/5.0'}},res=>{let d='';res.on('data',c=>d+=c);res.on('end',()=>resolve(d));})
  .on('error',()=>resolve(null));});}
async function check(){
  for(const pg of PAGES){
    const html=await fetchPage(pg.url);if(!html)continue;
    const hash=crypto.createHash('sha256').update(html).digest('hex');
    if(state[pg.url]&&state[pg.url]!==hash)
      console.log(new Date().toISOString(),'⚠️ تغيّرت صفحة',pg.carrier,pg.url,'— راجعها وحدّث الكتالوج من /admin');
    state[pg.url]=hash;
  }
  fs.writeFileSync(STATE,JSON.stringify(state,null,2));
}
check();setInterval(check,60*60*1000); // فحص كل ساعة
console.log('JO Data watcher يعمل: فحص صفحات الشركات كل ساعة');
