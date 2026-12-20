import {isolatedScan,digest} from './safeguards.mjs';
import {readFileSync,readdirSync,realpathSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';

// The only inputs are the ordered LPF, its identity and an optional separate reading.
export function assess(rows,identity,reading=null,scan={signals:[]}){
  const byRef=new Map();
  let last=[0,0];
  for(const [i,row] of rows.entries()){
    const {ref,text}=row,[ch,v]=ref.split(':').map(Number);
    if(!/^[1-9]\d*:[1-9]\d*$/.test(ref)||ch<last[0]||ch===last[0]&&v<=last[1]||!text.trim())throw Error('Orden LPF inválido');
    byRef.set(ref,i);
    last=[ch,v];
  }
  if(!rows.length||rows.length!==identity.count)throw Error('Alcance incompleto');
  const result={...identity,method:'literary/1',rows,signals:scan.signals,trace:scan.trace,release:'NOT_RELEASED',status:'missing',reading:null};
  if(!reading)return result;
  // An obsolete or malformed reading cannot be partially displayed.
  const fail=()=>{throw Error('Lectura incompatible')};
  const prose=s=>typeof s==='string'&&s.trim()?s:fail();
  const list=(xs,min=0)=>Array.isArray(xs)&&xs.length>=min?xs:fail();
  const pos=ref=>byRef.get(ref)??fail();
  function anchor([ref,start,end]){
    const {text}=rows[pos(ref)];
    if(!Number.isInteger(start)||!Number.isInteger(end)||start<0||start>=end||end>text.length||!text.slice(start,end).trim())fail();
    return {ref,start,end};
  }
  function claim(c){
    return {note:prose(c.note),evidence:list(c.evidence,1).map(anchor)};
  }
  try{
    if(reading.schema!==1||reading.book!==identity.book||reading.lpf!==identity.lpf||
      reading.revision!==identity.revision||reading.methodHash!==identity.methodHash)fail();
    let cursor=0;
    const units=list(reading.units,1).map(u=>{
      if(pos(u.first)!==cursor||pos(u.last)<cursor)fail();
      const part=claim(u);
      if(part.evidence.some(a=>pos(a.ref)<cursor||pos(a.ref)>pos(u.last)))fail();
      cursor=pos(u.last)+1;
      return {...part,first:u.first,last:u.last};
    });
    if(cursor!==rows.length)fail();
    const tensions=list(reading.tensions).map(t=>{
      if(!['open','paired'].includes(t.status)||t.resolution!==undefined)fail();
      return {status:t.status,sides:list(t.sides,t.status==='paired'?2:1).map(claim),question:prose(t.question)};
    });
    const purposes=list(reading.purposes).map(p=>{
      if(!['request','explicit','inferred','alternative'].includes(p.kind))fail();
      const c=claim(p);
      if(['inferred','alternative'].includes(p.kind)&&new Set(c.evidence.map(a=>a.ref)).size<2)fail();
      return {...c,kind:p.kind,limit:prose(p.limit)};
    });
    const clarifications=list(reading.clarifications).map(c=>{
      const prior=anchor(c.prior),later=anchor(c.later);
      if(pos(later.ref)<pos(prior.ref)||later.ref===prior.ref&&later.start<prior.end)fail();
      return {prior,later,note:prose(c.note),limit:prose(c.limit)};
    });
    return {...result,status:'provisional',reading:{units,tensions,purposes,clarifications}};
  }catch{return {...result,status:'incompatible'};}
}
const root=process.env.CGV_CURRICULUM_PATH||resolve(fileURLToPath(new URL('.',import.meta.url)),'../../curriculo');
function findReading(book){
  if(!/^[a-z0-9]+$/.test(book))throw Error('Libro inválido');
  let dirs;
  try{dirs=readdirSync(root,{withFileTypes:true});}catch(e){return e.code==='ENOENT'?null:{};}
  const hits=[];
  for(const dir of dirs.filter(d=>d.isDirectory()&&/^\d+\./.test(d.name))){
    try{
      const path=resolve(realpathSync(root),dir.name,'reports',book,'literary-reading-v02.json');
      if(realpathSync(path)!==path||!lstatSync(path).isFile()||lstatSync(path).size>8*1024*1024)return {};
      const raw=readFileSync(path,'utf8');
      hits.push({data:JSON.parse(raw),artifactHash:digest(raw)});
    }
    catch(e){if(e.code!=='ENOENT')return {};}
  }
  return hits.length===0?null:hits.length===1?(hits[0]||{}):{};
}
export function literary(item){
  const r=item.report,book=r.book.id;
  const rows=r.chapters.flatMap(ch=>item.chapter(ch).map(v=>({ref:ch+':'+v.verse,text:v.text})));
  const identity={book,lpf:r.hashes.LPF,revision:r.revision,count:r.verses,methodHash:r.standardSha256};
  const scan=isolatedScan(rows,identity);
  const file=findReading(book);
  return {...assess(rows,identity,file===null?null:file.data||{},scan),artifactHash:file?.artifactHash};
}
