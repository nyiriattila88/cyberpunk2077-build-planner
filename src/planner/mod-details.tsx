import { useState, type JSX } from 'react';
import { modEffectsAt } from '../build/mod-effects';
import type { WeaponMod } from '../catalog/inventory-catalog';
import type { ModTier } from '../data/weapon-mods';
import { EffectLineList } from './effect-line-list';
import {
  MOD_BETWEEN_TIERS,
  MOD_LABELS,
  modEffectsHeading,
  modFitsText,
  modKindLabel,
  modTiersText,
  preinstalledText,
} from './inventory-wording';
import { TierChips } from './tier-chips';

// What a scope, muzzle or mod does, tier by tier. It opens at the highest tier the weapon takes, or
// the mod's lowest when the weapon takes none, and the chips show the wiki's lines at any other tier.
export function ModDetails({
  mod,
  weaponTop,
}: {
  readonly mod: WeaponMod;
  // The highest of the mod's tiers the weapon takes, from the model.
  readonly weaponTop: ModTier | null;
}): JSX.Element {
  const [tier, setTier] = useState<ModTier | null>(weaponTop ?? mod.tierList[0] ?? null);
  const preinstalled = preinstalledText(mod);
  return (
    <div className="inv-mod">
      <h4>{mod.name}</h4>
      <p className="hint">
        {modKindLabel(mod.type)} · {modTiersText(mod)}
        {mod.phantomLiberty && ` · ${MOD_LABELS.phantomLiberty}`}
      </p>
      <p>{mod.effect}</p>
      {tier !== null && (
        <TierChips
          name={mod.name}
          tiers={mod.tierList}
          current={tier}
          label={(own) => `T${own}`}
          canSet={() => true}
          onSet={setTier}
        />
      )}
      <h5>{modEffectsHeading(tier, weaponTop)}</h5>
      <EffectLineList lines={modEffectsAt(mod, tier)} rangeNote={MOD_BETWEEN_TIERS} />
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
