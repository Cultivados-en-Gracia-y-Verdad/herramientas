import path from 'node:path';
import { migrate, openDatabase } from './db.js';
import { importLpf } from './lpf-importer.js';

const root = process.argv[2];
if (!root) { console.error('Usage: npm run import:lpf -- /path/to/LaPalabraFiel'); process.exit(1); }
const db = openDatabase(); migrate(db);
const report = importLpf(db, path.resolve(root)); db.close();
console.log(JSON.stringify(report, null, 2));
