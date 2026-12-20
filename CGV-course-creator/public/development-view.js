import {directed} from './relations.js';
const levels={explicit:'Lo que Pablo pide o expresa',inferred:'Lo que se puede deducir',open:'Lo que queda abierto'};
export function developmentView(d,a,esc){
 const verses=new Map(a.verses.map(v=>[v.ref,v.text]));
 const rows=new Map(d.rows.map(r=>[r.ref,r]));
 const range=refs=>refs[0]+(refs.length>1?'–'+refs.at(-1).split(':')[1]:'');
 const url=r=>'#filemon/gramatica/'+r.replace(':','/');
 const grammar=r=>'<a href="'+esc(url(r))+'">'+esc(r)+'</a>';
 const refs=rs=>rs.map(grammar).join(', ');
 const quote=text=>'<i>«'+esc(text).replace(/\*([^*]+)\*/g,'<span>$1</span>')+'»</i>';
 const excerpt=e=>quote(verses.get(e.ref).slice(e.start,e.end));
 function verse(r){
   const row=rows.get(r),links=d.links.filter(x=>x.from===r);
   return `<div class="flow-row"><b>Filemón ${esc(r)}</b> ${quote(verses.get(r))}
    <p>${esc(row.note)}</p>
    <details><summary>Evidencia gramatical · ${esc(r)}</summary>
    <p>Grupos SBLGNT · ${esc(row.groups.join(', ')||'sin núcleo propio')}${row.spanning.length?' · También abarca este versículo '+esc(row.spanning.join(', ')):''}</p>
    ${links.map(l=>'<p>'+directed(esc(l.child),esc(l.parent))+' en '+grammar(l.to)+(l.limited?' · con límites':'')+'</p>').join('')}
    <p>${row.gaps.length} conexiones LPF incompletas · ${row.limits.length} grupos propios con restricciones.</p>
    <a href="${esc(url(r))}">Consultar Gramática en ${esc(r)} →</a></details></div>`;
 }
 function section(h){
   const nested=h.level==='H3';
   return `<details class="${nested?'flow-subsection':'flow-section'}"><summary><span>${esc(range(h.refs))} · ${esc(h.level)}</span> ${esc(h.title)}</summary>
    <div class="flow-reason"><b>Por qué aquí</b> · ${h.evidence.map(e=>grammar(e.ref)+' '+excerpt(e)).join(' · ')}
    <p>${esc(h.why)}</p>
    ${h.crossing.map(l=>'<p>La división literaria atraviesa una conexión griega entre '+grammar(l.from)+' y '+grammar(l.to)+'. La relación queda abierta a revisión.</p>').join('')}</div>
    ${d.alternatives.filter(x=>x.ref===h.refs[0]&&!d.movements.some(m=>m.refs[0]===x.ref)).map(x=>'<p class="flow-alt">'+esc(x.note)+'</p>').join('')}
    ${h.alternative?'<p class="flow-alt"><b>Otra lectura</b> · '+esc(h.alternative)+'</p>':''}
    ${h.subsections?.length?h.subsections.map(section).join(''):h.refs.map(verse).join('')}</details>`;
 }
 return `<section class="flow"><div class="eyebrow">Propuesta editorial · Filemón 1:1–25</div><p><a href="#filemon/proposito">Comparar con la lectura independiente y sus preguntas abiertas</a></p>
  <h2>El desarrollo de la carta</h2>
  <p>Abre cada H2 para seguir el texto versículo por versículo. Los títulos son propuestas de lectura. MACULA aporta evidencia del griego.</p>
  <details class="panel flow-aims outline-review" open><summary>Del esquema anterior a la propuesta actual</summary>
   <p>El H2 resume un desarrollo completo. El H3 distingue pasos dentro de él. Se revisaron los límites entre secciones de cada H1.</p>
   ${d.movements.map(m=>'<div class="outline-group"><b>'+range(m.refs)+' · H1 — '+esc(m.title)+'</b>'+m.sections.map(h=>
    '<div class="outline-parent">'+range(h.refs)+' · H2 — '+esc(h.title)+h.subsections.map(c=>'<div class="outline-child">'+range(c.refs)+' · H3 — '+esc(c.title)+'</div>').join('')+'</div>').join('')+'</div>').join('')}
   <details><summary>Comparar los ocho H2 anteriores</summary>
    ${d.previous.map(h=>{
      const parent=d.movements.flatMap(m=>m.sections).find(p=>p.key===h.parent);
      const proposed=parent.subsections.find(c=>c.key===h.key)??parent;
      return '<div class="level-compare"><div><b>'+range(h.refs)+' · H2 anterior</b><br>'+esc(h.title)+'</div><div><b>'+(h.level==='H2'?'Se mantiene como H2':'Pasa a H3 dentro de '+range(parent.refs))+'</b><br>'+esc(proposed.title)+'</div></div>';
    }).join('')}</details>
   <details><summary>¿Por qué conservar o agrupar cada sección?</summary>
    ${d.review.map(x=>'<div class="outline-decision"><b>'+grammar(x.ref)+' · '+(x.children?'Paso dentro del mismo desarrollo':'Nuevo desarrollo')+'</b><p>'+esc(x.why)+'</p><p>'+x.evidence.map(e=>grammar(e.ref)+' '+excerpt(e)).join(' · ')+'</p>'+
      (x.continuation?'<p>Conexión griega · '+directed(grammar(x.continuation.from),grammar(x.continuation.to))+(x.continuation.limited?' · con límites':'')+'</p>':'')+
      (x.echo?'<p>Repetición griega · '+refs(x.echo)+'</p>':'')+
      (x.alternative?'<p><b>Otra lectura</b> · '+esc(x.alternative)+'</p>':'')+'</div>').join('')}
    <p>El griego aporta indicios. La alineación tiene limitaciones y no determina el nivel del título.</p></details>
   </details>
  <details class="panel flow-aims"><summary>¿Qué busca Pablo? · Telos</summary>
  ${Object.entries(levels).map(([level,title])=>'<h3>'+title+'</h3>'+d.aims.filter(x=>x.level===level).map(x=>'<p>'+refs(x.refs)+' — '+esc(x.note)+'</p>').join('')).join('')}</details>
  <details class="panel flow-aims"><summary>Indicios del desarrollo · ${d.signals.length} coincidencias</summary>
    <p>Se buscan enlaces en la LPF y formas verbales en el griego por separado. Una coincidencia puede estar dentro de una sección y no decide dónde dividirla.</p>
    ${d.signals.map(x=>'<p>'+grammar(x.ref)+' · '+(x.group?esc(x.group):excerpt(x))+' — '+esc(x.kind)+(x.limited?' · con límites':'')+'</p>').join('')}</details>
  ${d.movements.map(m=>`<article class="panel flow-major"><div class="eyebrow">Filemón ${esc(range(m.refs))} · H1</div><h2>${esc(m.title)}</h2>
    ${d.alternatives.filter(x=>x.ref===m.refs[0]).map(x=>'<p class="flow-alt">'+esc(x.note)+'</p>').join('')}
    ${m.sections.map(section).join('')}</article>`).join('')}
  <details class="panel flow-aims"><summary>Palabras que vuelven en la carta</summary>
    ${d.echoes.map(e=>'<p>'+refs(e.forms.map(x=>x.ref))+' · '+esc(e.lemma)+' — '+esc(e.note)+'</p>').join('')}
    <p>La repetición se comprueba en el griego. Su contribución al argumento es una propuesta de lectura.</p></details>
  <p class="muted">Piloto de Filemón · ${d.rows.length} versículos · ${a.observations.length} grupos observados · ${d.links.length} relaciones entre versículos. La división en H1, H2 y H3 requiere revisión. Sin aprobación para publicar.</p></section>`;
}
