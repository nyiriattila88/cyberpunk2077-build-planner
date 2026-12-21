import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FitToWidth } from './fit-to-width';

// jsdom lays nothing out, so the room the component measures is set by hand.
const withRoom = (room: number): void => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(room);
};

const parentOf = (element: HTMLElement): HTMLElement => {
  const parent = element.parentElement;
  if (parent === null) throw new Error(`${element.tagName} has no wrapper`);
  return parent;
};

const view = (props: { readonly minScale?: number } = {}) => {
  render(
    <FitToWidth width={760} height={400} {...props}>
      <p>Tree</p>
    </FitToWidth>,
  );
  const content = parentOf(screen.getByText('Tree'));
  const sizer = parentOf(content);
  return { content, sizer, frame: parentOf(sizer) };
};

describe('FitToWidth', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('scales the content to the room and hands the scale to it when the room is narrower', () => {
    withRoom(380);

    const { content, sizer, frame } = view();

    expect(content).toHaveStyle({ transform: 'scale(0.5)' });
    expect(content.style.getPropertyValue('--fit-scale')).toBe('0.5');
    expect(sizer).toHaveStyle({ width: '380px', height: '200px' });
    expect(frame).not.toHaveClass('pans');
  });

  it('keeps the content at its own size when the room is wider', () => {
    withRoom(1000);

    const { content, sizer } = view();

    expect(content.style.transform).toBe('');
    expect(content.style.getPropertyValue('--fit-scale')).toBe('1');
    expect(sizer).toHaveStyle({ width: '760px', height: '400px' });
  });

  it('holds the content at its smallest scale and pans it when the room is narrower still', () => {
    withRoom(190);

    const { content, sizer, frame } = view({ minScale: 0.5 });

    expect(content).toHaveStyle({ transform: 'scale(0.5)' });
    expect(sizer).toHaveStyle({ width: '380px', height: '200px' });
    expect(frame).toHaveClass('pans');
  });

  it('fits the content to the room as long as that is above its smallest scale', () => {
    withRoom(570);

    const { content, frame } = view({ minScale: 0.5 });

    expect(content).toHaveStyle({ transform: 'scale(0.75)' });
    expect(frame).not.toHaveClass('pans');
  });
});
