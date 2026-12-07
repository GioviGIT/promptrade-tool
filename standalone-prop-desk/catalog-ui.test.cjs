const {test}=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const M=require('./selection.js'),O=require('./opportunities.js'),P=require('./preliminary.js'),UX=require('./desk-ux.js'),seed=require('./seed-v02.json');
test('Catalog renders every configured firm by default, including companies with no available purchases',()=>{
 const s=structuredClone(seed);s.activePlayer='TEST';s.accounts=[];
 for(const key of ['apex','lucid','mff','tradeify'])for(let i=0;i<5;i++)s.accounts.push({id:key+i,firmKey:key,player:'TEST',phase:'challenge'});
 const ctx=vm.createContext({s,M,DeskSourceRelevance:require('./source-relevance.js'),publicLink:(url,label)=>url?'<a href="'+url+'">'+(label||url)+'</a>':'URL non disponibile',DeskOpportunities:O,DeskPreliminary:P,DeskUX:UX,E:x=>String(x??''),money:x=>String(x),select:()=>'',document:{addEventListener(){},querySelector(){return null;}},location:{protocol:'file:'},setInterval(){}});
 vm.runInContext(fs.readFileSync(__dirname+'/comparison-ui.js','utf8'),ctx);
 const html=vm.runInContext('opportunities()',ctx);
 for(const name of ['Apex Trader Funding','Lucid Trading','MyFundedFutures','Tradeify'])a.ok(html.includes('>'+name+'<'),name+' must remain visible');
 a.ok(html.includes('Gruppo challenge già coperto'));a.ok(html.includes('>Escludi</th>'));
});

test('Catalog and configured rules expose direct verification links instead of hiding registered URLs',()=>{
 const s=structuredClone(seed),ctx=vm.createContext({s,M,DeskSourceRelevance:require('./source-relevance.js'),DeskOpportunities:O,DeskPreliminary:P,DeskUX:UX,E:x=>String(x??''),money:x=>String(x),select:()=>'',dateOr:x=>x||'Data non disponibile',publicLink:(url,label)=>url?'<a href="'+url+'">'+(label||url)+'</a>':'URL non disponibile',document:{addEventListener(){},querySelector(){return null;}},location:{protocol:'file:'},setInterval(){}});
 vm.runInContext(fs.readFileSync(__dirname+'/comparison-ui.js','utf8'),ctx);const html=vm.runInContext('opportunities()',ctx);a.match(html,/href="https:\/\/apextraderfunding.com\/">Sito della prop/);
 ctx.row={observations:[],rules:{days:{value:1,status:'pending',source:'https://tradeify.co/',date:'2026-12-03T10:00:00Z'}}};const rules=vm.runInContext('offerEvidence(row)',ctx);a.match(rules,/href="https:\/\/tradeify.co\/">Fonte del dato configurato/);a.doesNotMatch(rules,/Fonte non trovata/);
 const links=vm.runInContext('verificationLinks({companyKey:"lucid",observations:[]})',ctx);a.match(links,/https:\/\/lucidtrading.com\//);a.match(links,/Fonte specifica del prezzo non associata/);
});

test('Update log exposes monitor source URLs even if there has been no successful read',()=>{
 const s=structuredClone(seed),f=s.firms[0],url=f.sources[0].url,ctx=vm.createContext({s,M,net:{sources:[{id:f.id,status:'error',error:'HTTP 403'}]},wideState:{saved:{}},E:x=>String(x??''),dateOr:x=>x||'Data non disponibile',publicLink:(url,label)=>'<a href="'+url+'">'+(label||url)+'</a>'});
 const body=fs.readFileSync(__dirname+'/app-v02.js','utf8').split('\n').find(line=>line.startsWith('function sourceResults(){'));vm.runInContext(body,ctx);const html=vm.runInContext('sourceResults()',ctx);a.ok(html.includes('href="'+url+'"'));a.match(html,/Lettura non riuscita/);a.match(html,/Data non disponibile/);
});

test('Empty rule grids are omitted and stale prices remain in a closed archive without selection buttons',()=>{
 const s=structuredClone(seed);s.firms=[];s.accounts=[];s.activePlayer='MIKI';s.wideResearch={plans:[{id:'expired-plan',company:'IQ Capital',companyKey:'iqcapital',plan:'Flex Futures 50K',observations:[{field:'price',value:139,evidence:'Flex Futures 50K price $139',source:'https://www.iqcapital.io/pricing',sourceName:'IQ Capital Futures',consultedAt:'2020-01-01',association:'matched'}]}]};let html='';const ctx=vm.createContext({s,M,DeskSourceRelevance:require('./source-relevance.js'),DeskOpportunities:O,DeskPreliminary:P,DeskUX:UX,E:x=>String(x??''),money:x=>String(x),select:()=>'',dateOr:x=>x||'Data non disponibile',publicLink:(url,label)=>url?'<a href="'+url+'">'+(label||url)+'</a>':'URL non disponibile',open:(title,body)=>{html=body;},publicReferenceFor:()=>'',notice:()=>{},activity:{},document:{addEventListener(){},querySelector(){return null;}},location:{protocol:'file:'},setInterval(){}});
 vm.runInContext(fs.readFileSync(__dirname+'/comparison-ui.js','utf8'),ctx);vm.runInContext('openOpportunity("expired-plan")',ctx);a.match(html,/Prezzo da aggiornare/);a.match(html,/Archivio prezzi precedenti/);a.doesNotMatch(html,/data-pick-quote|Non trovato|Storico \/ scaduto|0 evidenze|rules-compare/);a.match(html,/non sono considerati soddisfatti/);
});
