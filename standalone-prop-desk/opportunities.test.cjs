const {test}=require('node:test'),a=require('node:assert/strict'),Q=require('./field-quality.js'),F=require('./wide-facts.cjs'),O=require('./opportunities.js'),M=require('./selection.js'),P=require('./preliminary.js'),C=require('./catalog-agent.cjs'),seed=require('./seed-v02.json');
const fresh=()=>{const s=structuredClone(seed);s.accounts=[];s.activePlayer='ONE';s.criteria.maxFundedDays=6;s.criteria.fundedDaysRevision=20261103;return s;};
const at=new Date().toISOString();
test('New IQ Capital plans can fill a weekly shortfall without requiring a configured firm',()=>{
 const s=fresh();s.firms=[];s.activePlayer='MIKI';s.accounts=[{id:'elsewhere',player:'MIKI',firmKey:'other',phase:'funded'}];
 const doc={url:'https://www.iqcapital.io/pricing',sourceType:'official',readAt:at,html:'<h3>Flex – Futures</h3><ul><li>50K · $139 · Profit Target: $3,000 · Max Drawdown: $2,000</li></ul>'};
 const plans=F.plansFrom(doc,{id:'iqcapital',companyKey:'iqcapital',name:'IQ Capital',plan:'Flex Futures 50K'});s.wideResearch={plans:[...plans,{...structuredClone(plans[0]),id:'variant',platform:'Tradovate'}]};
 let result=O.build(s,M,P),row=result.rows.find(x=>x.qty);a.equal(row.plan,'Flex Futures 50K');a.equal(row.companyKey,'iqcapital');a.equal(row.qty,5);a.equal(row.lot.total,695);a.equal(row.confirmedQty,0);a.equal(result.rows.filter(x=>x.qty).length,1);a.equal(result.selected,5);
 // New candidates fill only spare places; saved quantities keep priority.
 const other={...structuredClone(seed.firms.find(f=>f.id==='aqua')),id:'other',companyKey:'other',offer:null};s.firms=[other];s.weeklyChoices={MIKI:{'catalog-other':{qty:5}}};s.criteria.target=10;result=O.build(s,M,P);a.equal(result.rows.find(r=>r.companyKey==='iqcapital'&&r.qty).qty,5);a.equal(result.rows.find(r=>r.id==='catalog-other').qty,5);
 s.criteria.target=5;result=O.build(s,M,P);a.equal(result.rows.find(r=>r.id==='catalog-other').qty,5);a.equal(result.rows.filter(r=>r.companyKey==='iqcapital').reduce((n,r)=>n+r.qty,0),0);
 s.weeklyChoices={};s.firms=[];s.criteria.target=20;
 s.purchaseStatus={MIKI:{iqcapital:{enabled:false,reason:'Bannato'}}};a.equal(O.build(s,M,P).selected,0);s.activePlayer='GIOVI';a.equal(O.build(s,M,P).selected,5);
 s.purchaseStatus.GIOVI={iqcapital:{enabled:true,maxNew:2}};a.equal(O.build(s,M,P).selected,2);
 s.purchaseStatus={};s.wideResearch.plans.forEach(p=>p.observations.forEach(o=>o.consultedAt='2020-01-01'));a.equal(O.build(s,M,P).selected,0);
});
test('A fresh applicable coupon table beats stale list pricing and proposes five Lucid for an existing Player',()=>{
 const s=fresh(),f=s.firms.find(f=>f.id==='lucid');s.firms=[f];s.criteria.maxPrice=140;s.accounts=[{id:'L1',player:s.activePlayer,firmKey:'lucid',phase:'funded'}];f.offer={...offer(140.4,''),verifiedAt:'2026-11-10T12:00:00Z'};
 const doc={url:'https://reviews.example/lucid-trading-promo',title:'Lucid Trading promo code',sourceType:'secondary',readAt:at,html:'<table><tr><th>Plan</th><th>Size</th><th>List price</th><th>With VAULT</th></tr><tr><td>LucidPro</td><td>25K</td><td>$116</td><td>$81.20</td></tr><tr><td>LucidPro</td><td>50K</td><td>$180</td><td>$126</td></tr><tr><td>LucidFlex</td><td>50K</td><td>$180</td><td>$100</td></tr></table>'};
 const plans=F.plansFrom(doc,f);s.wideResearch=require('./source-relevance.js').clean({plans,sources:[{url:doc.url,title:doc.title}]},s.firms);let r=O.build(s,M,P).rows.find(x=>x.f);
 a.equal(r.quote.price,126);a.equal(r.quote.coupon,'VAULT');a.equal(r.quote.sourceType,'secondary');a.equal(r.qty,5);a.equal(r.lot.total,630);a.equal(r.confirmedQty,0);a.ok(!r.candidates.some(q=>q.price===81.2||q.price===100));
 const p=s.wideResearch.plans.find(p=>p.plan==='LucidPro 50K');p.observations.push({...p.observations.find(o=>o.field==='price'),value:80,evidence:'LucidPro 50K evaluation price $80 first purchase only',conditions:{customer:'initial'}});r=O.build(s,M,P).rows.find(x=>x.f);a.equal(r.quote.price,126);a.equal(Q.check({field:'price',value:35.2,evidence:'LucidPro 50K is $35.20 less than this one'}).ok,false);
});
test('Lucid inventory allows five but the actual evaluation price still has to meet the saved budget',()=>{
 const s=fresh(),f=s.firms.find(f=>f.id==='lucid');s.firms=[f];f.offer=null;
 s.accounts=[{id:'L1',player:s.activePlayer,firmKey:'lucid',phase:'funded'}];
 const evidence='LucidPro 50K Evaluation price $140.40 List $192';
 f.agentResearch={items:[{field:'price',value:192,evidence,association:'matched',source:'https://reviews.example/lucid-trading',consultedAt:'2026-11-10T12:00:00Z'},{field:'listPrice',value:140.4,evidence,association:'matched',source:'https://reviews.example/lucid-trading',consultedAt:'2026-11-10T12:00:00Z'}]};
 s.criteria.maxPrice=140;let r=O.build(s,M,P).rows[0];a.equal(r.operational.qty,5);a.equal(r.quote.price,140.4);a.equal(r.qty,0);a.match(r.reason,/Prezzo fuori/);a.equal(r.quote.expired,true);
 s.criteria.maxPrice=141;r=O.build(s,M,P).rows[0];a.equal(r.qty,5);a.equal(r.confirmedQty,0);
 const parsed=F.observations({company:'Lucid Trading',plan:'Pro 50K'},{url:'https://reviews.example/lucid',sourceType:'secondary'},evidence+' One-Time Fee');a.ok(parsed.some(o=>o.field==='price'&&o.value===140.4));a.ok(parsed.some(o=>o.field==='listPrice'&&o.value===192));
});
function offer(price,coupon){return {finalPrice:price,coupon,source:'https://example.com/futures/50k',status:'pending',verifiedAt:at,proof:'50K challenge $'+price,remainingUses:null};}
test('A 25K nominal size cannot be a 25-dollar price and never leaks into scoped prices',()=>{
 a.equal(Q.check({field:'price',value:'25',evidence:'50K evaluation $25K account size'}).ok,false);
 const p={company:'Test',plan:'Pro 50K'},doc={url:'https://example.com/futures',sourceType:'official'};
 a.equal(F.observations(p,doc,'50K Price $25K One-Time Fee').filter(x=>x.field==='price').length,0);
 a.equal(Q.check({field:'price',value:'136',evidence:'50K evaluation costs $136.'}).ok,true);
});
test('Evaluation pass phrases and benchmark days cannot demonstrate funded payout or scalping',()=>{
 for(const [field,evidence]of [['fundedDays','Days to Pass 1'],['onDemand','Pass in One Day'],['scalping','Daily rewards from day one. No benchmark days required.']])a.equal(Q.check({field,value:'1',evidence}).ok,false);
 a.equal(Q.check({field:'onDemand',value:'true',evidence:'Payouts on demand'}).ok,true);
});
test('Archive article titles remain signals, not selectable commercial plans',()=>{
 const s=fresh();s.wideResearch={plans:['Funded Account FAQ 50K','program snapshot 50K','Before buying or resetting a 50K','rules by plan and phase 50K'].map((plan,i)=>({id:'article'+i,plan,company:'Test Futures',companyKey:'test',observations:[]}))};
 const r=O.build(s,M,P);a.equal(r.signals.length,4);a.ok(!r.rows.some(r=>r.companyKey==='test'));
});
test('Known 50K quotes survive incomplete rules and ambiguous other-size prices; manual values and inventory remain intact',()=>{
 const s=fresh(),fn=s.firms.find(f=>f.id==='fundednext'),fff=s.firms.find(f=>f.id==='fff');fn.offer=offer(134.99,'RAPID');fff.offer=offer(116.35,'FFF');fn.agentResearch={items:[{field:'price',value:'25',source:'https://example.com',evidence:'Account size $25K',status:'pending'},{field:'onDemand',value:'true',evidence:'Pass in One Day'}]};
 const before=JSON.stringify(s);const r=O.build(s,M,P);a.equal(r.rows.find(r=>r.f?.id==='fundednext').quote.price,134.99);a.equal(r.rows.find(r=>r.f?.id==='fff').quote.price,116.35);a.equal(r.rows.find(r=>r.f?.id==='fundednext').quote.coupon,'RAPID');a.equal(JSON.stringify(s),before);a.ok(r.rows.find(r=>r.f?.id==='fundednext').observations.some(o=>!o.quality.ok));
});
test('The chosen quote is identical in row, lot and CSV and never confirms incomplete rules',()=>{
 const s=fresh(),f=s.firms.find(f=>f.id==='fundednext');f.offer=offer(134.99,'RAPID');s.weeklyChoices={ONE:{['catalog-'+f.id]:{qty:2}}};let r=O.build(s,M,P),row=r.rows.find(r=>r.f?.id===f.id);
 a.equal(row.quote.price,134.99);a.equal(row.lot.total,269.98);a.equal(row.confirmedQty,0);a.match(O.csv(r),/134.99.*RAPID.*269.98/);a.equal(r.confirmed,0);
});
test('Player blocks, per-company maximum, target and single-use coupons constrain preliminary quantities',()=>{
 const s=fresh(),f=s.firms.find(f=>f.id==='fff');f.offer=offer(116.35,'FFF');s.weeklyChoices={ONE:{'catalog-fff':{qty:5}},TWO:{'catalog-fff':{qty:2}}};s.purchaseStatus={ONE:{fff:{enabled:false,reason:'Ban'}},TWO:{fff:{enabled:true,maxNew:2}}};a.equal(O.build(s,M,P).rows.find(r=>r.f?.id==='fff').qty,0);s.activePlayer='TWO';let row=O.build(s,M,P).rows.find(r=>r.f?.id==='fff');a.equal(row.qty,2);f.offer.remainingUses=1;row=O.build(s,M,P).rows.find(r=>r.f?.id==='fff');a.equal(row.lot.total,null);
});
test('Prices for different platforms and initial/returning customers are not indiscriminate conflicts',()=>{
 const s=fresh();s.wideResearch={plans:[{id:'a',company:'Tradeify',companyKey:'tradeify',plan:'Growth 50K',platform:'Tradovate',observations:[{field:'price',value:100,evidence:'Growth 50K evaluation $100',association:'matched',source:'https://example.com/first',consultedAt:at,conditions:{customer:'initial'}}]},{id:'b',company:'Tradeify',companyKey:'tradeify',plan:'Growth 50K',platform:'Rithmic',observations:[{field:'price',value:130,evidence:'Growth 50K evaluation $130',association:'matched',source:'https://example.com/returning',consultedAt:at,conditions:{customer:'returning'}}]}]};const r=O.build(s,M,P);a.ok(r.rows.some(r=>r.platform==='Tradovate'));a.ok(r.rows.some(r=>r.platform==='Rithmic'));a.ok(!r.rows.some(r=>r.priceConflicts.length));
});
test('The update summary reports changed useful values, not just observation counts',()=>{
 const s=fresh(),f=s.firms.find(f=>f.id==='fff');f.offer=offer(116.35,'FFF');const before=O.build(s,M,P);f.offer=offer(110,'FFF');const changes=O.delta(before,O.build(s,M,P));a.ok(changes.some(x=>x.type==='Prezzo trovato o cambiato'&&x.detail.includes('116.35 → 110')));
});
test('Discovered aliases cannot bypass a Player company ban or the same-company allocation limit',()=>{
 const s=fresh();s.purchaseStatus={ONE:{fff:{enabled:false,reason:'Ban'}}};s.wideResearch={plans:[{id:'family-new',company:'Funded Family',companyKey:'found-fundedfamily',plan:'Prime 50K',observations:[{field:'activation',value:0,evidence:'No Activation Fee for Futures',association:'matched',source:'https://example.com/futures'}]}]};const r=O.build(s,M,P).rows.find(r=>r.id==='family-new');a.equal(r.companyKey,'fff');a.equal(r.max,0);a.equal(r.status,'excluded');
});
test('A progressive five-pack uses its applicable average in budget, detail quote and exported price',()=>{
 const s=fresh();s.wideResearch={plans:[{id:'bundle',company:'New Futures',companyKey:'newfuture',plan:'Standard 50K',observations:[{field:'price',value:146,evidence:'Futures Standard 50K evaluation $146',association:'matched',source:'https://example.com/futures',consultedAt:at},{field:'listPrice',value:209,evidence:'Futures Standard 50K list price $209',association:'matched',source:'https://example.com/futures',consultedAt:at},{field:'bundle',value:{size:5,discountsByAccount:[25,30,35,40,100],base:'list'},evidence:'5 accounts Standard Futures 25/30/35/40/100% off list',association:'matched',source:'https://example.com/futures',consultedAt:at}]}]};s.weeklyChoices={ONE:{bundle:{qty:5}}};const out=O.build(s,M,P),r=out.rows.find(r=>r.id==='bundle');a.equal(r.max,5);a.equal(r.previewLot.unit,112.86);a.equal(r.lot.total,564.3);a.match(O.csv(out),/112.86.*564.3/);
});
test('A sourced scalping ban stays incompatible beside zero holding and a configured permissive rule',()=>{
 const s=fresh(),f=s.firms.find(f=>f.id==='fundednext');f.scalping={kind:'none'};f.agentResearch={items:[{field:'scalping',value:'prohibited',evidence:'No minimum holding time. Scalping is prohibited.',source:'https://example.com/futures',scope:{phase:'both',size:50000}}]};const r=O.build(s,M,P).rows.find(r=>r.f?.id===f.id);a.equal(r.max,0);a.ok(r.incompatible.some(x=>x.includes('Scalping')));a.equal(f.scalping.kind,'none');
});
test('A CFD or Forex page cannot provide Futures rule evidence just because the number matches',()=>{
 a.equal(Q.check({field:'activation',value:0,source:'https://fundednext.com/cfds',evidence:'No activation fee'}).ok,false);
 a.equal(Q.check({field:'onDemand',value:'true',source:'https://example.com/forex',evidence:'Payouts on demand'}).ok,false);
 a.equal(Q.check({field:'activation',value:0,source:'https://example.com/futures',evidence:'No Activation Fee'}).ok,true);
});
test('Original list price and first-order/returning quotes are distinct roles and conditions, not one conflict',()=>{
 const n=O.normalize({field:'price',value:'299.99',evidence:'50K Original price $299.99; discounted price $134.99',source:'https://example.com/futures'});a.equal(n.field,'listPrice');
 const s=fresh();s.wideResearch={plans:[{id:'conditions',company:'New Futures',companyKey:'newfutures',plan:'Pro 50K',observations:[{field:'price',value:90,evidence:'Futures Pro 50K evaluation $90',association:'matched',source:'https://example.com/first',consultedAt:at,conditions:{customer:'initial'}},{field:'price',value:120,evidence:'Futures Pro 50K evaluation $120',association:'matched',source:'https://example.com/returning',consultedAt:at,conditions:{customer:'returning'}}]}]};const r=O.build(s,M,P).rows.find(r=>r.id==='conditions');a.equal(r.priceConflicts.length,0);
});
