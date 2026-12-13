const {test}=require('node:test'),a=require('node:assert/strict'),F=require('./wide-facts.cjs'),O=require('./opportunities.js'),M=require('./selection.js'),P=require('./preliminary.js'),seed=require('./seed-v02.json');
const at=new Date().toISOString(),firm=seed.firms.find(f=>f.id==='blueguardian');
function fixture(){const plans=[];for(const [url,html]of [
 ['https://blueguardian.com/home?market=futures','<script>window.products='+JSON.stringify([{market:'futures',plan:'elite',accountType:'standard',amount:50000,platform:'tradovate',currentPrice:149,originalPrice:198.67}])+'</script>'],
 ['https://blueguardian.com/faq/articles/18426760-elite-account-rules','<h1>Elite account rules</h1><p>Elite Futures evaluation: pass in as little as one trading day. End-of-day trailing drawdown. Payout 3 days after your first trade. No monthly or activation fees. Microscalping: less than 50% of your profit may come from trades held under 10 seconds.</p>'],
 ['https://blueguardian.com/faq/articles/18426642-futures-bundle-discounts','<h1>Futures bundle discounts</h1><table><tr><th>Accounts in your order</th><th>Discount on every account</th></tr><tr><td>1</td><td>25% off</td></tr><tr><td>2</td><td>30% off</td></tr><tr><td>3</td><td>35% off</td></tr><tr><td>4</td><td>40% off</td></tr><tr><td>5</td><td>40% off, plus the 5th account free</td></tr></table><p>Reserve: the 5th account is 50% off instead of free</p>']])plans.push(...F.plansFrom({url,html,sourceType:'official',readAt:at,title:'Blue Guardian Futures'},firm));return F.merge(plans);}
test('Fresh Elite pricing, rules and cart discounts can fill three spare places without activating legacy Standard',()=>{
 const s=structuredClone(seed);s.firms=[structuredClone(firm)];s.activePlayer='MIKI';s.accounts=[];s.criteria.target=3;s.wideResearch={plans:fixture()};let r=O.build(s,M,P),elite=r.rows.find(x=>x.plan==='Elite 50K'&&x.platform);
 a.ok(elite);a.equal(elite.rules.days.value,1);a.equal(elite.rules.fundedDays.value,3);a.equal(elite.qty,3);a.equal(elite.lot.unit,129.14);a.equal(elite.lot.total,387.42);a.equal(elite.confirmedQty,0);a.equal(s.firms[0].active,false);
 // A conflicting old list price must not replace the basis accompanying the chosen fresh quote.
 s.wideResearch.plans.find(p=>p.platform).observations.push({field:'price',value:136,size:50000,association:'matched',source:'https://blueguardian.com/futures',evidence:'Elite 50K evaluation price $136',consultedAt:'2026-01-01'});s.wideResearch.plans.find(p=>p.platform).observations.push({field:'listPrice',value:209,size:50000,association:'matched',source:'https://blueguardian.com/futures',evidence:'Elite 50K list price $209',consultedAt:'2026-01-01'});r=O.build(s,M,P);a.equal(r.rows.find(x=>x.qty).quote.price,149);a.equal(r.rows.find(x=>x.qty).lot.total,387.42);
 s.criteria.rejectShortTradeQuotas=true;a.equal(O.build(s,M,P).selected,0);
});
test('A five-account discount is never applied to a partial purchase',()=>{
 const s=structuredClone(seed);s.firms=[];s.activePlayer='TEST';s.accounts=[];s.criteria.target=3;s.wideResearch={plans:fixture()};s.criteria.maxPrice=120;a.equal(O.build(s,M,P).selected,0);
 s.criteria.target=5;const r=O.build(s,M,P),row=r.rows.find(x=>x.qty);a.equal(row.qty,5);a.equal(row.lot.total,476.8);
});
test('Reserve evaluation consistency and Zero funded intraday drawdown remain incompatible with saved requirements',()=>{
 const s=structuredClone(seed);s.firms=[];s.accounts=[];s.activePlayer='TEST';
 const reserve=F.plansFrom({url:'https://blueguardian.com/faq/articles/18426756-reserve-account-rules',html:'<h1>Reserve account rules</h1><p>Your best day can’t make up more than 50% of your total profit. No monthly or activation fees. Payout after at least 5 winning days.</p>',sourceType:'official',readAt:at},firm);
 const zero=F.plansFrom({url:'https://blueguardian.com/faq/articles/18446026-zero-account-rules',html:'<h1>Zero account rules</h1><p>Funded Zero accounts always use an intraday trailing drawdown.</p>',sourceType:'official',readAt:at},firm);
 s.wideResearch={plans:F.merge([...reserve,...zero])};const r=O.build(s,M,P);a.ok(r.rows.find(x=>x.plan==='Reserve 50K').incompatible.some(x=>x.includes('Consistency evaluation')));a.ok(r.rows.find(x=>x.plan==='Zero 50K').incompatible.some(x=>x.includes('Trailing funded')));
});
test('MIKI example keeps twelve saved challenges, adds five IQ and uses a three-account Elite quote to reach twenty',()=>{
 const s=structuredClone(seed);s.activePlayer='MIKI';s.firms=s.firms.filter(f=>['lucid','futureselite','fundednext','blueguardian'].includes(f.id));s.accounts=[];
 for(const [key,n]of [['lucid',1],['futureselite',2],['fundednext',3]])for(let i=0;i<n;i++)s.accounts.push({id:key+i,player:'MIKI',firmKey:key,phase:'funded'});
 s.accounts.push({id:'futureselite-eval',player:'MIKI',firmKey:'futureselite',phase:'challenge'});
 for(const [id,price]of [['lucid',126],['futureselite',121.34],['fundednext',134.99]])s.firms.find(f=>f.id===id).offer={finalPrice:price,status:'pending',verifiedAt:at,source:'https://example.com/futures',proof:'50K evaluation price $'+price};
 s.weeklyChoices={MIKI:{'catalog-lucid':{qty:5},'catalog-futureselite':{qty:5},'catalog-fundednext':{qty:2}}};
 s.wideResearch={plans:[...fixture(),{id:'iq',company:'IQ Capital',companyKey:'iqcapital',plan:'Flex Futures 50K',size:50000,targetVariant:true,observations:[{field:'price',value:139,size:50000,association:'matched',source:'https://www.iqcapital.io/pricing',sourceName:'IQ Capital Futures',consultedAt:at,evidence:'Flex Futures 50K evaluation price $139'}]}]};
 const r=O.build(s,M,P),elite=r.rows.find(x=>x.plan==='Elite 50K'&&x.qty);a.equal(r.selected,20);a.equal(r.rows.find(x=>x.companyKey==='iqcapital').qty,5);a.equal(elite.qty,3);a.equal(elite.lot.total,387.42);a.equal(r.confirmed,0);
});
