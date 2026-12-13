'use strict';
const test=require('node:test'),a=require('node:assert/strict'),L=require('./live-risk.js'),O=require('./opportunities.js'),M=require('./selection.js'),P=require('./preliminary.js'),F=require('./spark-flow.js');
function fixture(){
 const s=structuredClone(require('./seed-v02.json'));
 s.activePlayer='GIOVI';s.accounts=['GIOVI','MIKI'].map(player=>({player,id:player,firmKey:'lucid',phase:'funded'}));
 for(const f of s.firms)f.offer={finalPrice:110,status:'pending',verifiedAt:new Date().toISOString(),source:'https://example.com/futures',proof:'50K evaluation price $110'};
 return s;
}
test('Official links, eight dimensions and no guessed scores',()=>{
 a.equal(L.criteria.reduce((sum,c)=>sum+c[1],0),100);
 for(const d of Object.values(L.profiles)){
 a.ok(d.sources.length);for(const link of d.sources)a.equal(new URL(link).protocol,'https:');
 a.equal(d.cells.length,8);a.equal(d.score,d.cells.includes(null)?null:d.cells.reduce((n,x)=>n+x.pts,0));
 }
 a.equal(L.profiles.lucid.score,null);a.equal(L.profiles.e8.score,0);a.equal(L.profiles.apex.score,85);
});
test('Same firm, different rules, unknown variants fail closed',()=>{
 const lookup=plan=>L.lookup({companyKey:'blueguardian',plan});
 a.equal(lookup('Zero 50K').id,'zero');a.equal(lookup('Express 50K').id,'express');
 a.equal(lookup('Elite Plus 50K'),null);
 a.equal(L.assess({companyKey:'new'}, {mode:'strict',max:100,ids:[]}).reason,'Regole Live incomplete');
});
test('Live preference is scoped to one Player, also constrains manual choices and invalidates the proposal',()=>{
 const s=fixture(),before=F.signature(s);
 s.livePrefs={GIOVI:{mode:'strict',ids:['lucid'],max:100}};a.notEqual(F.signature(s),before);
 s.weeklyChoices={GIOVI:{'catalog-lucid':{qty:5}}};a.equal(F.prepare(s,M,O,P).selected,0);
 s.activePlayer='MIKI';a.equal(L.prefs(s).mode,'off');a.ok(F.prepare(s,M,O,P).selected>0);
});
test('Threshold is inclusive, priority never assigns a score to incomplete plans, contract requires explicit proof',()=>{
 const p={mode:'strict',max:85,ids:[]},row={companyKey:'apex',plan:'EOD 50K'};
 a.equal(L.assess(row,p).reason,'');p.max=84;a.ok(L.assess(row,p).reason);
 p.mode='rank';a.equal(L.assess({companyKey:'new'},p).order,101);
 p.mode='contract';a.ok(L.assess({companyKey:'e8',plan:'Signature Futures 50K'},p).reason);
});
test('Retired offers stay excluded even without a filter',()=>{
 const s=fixture(),r=O.build(s,M,P);a.equal(r.rows.find(x=>x.companyKey==='aqua').max,0);
});
