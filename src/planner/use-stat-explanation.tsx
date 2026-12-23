import type { ReactNode } from 'react';
import { useInsidePopup, usePopup, type PopupTrigger } from './popup';
import { WEAPON_STAT_EXPLANATIONS } from './weapon-stat-explanations';
import type { WeaponStat } from './weapon-stats';

type ExplainedRow = PopupTrigger & { readonly className: string; readonly tabIndex: number };

// The card that says what a number means. The caller spreads `row` onto the number's row and renders
// `popup` beside it. A row that is itself on a card opens none, and its `row` is null.
export function useStatExplanation({ key, label }: Pick<WeaponStat, 'key' | 'label'>): {
  readonly row: ExplainedRow | null;
  readonly popup: ReactNode;
} {
  const inCard = useInsidePopup();
  const { trigger, popup } = usePopup(
    inCard
      ? undefined
      : () => (
          <>
            <h4>{label}</h4>
            <p>{WEAPON_STAT_EXPLANATIONS[key]}</p>
          </>
        ),
  );
  return { row: inCard ? null : { ...trigger, className: 'stat-explained', tabIndex: 0 }, popup };
}
