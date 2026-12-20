import {preview,courseFor} from './lesson.mjs';
import {renderLesson} from './lesson-view.mjs';
import {explanationRecord} from './explanation-record.mjs';
import {pilotRecord} from './pilot-record.mjs';
import {controls,teachingBlock} from './safeguards.mjs';
import {literary} from './literary.mjs';
import {readDiscourse} from './discourse.mjs';
import {development} from './development.mjs';
import {observationIndex} from './grammar.mjs';
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {openSources} from './sources.mjs';

const port=Number(process.env.PORT??1440);
if(!Number.isInteger(port)||port<1024||port>65535) throw new Error('Puerto no válido.');
const files=new Map([['/','index.html'],['/app.js','app.js'],['/explanation-view.js','explanation-view.js'],['/safeguards-view.js','safeguards-view.js'],['/literary-view.js','literary-view.js'],['/discourse-view.js','discourse-view.js'],['/features.js','features.js'],['/map.js','map.js'],['/relations.js','relations.js'],['/connection-review.js','connection-review.js'],['/observations.js','observations.js'],['/development-view.js','development-view.js'],['/grammar-view.js','grammar-view.js'],['/style.css','style.css'],['/lesson.css','lesson.css']].map(([url,name])=>
  [url,[readFileSync(new URL('./public/'+name,import.meta.url)),name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':'text/html']]));
// Preserve the restrictive web CSP. Downloaded files embed their own print stylesheet.
const style=files.get('/lesson.css');
style[0]=Buffer.concat([style[0],Buffer.from(Array.from({length:32},(_,d)=>'.phrase[data-depth="'+d+'"]{--d:'+d+'}').join(''))]);
const sources=await openSources();
const server=createServer(async(req,res)=>{
  const send=(code,value,type='application/json')=>{
    res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store',
      'Content-Security-Policy':"default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      'X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'});
    res.end(type==='application/json'?JSON.stringify(value):value);
  };
  try {
    if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host)) return send(403,{error:'Solo acceso local.'});
    if(req.method!=='GET') return send(405,{error:'Solo lectura.'});
    const path=req.url.split('?')[0];
    if(files.has(path)) return send(200,...files.get(path));
    sources.check();
    if(path==='/standard') return send(200,sources.method,'text/plain');
    if(path==='/api/catalog') return send(200,sources.catalog);
    const match=/^\/api\/books\/([a-z0-9]+)(?:\/(report|controls|preview|manual|literary|discourse|(?:development|grammar)(?:\.json)?|[1-9]\d*))?$/.exec(path);
    if(match) {
      const [,id,part]=match;
      const item=await sources.get(id);
      if(item){
        sources.check();
        if(!part) return send(200,{...item.report,gaps:item.gaps,previewEdition:courseFor(id)?.edition??2,previewAvailable:item.report.grammarPilot&&!!courseFor(id)});
        if(part==='preview'){
          const course=courseFor(id);
          if(!course)return send(404,{error:'No hay borrador para este libro.'});
          try{
            const draft=await preview(item,course);
            sources.check();
            return send(200,renderLesson(draft),'text/html');
          }catch{
            return send(409,{error:'Borrador pendiente de comprobar. Cambió la fuente, el material o la revisión.'});
          }
        }
        if(part==='manual')return send(403,teachingBlock);
        if(part==='controls'||part==='literary'){
          const result=literary(item);
          sources.check();
          return send(200,part==='controls'?{...controls(result),pilot:pilotRecord(item),explanation:explanationRecord(item)}:result);
        }
        if(part==='discourse'){
          const result=await readDiscourse(item);
          sources.check();
          return send(200,result);
        }
        if(part==='report'){
          res.setHeader('Content-Disposition','attachment; filename="fuentes-'+id+'.json"');
          return send(200,item.report);
        }
        if(part?.startsWith('grammar')||part?.startsWith('development')){
          const a=await item.grammar();
          sources.check();
          if(!a)return send(409,{error:'Piloto no disponible. Revisa las fuentes y la verificación de MACULA.'});
          if(part.startsWith('development')){
            const draft=development(a);
            if(part==='development.json'){
              res.setHeader('Content-Disposition','attachment; filename="desarrollo-'+id+'.json"');
              return send(200,draft);
            }
            return send(200,{draft,verses:a.verses,observations:a.observations.map(o=>o.id)});
          }
          if(part==='grammar.json'){
            res.setHeader('Content-Disposition','attachment; filename="observaciones-'+id+'.json"');
            return send(200,observationIndex(a));
          }
          return send(200,a);
        }
        if(item.report.chapters.includes(+part)) return send(200,item.chapter(+part));
      }
    }
    send(404,{error:'Recurso no disponible.'});
  }catch(e){
    console.error(e.message);
    send(503,{error:'No se pudieron comprobar las fuentes. Revisa la versión de cgv-data y reinicia la aplicación.'});
  }
});
server.on('error',async e=>{console.error(e.message);await sources.close();process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log('CGV Course Creator · http://127.0.0.1:'+port));
for(const signal of ['SIGINT','SIGTERM']) process.once(signal,async()=>{server.close();await sources.close();});
