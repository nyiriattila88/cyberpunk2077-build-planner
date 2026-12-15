import type { JSX } from 'react';
import { modEffectsAt } from '../build/mod-effects';
import type { WeaponMod } from '../catalog/inventory-catalog';
import { EffectLineList } from './effect-line-list';
import {
  MOD_LABELS,
  modEffectsHeading,
  modFitsText,
  modKindLabel,
  modTopTierText,
  preinstalledText,
} from './inventory-wording';

// What a scope, muzzle or mod does at its top tier, the one every weapon takes it at, and the weapons
// it fits. An iconic mod has no tier, so its lines stand on their own.
export function ModDetails({ mod }: { readonly mod: WeaponMod }): JSX.Element {
  const preinstalled = preinstalledText(mod);
  const top = mod.tierList.at(-1) ?? null;
  return (
    <div className="inv-mod">
      <h4>{mod.name}</h4>
      <p className="hint">
        {modKindLabel(mod.type)} · {modTopTierText(mod)}
        {mod.phantomLiberty && ` · ${MOD_LABELS.phantomLiberty}`}
      </p>
      <h5>{top === null ? MOD_LABELS.effect : modEffectsHeading(top)}</h5>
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
            <dd>{mod.note}</dd>
          </div>
        )}
      </dl>
    </div>
  );
}
