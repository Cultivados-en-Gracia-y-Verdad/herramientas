import {preflight,runPilot} from './local-model.mjs';
if(process.argv.length!==3||!['--check','--filemon'].includes(process.argv[2]))throw Error('Selecciona --check o --filemon.');
const proof=await (process.argv[2]==='--check'?preflight():runPilot());
console.log(JSON.stringify(proof,null,2));
if(proof.technicalPass===false)process.exitCode=1;
