'use strict';
const N=require('./network.cjs');
function parse(doc,firm,record){
 let u;try{u=new URL(doc.url);}catch{return [];}if(u.hostname!=='support.iqcapital.io'||!u.pathname.includes('18320032-new-flex-plan-challenge-funded'))return [];
 const text=N.plain(doc.html||''),tables=N.tables(doc.html||''),evaluation=tables.find(t=>t.some(r=>r[0]==='No-Consistency-Upgrade*')),funded=tables.find(t=>t.some(r=>r[0]==='Payout-Frequenz'));if(!evaluation||!funded||!text.includes('New Flex Account plans effective December 1, 2026'))return [];
 const p={id:'iqcapital-current-flex',company:firm.name,companyKey:'iqcapital',plan:'Flex Futures 50K',size:50000,observations:[],signals:[]},column=t=>t[0].findIndex(x=>/^\$50[.,]000 Account$/.test(x)),ec=column(evaluation),fc=column(funded);if(ec<0||fc<0)return [];
 const value=(t,label,c)=>t.find(r=>r[0]===label)?.[c],amount=x=>/^\$[\d.]+\*?$/.test(x||'')?Number(x.replace(/[^\d]/g,'')):null,add=(field,value,evidence,phase='both')=>p.observations.push(record(p,doc,field,value,'Flex Futures 50K / '+evidence,{phase,scopeLevel:'program'}));
 if(value(evaluation,'Minimum-Profit-Days',ec)==='none')add('days',1,'Can pass in just one day; no minimum trading days. Base consistency still applies.','evaluation');
 const consistency=value(evaluation,'Consistency',ec);if(/^\d+%$/.test(consistency||''))add('evaluationConsistency',+consistency.slice(0,-1),'Base challenge Consistency '+consistency+'; No-Consistency upgrade costs '+value(evaluation,'No-Consistency-Upgrade*',ec),'evaluation');
 for(const [field,label]of [['eval_profit_target','Profit Target'],['eval_max_loss','Max Drawdown'],['eval_dll','Daily Loss Limit (DLL)'],['consistencyUpgrade','No-Consistency-Upgrade*'],['dllUpgrade','No-DLL-Upgrade**']]){const n=amount(value(evaluation,label,ec));if(n!=null)add(field,n,label+': '+value(evaluation,label,ec),'evaluation');}
 if(/Activation is free of charge/.test(text))add('activation',0,'Activation is free of charge','funded');
 if(/End-of-Day \(EOD\) drawdown/.test(text))add('drawdown','EOD','After the first Performance Reward the End-of-Day (EOD) drawdown is adjusted to the starting balance');
 if(/after 5 profitable trading days/.test(text)){add('fundedDays',5,'A performance reward can be requested after 5 profitable trading days; minimum $250 per profitable day on 50K','funded');add('onDemand',false,'Each reward requires 5 profitable trading days, not unrestricted on-demand withdrawals','funded');}
 const cap=value(funded,'Max. Accounts',fc);if(/^\d+$/.test(cap||''))add('capacity',+cap,'Flex funded Max. Accounts '+cap,'funded');
 for(const [field,label]of [['funded_min_profit_day','Minimum Profit Day'],['funded_dll','Daily Loss Limit (DLL)']]){const n=amount(value(funded,label,fc));if(n!=null)add(field,n,label+': '+value(funded,label,fc),'funded');}
 if(value(funded,'Consistency',fc)==='Keine')add('funded_consistency','none','Funded Consistency: Keine (none)','funded');
 if(value(funded,'Max. Payouts',fc)==='5')add('funded_max_payouts',5,'The account will be closed after the fifth payout','funded');
 return [p];
}
module.exports={parse};
