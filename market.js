// Sadece kimliği ve sürümü eşleşen Türkiye kayıtları.
function marketRows(data,fx,now=Date.now()){
 const rows=[],key=s=>s.replace(/[™®©]/g,'').normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'').replace(/standardedition$/,'');
 for(const x of data){
  if(x.pending)continue;
  const app='egs_'+x.slug;
  for(const [k,o] of [[1,x.steam],[99,x.xbox],[13,x.ubi]]){
   if(!o||!Number.isSafeInteger(o.at)||o.at<=0||o.at>now||!Number.isFinite(o.p)||o.p<0||!Number.isFinite(o.r)||o.r<o.p||key(o.name)!==key(x.name))continue;
   if(k===1&&(!Number.isSafeInteger(o.id)||o.id<1))continue;
   const url=k===1?'https://store.steampowered.com/app/'+o.id+'/?cc=tr':o.url;
   if(!goodLink(k,url))continue;
   let rate=k===1?fx.rates.TRY:1;
   if(k===1&&o.p&&(fx.base!=='USD'||!Number.isFinite(rate)||rate<=0||!(o.at>=Date.parse(fx.date)&&o.at-Date.parse(fx.date)<5*86400000)))continue;
   rows.push({app,k,url,p:o.p,r:o.r,at:o.at,end:0,region:'TR',manual:true,device:'PC',edition:editionOf(x),currency:k===1?'USD':'TRY',rate,fxDate:k===1&&o.p?fx.date:'',tl:Math.round(o.p*rate*100)/100})
  }
 }
 return rows
}

