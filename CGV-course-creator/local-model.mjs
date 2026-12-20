// Trusted local transport. Only fixed prompts from the pilot controller reach this module.
import {spawn,spawnSync} from 'node:child_process';
import {createHash,randomBytes} from 'node:crypto';
import {request} from 'node:http';
import {readFileSync,mkdtempSync,unlinkSync,rmdirSync,realpathSync,lstatSync,createReadStream,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {setTimeout as wait} from 'node:timers/promises';
import {digest} from './safeguards.mjs';
const lib='/Applications/Ollama.app/Contents/Resources',exe=lib+'/llama-server';
const engine='8a6952f18f530b4ea9e5c7e5d4f0df8dfd6b49adf1df0325f54d4c96079a5c58';
import {models} from './model-identities.mjs';
export {models};
const policy=readFileSync(new URL('./pilot.sb',import.meta.url),'utf8');
const sandbox='/usr/bin/sandbox-exec',probeExe='/usr/bin/perl5.34';
const safe={cwd:'/',env:{},stdio:'ignore'};
const probe=String.raw`
sub denied { die "not denied" unless $!{EPERM} || $!{EACCES} }
open M,"<",$ARGV[0] or die "allowed";
for my $p (@ARGV[1..3]) { open F,"<",$p and die "read"; denied() }
open O,">",$ARGV[4] and die "write"; denied();
if(socket(S,2,1,0)) { connect(S,pack("CCnC4x8",16,2,1440,127,0,0,1)) and die "connect"; }
denied();
print "DENIED";
`;
function args(binary,model,dir,socket){
 return ['-D','EXE='+binary,'-D','MODEL='+model,'-D','LIB='+(binary===probeExe?'/System/Library/Perl':lib),'-D','DIR='+dir,
  '-D','SOCKET='+socket,'-p',policy,binary];
}
function check(dir,model,socket){
 if(process.platform!=='darwin'||digest(policy)!=='bfe2ccb56c54807dac4b616cc438d12e55d3da83e33b5f97a246b7e615dc4b60'||digest(readFileSync(exe))!==engine)
   throw Error('Motor o perfil distinto del revisado.');
 const sig=spawnSync('/usr/bin/codesign',['--verify','--strict','--deep','-R','=anchor apple generic and certificate leaf[subject.OU] = "3MU9H2V9Y9"','/Applications/Ollama.app'],{...safe,timeout:30000});
 if(sig.status!==0)throw Error('Firma del motor no verificada.');
 const secret=dir+'/canary';
 writeFileSync(secret,'probe',{flag:'wx',mode:0o600});
 const p=spawnSync(sandbox,[...args(probeExe,model,dir,socket),'-e',probe,model,secret,
  '/usr/share/dict/words',new URL('./local-model.mjs',import.meta.url).pathname,dir+'/blocked'],
  {...safe,stdio:['ignore','pipe','pipe'],encoding:'utf8',timeout:5000});
 if(p.status!==0||p.stdout!=='DENIED')throw Error('No se verificaron las restricciones de acceso. '+p.status+' '+String(p.stderr).slice(0,300));
 return {profile:digest(policy),probe:digest(probe),engine,platform:process.platform,denied:true};
}
function send(socket,key,path,payload,timeout){
 return new Promise((resolve,reject)=>{
  const req=request({socketPath:socket,path,method:payload?'POST':'GET',agent:false,
   headers:{authorization:'Bearer '+key,'content-type':'application/json'}},res=>{
    let out='';res.setEncoding('utf8');
    res.on('data',part=>{out+=part;if(out.length>64000)req.destroy(Error('Respuesta excesiva.'));});
    res.on('error',reject);
    res.on('end',()=>{try{if(res.statusCode!==200)throw Error('HTTP '+res.statusCode);resolve(JSON.parse(out));}catch(e){reject(e)}});
  });
  req.on('error',reject);req.setTimeout(timeout,()=>req.destroy(Error('Tiempo agotado.')));
  req.end(payload);
 });
}
async function runLocal(role,messages,preflight=false){
 if(!Object.hasOwn(models,role))throw Error('Rol desconocido.');
 const model=homedir()+'/.ollama/models/blobs/sha256-'+models[role];
 if(realpathSync(model)!==model||!lstatSync(model).isFile())throw Error('Modelo no permitido.');
 const sha=createHash('sha256');
 for await(const chunk of createReadStream(model))sha.update(chunk);
 if(sha.digest('hex')!==models[role])throw Error('Datos del modelo modificados.');
 const dir=mkdtempSync('/private/tmp/cgv-ai-'),socket=dir+'/local.sock';
 let child,done,killer;
 try{
  if(lstatSync(dir).mode&0o077)throw Error('Directorio compartido.');
  const trace={...check(dir,model,socket),role,model:models[role]};
  if(preflight)return trace;
  const key=randomBytes(32).toString('hex');
  const flags=['--device','none','--offline','--no-ui','--no-ui-mcp-proxy','--no-cache-prompt','--log-disable','--host',socket,
   '-ngl','0','-m',model,'-c','4096','-np','1','-t','4','--api-key',key];
  child=spawn(sandbox,[...args(exe,model,dir,socket),...flags],safe);
  done=new Promise(resolve=>{child.once('error',resolve);child.once('exit',resolve)});
  killer=setTimeout(()=>child.kill('SIGKILL'),150000);
  let ready=false;
  for(let i=0;i<300&&child.exitCode===null&&!child.signalCode;i++){
   await wait(150);
   try{if(lstatSync(socket).isSocket()&&(await send(socket,key,'/health',null,1500)).status==='ok'){ready=true;break}}catch{}
  }
  if(!ready)throw Error('Motor local no disponible en el entorno restringido.');
  const input=JSON.stringify({messages,temperature:0,seed:1,max_tokens:220,stream:false,cache_prompt:false,
    response_format:{type:'json_object'}});
  const reply=await send(socket,key,'/v1/chat/completions',input,90000);
  const [choice]=reply.choices;
  if(choice.finish_reason!=='stop'||choice.message.tool_calls||typeof choice.message.content!=='string')throw Error('Salida incompleta.');
  const result=JSON.parse(choice.message.content);
  return {result,trace:{...trace,input:digest(input),output:digest(JSON.stringify(result)),usage:reply.usage}};
 }finally{
  clearTimeout(killer);
  if(child){child.kill('SIGKILL');await done;}
  for(const file of [socket,dir+'/canary',dir+'/blocked'])try{unlinkSync(file)}catch(e){if(e.code!=='ENOENT')throw e}
  rmdirSync(dir);
 }
}

import {bind,sourcePacket,messagesFor,reconcile} from './pilot-control.mjs';
import {openSources} from './sources.mjs';
export async function preflight(){
 return runLocal('reviewer',[],true);
}
export async function runPilot(){
 const sources=await openSources();
 try{
  sources.check();
  const item=await sources.get('filemon');
  const packet=sourcePacket(item);
  const run=async role=>{
   sources.check();
   const messages=messagesFor(role,packet);
   const result=await runLocal(role,messages);
   sources.check();
   result.trace.scope=bind(packet);
   result.trace.prompt=bind(messages);
   return result;
  };
  // Blind reviewer never receives the writer response, logs or decisions.
  const first=await run('writer');
  const second=await run('reviewer');
  return reconcile(packet,first,second,models);
 }finally{await sources.close()}
}

import {evidence,exercise} from './explanation.mjs';
import {focusedTrial} from './focused.mjs';
export async function testExplanations(focused=false){
 const sources=await openSources();
 try{
  sources.check();
  const packets=evidence(await sources.get('filemon'));
  return await (focused?focusedTrial:exercise)(packets,async(role,p,messages)=>{
   sources.check();
   const response=await runLocal(role,messages);
   sources.check();
   response.trace.scope=bind(p);
   response.trace.prompt=bind(messages);
   console.error(role,p.focus,response.trace.output);
   return response;
  });
 }finally{await sources.close()}
}

import {corrected,auditPrompt} from './explanation.mjs';
export async function auditReplacement(){
 const sources=await openSources();
 try{
  sources.check();
  const [p]=evidence(await sources.get('filemon'));
  const messages=auditPrompt(p,corrected);
  sources.check();
  const a=await runLocal('reviewer',messages);
  sources.check();
  return {...a,trace:{...a.trace,scope:bind(p),prompt:bind(messages)}};
 }finally{await sources.close()}
}
