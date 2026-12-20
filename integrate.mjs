// Run in the GameRadar TR preview root. No network, no publication.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
let html=read('index.html'),map=JSON.parse(read('mapping.json')),extra=JSON.parse(read('epic400.json'));
const data=JSON.parse(html.match(/const catalogData=(.*);/)[1]);
// Rebuild the offline offer list from the same checks used by the history job.
data.epic=map.epic;
const seeds=JSON.parse(html.match(/const seeds=(.*);/)[1]);
delete seeds.checkedEpic;
seeds.checkedOffers=JSON.parse(read('checked.json')).filter(f=>f.offers?.some(o=>o.store===25)||f.time===1797767203207);
const encode=v=>JSON.stringify(v).replaceAll('<','\\u003c');
html=html.replace(/const catalogData=(.*);/,()=> 'const catalogData='+encode(data)+';')
         .replace(/const seeds=(.*);/,()=> 'const seeds='+encode(seeds)+';');
map.games=data.games.map(g=>g.slice(0,3));
const key=s=>s.replace(/[™®©]/g,'').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
const seen=new Set(map.games.map(g=>key(g[2]))),slugs=new Set(map.epic.map(g=>g[1]));
assert.equal(extra.length,400);
for(const x of extra){
 assert((!slugs.has(x.slug)||map.market.some(([id,,steam])=>id==='egs_'+x.slug&&steam&&map.epic.some(([app,slug])=>app===steam&&slug===x.slug)))&&/^[a-z0-9_-]+$/i.test(x.slug)&&!seen.has(key(x.name)),x.name);
 assert(Number.isSafeInteger(x.at)&&x.at>0&&x.at<=Date.now()&&(x.price===null||!x.pending&&Number.isFinite(x.price)&&x.price>=0));
 slugs.add(x.slug);seen.add(key(x.name))
}
const replace=(a,b)=>{assert(html.includes(a),a);html=html.replace(a,()=>b)};
const code='const epicExtra='+JSON.stringify(extra).replaceAll('<','\\u003c')+';\n'+'const marketFX='+JSON.stringify(JSON.parse(read('previous.json')).fx)+';\nconst marketArt='+read('covers.json')+';\n'+read('market.js')+'\n'+read('epic-ui.js')+'\n';
if(html.includes('const epicExtra=')){
 html=html.slice(0,html.indexOf('const epicExtra='))+code+html.slice(html.indexOf('const scope='))
}else{
 replace('const scope=',code+'const scope=');
 replace("ingest(collectTR(seeds.stardew","installEpic();ingest(collectTR(seeds.stardew");
 replace('if(!Array.isArray(pts)||!/^(','if(!Array.isArray(pts)||!/^(');
 replace('/^(\\d+)\\|','/^(\\d+|egs_[a-zA-Z0-9_-]+)\\|');
 replace('let ids=tab===','let ids=onlyEpic?epicExtra.map(x=>"egs_"+x.slug):tab===');
 replace("return a.sort(cmp[","if(onlyEpic&&$('sort').value==='top')return a;return a.sort(cmp[");
 replace("tab=t;store=0","onlyEpic=false;tab=t;store=0");
 replace("if(a.device){","if(a.catalog400){go('home');onlyEpic=true;device='PC';draw();return}if(a.device){onlyEpic=false;");
 replace("if(a.store!=null){","if(a.store!=null){onlyEpic=false;");
 replace("el.hidden=tab!==","el.hidden=onlyEpic||tab!==");
 replace("box.hidden=device","box.hidden=onlyEpic||device");
 replace("$('title').textContent=query?","$('title').textContent=onlyEpic&&!query?'Epic Games · 400 oyun':query?");
 replace("$('rankHelp').hidden=!!query","$('rankHelp').hidden=onlyEpic||!!query");
 replace('const stat=popularityLabel(g),rank=tab', 'const stat=popularityLabel(g),rank=!onlyEpic&&tab');
 replace("+(rank?stat:countStores(g)", "+(g.epic?(g.epic.pending?'Yakında':esc(epicNames[g.epic])):rank?stat:countStores(g)");
 replace('dialog(top+tabs+main','dialog(top+epicLabel(g)+tabs+main');
 replace('<div id="devices"','<button class="chip" data-catalog400="1">Epic Games · 400 oyun</button><div id="devices"');
}
fs.writeFileSync(new URL('mapping.json',import.meta.url),JSON.stringify(map));fs.writeFileSync(new URL('index.html',import.meta.url),html);console.log('Games',map.games.length,'Epic',extra.length);
