import {safeguardsView} from './safeguards-view.js';
import {literaryView} from './literary-view.js';
import {mountDiscourse} from './discourse-view.js';
import {mountMap} from './map.js';
import {featureName} from './features.js';
import {classify,routes,reviewNote,matchReview} from './connection-review.js';
import {observationsView} from './observations.js';
import {developmentView} from './development-view.js';
import {grammarView} from './grammar-view.js';
const $=id=>document.getElementById(id);
const fmt=n=>n.toLocaleString('es-MX');
const clean=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const main=$('main');
const paths={
 book:'M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15',
 link:'M10 13a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2',
 word:'M3 20 10 4l7 16M5 15h10M16 4h5M19 4v8',
 tree:'M9 2h6v5H9zM12 7v5M5 17v-5h14v5M2 17h6v5H2zM16 17h6v5h-6z',
 down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5'
};
const icon=k=>'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
async function api(path){
  const res=await fetch('/api/'+path);
  const value=await res.json();
  if(!res.ok)throw Error(value.error);
  return value;
}
let catalog,selected,seq=0;
function library(){
  const books=catalog.books.filter(b=>clean(b.name).includes(clean($('search').value))&&(!$('macula').checked||b.macula));
  $('count').textContent=books.length;
  $('books').innerHTML=['ot','nt'].map(testament=>{
    const group=books.filter(b=>b.testament===testament);
    return group.length?'<h3>'+(testament==='ot'?'Antiguo':'Nuevo')+' Testamento</h3>'+group.map(b=>
      `<a href="#${b.id}" ${b.id===selected?'aria-current="page"':''}>${esc(b.name)}<span role="img" class="dot ${b.macula?'':'absent'}" aria-label="${b.macula?'Con MACULA':'Sin MACULA'}" title="${b.macula?'MACULA publicado':'Sin MACULA'}"></span></a>`).join(''):'';
  }).join('')||'<p class="empty">Ningún libro coincide.</p>';
}
function row(key,title,detail,status,tone=''){
  return `<div class="row">${icon(key)}<div><strong>${title}</strong><small>${detail}</small></div><span class="status ${tone}">${status}</span></div>`;
}

