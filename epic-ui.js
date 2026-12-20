const epicNames={'top-sellers':'Çok satanlar','most-played':'En çok oynananlar','top-player-reviewed':'Oyuncu puanları','most-popular-free-to-play':'Popüler ücretsiz oyunlar','top-new-releases':'Öne çıkan yeni oyunlar','trending':'Öne çıkanlar','top-free-to-play':'En iyi ücretsiz oyunlar','holiday-sale':'Tatil indirimi seçkisi','top-wishlisted':'En çok istenenler','discover':'Keşfet'};
let onlyEpic=false;
function installEpic(){
 const rows=[];
 for(const x of epicExtra){
  const id='egs_'+x.slug,url=epicStore+'p/'+x.slug;
  const g={id,app:id,name:x.name,epic:x,url,thumb:x.cover||null};
  if(!db.has(id))home.push(id);db.set(id,g);gameAliases.set(id,id);
  if(!x.pending&&Number.isFinite(x.price)&&x.price>=0&&x.at<=Date.now()){
   rows.push({app:id,k:25,p:x.price,r:Math.max(x.price,x.regular||0),currency:'TRY',tl:x.price,url,device:'PC',edition:editionOf(g),at:x.at,end:0,manual:true,region:'TR'})
  }
 }
 ingest(rows);ingest(marketRows(epicExtra,marketFX))
}
function epicLabel(g){
 if(!g.epic)return '';
 const x=g.epic;
 return '<p class="epicInfo"><a target="_blank" rel="noopener noreferrer" href="'+esc(g.url)+'">Epic Games Türkiye ↗</a> · '+esc(epicNames[x.source])+' · #'+x.rank+(x.pending?' · Yakında, satış fiyatı yok':'')+'</p>'
}
