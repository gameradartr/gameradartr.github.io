// Tek veri sözleşmesi. Tarayıcı ve GitHub Actions aynı kuralları çalıştırır.
export const sixHours=21600000;
export const slugify=s=>String(s||'').replace(/[™®©]/g,'').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
export const baseName=s=>slugify(s).replace(/(standardedition|standard|basegame)$/,'');
export const ambiguous=s=>/\b(deluxe|ultimate edition|goty|season pass|bundle|dlc|starter pack|demo|trial|soundtrack|collection|complete edition|upgrade|gold edition|early access pack)\b/i.test(s);
export function collectTR(f,map,now=Date.now()){
 if(f?.country!=='TR'||!Number.isSafeInteger(f.time)||f.time<=0||f.time>now||!Array.isArray(f.steam))throw Error('Geçersiz Türkiye kaydı');
 const games=new Map(map.games.map(([id,a,n])=>[a,{id,n}]));
 const ids=new Map(map.games.map(([id,a])=>[id,a]));
 for(const [id,n,steam] of map.market||[]){games.set(id,{id,n});if(steam)games.set(steam,{id,n})}
 const records=new Map();
 const rate=f.fx?.base==='USD'&&Number.isFinite(f.fx.rates?.TRY)&&f.fx.rates.TRY>0&&/^\d{4}-\d\d-\d\d$/.test(f.fx.date)&&f.time>=Date.parse(f.fx.date)&&f.time-Date.parse(f.fx.date)<5*86400000?f.fx.rates.TRY:null;
 function add(app,k,p,r,unit,url,device,at,end=0,manual=false){
  const name=games.get(app)?.n;
  if(!name||(ambiguous(name)&&!(app===1238880&&name==='Battlefield Hardline Ultimate Edition'))||!Number.isFinite(p)||p<0||!Number.isSafeInteger(at)||at<=0||at>now||(k!==25&&at<f.time)||!Number.isFinite(end)||end&&end<=at)return;
  if(unit!==([1,7].includes(k)?'USD':'TRY')||unit==='USD'&&p>0&&!rate)return;
  if(!['PC','Xbox'].includes(device)||![1,7,8,13,25,99].includes(k))return;
  r=Number.isFinite(r)&&r>p?r:p;
  const tl=Math.round(p*(unit==='TRY'?1:rate||1)*100)/100;
  const edition=app===1238840?name:/\bedition\b/i.test(name)&&!/standard edition/i.test(name)?name:'Standart';
  if(String(games.get(app)?.id).startsWith('egs_'))app=games.get(app).id;
  const d={app,k,p,r,currency:unit,tl,rate,url,device,edition,at,end,manual,region:'TR',fxDate:unit==='USD'&&p?f.fx.date:''};
  records.set([app,k,url,device].join('|'),d)
 }
 for(const s of f.steam){
  const app=s.appid||s.id,g=games.get(app),p=s.best_purchase_option;
  if(s.edition&&s.edition!=='standard'||s.device&&s.device!=='PC'||s.subscription||s.trial||s.bundle)continue;
  if(!g||s.success!==1||s.country&&s.country!=='TR'||s.appid&&s.id&&s.id!==s.appid)continue;
  const url='https://store.steampowered.com/app/'+app+'/?cc=tr',at=s.checkedAt??f.time;
  if(s.is_free===true){add(app,1,0,0,'USD',url,'PC',at,0,s.manual===true);continue}
  if(!p||p.bundleid||p.included_game_count>1||p.is_subscription||p.is_free_weekend||!p.purchase_option_name||(ambiguous(p.purchase_option_name)&&app!==1238880)||baseName(p.purchase_option_name)!==baseName(g.n))continue;
  if(!/^\$[\d,]+(\.\d{1,2})?$/.test(p.formatted_final_price)||!/^\d+$/.test(p.final_price_in_cents)||+p.final_price_in_cents<=0||Math.round(Number(p.formatted_final_price.slice(1).replaceAll(',',''))*100)!==+p.final_price_in_cents)continue;
  const ends=(p.active_discounts||[]).map(x=>x.discount_end_date*1000).filter(x=>x>0);
  add(app,1,p.final_price_in_cents/100,p.original_price_in_cents/100,'USD',url,'PC',at,ends.length?Math.min(...ends):0,s.manual===true)
 }
 for(const [code,p,r,at=f.time,end=0] of f.xbox||[]){
  const extra=map.market?.find(x=>x[3]?.split('/').pop().toUpperCase()===code);
  if(extra&&p>0){add(extra[0],99,p,r,'TRY',extra[3],'PC',at,end);continue}
  const row=map.xbox.find(x=>x[1].split('/')[1].toUpperCase()===code);
  if(!row||p<=0||row[2]==='Xbox / PC')continue;
  add(ids.get(row[0]),99,p,r,'TRY','https://www.xbox.com/tr-TR/games/store/'+row[1],row[2]==='Xbox One / Series'?'Xbox':row[2],at,end)
 }
 for(const o of f.offers||[]){
  const {app,store:k,value:p,regular:r,currency:unit,url,country}=o;
  const g=games.get(app);
  if(!g||country!=='TR'||o.device&&o.device!=='PC'||o.edition&&o.edition!=='standard'||o.bundle||o.subscription||o.trial)continue;
  if(k===7){
   if(!/^https:\/\/www\.gog\.com\/en\/game\/[\w-]+$/.test(url)||p<=0||baseName(url.split('/').pop())!==baseName(g.n))continue
  }else if(k===8){
   if(!map.ea.some(x=>x[0]===app&&x[2]===url&&x[3]===true&&p===0))continue
  }else if(k===13){
   if(p<=0||!map.market?.some(x=>x[0]===app&&x[4]===url)&&!map.ubi.some(x=>x[0]===app&&url==='https://store.ubisoft.com/tr/'+x[2]+'.html'))continue
  }else if(k===25){
   if((p<=0&&!(app===3028330&&p===0&&r===0&&url==='https://store.epicgames.com/tr/p/battlefield-6--redsec'))||!map.epic.some(x=>x[0]===app&&url==='https://store.epicgames.com/tr/p/'+x[1]))continue
  }else continue;
  add(app,k,p,r,unit,url,'PC',o.checkedAt??f.time,o.end??0,!!o.manual)
 }
 return [...records.values()]
}
export function historyKey(d){return [d.app,d.device,d.edition,d.k,d.currency,d.url].join('|')}
export function mergeHistory(previous,rows,now=Date.now()){
 const history=Object.create(null),since=now-30*86400000;
 for(const [key,pts] of Object.entries(previous||{})){
  if(!Array.isArray(pts)||!/^(\d+|egs_[a-zA-Z0-9_-]+)\|(PC|Xbox)\|/.test(key))continue;
  const valid=pts.filter(a=>Array.isArray(a)&&a.length===2&&Number.isSafeInteger(a[0])&&a[0]>since&&a[0]<=now&&Number.isFinite(a[1])&&a[1]>=0);
  if(valid.length)history[key]=valid.slice(-150)
 }
 for(const d of rows){
  if(d.at<=since)continue;
  const key=historyKey(d),pts=history[key]??=[];
  if(!pts.some(x=>x[0]===d.at))pts.push([d.at,d.p]);
  pts.sort((a,b)=>a[0]-b[0]);if(pts.length>150)pts.shift()
 }
 return history
}
// Node build
export function syncCatalog(html,map){
 const mark='const catalogData=',pos=html.indexOf(mark),end=html.indexOf(';\n',pos);
 if(pos<0||end<0)throw Error('Gömülü katalog yok');
 const data=JSON.parse(html.slice(pos+mark.length,end));
 const thumbs=new Map(data.games.map(x=>[x[1],x[3]])),ids=new Set();
 const games=map.games.map(([id,app,name])=>{
  if(!/^[a-z0-9_-]+$/i.test(id)||ids.has(String(id))||!Number.isSafeInteger(app)||app<=0||typeof name!=='string'||!name.trim())throw Error('Oyun kaydı geçersiz');
  ids.add(String(id));return [String(id),app,name,thumbs.get(app)??null]
 });
 return html.slice(0,pos+mark.length)+JSON.stringify({...data,...map,games}).replaceAll('<','\\u003c')+html.slice(end)
}