const verificationLabels={
  absent:'Ausente',unpublished:'Verificación no publicada',pending:'Verificación pendiente',
  invalid:'Registro inválido',stale:'Verificación desactualizada',incompatible:'Registro incompatible',
  verified:'Léxico verificado','verified-with-limits':'Verificado con limitaciones'
};
function overview(r){
  const d=r.diagnostic,b=r.book,v=r.verification;
  const missing=[!b.alignment&&'la alineación LPF',!b.macula&&'la asesoría MACULA',r.morphologyError&&'la morfología completa'].filter(Boolean);
  const verified=v.status==='verified'||v.status==='verified-with-limits';
  const invalid=['stale','incompatible','invalid'].includes(v.status);
  const blocked=missing.length||!d.canDraftBook||invalid;
  const label=verificationLabels[v.status];
  const status=missing.length||!d.canDraftBook?'Faltan fuentes compatibles':verified?'MACULA · '+label:label;
  const note=missing.length?'Se necesita '+missing.join(' y ')+'. Puedes consultar el texto LPF.':
    blocked?'No se puede aplicar la verificación a estas fuentes. Consulta el diagnóstico.':
    verified?`Solo se verificó la asesoría léxica LPF. ${v.lexicalCases} comparaciones revisadas, ${v.exclusions.length} rasgos excluidos. No se ha aprobado la gramática ni el curso.`:
    v.status==='unpublished'?'Esta versión de cgv-data incluye la asesoría MACULA, pero no publica su resultado de verificación.':
    'La verificación de la asesoría léxica aún está abierta.';
  return `<section class="notice ${blocked?'block':verified?'verified':''}" role="status"><strong>${status}</strong><p>${note}</p></section>
    <section class="panel"><h2>Fuentes del libro</h2>
    ${row('book','La Palabra Fiel',fmt(r.verses)+' versículos en la edición seleccionada','Publicada')}
    ${row('link','Alineación LPF',b.alignment?'Correspondencias con el texto original':'Falta el archivo de alineación',b.alignment?'Publicada':'Ausente',b.alignment?'':'bad')}
    ${row('word','Morfología',r.morphologyError||fmt(r.morphology)+' formas registradas',r.morphologyError?'Incompleta':'Disponible',r.morphologyError?'bad':'')}
    ${row('tree','MACULA',r.native?esc(r.native.dataset)+' · '+r.native.groups+' grupos sintácticos':b.macula?'Revisar compatibilidad y cobertura':'No hay asesoría publicada para este libro',label,!b.macula||invalid?'bad':verified?'':'warn')}
    </section>
    ${v.exclusions.length?`<details open><summary>Rasgos excluidos (${v.exclusions.length})</summary><div class="inside">
    <p>Estos datos no deben usarse para establecer relaciones gramaticales. Las referencias corresponden al texto de origen.</p>
    ${v.exclusions.map(x=>`<p><b>${esc(x.terminal.replace('!', ' · palabra '))}</b> · ${featureName[x.unavailable]} · <code>${esc(x.sourceCode)}</code> / <code>${esc(x.publishedCode)}</code></p>`).join('')}</div></details>`:''}
    ${d.nativeInventory?`<section class="panel"><h2>Cobertura publicada</h2><div class="inside">
    <p>${d.coveredVerses} de ${d.totalVerses} versículos LPF cubiertos. El texto griego tiene ${r.native.verses} versículos.</p>
    <p>SBLGNT · ${d.nativeInventory.linkedToLpf} de ${d.nativeInventory.tokens} formas con conexión LPF.</p>
    <p>TR1894 · ${d.canonicalInventory.unbridged} de ${d.canonicalInventory.tokens} formas sin puente al texto griego de MACULA.</p>
    ${r.gaps.length?'<button class="link" data-tab="conexiones">Ver las '+r.gaps.length+' conexiones incompletas →</button>':''}</div></section>`:''}
    <details ${blocked&&b.macula?'open':''}><summary>Diagnóstico y procedencia</summary><div class="inside">
    ${[...d.issues,...(d.warnings||[])].map(s=>'<p lang="en">'+esc(s)+'</p>').join('')}
    <p>cgv-data · <code>${esc(r.revision)}</code></p>
    ${v.path?`<p>Verificación · ${esc(v.path)} · SHA-256<br><code>${esc(v.sha256)}</code></p>`:''}
    ${v.checkedRevision?`<p>Revisión examinada · <code>${esc(v.checkedRevision)}</code></p>`:''}
    ${r.native?`<p>${esc(r.native.attribution)} · ${esc(r.native.license)}</p><p>MACULA · <code>${esc(r.native.upstream)}</code></p>`:''}
    ${Object.entries(r.hashes).map(([k,v])=>'<p>'+esc(k)+' · SHA-256<br><code>'+esc(v)+'</code></p>').join('')}</div></details>`;
}
function gaps(r){
  if(!r.lexical)return '<p>Esta publicación no incluye un inventario de conexiones LPF. No se puede determinar cuántas faltan.</p>';
  const l=r.lexical;
  const labels=r.gaps.map(g=>classify(g,r));
  return `<div class="counts">${[[l.full,'Conteos iguales'],[l.partial,'Parciales'],[l.absent,'Sin conexión']].map(([n,t])=>'<div><b>'+n+'</b><small>'+t+'</small></div>').join('')}</div>
  <p class="empty">La igualdad de conteos no verifica cada correspondencia. Las comparaciones propuestas son solo léxicas.</p>
  <h2 id="total">Conexiones incompletas (${r.gaps.length})</h2>
  <p>Las categorías orientan la revisión. Un caso puede necesitar dos comprobaciones. Ninguna propuesta cambia la alineación publicada.</p>
  <div class="review-controls"><label>Estado <select id="filter" aria-label="Filtrar conexiones"><option value="">Todas</option><option value="partial">Parciales</option><option value="absent">Sin conexión</option><option value="candidate">Con propuesta</option></select></label>
  <label>Motivo o tarea <select id="route"><option value="">Todos</option>
  ${Object.entries(routes).map(([id,name])=>'<option value="'+id+'">'+name+' ('+labels.filter(ids=>ids.includes(id)).length+')</option>').join('')}</select></label></div>
  <p id="no-gaps" hidden>No hay coincidencias. Cambia uno de los filtros.</p>
  <section class="panel">${r.gaps.map((g,i)=>`<article class="gap" data-routes="${labels[i].join(' ')}" data-coverage="${g.coverage}" data-candidate="${!!g.candidate}">
    <a href="#${r.book.id}/texto/${g.reference.match(/\d+:\d+$/)?.[0].replace(':','/')}">${esc(g.reference)}</a> · <i>«${esc(g.surface)}»</i>
    <p>${g.coverage==='partial'?'Parcial':'Sin conexión'} · ${g.candidate?'Posible comparación con SBLGNT '+esc(g.sourceVerse)+' <b lang="grc">'+esc(g.candidate)+'</b>':'Sin propuesta léxica'}</p>
    <p class="review-note">${reviewNote(labels[i])}</p>
    <small lang="en">${esc(g.reason)}</small>
    ${r.grammarPilot?'<p><a href="#filemon/observaciones/'+esc(g.reference.match(/\d+:\d+$/)[0].replace(':','/'))+'">Ver en Observaciones →</a></p>':''}</article>`).join('')}</section>`;
}
async function render(){
  const current=++seq;
  const [id,view,ch,vs,layer]=location.hash.slice(1).split('/');
  const book=catalog.books.find(b=>b.id===id)||catalog.books.find(b=>b.id==='filemon')||catalog.books[0];
  if(!book)throw Error('No se encontraron libros LPF.');
  selected=book.id;library();
  const tab=['control','proposito','discurso','texto','conexiones','gramatica','desarrollo','observaciones','mapa'].includes(view)?view:'fuentes';
  main.innerHTML='<p role="status">Comprobando las fuentes de '+esc(book.name)+'…</p>';
  const r=await api('books/'+selected);
  if(seq!==current)return;
  const chapter=r.chapters.includes(+ch)?+ch:r.chapters[0];
  const audit=tab==='control'?await api('books/'+selected+'/controls'):null;
  const reading=tab==='proposito'?await api('books/'+selected+'/literary'):null;
  const pass=tab==='discurso'?await api('books/'+selected+'/discourse'):null;
  const workspace=tab==='observaciones';
  const map=tab==='mapa';
  const flow=(workspace||map||tab==='desarrollo')&&r.grammarPilot?await api('books/'+selected+'/development'):null;
  const grammar=(workspace||map||tab==='gramatica')&&r.grammarPilot?await api('books/'+selected+'/grammar'):null;
  const verses=tab==='texto'||(workspace&&grammar)?await api('books/'+selected+'/'+chapter):null;
  if(seq!==current)return;
  main.innerHTML=`<div class="title"><div><div class="eyebrow">Inspección de fuentes</div><h1>${esc(book.name)}</h1>
  <p class="meta">${book.testament==='nt'?'Nuevo':'Antiguo'} Testamento · ${r.chapters.length} capítulo${r.chapters.length===1?'':'s'} · ${fmt(r.verses)} versículos</p></div>
  ${audit||reading||pass||workspace||map?'<span class="meta">Propuesta · En revisión</span>':`<a class="download"  href="/api/books/${selected}/${flow?'development.json':grammar?'grammar.json':'report'}" download>${icon('down')} ${flow?'Desarrollo':grammar?'Observaciones':'Informe'} JSON</a>`}</div>
  <div class="tabs">${[['fuentes','Fuentes'],['texto','Texto LPF'],['discurso','Discurso'],['proposito','Propósito'],['control','Control CGV'],...(selected==='filemon'?[['observaciones','Observaciones'],['mapa','Mapa'],['gramatica','Gramática'],['desarrollo','Desarrollo']]:[]),['conexiones','Conexiones'+(r.lexical?' ('+r.gaps.length+')':'')]].map(([key,t])=>`<button data-tab="${key}" aria-pressed="${tab===key}">${t}</button>`).join('')}</div>
  ${r.previewAvailable?`<p class="control-link"><a class="download" href="/api/books/${selected}/preview" target="_blank" rel="noopener">Ver manual del maestro · Borrador ${r.previewEdition??2} ↗</a> <span class="meta">Solo revisión · LPF · Morfología TR1894 pendiente en cgv-data</span></p>`:''}
  ${!audit?`<p class="control-link"><a href="#${selected}/control">Control CGV · Solo inspección · Redacción bloqueada</a></p>`:''}
  ${audit?safeguardsView(audit,esc):reading?literaryView(reading,esc):pass?'<div id="discourse"></div>':map?(flow&&grammar?'<div id="map-host"></div>':'<p role="alert">Mapa no disponible para estas fuentes.</p>'):workspace?(flow&&grammar?observationsView(grammar,flow.draft,r,esc,verses):'<p role="alert">La verificación de las fuentes no permite abrir las observaciones de este libro.</p>'):tab==='desarrollo'?(flow?developmentView(flow.draft,flow,esc):'<p role="alert">Desarrollo no disponible para estas fuentes.</p>'):tab==='gramatica'?(grammar?grammarView(grammar,vs,esc):'<p role="alert" class="notice block">Piloto no disponible. Revisa la verificación de MACULA en Fuentes.</p>'):tab==='fuentes'?overview(r):tab==='conexiones'?gaps(r):`<div class="toolbar"><h2>La Palabra Fiel</h2><select id="chapter" aria-label="Capítulo">${r.chapters.map(n=>`<option value="${n}" ${n===chapter?'selected':''}>Capítulo ${n}</option>`).join('')}</select></div>
  <p class="muted empty">Las formas se muestran por versículo. Su orden no establece una correspondencia con cada palabra española.</p>
  <section class="panel">${verses.map(v=>`<article class="verse" id="v${v.verse}"><strong>${esc(book.name)} ${chapter}:${v.verse}</strong><p>«${esc(v.text)}»</p>
    ${v.words.length?`<details><summary>Morfología · ${v.words.length} formas</summary>${v.words.map(([form,lemma,code,desc,excluded])=>`<div class="word"><b dir="auto">${esc(form)}</b><span dir="auto">${esc(lemma)}</span>${excluded?`<small class="warn">Dato excluido · ${excluded.map(f=>featureName[f]).join(', ')}</small>`:`<code>${esc(code)}</code><small>${esc(desc)}</small>`}</div>`).join('')}</details>`:''}</article>`).join('')}</section>`}
  <footer>cgv-data · ${r.revision.slice(0,12)} · Inspección local · Sin autorización de publicación</footer>`;
  if(pass)mountDiscourse($('discourse'),pass,esc,ch,vs);
  if($('map-host'))mountMap($('map-host'),grammar,flow.draft,vs,layer,esc);
  const jump=$('obs-jump');
  if(jump){
    const go=n=>{
      const target=$('v'+n);
      if(!target)return;
      history.replaceState(null,'','#filemon/observaciones/1/'+n);
      target.scrollIntoView();
      jump.value='';
    };
    jump.onchange=()=>go(jump.value);
    main.querySelector('.workspace').onclick=e=>{
      const toggle=e.target.closest('[data-expand]');
      if(toggle)for(const node of main.querySelectorAll('.workspace details'))node.open=toggle.dataset.expand==='yes';
      const a=e.target.closest('a[href^="#filemon/observaciones/1/"]');
      if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey){e.preventDefault();go(a.hash.split('/').pop());}
    };
  }
  if($('verseNav'))$('verseNav').onchange=e=>location.hash=selected+'/gramatica/1/'+e.target.value;
  if($('chapter'))$('chapter').onchange=e=>location.hash=selected+'/texto/'+e.target.value;
  if($('filter'))$('filter').onchange=$('route').onchange=()=>{
    const f=$('filter').value;let n=0;
    for(const el of document.querySelectorAll('.gap')){
      el.hidden=!matchReview(el.dataset.coverage,el.dataset.candidate==='true',el.dataset.routes.split(' '),f,$('route').value);
      if(!el.hidden)n++;
    }
    $('no-gaps').hidden=n>0;
    $('total').textContent='Conexiones incompletas ('+n+')';
  };
  if(pass&&vs)$('disc-reader').scrollIntoView();else if(vs&&$('v'+vs))$('v'+vs).scrollIntoView();else window.scrollTo(0,0);
}
function error(e){main.innerHTML='<div role="alert" class="notice block">'+esc(e.message)+'</div><button class="link" id="retry">Volver a intentar</button>';$('retry').onclick=()=>location.reload();}
try{
  catalog=await api('catalog');
  $('version').textContent='v'+catalog.standardVersion;
  $('search').oninput=library;$('macula').onchange=library;
  main.onclick=e=>{const t=e.target.closest('[data-tab]');if(t)location.hash=selected+'/'+t.dataset.tab;};
  window.onhashchange=()=>render().catch(error);
  await render();
}catch(e){error(e);}
