'use strict';
const N=require('./network.cjs'),P=require('./public-data.cjs'),round=n=>Math.round(n*100)/100;
const TARGETS=[['found-the5ers','The5ers','Day Trade 50K','https://the5ers.com/futures/'],['found-ftmo','FTMO','Growth 50K','https://ftmo.com/en/futures/comparison-table/'],['found-uprofit','UProfit','Day Soft 50K','https://uprofit.com/'],['found-tradeday','TradeDay','Quick Pay 50K','https://tradeday.com/'],['found-topone','Top One','Elite Daily 50K','https://toponefutures.com/'],['found-phidias','Phidias','Fundamental 50K','https://phidiaspropfirm.com/accounts']].map(([id,name,plan,url])=>({id,companyKey:id,name,plan,sources:[{url},...(id==='found-phidias'?[{url:'https://phidiaspropfirm.com/rules'}]:[])]}));
function parse(doc,firm,record){let u;try{u=new URL(doc.url);}catch{return [];}const text=N.plain(doc.html||''),out=[],make=(plan=firm.plan,suffix='target',platform=null)=>({id:(firm.companyKey||firm.id)+'-extra-'+suffix,company:firm.name,companyKey:firm.companyKey||firm.id,plan,platform,size:50000,observations:[],signals:[]}),add=(p,field,value,evidence,extra={})=>p.observations.push(record(p,doc,field,value,evidence,{sourceName:(firm.name+' Futures / '+p.plan+' | '+(doc.title||u.hostname)).slice(0,180),...extra}));
 const quote=(p,price,base,code,evidence,conditions={},checks=[])=>{add(p,'price',price,p.plan+' / price $'+price+' / '+evidence,{coupon:code,conditions,checks});if(base)add(p,'listPrice',base,p.plan+' / list price $'+base);if(code)add(p,'coupon',code,p.plan+' / code '+code);};
 if(u.hostname==='blueguardian.com'&&u.pathname==='/home'){
  const rows=P.productRecords(doc.html).filter(r=>r.market==='futures'&&r.amount===50000),coupon=text.slice(0,1000).match(/Code:\s*([A-Z0-9]+)/)?.[1]||'';
  for(const name of ['elite','reserve','zero','direct']){const group=rows.filter(r=>r.plan===name);if(!group.length||new Set(group.map(r=>r.currentPrice)).size!==1||new Set(group.map(r=>r.originalPrice)).size!==1)continue;const p=make(name[0].toUpperCase()+name.slice(1)+' 50K','common-'+name);quote(p,group[0].currentPrice,group[0].originalPrice,coupon,'Futures 50K; identical public prices on '+group.map(r=>r.platform).join(', '),{customer:'unknown'});out.push(p);}
 }
 if(u.hostname==='the5ers.com'&&u.pathname==='/futures/'){
  const m=text.match(/DayTrade Popular \$50K Evaluation Phase Pro Stage[^]{0,800}?\$(\d+) One-Time/);if(m){const p=make('Day Trade 50K');quote(p,+m[1],null,'',m[0],{billing:'once'});add(p,'billing','once','Day Trade 50K One-Time');add(p,'drawdown','EOD',m[0]);const days=m[0].match(/(?:Qualifying Days )?(\d+) days, \$150/);if(days)add(p,'days',+days[1],'Day Trade 50K evaluation Qualifying Days '+days[0]);out.push(p);}
 }
 if(u.hostname==='ftmo.com'&&u.pathname==='/en/futures/comparison-table/'){
  const m=text.match(/Monthly Subscription\s*\$(\d+)\s*\$(\d+)\s*\$(\d+)\s*\$(\d+)\s*\$(\d+)\s*\$(\d+)/);if(m&&/Growth/.test(text)){const p=make('Growth 50K');quote(p,+m[1],null,'','FTMO Futures Growth 50K monthly subscription $'+m[1],{billing:'monthly'});add(p,'billing','monthly','FTMO Futures Growth monthly subscription');if(/Every account No Activation Fee/.test(text))add(p,'activation',0,'FTMO Futures Growth: Every account No Activation Fee');if(/Consistency Rule ≤ 40% ≤ 50%/.test(text))add(p,'evaluationConsistency',40,'FTMO Futures Growth evaluation Consistency Rule ≤ 40%');out.push(p);}
 }
 if(u.hostname==='uprofit.com'&&u.pathname==='/'){
  const m=text.match(/Day Soft Day Soft Day Flex 50 K \$\s*(\d+) \$\s*(\d+) \/ Month/);if(m){const p=make('Day Soft 50K');quote(p,+m[2],+m[1],'','DAY 2.0 Soft 50K automatic 40% discount, displayed price',{billing:'monthly'});add(p,'billing','monthly','DAY Soft 50K / Month');add(p,'evaluationConsistency',50,'DAY Soft evaluation 50% Consistency');if(/\$0 activation fee/.test(text))add(p,'activation',0,'DAY 2.0 $0 activation fee');out.push(p);}
 }
 if(u.hostname==='tradeday.com'&&u.pathname==='/'){
  const m=text.match(/(Rithmic|Tradovate) Quick Pay (?:Most Popular|New) End of Day 50k \$\s*(\d+) \$\s*(\d+) one-time fee[^]{0,450}?Consistency (\d+)% Min Trading Days (\d+)/);if(m){const p=make('Quick Pay 50K','eod',m[1]);p.option='eod-both';quote(p,+m[3],+m[2],text.match(/Use code (\w+)/)?.[1]||'',m[0],{billing:'once'},['Prezzo pubblicizzato arrotondato; variante EOD anche nel funded']);add(p,'days',+m[5],m[0]);add(p,'evaluationConsistency',+m[4],m[0]);add(p,'drawdown','EOD',m[0]);add(p,'billing','once','Quick Pay one-time fee');out.push(p);}
 }
 if(u.hostname==='toponefutures.com'&&u.pathname==='/'){
  const m=text.match(/\$50K Evaluation Daily Payouts No Activation Fee \$(\d+) \$(\d+) 45% OFF[^]{0,500}?Consistency on Eval (\d+)%/);if(m&&/45% OFF Elite Daily/.test(text)&&/XMAS/.test(text)){const p=make('Elite Daily 50K');quote(p,round(+m[1]*.55),+m[1],'XMAS','Elite Daily 50K 45% off list $'+m[1],{billing:'once'});add(p,'evaluationConsistency',+m[3],m[0]);add(p,'activation',0,m[0]);add(p,'billing','once','Elite Daily One time fee');out.push(p);}
 }
 if(u.hostname==='alpha-futures.com'&&u.pathname==='/product/standard'){
  const m=text.match(/50K Standard Eval \$(\d+) \/month/),promo=text.slice(0,400).match(/([A-Z0-9]+) (\d+)% off all accounts/);if(m&&promo){const p=make('Standard 50K');quote(p,round(+m[1]*(1-+promo[2]/100)),+m[1],promo[1],m[0]+' / '+promo[0],{billing:'monthly'});add(p,'billing','monthly',m[0]);add(p,'days',2,'Standard 50K Minimum Trading Days 2');add(p,'evaluationConsistency',50,'Standard 50K evaluation Consistency Rule 50%');out.push(p);}
 }
 if(u.hostname==='phidiaspropfirm.com'&&u.pathname==='/accounts'){
  const m=(doc.html||'').match(/window\.phidiasPromo\s*=\s*/);if(m)try{const d=P.literalAt(doc.html,m.index+m[0].length).value,base=d.prices?.fundamental_50k?.otp,off=d.discounts?.otp?.fundamental_50k;if(d.currency==='usd'&&base>0&&off>0&&off<100&&d.code){const p=make('Fundamental 50K');p.option='one-time-no-activation';quote(p,round(base*(1-off/100)),base,d.code,'Fundamental 50K OTP / '+off+'% discount from the public USD configurator',{billing:'once'},['Codice del configuratore pubblico: confermare eventuale codice promozionale successivo']);add(p,'billing','once','Fundamental OTP one-time');add(p,'activation',0,'Fundamental one-time payment: no activation fee');out.push(p);}}catch{}
 }
 if(u.hostname==='phidiaspropfirm.com'&&u.pathname==='/rules'){
  const m=text.match(/Fundamental 50K — Min\. Trading Days \(Eval\)\s*(\d+)/);if(m){const p=make('Fundamental 50K');p.option='activation-unspecified';add(p,'days',+m[1],m[0],{scopeLevel:'program'});const funded=text.match(/Fundamental accounts[^.]{0,500}?require (\d+) minimum trading days during evaluation and (\d+) minimum days on the funded/);if(funded)add(p,'fundedDays',+funded[2],funded[0],{scopeLevel:'program'});out.push(p);}
 }
 if(u.hostname==='promo.fundednext.com'&&u.pathname==='/futures-flex-challenge'){
  const m=text.match(/Flex \$50K 47% OFF \$(\d+\.\d+) \$(\d+\.\d+) With code ([A-Z0-9]+)/);if(m&&/first two accounts with code/.test(text)){const p=make('Flex Challenge 50K');quote(p,+m[1],+m[2],m[3],m[0],{remainingUses:2,billing:'once'},['Riservato ai primi due acquisti Flex; verificare usi residui e prezzo dei conti successivi']);add(p,'evaluationConsistency',40,'Flex Challenge evaluation 40% consistency applies in the Challenge only');add(p,'billing','once','Flex one-time fee');out.push(p);}
 }
 return out;
}
module.exports={parse,TARGETS};
