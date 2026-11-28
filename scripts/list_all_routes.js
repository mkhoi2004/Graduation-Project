const fs = require('fs');
const path = require('path');

function scanDir(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(scanDir(fullPath));
    } else if (file.endsWith('.controller.ts')) {
      results.push(fullPath);
    }
  });
  return results;
}

const controllers = scanDir('apps/api/src');
let totalRoutes = 0;
controllers.forEach(c => {
  const content = fs.readFileSync(c, 'utf8');
  const controllerMatch = content.match(/@Controller\(([^)]*)\)/);
  const prefix = controllerMatch ? controllerMatch[1].replace(/['"`]/g, '').trim() : '';
  console.log(`\n=== Controller: ${path.basename(c)} (Base: /api/${prefix}) ===`);
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    const m = line.match(/@(Get|Post|Put|Delete|Patch)\(([^)]*)\)/);
    if (m) {
      totalRoutes++;
      const method = m[1].toUpperCase();
      const subpath = m[2].replace(/['"`]/g, '').trim();
      let full = '/api/' + (prefix ? prefix : '');
      if (subpath) {
        full = full + (full.endsWith('/') ? '' : '/') + subpath;
      }
      let fn = '';
      for (let j = idx + 1; j < Math.min(idx + 6, lines.length); j++) {
        const fnM = lines[j].match(/^\s*([a-zA-Z0-9_]+)\s*\(/);
        if (fnM && !lines[j].includes('@') && !lines[j].includes('constructor')) {
          fn = fnM[1];
          break;
        }
      }
      console.log(`  ${method.padEnd(6)} ${full.padEnd(50)} -> ${fn}`);
    }
  });
});
console.log(`\n>>> TOTAL ROUTES FOUND: ${totalRoutes}`);
