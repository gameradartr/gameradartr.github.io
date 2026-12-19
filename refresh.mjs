
async function data(url,init={}){
const r=await fetch(url,{...init,signal:AbortSignal.timeout(8000),redirect:"error"});
if(!r.ok)throw Error('upstream');return await r.json()}
function result(store,value,currency,cut,url){
if(value==null||value===''||!isFinite(+value)||+value<0||!['USD','TRY','EUR'].includes(currency)||!/^https:\/\//.test(url))return null;
return {store,value:+value,currency,cut:Math.max(0,Math.min(100,Math.round(+cut||0))),url}}
const fold=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
async function gog(name){
let a=await data('https://catalog.gog.com/v1/catalog?limit=10&order=desc:trending&countryCode=TR&currencyCode=USD&locale=en-US&query='+encodeURIComponent(name));
let g=a.products.find(x=>fold(x.title)===fold(name));let p=g?.price;if(!p||!g.slug)return null;
let v=p.finalMoney?.amount,b=p.baseMoney?.amount;
return result('GOG',v,p.finalMoney?.currency||'USD',b?100*(1-v/b):0,'https://www.gog.com/en/game/'+encodeURIComponent(g.slug))}
async function epic(name){
let q='{Catalog{searchStore(country:"TR",allowCountries:"TR",locale:"en-US",keywords:'+JSON.stringify(name)+',count:10,start:0){elements{title productSlug price(country:"TR"){totalPrice{discountPrice originalPrice currencyCode}}}}}}';
let a=await data('https://graphql.epicgames.com/graphql?query='+encodeURIComponent(q));
let g=a.data.Catalog.searchStore.elements.find(x=>fold(x.title)===fold(name));let p=g?.price?.totalPrice;if(p?.discountPrice==null||!g.productSlug)return null;
return result('Epic Games',p.discountPrice/100,p.currencyCode,p.originalPrice?100*(1-p.discountPrice/p.originalPrice):0,'https://store.epicgames.com/tr/p/'+g.productSlug)}
const psPaths={"145915":"product/EP3746-CUSA09415_00-CB00000000000084","147951":"product/EP2149-CUSA11650_00-SLIMERANCHER0001","150036":"product/EP2319-CUSA26625_00-2010147637670638","196149":"product/EP4484-PPSA03711_00-3235764131417729","203652":"product/EP7121-CUSA30277_00-5827505197976897","219457":"product/EP6719-PPSA21396_00-ROBOQUEST0000000","233499":"product/EP0748-PPSA07959_00-TETRISEFFECT0001","238605":"product/EB0324-PPSA21703_00-0027916840515656","241552":"product/EP2520-PPSA19417_00-0407635045707470","249933":"product/EP2333-PPSA08766_00-COCOONSIEE000000","249998":"product/EP1018-PPSA01603_00-HOGWARTSLEGACY01","251191":"product/EP0102-PPSA02633_00-SF600000STANDARD","252614":"product/EP8427-PPSA19116_00-0825962525120148","263372":"product/EP9000-PPSA01474_00-RATCHETCLANKRIFT","266410":"product/EP0001-PPSA10528_00-MEMSTDED00000000","285827":"product/EP4484-PPSA36082_00-0912328937643383","291560":"product/EP0177-PPSA19769_00-TWOPOINTMUSEUM00","295865":"concept/10005449","297214":"product/EP7579-PPSA17599_00-EXP33000000PS5EU","trstray":"concept/10001114","trspider2":"product/EP9000-PPSA08338_00-MARVELSPIDERMAN2/","trspider":"product/EP9000-PPSA01468_00-MARVELSSPIDERMAN","trfc":"concept/10017332/","trsonic":"product/JP0177-PPSA08804_00-SONICRACINGCW000","trhello":"concept/231096"};
async function psTurkey(id){
const path=psPaths[id];
if(!path||!Object.hasOwn(psPaths,id))return null;
const res=await fetch('https://store.playstation.com/tr-tr/'+path,{signal:AbortSignal.timeout(8000)});
if(!res.ok)return null;
const html=await res.text();
const amount=type=>{
const pattern=new RegExp('<[^>]*data-qa="(?:mfeCtaMain|mfeCtaMain#offer[0-9]+)#'+type+'"[^>]*>([^<]{1,60})<','gi');
for(const m of html.matchAll(pattern)){let raw=m[1].replace(/&nbsp;|&#160;/gi,' ').trim();
if(!/^[0-9.]+,\d\d\s*(TL|₺)$/.test(raw))continue;
return Number.parseFloat(raw.replaceAll('.','').replace(',','.'))}return null};
const price=amount('finalPrice');if(!price)return null;
return {price,regular:amount('originalPrice')||price}}
async function steamBatch(ids){
const input={ids:ids.split(',').map(appid=>({appid:Number(appid)})),context:{language:'english',country_code:'TR',steam_realm:1},data_request:{include_assets:true,include_reviews:true}};
return data('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json='+encodeURIComponent(JSON.stringify(input)))}

const globalURL="https://api.steampowered.com/ISteamChartsService/GetMostPlayedGames/v1/";

const weeklyURL="https://store-site-backend-static.ak.epicgames.com/freeGamesPromotions?locale=tr&country=TR&allowCountries=TR";

const xboxURL="https://displaycatalog.mp.microsoft.com/v7.0/products?market=TR&languages=tr-tr&bigIds=9N046HWGQ4J2,9MWR1NC6VQ6L,9NK78DF207SD,9PPBVK3TK83M,9PD5BM2Z8C4L,9PCR3Z2MSM4T,9PFRTPRQ569Q,9PJGGX9XJXPB,C2NC88M7NWZ1,C3D891Z6TNQM,C0W6P6N2Q4QF,9P7W9JLMHL04,9N0KN24FWP6B,9N3FPS4LDHCR,9MT5NJ5W7B8Z,9NM79B7N9JM6,9PC1ZMD65L0T,9PDCBPJ8C47K,9NJCVSSSX3R9,9N7ZCLLR01B3,9NFHRF1M4W3Z,9PPT8K6GQHRZ,9NDF1F263RZ4,9NNFX161JGRJ,9NMPDQ2NRX34,9NJZSFP2ZNVK,C0G1L18DT97K";
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {setTimeout as wait} from 'node:timers/promises';
const map=JSON.parse(readFileSync('mapping.json','utf8'));
const f={time:Date.now(),steam:[],ps:{},regional:{},us:{}};
const page=readFileSync('index.html','utf8');
if(!page.includes('const hasBuildFeed=false;')||new Set(map.apps).size!==1000)throw Error('Katalog eksik');
async function attempt(task,label){
 try{return await task()}catch{console.warn('Veri alınamadı',label);return null}
}
async function catalogue(){
 for(let i=0;i<map.apps.length;i+=50){
  const batch=map.apps.slice(i,i+50);
  const res=await attempt(()=>steamBatch(batch.join(',')),'Steam '+i);
  const rows=res?.response?.store_items||[];
  for(const item of rows){
   if(item.success!==1||!batch.includes(Number(item.appid||item.id)))continue;
   const {appid,id,assets,best_purchase_option,is_free,success,reviews}=item;
   f.steam.push({appid,id,assets,best_purchase_option,is_free,success,reviews});
  }
  if(!res)break;
  await wait(1200)
 }
}
async function regional(){
 for(const [app,title] of map.featured){
  const rows=await Promise.all([attempt(()=>gog(title),'GOG'),attempt(()=>epic(title),'Epic')]);
  if(rows.some(Boolean))f.regional[app]=rows.filter(Boolean);
  await wait(1500)
 }
}
async function playstation(){
 for(const id of Object.keys(psPaths)){
  let p=await attempt(()=>psTurkey(id),'PlayStation');
  if(p)f.ps[id]=p;
  await wait(1400)
 }
}
async function us(){
 for(let i=0;i<map.seed.length;i+=25){
  const batch=map.seed.slice(i,i+25);
  let res=await attempt(()=>data('https://www.cheapshark.com/api/1.0/games?ids='+batch.map(x=>x[0]).join(',')),'CheapShark');
  if(!res)break;
  for(let [id,app] of batch)if(+res[id]?.info?.steamAppID===app&&res[id].deals?.length)f.us[id]=res[id];
  await wait(3000)
 }
}
await Promise.all([
 catalogue(),playstation(),regional(),us(),
 attempt(async()=>{const v=await data(globalURL);if(v.response?.ranks?.length)f.global=v.response.ranks},'Steam dünya listesi'),
 attempt(async()=>{const v=await data(weeklyURL);if(v.data?.Catalog?.searchStore?.elements?.length)f.weekly=v},'Epic promosyon'),
 attempt(async()=>{const v=await data(xboxURL);if(v.Products?.length)f.xbox={Products:v.Products.map(({ProductId,DisplaySkuAvailabilities})=>({ProductId,DisplaySkuAvailabilities}))}},'Xbox')
]);
const counts=Object.fromEntries(Object.entries(f).filter(([k])=>k!=='time').map(([k,v])=>[k,Object.keys(v).length]));
console.log(counts);
if(process.env.GITHUB_EVENT_NAME==='schedule'&&f.steam.length<500&&!f.weekly)throw Error('Önceki yayını korumak için yetersiz veriyle güncelleme yapılmadı.');
mkdirSync('_site',{recursive:true});
writeFileSync('_site/index.html',page.replace('const hasBuildFeed=false;','const hasBuildFeed=true;'));
writeFileSync('_site/fiyatlar.json',JSON.stringify(f));
