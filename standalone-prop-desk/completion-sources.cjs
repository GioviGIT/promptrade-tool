'use strict';
const N=require('./network.cjs'),P=require('./public-data.cjs'),round=n=>Math.round(n*100)/100;
function familyConfig(html){const m=html.match(/(?:var\s+|window\.)?FF1_CONFIG\s*=\s*/);if(!m)return null;try{return P.literalAt(html,m.index+m[0].length).value;}catch{return null;}}
function familyLinks(doc,firm){if(firm.companyKey!=='fff')return [];let u;try{u=new URL(doc.url);}catch{return [];}if(u.hostname!=='fundedfamilyone.com')return [];const cfg=familyConfig(doc.html||''),links=[cfg?.rulesUrl];for(const m of (doc.html||'').matchAll(/<script[^>]+src=["']([^"']*\/ff1-site\.js[^"']*)/g))links.push(m[1]);return links.filter(Boolean).map(x=>new URL(x.replace(/&amp;/g,'&'),doc.url).href).filter(x=>new URL(x).hostname===u.hostname);}
function parse(doc,firm,record){let u;try{u=new URL(doc.url);}catch{return [];}const key=firm.companyKey||firm.id,html=doc.html||'',text=N.plain(html),out=[];
 const make=(plan=firm.plan,suffix='target',platform=null)=>({id:key+'-completed-'+suffix,company:firm.name,companyKey:key,plan,platform,size:50000,observations:[],signals:[]});
 const add=(p,field,value,evidence,extra={})=>p.observations.push(record(p,doc,field,value,evidence,{sourceName:(p.company+' / '+p.plan+' | '+(doc.title||u.hostname)).slice(0,180),...extra}));
 const match=(p,field,value,re,extra={})=>{const m=text.match(re);if(m)add(p,field,typeof value==='function'?value(m):value,m[0],extra);};
 if(key==='fundednext'&&u.hostname==='helpfutures.fundednext.com'&&/\/16295692-fundednext-futures-rapid-daily-rapid-pro-up-discount-offer$/.test(u.pathname)){
  const start=text.search(/Rapid Pro with DLL Add-on[^]{0,40}?Recurring Purchases/i),section=start>=0?text.slice(start,start+450):'',row=section.match(/50K\s*\$([\d,.]+)\s*\$([\d,.]+)/),coupon=text.match(/Coupon Code:\s*([A-Z0-9]+)/);
  if(row&&coupon){const p=make(),price=Number(row[2].replace(/,/g,''));add(p,'price',price,'Rapid Pro DLL Recurring Purchases 50K / price $'+price+' / '+coupon[0],{coupon:coupon[1],conditions:{customer:'returning'}});add(p,'coupon',coupon[1],coupon[0]);out.push(p);}
 }
 if(key==='iqcapital'&&u.hostname==='propfirmtrader.com'&&u.pathname==='/offers/iq-capital'){
  const m=text.match(/50K USD account Futures Flex 1-Step[^]{0,60}?Price after discount\s*\$([\d,.]+)\s*\$([\d,.]+)[^]{0,70}?Promo code\s*([A-Z0-9]+)/);
  if(m){const p=make('Flex Futures 50K');add(p,'price',Number(m[1].replace(/,/g,'')),'Futures Flex 50K / price $'+m[1]+' / coupon '+m[3],{coupon:m[3],checks:['Fonte secondaria: confermare DLL, coupon e ripetibilità sul lotto']});add(p,'listPrice',Number(m[2].replace(/,/g,'')),m[0]);add(p,'coupon',m[3],m[0]);out.push(p);}
 }
 if(key==='fff'&&u.hostname==='fundedfamilyone.com'){
  const cfg=familyConfig(html),offers=cfg?.offers;
  if(offers?.schema>=2&&/Use code\s+FFONE/.test(text))for(const variant of ['standard','max'])for(const platform of ['TruTik','WealthCharts','Tradovate']){
   const row=offers.discounts?.['core:prime']?.['50k|'+variant],tier=row?.trutik,up=platform==='TruTik'?0:row?.[platform.toLowerCase()]?.[0];if(!tier||tier[2]!=='pct'||!Number.isFinite(up))continue;
   const p=make('Prime '+(variant==='standard'?'Standard':'Max')+' 50K','prime-'+variant+'-'+platform,platform);p.targetVariant=variant==='standard';
   const flash=offers.flash,live=flash?.on&&Date.parse(doc.readAt)<flash.ends,ft=live?flash.plans?.['core:prime']:null,percent=ft?.then??tier[1]??tier[0],firstPercent=ft?.pct??tier[0],firstUses=ft?.first??offers.first?.['core:prime']??offers.firstUses,override=offers.prices?.['core:prime']?.['50k|'+variant]?.[0];
   const policy={percent,coupon:'FFONE',addon:up,firstPercent,firstUses,firstExpiresAt:ft?new Date(flash.ends).toISOString():null,listOverride:override};
   add(p,'campaignDiscount',policy,JSON.stringify({plan:p.plan,size:50000,platform,...policy}),{checks:['Prezzo prudenziale dopo la fascia dei primi '+firstUses+' acquisti; verificare usi residui, piattaforma e rinnovi']});add(p,'billing','monthly','Prime 50K: per month');if(/No activation fee on any plan|No plan charges an activation fee/i.test(text))add(p,'activation',0,'Prime 50K: No activation fee on any plan');out.push(p);
  }
  const m=html.match(/var\s+PLANS\s*=\s*/);if(m)try{const plans=P.literalAt(html,m.index+m[0].length).value,prime=plans.find(p=>p.id==='prime'&&p.type==='core');for(const r of prime?.sizes||[])if(r.key==='50k'&&['standard','max'].includes(r.dd)&&r.reg>0)for(const platform of ['TruTik','WealthCharts','Tradovate']){const p=make('Prime '+(r.dd==='standard'?'Standard':'Max')+' 50K','prime-'+r.dd+'-'+platform,platform);p.targetVariant=r.dd==='standard';add(p,'listPrice',r.reg,'Prime '+r.dd+' 50K / list price $'+r.reg+' per month');out.push(p);}}catch{}
  if(/\/data\/rules\.json$/.test(u.pathname))try{const prime=JSON.parse(html).find(p=>p.id==='prime'&&p.type==='core');for(const r of prime?.sizes||[])if(r.key==='50k'&&['standard','max'].includes(r.dd)){const p=make('Prime '+(r.dd==='standard'?'Standard':'Max')+' 50K','prime-'+r.dd+'-rules');p.targetVariant=r.dd==='standard';p.option='activation-unspecified';for(const [field,rows,label,convert]of [['days',r.evalRules,/^Minimum days to pass$/,Number],['drawdown',r.evalRules,/^Max drawdown$/,s=>/end-of-day/i.test(s)?'EOD':null],['eval_profit_target',r.evalRules,/^Profit target$/,s=>Number(s.replace(/[$,]/g,''))],['eval_contracts',r.evalRules,/^Max contracts$/,s=>s],['payoutFrequency',r.fundedRules,/^Payouts$/,s=>s],['fundedDays',r.fundedRules,/^Payouts$/,s=>Number(s.match(/Every (\d+) winning days/)?.[1])]]){const row=rows?.find(x=>label.test(x[0]));if(row){const value=convert(row[1]);if(value!=null&&value!==''&&!(typeof value==='number'&&!Number.isFinite(value)))add(p,field,value,'Prime '+r.dd+' 50K / '+row.join(': '),{scopeLevel:'program'});}}if(prime.points?.includes('No activation fee'))add(p,'activation',0,'Prime 50K: No activation fee',{scopeLevel:'program'});out.push(p);}}catch{}
 }
 if(key==='halcyon'&&u.hostname==='thetrustedprop.com'&&u.pathname==='/checkout/halcyon-trader-funding'){
  const m=text.match(/Deal Summary Firm Halcyon Trader Funding Challenge 50k Prime \(EOD\) Account Size\s*\$50K Original Price\s*\$(\d+(?:\.\d+)?) Discount[^]*?Total\s*\$(\d+(?:\.\d+)?) Coupon Code\s*([A-Z0-9]+)/i);
  if(m){const p=make();add(p,'price',+m[2],'Prime 50K EOD / advertised price $'+m[2]+' / coupon '+m[3]+' / 1-Day Pass inclusion not established',{coupon:m[3],conditions:{customer:'unknown',addonIncluded:false},checks:['Fonte secondaria: prezzo base; costo 1-Day Pass e opzione senza attivazione da confermare. Non è un preventivo completo']});add(p,'coupon',m[3],m[0]);out.push(p);}
 }
 if(key==='halcyon'&&u.hostname==='halcyontraderfunding.kb.help'&&u.pathname==='/halcyon-prime-accounts/'){
  const p=make();match(p,'capacity',3,/maximum of three \(3\) active Halcyon Prime Reward Accounts/);match(p,'drawdown','EOD',/Halcyon Prime Accounts are an End-of-Day drawdown/);match(p,'days',1,/1-Day[^.]{0,180}?single trading day/);if(p.observations.length)out.push(p);
 }
 if(key==='futureselite'&&u.hostname==='proprietarytrading.com'&&u.pathname==='/discounts'){
  const start=text.indexOf('FuturesElite No trader rating'),section=text.slice(start,start+3600),m=section.match(/Prime: 35% off first account \/ 55% off 10.account Max Bundle \(\$80\.55 per 50K account/),dates=section.match(/1.23 December (\d{4})/);
  if(start>=0&&m&&dates&&/PTCOM/.test(section)){const p=make(),base=round(80.55/.45),price=round(base*.65);add(p,'price',price,'Prime 50K / price $'+price+' / PTCOM 35% off first account / 10-account bundle average $80.55 is not a single account price',{coupon:'PTCOM',conditions:{customer:'initial',remainingUses:1,expiresAt:dates[1]+'-12-24T00:00:00Z'},checks:['Solo nuovo cliente, primo conto; non estendere il prezzo del bundle da 10 a un lotto di 5']});add(p,'coupon','PTCOM','Prime 50K / PTCOM first account');out.push(p);}
 }
 const p=make();
 if(key==='lucid'&&['lucidtrading.com','support.lucidtrading.com'].includes(u.hostname)){
  if(u.pathname==='/general-faq/'||/\/11404617-maximum-number-of-accounts$/.test(u.pathname)){match(p,'capacity',5,/(?:Up to 5 active funded accounts|maximum of 5 funded accounts)[^.]{0,70}/i,{checks:['Limiti per household/famiglia; massimo combinato evaluation + funded 10, da verificare tra tutti i profili']});}
  if(u.pathname==='/general-faq/'){const m=text.match(/more than 50% of profits come from trades held 5 seconds or less/);if(m){add(p,'shortTradeQuota',{maxShortProfitPct:50,thresholdSeconds:5,strictLess:false,description:'Lucid: oltre il 50% dei profitti da trade di 5 secondi o meno può comportare revisione'},'Lucid microscalping: '+m[0]);add(p,'scalping','conditional','Lucid microscalping: '+m[0]);}}
 }
 if(key==='mff'&&u.hostname==='help.myfundedfutures.com'&&/\/14290805-builder-plan-50k-a-comprehensive-guide$/.test(u.pathname)){
  match(p,'capacity',1,/Only one (?:\(1\) )?Sim Funded account[^.]{0,100}|one Sim Funded account per trader[^.]{0,80}/i);const two=text.match(/Discounted Price \(40% OFF - 2 uses only\)/i);if(two)add(p,'couponUses',{coupon:'CLUB',limit:2},'Builder 50K / '+two[0],{checks:['Due usi totali: disponibilità residua del coupon da verificare; non presume cinque acquisti scontati']});
 }
 if(key==='aqua'&&u.hostname==='intercom.help'&&/\/16934774-standard-account-rules$/.test(u.pathname)){
  const m=text.match(/Less than 50% of your total profits may come from trades held for under 10 seconds/i);if(m){add(p,'shortTradeQuota',{maxShortProfitPct:50,thresholdSeconds:10,strictLess:true,description:'Aqua Standard: meno del 50% dei profitti da trade sotto 10 secondi'},'Aqua Standard microscalping: '+m[0]);add(p,'scalping','conditional','Aqua Standard scalping allowed; microscalping: '+m[0]);}match(p,'onDemand',true,/Payout Frequency: On Demand/);match(p,'activation',0,/does not require any monthly subscription or activation fee/);
 }
 if(key==='fundednext'&&u.hostname==='helpfutures.fundednext.com'&&/\/18568699-fundednext-futures-rapid-pro$/.test(u.pathname)){
  const m=text.match(/At 40% or above[^.]{0,160}?deducted in full/i);if(m&&/within 10 seconds/.test(text)){add(p,'shortTradeQuota',{maxShortProfitPct:40,thresholdSeconds:10,strictLess:true,description:'FundedNext: avviso al 30%; dal 40% i profitti da trade entro 10 secondi vengono dedotti'},'Rapid Pro micro-scalping: within 10 seconds; '+m[0]);add(p,'scalping','conditional','Rapid Pro micro-scalping: '+m[0]);}match(p,'fundedDays',3,/Rewards can be (?:requested|withdrawn) every 3 days/);match(p,'payoutFrequency','Ogni 3 giorni',/Rewards can be (?:requested|withdrawn) every 3 days/);
 }
 if(key==='futureselite'&&u.hostname==='faq.futureselite.com'&&/\/17584702-scalping-rules$/.test(u.pathname)){
  const m=text.match(/A scalp is a trade held 10 seconds or less[^.]{0,150}/i);if(m&&/Scalping is never a breach/i.test(text)){add(p,'scalping','conditional',m[0]+'; Scalping is never a breach');add(p,'shortTradeQuota',{maxShortProfitPct:50,thresholdSeconds:10,strictLess:false,description:'FuturesElite: revisione oltre il 50% del target in evaluation; profitti da scalp esclusi dal prelievo funded'},m[0]+'; Evaluation: more than 50% of the profit target; Funded: removed from withdrawable amount');}
 }
 if(key==='e8'&&u.hostname==='helpfutures.e8markets.com'&&/\/5515039-how-many-accounts-can-i-apply-for-at-once$/.test(u.pathname))match(p,'capacity',5,/E8 Signatures Futures = 5 performance accounts with \$50,000 size[^.]{0,180}/i,{checks:['Limite per household; non sommare come disponibilità indipendente di ciascun Player']});
 if(key==='e8'&&u.hostname==='e8futures.com'){
  const start=text.indexOf('selected E8 Signature'),section=start<0?'':text.slice(start,start+1000);
  const days=section.match(/Pass in as little as 1 Day/),activation=section.match(/Activation fee No Activation Fee/);
  if(days)add(p,'days',1,'Signature Futures / '+days[0],{scopeLevel:'program'});if(activation)add(p,'activation',0,'Signature Futures / '+activation[0],{scopeLevel:'program'});
 }
 if(key==='bulenox'&&u.hostname==='copilink.com'&&u.pathname==='/prop-firms/bulenox'){
  const start=text.indexOf('### Momentum Master')>=0?text.indexOf('### Momentum Master'):text.indexOf('Momentum is a one-time qualification'),section=text.slice(Math.max(0,start));const days=section.match(/(?:needs |cycle needs )five qualifying days/i);if(days)add(p,'fundedDays',5,'Momentum Master payout: '+days[0],{sourceType:'secondary'});match(p,'capacity',5,/5 active Master-level accounts across Master, Fast Track and Momentum Master/i,{sourceType:'secondary'});
 }
 if(key==='aqua'&&/\{Old\}|Old Models/i.test(text))for(const o of p.observations){o.association='ambiguous';o.checks=['La fonte è etichettata Old Models: verificare applicabilità ai nuovi acquisti prima di usare la regola'];}
 if(p.observations.length)out.push(p);return out;
}
module.exports={parse,familyLinks,familyConfig};
