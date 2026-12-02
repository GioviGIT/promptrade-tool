'use strict';
const config=require('./server-security.cjs').load();
const remote=null; // User decision: no local or paid remote AI.
if(remote){const u=new URL(remote.url);if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!remote.token)throw Error('Servizio IA remoto: HTTPS e token obbligatori, nessuna credenziale nell’URL');}
const BASE=remote?remote.url.replace(/\/$/,''):null;
async function request(fetcher,url,options={}){if(fetcher===fetch)throw Error("IA disattivata: nessuna chiamata al modello consentita");if(remote&&fetcher===fetch){if(!url.startsWith(BASE+'/api/'))throw Error('Destinazione IA non autorizzata');options={...options,redirect:'error',headers:{...options.headers,Authorization:'Bearer '+remote.token}};}return fetcher(url,options);}
module.exports={BASE,remote:!!remote,request};
