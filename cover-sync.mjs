// Uses the game's official public Epic page only. No account or API key.
import fs from 'node:fs';
import {setTimeout as pause} from 'node:timers/promises';
const art=JSON.parse(fs.readFileSync('covers.json')),games=JSON.parse(fs.readFileSync('epic400.json'));
const missing=games.filter(g=>!art[g.slug]&&!g.cover);
async function worker(){
 while(missing.length){
 const x=missing.shift();
 if(!/^[\w-]+$/.test(x.slug))continue;
 try{
 const r=await fetch('https://store.epicgames.com/p/'+x.slug+'?lang=tr',{signal:AbortSignal.timeout(9500),redirect:'error'});
 if(r.status===429)return;
 if(!r.ok)continue;
 const s=await r.text(),u=s.match(/<meta[^>]+property="og:image"[^>]+content="(https:\/\/cdn\d*\.epicgames\.com\/[^"]+)"/i)?.[1];
 if(!u||/default|placeholder|store-logo/i.test(u))continue;
 const name=s.match(/<title[^>]*>([^<|]+)/i)?.[1],key=t=>t.replace(/[™®©]/g,'').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
 if(!name||key(name)!==key(x.name))continue;
 const url=new URL(u.replaceAll('&amp;','&'));url.searchParams.set('w','480');url.searchParams.set('resize','1');
 const image=await fetch(url,{signal:AbortSignal.timeout(9000),redirect:'error'});
 const type=image.headers.get('content-type')?.split(';')[0];
 if(!image.ok||!/^image\/(avif|webp|jpeg|png)$/.test(type))continue;
 let b=Buffer.from(await image.arrayBuffer());if(b.length<600||b.length>1000000)continue;
 x.cover=url.href;x.wide=true;
 fs.mkdirSync('_site/covers',{recursive:true});
 fs.writeFileSync('_site/covers/'+x.slug+'.'+type.slice(6),b);
 x.localCover='covers/'+x.slug+'.'+type.slice(6)
 }catch(e){if(e.cause?.code==='ENOTFOUND')return}
 finally{await pause(450)}
 }
}
await Promise.all([worker(),worker(),worker()]);
console.log('Epic media',Object.keys(art).length,games.filter(x=>x.localCover).length);
fs.writeFileSync('epic400.json',JSON.stringify(games));

