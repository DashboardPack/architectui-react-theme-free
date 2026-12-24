import { describe, expect, it } from 'vitest';
import { importsOf, read, resolveImport, sourceFiles } from './source.js';

// Resolved to a local component in vite.config.js
const ALIASES = ['react-loaders'];

describe('source files', () => {
  it('import only files that exist', () => {
    const missing = sourceFiles.flatMap((file) =>
      importsOf(file)
        .filter(({ path }) => path.startsWith('.') && !resolveImport(file, path))
        .map(({ path }) => `${file}: ${path}`)
    );
    expect(missing).toEqual([]);
  });

  it('import only packages that are in package.json', () => {
    const { dependencies, devDependencies } = JSON.parse(read('package.json'));
    const listed = { ...dependencies, ...devDependencies };
    const missing = sourceFiles.flatMap((file) =>
      importsOf(file)
        .filter(({ path }) => /^[@\w]/.test(path))
        .map(({ path }) => path.match(/^(@[^/]+\/)?[^/]+/)[0])
        .filter((name) => !listed[name] && !ALIASES.includes(name))
        .map((name) => `${file}: ${name}`)
    );
    expect(missing).toEqual([]);
  });

  it('give every form an onSubmit, so that no typed data ends up in the page address', () => {
    const bare = sourceFiles.flatMap((file) =>
      [...read(file).matchAll(/<(?:Form|form)(?=[\s>])(?:=>|[^>])*>/g)]
        .filter(([tag]) => !tag.includes('onSubmit'))
        .map(([tag]) => `${file}: ${tag}`)
    );
    expect(bare).toEqual([]);
  });

  it('do not use the parts of reactstrap that need findDOMNode, which React 19 has removed', () => {
    const found = sourceFiles.filter((file) =>
      /import\s*\{[^}]*Carousel[^}]*\}\s*from 'reactstrap'/.test(read(file))
    );
    expect(found).toEqual([]);
  });

  it('hot-reload the same component that they render', () => {
    const code = read('src/index.jsx');
    const [, main] = code.match(/import Main from '([^']+)'/);
    expect(code).toContain(`import.meta.hot.accept('${main}'`);
  });
});

describe('chart libraries', () => {
  const CHARTS = /^(recharts|chart\.js|react-chartjs-2|chartjs-plugin-zoom)(\/|$)/;

  /** Files and packages that are loaded together with `file`, without a lazy import. */
  const loadedWith = (file, seen = new Map([[file, null]])) => {
    for (const { path, lazy } of importsOf(file)) {
      if (lazy) continue;
      const next = path.startsWith('.') ? resolveImport(file, path) : path;
      if (!next || seen.has(next)) continue;
      seen.set(next, file);
      if (/\.jsx?$/.test(next) && next.startsWith('src')) loadedWith(next, seen);
    }
    return seen;
  };

  it('are not loaded by the layout or by a whole section of pages', () => {
    const entries = [
      'src/index.jsx',
      ...sourceFiles.filter((f) => /^src\/DemoPages\/\w+\/index\.jsx$/.test(f)),
    ];
    const found = entries.flatMap((entry) =>
      [...loadedWith(entry)]
        .filter(([name]) => CHARTS.test(name))
        .map(([name, from]) => `${entry} -> ${from} -> ${name}`)
    );
    expect(entries.length).toBeGreaterThan(9);
    expect(found).toEqual([]);
  });
});
