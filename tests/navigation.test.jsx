import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import configureAppStore from '../src/config/configureStore';
import * as menus from '../src/Layout/AppNav/NavItems';
import Nav from '../src/Layout/AppNav/VerticalNavWrapper';
import { read } from './source.js';

const linksOf = (items) =>
  items.flatMap((item) => [
    ...(item.to && !item.external ? [item.to] : []),
    ...linksOf(item.content ?? []),
  ]);
const menuLinks = linksOf(Object.values(menus).flat());

/** The address of every page, read from the route files. */
const routes = read('src/DemoPages/routes.jsx');
const pages = [...routes.matchAll(/<Route path="\/(\w+)\/\*" element=\{lazyRoute\((\w+)/g)].flatMap(
  ([, section, name]) => {
    const [, folder] = routes.match(
      new RegExp(`const ${name} = lazy\\(\\(\\) => import\\('\\./(\\w+)'`)
    );
    return [
      ...read(`src/DemoPages/${folder}/index.jsx`).matchAll(
        /<Route path="([^"*]+)" element=\{<(\w+)/g
      ),
    ]
      .filter(([, , element]) => element !== 'Navigate')
      .map(([, path]) => `/${section}/${path}`);
  }
);

describe('menu', () => {
  it('has no link to a page that does not exist', () => {
    expect(menuLinks.length).toBeGreaterThan(20);
    expect(menuLinks.filter((link) => !pages.includes(link))).toEqual([]);
  });

  it('and the list in the README together name every page', () => {
    const readme = read('README.md');
    const missing = pages.filter(
      (page) => !menuLinks.includes(page) && !readme.includes(`\`${page}\``)
    );
    expect(missing).toEqual([]);
    expect(readme).toContain(`${pages.length} demo pages`);
  });

  it('opens the group of the current page and tells screen readers so', () => {
    render(
      <Provider store={configureAppStore()}>
        <MemoryRouter initialEntries={['/components/modals']}>
          <Nav />
        </MemoryRouter>
      </Provider>
    );
    const group = (name) => screen.getByText(name).closest('a');
    expect(group('Components')).toHaveAttribute('aria-expanded', 'true');
    expect(group('Elements')).toHaveAttribute('aria-expanded', 'false');
    expect(group('Regular Tables')).not.toHaveAttribute('aria-expanded');
  });
});
