const {test}=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const M=require('./selection.js'),O=require('./opportunities.js'),P=require('./preliminary.js'),UX=require('./desk-ux.js'),seed=require('./seed-v02.json');
test('Catalog renders every configured firm by default, including companies with no available purchases',()=>{
 const s=structuredClone(seed);s.activePlayer='TEST';s.accounts=[];
 for(const key of ['apex','lucid','mff','tradeify'])for(let i=0;i<5;i++)s.accounts.push({id:key+i,firmKey:key,player:'TEST',phase:'challenge'});
 const ctx=vm.createContext({s,M,DeskOpportunities:O,DeskPreliminary:P,DeskUX:UX,E:x=>String(x??''),money:x=>String(x),select:()=>'',document:{addEventListener(){},querySelector(){return null;}},location:{protocol:'file:'},setInterval(){}});
 vm.runInContext(fs.readFileSync(__dirname+'/comparison-ui.js','utf8'),ctx);
 const html=vm.runInContext('opportunities()',ctx);
 for(const name of ['Apex Trader Funding','Lucid Trading','MyFundedFutures','Tradeify'])a.ok(html.includes('>'+name+'<'),name+' must remain visible');
 a.ok(html.includes('Gruppo challenge già coperto'));a.ok(html.includes('>Escludi</th>'));
});
