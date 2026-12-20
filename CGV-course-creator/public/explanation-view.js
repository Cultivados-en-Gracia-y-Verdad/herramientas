const labels={supported:'Paráfrasis fiel',doctrine:'Doctrina añadida',implied:'Motivo atribuido a Pablo',history:'Robo presentado como hecho',analogy:'Analogía teológica',unsupported:'Afirmación sin apoyo'};
const decisions={respaldada:'Respaldada',rechazada:'Rechazada',invalid:'Auditoría inválida'};
export function explanationView(data,esc){
 if(!data)return '';
 const q=s=>'<i>«'+esc(s).replace(/\*([^*]+)\*/g,'<span>$1</span>')+'»</i>';
 const prose=s=>esc(s).replace(/«[^»]+»/gu,x=>'<i>'+x+'</i>');
 const audit=c=>`<p><b>Revisor local · ${esc(c.raw)}</b></p>
  ${c.decision==='invalid'?'<p>La respuesta no cumplió el formato exacto o la cita literal exigida.</p>':''}
  ${!c.citationRefs.length?'':'<p>'+esc(c.citationRefs.join(', '))+' · '+q(c.quote)+'</p>'+(!c.onTopic?'<p class="notice">La cita queda fuera de los versículos que debía explicar.</p>':'')}
  <p>Razón del modelo · ${esc(c.reason)}</p>`;
 const score=(r,title)=>`<details><summary>${title} · ${r.rawMatches} de ${r.total} decisiones coinciden</summary>
  <p>Se comparan las decisiones sin distinguir mayúsculas. Al exigir también el formato exacto y una cita literal, coinciden ${r.matches} de ${r.total}. Una cita literal puede ser irrelevante o estar mal explicada.</p>
  ${r.checks.map(c=>`<details><summary>${esc(c.focus)} · ${c.excluded?'Ejemplo excluido':labels[c.kind]} · ${c.excluded?'Sin puntuar':c.normalized===c.expected?'Coincide':'Discrepancia'}</summary>
  <p><b>Ejemplo de prueba · No usar para enseñar</b></p><p>${esc(c.note)}</p>
  <p>${c.excluded?'Se retiró antes de ver los resultados. La palabra «breve» añade una duración que el texto no precisa.':'Decisión esperada · '+decisions[c.expected]}</p>${audit(c)}</details>`).join('')}</details>`;
 return `<article class="panel disc-box explanation-test"><h3>Filemón · Explicación y revisión</h3>
 <p class="disc-note">Prueba experimental. La revisión automática no basta para aprobar una nota. Estos textos quedan fuera del manual.</p>
 ${data.verses.map((rows,i)=>`<section class="trial-section">
 ${rows.map(v=>'<p class="lit-quote"><a href="#filemon/discurso/'+v.ref.replace(':','/')+'">'+v.ref+'</a> '+q(v.text)+'</p>').join('')}
 <p><b>Ejemplo editorial para comparar · En revisión</b></p>
 ${data.assessment.examples[i].map(line=>'<p class="lit-comment">'+prose(line)+'</p>').join('')}
 <details><summary>Segunda redacción · Descartada</summary>
 <p class="lit-comment">${esc(data.second.drafts[i].note)}</p>
 <p class="disc-note"><b>Contraste con la LPF</b> · ${prose(data.assessment.second[i])}</p>
 ${audit(data.second.drafts[i])}</details>
 <details><summary>Primera redacción · Descartada</summary><p>${esc(data.first.drafts[i].note)}</p>
 <p class="disc-note">${prose(data.assessment.first[i])}</p>${audit(data.first.drafts[i])}</details></section>`).join('')}
 <h3>¿Detectó las ideas añadidas?</h3>
 <p>${esc(data.assessment.summary)}</p>
 ${score(data.first,'Primera prueba')}${score(data.second,'Segunda prueba')}
 <details><summary>Cómo se hizo la prueba</summary>
 <p>Qwen2.5 7B redactó las notas. Llama 3.2 recibió un solo ejemplo por sesión, sin el origen de la nota ni la respuesta esperada. El segundo ensayo limitó el contexto a los versículos citados y pidió una sola relación por nota.</p>
 <p>Se repitieron seis controles y se añadieron dos para comprobar los errores de la primera redacción. Los resultados de esta muestra no miden la fiabilidad en otros pasajes.</p>
 <p>Registro local · ${esc(data.digest)}</p></details></article>`;
}
