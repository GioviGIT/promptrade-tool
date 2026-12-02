'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),M=require('./selection.js'),O=require('./opportunities.js'),Pre=require('./preliminary.js'),C=require('./catalog-data.js'),A=require('./accounting.cjs');
const FILE=path.join(__dirname,'.desk-workspace.json');
function reconcile(state,text,mode='merge'){
 const next=structuredClone(state),data=M.csv(text),map=M.mapping(data.header),fm={};
 if(!data.rows.length)throw Error('Contabilità vuota: inventario precedente conservato');
 for(const row of data.rows){const raw=row[map.firm];if(!raw)throw Error('Società mancante');const hits=next.firms.filter(f=>[f.name,f.companyKey].some(x=>M.normal(x)===M.normal(raw)));let key=[...new Set(hits.map(f=>f.companyKey))];if(key.length>1)throw Error('Associazione ambigua: '+raw);if(!key.length){const k=M.normal(raw);key=[k];next.firms.push({id:'accounting-'+k,companyKey:k,name:raw,plan:'50K · da identificare',active:false,candidate:true,days:null,drawdown:'?',activation:null,capacity:null,fundedDays:null,onDemand:null,rulesConfirmed:false,offer:null,billing:'?',eval:[],funded:[],sources:[],notes:'Società accounting: identità e piano da verificare'});}fm[raw]=key[0];}
 const incoming=M.accountsFromCSV(data,map,fm,state.activePlayer),ids=new Set(incoming.map(a=>JSON.stringify([a.player,a.id])));
 next.accounts=mode==='snapshot'?incoming:[...next.accounts.filter(a=>!ids.has(JSON.stringify([a.player,a.id]))),...incoming];
 next.availablePlayers=M.players(next);next.inventoryAt=new Date().toISOString();next.inventorySource='Accounting server · '+(mode==='snapshot'?'snapshot completo':'unione conservativa');M.validate(next);return next;
}
function result(s){const r=O.build(s,M,Pre);return {target:r.target,selected:r.selected,confirmed:r.confirmed,deficit:r.deficit,missingPrices:r.missingPrices.length,subtotal:r.subtotal,rows:r.rows.filter(x=>x.qty).map(x=>({company:x.company,plan:x.plan,qty:x.qty,price:x.quote?.price??null,total:x.lot.total,status:x.status,reason:x.reason})),queue:r.rows.filter(x=>x.max>0||x.f?.candidate).filter(x=>!x.quote||x.open.length).map(x=>({id:x.f?.id,company:x.company,plan:x.plan,missing:x.open,priceMissing:!x.quote})).slice(0,100)};}
function create(Activity,{file=FILE,accounting=A}={}){
 let doc={revision:0,state:null,run:null,history:[]},lock=false,saving=false;
 const ready=fs.readFile(file,'utf8').then(JSON.parse).then(x=>{doc=x;if(doc.run?.status==='running'){doc.run.status='interrupted';doc.run.finishedAt=new Date().toISOString();doc.run.error='Servizio riavviato: rilancia il flusso. Ultimo inventario valido conservato.';}}).catch(e=>{if(e.code!=='ENOENT')throw e;});
 async function persist(){await fs.mkdir(path.dirname(file),{recursive:true});try{await fs.copyFile(file,file+'.backup');}catch(e){if(e.code!=='ENOENT')throw e;}const tmp=file+'.tmp';await fs.writeFile(tmp,JSON.stringify(doc));await fs.rename(tmp,file);}
 async function save(state,revision){await ready;if(lock||saving)throw Error('Flusso in corso: attendi prima di modificare i dati');if(revision!==doc.revision)throw Error('Dati modificati da un’altra sessione: ricarica prima di salvare');M.validate(state);saving=true;try{doc.state=structuredClone(state);doc.revision++;await persist();return doc;}finally{saving=false;}}
 async function launch(mode='merge'){
 await ready;if(lock||saving||Activity.busy())throw Error('Un lavoro è già in corso');if(!doc.state)throw Error('Prima salva o migra il workspace del browser');if(!['merge','snapshot'].includes(mode))throw Error('Modalità importazione non valida');lock=true;
 const run=doc.run={id:require('node:crypto').randomUUID(),status:'running',startedAt:new Date().toISOString(),phases:[]};await persist();
 async function phase(label,owner,fn){const p={label,owner,status:'running',startedAt:new Date().toISOString()};run.phases.push(p);await persist();try{const detail=await fn();p.status='done';p.detail=detail;}catch(e){p.status='error';p.detail=e.message;throw e;}finally{p.finishedAt=new Date().toISOString();await persist();}}
 void (async()=>{try{
 await phase('1. Accounting','Motore',async()=>{const source=await accounting.source();doc.state=reconcile(doc.state,source.csv,mode);doc.revision++;return source.rows+' righe valide · '+mode+' · '+source.players.length+' Player';});
 let before;
 await phase('2. Fabbisogno','Motore',async()=>{before=result(doc.state);run.before=before;return before.selected+'/'+before.target+' proposte · '+before.confirmed+' confermabili · '+before.queue.length+' schede con lacune';});
 await phase('3. Ricerca mirata','Motore',async()=>{const ids=new Set(before.queue.map(x=>x.id).filter(Boolean)),firms=doc.state.firms.filter(f=>ids.has(f.id)).slice(0,100);if(!firms.length)return 'Nessuna lacuna ricercabile';const job=await Activity.launch('weekly',{keys:['network','rules','discovery','wide'],firms,settings:doc.state.wideSettings},'workflow');run.researchId=job.id;await persist();const deadline=Date.now()+30*60000;while(Activity.busy()){if(Date.now()>deadline)throw Error('Tempo massimo del coordinatore raggiunto; il lavoro fonti resta visibile in Attività');await new Promise(r=>setTimeout(r,1000));}const x=await Activity.snapshot();doc.state=C.applyFindings(doc.state,(x.catalog.results||[]).filter(r=>firms.some(f=>f.id===r.id)));for(const u of x.research.updates||[]){const f=doc.state.firms.find(f=>f.id===u.id);if(f&&u.priceResearch)f.priceResearch=u.priceResearch;}doc.state.wideResearch=x.wide;for(const f of doc.state.firms){const o=x.network.offers?.[f.id];if(o?.status==='verified'&&C.canAutoPrice(f)&&f.offer?.status!=='manual')f.offer=o;}doc.revision++;const done=x.history.find(j=>j.id===job.id);if(done?.status!=='done')run.partial=true;return 'Un ciclo limitato, massimo 100 schede. Esito fonti: '+(done?.status||'non disponibile')+'. Identità senza fonti certe restano da verificare.';});
 await phase('4. Proposta settimanale','Motore',async()=>{run.result=result(doc.state);return run.result.selected+'/'+run.result.target+' proposte · '+run.result.confirmed+' confermabili · '+run.result.deficit+' posti scoperti · '+run.result.missingPrices+' lotti senza prezzo';});
 run.status=run.partial||run.result.confirmed<run.result.target?'partial':'done';
 }catch(e){run.status='error';run.error=e.message;}finally{run.finishedAt=new Date().toISOString();doc.history=[structuredClone(run),...doc.history].slice(0,20);await persist();lock=false;}})();return run;
 }
 return {ready,read:async()=>{await ready;return doc;},save,launch,busy:()=>lock};
}
module.exports={create,reconcile,result};
