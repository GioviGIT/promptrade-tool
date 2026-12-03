const {test}=require('node:test'),a=require('node:assert/strict'),F=require('./wide-facts.cjs'),O=require('./opportunities.js'),M=require('./selection.js'),P=require('./preliminary.js'),X=require('./exclusions.js');
const at=new Date().toISOString(),firm=(companyKey,name)=>({companyKey,name}),read=(url,html,f)=>F.plansFrom({url,html,readAt:at,sourceType:'official'},f),state=plans=>{const s=structuredClone(require('./seed-v02.json'));s.accounts=[];s.firms=[];s.activePlayer='GIOVI';s.wideResearch={plans};return s;};
test('Aqua help center identity is scoped to its own path, never the entire shared Intercom domain',()=>{
 const R=require('./source-relevance.js'),f=firm('aqua','Aqua Futures');a.equal(R.relevant({url:'https://intercom.help/aquafutures-help-center/en/articles/16941660-payout-policy',title:'Payout Policy'},f),true);a.equal(R.relevant({url:'https://intercom.help/another-company/en/articles/123-standard-account-rules',title:'Standard Account Rules'},f),false);
});
test('Instant Reserve uses its live public price without assigning an inconsistent coupon, and remains outside challenge allocation',()=>{
 const drop={name:'Instant Reserve 50K',market:'futures',status:'live',isActive:true,live:{price:399,listPrice:570,purchaseNote:'5% off 5 accounts'},planSelector:{coupon:{code:'BG25'},maxPerTrader:5,bundleMinUnits:5,bundleDiscountPercent:5,accountRules:[{label:'Max Loss',value:'$2500 EOD Trailing'}],rewardRules:[{label:'Minimum Trading Days',value:'7',tooltip:'7 qualifying days'}]}};
 const plans=read('https://blueguardian.com/home?market=futures',JSON.stringify({labsDrops:[drop]}),firm('blueguardian','Blue Guardian Futures')),p=plans.find(p=>p.id.includes('-specific-'));
 a.equal(p.observations.find(o=>o.field==='price').value,399);a.equal(p.observations.some(o=>o.field==='coupon'),false);a.equal(p.observations.find(o=>o.field==='couponReference').association,'ambiguous');
 const row=O.build(state([p]),M,P).rows[0];a.equal(row.quote.coupon,'');a.equal(row.previewLot.total,1895.25);a.equal(row.qty,0);a.equal(row.rules.fundedDays.value,7);
 drop.status='ended';a.equal(read('https://blueguardian.com/home?market=futures',JSON.stringify({labsDrops:[drop]}),firm('blueguardian','Blue Guardian Futures')).some(p=>p.id.includes('-specific-')),false);
});
test('Futureify Flex current price and bundle do not override the evaluation consistency rule',()=>{
 const plans=read('https://futureify.com/','Flex POPULAR $116.35 $179 For $50K account 35% off with code DEC35 Copied! Bundle of 5: $98.45 each account Activation Fee None Consistency Rule 50% Payout Frequency Every 5 winning days',firm('fxify','FXIFY Futures')),p=plans.find(p=>p.id.includes('-specific-')),row=O.build(state([p]),M,P).rows[0];
 a.equal(row.company,'Futureify (FXIFY Futures)');a.equal(row.quote.price,116.35);a.equal(row.quote.coupon,'DEC35');a.equal(row.previewLot.total,492.25);a.equal(row.qty,0);a.ok(row.incompatible.some(x=>x.includes('Consistency')));
 a.equal(read('https://futureify.com/','Direct $116.35 For $50K account WELCOME40',firm('fxify','FXIFY Futures')).some(p=>p.id.includes('-specific-')),false);
});
test('Invalid product headings and qualified phases are removed from the commercial catalog, preserving evidence separately',()=>{
 const plans=[['iqcapital','IQ Capital','USD account 50K'],['alpha','Alpha Futures','Zero Qualified No Fee Once Qualified 50K']].map(([companyKey,company,plan],i)=>({id:'invalid-'+i,companyKey,company,plan,observations:[]}));const s=state(plans);s.accounts=[{id:'keep',player:'GIOVI',firmKey:'alpha',phase:'funded'}];const before=JSON.stringify(s.accounts),result=O.build(s,M,P);a.equal(result.rows.length,0);a.equal(result.signals.length,2);a.equal(JSON.stringify(s.accounts),before);
});
test('Aqua aliases merge into one current plan and obey the same Player exclusion',()=>{
 const s=state([{id:'alias',companyKey:'found-aquafunded',company:'AquaFunded',plan:'One Step Standard 50K',observations:[]}]);const seed=require('./seed-v02.json');s.firms=[structuredClone(seed.firms.find(f=>f.companyKey==='aqua'))];const r=O.build(s,M,P);a.equal(r.rows.length,1);a.equal(r.rows[0].plan,'Standard 50K');X.set(s,'aqua',true,'Passato live');a.equal(O.build(s,M,P).rows[0].max,0);
});
test('Renamed Standard is removed when its current Elite counterpart is available, without reusing Standard prices',()=>{
 const obs={field:'price',value:139.07,evidence:'Elite 50K price $139.07',source:'https://blueguardian.com/home?market=futures',consultedAt:at,association:'matched'};const s=state([{id:'old-standard',companyKey:'blueguardian',company:'Blue Guardian Futures',plan:'Standard 50K · candidata',observations:[]},{id:'current-elite',companyKey:'blueguardian',company:'Blue Guardian Futures',plan:'Elite 50K',observations:[obs]}]),r=O.build(s,M,P);a.equal(r.rows.length,1);a.equal(r.rows[0].plan,'Elite 50K');a.equal(r.rows[0].quote.price,139.07);a.equal(r.signals.length,1);
});
test('Halcyon incomplete option prices remain absent rather than being presented as the configured challenge price',()=>{
 const h='Deal Summary Firm Halcyon Trader Funding Challenge 50k Prime (EOD) Account Size $50K Original Price $227 Discount (48%) -$108.96 Total $118.04 Coupon Code TRUSTED';const plans=read('https://thetrustedprop.com/checkout/halcyon-trader-funding',h,firm('halcyon','Halcyon Trader Funding')),s=state(plans);for(const row of O.build(s,M,P).rows)a.equal(row.quote,null);
});
