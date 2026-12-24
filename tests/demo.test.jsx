// Tests of single demo pages. Delete this file together with src/DemoPages.
import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import InputMasks from '../src/DemoPages/Forms/Components/InputMask/Examples/example1';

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
