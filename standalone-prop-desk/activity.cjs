'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),{randomUUID}=require('node:crypto');
const now=()=>new Date().toISOString();
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function create({N,D,Research,Catalog,Wide,Agent,M,file=path.join(__dirname,'.desk-activity.json')}){
 let auxiliary=false,writes=Promise.resolve(),active=null,history=[],reports=new Map(),model={available:false,models:[],message:'Disponibilità da verificare'},modelAt=0,checking;
 const ready=fs.readFile(file,'utf8').then(JSON.parse).then(x=>{history=(x.history||[]).slice(0,20);if(x.active)history.unshift({...x.active,status:'interrupted',finishedAt:now(),phases:x.active.phases.map(p=>p.status==='running'?{...p,status:'interrupted',finishedAt:now()}:p)});}).catch(()=>{});
 function persist(){const payload=JSON.stringify({active:active?.status==='running'?active:null,history});const write=writes.catch(()=>{}).then(async()=>{const tmp=file+'.tmp';await fs.writeFile(tmp,payload);for(let i=0;;i++){try{await fs.rename(tmp,file);break;}catch(e){if(i>=5||!['EPERM','EACCES','EBUSY'].includes(e.code))throw e;await delay(30*(i+1));}}});writes=write;return write;}
 async function models(){if(!checking&&Date.now()-modelAt>15000)checking=Promise.resolve().then(()=>Agent.models()).then(x=>model=x,e=>model={available:false,models:[],message:e.message}).finally(()=>{modelAt=Date.now();checking=null;});return checking||model;}
 function progress(){const p=active?.phases.find(x=>x.status==='running');if(!p)return;const j=p.key==='catalog'?Catalog.status():p.key==='wide'?Wide.status():null;return j?{key:p.key,completed:j.completed,total:j.total,cancelRequested:!!j.cancelled,detail:[j.cancelled?'Interruzione richiesta':null,j.current,j.stage].filter(Boolean).join(' · ')}:null;}
 async function snapshot(token){await ready;const [network,discovery,research,catalog,wide]=await Promise.all([N.read(),D.read(),Research.read(),Catalog.read(),Wide.read()]);return {active,history,progress:progress(),model,modelAt,network,discovery,research,catalog,wide,analysis:reports.get(token)||null};}
 async function track(job,key,fn){const p=job.phases.find(x=>x.key===key);p.status='running';p.startedAt=now();await persist();try{Object.assign(p,await fn());}catch(e){p.status='error';p.detail=e.message;}p.finishedAt=now();await persist();}
 const finishSources=(sources,valid='ok')=>{const rows=sources||[],good=rows.filter(x=>x.status===valid).length;return {status:!good?'error':good<rows.length?'partial':'done',completed:rows.length,total:rows.length,detail:good+' fonti lette su '+rows.length};};
 async function wait(worker){while(worker.status().running)await delay(350);return worker.status();}
 const phases={network:'Monitor prezzi e fonti',rules:'Lettura delle regole',discovery:'Ricerca mirata di società',wide:'Ricerca ampia di piani e prezzi',catalog:'Lettura fonti ed estrazione AI delle schede',analysis:'Analisi del basket con il modello locale',basket:'Calcolo del basket'};
 async function launch(kind,data={},origin='user'){
   await ready;
   if(auxiliary||active||Catalog.status().running||Wide.status().running||Agent.isBusy())throw Error('Un lavoro è già in corso. Seguilo in Attività.');
   if(kind==='analysis'||kind==='catalog')throw Error('IA rimossa: usa la ricerca del motore');
   const keys=(data.keys||({weekly:['network','rules','discovery','wide','catalog','basket'],wide:['wide'],catalog:['catalog'],discovery:['discovery'],analysis:['basket','analysis'],network:['network','rules','discovery']}[kind])).filter(key=>!['catalog','analysis'].includes(key));
   if(!keys?.length)throw Error('Azione non disponibile');
   if(['weekly','wide','catalog'].includes(kind)&&(!Array.isArray(data.firms)||data.firms.length>100))throw Error('Catalogo non valido');
   const job=active={id:randomUUID(),kind,origin,status:'running',startedAt:now(),phases:keys.map(key=>({key,label:phases[key],status:'queued'}))};
   const actions={
     network:async()=>finishSources((await N.update()).sources),
     rules:async()=>finishSources((await Research.update()).sources),
     discovery:async()=>{const x=await D.update(),n=x.results.length;return {status:x.lastSuccessAt===x.checkedAt?n?'done':'empty':x.error?.startsWith('Ricerca parziale')?'partial':'empty',detail:x.error||n+' risultati',completed:x.queries?.length};},
     wide:async()=>{await Wide.start(data.firms,data.settings);const j=await wait(Wide),x=await Wide.read(),out=x.runSummary;return {status:j.error?'error':!out?.read?'error':!out.plans?'empty':'partial',completed:j.completed,total:j.total,detail:j.error||((out?.read??0)+' fonti lette, '+(out?.errors??0)+' errori in questo tentativo · '+x.plans.length+' piani archiviati; fonti e tentativi nel catalogo')};},
     catalog:async()=>{const m=await models();if(!m.available)return {status:kind==='catalog'?'error':'skipped',detail:m.message};await Catalog.start(data.firms,m.models.includes(data.model)?data.model:m.models[0]);const j=await wait(Catalog),found=j.results.reduce((n,r)=>n+(r.foundThisRun||0),0),errors=j.results.some(r=>r.errors?.length),incomplete=j.results.some(r=>!r.completeness?.complete);return {status:j.cancelled?'interrupted':j.error?'error':!found?(errors?'error':'empty'):errors||incomplete?'partial':'done',completed:j.completed,total:j.total,firmIds:j.results.map(r=>r.id),detail:j.error||found+' osservazioni raccolte · '+j.completed+' schede elaborate'};},
     basket:async()=>{if(!data.state)return {status:'done',detail:'Fonti consegnate al browser. Settimana ricalcola il basket con l’inventario del Player selezionato.'};const p=M.select(data.state);return {status:'done',detail:p.planned+' confermabili su '+p.target+' al momento della richiesta'};},
     analysis:async()=>{const m=await models();if(!m.available)return {status:'error',detail:m.message};const report=await Agent.analyze(data.state,m.models.includes(data.model)?data.model:m.models[0],fetch,data.question||'',data.goal||'weekly');if(data.token){reports.set(data.token,{report,signature:data.signature,player:data.state.activePlayer});if(reports.size>20)reports.delete(reports.keys().next().value);}return {status:'done',detail:report.summary};}
   };
   void (async()=>{try{for(const key of keys)await track(job,key,actions[key]);const states=job.phases.map(p=>p.status);job.status=states.includes('interrupted')?'interrupted':states.every(x=>x==='error'||x==='skipped')?'error':states.some(x=>['partial','error','skipped'].includes(x))?'partial':states.every(x=>x==='empty')?'empty':'done';}catch(e){job.status='error';job.detail=e.message;}finally{job.finishedAt=now();history=[job,...history].slice(0,20);await persist().catch(e=>console.error('Attività:',e.message));active=null;}})();
   return job;
 }
 async function exclusive(fn){await ready;if(auxiliary||active)throw Error('Un lavoro è già in corso');auxiliary=true;try{return await fn();}finally{auxiliary=false;}}
 return {snapshot,launch,models,exclusive,busy:()=>!!active||auxiliary,ready};
}
module.exports={create};
