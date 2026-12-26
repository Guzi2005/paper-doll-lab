import {readFile} from 'node:fs/promises';
import {matchCaptions} from '../src/captions.js';

const [sheet,lines]=process.argv.slice(2);
if(!sheet||!lines)throw Error('Usage: node tools/captions.js sheet.json lines.json');
const read=async path=>JSON.parse(await readFile(path,'utf8'));
console.log(JSON.stringify(matchCaptions(await read(sheet),await read(lines)),null,2));
