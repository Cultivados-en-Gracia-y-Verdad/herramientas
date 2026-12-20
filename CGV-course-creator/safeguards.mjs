import {verifyAuthority} from './verification-controls.mjs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';

export const digest=s=>createHash('sha256').update(s).digest('hex');
export const adopted='82025ccc7fe2cabb5e53f2627667a04844a4c74a1e1d303c1ac4124a8f516665';
const hash=x=>digest(JSON.stringify(x));
export const teachingBlock=Object.freeze({writing:false,modelCalls:false,release:'NOT_RELEASED',teaching:false});

// No caller-selected executable, tools, role extensions, files or prompt strings.
export function literaryInput(rows,{book,lpf,revision,methodHash,count}){
  if(!/^[a-z0-9]+$/.test(book)||typeof book!=='string'||methodHash!==adopted||
    typeof revision!=='string'||!/^[a-f0-9]{40}$/.test(revision)||typeof lpf!=='string'||
    !/^[a-f0-9]{64}$/.test(lpf)||rows.length!==count||!count)throw Error('Fuentes sin verificar.');
  const verses=rows.map(({ref,text})=>{
    if(typeof ref!=='string'||!/^\d+:\d+$/.test(ref)||typeof text!=='string'||!text.trim())throw Error('Texto incompleto.');
    return {ref,text};
  });
  return {role:'literary-scan',book,revision,lpf,methodHash,verses};
}

// Fixed, trusted code only. The payload is data on stdin, never executable code.
function scan(verses){
const cues=[
  ['writing',/(?<!\p{L})(?:escribo|escribimos|escribí|escrito|escritas|escribieron|escribiste)[^.!?;]{0,140}?(?:para que|a fin de que|con el fin de que)(?!\p{L})/giu],
  ['request',/(?<!\p{L})(?:ruego|rogamos|suplico|suplicamos|exhorto|exhortamos|pido|pedimos)(?!\p{L})/giu],
  ['expectation',/(?<!\p{L})(?:ojalá|espero|esperamos|confiado|confío|deseaba|deseo)(?!\p{L})/giu],
  ['limit',/(?<!\p{L})(?:quizás?|tal vez|acaso|si|a menos que)(?!\p{L})/giu],
  ['question',/¿[^?]*\??/gu],
  ['contrast',/(?<!\p{L})(?:aunque|pero|sin embargo|sino|más bien)(?!\p{L})/giu],
  ['speech',/(?<!\p{L})(?:respondió|respondieron|dijo|dijeron|preguntó)(?!\p{L})/giu],
];
  const hits=[];
  for(const {ref,text} of verses)for(const [kind,re] of cues)
    for(const hit of text.matchAll(re))hits.push({kind,ref,start:hit.index,end:hit.index+hit[0].length});
  return hits;
}
const worker=`
  const denied=['net','fs.read','fs.write','child','worker','addons','ffi','inspector'];
  if(!process.permission||denied.some(scope=>process.permission.has(scope)))process.exit(2);
  let data='';
  process.stdin.setEncoding('utf8');
  for await(const chunk of process.stdin)data+=chunk;
  const input=JSON.parse(data);
  if(input.role!=='literary-scan')process.exit(3);
  process.stdout.write(JSON.stringify((${scan.toString()})(input.verses)));
`;
export function isolatedScan(rows,identity){
  const input=JSON.stringify(literaryInput(rows,identity));
  const trace={input:digest(input),program:digest(worker),runtime:process.version};
  const p=spawnSync(process.execPath,['--permission','--input-type=module','-e',worker],
    {input,encoding:'utf8',timeout:10000,maxBuffer:16*1024*1024,env:{},cwd:'/',stdio:['pipe','pipe','pipe']});
  if(p.status!==0||p.error)return {signals:[],trace:{...trace,restricted:false}};
  return {signals:JSON.parse(p.stdout),trace:{...trace,restricted:true,output:digest(p.stdout)}};
}

// Normalize every prose field, including limits and questions. Nothing in a local
// reading, including a claimed approval, is an authority to teach.
export function inventory(d){
  const reading=d.reading;
  if(!reading)return [];
  const all=[],rows=new Map(d.rows.map(x=>[x.ref,x.text]));
  function add(id,text,evidence){
    const spans=evidence.map(({ref,start,end})=>({ref,start,end,text:rows.get(ref).slice(start,end)}));
    const record={id,text,spans};
    all.push({...record,key:hash([d.book,d.revision,d.methodHash,d.lpf,record]),use:'inspection'});
  }
  for(const [i,c] of reading.purposes.entries()){
    add('purpose.'+i+'.'+c.kind,c.note,c.evidence);
    add('purpose.'+i+'.limit',c.limit,c.evidence);
  }
  reading.units.forEach((u,i)=>add('unit.'+i,u.note,u.evidence));
  reading.tensions.forEach((t,i)=>{
    t.sides.forEach((s,j)=>add(t.status+'.'+i+'.'+j,s.note,s.evidence));
    add(t.status+'.'+i+'.question',t.question,t.sides.flatMap(s=>s.evidence));
  });
  reading.clarifications.forEach((c,i)=>{
    add('clarification.'+i,c.note,[c.prior,c.later]);
    add('clarification.'+i+'.limit',c.limit,[c.prior,c.later]);
  });
  return all;
}

// Mechanical screening only. Never accept authority or evidence from the proposal.
export function checkSelection(d,selection,receipts=[],challenge){
  const claims=inventory(d),index=new Map(claims.map(c=>[c.key,c]));
  const problems=new Set(),seen=new Set();
  if(!d.trace?.restricted)problems.add('isolation');
  if(d.status!=='provisional'||!claims.length)problems.add('reading');
  if(!Array.isArray(selection)||!selection.length)problems.add('selection');
  else for(const entry of selection){
    if(!entry||Object.getPrototypeOf(entry)!==Object.prototype||
       Object.keys(entry).some(k=>!['key','observation','reasoning','limits','contrary','necessity'].includes(k))){
      problems.add('unexpected');continue;
    }
    if(!index.has(entry.key)||seen.has(entry.key))problems.add('evidence');
    seen.add(entry.key);
    for(const field of ['observation','reasoning','limits','contrary','necessity'])
      if(typeof entry[field]!=='string'||!entry[field].trim())problems.add(field);
  }
  const scope={book:d.book,revision:d.revision,standard:d.methodHash,lpf:d.lpf,artifact:d.artifactHash,
    inventory:hash(claims),selection:hash(selection??[]),isolation:d.isolationHash};
  const authority=verifyAuthority(scope,receipts,challenge);
  if(!authority.verified)problems.add('authority-'+authority.reason);
  // This local exercise does not attest the earlier literary reading or authorize production.
  problems.add('unattested-origin');
  problems.add('independent-audit');
  problems.add('manager');
  return {...teachingBlock,problems:[...problems],eligible:[]};
}
export function controls(d){
  const claims=inventory(d);
  return {...checkSelection(d,[]),book:d.book,revision:d.revision,methodHash:d.methodHash,
    lpf:d.lpf,trace:d.trace,status:d.status,claims,artifactHash:d.artifactHash,inventoryHash:hash(claims),verses:d.rows.length,
    open:d.reading?.tensions.filter(t=>t.status==='open').length??0};
}
