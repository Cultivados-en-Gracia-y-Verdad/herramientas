export function literaryView(d,esc){
  const index=new Map(d.rows.map((r,i)=>[r.ref,i]));
  const prose=s=>esc(s).replace(/«[^»]+»/gu,match=>'<i>'+match+'</i>');
  const q=s=>'<i>«'+esc(s).replace(/\*([^*]+)\*/g,'<span>$1</span>')+'»</i>';
  const row=a=>d.rows[index.get(a.ref)];
  const extract=a=>'<p class="lit-quote"><a href="#'+esc(d.book)+'/discurso/'+a.ref.replace(':','/')+'">'+a.ref+'</a> '+q(row(a).text.slice(a.start,a.end))+'</p>';
  const claim=c=>c.evidence.map(extract).join('')+'<p class="lit-comment">'+esc(c.note)+'</p>';
  const limit=s=>'<p class="disc-note">'+esc(s)+'</p>';
  const labels={request:'Una petición expresa',explicit:'Propósito declarado',inferred:'Una lectura del conjunto',alternative:'Otra lectura posible'};
  const signals={writing:'Escritura y posible finalidad',request:'Ruegos',expectation:'Deseos y expectativas',limit:'Reservas y posibles condiciones',question:'Preguntas',contrast:'Contrastes',speech:'Intervenciones'};
  const r=d.reading;
  return `<section class="disc lit"><h2>¿Qué busca el autor?</h2>
    <p>Lectura literaria de la LPF · ${d.count} versículos · Provisional</p>
    <p>Una aclaración posterior solo precisa lo que dice. Las preguntas que siguen abiertas se conservan al leer el conjunto.</p>
    ${!r?'<p class="notice">'+(d.status==='missing'?'Falta la lectura independiente del libro. Los indicios automáticos sirven para examinar el texto. El propósito queda abierto.':'La lectura no coincide con las fuentes o no supera los controles. Se ocultan sus conclusiones.')+'</p>':`
    ${r.purposes.map(p=>'<article class="panel disc-box"><h3>'+labels[p.kind]+'</h3>'+claim(p)+limit(p.limit)+'</article>').join('')||'<p>No se propone un propósito general.</p>'}
    <h3>Cómo avanza el libro</h3><p>Estos tramos permiten seguir el argumento. No cambian el bosquejo.</p>
    ${r.units.map(u=>'<details><summary>'+u.first+(u.first===u.last?'':' – '+u.last)+' · '+prose(u.note)+'</summary>'+d.rows.slice(index.get(u.first),index.get(u.last)+1).map(x=>extract({ref:x.ref,start:0,end:x.text.length})).join('')+'</details>').join('')}
    ${['paired','open'].map(kind=>r.tensions.some(t=>t.status===kind)?'<h3>'+(kind==='paired'?'Contrastes que se mantienen':'Lo que queda abierto')+'</h3>'+
    r.tensions.filter(t=>t.status===kind).map(t=>'<article class="panel disc-box"><div class="lit-sides">'+t.sides.map(s=>'<div>'+claim(s)+'</div>').join('')+'</div>'+limit(t.question)+'</article>').join(''):'').join('')}
    ${r.clarifications.length?'<h3>Lo que el propio texto aclara</h3>':''}
    ${r.clarifications.map(c=>'<article class="panel disc-box">'+extract(c.prior)+extract(c.later)+'<p class="lit-comment">'+esc(c.note)+'</p>'+limit(c.limit)+'</article>').join('')}`}
    ${d.trace?.restricted===false?'<p class="notice">Rastreo omitido. No se pudieron aplicar los controles de acceso.</p>':''}
    <details><summary>Indicios automáticos para contrastar la lectura</summary><p>Se buscan algunas expresiones españolas. Revisa quién habla, a quién y con qué alcance. Una coincidencia no demuestra una intención ni resuelve una tensión.</p>
    ${Object.entries(signals).map(([k,title])=>{
      const found=d.signals.filter(a=>a.kind===k);
      return '<details><summary>'+title+' · '+found.length+'</summary>'+[...new Set(found.map(a=>a.ref))].map(ref=>extract({ref,start:0,end:row({ref}).text.length})).join('')+'</details>';
    }).join('')}</details>
    <details><summary>Leer el libro en orden</summary>${d.rows.map(x=>extract({ref:x.ref,start:0,end:x.text.length})).join('')}</details>
    <details><summary>Método y fuentes</summary><p>El rastreo automático no recibe el bosquejo ni las notas de Desarrollo. No se ha acreditado el aislamiento de la lectura editorial. Se comparan los propósitos locales, las lecturas posibles y los pasajes que limitan cada propuesta. Se admite más de un propósito o ninguno demostrado.</p>
    <p>Las referencias abren Discurso. La revisión de citas y cobertura no certifica la lectura literaria. Sin autorización de publicación.</p>
    <p>LPF · ${esc(d.lpf)}</p><p>cgv-data · ${esc(d.revision)}</p><p>${esc(d.method)}</p></details></section>`;
}
