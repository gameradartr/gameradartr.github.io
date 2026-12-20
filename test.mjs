import vm from 'node:vm';import fs from 'node:fs';import assert from 'node:assert/strict';
import {collectTR,mergeHistory,historyKey,sixHours} from './prices.mjs';
const read=p=>fs.readFileSync(new URL(p,import.meta.url),'utf8');
const html=read('index.html'),s=html.split('<script>')[1].split('</script>')[0];
const map=JSON.parse(read('mapping.json')),records=JSON.parse(read('previous.json')),manual=JSON.parse(read('checked.json'))[0];
const cron=read('.github/workflows/pages.yml');
assert.match(cron,/cron: '17 \*\/6 \* \* \*'/);assert.match(cron,/runs-on: ubuntu-latest/);
let time=Date.parse('2026-12-20T10:00:00+03:00');
const fakeClock=class extends Date{static now(){return time}};
const nodes={},node=id=>nodes[id]??={value:'',classList:{toggle(){}},addEventListener(){},showModal(){this.open=true},close(){this.open=false},focus(){}};
let memory={},listeners={};
function launch(){
 const ctx=vm.createContext({Date:fakeClock,document:{getElementById:node,querySelectorAll:()=>[],addEventListener(k,fn){listeners[k]=fn}},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>memory[k]??null,setItem:(k,v)=>memory[k]=v},setTimeout(){},clearTimeout(){},setInterval(){},console,URL,AbortSignal,fetch:async()=>{throw Error('offline')}});
 const run=t=>vm.runInContext(t,ctx);run(s);return run
}
const click=dataset=>listeners.click({target:{closest:()=>({dataset})}});
const send=amount=>{node('limit').value=amount;node('watch').onsubmit({preventDefault(){}})};
try{
 const old=collectTR(records,map,time);assert.equal(old.length,2);assert.throws(()=>collectTR({...records,country:'US'},map));assert.throws(()=>collectTR({...records,time:time+1},map,time));
 for(const changes of [{country:'US'},{store:5},{device:'Xbox'},{currency:'USD'},{value:null},{value:-1},{value:0},{url:'https://store.epicgames.com/en-US/p/hades'},{edition:'deluxe'},{subscription:true},{trial:true},{bundle:true}]){
  assert.equal(collectTR({...manual,offers:[{...manual.offers[0],...changes}]},map,time).length,0)
 }
 const sample=structuredClone(records);sample.xbox=[];
 for(const x of [{purchase_option_name:'Stardew Valley Deluxe'},{bundleid:1},{included_game_count:2},{final_price_in_cents:null},{formatted_final_price:'€3.59'},{is_subscription:true}]){
 let f=structuredClone(sample);Object.assign(f.steam[0].best_purchase_option,x);assert.equal(collectTR(f,map,time).length,0)
 }
 assert.equal(collectTR({...sample,fx:null},map,time).length,0);
 const history=mergeHistory({},[...old,...old],time);assert.equal(history[historyKey(old[0])].length,1);
 assert.equal(Object.keys(mergeHistory(history,[],time+31*86400000)).length,0);
 console.log('PASS cron, invalid markets/stores, device, currency, time, editions, expiry, archive');
 let run=launch();
 const oldTime=time;time=Date.parse('2026-12-20T15:05:00+03:00');run('installEpic()');click({catalog400:'1'});assert.equal(run('list().length'),400);
assert(run('list().filter(([g,d])=>d).length')>310);assert.equal(run('list().filter(([g,d])=>g.epic.pending&&!d).length'),56);
assert(run('list().every(([g,d])=>!d||[1,7,8,13,25,99].includes(d.k)&&d.region==="TR"&&d.device==="PC")'));
assert(run('list().filter(([g,d])=>d?.p===0).length')>75);
run('for(let [g] of list()){detail(g);if(offersFor(g,"Xbox").length)throw Error(g.id)}');
assert.equal(run('Object.keys(marketArt).length'),355);assert(run('epicExtra.filter(x=>offersFor(db.get("egs_"+x.slug)).length>1).length')>100);assert.equal(run('marketRows(epicExtra,marketFX).length'),183);assert.equal(run('epicExtra.filter(x=>marketRows([x],marketFX).length).length'),144);assert.equal(run('epicExtra.filter(x=>!x.pending&&x.price!=null).length'),341);assert(run('epicExtra.every(x=>offersFor(db.get("egs_"+x.slug),"Xbox").length===0)'));assert(run('epicExtra.every(x=>offersFor(db.get("egs_"+x.slug)).every((r,i,rs)=>!i||r.tl>=rs[i-1].tl))'));time+=sixHours;assert(run('epicExtra.every(x=>!offersFor(db.get("egs_"+x.slug)).length)'));time=oldTime;click({nav:'home'});console.log('PASS Epic 400');const search=q=>{node('q').value=q;node('q').oninput()};
 assert.equal(run('new Set(home).size'),run('home.length'));console.log('catalog',run('home.length'));
 for(const k of [1,8,25,99,13,7]){
  click({store:String(k)});const count=run('list().length');assert(count>0);assert(run('list().every(([g,d])=>d.k===store&&d.device===device)'));console.log(k,count)
 }
 click({nav:'home'});search('rDr 2');assert.equal(run('list().length'),1);click({open:'s1174180'});
 assert.match(node('modal').innerHTML,/574,75 TRY/);assert.match(node('modal').innerHTML,/14,99 USD/);assert.equal(run('offersFor(db.get("s1174180"))[0].k'),25);assert.doesNotMatch(node('modal').innerHTML,/en-US|ABD|19,99 USD/);assert.match(node('modal').innerHTML,/class="trend"/);click({open:'s1222140'});assert.match(node('modal').innerHTML,/yeterli fiyat geçmişi yok/);
 search('Dota 2');click({open:'s570'});assert.match(node('modal').innerHTML,/Ücretsiz/);assert.doesNotMatch(node('modal').innerHTML,/Yenilenemedi/);
 search('Stardew');click({open:'150036'});assert.equal(run('offersFor(db.get("150036"))[0].tl'),50.14);assert.match(node('modal').innerHTML,/3,59 USD/);assert.match(node('modal').innerHTML,/class="trend"/);assert.doesNotMatch(node('modal').innerHTML,/39,00 TRY/);
 click({kind:'Xbox'});assert.match(node('modal').innerHTML,/39,00 TRY/);assert.doesNotMatch(node('modal').innerHTML,/3,59 USD/);click({kind:'PC'});
 click({nav:'sale'});assert(run('list().every(([g,d])=>d.cut>0)'));click({nav:'home'});
 click({open:'150036'});send('-1');assert.equal(run('fav.length'),0);send('45,50');assert.equal(run('fav.length'),1);
 assert.equal(run('checkTargets().length'),0);run=launch();click({nav:'fav'});assert.equal(run('list().length'),1);
 assert.match(node('grid').innerHTML,/45,50/);click({device:'Xbox'});assert.equal(run('list()[0][1].tl'),39);
 assert.equal(run('checkTargets().length'),0);
 run('applyFeed({time:Date.now(),country:"TR",steam:[],xbox:[["9MWR1NC6VQ6L",45,50.14]]})');
 assert.equal(run('checkTargets().length'),1);assert.match(node('hits').innerHTML,/Hedefe düştü/);
 time+=sixHours;assert.equal(run('checkTargets().length'),0);assert.equal(run('offersFor(db.get("150036"),"PC").length'),0);
 click({fav:'150036'});assert.equal(run('Object.keys(targets).length+fav.length'),0);
 time=Date.parse('2026-12-20T19:01:00+03:00');assert.equal(run('activePromos().length'),0);
 console.log('PASS search, TR prices, PC/Xbox separation, graph, sales, local storage, alert, 6h and weekly expiry');
 run('go("home");for(const id of home){const g=db.get(id);detail(g);if(!rowsFor(g,"PC").every(d=>storeOrder.includes(d.k)&&d.region==="TR"&&Number.isFinite(d.tl)))throw Error(id)}');
 console.log('PASS full catalog detail render');
 time=1797768317483;run=launch();
 for(const [id,title,slug,p,r,cut] of [['s1222140','Detroit: Become Human','detroit-become-human',28.4,142,80],['s960990','Beyond: Two Souls','beyond-two-souls',7,70,90]]){
  search(title);assert.equal(run('list().length'),1);click({open:id});
  const game='db.get('+JSON.stringify(id)+')';
  const rows=run('offersFor('+game+',"PC")');
  assert.deepEqual(Array.from(rows,d=>d.k),[25,1]);
  const offer=rows[0];assert.equal(offer.region,'TR');assert.equal(offer.currency,'TRY');
  assert.equal(offer.tl,p);assert.equal(offer.r,r);assert.equal(offer.cut,cut);
  assert.equal(offer.end,Date.parse('2027-01-07T16:00Z'));
  assert.equal(offer.url,'https://store.epicgames.com/tr/p/'+slug);
  assert(node('modal').innerHTML.includes(offer.url));assert(node('modal').innerHTML.includes(rows[1].url));
  assert.equal(run('offersFor('+game+',"Xbox").length'),0);
  const before=time;time=offer.at+sixHours;assert.equal(run('offersFor('+game+',"PC").length'),0);time=before;
 }
 console.log('PASS Detroit and Beyond TR Steam + Epic, matching PC editions, expiry and sale prices');

 time=1797769851481;run=launch();click({nav:'home'});search('battlefield');
 assert.equal(run('list().length'),8);
 assert.equal(run('new Set(home).size'),run('home.length'));
 const expected=new Map([['s1238820',null],['s1238860',74.99],['s1238810',24.99],['s1238880',74.99],['s1517290',29.99],['s3028330',0],['egs_battlefield-1-124758',74.99],['egs_battlefield-6',649.99]]);
 for(const [id,epic] of expected){
  const g='db.get('+JSON.stringify(id)+')';
  const rows=run('offersFor('+g+',"PC")');assert.equal(rows.length,epic===null?1:2,id);
  assert(rows.some(x=>x.k===1&&x.currency==='USD'&&x.region==='TR'));
  if(epic!==null)assert(rows.some(x=>x.k===25&&x.currency==='TRY'&&x.tl===epic),id);
  assert.equal(run('offersFor('+g+',"Xbox").length'),0);
  click({open:id});assert(node('modal').innerHTML.includes('src="data:image/'),id);
  if(id==='s1238880')assert(run('art('+g+').includes("marketWide")'));
  assert(rows.every(x=>node('modal').innerHTML.includes(x.url.replaceAll('&','&amp;'))),id);
 }
 for(const id of ['s1222140','s960990']){
  click({open:id});assert(node('modal').innerHTML.includes('src="data:image/jpeg;base64,'),id);
 }
 assert.equal(run(`new Set([...db.values()].filter(g=>/battlefield|detroit: become|beyond: two/i.test(g.name)).map(g=>art(g).split('src="')[1]?.split('"')[0])).size`),10);
 console.log('PASS 8 Battlefield games, 15 PC offers and 10 unique embedded covers');
}catch(e){console.error(e.message.slice(0,180),e.stack.split('\n').filter(l=>l.length<170).slice(-10));process.exitCode=1}
