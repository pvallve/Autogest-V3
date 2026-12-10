const fs = require('fs');
const path = require('path');

const files = [
  'd:/Users/pvallve/IA/apps/AUTOGEST/www/index.html',
  'd:/Users/pvallve/IA/apps/AUTOGEST/www/v2.html',
  'd:/Users/pvallve/IA/apps/AUTOGEST V2/www/index.html',
  'd:/Users/pvallve/IA/apps/AUTOGEST V2/www/v2.html'
];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const startMarker = '<div id="modal-crm-edit-gasto"';
  const startIdx = content.indexOf(startMarker);
  const endMarker = '<!-- ========================================================================= -->';
  const endIdx = content.indexOf(endMarker, startIdx);
  const chunk = content.substring(startIdx, endIdx);
  
  const lines = chunk.split('\n');
  console.log(`\n======================================================`);
  console.log(`File: ${file}`);
  console.log(`Modal lines count: ${lines.length}`);
  
  // Track open/closed tags
  const tags = chunk.match(/<\/?(div|form)[^>]*>/gi) || [];
  let depth = 0;
  for (const t of tags) {
    const isClose = t.startsWith('</');
    if (isClose) depth--;
    const tagSummary = t.substring(0, 35);
    console.log('  '.repeat(Math.max(0, depth)) + (isClose ? tagSummary : tagSummary + '...'));
    if (!isClose) depth++;
  }
  console.log(`FINAL MODAL DEPTH: ${depth} (expected 0)`);
}


