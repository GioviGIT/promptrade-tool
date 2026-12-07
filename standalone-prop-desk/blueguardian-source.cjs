'use strict';
const N=require('./network.cjs');
function parse(doc,firm,record){let u;try{u=new URL(doc.url);}catch{return [];}if(u.hostname!=='blueguardian.com'||firm.companyKey!=='blueguardian')return [];
 const text=N.plain(doc.html||''),plans=[],make=name=>({id:'blueguardian-current-'+name.toLowerCase(),company:firm.name,companyKey:'blueguardian',plan:name+' 50K',size:50000,option:'activation-unspecified',observations:[],signals:[]}),add=(p,field,value,evidence)=>p.observations.push(record(p,doc,field,value,evidence,{scopeLevel:'program',optionIndependent:field==='activation'}));
 if(u.pathname.endsWith('/18426642-futures-bundle-discounts')){const table=N.tables(doc.html).find(t=>/Accounts in your order/i.test(t[0]?.[0]||'')&&/every account/i.test(t[0]?.[1]||''));if(table){const rates={};for(const row of table.slice(1)){if(/^[1-4]$/.test(row[0]))rates[row[0]]=Number(row[1]?.match(/(\d+)%/)?.[1]);}const fifth=table.find(r=>r[0]==='5');if(Object.keys(rates).length===4&&fifth&&/40%.*5th account free/i.test(fifth[1]))for(const name of ['Elite','Reserve']){const p=make(name),policy={size:5,discountsByQuantity:rates,fifthDiscount:name==='Reserve'?50:100,fourDiscount:40,base:'list'};add(p,'bundle',policy,'Futures '+name+': '+table.map(r=>r.join(': ')).join(' | ')+(name==='Reserve'?' | Reserve: the 5th account is 50% off instead of free':''));plans.push(p);}}}
 const rule=u.pathname.match(/\/(?:184267(?:60-elite|56-reserve)|18446026-zero)-account-rules$/);if(rule){const name=u.pathname.includes('elite')?'Elite':u.pathname.includes('reserve')?'Reserve':'Zero',p=make(name);
 if(name!=='Zero'&&/end.of.day.*trailing drawdown/i.test(text))add(p,'drawdown','EOD',name+' Futures uses an end-of-day trailing drawdown');
 if(/No monthly or activation fees/i.test(text)){add(p,'activation',0,name+' Futures: No monthly or activation fees');add(p,'billing','once',name+' Futures: one-time purchase. No monthly or activation fees');}
 if(name==='Elite'){const one=text.match(/pass in (?:as little as )?one trading day/i),days=text.match(/3 days after your first trade/i);if(one)add(p,'days',1,'Elite Futures: '+one[0]);if(days)add(p,'fundedDays',3,'Elite Futures payout: '+days[0]);}
 else if(name==='Reserve'){const consistency=text.match(/best day can.t make up more than 50% of your total profit/i);if(consistency)add(p,'evaluationConsistency',50,'Reserve Futures: '+consistency[0]);const days=text.match(/at least 5 winning days/i);if(days)add(p,'fundedDays',5,'Reserve Futures payout: '+days[0]);}
 if(name==='Zero'){const intra=text.match(/funded Zero accounts always use an intraday trailing drawdown/i),consistency=text.match(/consistency rule.{0,30}30%.{0,15}40%.{0,15}50%/i);if(intra)add(p,'fundedDrawdown','INTRADAY',intra[0]);if(consistency)add(p,'evaluationConsistency',50,'Zero Futures evaluation: '+consistency[0]);}
 const quota=text.match(/less than 50% of your profit may come from trades held under 10 seconds/i);if(quota)add(p,'shortTradeQuota',{maxShortProfitPct:50,thresholdSeconds:10,strictLess:true},name+' Futures microscalping: '+quota[0]);
 if(p.observations.length)plans.push(p);
 }
 return plans;
}
module.exports={parse};
