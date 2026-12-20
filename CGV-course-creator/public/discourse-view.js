const labels={parallel:'Dos casos para comparar',ambiguous:'Función por determinar',inference:'Deducción',contrast:'Contraste',condition:'Posible condición',reason:'Razón',aim:'Finalidad posible',appeal:'Petición',uncertainty:'Incertidumbre',wish:'Deseo o expectativa',time:'Tiempo',speech:'Intervención',question:'Pregunta',qualification:'Precisión',concession:'Concesión',dialogue:'Diálogo',return:'Repetición'};
export function mountDiscourse(host,d,esc,ch,vs){
  const rows=d.rows,index=new Map(rows.map((r,i)=>[r.ref,i]));
  const quote=s=>'<i>«'+esc(s.trim()).replace(/\*([^*]+)\*/g,'<span>$1</span>')+'»</i>';
  const link=ref=>'<a href="#'+esc(d.book)+'/discurso/'+ref.replace(':','/')+'" data-disc="'+ref+'">'+ref+'</a>';
  const links=refs=>refs.map(link).join(' · ')||'Sin indicios detectados';
  const line=r=>link(r.ref)+' '+quote(r.text);
  const excerpt=x=>link(x.ref)+' '+quote(rows[index.get(x.ref)].text.slice(x.start,x.end));
  function compare(m){
    return '<article class="disc-pair"><b>'+labels[m.kind]+'</b><p>'+excerpt(m.left)+'</p><p>'+excerpt(m.right)+'</p><p class="disc-note">'+esc(m.note)+'</p></article>';
  }
  const chapters=[...new Set(rows.map(r=>r.ref.split(':')[0]))];
  const turns=d.moves.filter(m=>['concession','appeal','aim','parallel','dialogue'].includes(m.kind)||
    m.kind==='return'&&rows[index.get(m.right.ref)].cues.some(c=>c.kind==='inference'));
  const active=index.get(ch+':'+vs)??0;
  host.className='disc';
  host.innerHTML=`<h2>Cómo avanza el texto</h2><p><a href="#${esc(d.book)}/proposito">Examinar el propósito y las preguntas abiertas del libro</a></p>
    <p>Lectura automática de la LPF · ${rows.length} versículos · ${d.witness?'MACULA con límites, consultada por separado':'Solo LPF, sin análisis gramatical de MACULA en esta vista'}</p>
    <div class="panel disc-box"><h3>¿Qué se busca?</h3>
    <p>Posibles ruegos o mandatos · ${links(d.requests)}</p>
    <p>Posibles finalidades · ${links(d.aims)}</p>
    <p>Posibles conclusiones · ${links(d.returns)}</p>
    <p class="disc-note">Cada finalidad puede corresponder a una acción concreta. El propósito del libro queda abierto.</p>
    <details><summary>Comparar las expresiones en su contexto</summary>${rows.filter(r=>r.cues.some(c=>['aim','appeal','wish','inference'].includes(c.kind))||r.native.some(g=>g.mood==='imperative')).map(r=>'<p>'+line(r)+'</p>').join('')||'Sin indicios detectados'}</details>
    <details><summary>Primera y última línea</summary><p>${line(rows[0])}</p><p>${line(rows.at(-1))}</p>
    ${d.sharedEndpoints.length?'Coincidencias de vocabulario · '+esc(d.sharedEndpoints.join(', ')):'Sin coincidencias destacadas.'}</details>
    <details><summary>Expresiones que vuelven · ${d.chains.length}</summary><p>Se compara la misma forma escrita en LPF o el mismo lema verbal en griego. El sentido puede cambiar.</p>
    ${d.chains.map(([key,refs])=>'<p><b>'+esc(key.replace(/^gr:/,'SBLGNT · '))+'</b> · '+links(refs)+'</p>').join('')}</details></div>
    ${turns.length?`<details class="disc-box panel" ${turns.length<=10?'open':''}><summary>Seguir el hilo · ${turns.length} comparaciones posibles</summary>
      <p>Lee las expresiones en orden. Las preguntas y explicaciones son propuestas para revisar.</p>
      ${turns.map(compare).join('')}</details>`:''}
    <div id="disc-reader" tabindex="-1"></div>
    <details><summary>Cómo se hizo esta lectura</summary>
    <p>Primero se buscan expresiones españolas, puntuación y repeticiones previas en el orden de lectura. Después se comparan los usos posteriores. El análisis no consulta el bosquejo ni las notas de Desarrollo.</p>
    <p>Las reglas reconocen algunas construcciones. Una coma puede separar otras expresiones y un «si» puede introducir una pregunta indirecta. Revisa los límites, el hablante y el alcance de cada propuesta. Las repeticiones omiten palabras breves y frecuentes.</p>
    <p>La puntuación de la LPF ayuda a leer la oración, pero por sí sola no delimita una sección. Las alternativas de división se presentan para comparar. Ninguna cambia los encabezados. Se requiere una lectura independiente.</p>
    <p>LPF · ${esc(d.lpf)} · ${esc(d.method)}</p>
    ${d.witness?'<p>'+esc(d.witness.basis)+' · '+esc(d.witness.attribution)+' · '+esc(d.witness.license)+'</p><p>Verificación · '+esc(d.witness.verification)+'</p>':''}</details>`;
  const reader=host.querySelector('#disc-reader');
  function show(i,focus){
    const r=rows[i],prev=rows[i-1],next=rows[i+1],chapter=r.ref.split(':')[0];
    const pairs=d.moves.filter(m=>m.right.ref===r.ref||m.left.ref===r.ref);
    const echoes=(arr)=>arr.map(e=>'<p>'+link(e.ref)+' '+(e.now.id?'SBLGNT · '+esc(e.now.lemma)+' · '+esc(e.then.word)+' / '+esc(e.now.word):quote(e.now.word))+' · '+quote(rows[index.get(e.ref)].text)+'</p>').join('');
    const options=(list,pick)=>list.map(v=>'<option '+(pick===v?'selected':'')+'>'+v+'</option>').join('');
    const uncertainty=r.cues.filter(c=>c.kind==='uncertainty');
    reader.innerHTML=`<div class="disc-nav">${prev?'Anterior '+link(prev.ref):''}
      <select aria-label="Capítulo">${options(chapters,chapter)}</select>
      <select aria-label="Versículo">${options(rows.filter(x=>x.ref.startsWith(chapter+':')).map(x=>x.ref),r.ref)}</select>
      ${next?'Siguiente '+link(next.ref):''}</div>
      <article class="disc-box panel"><h3>${r.ref} · LPF</h3><p class="disc-text">${quote(r.text)}</p>
      <h4>Al llegar aquí</h4>${prev?'<p>'+line(prev)+'</p>':'<p>Inicio del libro.</p>'}
      ${r.cues.map(c=>'<p>'+quote(c.text)+' · '+labels[c.kind]+'</p>').join('')||'<p>Las reglas no detectaron un marcador en esta línea.</p>'}
      ${uncertainty.length?'<p class="disc-note">Conserva la duda que expresa '+quote(uncertainty[0].text)+'. Comprueba hasta dónde se extiende.</p>':''}
      ${r.back.length?'<details><summary>Usos anteriores · '+r.back.length+'</summary>'+echoes(r.back)+'</details>':''}
      ${prev?'<details><summary>¿Comienza aquí otra unidad?</summary><p><b>Leer por separado</b> · '+(r.boundary.split.join(' ')||'Sin indicio claro de corte.')+'</p><p><b>Leer junto con lo anterior</b> · '+(r.boundary.join.join(' ')||'Sin enlace inicial detectado.')+'</p></details>':''}
      <h4>Al releer el pasaje</h4>
      ${pairs.map(compare).join('')}
      ${next?'<p>Después · '+line(next)+'</p>':'<p>Fin del libro.</p>'}
      ${r.later.length?'<details><summary>Usos posteriores · '+r.later.length+'</summary>'+echoes(r.later)+'</details>':''}
      ${d.witness?`<details><summary>Testimonio griego · ${r.native.length} grupos vinculados</summary><p>Solo se muestran formas habilitadas del SBLGNT. Su análisis no se atribuye a la LPF ni al TR1894.</p>
      ${r.native.map(g=>'<p>'+esc(g.ref)+' · '+esc(g.id)+' · '+(g.limited?'Con límites, sin uso para inferencias':esc(g.form)+' · '+esc(g.lemma)+(g.mood==='imperative'?' · imperativo':'')+(g.unresolved.length?' · función pendiente':''))+'</p>').join('')}
      <a href="#${esc(d.book)}/observaciones/${r.ref.replace(':','/')}">Ver observaciones y límites</a></details>`:''}
      </article>`;
    const [cs,rs]=reader.querySelectorAll('select');
    cs.onchange=()=>go(rows.find(x=>x.ref.startsWith(cs.value+':')).ref);
    rs.onchange=()=>go(rs.value);
    if(focus){reader.focus({preventScroll:true});reader.scrollIntoView({block:'start'});}
  }
  function go(ref){
    history.pushState(null,'','#'+d.book+'/discurso/'+ref.replace(':','/'));
    show(index.get(ref),true);
  }
  host.onclick=e=>{
    const a=e.target.closest('[data-disc]');
    if(a&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();go(a.dataset.disc);}
  };
  show(active,false);
}
