import { describe, expect, it } from 'vitest';
import { placePopup } from './popup-placement';

const viewport = { width: 1000, height: 800 };
const popup = { width: 340, height: 300 };

describe('popup placement', () => {
  it('puts the popup right of the element with their tops level when the right has room', () => {
    const anchor = { left: 100, top: 200, width: 80, height: 80 };

    const place = placePopup(anchor, popup, viewport);

    expect(place).toEqual({ left: 188, top: 200 });
  });

  it('flips the popup to the left of an element near the right edge', () => {
    const anchor = { left: 800, top: 200, width: 80, height: 80 };

    const place = placePopup(anchor, popup, viewport);

    expect(place).toEqual({ left: 452, top: 200 });
  });

  it('lifts the popup of an element near the bottom so it ends inside the window', () => {
    const anchor = { left: 100, top: 700, width: 80, height: 80 };

    const place = placePopup(anchor, popup, viewport);

    expect(place).toEqual({ left: 188, top: 492 });
  });

  it('keeps the popup of an element scrolled above the window at the top margin', () => {
    const anchor = { left: 100, top: -40, width: 80, height: 80 };

    const place = placePopup(anchor, popup, viewport);

    expect(place).toEqual({ left: 188, top: 8 });
  });

  it('puts the popup below the element when neither side has room, as on a phone', () => {
    const phone = { width: 416, height: 800 };
    const anchor = { left: 150, top: 100, width: 80, height: 80 };

    const place = placePopup(anchor, popup, phone);

    expect(place).toEqual({ left: 68, top: 188 });
  });

  it('puts the popup above the element when neither side nor below has room', () => {
    const phone = { width: 416, height: 800 };
    const anchor = { left: 20, top: 600, width: 80, height: 80 };

    const place = placePopup(anchor, popup, phone);

    expect(place).toEqual({ left: 20, top: 292 });
  });

  it('puts the popup below an element that asks for it, so its neighbours in the row stay free', () => {
    const anchor = { left: 100, top: 200, width: 80, height: 80 };

    const place = placePopup(anchor, popup, viewport, 'below');

    expect(place).toEqual({ left: 100, top: 288 });
  });

  it('puts the popup above an element that asks for below but has no room there', () => {
    const anchor = { left: 900, top: 600, width: 80, height: 80 };

    const place = placePopup(anchor, popup, viewport, 'below');

    expect(place).toEqual({ left: 652, top: 292 });
  });

  it('keeps a popup taller than the window at the top margin', () => {
    const phone = { width: 416, height: 200 };
    const anchor = { left: 20, top: 100, width: 80, height: 40 };

    const place = placePopup(anchor, popup, phone);

    expect(place).toEqual({ left: 20, top: 8 });
  });
});
