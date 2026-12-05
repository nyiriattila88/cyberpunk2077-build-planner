import type { JSX } from 'react';

type TierChipsProps<T extends string> = {
  // The item's name, which names the group: "Kerenzikov tier".
  readonly name: string;
  readonly tiers: readonly T[];
  readonly current: T;
  readonly label?: (tier: T) => string;
  // The model's answer, so a chip the build cannot take is disabled.
  readonly canSet: (tier: T) => boolean;
  readonly onSet: (tier: T) => void;
};

// An item's tiers as a row of chips, the current one pressed. Nothing for an item with one tier.
export function TierChips<T extends string>({
  name,
  tiers,
  current,
  label = (tier) => tier,
  canSet,
  onSet,
}: TierChipsProps<T>): JSX.Element | null {
  if (tiers.length < 2) return null;
  return (
    <div className="cw-tiers" role="group" aria-label={`${name} tier`}>
      {tiers.map((tier) => (
        <button
          key={tier}
          type="button"
          className="cw-tier"
          aria-pressed={tier === current}
          disabled={tier !== current && !canSet(tier)}
          onClick={() => {
            onSet(tier);
          }}
        >
          {label(tier)}
        </button>
      ))}
    </div>
  );
}
