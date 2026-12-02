// Explicit synthetic evidence for tests only. Never imported by the application.
const V=require('./evidence.js');
function attest(f,at=new Date().toISOString()){f.rulesDate=at;if(!f.scalping||f.scalping.kind==='unknown')f.scalping={kind:'none',source:'https://example.com/test-only',checkedAt:at,evidence:'No minimum holding time (synthetic test)'};f.billing=f.billing==='?'?'once':f.billing;f.verifications={};for(const key of V.REQUIRED)f.verifications[key]=V.attest(f,key,'https://example.com/test-only',f.plan+' 50K '+key+' '+JSON.stringify(V.value(f,key)),at);return f;}
module.exports={attest};
