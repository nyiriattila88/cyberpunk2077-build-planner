import type { JSX } from 'react';
import { highestModTier, modEffectsAt } from '../build/mod-effects';
import type { WeaponMod } from '../catalog/inventory-catalog';
import { EffectLineList } from './effect-line-list';
import { MOD_LABELS, modFitsText, modKindLabel, preinstalledText } from './inventory-wording';
import { ModTierName } from './mod-tier-name';
import { StressedText } from './stressed-text';

// What a scope, muzzle or mod does at its top tier, the one every weapon takes it at, and the weapons
// it fits. The tier is written, since a mod tops out at 4 or 5.
export function ModDetails({ mod }: { readonly mod: WeaponMod }): JSX.Element {
  const preinstalled = preinstalledText(mod);
  const top = mod.tierList.at(-1) ?? null;
  return (
    <div className="inv-mod">
      <h4>{mod.name}</h4>
      <p className="hint">
        <ModTierName tier={highestModTier(mod)} /> · {modKindLabel(mod.type)}
        {mod.iconic && ` · ${MOD_LABELS.iconic}`}
        {mod.phantomLiberty && ` · ${MOD_LABELS.phantomLiberty}`}
      </p>
      <h5>{MOD_LABELS.effect}</h5>
      <EffectLineList lines={modEffectsAt(mod, top)} />
      <dl>
        <div>
          <dt>{MOD_LABELS.fits}</dt>
          <dd>{modFitsText(mod)}</dd>
        </div>
        {preinstalled !== '' && (
          <div>
            <dt>{MOD_LABELS.installedOn}</dt>
            <dd>{preinstalled}</dd>
          </div>
        )}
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
