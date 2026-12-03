'use strict';
// Read public pricing data only. Keep programs, add-ons and customer tiers separate.
const N=require('./network.cjs'),P=require('./public-data.cjs');
const money=s=>Number(String(s).replace(/[$,\s]/g,'')),round=n=>Math.round(n*100)/100;
function parse(doc,firm,record){let u;try{u=new URL(doc.url);}catch{return [];}const html=doc.html||'',text=N.plain(html),key=firm.companyKey||firm.id,out=[];
 const make=(plan=firm.plan,suffix='target')=>({id:key+'-public-campaign-'+suffix,company:firm.name,companyKey:key,plan,size:50000,observations:[],signals:[]});
 const add=(p,field,value,evidence,extra={})=>p.observations.push(record(p,doc,field,value,evidence,extra));
 if(key==='tradeify'&&/^(www\.)?tradeify\.co$/.test(u.hostname)&&u.pathname==='/'){
  const promo=text.slice(0,800).replace(/&quot;/g,'"').match(/Get\s+(\d{1,2})%\s+Off with code\s*["“]?([A-Z0-9_-]+)["”]?\s*[•|·-]\s*ENDS\s+(\d{1,2})\s+([A-Z]+),\s*11:59PM EST/i);
  const months=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'];
  if(promo&&months.includes(promo[4].toUpperCase()))for(const row of P.planRecords(html).filter(r=>/^GrowthData \/ Growth \/ .+ \/ 50K$/.test(r.context)&&r.price>0)){
   const platform=row.context.split(' / ')[2],p=make('Growth 50K',platform);p.platform=platform;
   const discount=+promo[1],price=round(row.price*(1-discount/100)),year=new Date(doc.readAt||Date.now()).getUTCFullYear(),end=new Date(Date.UTC(year,months.indexOf(promo[4].toUpperCase()),+promo[3]+1,4,59,59)).toISOString();
   if(discount<=0||discount>=100)continue;
   const evidence=JSON.stringify({plan:'Growth',size:50000,platform,listPrice:row.price,price,coupon:promo[2],discountPercent:discount})+' | '+promo[0];
   add(p,'price',price,evidence,{method:'derived-official-campaign',conditions:{customer:'unknown',expiresAt:end},checks:['Confermare DEC sul piano Growth e su tutti i conti; nessun ulteriore sconto bundle sommato']});add(p,'listPrice',row.price,evidence);add(p,'coupon',promo[2].toUpperCase(),evidence);out.push(p);
  }
  // The configured Growth row has no platform selected. Offer a common quote
  // only when every advertised Growth platform has exactly the same price.
  const growth=P.planRecords(html).filter(r=>/^GrowthData \/ Growth \/ .+ \/ 50K$/.test(r.context)),quotes=out.filter(p=>p.plan==='Growth 50K');
  if(growth.length&&quotes.length===growth.length&&new Set(growth.map(r=>r.price)).size===1){const p=make('Growth 50K');p.observations=quotes[0].observations.map(o=>({...o,platform:null,checks:[...(o.checks||[]),'Stesso prezzo sulle piattaforme pubblicate: '+quotes.map(q=>q.platform).join(', ')]}));out.push(p);}
 }
 if(key==='bulenox'&&u.hostname==='bulenox.com'&&u.pathname==='/help-center/momentum'){
  const section=html.slice(html.search(/Option 2 \(EOD Drawdown/i)),table=N.tables(section)[0],r=table?.find(r=>/^\$50,000$/.test(r[0]));
  if(r&&/^\$\d+(?:\.\d+)?$/.test(r[1])){const p=make();add(p,'listPrice',money(r[1]),'Momentum Option 2 / '+r.join(' | '));out.push(p);}
 }
 if(key==='bulenox'&&u.hostname==='bulenox-deals.com'&&/^\/bulenox-coupons-december-\d{4}\.html$/.test(u.pathname)){
  const promo=text.match(/Momentum Qualification Option 1:[\s\S]{0,80}?Option 2:\s*(\d{1,2})% OFF/),year=+(u.pathname.match(/(\d{4})\.html$/)||[])[1];
  if(promo&&/FASTWIN/.test(text)&&/every FASTWIN tier[\s\S]{0,180}?December 31/.test(text)){const p=make();add(p,'campaignDiscount',{percent:+promo[1],coupon:'FASTWIN',expiresAt:`${year+1}-01-01T05:59:59.000Z`},promo[0]+' | FASTWIN: Momentum Option 2 through December 31 '+year,{checks:['Fonte secondaria: confermare codice FASTWIN, validità e ripetibilità al checkout']});out.push(p);}
 }
 if(key==='apex'&&/^(www\.)?apextraderfunding\.com$/.test(u.hostname)){
  if(u.pathname==='/'){const rows=[];for(const m of html.matchAll(/\{"id":\d+,"title":"50k [^"]*No Activation Fee EOD Trail"/gi)){try{const r=P.literalAt(html,m.index).value;if(+r.balance===50000&&r.price>0)rows.push(r);}catch{}}
   // Product records contain nested features: parse the outer data literal without evaluating scripts.
   for(const m of html.matchAll(/(?:products|evaluations)\s*:\s*(?=\[)/g)){try{const data=P.literalAt(html,m.index+m[0].length).value;for(const r of data)if(/^50k .*No Activation Fee EOD Trail$/i.test(r.title||r.name||'')&&r.price>0)rows.push(r);}catch{}}
   const prices=[...new Set(rows.map(r=>+r.price))];if(prices.length===1){const p=make();add(p,'listPrice',prices[0],'50K No Activation Fee EOD Trail / list price $'+prices[0]);out.push(p);}
  }
  if(u.pathname==='/coupon-code/'){const m=text.match(/(\d{1,2})% OFF ALL EVALS![\s\S]{0,100}?EOD[\s\S]{0,100}?Use code:\s*([A-Z0-9_-]+)/i);if(m){const p=make();add(p,'campaignDiscount',{percent:+m[1],coupon:m[2]},m[0],{checks:['Valido per nuovi acquisti, non rinnovi, reset o attivazioni; confermare applicazione alla variante No Activation Fee']});out.push(p);}}
 }
 if(key==='mff'&&u.hostname==='myfundedfutures.com'&&u.pathname==='/plans/builder'){
  const rows=[];for(const chunk of [html,...P.nextChunks(html)])for(const m of chunk.replace(/\\"/g,'"').matchAll(/\{[^{}]{0,4000}\}/g)){try{const r=JSON.parse(m[0]);if(r.accountSize===50000&&r.maxDrawdown===2000&&r.couponActive===true&&r.priceCents>0&&r.priceDiscountedCents>0&&r.couponCode)rows.push(r);}catch{}}
  const unique=[...new Map(rows.map(r=>[JSON.stringify([r.priceCents,r.priceDiscountedCents,r.couponCode]),r])).values()];
  if(unique.length===1){const r=unique[0],p=make(),e=JSON.stringify({plan:'Builder Default',size:50000,drawdown:2000,listPrice:r.priceCents/100,price:r.priceDiscountedCents/100,coupon:r.couponCode});add(p,'price',r.priceDiscountedCents/100,e,{conditions:{customer:'unknown'},checks:['Builder Default DD 2.000; non applicato lo sconto maggiore riservato al primo acquisto']});add(p,'listPrice',r.priceCents/100,e);add(p,'coupon',r.couponCode,e);out.push(p);}
 }
 if(key==='fundednext'&&u.hostname==='helpfutures.fundednext.com'&&/\/18568699-fundednext-futures-rapid-pro\/?$/.test(u.pathname)){
  const start=html.search(/Rapid Pro Recurring Purchases \(DLL Add-On\)/i),table=start>=0?N.tables(html.slice(start))[0]:null,r=table?.find(r=>/^\$50,000$/.test(r[0]));
  if(r&&table[0]?.some(c=>/Price with DLL Add-On/i.test(c))&&/^\$\d+\.\d{2}$/.test(r[2])){const p=make();add(p,'price',money(r[2]),'Rapid Pro Recurring Purchases (DLL Add-On) / '+table[0].join(' | ')+' / '+r.join(' | '),{conditions:{customer:'returning'},checks:['Prezzo per acquisti successivi con DLL; non usare il prezzo primo acquisto o reset']});out.push(p);}
 }
 if(key==='alpha'&&/^(www\.)?alpha-futures\.com$/.test(u.hostname)&&u.pathname==='/product/zero'){
  const promo=text.slice(0,300).match(/([A-Z0-9]+)\s+(\d{1,2})% off all accounts/i),base=text.match(/50K Zero Eval\s*\$(\d+(?:\.\d+)?)\s*\/month/i);
  if(promo&&base){const p=make(),e='Zero 50K Eval / monthly $'+base[1]+' / '+promo[0]+' / Daily Loss Guard included / discounted price $'+round(+base[1]*(1-+promo[2]/100));add(p,'price',round(+base[1]*(1-+promo[2]/100)),e,{conditions:{customer:'unknown',billing:'monthly'},checks:['Daily Loss Guard ON; rimozione non inclusa. Verificare rinnovi e coupon']});add(p,'listPrice',+base[1],e);add(p,'coupon',promo[1],e);add(p,'billing','monthly',e);out.push(p);}
 }
 if(key==='e8'&&u.hostname==='e8futures.com'){
  const m=text.match(/25% OFF\s*\$50K\s*\$(\d+)\s*\$(\d+)\s*25% OFF/i);
  if(m&&/selected E8 Signature/.test(text)&&/with code E8/.test(text)){const p=make(),e='E8 Signature 50K / advertised list $'+m[1]+' / displayed discounted price $'+m[2]+' / code E8';add(p,'price',+m[2],e,{checks:['Importo arrotondato pubblicizzato; confermare centesimi e piano Signature Futures al checkout']});add(p,'listPrice',+m[1],e);add(p,'coupon','E8',e);out.push(p);}
 }
 if(key==='futureselite'&&u.hostname==='bestprops.com'&&u.pathname==='/programs/futureselite/prime/50k/'){
  const m=text.match(/Checkout showed \$(\d+) list, \$(\d+\.\d+) after a (\d+)% discount/),date=text.match(/current official sources on ([A-Z][a-z]+ \d{1,2}, \d{4})/);
  if(m&&date&&Number.isFinite(Date.parse(date[1]))){const p=make();add(p,'price',+m[2],'Prime 50K / '+m[0]+' / checked '+date[1],{observedAt:new Date(date[1]+' 12:00:00 UTC').toISOString(),checks:['Fonte secondaria con verifica datata '+date[1]+'; ricontrollare il prezzo attuale, non mescolare con Elite']});add(p,'listPrice',+m[1],m[0]);out.push(p);}
 }
 for(const p of out){const coupon=p.observations.find(o=>o.field==='coupon')?.value;if(coupon)for(const o of p.observations.filter(o=>o.field==='price'))o.coupon=coupon;}
 return out;
}
function derive(plans,record){
 for(const c of plans.filter(p=>p.observations.some(o=>o.field==='price'&&o.method==='derived-official-campaign')))for(const b of c.observations.filter(o=>o.field==='listPrice'))for(const p of plans.filter(p=>p.companyKey===c.companyKey&&p.plan===c.plan&&p.platform===c.platform))for(const o of p.observations.filter(o=>o.field==='price'&&o.source===b.source&&o.value===b.value))o.field='listPrice';
 for(const p of plans){const bases=p.observations.filter(o=>o.field==='listPrice'&&o.sourceType==='official'&&o.association==='matched'),values=[...new Set(bases.map(o=>o.value))];if(values.length!==1)continue;const base=bases.sort((a,b)=>Date.parse(b.consultedAt)-Date.parse(a.consultedAt))[0];for(const o of p.observations.filter(o=>o.field==='campaignDiscount')){const c=o.value;if(!(c.percent>0&&c.percent<100))continue;const list=c.listOverride>0?c.listOverride:base.value,value=round(list*(1-c.percent/100)+(c.addon||0)),firstPrice=c.firstPercent?round(list*(1-c.firstPercent/100)+(c.addon||0)):null,doc={url:o.source,sourceType:o.sourceType,title:o.sourceName,readAt:o.consultedAt},e=JSON.stringify({market:'futures',plan:p.plan,size:50000,listPrice:list,discountPercent:c.percent,platformAddon:c.addon||0,price:value,coupon:c.coupon});const existing=p.observations.find(x=>x.field==='price'&&x.source===o.source&&x.method==='derived-cross-source-campaign');const price=record(p,doc,'price',value,e,{method:'derived-cross-source-campaign',coupon:c.coupon,observedAt:new Date(Math.min(Date.parse(base.consultedAt),Date.parse(o.consultedAt))).toISOString(),baseSource:base.source,baseConsultedAt:base.consultedAt,conditions:{customer:'unknown',expiresAt:c.expiresAt,billing:p.companyKey==='fff'?'monthly':undefined},checks:[...(o.checks||[]),...(firstPrice!=null?['Fascia primi '+c.firstUses+' conti: '+firstPrice.toFixed(2)+' USD ciascuno, solo con usi disponibili'+(c.firstExpiresAt?' entro '+c.firstExpiresAt:'')]:[])]});if(existing)Object.assign(existing,price);else p.observations.push(price);if(!p.observations.some(x=>x.field==='coupon'&&x.source===o.source))p.observations.push(record(p,doc,'coupon',c.coupon,e));}}
 return plans;
}
module.exports={parse,derive};
