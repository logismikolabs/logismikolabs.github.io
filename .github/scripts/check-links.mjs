#!/usr/bin/env node
// Checks local href/src references in the built site HTML files.
// Usage: node .github/scripts/check-links.mjs [dir]
// Exit codes: 0 clean | 1 broken links.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const root = resolve(process.argv[2] || defaultRoot);

function htmlFiles(dir, found = []) {
  for (const entry of readdirSync(dir)) {
    if (entry.startsWith('.') || entry === 'node_modules' || entry === 'assets' || entry === '_astro') continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) htmlFiles(full, found);
    else if (extname(entry) === '.html') found.push(full);
  }
  return found;
}

const errors = [];
for (const file of htmlFiles(root)) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (/^(https?:|mailto:|#|data:)/.test(target)) continue;
    const [pathPart] = target.split(/[?#]/);
    if (!pathPart) continue;
    const resolved = pathPart.startsWith('/')
      ? resolve(root, `.${pathPart}`)
      : resolve(dirname(file), pathPart);
    if (!resolved.startsWith(root)) {
      errors.push(`${file}: link escapes site root: ${target}`);
      continue;
    }
    const exists = existsSync(resolved) || existsSync(join(resolved, 'index.html'));
    if (!exists) errors.push(`${file}: broken link ${target}`);
  }
}

if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`);
  process.exit(1);
}
console.log(`Checked ${htmlFiles(root).length} HTML files: no broken local links.`);
