'use strict';
const N=require('./network.cjs'),P=require('./public-data.cjs');
function parse(doc,firm,record){let u;try{u=new URL(doc.url);}catch{return [];}if(!['aquafunded.com','www.aquafunded.com'].includes(u.hostname)||u.pathname!=='/futures'||firm.companyKey!=='aqua')return [];
 const text=N.plain(doc.html||''),promo=text.slice(0,2000).match(/(\d{1,2})\s*%\s*off every account.{0,80}?Use code\s+([A-Z][A-Z0-9_-]+)/i);if(!promo)return [];const discount=+promo[1],coupon=promo[2].toUpperCase(),bases=[];
 // Next.js carries a public, escaped priceOverrides array. Read only the exact Futures tuple.
 for(const chunk of [doc.html,...P.nextChunks(doc.html)]){const decoded=chunk.replace(/\\"/g,'"');for(const m of decoded.matchAll(/\["futures"\s*,\s*"One Step"\s*,\s*"standard"\s*,\s*"50k"\s*,\s*(\d+(?:\.\d+)?)\s*\]/gi))bases.push(+m[1]);}
 const unique=[...new Set(bases)];if(unique.length!==1||discount<=0||discount>=100)return [];const base=unique[0],price=Math.round(base*(1-discount/100)*100)/100,p={id:'aqua-official-standard-50k',company:firm.name,companyKey:'aqua',plan:'Standard 50K',size:50000,observations:[],signals:[]};
 const evidence=JSON.stringify({market:'futures',plan:'One Step Standard',amount:50000,originalPrice:base,currentPrice:price,coupon,discountPercent:discount,calculation:'list price × (1 − discount/100)'})+' | '+promo[0];
 p.observations.push(record(p,doc,'price',price,evidence,{method:'derived-official-campaign',conditions:{customer:'unknown'},checks:['Prezzo calcolato dal listino Futures e dallo sconto pubblico; confermare applicazione e riuso del codice su tutti i conti']}),record(p,doc,'listPrice',base,evidence),record(p,doc,'coupon',coupon,evidence));return [p];
}
module.exports={parse};
