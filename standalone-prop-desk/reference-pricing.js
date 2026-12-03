(function(root){'use strict';
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,''),amount=s=>Number(String(s).replace(/,/g,''));
function quote(p,wide={}){
 const ev=p.evidence?.fee,excerpt=String(ev?.excerpt||''),list=excerpt.match(/\blist(?: price)?\s*\$?([\d,.]+)\s*USD/i),sale=excerpt.match(/\b(?:advertised|discounted|sale|promo)(?: price)?\s*\$?([\d,.]+)\s*USD/i);
 const source=/^https:\/\//.test(ev?.url||'')?ev.url:p.sources?.find(x=>x.id===ev?.sourceId)?.url,candidates=[];
 if(sale)candidates.push({price:amount(sale[1]),listPrice:list?amount(list[1]):p.fee,date:ev?.verifiedAt,source,coupon:'Sconto pubblicizzato',status:'pending'});
 const token=norm(p.plan.replace(/\b(?:Futures|50K)\b/ig,''));
 for(const plan of wide.plans||[]){if(norm(plan.company)!==norm(p.firm)||norm(plan.plan.replace(/\b(?:Futures|50K)\b/ig,''))!==token||plan.platform||plan.addons?.length)continue;
 for(const o of plan.observations||[]){if(o.field!=='price'||o.association!=='matched'||o.size!==50000||!Number.isFinite(+o.value)||+o.value<=0)continue;const code=plan.observations.find(x=>x.field==='coupon'&&x.source===o.source)?.value;
 candidates.push({price:+o.value,listPrice:null,date:o.consultedAt,source:o.source,coupon:code||'Prezzo pubblicizzato sulla fonte',status:'pending'});}}
 candidates.sort((a,b)=>(Date.parse(b.date)||0)-(Date.parse(a.date)||0)||a.price-b.price);
 return candidates[0]||{price:p.fee,listPrice:null,date:ev?.verifiedAt,source,coupon:'Sconto non identificato: prezzo da verificare',status:'pending'};
}
const api={quote};if(typeof module==='object')module.exports=api;else root.DeskReferencePricing=api;
})(typeof window==='object'?window:globalThis);
