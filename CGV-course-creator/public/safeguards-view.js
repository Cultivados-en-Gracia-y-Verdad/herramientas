import {explanationView} from './explanation-view.js';
export function safeguardsView(d,esc){
  const trace=d.trace,labels={purpose:'Propósito',unit:'Desarrollo',open:'Pregunta abierta',paired:'Contraste',clarification:'Aclaración'};
  return `<section class="disc lit">
    <h2>Control de fuentes y enseñanza</h2>
    <div class="notice block"><strong>Redacción automática bloqueada</strong>
    Ninguna propuesta puede pasar al manual. La prueba local no concede permiso para enseñar ni para redactar el manual.</div>
    ${explanationView(d.explanation,esc)}
    ${d.pilot?`<article class="panel disc-box pilot-result"><h3>Filemón 1:15 · Prueba local de fidelidad</h3>
    <p>El primer modelo reprodujo el versículo completo. Otro modelo leyó el original por separado e identificó <i>«quizá»</i> sin ver la primera respuesta.</p>
    <p class="disc-note">Al quitar <i>«quizá»</i> en una copia de prueba, el control rechazó la omisión. Esta prueba no evalúa explicaciones ni acredita la lectura anterior.</p>
    <details><summary>Entorno y comprobantes de la prueba</summary><p>Dos procesos sin acceso a Internet, con modelos locales y un canal privado. Abrir esta página no ejecuta los modelos.</p>
    <p>Transcripción · Qwen2.5 7B · ${esc(d.pilot.writer)}</p><p>Lectura independiente · Llama 3.2 · ${esc(d.pilot.reviewer)}</p>
    <p>Perfil · ${esc(d.pilot.profile)}</p><p>Registro · ${esc(d.pilot.receipt)}</p></details></article>`:''}
    <article class="panel disc-box"><h3>Qué se comprobó</h3>
    <p>${d.verses} versículos de la LPF · ${d.claims.length} textos de la lectura literaria para revisar · ${d.open} cuestiones abiertas</p>
    <p>${trace?.restricted?'El rastreo de expresiones se ejecutó con el entorno vacío y sin permisos de red, archivos ni procesos externos. Solo recibió la LPF del libro y sus identificadores.':'No se pudieron aplicar las restricciones. Se omitió el rastreo automático.'}</p>
    <p>${d.status==='provisional'?'Las citas de la propuesta se pueden localizar en la LPF. Falta acreditar el aislamiento de la lectura que produjo esas notas.':d.status==='missing'?'No hay propuesta para esta norma.':'La propuesta es incompatible con esta revisión.'}</p>
    <details><summary>Procedencia del rastreo</summary>${[['cgv-data',d.revision],['LPF',d.lpf],['Norma',d.methodHash],['Entrada',trace?.input],['Programa',trace?.program],['Entorno',trace?.runtime],['Resultado',trace?.output],['Archivo de la propuesta',d.artifactHash],['Inventario',d.inventoryHash]].map(([k,v])=>'<p>'+k+' · '+esc(v||'Sin resultado')+'</p>').join('')}</details></article>
    <h3>Qué falta antes de enseñar</h3>
    <p>Falta registrar las identidades de confianza del productor, el examinador, el auditor y el gestor. Un informe local no puede acreditar a sus propios autores.</p>
    <ol><li>Demostrar qué fuentes recibió cada agente y qué accesos tuvo.</li>
    <li>Explicar cada afirmación desde el pasaje, con su razonamiento, límites y evidencia que podría matizarla.</li>
    <li>Justificar por qué ayuda a seguir el texto. ¿Surgiría esta pregunta sin conocer una controversia posterior?</li>
    <li>Obtener una revisión independiente que detecte supuestos, omisiones y tensiones resueltas sin apoyo de la Escritura.</li>
    <li>Comprobar la autorización de producción del gestor de CGV.</li></ol>
    ${d.claims.length?'<h3>Inventario para revisión</h3><p>Solo observación · Ningún texto seleccionado para enseñar. Las citas muestran dónde comprobar cada propuesta.</p>':''}
    ${d.claims.map(c=>'<details><summary>'+labels[c.id.split('.')[0]]+' · '+esc(c.text).replace(/«[^»]+»/gu,match=>'<i>'+match+'</i>')+'</summary>'+c.spans.map(s=>'<p class="lit-quote"><a href="#'+d.book+'/discurso/'+s.ref.replace(':','/')+'">'+s.ref+'</a> <i>«'+esc(s.text).replace(/\*([^*]+)\*/g,'<span>$1</span>')+'»</i></p>').join('')+'<p class="meta">'+esc(c.key)+'</p></details>').join('')}
    </section>`;
}
