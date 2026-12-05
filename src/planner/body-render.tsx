import type { JSX } from 'react';
import { cyberwareBodyUrl } from './asset-urls';

// The game's translucent body from its cyberware screen, in the middle of the systems.
export function BodyRender(): JSX.Element {
  return (
    <img
      className="cw-body"
      src={cyberwareBodyUrl()}
      alt=""
      width="751"
      height="1280"
      decoding="async"
    />
  );
}
