import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DropdownItem, DropdownMenu, UncontrolledDropdown } from 'reactstrap';
import Rating from '../src/components/Rating';
import SimpleCarousel from '../src/components/SimpleCarousel';
import { read, sourceFiles } from './source.js';

describe('carousel', () => {
  const items = ['One', 'Two', 'Three'].map((name) => ({ key: name, altText: name }));
  const current = (box) => box.querySelector('.carousel-item.active').textContent;

  it('moves in both directions, starts again after the last slide and follows the marks', () => {
    const { container } = render(
      <SimpleCarousel items={items} interval={0} renderItem={(item) => item.altText} />
    );
    expect(current(container)).toBe('One');
    fireEvent.click(screen.getByText('Previous'));
    expect(current(container)).toBe('Three');
    fireEvent.click(screen.getByText('Next'));
    expect(current(container)).toBe('One');
    fireEvent.click(screen.getByLabelText('Two'));
    expect(current(container)).toBe('Two');
  });
});

describe('rating', () => {
  it('draws stars when no symbols are given', () => {
    const { container } = render(<Rating initialRating={2} />);
    expect(container.querySelectorAll('svg').length).toBeGreaterThanOrEqual(5);
  });
});

describe('dropdown items outside a dropdown', () => {
  /** Tags of a file that stand outside `UncontrolledDropdown`, `Dropdown` and the like. */
  const outside = (code) => {
    let depth = 0;
    const found = [];
    const tags = /<(\/?)(\w*Dropdown|DropdownItem)\b((?:=>|\{[^}]*\}|[^>{])*?)(\/?)>/g;
    for (const [, closing, name, attributes, selfClosing] of code.matchAll(tags)) {
      if (name === 'DropdownItem') {
        const plain = /\b(header|divider|disabled|toggle=\{false\})/.test(attributes);
        if (!closing && depth === 0 && !plain) found.push(attributes.trim());
      } else if (!selfClosing) depth += closing ? -1 : 1;
    }
    return found;
  };

  it('have toggle={false}, because a click on them throws an error otherwise', () => {
    expect(
      outside('<UncontrolledDropdown><DropdownItem>a</DropdownItem></UncontrolledDropdown>')
    ).toEqual([]);
    expect(outside('<Nav><DropdownItem id="a">a</DropdownItem></Nav>')).toEqual(['id="a"']);
    const bare = sourceFiles.flatMap((file) =>
      outside(read(file)).map((attributes) => `${file}: ${attributes}`)
    );
    expect(bare).toEqual([]);
  });

  it('work inside one without it', () => {
    render(
      <UncontrolledDropdown defaultOpen>
        <DropdownMenu>
          <DropdownItem>Entry</DropdownItem>
        </DropdownMenu>
      </UncontrolledDropdown>
    );
    expect(() => fireEvent.click(screen.getByText('Entry'))).not.toThrow();
  });
});
