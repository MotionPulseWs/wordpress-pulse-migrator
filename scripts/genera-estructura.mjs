// genera-estructura.mjs
import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const OUTPUT_FILE = 'estructura.txt';

const IGNORE = [
  'node_modules',
  '.git',
  'dist',
  '.astro',
  '.vscode',
  '.env',
  'estructura.txt',
  'scripts/genera-estructura.mjs'   // para que no se incluya a sí mismo si quieres
];

function shouldIgnore(item) {
  return IGNORE.includes(item) || item.startsWith('.');
}

function getStructure(dir, prefix = '', result = []) {
  let items = fs.readdirSync(dir);

  // Filtrar elementos ignorados
  items = items.filter(item => !shouldIgnore(item));

  items.sort((a, b) => {
    const aIsDir = fs.statSync(path.join(dir, a)).isDirectory();
    const bIsDir = fs.statSync(path.join(dir, b)).isDirectory();
    if (aIsDir && !bIsDir) return -1;   // carpetas primero
    if (!aIsDir && bIsDir) return 1;
    return a.localeCompare(b);
  });

  items.forEach((item, index) => {
    const itemPath = path.join(dir, item);
    const isLast = index === items.length - 1;
    const connector = isLast ? '└── ' : '├── ';
    const newPrefix = prefix + (isLast ? '    ' : '│   ');

    const stats = fs.statSync(itemPath);
    let displayName = item;

    result.push(prefix + connector + displayName);

    if (stats.isDirectory()) {
      getStructure(itemPath, newPrefix, result);
    }
  });

  return result;
}

// Ejecutar
const projectName = path.basename(ROOT);
const tree = [`${projectName}/`];

getStructure(ROOT, '', tree);

fs.writeFileSync(OUTPUT_FILE, tree.join('\n'), 'utf8');

console.log(`✅ Estructura generada correctamente en: ${OUTPUT_FILE}`);