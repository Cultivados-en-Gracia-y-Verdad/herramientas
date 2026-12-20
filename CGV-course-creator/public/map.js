import {featureName} from './features.js';
import {phrases} from './observations.js';
import {directed,roleLabel,roles,referenceLinks} from './relations.js';
const relations={condition:'Condición',relative:'Relativa',purposeOrContent:'Finalidad o contenido',reason:'Posible razón',content:'Contenido',embedded:'Grupo subordinado',apposition:'Aposición',subordinate:'Subordinada',unresolved:'Relación abierta'};
const modes={gramatica:'Gramática',literatura:'Desarrollo',estructura:'Estructura'};
const levels={explicit:'Petición o propósito expreso',inferred:'Deducción propuesta',open:'Cuestión abierta'};
const index=xs=>new Map(xs.map(x=>[x.id,x]));
const distinct=xs=>[...new Set(xs)];
const check=ok=>{if(!ok)throw Error('No se pudieron vincular las fuentes del mapa de Filemón.');};
const range=rs=>rs[0]+(rs.length>1?'–'+rs.at(-1).split(':')[1]:'');
const verseNo=r=>Number(r.split(':')[1]);

export function buildMap(a,d){
 check(a.book==='filemon'&&d.book===a.book&&a.revision==='63f56eb7914486efbf7c9c4e7e41b43d7682c216'&&
   d.revision===a.revision&&a.sourceFingerprint===d.sourceFingerprint&&a.verificationSha256===d.verificationSha256&&
   a.grammarTransfer===false&&d.grammarTransfer===false&&a.release==='NOT_RELEASED'&&d.release===a.release&&d.status==='editorial-proposal');
 const tokens=index(a.tokens),units=index(a.units),obs=index(a.observations),groups=index(a.groups);
 const verses=a.verses.map((v,i)=>({...v,parts:phrases(v.text,i),row:d.rows[i]}));
 const refs=verses.map(v=>v.ref);
 check(refs.length===25&&refs.join()===d.movements.flatMap(m=>m.sections.flatMap(s=>s.refs)).join());
 const byRef=new Map(verses.map(v=>[v.ref,v]));
 for(const v of verses){
   check(v.ref===v.row.ref);
   v.gaps=a.units.filter(u=>u.ref===v.ref&&u.coverage!=='full');
   v.major=d.movements.find(m=>m.refs.includes(v.ref));
   v.minor=v.major.sections.find(h=>h.refs.includes(v.ref));
 }
 // Greek endpoints stay in their native verse. Only published, usable lexical
 // anchors can locate an endpoint within a Spanish phrase.
 function node(ids,group=null){
   const words=ids.map(id=>tokens.get(id));check(words.length&&words.every(Boolean));
   const anchors=distinct(words.flatMap(t=>t.units)).map(id=>units.get(id));
   check(anchors.every(u=>u?.coverage==='full'&&byRef.get(u.ref)?.text.slice(u.start,u.end)===u.text));
   const spots=anchors.flatMap(u=>byRef.get(u.ref).parts.filter(p=>p.start<=u.start&&p.start+p.text.length>=u.end)
     .map(p=>u.ref+'@'+p.start));
   return {ids,group,refs:distinct(words.map(w=>w.ref)),anchors,spots:distinct(spots),greek:words.map(w=>w.form).join(' '),
     limited:words.some(w=>w.withheld||!w.units.length)||!!groups.get(group)?.withheld};
 }
 const head=o=>node(o.head?[o.head]:groups.get(o.id).terminals,o.id);
 const edges=[];
 function add(type,label,left,right,proof,limited=false){
   const pair=type==='peer'||type==='agreement';
   edges.push({type,label,left,right,proof,limited:limited||left.limited||right.limited,pair,
     refs:distinct([...left.refs,...right.refs]),spots:distinct([...left.spots,...right.spots])});
 }
 for(const o of a.observations){
   const h=head(o);
   if(o.parent){
     const marker=o.markers.map(id=>tokens.get(id).form).join(' ');
     add('dependency',relations[o.relationType]??'Dependencia',h,head(obs.get(o.parent)),
       directed(o.id,o.parent)+(o.bridge.length?' · Grupos intermedios '+o.bridge.join(', '):'')+(marker?' · '+marker:''),o.relationWithheld);
   }
   for(const id of o.peers)if(o.id<id)add('peer','Coordinación',h,head(obs.get(id)),o.id+' · '+id,o.relationWithheld||obs.get(id).relationWithheld);
   for(const p of o.parts){
     if(p.id===o.head||!roles[p.role]||!o.head||p.terminals.includes(o.head))continue;
     // Do not duplicate a subordinate clause as a second, phrase-sized role.
     if(o.children.some(id=>groups.get(id).terminals.every(t=>p.terminals.includes(t))))continue;
     add('role',roleLabel(p,tokens,groups),node(p.terminals),h,directed(p.id,o.id),o.withheld);
   }
 }
 for(const t of a.tokens)for(const {from,to,label,kind} of referenceLinks(t)){
   const host=kind==='subject'?a.observations.find(o=>o.head===to):null;
   add('reference',label,node([from]),node([to],host?.id),'MACULA · '+directed(from,to),host?.withheld);
 }
 for(const p of a.agreement){
   const terms={case:'caso',gender:'género',number:'número'};
   add('agreement','Comparación de formas',node([p.left]),node([p.right]),p.group+' · '+p.checks.map(c=>terms[c.feature]+(c.match?' coincide':' difiere')).join(', '),p.withheld);
 }
 const priority=['dependency','peer','role','reference','agreement'];
 edges.sort((a,b)=>priority.indexOf(a.type)-priority.indexOf(b.type));
 const echoes=d.echoes.map(e=>({...e,nodes:e.forms.map(t=>node([t.id]))}));
 return {verses,edges,echoes,d,byRef,obs,tokens};
}

