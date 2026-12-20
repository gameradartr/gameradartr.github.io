// Ağsız entegrasyon testi. Gerçek anlık kaydı iki turda yeniden oynatır. Diske yayın yazmaz.
import {readFileSync} from 'node:fs';
import {collectTR,historyKey,mergeHistory,sixHours,syncCatalog} from './prices.mjs';
import assert from 'node:assert/strict';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('index.html'),seeds=JSON.parse(html.match(/const seeds=(.*);/)[1]);
const map=JSON.parse(read('mapping.json')),snap=seeds.snapshot;
const extra=structuredClone(map);
extra.games.push(['test123',999999991,'Test <sync>']);
const compiled=syncCatalog(html,extra);
assert.equal(JSON.parse(compiled.match(/const catalogData=(.*);/)[1]).games.at(-1)[2],'Test <sync>');
const script=read('refresh.mjs').replace(/^import .*$/gm,'');
const main=new (async()=>{}).constructor('fetch','readFileSync','writeFileSync','mkdirSync','Date','pause','collectTR','mergeHistory','syncCatalog','process','console',script);
let now=snap.time+sixHours;
const clock=class extends Date{static now(){return now}};
let prev=structuredClone(snap);
prev.offers.push({...seeds.manual.offers[0],checkedAt:seeds.manual.time});
let rejects=0,batches=0;
async function net(u){
 const url=new URL(u);let data={};
 if(url.pathname.includes('GetItems')){
  const query=JSON.parse(url.searchParams.get('input_json'));assert.equal(query.context.country_code,'TR');batches++;
  data={response:{store_items:snap.steam.filter(x=>query.ids.some(y=>y.appid===x.appid))}}
 }else if(url.hostname==='api.egdata.app'){rejects++;return {ok:false,status:401}}
 else if(url.hostname==='api.frankfurter.dev')data=snap.fx;
 else if(url.hostname==='displaycatalog.mp.microsoft.com'){assert.equal(url.searchParams.get('market'),'TR');data={Products:[]}}
 else if(url.hostname==='catalog.gog.com'){assert.equal(url.searchParams.get('countryCode'),'TR');data={products:[]}}
 else if(url.hostname.includes('epicgames.com'))data=snap.weekly;
 return {url:u,ok:true,json:async()=>data,text:async()=>''}
}
async function execute(){
 const out={};await main(net,p=>p==='_prev/fiyatlar.json'?JSON.stringify(prev):read(p),(p,s)=>out[p]=s,()=>{},clock,async()=>{},(f,m)=>collectTR(f,m,now),(h,r)=>mergeHistory(h,r,now),syncCatalog,{env:{}},{log(){},warn(){}});
 assert(out['_site/index.html'].includes('const hasBuildFeed=true;'));return JSON.parse(out['_site/fiyatlar.json'])
}
const source=historyKey(collectTR(snap,map,now).find(x=>x.app===413150&&x.k===1));
for(let j=0;j<2;j++){
 const f=await execute();
 assert.equal(f.steam.length,1015);
 assert.equal(f.offers.find(d=>d.store===25).checkedAt,seeds.manual.time);
 assert.equal(f.history[source].at(-1)[0],now);
 assert.equal(f.history[source].at(-1)[0]-f.history[source].at(-2)[0],sixHours);
 assert(!Object.entries(f.history).some(([k,pts])=>k.includes('|25|')&&pts.some(p=>p[0]===now)));
 prev=f;now+=sixHours
}
assert.equal(rejects,2);assert.equal(batches,2*Math.ceil((map.games.length+map.market.filter(x=>x[2]).length)/50));
console.log('PASS catalog sync, '+batches+' TR batches, two 6h cycles, 401 fallback, no fabricated Epic observations');
