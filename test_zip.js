import fs from 'fs';

const content = fs.readFileSync('src/utils/shpExporter.ts', 'utf-8');
console.log(content.substring(0, 200));
