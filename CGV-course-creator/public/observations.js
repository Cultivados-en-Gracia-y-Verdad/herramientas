import {directed} from './relations.js';
import {featureName} from './features.js';
import {classify,reviewNote} from './connection-review.js';
import {grammarView} from './grammar-view.js';

// Editorial phrase starts and nesting for the pinned LPF. Never supply missing wording.
const breaks=[
 [[0,'y Timoteo'],[1,'a Filemón']],
 [[1,'y a Arquipo'],[1,'y a la congregación']],
 [[1,'de parte'],[1,'y del Señor']],
 [[1,'haciendo']],
 [[2,'que tienes']],
 [[2,'en el conocimiento']],
 [[1,'porque']],
 [[1,'aunque'],[2,'para ordenarte']],
 [[0,'más bien'],[1,'siendo']],
 [[1,'a quien']],
 [[1,'pero ahora'],[1,'a quien']],
 [[1,'es decir']],
 [[2,'para que']],
 [[1,'para que'],[2,'sino']],
 [[1,'para que']],
 [[1,'sino más'],[2,'un hermano'],[3,'especialmente'],[3,'pero ¡'],[4,'tanto en']],
 [[1,'si me'],[0,'recíbelo']],
 [[1,'o te debe'],[0,'carga']],
 [[1,'yo pagaré'],[2,'para no'],[3,'que, además']],
 [[0,'da descanso']],
 [[0,'te escribí'],[1,'sabiendo']],
 [[1,'pues espero'],[2,'que, por medio']],
 [[1,'mi compañero']],
 [[1,'mis colaboradores']],
 [[0,'Amén']]
];
const firstDepth=[0,1,0,0,1,1,0,0,0,0,1,0,1,0,0,1,0,1,0,0,1,0,0,0,0];
const check=ok=>{if(!ok)throw Error('No coinciden las fuentes de Filemón. Revisa la publicación antes de continuar.');};
export function phrases(text,i){
 const starts=[[firstDepth[i],0]];
 for(const [depth,cue] of breaks[i]){
   const pos=text.indexOf(' '+cue)+1;
   check(pos>starts.at(-1)[1]&&text.lastIndexOf(' '+cue)===pos-1);
   starts.push([depth,pos]);
 }
 const parts=starts.map(([depth,start],k)=>({depth,start,text:text.slice(start,starts[k+1]?.[1]).trim()}));
 check(parts.map(p=>p.text).join(' ')===text);
 return parts;
}
const range=rs=>rs[0]+(rs.length>1?'–'+rs.at(-1).split(':')[1]:'');
const levels={explicit:'Lo que Pablo expresa',inferred:'Deducción propuesta',open:'Lo que queda abierto'};
export function observationsView(a,d,r,esc,chapter){
 check(a.book==='filemon'&&d.book===a.book&&r.book.id===a.book&&a.revision===d.revision&&d.revision===r.revision&&
  a.revision==='63f56eb7914486efbf7c9c4e7e41b43d7682c216'&&a.sourceFingerprint===d.sourceFingerprint&&
  a.verificationSha256===d.verificationSha256&&r.verification.sha256===a.verificationSha256&&
  a.grammarTransfer===false&&d.grammarTransfer===false&&d.status==='editorial-proposal'&&
  a.release==='NOT_RELEASED'&&d.release===a.release&&a.verses.length===breaks.length&&d.rows.length===breaks.length);
 check(chapter.length===a.verses.length&&chapter.every((v,i)=>v.verse===i+1&&v.text===a.verses[i].text)&&
  chapter.flatMap(v=>v.words).length===a.tokens.length);
 const refs=a.verses.map(v=>v.ref);
 check(d.movements.flatMap(m=>m.sections.flatMap(h=>h.refs)).join()===refs.join()&&
  d.rows.flatMap(row=>row.groups).join()===a.observations.map(o=>o.id).join());
 const gaps=new Map(r.gaps.map(g=>[g.unitId,g]));
 check(gaps.size===a.summary.incomplete&&d.rows.flatMap(row=>row.gaps).length===gaps.size);
 const link=ref=>'<a href="#filemon/observaciones/'+esc(ref.replace(':','/'))+'">'+esc(ref)+'</a>';
 const links=rs=>rs.map(link).join(', ');
 const quote=text=>'<i>«'+esc(text).replace(/\*([^*]+)\*/g,'<span class="supplied">$1</span>')+'»</i>';
 const excerpt=e=>quote(a.verses[refs.indexOf(e.ref)].text.slice(e.start,e.end));
 const form=id=>a.tokens.find(t=>t.id===id);
 function verse(v,i){
   const row=d.rows[i],ref=v.ref,n=i+1;
   check(row.ref===ref&&ref==='1:'+n);
   const section=d.movements.flatMap(m=>m.sections).find(h=>h.refs.includes(ref));
   const headings=[section,...section.subsections].filter(h=>h.refs[0]===ref);
   const major=d.movements.find(m=>m.refs[0]===ref);
   const aims=d.aims.filter(x=>x.refs.includes(ref));
   const echoes=d.echoes.filter(x=>x.forms.some(t=>t.ref===ref));
   const signals=d.signals.filter(x=>x.ref===ref);
   const cross=d.links.filter(l=>l.from===ref||l.to===ref);
   const excluded=a.tokens.filter(t=>t.ref===ref&&t.excluded.length);
   const parts=phrases(v.text,i);

   const blocked=row.groups.flatMap(id=>a.observations.find(o=>o.id===id).unresolvedSlots);
   return `<article class="obs-verse" id="v${n}">
    ${major?`<div class="obs-major"><span>Filemón ${range(major.refs)} · H1 propuesto</span><h2>${esc(major.title)}</h2></div>`:''}
    ${headings.map(section=>`<div class="${section.level==='H3'?'obs-subsection':'obs-minor'}"><span>Filemón ${range(section.refs)} · ${section.level} propuesto</span><h3>${esc(section.title)}</h3>
     <details><summary>Fundamento de la división y alternativas</summary>
      <p>${section.evidence.map(e=>link(e.ref)+' '+excerpt(e)).join(' · ')}</p><p>${esc(section.why)}</p>
      ${section.alternative?'<p>'+esc(section.alternative)+'</p>':''}
      ${d.alternatives.filter(x=>x.ref===ref&&section===headings[0]).map(x=>'<p><b>Otra lectura</b> · '+esc(x.note)+'</p>').join('')}
      ${section.crossing.map(x=>'<p>La conexión griega entre '+link(x.from)+' y '+link(x.to)+' atraviesa esta división.</p>').join('')}</details></div>`).join('')}
    <section class="panel obs-body">
     <h4>Filemón ${esc(ref)}</h4>
     <div class="obs-text">${quote(v.text)}</div>
     <div class="obs-flow"><strong>Desarrollo propuesto</strong>
     ${parts.map(p=>`<div class="phrase depth-${p.depth}">${quote(p.text)}</div>`).join('')}</div>
     <p class="obs-reading">${esc(row.note)}</p>
     ${signals.length?'<div class="obs-signals">'+signals.map(x=>'<div>'+(x.group?'<span lang="grc">'+esc(form(x.head).form)+'</span> · '+esc(x.group):excerpt(x))+' — '+esc(x.kind)+(x.limited?' · con límites':'')+'</div>').join('')+'</div>':''}
     ${cross.map(x=>'<p class="obs-cross">Dependencia griega · '+directed(link(x.from)+' ('+esc(x.child)+')',link(x.to)+' ('+esc(x.parent)+')')+(x.limited?' · con límites':'')+'</p>').join('')}
     ${echoes.map(x=>'<p class="obs-echo"><b>Conexión propuesta</b> · '+links(x.forms.map(f=>f.ref))+' · '+esc(x.lemma)+'<br>'+esc(x.note)+'</p>').join('')}
     ${aims.length?`<details class="obs-aim"><summary>Propósito y alcance · ${aims.length}</summary>${aims.map(x=>'<p><b>'+levels[x.level]+'</b> · '+links(x.refs)+'<br>'+esc(x.note)+'</p>').join('')}</details>`:''}
     ${blocked.length?'<p class="warn">Participante sin identificar · '+esc(blocked.join(', '))+'</p>':''}
     ${excluded.map(t=>'<p class="warn">Dato excluido · '+esc(t.form)+' · '+t.excluded.map(k=>featureName[k]).join(', ')+'</p>').join('')}
     ${row.gaps.length?`<details class="obs-gaps"><summary>Conexiones LPF incompletas · ${row.gaps.length}</summary>
      ${row.gaps.map(id=>{const g=gaps.get(id);check(g&&g.reference==='Filemón '+ref);return '<div class="obs-gap">'+quote(g.surface)+' · '+(g.coverage==='partial'?'Parcial':'Sin conexión')+
       (g.candidate?' · Propuesta léxica SBLGNT '+esc(g.sourceVerse)+' · '+esc(g.candidate):' · Sin propuesta léxica')+'<p>'+reviewNote(classify(g,r))+'</p><p lang="en">'+esc(g.reason)+'</p></div>';}).join('')}</details>`:''}
     <details class="obs-grammar"><summary>Gramática · ${row.groups.length} grupos propios${row.spanning.length?' · '+row.spanning.length+' compartidos':''}${row.limits.length?' · '+row.limits.length+' con límites':''}</summary>
      ${grammarView(a,n,esc,true)}
      <details class="obs-codes"><summary>Códigos morfológicos publicados · ${chapter[i].words.length}</summary>
      <p>Inventario por versículo. El orden de las formas no establece su correspondencia con la LPF.</p>
      ${chapter[i].words.map(([word,lemma,code,description,omitted])=>'<div class="obs-code"><b lang="grc">'+esc(word)+'</b> · '+esc(lemma)+' · '+(omitted?'<b class="warn">Dato excluido</b>':'<code>'+esc(code)+'</code><p>'+esc(description)+'</p>')+'</div>').join('')}</details></details>
    </section></article>`;
 }
 return `<section class="workspace">
  <div class="obs-tools"><select aria-label="Ir al versículo" id="obs-jump"><option value="">Ir al versículo</option>${refs.map((ref,i)=>'<option value="'+(i+1)+'">'+ref+'</option>').join('')}</select>
  <button data-expand="yes">Expandir todo</button><button data-expand="no">Contraer todo</button></div>
  <h2>Observaciones de Filemón</h2>
  <p>Lectura en revisión · ${refs.length} versículos · ${a.observations.length} grupos observados · ${a.tokens.length} formas griegas</p>
  <p>Las frases y su sangría proponen una lectura del desarrollo. La sintaxis de MACULA corresponde al SBLGNT. Los vínculos léxicos no confirman la gramática de la LPF ni del TR1894.</p>
  <details><summary>Alcance y fuentes</summary><p>Las conexiones internas esperan revisión. No se han evaluado comparaciones con otros libros. La cronología y los agentes no se deducen solo de la forma verbal.</p>
  <p>${a.summary.incomplete} vínculos incompletos · ${a.summary.excluded} rasgos excluidos · Sin autorización de publicación.</p>
  <p>${esc(a.attribution)} · ${esc(a.license)} · cgv-data ${esc(a.revision)}</p></details>
  ${a.verses.map(verse).join('')}</section>`;
}
