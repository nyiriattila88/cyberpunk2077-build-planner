import type { JSX } from 'react';
import { effectsAt } from '../catalog/effect-lines';
import type { Quickhack } from '../catalog/inventory-catalog';
import type { QuickhackTier } from '../data/quickhacks';
import {
  ICONIC_MARK,
  quickhackCategoryLabel,
  quickhackEffectsHeading,
  seconds,
} from './cyberdeck-wording';
import { BETWEEN_TIERS } from './cyberware-wording';
import { EffectLineList } from './effect-line-list';
import { effectLineText } from './effect-line-text';

// The places of the lines the iconic variant words differently from tier 5: a value it raises or a
// line it adds.
const iconicRaises = (quickhack: Quickhack): ReadonlySet<number> => {
  const top = effectsAt(quickhack, '5').map(effectLineText);
  return new Set(
    effectsAt(quickhack, 'iconic').flatMap((line, index) =>
      effectLineText(line) === top[index] ? [] : [index],
    ),
  );
};

// What the quickhack does at one tier, with every figure the data has for that tier. An upload costs
// the tier's RAM unless the page gives what it costs there.
export function QuickhackDetails({
  quickhack,
  tier,
  ram = quickhack.ramCost[tier],
}: {
  readonly quickhack: Quickhack;
  readonly tier: QuickhackTier;
  readonly ram?: number | undefined;
}): JSX.Element {
  const uploadTime = quickhack.timing.get(tier)?.uploadTime ?? null;
  const duration = quickhack.timing.get(tier)?.duration ?? null;
  return (
    <>
      <h4>{quickhack.name}</h4>
      <h5>{quickhackEffectsHeading(tier)}</h5>
      <EffectLineList
        lines={effectsAt(quickhack, tier)}
        rangeNote={BETWEEN_TIERS}
        marked={tier === 'iconic' ? iconicRaises(quickhack) : new Set()}
        markLabel={ICONIC_MARK}
      />
      <dl>
        <div>
          <dt>Category</dt>
          <dd>{quickhackCategoryLabel(quickhack.category)}</dd>
        </div>
        <div>
          <dt>RAM</dt>
          <dd>{ram ?? '?'}</dd>
        </div>
        {uploadTime !== null && (
          <div>
            <dt>Upload time</dt>
            <dd>{seconds(uploadTime)}</dd>
          </div>
        )}
        {duration !== null && (
          <div>
            <dt>Duration</dt>
            <dd>{seconds(duration)}</dd>
          </div>
        )}
        <div>
          <dt>Traceability</dt>
          <dd>{quickhack.traceability}</dd>
        </div>
      </dl>
    </>
  );
}
