import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DropdownItem, DropdownMenu, UncontrolledDropdown } from 'reactstrap';
import InputMasks from '../src/DemoPages/Forms/Components/InputMask/Examples/example1';
import { Progress } from '../src/components/CircleProgress';
import Loader, { Types } from '../src/components/Loader';
import Rating from '../src/components/Rating';
import SimpleCarousel from '../src/components/SimpleCarousel';
import Tabs, { TabPane } from '../src/utils/TabsWrapper';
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

describe('tabs', () => {
  const tabs = (first) => (
    <Tabs defaultActiveKey={first}>
      <TabPane tab="One" key="1">
        Text one
      </TabPane>
      <TabPane tab="Two" key="2">
        Text two
      </TabPane>
    </Tabs>
  );
  const marked = (box) => [...box.querySelectorAll('.active')].map((tab) => tab.textContent);

  it.each([
    [undefined, 'One'],
    ['2', 'Two'],
    ['unknown', 'One'],
  ])('mark the shown tab from the start (defaultActiveKey %s)', (first, name) => {
    const { container } = render(tabs(first));
    expect(marked(container)).toEqual([name]);
    expect(container.textContent).toContain(`Text ${name.toLowerCase()}`);
  });

  it('move the mark on a click', () => {
    const { container } = render(tabs());
    fireEvent.click(screen.getByText('Two'));
    expect(marked(container)).toEqual(['Two']);
  });
});

describe('loader', () => {
  const demo = read('node_modules/loaders.css/demo/demo.html');

  it.each(Object.keys(Types))('%s has as many parts as its animation needs', (type) => {
    const [, parts] = demo.match(new RegExp(`loader-inner ${type}">([\\s\\S]*?)</div>\\s*</div>`));
    const { container } = render(<Loader type={type} />);
    expect(container.querySelector('.loader-inner').childElementCount).toBe(
      parts.match(/<div/g).length
    );
  });
});

describe('dark mode', () => {
  it('reaches the text of progress circles', () => {
    const { container } = render(<Progress type="circle" percent={62} />);
    expect(container.querySelector('text').getAttribute('fill')).toBe('currentColor');
  });

  it('is not stopped by icons with a fixed dark color', () => {
    // The icon in Sticky Headers stands on a yellow button
    const fixed = sourceFiles.filter((file) => /(fill|color)="#(333|333333|000)"/.test(read(file)));
    expect(fixed).toEqual(['src/DemoPages/Forms/Elements/StickyHeaders/Examples/Basic.jsx']);
  });
});

describe('phone masks', () => {
  /** Changes the first or second phone field the way a browser reports it. */
  const phone = (index) => {
    vi.useFakeTimers();
    const { container } = render(<InputMasks />);
    const input = container.querySelectorAll('input')[index];
    act(() => input.focus());
    const change = (value, caret) => {
      act(() => vi.advanceTimersByTime(20));
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      set.call(input, value);
      input.setSelectionRange(caret, caret);
      fireEvent(input, new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
      act(() => vi.advanceTimersByTime(20));
    };
    return {
      input,
      insert: (text) => {
        const { value, selectionStart: start, selectionEnd: end } = input;
        change(value.slice(0, start) + text + value.slice(end), start + text.length);
      },
      backspace: () => {
        const { value, selectionStart: start } = input;
        change(value.slice(0, start - 1) + value.slice(start), start - 1);
      },
    };
  };
  afterEach(() => vi.useRealTimers());

  it.each([
    [0, '1234567', '+49 12 345 67'],
    [0, '4912345', '+49 49 123 45'],
    [0, '+49 1234567', '+49 12 345 67'],
    [0, '+491234567', '+49 12 345 67'],
    [1, '1234567890', '+7 (123) 456-78-90'],
    [1, '+71234567890', '+7 (123) 456-78-90'],
    [1, '+7 (123) 456-78-90', '+7 (123) 456-78-90'],
  ])('field %i: %s gives %s, typed or pasted', (index, text, result) => {
    const typed = phone(index);
    for (const key of text) typed.insert(key);
    expect(typed.input.value).toBe(result);

    const pasted = phone(index);
    pasted.insert(text);
    expect(pasted.input.value).toBe(result);
  });

  it('can be emptied, and keep the code while there is a number behind it', () => {
    const { input, insert, backspace } = phone(0);
    insert('1234567');
    act(() => input.setSelectionRange(1, 1));
    backspace();
    expect(input.value).toBe('+49 12 345 67');
    act(() => input.setSelectionRange(input.value.length, input.value.length));
    for (let i = 0; input.value && i < 20; i++) backspace();
    expect(input.value).toBe('');
  });
});
