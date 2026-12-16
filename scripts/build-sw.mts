// Writes dist/sw.js: the list of files the web build needs, followed by web/sw.js.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const paths = readdirSync('dist', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
  .map((entry) => join(entry.parentPath, entry.name))
  .sort();

const worker = readFileSync('web/sw.js', 'utf8');
const hash = createHash('sha256').update(worker);
for (const path of paths) hash.update(readFileSync(path));

// Relative to sw.js, so the site works at any address.
const urls = paths.map((path) => path.replaceAll('\\', '/').replace(/^dist\//, './').replace(/^\.\/index\.html$/, './'));
const header = `const CACHE = 'meditate-${hash.digest('hex')}';\nconst FILES = ${JSON.stringify(urls)};\n\n`;
writeFileSync('dist/sw.js', header + worker);
