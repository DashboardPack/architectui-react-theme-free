// Helpers that read the template's source files.
import { existsSync, globSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export const root = resolve(import.meta.dirname, '..');
export const read = (file) => readFileSync(join(root, file), 'utf8');
export const sourceFiles = globSync('src/**/*.{js,jsx}', { cwd: root }).sort();

/** Every `import … from`, `import '…'` and `import('…')` of a file. */
export function importsOf(file) {
  const code = read(file).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '');
  return [
    ...[
      ...code.matchAll(/^\s*(?:import|export)\b(?:[^'";=()]*?\bfrom\s*)?\s*['"]([^'"]+)['"]/gm),
    ].map((m) => ({
      path: m[1],
      lazy: false,
    })),
    ...[...code.matchAll(/\bimport\(\s*['"]([^'"]+)['"]/g)].map((m) => ({
      path: m[1],
      lazy: true,
    })),
  ];
}

/** The file a relative import points to, or undefined. */
export function resolveImport(from, path) {
  const base = join(dirname(from), path);
  return [base, `${base}.js`, `${base}.jsx`, join(base, 'index.js'), join(base, 'index.jsx')].find(
    (f) => existsSync(join(root, f)) && statSync(join(root, f)).isFile()
  );
}
