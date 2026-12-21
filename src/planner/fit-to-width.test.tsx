import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FitToWidth } from './fit-to-width';

// jsdom lays nothing out, so the room the component measures is set by hand.
const withRoom = (room: number): void => {
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(room);
};

const view = () => {
  render(
    <FitToWidth width={760} height={400}>
      <p>Tree</p>
    </FitToWidth>,
  );
  const content = screen.getByText('Tree').parentElement;
  if (content === null) throw new Error('the content has no wrapper');
  return { content, frame: content.parentElement };
};

describe('FitToWidth', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('scales the content to the room and hands the scale to it when the room is narrower', () => {
    withRoom(380);

    const { content, frame } = view();

    expect(content).toHaveStyle({ transform: 'scale(0.5)' });
    expect(content.style.getPropertyValue('--fit-scale')).toBe('0.5');
    expect(frame).toHaveStyle({ height: '200px' });
  });

  it('keeps the content at its own size when the room is wider', () => {
    withRoom(1000);

    const { content, frame } = view();

    expect(content.style.transform).toBe('');
    expect(content.style.getPropertyValue('--fit-scale')).toBe('1');
    expect(frame).toHaveStyle({ height: '400px' });
  });
});
