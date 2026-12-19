import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';

const map=JSON.parse(readFileSync('mapping.json','utf8'));
const html=readFileSync('index.html','utf8');
const apps=map.games.map(g=>g[1]);
if(!html.includes('const hasBuildFeed=false;')||new Set(apps).size!==apps.length||apps.length<1000)throw Error('Katalog eksik');
const f={country:'TR',time:Date.now(),steam:[],offers:[],xbox:[]};
const norm=s=>String(s||'').replace(/[™®©]/g,'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
const ids=new Map(map.games.map(([,app,title])=>[norm(title),app]));
const seen=new Set();
function add(app,store,value,regular,currency,url,checkedAt=null){
 const k=app+'-'+store;
 if(!apps.includes(app)||seen.has(k)||!Number.isFinite(value)||value<0||!['TRY','USD','EUR'].includes(currency)||!url.startsWith('https://'))return;
 seen.add(k);const row={app,store,value,regular:Number.isFinite(regular)&&regular>=value?regular:value,currency,url,country:'TR'};if(Number.isSafeInteger(checkedAt)&&checkedAt>0)row.checkedAt=checkedAt;f.offers.push(row)
}
async function request(url,type='json',extraHeaders={}){
 const r=await fetch(url,{signal:AbortSignal.timeout(14000),headers:{'Accept-Language':'tr-TR,tr;q=0.9,en;q=0.8',...extraHeaders}});
 if(!r.ok){
  const err=Error('HTTP '+r.status);
  err.status=r.status;
  throw err;
 }
 if(r.redirected&&new URL(r.url).hostname!==new URL(url).hostname)throw Error('Beklenmeyen yönlendirme');
 if(type==='text')return {text:await r.text(),url:r.url||url};
 return r.json()
}
async function attempt(label,fn){
 try {return await fn()}catch(e){console.warn(label,String(e.message).slice(0,90));return null}
}
async function steam(){
 for(let i=0;i<apps.length;i+=50){
  const batch=apps.slice(i,i+50);
  const input={ids:batch.map(appid=>({appid})),context:{language:'english',country_code:'TR',steam_realm:1},data_request:{include_assets:true,include_reviews:true}};
  const res=await attempt('Steam '+i,()=>request('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json='+encodeURIComponent(JSON.stringify(input))));
  if(!res)break;
  for(const v of res.response?.store_items||[]){
   if(v.success!==1||!batch.includes(Number(v.appid||v.id)))continue;
   const {id,appid,assets,best_purchase_option,is_free,reviews,success}=v;
   f.steam.push({id,appid,assets,best_purchase_option,is_free,reviews,success});
  }
  await pause(1250)
 }
}
async function xbox(){
 const codes=[...new Set(map.xbox.map(x=>x[1].split('/')[1].toUpperCase()))];
 const data=await request('https://displaycatalog.mp.microsoft.com/v7.0/products?market=TR&languages=tr-tr&bigIds='+codes.join(','));
 for(const row of data.Products||[]){
  if(!codes.includes(row.ProductId))continue;
  const prices=(row.DisplaySkuAvailabilities||[]).filter(s=>!s.Sku?.Properties?.IsTrial).flatMap(s=>s.Availabilities||[]).filter(a=>a.Actions?.includes('Purchase')&&(!a.Conditions?.EndDate||Date.parse(a.Conditions.EndDate)>f.time)&&(!a.Conditions?.StartDate||Date.parse(a.Conditions.StartDate)<=f.time)&&!a.Conditions?.ClientConditions?.AllowedSubscriptions?.length).map(a=>a.OrderManagementData?.Price).filter(p=>p?.CurrencyCode==='TRY'&&p.ListPrice>0&&p.MSRP>=p.ListPrice);
  const p=prices.sort((a,b)=>a.ListPrice-b.ListPrice)[0];
  if(p)f.xbox.push([row.ProductId,p.ListPrice,p.MSRP])
 }
}
function gogRows(data){
 for(const g of data.products||[]){
  const app=ids.get(norm(g.title)),p=g.price;
  if(!app||!/^[\w-]+$/.test(g.slug)||!p?.finalMoney||p.finalMoney.currency!=='USD')continue;
  const money=x=>x!=null&&/^\d+(\.\d+)?$/.test(String(x))?Number(x):NaN;
  add(app,7,money(p.finalMoney.amount),money(p.baseMoney?.amount),'USD','https://www.gog.com/en/game/'+g.slug)
 }
}
async function gog(){
 const base='https://catalog.gog.com/v1/catalog?countryCode=TR&currencyCode=USD&locale=en-US&order=desc:trending&limit=48&';
 let count=0;
 const queries=['Stardew Valley','Undertale','Slime Rancher','A Short Hike','Vampire Survivors','DAVE THE DIVER','Machinarium','Overcooked','Hollow Knight','Celeste','Roboquest','Core Keeper','Frostpunk 2','Hades','The Longest Journey','Duskers','Into the Breach','Star Wars','Trine','Terraria','Balatro','Disco Elysium','Dead Cells','Cuphead','Blasphemous','TUNIC','Limbo','INSIDE','The Alters','Slay the Spire','Ori and the Blind Forest','Horizon Zero Dawn','Hotline Miami','Spiritfarer','Broforce','Firewatch','Noita','RimWorld','Factorio','Papers, Please','Cuphead'];
 for(const q of [...Array.from({length:12},(_,i)=>'page='+(i+1)),...new Set(queries.map(x=>'query='+encodeURIComponent(x)))]){
  const res=await attempt('GOG',()=>request(base+q));
  if(!res?.products)break;
  gogRows(res);count+=res.products.length;await pause(1250)
 }
 console.log('GOG Türkiye ürün sayısı',count)
}
const clean=s=>s.replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&nbsp;|&#160;|\s+/g,' ').trim();
async function ubi(){
 const r=await request('https://store.ubisoft.com/tr/games','text');
 if(!r.url.startsWith('https://store.ubisoft.com/tr/'))return;
 for(const tile of r.text.split(/<div\s+class=["']card-details(?:\s[^"']*)?["']/i)){
  const t=clean(tile).slice(0,560);
  if(!/Standard Edition/i.test(t))continue;
  const row=map.ubi.find(x=>tile.includes(x[2].split('/')[1]+'.html'));
  if(!row||!norm(t).includes(norm(row[1])))continue;
  const p=[...t.matchAll(/\bTL\s*([\d,]+\.\d{2})/g)].map(m=>Number(m[1].replaceAll(',','')));
  if(p[0]>0)add(row[0],13,p[0],p[1],'TRY','https://store.ubisoft.com/tr/'+row[2]+'.html')
 }
}
async function ea(){
 for(const [app,name,link,free] of map.ea){
  const r=await attempt('EA '+app,()=>request(link,'text'));
  if(!r||!new URL(r.url).pathname.startsWith('/tr/'))continue;
  const t=clean(r.text);
  if(!norm(t).includes(norm(name)))continue;
  if(free&&/oynamas[ıi]\s*ücretsiz/i.test(t))add(app,8,0,0,'TRY',link);
  if(!free){
   const offers=[...r.text.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
   for(let [,src] of offers){
    let obj;try{obj=JSON.parse(src)}catch{continue}
    for(const game of [obj].flatMap(o=>o?.['@graph']||o||[]).flat()){
     if(!game||norm(game.name)!==norm(name))continue;
     for(const p of [game.offers||[]].flat()){
      const cc=p.eligibleRegion?.name||p.eligibleRegion||p.areaServed;
      if(p.priceCurrency!=='TRY'&&!['TR','Turkey','Türkiye'].includes(cc))continue;
      if(+p.price>0&&(!p.url||/^https:\/\/(www\.)?ea.com\//.test(p.url)))add(app,8,+p.price,+p.price,p.priceCurrency,link)
     }
    }
   }
  }
  await pause(1100)
 }
}
let epicFailed=false;
async function epic(){
 const batch=['Hades','Stray','DAVE THE DIVER','Hello Neighbor','Hades II','Split Fiction','Hogwarts Legacy','Slime Rancher','EA SPORTS FC 27','EA SPORTS FC 26','ARC Raiders','A Short Hike','Star Wars Outlaws','Far Cry 6','The Sims 4','Apex Legends','For Honor','Anno 1800','Anno 117: Pax Romana','Kernel Hearts','COCOON',"Marvel’s Spider-Man Remastered","Marvel’s Spider-Man 2","Avatar: Frontiers of Pandora","Assassin's Creed Valhalla","Assassin's Creed Shadows","Assassin's Creed Odyssey","Assassin's Creed Mirage","Sonic Racing: CrossWorlds"];
 for(const title of batch){
  const q=new URLSearchParams({country:'TR',locale:'en-US',title,offerType:'BASE_GAME',limit:'8',facets:'none'});
  let res=null;
  try{
   res=await request('https://api.egdata.app/v1/search?'+q);
  }catch(e){
   epicFailed=true;
   console.warn(`Epic Türkiye [${title}]`,String(e.message).slice(0,90));
   if(e.status===401||e.status===403){
    console.warn('Epic Türkiye yetki hatası (401/403); kalan sorgular atlanıyor.');
    break;
   }
   await pause(1400);continue;
  }
  if(!Array.isArray(res?.data)){epicFailed=true;await pause(1400);continue}
  for(const o of res.data){
   const app=ids.get(norm(o.title)),p=o.price?.price||o.price?.totalPrice||o.price;
   if(!app||norm(o.title)!==norm(title)||p?.currencyCode!=='TRY'||p.discountPrice==null||o.offerType&&o.offerType!=='BASE_GAME')continue;
   const slug=o.offerMappings?.[0]?.pageSlug||o.productSlug||map.epic.find(v=>v[0]===app)?.[1];
   if(slug&&/^[a-z0-9_-]+(\/home)?$/i.test(slug))add(app,25,p.discountPrice/100,p.originalPrice/100,'TRY','https://store.epicgames.com/tr/p/'+slug)
  }
  await pause(1400)
 }
}
await Promise.all([
 ...[steam,xbox,gog,ubi,ea,epic].map(fn=>attempt(fn.name,fn)),
 attempt('Steam dünya',async()=>{f.global=(await request('https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/')).response?.ranks}),
 attempt('Epic haftalık',async()=>{f.weekly=await request('https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=tr&country=TR&allowCountries=TR')}),
 attempt('Kur',async()=>{const r=await request('https://api.frankfurter.dev/v1/latest?base=USD&symbols=TRY,EUR');if(r.rates?.TRY>0)f.fx=r})
]);
if(epicFailed||f.offers.filter(x=>x.store===25).length===0){
 let restored=0,foundFile=false;
 for(const prevPath of ['_prev/fiyatlar.json','_site/fiyatlar.json']){
  try{
   const prev=JSON.parse(readFileSync(prevPath,'utf8'));
   foundFile=true;
   const prevEpic=(prev.offers||[]).filter(o=>o.store===25);
   const before=f.offers.filter(x=>x.store===25).length;
   for(const o of prevEpic){
    const ts=Number.isSafeInteger(o.checkedAt)&&o.checkedAt>0?o.checkedAt:(Number.isSafeInteger(prev.time)&&prev.time>0?prev.time:null);
    if(ts===null)continue;
    add(o.app,o.store,o.value,o.regular,o.currency,o.url,ts);
   }
   restored=f.offers.filter(x=>x.store===25).length-before;
   if(restored>0){
    console.warn(`Epic Türkiye eksik/hatalı; ${prevPath} içinden ${restored} eski kayıt kendi tarihiyle korundu.`);
    break;
   }
  }catch{}
 }
 if(!foundFile)console.warn('Epic Türkiye 0/eksik döndü; fallback dosyası (_prev/fiyatlar.json veya _site/fiyatlar.json) bulunamadı.');
 else if(restored===0)console.warn('Epic Türkiye 0/eksik döndü; fallback dosyasında eklenecek geçerli tarihli store:25 kaydı yok.');
}
console.log('TR',JSON.stringify({steam:f.steam.length,xbox:f.xbox.length,epic:f.offers.filter(x=>x.store===25).length,ea:f.offers.filter(x=>x.store===8).length,gog:f.offers.filter(x=>x.store===7).length,ubisoft:f.offers.filter(x=>x.store===13).length,weekly:!!f.weekly,world:f.global?.length}));
if(f.steam.length<500)throw Error('Steam Türkiye kayıtları yetersiz, mevcut yayın korunuyor.');
mkdirSync('_site',{recursive:true});
writeFileSync('_site/index.html',html.replace('const hasBuildFeed=false;','const hasBuildFeed=true;'));
writeFileSync('_site/fiyatlar.json',JSON.stringify(f));
