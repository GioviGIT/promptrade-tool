from pathlib import Path
import json,base64,zipfile,hashlib,os,subprocess
R=Path(__file__).resolve().parents[2];S=R/'standalone-prop-desk';D=R/'release/promptrade-tool-spark';P=D/'public';P.mkdir(parents=True,exist_ok=True)
def read(n):return (S/n).read_text(encoding='utf-8-sig')
def js(x):return json.dumps(x,ensure_ascii=False).replace('<','\\u003c')
raw=json.loads(read('seed-v02.json'));seed={k:raw[k] for k in ['schema','criteria','firms']};seed.update(accounts=[],activePlayer='Personale',availablePlayers=['Personale'])
# Seed is an explicit public plan schema, never a browser workspace.
allowed='id companyKey name plan active candidate drawdown days activation capacity fundedDays onDemand rulesConfirmed rulesDate offer billing eval funded sources notes platform addons customerCondition scalping officialDomains officialIdentityVerified autoPrice'.split()
seed['firms']=[{k:v for k,v in f.items() if k in allowed} for f in seed['firms']]
for f in seed['firms']:f['offer']=None;f['rulesConfirmed']=False
reference=(R/'plan-facts.js').read_text(encoding='utf-8')
public=json.loads((R/'data/public.json').read_text(encoding='utf-8'))
# Only public findings: no worker targets, questions, Player data or model settings.
def load(n,default):
 try:return json.loads(read(n))
 except FileNotFoundError:return default
network=load('network-v02.json',{'offers':{},'sources':[]})
wide=load('wide-findings.json',{})
wide=json.loads(subprocess.run(['node','-e',"const R=require(process.argv[1]);let s='';process.stdin.on('data',x=>s+=x);process.stdin.on('end',()=>{const x=JSON.parse(s);process.stdout.write(JSON.stringify(R.clean(x.wide,x.firms)));});",str(S/'source-relevance.js')],input=json.dumps({'wide':wide,'firms':seed['firms']}),text=True,encoding="utf-8",capture_output=True,check=True).stdout)
for f in seed['firms']:
 if f['id'] in network.get('offers',{}):f['offer']=network['offers'][f['id']]

snapshot={'updatedAt':network.get('lastAttemptAt'),'network':{k:network[k] for k in ['offers','sources','lastAttemptAt','day','changes'] if k in network},'wide':{k:wide[k] for k in ['plans','sources','attempts','signals','checkedAt','lastSuccessAt','partial'] if k in wide}}
if os.environ.get('GITHUB_REPOSITORY'):
 repo=os.environ['GITHUB_REPOSITORY'];snapshot['automation']={'enabled':True,'workflowUrl':'https://github.com/'+repo+'/actions/workflows/research.yml','description':'ogni giorno alle 05:21 UTC; anche avvio manuale su GitHub','lastRunUrl':'https://github.com/'+repo+'/actions/runs/'+os.environ.get('GITHUB_RUN_ID','')}
model='\n'.join(read(n) for n in ['reference-pricing.js','source-relevance.js','field-quality.js','desk-ux.js','live-risk.js','opportunities.js','preliminary.js','evidence.js','selection.js','catalog-data.js','spark-accounting.js','spark-flow.js','exclusions.js'])
app=read('app-v02.js').replace('/*WORKSPACE_UI*/',read('workspace-ui.js')+'\n'+read('comparison-ui.js')+'\n'+read('site-reference.js')+'\n'+read('spark-ui.js')+'\n'+read('live-ui.js'))
app=app.replace("updateActivity();filterCatalog();","if(page==='live')liveUpdate();updateActivity();filterCatalog();")
app=app.replace("main.innerHTML=page==='basket'","main.innerHTML=page==='live'?livePage():page==='basket'")
# These helpers use the shared reference, never a private API on static Hosting.
app=app.replace("let publicReference=DESK_PUBLIC_REFERENCE;",'let publicReference=DESK_PUBLIC_REFERENCE;').replace("if(location.protocol!=='file:')fetch('/api/site-reference'", "if(false)fetch('/api/site-reference'")
app=app.replace("KEY='promptrade.challenge-desk.v02'","KEY='promptrade.spark-desk.v1'")
style=read('style.css').replace('/*FONT*/',"@font-face{font-family:Aspekta;src:url(data:font/woff2;base64,"+base64.b64encode((S/'AspektaVF.woff2').read_bytes()).decode()+") format('woff2');font-weight:100 900;font-display:swap}")
page=read('index.template.html').replace('/*CSS*/',style+'\n'+read('spark.css')).replace('/*MODEL*/',reference+'\n'+model).replace('/*SEED*/','const DESK_SEED='+js(seed)+';const DESK_NETWORK='+js(snapshot['network'])+';const DESK_PUBLIC_REFERENCE='+js(public)+';').replace('/*APP*/',app)
page=page.replace('<a href="criteria.html"', '<a href="live.html" data-nav="live">Rischio Live</a><a href="criteria.html"',1)
page=page.replace('Con archivio server attivo, inventario e impostazioni sono salvati sul server. Un servizio IA remoto riceve i testi e gli aggregati descritti nella configurazione autorizzata.','Inventario e accounting restano in questo browser. Nessuna IA e nessun invio dei conti a Firebase o GitHub. Esporta regolarmente un backup.')
for name,kind in [('index.html','home'),('basket.html','basket'),('criteria.html','criteria'),('activity.html','activity'),('live.html','live')]: (P/name).write_text(page.replace('/*PAGE*/',kind).replace('<title>Challenge Desk | Promptrade</title>', '<title>'+{'home':'Pianificazione acquisti','basket':'Catalogo','criteria':'Criteri','activity':'Aggiornamenti','live':'Rischio Live'}[kind]+' | Promptrade</title>'),encoding='utf-8')
(P/'data').mkdir(exist_ok=True);(P/'data/research.json').write_text(json.dumps(snapshot,ensure_ascii=False),encoding='utf-8')
config={'hosting':{'site':'promptrade-tool','public':'public','ignore':['firebase.json','**/.*','**/node_modules/**'],'headers':[{'source':'**','headers':[{'key':'X-Content-Type-Options','value':'nosniff'},{'key':'Referrer-Policy','value':'no-referrer'},{'key':'Cache-Control','value':'no-cache'}]}]}}
(D/'firebase.json').write_text(json.dumps(config,indent=2),encoding='utf-8');(D/'.firebaserc').write_text(json.dumps({'projects':{'default':'futuresbeacon-props'}}),encoding='utf-8')
(D/'verify.cjs').write_text("const fs=require('fs'),vm=require('vm');for(const n of ['index','basket','criteria','activity','live']){const s=fs.readFileSync('public/'+n+'.html','utf8');for(const m of s.matchAll(/<script>([\\s\\S]*?)<\\/script>/g))new vm.Script(m[1]);if(!s.includes('spark-accounting'))throw Error('Accounting assente');}if(require('./firebase.json').functions)throw Error('Functions vietate');console.log('Cinque pagine valide; solo Hosting');",encoding='utf-8')
with zipfile.ZipFile(R/'release/Promptrade-Tool-Spark.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in D.rglob('*'):
  if p.is_file():z.write(p,p.relative_to(D))
print('Build Spark separata completata: '+str(D))
