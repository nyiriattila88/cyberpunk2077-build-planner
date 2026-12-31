import type { JSX, ReactNode } from 'react';
import { highestModTier, modEffectsAt } from '../build/mod-effects';
import type { WeaponPart } from '../build/weapon-parts';
import type { WeaponMod } from '../catalog/inventory-catalog';
import { EffectLineList } from './effect-line-list';
import { FactList } from './fact-list';
import {
  builtInFacts,
  MOD_LABELS,
  modFitsText,
  modKindLabel,
  stockModNote,
} from './inventory-wording';
import { ModTierName } from './mod-tier-name';
import { StressedText } from './stressed-text';

// The mod's name, then its tier or what stands in its place, its kind and its marks.
function ModHead({
  mod,
  children,
}: {
  readonly mod: WeaponMod;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <>
      <h4>{mod.name}</h4>
      <p className="hint">
        {children} · {modKindLabel(mod.type)}
        {mod.iconic && ` · ${MOD_LABELS.iconic}`}
        {mod.phantomLiberty && ` · ${MOD_LABELS.phantomLiberty}`}
      </p>
    </>
  );
}

// What a scope, muzzle or mod does at its top tier, the one every weapon takes it at, and the weapons
// it fits. The tier is written, since a mod tops out at 4 or 5.
export function ModDetails({ mod }: { readonly mod: WeaponMod }): JSX.Element {
  const top = mod.tierList.at(-1) ?? null;
  return (
    <div className="inv-mod">
      <ModHead mod={mod}>
        <ModTierName tier={highestModTier(mod)} />
      </ModHead>
      <h5>{MOD_LABELS.effect}</h5>
      <EffectLineList lines={modEffectsAt(mod, top)} />
      <dl>
        <div>
          <dt>{MOD_LABELS.fits}</dt>
          <dd>{modFitsText(mod)}</dd>
        </div>
        {mod.note !== undefined && (
          <div>
            <dt>{MOD_LABELS.note}</dt>
            <dd>
              <StressedText text={mod.note} />
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

// A mod on a weapon. One that came with the weapon says so in place of the weapons it fits, and a
// built-in one lists no effect, since it gives none.
export function WeaponPartDetails({ part }: { readonly part: WeaponPart }): JSX.Element {
  const { mod } = part;
  if (part.origin === 'fitted') return <ModDetails mod={mod} />;
  if (part.origin === 'built-in') {
    return (
      <div className="inv-mod">
        <ModHead mod={mod}>{MOD_LABELS.builtIn}</ModHead>
        <FactList facts={builtInFacts(mod)} label={MOD_LABELS.builtIn} />
      </div>
    );
  }
  return (
    <div className="inv-mod">
      <ModHead mod={mod}>
        <ModTierName tier={part.tier} /> · {MOD_LABELS.stock}
      </ModHead>
      <h5>{MOD_LABELS.effect}</h5>
      <EffectLineList lines={modEffectsAt(mod, part.tier)} />
      <p>{stockModNote(mod)}</p>
    </div>
  );
}
