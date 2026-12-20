import {openSources} from './sources.mjs';
const sources=await openSources();
try {
  for (const book of sources.catalog.books) {
    const {report:r,gaps}=await sources.get(book.id);
    console.log(book.id,r.verses,r.morphology,r.morphologyError??'',r.diagnostic.status,r.verification.status,gaps.length);
  }
} finally {await sources.close();}
