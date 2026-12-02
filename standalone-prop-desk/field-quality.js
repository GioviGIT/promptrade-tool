(function(root){'use strict';
const number=x=>Number(String(x).replace(/[$%\s]/g,'').replace(/,(?=\d{3}\b)/g,''));
const infoTitle=x=>/\b(?:FAQ|snapshot|before buying|rules by|requirements|options compared|rules overview|overview|guide|explained|how to|comparison|review)\b/i.test(String(x||''));
function priceRole(value,evidence){const n=number(value),text=String(evidence||'');
 const match=(re)=>[...text.matchAll(re)].some(m=>Math.abs(number(m[1])-n)<.005);
 if(match(/\b(?:list|original|regular|retail)(?:\s+(?:price|fee))?\s*[:=]?\s*\$\s*([\d,]+(?:\.\d{1,2})?)/gi))return 'listPrice';
 if(match(/\b(?:evaluation price|discounted price|sale price|current price|final price|costing)\s*[:=]?\s*\$\s*([\d,]+(?:\.\d{1,2})?)/gi))return 'price';
 return null;
}
function check(o){
 const field=o.field||'',ev=String(o.evidence||o.proof||'').normalize('NFKC').replace(/[\u2066-\u2069]/g,''),v=String(o.value??o.finalPrice??''),why=reason=>({ok:false,reason});
 if((/\/(?:cfds?|forex)(?:[/?#]|$)/i.test(o.source||'')||/\"market\"\s*:\s*\"(?:cfd|forex)\"/i.test(ev))&&!/\"market\"\s*:\s*\"futures\"|\bFutures\b/i.test(ev))return why('Fonte o prodotto di altro mercato, non Futures');
 if(!ev.trim())return why('Evidenza non disponibile');
 if(['price','listPrice'].includes(field)){
  const n=number(v);if(!Number.isFinite(n)||n<=0)return why('Importo non valido');
  if(field==='price'&&/expected cost per funded|pass rate|per \$1,000 of buying power/i.test(ev))return why('Stima di costo o rapporto, non prezzo di acquisto');
  if(field==='price'&&[...ev.matchAll(/\$\s*(\d[\d,]*(?:\.\d{1,2})?)\s+less\b/gi)].some(m=>Math.abs(number(m[1])-n)<.005))return why('Differenza di prezzo, non prezzo di acquisto');
  if(new RegExp('\\$?'+n+'\\s*[kK]\\b').test(ev)&&!new RegExp('(?:\\$|USD\\s*)'+String(n).replace('.','\\.')+'(?![\\d.,]|\\s*[kK]\\b)').test(ev))return why('Size nominale, non prezzo');
  const amounts=[...ev.matchAll(/(?:\$|USD\s*)(\d[\d,]*(?:\.\d{1,2})?)(?!\d|\.\d)/g)].filter(m=>!/^\s*[kK]\b/.test(ev.slice(m.index+m[0].length))).map(m=>number(m[1]));
  if(!amounts.some(x=>Math.abs(x-n)<.005)&&!/"(?:price|currentPrice|finalPrice)"\s*:\s*\d/i.test(ev))return why('Importo non dimostrato dalla citazione; calcolo o selezione da verificare');
  if(/(?:reset fee|activation fee)\s*[:=]?\s*\$/.test(ev.toLowerCase())&&!/evaluation|challenge|currentPrice|\bprice\b/i.test(ev))return why('Costo di reset o attivazione');
 }
 if(field==='onDemand'&&!/(?:on[ -]?demand|no (?:fixed )?payout window|any (?:trading )?day|anytime|fixed (?:payout )?(?:window|schedule)|payout (?:window|schedule|frequency))/i.test(ev))return why('La citazione non dimostra la modalità payout');
 if(field==='onDemand'&&/^(true|yes|sì|on demand)$/i.test(v)&&!/(?:on[ -]?demand|no (?:fixed )?payout window|any (?:trading )?day|anytime)/i.test(ev))return why('Una frequenza di payout non dimostra on demand');
 if(['fundedDays','funded_days'].includes(field)&&(!/(?:payout|reward|funded|winning day|qualifying day)/i.test(ev)||/days to pass|pass in (?:one|1) day/i.test(ev)&&!/(?:payout|reward|funded)/i.test(ev)))return why('Giorni evaluation, non giorni funded prima del payout');
 if(field==='scalping'&&!/(?:scalp|holding|hold time|trade duration|seconds|\bHFT\b|latency|short.{0,15}trade)/i.test(ev))return why('La citazione non dimostra regole scalping o holding');
 if(field==='drawdown'&&!/(?:drawdown|trailing|max loss)/i.test(ev))return why('La citazione non dimostra il drawdown');
 return {ok:true};
}
function annotate(items){return (items||[]).map(o=>({...o,quality:check(o)}));}
const api={check,annotate,infoTitle,priceRole};if(typeof module==='object')module.exports=api;else root.DeskQuality=api;
})(typeof window==='object'?window:globalThis);
