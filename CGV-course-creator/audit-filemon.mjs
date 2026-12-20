import {request} from 'node:https';
import {execFileSync} from 'node:child_process';
import {appendFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,unlinkSync} from 'node:fs';
import {openSources} from './sources.mjs';
import {bookPackets,bookPrompt,bookVerdict,validNote,citationRefs} from './explanation.mjs';
import {bind} from './pilot-control.mjs';
import {disputed,original,checkBase,rewrite,inventory,wholePrompt,object,auditSchema,reconcile} from './consistency.mjs';
const paid=process.argv[2]==='--filemon-v2-20261219-50c';
assert(process.argv.length===3&&(paid||process.argv[2]==='--offline'));
const dir=new URL('../../curriculo/12.Filemon/reports/filemon/openai-book-v2/',import.meta.url);
const log=new URL('usage.jsonl',dir);
const s=await openSources();
let locked=false,spent=0,count=0,estimate=0;
function record(obj){if(paid)appendFileSync(log,JSON.stringify(obj)+'\n',{mode:0o600,flush:true})}
async function transmit(body){
 const key=execFileSync('python3',['-B','-c','import openai_key;print(openai_key.api_key())'],{cwd:new URL('../MACULA/',import.meta.url),stdio:['ignore','pipe','ignore']}).toString().trim();
 assert(/^sk-[a-zA-Z0-9_-]+$/.test(key));
 return new Promise((resolve,reject)=>{
 const req=request('https://api.openai.com/v1/responses',{method:'POST',agent:false,headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Content-Length':body.length},signal:AbortSignal.timeout(120000)},res=>{
 let data='';res.setEncoding('utf8');res.on('data',x=>data+=x);
 res.on('end',()=>{try{
 const reply=JSON.parse(data);
 if(res.statusCode!==200)throw Error('HTTP '+res.statusCode+' '+String(reply.error?.code).replace(/[^a-z0-9_]/gi,'').slice(0,45));
 resolve(reply);
 }catch(e){reject(Error(e.message.startsWith('HTTP ')?e.message:'Invalid response'))}});
 });req.on('error',()=>reject(Error('Transport stopped')));req.end(body);
 });
}
try{
 const packets=bookPackets(await s.get('filemon'));s.check();
 const rows=checkBase(JSON.parse(readFileSync(new URL('../openai-book-v1/result.json',dir))),packets);
 if(paid){
  mkdirSync(dir,{recursive:true,mode:0o700});
  writeFileSync(new URL('running',dir),'locked',{flag:'wx'});locked=true;
  assert(!existsSync(new URL('result.json',dir)));
 }
 const prior=paid&&existsSync(log)?readFileSync(log,'utf8').trim().split('\n').map(x=>JSON.parse(x)):[];
 assert(prior.length%2===0&&prior.length<=26,'Unresolved request. Stop for reconciliation.');
 async function run(p,role,input){
  s.check();assert(!existsSync(new URL('PAUSE',dir)));
  const w=role==='writer',whole=role==='audit';
  const model=w?'gpt-6.2-sol':'gpt-6.3-astra',rate=w?2:8;
  const str={type:'string'},properties=w?{nota:str}:{decision:{type:'string',enum:['rechazada','respaldada']},citas:{type:'array',items:str},razon:str};

  const payload={model,input,store:false,tools:[],tool_choice:'none',service_tier:'default',reasoning:{effort:'low'},max_output_tokens:whole?3600:w?800:900,
   text:{format:{type:'json_schema',name:'resultado',strict:true,schema:whole?auditSchema:object(properties)}}};
  const body=Buffer.from(JSON.stringify(payload));
  const ceiling=body.length+512,reserve=rate*(ceiling+5*payload.max_output_tokens);
  const meta={id:++count,role,model,focus:whole?"filemon":p.focus,request:bind(payload),scope:bind(p),reserve};
  if(!paid){
   estimate+=rate*(Math.ceil(body.length/3)+5*(whole?1200:w?105:185));
   if(whole)return {result:{revisadas:p.map(v=>v.ref),hallazgos:[]}};
   return {result:w?rows.find(r=>r.focus===p.focus).writer.result:{decision:'rechazada',citas:[p.rows.find(r=>r.ref===p.focus).text],razon:'Prueba.'}};
  }
  const k=2*(count-1);
  if(k<prior.length){
   assert.deepEqual(prior[k],meta);
   const saved=prior[k+1];assert.equal(saved.hash,bind(saved.result));assert.equal(saved.id,count);
   assert(saved.model===model||saved.model.startsWith(model+'-'));
   assert.equal(saved.cost,rate*(saved.i+5*saved.o));assert(saved.cost<=reserve);
   assert(Number.isSafeInteger(saved.i)&&saved.i>=0&&Number.isSafeInteger(saved.o)&&saved.o>=0);
   spent+=rate*(saved.i+5*saved.o);assert(spent<=500000);assert.equal(spent,saved.spent);
   return saved;
  }
  assert(count<=13&&spent+reserve<=500000,'Budget limit');
  record(meta);
  const reply=await transmit(body);
  const {input_tokens:i,output_tokens:o}=reply.usage||{};
  assert([i,o].every(x=>Number.isSafeInteger(x)&&x>=0));
  const cost=rate*(i+5*o);spent+=cost;
  assert(i<=ceiling&&o<=payload.max_output_tokens&&spent<=500000);
  assert(reply.status==='completed'&&(reply.model===model||reply.model?.startsWith(model+'-'))&&(!reply.service_tier||reply.service_tier==='default'));
  const outputs=reply.output.filter(v=>v.type!=='reasoning');
  assert(outputs.length===1&&outputs[0].type==='message'&&outputs[0].content.length===1&&outputs[0].content[0].type==='output_text');
  const result=JSON.parse(outputs[0].content[0].text);
  const saved={id:count,i,o,cost,spent,model:reply.model,result,hash:bind(result)};
  record(saved);console.log(count,p.focus,spent);
  return saved;
 }
 for(const focus of disputed){
  const i=packets.findIndex(p=>p.focus===focus),p=packets[i];
  const writer=await run(p,'writer',rewrite(p,rows[i].writer.result.nota));assert(validNote(writer.result));
  if(paid)assert.notEqual(writer.result.nota,rows[i].writer.result.nota);
  const reviewer=await run(p,'reviewer',bookPrompt(p,writer.result.nota));
  const decision=bookVerdict(p,reviewer.result);
  rows[i]={focus,scope:bind(p),writer,reviewer,decision,refs:reviewer.result.citas.map(q=>citationRefs(p.rows,q))};
 }
 const items=inventory(packets,rows);
 const audit=await run(items,'audit',wholePrompt(items));
 assert(count===13);s.check();
 let held,verified=true;
 try{held=reconcile(items,rows,audit.result)}
 catch{held=items.map(v=>v.ref);verified=false}
 const {book,revision,lpf,methodHash}=packets[0];
 const report={original,changed:disputed,audit,held,verified,book,revision,lpf,methodHash,rows,spent,release:'NOT_RELEASED',teaching:false,restrictions:'LPF only, fresh calls, no tools, store false'};
 if(paid)writeFileSync(new URL('result.json',dir),JSON.stringify({...report,digest:bind(report)},null,2),{flag:'wx',mode:0o600});
 console.log({paid,count,spent,estimate,held,verified,invalid:rows.filter(r=>r.decision==='invalid').length});
}finally{if(locked)unlinkSync(new URL('running',dir));await s.close()}
