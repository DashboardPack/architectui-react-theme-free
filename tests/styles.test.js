// @vitest-environment node
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import * as sass from 'sass';
import { describe, expect, it } from 'vitest';
import { read, root } from './source.js';

const themes = readdirSync(join(root, 'src/assets/themes'), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

/** Compiles base.scss with the given color scheme in place of the active one. */
function compile(theme) {
  const styles = read('src/assets/base.scss').replace(
    "@import 'themes/layout-variables';",
    `@import 'themes/${theme}/variables';`
  );
  expect(styles).toContain(`themes/${theme}/variables`);
  return sass.compileString(styles, {
    url: pathToFileURL(join(root, 'src/assets/base.scss')),
    loadPaths: [join(root, 'node_modules'), join(root, 'src')],
    logger: sass.Logger.silent,
  }).css;
}

describe('color schemes', () => {
  it('can all be switched on, and each one brings its own main color', () => {
    const colors = themes.map((theme) => compile(theme).match(/--bs-primary: ([^;]+);/)[1]);
    expect(themes).toHaveLength(9);
    expect(new Set(colors).size).toBe(themes.length);
  }, 120_000);
});