export function mapView(graph,vs,layer,focus,esc){
 const {verses,byRef,edges,echoes,d,obs,tokens}=graph;
 const v=byRef.get('1:'+vs)??verses[16],n=verseNo(v.ref);
 const mode=Object.hasOwn(modes,layer)?layer:'gramatica';
 const comparisonStart=v.ref==='1:17'?edges.find(e=>e.label==='Comparación'&&e.left.refs.includes(v.ref))?.left.anchors[0]?.start:null;
 const modifierSelected=mode==='gramatica'&&comparisonStart!=null&&focus===comparisonStart;
 const selected=modifierSelected?{start:focus}:mode==='gramatica'?v.parts.find(p=>p.start===focus):null;
 const quote=t=>'<i>«'+esc(t).replace(/\*([^*]+)\*/g,'<span>$1</span>')+'»</i>';
 const jump=(ref,text=ref)=>'<button class="map-ref" data-verse="'+verseNo(ref)+'">'+esc(text)+'</button>';
 const links=rs=>rs.map(r=>jump(r)).join(' ');
 const all=edges.filter(e=>e.refs.includes(v.ref));
 const visible=all.filter(e=>{
   if(!selected)return true;
   if(modifierSelected)return e.left.anchors.some(u=>u.ref===v.ref&&u.start>=comparisonStart);
   if(v.ref==='1:17'&&selected===v.parts[2])return [e.left,e.right].some(node=>node.anchors.some(u=>u.ref===v.ref&&u.start===selected.start));
   return e.spots.includes(v.ref+'@'+selected.start);
 });
 function anchors(t){
   const spans=[];
   for(const u of t.anchors){
     const prev=spans.at(-1);
     // Join only consecutive full anchors separated by spaces in this exact verse.
     if(prev&&prev.ref===u.ref&&u.start>prev.end&&/^ +$/.test(byRef.get(u.ref).text.slice(prev.end,u.start))){
       prev.end=u.end;
       prev.text=byRef.get(u.ref).text.slice(prev.start,u.end);
     }else spans.push({...u});
   }
   return spans.map(u=>quote(u.text)+(t.refs.includes(u.ref)?'':' LPF '+jump(u.ref))).join(' · ')||'Sin correspondencia española confirmada';
 }
 const endpoint=(t,label)=>`<div class="map-node"><div>SBLGNT ${links(t.refs)}</div>
   ${label?'<strong class="map-origin">'+esc(label)+'</strong>':''}
   <b lang="grc">${esc(t.greek)}</b><div>${anchors(t)}</div></div>`;
 const diagram=(left,label,right,pair=false)=>`<div class="map-diagram">
   ${endpoint(left,pair?null:label)}
   <div class="map-wire">${pair?'<span>'+esc(label)+'</span>':'<span class="map-spoken">apunta a</span>'}<div aria-hidden="true" class="${pair?'pair':''}"></div></div>
   ${endpoint(right)}</div>`;
 function relation(e){
   return `<div class="map-edge" data-kind="${e.type}">
   ${diagram(e.left,e.label,e.right,e.pair)}
   <details><summary>${e.limited?'Con límites · ':''}Ver evidencia</summary>
   <p>${esc(e.proof)}</p><p>Identificadores griegos · ${esc(e.left.ids.join(', '))} / ${esc(e.right.ids.join(', '))}</p>
   ${e.limited?'<p>Hay restricciones en el grupo, la relación o sus anclajes. No se completa la conexión por inferencia.</p>':''}</details></div>`;
 }
 // The overview is an editorial reading of the LPF. It never creates a lexical link.
 function overview(){
   const part=(p,text,role,description='')=>`<button class="reading-part depth-${p.depth}" data-part="${p.start}" aria-pressed="${selected?.start===p.start}">
    ${role?'<strong>'+role+'</strong>':''}${quote(text)}${description?'<span>'+description+'</span>':''}</button>`;
   if(v.ref==='1:17'){
     const [link,condition,request]=v.parts;
     const governor=all.find(e=>e.label==='Condición')?.right;
     const modifier=all.find(e=>e.label==='Comparación'&&e.right.group===governor?.group);
     const verb=governor?.anchors[0];
     const start=modifier?.left.anchors[0]?.start;
     check(verb&&verb.start===request.start&&start>verb.end&&v.text.slice(verb.end,start).trim()==='');
     return `<div class="reading-lead">${part(link,link.text.replace(/,$/,''),'Enlace')}<span>Pablo retoma lo que acaba de decir sobre Onésimo.</span></div>
      <div class="reading-converge">
       ${part(condition,condition.text.replace(/,$/,''),'Condición','La condición se refiere a cómo Filemón considera a Pablo.')}
       <div class="reading-arrow" aria-label="La condición se refiere a la petición">↓</div>
       ${part(request,verb.text,'Petición','Pablo pide a Filemón que reciba a Onésimo.')}
       <div class="reading-arrow" aria-label="La comparación se refiere a la petición">↑</div>
       ${part({start,depth:1},v.text.slice(start).replace(/\.$/,''),'Comparación','¿Cómo ha de recibirlo? Como recibiría a Pablo.')}
      </div>`;
   }
   return '<div class="reading-order">'+v.parts.map(p=>part(p,p.text,'')).join('')+'</div><p>'+esc(v.row.note)+'</p>';
 }
 function grammar(){
   const missing=v.row.groups.flatMap(id=>obs.get(id).unresolvedSlots);
   const crossing=v.row.spanning.map(id=>obs.get(id));
   const restrictions=[...tokens.values()].filter(t=>t.ref===v.ref&&t.excluded.length);
   const primary=visible.filter(e=>['dependency','peer','role'].includes(e.type));
   const secondary=visible.filter(e=>!primary.includes(e));
   return `<div class="reading-overview"><div class="eyebrow">Lectura propuesta · LPF</div>
     ${overview()}</div>
    <div class="map-count"><b>${visible.length} relaciones en el griego</b>${selected?'<button class="map-ref" data-clear>Ver todo el versículo</button>':''}</div>
    <p class="muted">Elige una frase para filtrar la evidencia. La etiqueta describe el origen de la flecha. Esta apunta al grupo principal de la relación, al verbo del sujeto propuesto o al posible referente. La coordinación, la concordancia y la repetición se muestran sin flecha.</p>
    ${v.gaps.length?'<p class="map-warning">'+(v.ref==='1:17'?'La LPF incluye '+quote(v.gaps[0].text)+'. Falta confirmar qué palabra griega le corresponde en la alineación publicada.':'Falta confirmar la correspondencia completa con el griego de '+v.gaps.map(g=>quote(g.text)).join(' · '))+'</p>':''}
    ${restrictions.map(t=>'<p class="map-warning">'+esc(t.form)+' · Excluido de la comparación · '+t.excluded.map(x=>featureName[x]).join(', ')+'</p>').join('')}
    ${missing.length?'<p class="map-warning">Participante sin identificar · '+esc(missing.join(', '))+'</p>':''}
    ${crossing.length?'<p>También forman parte de este versículo grupos con núcleo o inicio en '+links(distinct(crossing.map(o=>o.ref)))+'.</p>':''}
    ${primary.length?'<details class="map-more primary-evidence" '+(selected?'open':'')+'><summary>Verbos, cláusulas y complementos · '+primary.length+'</summary><p>Estas relaciones proceden del SBLGNT. Las palabras españolas ayudan a ubicarlas. No establecen por sí solas la sintaxis de la LPF ni del TR1894.</p>'+primary.map(relation).join('')+'</details>':''}
    ${secondary.length?'<details class="map-more" '+(selected&&!primary.length?'open':'')+'><summary>Referentes, sujetos propuestos y concordancia · '+secondary.length+'</summary>'+secondary.map(relation).join('')+'</details>':''}
    ${visible.length?'':'<p class="map-warning">No se identificaron enlaces para esta selección. La relación queda abierta.</p>'}`;
 }
 function literary(){
   const nearby=verses.slice(Math.max(n-2,0),n+1);
   const matches=echoes.filter(e=>e.forms.some(f=>f.ref===v.ref));
   return `<h3>Desarrollo propuesto</h3><p>El recorrido sigue el orden de la carta. La sucesión por sí sola no establece una causa.</p>
    ${matches.map(e=>'<div class="map-edge">'+diagram(e.nodes[0],'Repetición · '+e.lemma,e.nodes[1],true)+'<p><b>Lectura propuesta</b> · '+esc(e.note)+'</p></div>').join('')}
    <div class="map-path">${nearby.map(x=>'<div class="map-stop '+(x===v?'current':'')+'">'+jump(x.ref)+' '+esc(x.row.note)+'</div>').join('')}</div>
    ${d.aims.filter(x=>x.refs.includes(v.ref)).map(x=>'<div class="map-aim"><b>'+levels[x.level]+'</b><div>'+links(x.refs)+'</div>'+esc(x.note)+'</div>').join('')}
    ${d.signals.filter(x=>x.ref===v.ref).map(x=>'<p>'+(x.group?esc(tokens.get(x.head).form)+' · '+esc(x.group):quote(v.text.slice(x.start,x.end)))+' — '+esc(x.kind)+(x.limited?' · con límites':'')+'</p>').join('')}`;
 }
 function structure(){
   function branch(h){
     const active=h.refs.includes(v.ref);
     return `<div class="map-stop ${active?'current':''}" data-level="${h.level}">
       ${jump(h.refs[0],range(h.refs)+' · '+h.level)} ${esc(h.title)}
       ${active?`<p>${esc(h.why)}</p>
        ${h.alternative?'<p><b>Otra posibilidad</b> · '+esc(h.alternative)+'</p>':''}
        ${d.alternatives.filter(x=>x.ref===h.refs[0]&&!h.subsections?.length).map(x=>'<p><b>Otra posibilidad</b> · '+esc(x.note)+'</p>').join('')}
        ${h.crossing.map(x=>'<p>Dependencia griega · '+directed(jump(x.from),jump(x.to))+(x.limited?' · con límites':'')+'</p>').join('')}`:''}
       ${h.subsections?.length?h.subsections.map(branch).join(''):active?'<div>'+links(h.refs)+'</div>':''}</div>`;
   }
   return `<h3>Organización propuesta</h3><p>Elige una sección. Los H3 distinguen pasos dentro del mismo H2. <a href="#filemon/desarrollo">Comparar con el esquema anterior</a></p>
    ${d.movements.map(m=>`<section class="map-branch ${v.major===m?'active':''}">${jump(m.refs[0],range(m.refs)+' · H1')} <b>${esc(m.title)}</b>
     ${m.sections.map(branch).join('')}</section>`).join('')}`;
 }
 return `<div class="relmap" data-mode="${mode}">
   <div class="map-bar"><h2>Mapa de relaciones</h2><select id="map-verse" aria-label="Versículo del mapa">${verses.map(x=>'<option value="'+verseNo(x.ref)+'" '+(x===v?'selected':'')+'>Filemón '+x.ref+'</option>').join('')}</select></div>
   <div class="map-scripture"><b>Filemón ${v.ref} · LPF</b><br>${quote(v.text)}</div>
   <div class="map-layers">${Object.entries(modes).map(([k,label])=>'<button data-layer="'+k+'" aria-pressed="'+(k===mode)+'">'+label+'</button>').join('')}</div>
   ${mode==='estructura'?structure():mode==='literatura'?literary():grammar()}
   <p><a href="#filemon/observaciones/1/${n}">Ver observaciones de Filemón ${v.ref} →</a></p>
   <p class="muted">Solo lectura · Propuesta en revisión · cgv-data ${esc(d.revision.slice(0,12))}</p></div>`;
}

export function mountMap(host,a,d,vs,layer,esc){
 const graph=buildMap(a,d);
 let n=graph.byRef.has('1:'+vs)?+vs:17,mode=Object.hasOwn(modes,layer)?layer:'gramatica',part=null;
 function draw(){host.innerHTML=mapView(graph,n,mode,part,esc);}
 draw();
 host.onchange=e=>{if(e.target.id==='map-verse')navigate(+e.target.value,mode);};
 function navigate(next,m){
   n=next;mode=m;part=null;
   history.replaceState(null,'','#filemon/mapa/1/'+n+'/'+mode);
   draw();host.scrollIntoView({block:'start'});
   host.querySelector('[data-layer][aria-pressed=true]').focus({preventScroll:true});
 }
 host.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.layer)return navigate(n,b.dataset.layer);
   if(b.dataset.verse)return navigate(+b.dataset.verse,mode);
   if(b.hasAttribute('data-clear')||b.hasAttribute('data-part')){
     const target=+b.dataset.part;
     part=b.hasAttribute('data-clear')||part===target?null:target;
     draw();host.querySelector('[data-part][aria-pressed=true]')?.focus({preventScroll:true});
   }
 };
}
