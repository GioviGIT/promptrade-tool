const {test}=require('node:test'),a=require('node:assert/strict'),F=require('./wide-facts.cjs'),O=require('./opportunities.js'),M=require('./selection.js'),P=require('./preliminary.js'),seed=require('./seed-v02.json');
const at=new Date().toISOString(),firm=seed.firms.find(f=>f.id==='aqua');
const tuples=[['forex','one-step','standard','50k',282.75],['futures','One Step','flex','50k',152.83],['futures','One Step','standard','100k',350],['futures','One Step','standard','50k',186.67]];
const doc={url:'https://aquafunded.com/futures',title:'AquaFunded Futures',sourceType:'official',readAt:at,html:'<header>Cyber Monday 35 % off every account Use code CYBER FUTURES</header><script>self.__next_f.push('+JSON.stringify([1,JSON.stringify({priceOverrides:tuples})])+')</script>'};
test('Aqua public campaign is calculated from the exact Standard Futures 50K tuple, without CFD or Flex contamination',()=>{
 const plans=F.plansFrom(doc,firm),p=plans.find(p=>p.id==='aqua-official-standard-50k');a.ok(p);a.equal(p.plan,'Standard 50K');a.equal(p.observations.find(o=>o.field==='price').value,121.34);a.equal(p.observations.find(o=>o.field==='listPrice').value,186.67);a.equal(p.observations.find(o=>o.field==='coupon').value,'CYBER');a.equal(p.observations.find(o=>o.field==='price').method,'derived-official-campaign');
 a.equal(F.plansFrom({...doc,url:'https://aquafunded.com/forex'},firm).some(p=>p.id==='aqua-official-standard-50k'),false);
 const ambiguous={...doc,html:doc.html+'<script>'+JSON.stringify(['futures','One Step','standard','50k',200])+'</script>'};a.equal(F.plansFrom(ambiguous,firm).some(p=>p.id==='aqua-official-standard-50k'),false);
});
test('Proposal spending excludes unpriced offers instead of silently including them in the total',()=>{
 const s=structuredClone(seed);s.activePlayer='MIKI';s.firms=s.firms.filter(f=>['aqua','fundednext'].includes(f.id));s.accounts=[];
 for(const [key,n]of [['aqua',2],['fundednext',3]])for(let i=0;i<n;i++)s.accounts.push({id:key+i,player:'MIKI',firmKey:key,phase:'funded'});s.accounts.push({id:'aqua-eval',player:'MIKI',firmKey:'aqua',phase:'challenge'});
 s.firms.find(f=>f.id==='fundednext').offer={finalPrice:134.99,status:'pending',verifiedAt:at,source:'https://example.com/futures',proof:'50K evaluation price $134.99'};
 s.wideResearch={plans:F.plansFrom(doc,firm)};let r=O.build(s,M,P),aqua=r.rows.find(x=>x.companyKey==='aqua');a.equal(aqua.qty,5);a.equal(aqua.lot.total,606.7);a.equal(r.total,876.68);a.equal(r.missingPrices.length,0);a.equal(r.confirmed,0);
 s.wideResearch={plans:[]};r=O.build(s,M,P);a.equal(r.total,269.98);a.equal(r.selected,2);a.equal(r.rows.find(x=>x.companyKey==='aqua').qty,0);a.equal(r.deficit,18);a.equal(r.missingPrices.length,0);
});
