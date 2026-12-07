(function(root){
'use strict';
const norm=x=>String(x??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const labels={evaluationConsistency:'Consistency evaluation',consistencyUpgrade:'Opzione senza consistency (USD)',dllUpgrade:'Opzione senza limite giornaliero (USD)',funded_min_profit_day:'Profitto minimo per giorno valido (USD)',funded_max_payouts:'Numero massimo di prelievi',eval_profit_target:'Target profitto',eval_max_loss:'Perdita massima evaluation',eval_dll:'Limite giornaliero evaluation',eval_consistency:'Consistenza evaluation',eval_contracts:'Contratti evaluation',funded_max_loss:'Perdita massima funded',funded_dll:'Limite giornaliero funded',funded_consistency:'Consistenza funded',funded_contracts:'Contratti funded',funded_buffer:'Buffer',funded_min_payout:'Prelievo minimo',funded_payout_cap:'Limite prelievo',funded_profit_split:'Profit split',funded_max_accounts:'Limite conti funded',profit_target:'Target profitto',max_loss:'Perdita massima',profit_split:'Profit split',min_payout:'Prelievo minimo',payout_cap:'Limite prelievo',max_accounts:'Limite conti',days:'Giorni di valutazione',drawdown:'Tipo di drawdown',activation:'Costo di attivazione',onDemand:'Prelievi su richiesta',fundedDays:'Giorni funded prima del prelievo',capacity:'Limite di conti funded',scalping:'Regole sullo scalping',holdingMinSeconds:'Durata minima delle operazioni',billing:'Fatturazione',payoutFrequency:'Frequenza dei prelievi',couponUses:'Limiti di utilizzo del coupon',price:'Prezzo della challenge',listPrice:'Prezzo di listino',coupon:'Codice promozionale',bundle:'Sconto sul lotto',maxLoss:'Perdita massima',profitTarget:'Obiettivo di profitto',contracts:'Contratti',profitSplit:'Quota di profitto',consistency:'Regola di consistenza',dll:'Limite di perdita giornaliero',evaluation:'Valutazione',funded:'Funded',both:'Valutazione e funded',unknown:'Fase da verificare',once:'Una tantum',monthly:'Mensile',intraday:'Intraday'};
const label=x=>labels[x]||String(x??'').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ');
const options={'activation-unspecified':'Attivazione da verificare','no-activation':'Senza attivazione','with-activation':'Con attivazione','bundle-reference':'Riferimento promozione lotto'};
const platform=r=>r.platform||(/^platform-/i.test(r.option||'')?r.option.slice(9):'');
const option=r=>['activation-unspecified','bundle-reference',''].includes(r.option||'')||/^platform-/i.test(r.option||'')?'':r.option;
const companyKey=r=>({foundlucid:'lucid',foundtradeify:'tradeify',foundfundednext:'fundednext',foundaquafutures:'aqua',foundblueguardian:'blueguardian',foundapex:'apex',foundfundedfamily:'fff'})[norm(r.companyKey)]||norm(r.companyKey||r.company);
const stable=x=>Array.isArray(x)?x.map(stable):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,stable(x[k])])):x;
function groups(rows){
 const companies=new Map();
 for(const row of rows){
  const ckey=companyKey(row),size=row.size??50000,[title,...terms]=row.plan.split('·').map(x=>x.trim()),pkey=norm(title.replace(/\b50\s*k\b/i,''))+'|'+size;
  if(!companies.has(ckey))companies.set(ckey,{name:row.company,plans:new Map()});
  const c=companies.get(ckey);if(row.company.length>c.name.length)c.name=row.company;
  if(!c.plans.has(pkey))c.plans.set(pkey,{title,variants:new Map()});
  const p=c.plans.get(pkey),opts=norm(option(row)),vkey=JSON.stringify([norm(platform(row)),opts,terms.filter(x=>!/^(candidata|da confermare|opzioni da verificare)/i.test(x)).map(norm).sort(),(row.addons||[]).map(norm).sort(),norm(row.customerCondition==='unspecified'?'':row.customerCondition)]);
  if(!p.variants.has(vkey))p.variants.set(vkey,{id:row.id,rows:[],observations:[],seen:new Set(),label:[platform(row),options[option(row)]||label(option(row)),...terms.filter(x=>!/^(candidata|da confermare|opzioni da verificare)/i.test(x))].filter(Boolean).join(' · ')||'Piattaforma o opzioni da associare'});
  const v=p.variants.get(vkey);v.rows.push(row);
  for(const o of row.observations||[]){const key=JSON.stringify(stable(o));if(!v.seen.has(key)){v.seen.add(key);v.observations.push(o);}}
 }
 return [...companies.values()].sort((a,b)=>a.name.localeCompare(b.name,'it')).map(c=>({...c,plans:[...c.plans.values()].map(p=>({...p,variants:[...p.variants.values()]}))}));
}
function summary(confirmed,preliminary){const rows=preliminary.rows||[],quoted=rows.filter(r=>r.quote.total!=null),missing=rows.filter(r=>r.quote.total==null);return {target:confirmed.target,confirmed:confirmed.planned,operational:confirmed.inventoryNeed,preliminary:preliminary.proposed,uncovered:preliminary.unallocated,confirmedCost:confirmed.planned?confirmed.total:null,indicativeSubtotal:quoted.length?preliminary.subtotal:null,missing};}
const api={groups,summary,label,platform,options};if(typeof module==='object')module.exports=api;else root.DeskUX=api;
})(typeof window==='object'?window:globalThis);
