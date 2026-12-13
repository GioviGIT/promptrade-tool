(function(root){
'use strict';
const links={
  "signature":"https://helpfutures.e8markets.com/en/articles/11755943-e8-signature",
  "brand":"https://futureify.com/blog/fxify-futures-becomes-futureify/",

  "ps": "https://intercom.help/funded-futures-family/en/articles/15880840-professional-stage-structure",
  "pl": "https://intercom.help/funded-futures-family/en/articles/15891902-professional-stage-operational-policies",
  "lv": "https://intercom.help/funded-futures-family/en/articles/15892228-live-stage-structure",
  "ttd1": "https://tradeday.freshdesk.com/en/support/solutions/articles/103000353468-quick-pay-funded-sim-path-to-live-trading",
  "tdl0": "https://tradeday.freshdesk.com/en/support/solutions/articles/103000354796-multiple-accounts",
  "tdp2": "https://tradeday.freshdesk.com/en/support/solutions/articles/103000411652",
  "xf1": "https://tradeday.freshdesk.com/en/support/solutions/articles/103000180686-what-is-a-funded-sim-account-and-what-is-a-funded-live-account-",
  "ht0": "https://halcyontraderfunding.kb.help/halcyon-prime-reward-account-rewards-guide/",
  "ht1": "https://halcyontraderfunding.kb.help/halcyon-lite-reward-account-rewards-guide/"
,
  "fxn":"https://futureify.com/faqs/path-to-live/futureify-live-trading-program/",
  "upa":"https://uprofit.com/zero-programs-landing",
  "daily":"https://support.lucidtrading.com/en/articles/16010520-luciddaily-live",
  "about":"https://helpfutures.e8markets.com/en/articles/14124293-about-e8-markets",
  "earn1":"https://help.earn2trade.com/en/articles/5374680-differences-between-trader-career-path-gauntlet-mini-earn2trade-access-and-livesim-live-accounts",
  "ap20": "https://apextraderfunding.com/help-center/live-prop-trading-program/apex-live-prop-trading-program-faq/",
  "tr1": "https://tradeify.co/funded-trader-agreement",
  "tr3": "https://help.tradeify.co/en/articles/12969284-tradeify-elite-program",
  "al0": "https://help.alpha-futures.com/en/articles/15855255-live-cool-down-period",
  "al1": "https://help.alpha-futures.com/en/articles/10743344-path-to-live-structure",
  "mf1": "https://help.myfundedfutures.com/en/articles/12109396-comprehensive-faq-live-accounts-at-myfunded-futures",
  "mf3": "https://help.myfundedfutures.com/en/articles/14290805-builder-plan-50k-a-comprehensive-guide",
  "fn0": "https://helpfutures.fundednext.com/en/articles/16522296-road-to-live-trading-rapid-flex-direct",
  "fe0": "https://faq.futureselite.com/en/articles/17585527-the-live-trading-program",
  "ha0": "https://halcyontraderfunding.kb.help/halcyon-trader-funding-transition-to-live-brokerage-account-trading/",
  "bg22": "https://blueguardian.com/faq/articles/18426777-elite-reserve-direct-path-to-live",
  "gg0": "https://blueguardian.com/faq/articles/18446728-zero-path-to-live",
  "bbb2": "https://blueguardian.com/faq/articles/18426641-how-many-accounts-can-i-have",
  "iq0": "https://www.iqcapital.io/terms-of-use",
  "td0": "https://www.tradeday.com/blog-posts/tradeday-2-0---the-next-evolution-of-prop-trading",

  "to0": "https://help.toponefutures.com/en/articles/11003130-path-to-trading-live",
  "pp1": "https://helpcenter.phidiaspropfirm.com/help/passage-en-live-via-fundamental-ou-premium-ce-qui-se-passe-ensuite",
  "up2": "https://uprofit.com/live-account",
  "ft0": "https://ftmo.com/en/futures/faq/how-does-the-transfer-to-a-live-funded-account-work",
  "th3": "https://www.the5ers.com/futures/",

  "bu0": "https://bulenox.com/help-center/funded",
  "e80": "https://helpfutures.e8markets.com/en/articles/5514957-is-my-account-live-or-demo",
  "sky0": "https://help.blusky.pro/en/articles/17290897-live-brokerage-qualifying-transitioning-and-trading-a-live-account",
  "aqu0": "https://www.aquafunded.com/help/futures/general-rules/funded-live/live-accounts",
  "aqm0": "https://www.aquafunded.com/help/futures/legacy-models/standard",
  "exp": "https://blueguardian.com/faq/articles/18426764-express-account-rules",
  "bbb22": "https://bulenox.com/help-center/momentum",
  "ea1": "https://help.earn2trade.com/en/articles/5452472-what-is-the-withdrawal-policy-for-the-trader-career-path-gauntlet-mini",
  "rd2": "https://helpfutures.fundednext.com/en/articles/18568699-fundednext-futures-rapid-pro",
  "ett1": "https://go.elitetraderfunding.com/futures-prop-firm",
  "lea0": "https://support.leelootrading.com/kb/a200/leeloo-turbo-accounts-no-activation-fee.aspx",
  "tka0": "https://tickticktrader.com/fr/about",
  "tpt1": "https://takeprofittrader.com/",
  "fn3": "https://helpfutures.fundednext.com/en/articles/14283903-road-to-live-trading-legacy-challenge-rapid-challenge-former",
  "fund0": "https://www.fundingticks.com/",
  "mf2": "https://help.myfundedfutures.com/en/articles/13134718-understanding-rapid-live",
  "ftg0": "https://ftmo.com/en/futures/faq/how-do-the-growth-and-pro-products-differ/",
  "tgg0": "https://help.toponefutures.com/en/articles/15056075-elite-daily-v2-overview",
  "luc": "https://support.lucidtrading.com/en/articles/16558826-new-live-structure",
  "top": "https://help.topstep.com/en/articles/10657969-live-funded-account-parameters",
  "team": "https://help.topstep.com/en/articles/13747178-live-funded-account-call-up-and-call-down-process"
};
const checked='2026-12-13';
const criteria=[
['Passaggio in Live',30,'0 se puoi continuare sullo stesso Sim, 30 se la chiamata interrompe il Sim.'],
['Soglia di trasferimento',10,'0 per soglia vincolante, 5 per soglia indicativa anticipabile, 10 se manca un criterio numerico applicabile.'],
['Cooldown dopo perdita',5,'0 se è già possibile operare in Eval, 2 fino a 7 giorni, 5 oltre o se il rientro è subordinato a nuova approvazione o precluso.'],
['Acquisto Eval in Live',5,'0 consentito, 5 vietato.'],
['Altri conti Sim',10,'0 operativi, 5 sospesi, 10 chiusi o convertiti.'],
['Profitti Sim residui',15,'0 liquidabili, 8 liquidazione parziale prevista, 15 se convertiti in riserva, bonus condizionati o persi. Si valuta il passaggio, separatamente dal rifiuto.'],
['Rifiuto del Live',20,'0 mantieni il Sim, 10 uscita con cash-out, 20 obbligo o chiusura senza diritto a proseguire.'],
['Discrezionalità',5,'0 automatismo vincolante, 5 decide il team.']
];
// A null cell is unresolved. Never sum partial evidence into a published score.
const profiles={};
function add(id,company,plans,source,summary,values=[],options={}){
 const sources=source.split(' ').map(k=>links[k]);
 const cells=criteria.map(([,max],i)=>{
  const raw=values[i];if(!raw)return null;
  const [v,detail]=raw.split('|');const pts=Number(v);
  if(!Number.isInteger(pts)||pts<0||pts>max||!detail)throw Error(id);
  return {pts,detail};
 });
 const score=cells.every(Boolean)?cells.reduce((n,x)=>n+x.pts,0):null;
 profiles[id]={id,company,plans,sources,summary,cells,score,...options};
}
const risk='5|Decisione individuale del team',closed='10|Chiusura dei conti Sim',noEval='5|Nuove Eval vietate durante il Live',stop='30|Non puoi proseguire sullo stesso Sim';
add('e8','E8 Markets Futures','Signature Futures','signature e80 about','La guida identifica la Performance come fase finale simulata. Non garantisce la durata del conto.',criteria.map(()=> '0|Nessuna chiamata Live nel percorso SimFi documentato.'),{simOnly:true});
add('tradeify','Tradeify','Growth · Select · Lightning','tr1 tr3','Elite Live per nuovi acquisti. Prevale il contratto §§ 5.1–5.6. Esistono eccezioni territoriali e regole Legacy.',[stop,'5|3 payout sul singolo conto o 10 complessivi dal precedente Live o dall’inizio. Il contratto consente di anticipare.','5|Fino a 4 settimane dopo il fallimento.',noEval,closed,'15|Passano i funded con almeno un payout. I progressi successivi all’ultimo payout sono esclusi.','20|Scelta riservata alla società. Restare in Sim è a sua discrezione.',risk]);
add('apex','Apex Trader Funding','EOD · Intraday Evaluation','ap20','La selezione conclude l’accesso Sim. Controlla la clausola di opt-out nell’invito prima di contare sul pagamento finale.',[stop,'5|Tre prelievi consecutivi su un PA sono un esempio di monitoraggio, non un minimo.','5|Nessun ritorno al Sim ordinario. Riqualificazione dedicata al Live.',noEval,'10|PA ed Eval chiusi o disattivati. Rimborso delle Eval attive.','15|Bonus Vault condizionato, senza disponibilità immediata.','10|Opt-out con disattivazione. La FAQ descrive un premio finale di 3.000 USD totali entro 30 giorni e perdita del Bonus Vault.',risk]);
add('found-ftmo','FTMO Futures','Growth','ft0 ftg0','Per trader abilitati al Live. Verificare anche la residenza.',[stop,'10|In qualsiasi momento.','5|Per riacquistare dopo la perdita di tutti i Live serve il consenso di FTMO.',noEval,'10|Conversione dei Sim già pagati. Chiusura e rimborso iniziale per gli altri e le Eval.','8|Payout in corso finalizzati, più il maggiore tra quelli ulteriormente idonei. Eccedenze perse.','20|Non è possibile rifiutare.',risk]);
add('found-topone','Top One Futures','Elite Daily · Elite Access','to0 tgg0','Il Pre-Live è una fase distinta. Consente una sola Eval senza attivazione Sim funded.',[stop,'5|Revisione a 3 payout sullo stesso conto, possibile prima.','5|3 settimane dopo violazione in Pre-Live o Live, poi un Sim funded alla volta.',noEval,'10|Sospensione in revisione e chiusura al Live.','15|Nuovo saldo Live a zero. Nessun riporto dei profitti Sim nel saldo.','20|Live o chiusura del Sim.',risk]);
add('topstep','Topstep','Trading Combine Standard → XFA','top team','XFA ordinario. Non applicare le eccezioni Labs.',[stop,'10|Nessun numero fisso di payout.','0|Combine già possibile in parallelo. Serve superarlo per riattivare un XFA.','0|Consentito il Combine, bloccata l’attivazione XFA.',closed,'15|Trasferimento con tetto, di norma 20% operativo e 80% in riserva. Eccedenza persa.','20|Live o chiusura XFA.',risk]);
const lucid=[stop,'5|Quinto payout come limite. Possibile chiamata prima.','5|Due settimane standard dopo la perdita, estendibili.',null,'10|Chiusura di tutti i Sim anche con cash-out.','15|La guida indica saldo iniziale Live zero. Nessun importo di uscita stimato.','10|Cash-out entro 24 ore dalla mail, altrimenti passaggio automatico. Formula dichiarata del 50% del saldo iniziale Live con split 90/10.',risk];
add('lucid','Lucid Trading','LucidPro · Flex · Direct','luc','Il cash-out chiude il Sim. La base di calcolo va chiarita. Il riacquisto dopo la perdita non prova un divieto durante il Live.',lucid);
add('daily','Lucid Trading','LucidDaily','daily luc','Il limite di cinque payout di Pro, Flex e Direct non si applica al Daily. La guida specifica non conferma il cash-out del percorso generale.',lucid.map((x,i)=>i===5?'8|Buffer destinato al drawdown Live. Eccedenza liquidabile fino a 15.000 USD complessivi dopo KYC e approvazione.':i===6?null:i===1?'5|Raggiungimento del massimo profitto giornaliero previsto dalla taglia o revisione anticipata.':x));
const blue=[stop,'10|Performance eccezionale valutata dal team.','5|30 giorni dopo violazione o uscita in denaro, possibili estensioni dopo violazioni.',null,closed,'15|Il payout pendente diventa saldo Live se si sceglie il passaggio. Bonus condizionato.','10|Payout pendente oppure, in assenza, buyout una tantum del 50% dell’allocazione Live complessiva.',risk];
add('blueguardian','Blue Guardian Futures','Elite · Reserve · Direct · Instant Reserve','bg22 bbb2','Offerta Live o liquidazione con chiusura. Dopo il rientro un funded alla volta.',blue);
add('zero','Blue Guardian Futures','Zero','gg0 bbb2','Regole diverse dal buyout Elite. Non cumulare le due formule.',[stop,'5|8.000 USD netti in un giorno sul singolo Zero oppure invito discrezionale.',blue[2],null,'10|Chiusura dei funded Zero.',blue[5],'10|Scelta fra payout e Live, senza permanenza sullo Zero.',risk]);
add('express','Blue Guardian Futures','Express','exp','La guida sul passaggio di Elite, Reserve e Direct non include Express. Serve la disciplina specifica.');
add('alpha','Alpha Futures','Zero · Standard','al1 al0','L’uscita alternativa comporta un’attesa minima di 3 mesi.',[stop,'5|5 performance fee su un Qualified o altri criteri di performance e storico.','5|Obiettivo di 3 mesi meno il tempo trascorso in Live.',null,'10|Chiusura di tutti i Qualified.','15|Nel programma Prime il 50% dei profitti Sim, con cap dichiarato di 75.000 USD, alimenta bonus mensili condizionati.','10|Payout finale del 50% dell’Eligible Live Drawdown, poi almeno 3 mesi di attesa.',risk]);
add('mff','MyFundedFutures','Builder Default','mf3 mf1','Il blocco di 21 giorni riguarda la violazione del Maximum Loss in Live.',[stop,'0|Idoneità al 5° payout Sim approvato.','5|21 giorni senza acquisti, reset o trading Sim dopo Maximum Loss.',null,'5|Eval dormienti, trading Sim e Live contemporaneo vietato.',null,'20|Rifiuto escluso dopo la selezione.',risk]);
add('fundednext','FundedNext Futures','Rapid · Flex','fn0','Regole correnti. Separare le precedenti generazioni di Rapid.',[stop,'0|15 reward sul profilo, poi 5 per chi è già passato in Live.','5|2 settimane dopo violazione. Possibile estensione a 4 o più.',null,'10|Challenge chiuse senza rimborso. Fino a 5 funded idonei passano in Live.',null,null,risk]);
add('rapidpro','FundedNext Futures','Rapid Pro','rd2 fn0','Rapid Pro termina dopo 5 Performance Reward. La chiusura del piano non dimostra l’invito Live. Non applico la soglia del Rapid.');
add('futureselite','FuturesElite','Prime','fe0','Le conversioni successive richiedono 10 giornate profittevoli e un controllo.',[stop,'5|Di norma dopo 4 payout consecutivi, anche prima.',null,null,'10|Conversione progressiva di tutti i funded.','15|Sul 50K fino a 12.000 USD in riserva condizionata. Eccedenza esclusa.',null,risk]);
add('found-phidias','Phidias','Fundamental','pp1','Resta disponibile Express to Live e 10K Drawdown.',[stop,'0|5 payout convalidati o 100.000 USD cumulati. Escluso Express to Live.','5|Due mesi e successiva approvazione.','5|Nessun nuovo Fundamental o Premium.',null,'15|Credito di drawdown fino a 750 USD per 50K attivo con saldo superiore a 50.100 USD.','20|Conversione in Live definitiva, senza facoltà di mantenere il CASH interessato.',risk]);
add('halcyon','Halcyon Trader Funding','Prime · Lite','ha0 ht0 ht1','Prime e Lite prevedono al massimo cinque reward approvati per conto. Possibile formazione intermedia o accesso diretto dopo revisione.',[null,'5|5 reward sul singolo conto, tetto di 60.000 USD o soglia cumulativa fra conti.',null,null,null,null,null,risk]);
add('iqcapital','IQ Capital','Core · Rapid · Flex Futures','iq0','§ 4.2. La replica degli ordini non cambia il conto Sim. Il Live richiede un accordo separato. Non è una garanzia di permanenza.',[null,null,null,null,null,null,null,risk]);
add('fff','Funded Futures Family','Prime · Standard · Max','ps pl lv','L’invito apre la fase Prestige. I 5.000 USD di profitto riguardano il successivo passaggio tecnico a Rithmic.',[null,'5|3 payout Sim approvati o 10.000 USD di payout approvati. Possibile anticipo.','5|Dopo la perdita il risk team decide fra nuova Eval ordinaria e Prestige.',null,'10|All’invito passano in transizione. Alla consegna del conto reale si chiudono anche le Eval.',null,null,risk]);
add('found-tradeday','TradeDay','Quick Pay','ttd1 tdl0 xf1 tdp2','Fermarsi alla soglia. Il team può eccezionalmente prolungare il Sim.',[stop,'5|10.000 USD lordi per conto inclusi i prelievi, possibile accesso diretto dopo Eval.','5|3 mesi dopo perdita, poi richiesta di riammissione.',noEval,'0|Revisione separata. Gli altri Sim possono restare attivi. Massimo 5 Live.','8|Saldo trasferito secondo lo split Quick Pay. Profitti oltre la soglia persi.',null,risk]);
add('bulenox','Bulenox','Momentum Option 2','bbb22 bu0','I Master attivi vengono esaminati singolarmente. Il drawdown EOD di 2.000 USD sul 50K non è un versamento.',[stop,'0|3 reward sul Master per la revisione. Ulteriori Master attivi con almeno un reward possono essere inclusi.',null,null,'5|Master pendenti non attivabili in Live. Ogni Master idoneo approvato passa a un conto separato.','15|I profitti Master non vengono trasferiti al Funded.','20|Rifiuto con chiusura del Master interessato senza altri reward.',risk]);
add('fxify','FXIFY Futures','Flex','fxn brand','Futureify Flex per residenti ammessi al Live. Per i Paesi solo Sim si applicano condizioni diverse.',[stop,'0|3 payout su un funded o 10 complessivi.','5|30 giorni dalla chiusura, estendibili.',noEval,closed,'8|48 ore per chiedere i payout finali idonei. Nessun riporto dei residui.','20|Passaggio obbligatorio per i selezionati.',risk]);
add('found-the5ers','The5ers','Day Trade','th3','La valutazione avviene in simulazione. La regola di scaling non prova il trasferimento in Live.');
add('found-uprofit','UProfit','Day Soft','upa up2','La pagina dei programmi distingue il Virtual Live dal Live. Serve la disciplina specifica di Day Soft.');
add('aqua','Aqua Futures','Standard','aqm0 aqu0','Standard chiuso ai nuovi acquisti dal 24 novembre 2026. Bolt è un prodotto distinto. Valgono le condizioni originarie per i conti già comprati.',[],{retired:true});

add('blusky','BluSky Trading','Launch','sky0','Interrompere il trading e richiedere la revisione una volta raggiunta la soglia.',[stop,'0|10.000 USD di profitto comprensivo dei payout.','5|30 giorni salvo deroga dopo perdita Live.',null,'10|Tutti i Sim funded cessano con l’invito.','15|Bonus Vault condizionato.','10|Buyout del 50% del drawdown applicabile.',risk]);
add('earn','Earn2Trade','Gauntlet Mini 50K','ea1 earn1','La soglia riguarda chi sceglie LiveSim.',[stop,'0|5.000 USD di prelievi LiveSim comportano il passaggio automatico.',null,null,null,null,'20|Trasferimento automatico alla soglia.','0|Automatico al limite di prelievo.']);
add('etf','Elite Trader Funding','1 Step Live Trailing','ett1','Il nome del drawdown non indica un conto reale. Live Elite è riservato ai trader scelti dalla società.',[null,null,null,null,null,null,null,risk]);
add('take','Take Profit Trader','Test','tpt1','PRO+ opera sul mercato reale tramite Tradovate. Non equivale al PRO simulato.');
add('lee','Leeloo Trading','Turbo Pace','lea0','La scheda Turbo descrive l’accesso al Performance Account, senza una clausola di permanenza verificata.');
add('tick','TickTickTrader','Advanced','tka0','La presentazione Live Virtual Arcade descrive il percorso generale. Non dimostra un diritto di permanenza per Advanced.');
add('ticks','FundingTicks','Evaluation','fund0','Cessazione dell’attività annunciata dalla società. Nessuna nuova proposta.',[],{retired:true});
add('legacy','FundedNext Futures','Legacy Challenge','fn3','Regole della generazione precedente. Non usarle per Rapid Pro.',[stop,'5|100.000 USD di profitti attivi o revisione anticipata.',null,noEval,closed,'8|Settlement del 50% del profitto idoneo.','20|Passaggio obbligatorio.',risk]);
add('rapid','MyFundedFutures','Rapid EOD','mf2 mf1','La riserva del percorso Rapid è distinta da Builder.',[stop,null,null,null,'5|Eval dormienti durante il Live.','15|Riserva soggetta alle condizioni del piano.','20|Rifiuto escluso.',risk]);
add('intraday','TradeDay','Intraday Evaluation','td0','L’annuncio 2.0 riguarda Quick Pay e Fast Pass. Non applicare le soglie di tali piani a Intraday.');
const variants={
 lucid:{'lucidpro':'lucid','pro eval':'lucid','lucidflex':'lucid','luciddirect':'lucid','luciddaily':'daily'},
 tradeify:['growth','select','lightning'],blueguardian:{zero:'zero',express:'express',elite:'blueguardian',reserve:'blueguardian',direct:'blueguardian','instant reserve':'blueguardian'},
 fff:['prime','prime standard','prime max'],alpha:['zero','standard'],apex:['eod'],aqua:['standard'],bulenox:['momentum option 2'],e8:['signature futures'],
 fundednext:{'rapid pro':'rapidpro',rapid:'fundednext',flex:'fundednext','flex challenge':'fundednext'},
 futureselite:['prime'],halcyon:['prime','lite'],mff:['builder default'],'found-the5ers':['day trade'],fxify:['flex'],'found-ftmo':['growth'],'found-uprofit':['day soft'],'found-topone':['elite daily'],'found-phidias':['fundamental'],'found-tradeday':['quick pay'],iqcapital:['core futures','rapid futures','flex futures']
};

function lookup(row){
 const k=row.companyKey,v=Object.hasOwn(variants,k)?variants[k]:null;
 const name=String(row.plan).toLowerCase().split('·')[0].replace(/\s+50k(?:\s*\+\s*1-day pass)?\s*$/,'').trim();
 const id=Array.isArray(v)?(v.includes(name)?k:null):v&&Object.hasOwn(v,name)?v[name]:null;
 return id?profiles[id]:null;
}
function prefs(s){const p=s.livePrefs?.[s.activePlayer]||{};return {mode:['rank','strict','contract'].includes(p.mode)?p.mode:'off',max:Number.isInteger(p.max)&&p.max>=0&&p.max<=100?p.max:100,ids:Array.isArray(p.ids)?p.ids:[]};}
function assess(row,p){
 const d=lookup(row);let reason='';
 if(d?.retired)reason='Piano chiuso ai nuovi acquisti';
 else if(p.mode!=='off'){
 if(p.ids.length&&!p.ids.includes(d?.id))reason='Fuori dalla selezione Live';
 else if(p.mode==='contract'&&!d?.contract)reason='Permanenza Sim contrattuale non documentata';
 else if(d?.score==null&&p.mode!=='rank')reason='Regole Live incomplete';
 else if(d?.score!=null&&d.score>p.max)reason='Supera il rischio Live massimo';
 }
 return {id:d?.id,retired:!!d?.retired,score:d?.score??null,reason,order:p.mode==='off'?0:d?.contract?-1:d?.score??101};
}
const api={criteria,profiles,lookup,assess,prefs,checked};
if(typeof module==='object')module.exports=api;else root.LiveRisk=api;
})(typeof window==='object'?window:globalThis);
