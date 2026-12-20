import {openSources} from './sources.mjs';
import {courseFor,preview,sha} from './lesson.mjs';
import {renderLesson} from './lesson-view.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const id=process.argv[2], course=courseFor(id);
assert(course,'Falta el borrador registrado');
const s=await openSources();
try{
 const b=await preview(await s.get(id),course);
 const html=renderLesson(b,readFileSync(new URL('public/lesson.css',import.meta.url),'utf8'));
 s.check();
 console.log(JSON.stringify({book:id,verses:b.body.length,phrases:b.body.flatMap(v=>v.phrases).length,
   summaries:b.body.filter(v=>v.after?.length).length,comparisons:b.body.filter(v=>v.compare.length).length,
   terms:b.body.flatMap(v=>v.terms).length,revision:b.review.source,status:b.status,review:b.review.phase,html:sha(html)}));
}finally{await s.close()}
