import type { JSX } from 'react';
import { modEffectsAt } from '../build/mod-effects';
import { knownEffects } from '../catalog/effect-lines';
import type { WeaponMod } from '../catalog/inventory-catalog';
import type { ModTier } from '../data/weapon-mods';
import { EffectLineList } from './effect-line-list';
import {
  MOD_BETWEEN_TIERS,
  MOD_LABELS,
  modFitsText,
  modKindLabel,
  modTierLabel,
  modTiersText,
  modUnknownTierNote,
  preinstalledText,
} from './inventory-wording';

// A row for each tier the data has every number of, with that tier's lines. The row of the tier the
// weapon takes the mod at is marked, and a tier still held as a pair of numbers has no row.
function ModTierRows({
  mod,
  weaponTop,
}: {
  readonly mod: WeaponMod;
  readonly weaponTop: ModTier | null;
}): JSX.Element {
  const rows = knownEffects(mod);
  return (
    <>
      {weaponTop !== null && !rows.some(({ tier }) => tier === weaponTop) && (
        <p className="hint">{modUnknownTierNote(weaponTop)}</p>
      )}
      <ul className="mod-tiers">
        {rows.map(({ tier, lines }) => (
          <li key={tier} className={tier === weaponTop ? 'mod-tier current' : 'mod-tier'}>
            <span className="mod-tier-label">
              {modTierLabel(tier)}
              {tier === weaponTop && <small>{MOD_LABELS.thisWeapon}</small>}
            </span>
            <EffectLineList lines={lines} rangeNote={MOD_BETWEEN_TIERS} />
          </li>
        ))}
      </ul>
    </>
  );
}

// What a scope, muzzle or mod does, tier by tier, and the weapons it fits. An iconic mod has no tier,
// so its lines stand on their own.
export function ModDetails({
  mod,
  weaponTop,
}: {
  readonly mod: WeaponMod;
  // The highest of the mod's tiers the weapon takes, from the model.
  readonly weaponTop: ModTier | null;
}): JSX.Element {
  const preinstalled = preinstalledText(mod);
  return (
    <div className="inv-mod">
      <h4>{mod.name}</h4>
      <p className="hint">
        {modKindLabel(mod.type)} · {modTiersText(mod)}
        {mod.phantomLiberty && ` · ${MOD_LABELS.phantomLiberty}`}
      </p>
      {mod.iconic ? (
        <>
          <h5>{MOD_LABELS.effect}</h5>
          <EffectLineList lines={modEffectsAt(mod, null)} rangeNote={MOD_BETWEEN_TIERS} />
        </>
      ) : (
        <>
          <h5>{MOD_LABELS.byTier}</h5>
          <ModTierRows mod={mod} weaponTop={weaponTop} />
        </>
      )}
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
