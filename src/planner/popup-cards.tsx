import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { EquippedItem, SlottedQuickhack } from '../build/loadout';
import { modEffectsAt } from '../build/mod-effects';
import type { Catalog, Perk } from '../catalog/catalog';
import { knownEffects } from '../catalog/effect-lines';
import type { WeaponMod, WeaponSlot } from '../catalog/inventory-catalog';
import { MOD_SOCKETS } from '../data/inventory-slots';
import type { ModTier } from '../data/weapon-mods';
import { quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { quickhackRamText } from './cyberdeck-wording';
import { EffectLineList } from './effect-line-list';
import { PerkDescription } from './info-panel';
import {
  MOD_BETWEEN_TIERS,
  MOD_LABELS,
  modTierLabel,
  socketLabel,
  weaponClassLabel,
  weaponKindLabel,
  weaponTierLabel,
} from './inventory-wording';
import { QuickhackDetails } from './quickhack-details';
import { tierRarity } from './tile-rarity';
import { WeaponModFacts } from './weapon-facts';
import { weaponStatMaxima, weaponStats, type WeaponStatKey } from './weapon-stats';

// The numbers a weapon's popup draws as bars. The rest stay on the Inventory tab.
const BAR_STATS: ReadonlySet<WeaponStatKey> = new Set([
  'damagePerHit',
  'attacksPerSecond',
  'reloadSeconds',
  'effectiveRange',
  'handling',
  'headshotMultiplier',
  'armorPenetration',
]);

// A bar's length in percent of the highest value any weapon has.
const barLength = (amount: number, highest: number | undefined): number =>
  highest === undefined || highest <= 0 ? 0 : Math.max(0, Math.min(100, (100 * amount) / highest));

export function PerkCard({
  perk,
  build,
  catalog,
}: {
  readonly perk: Perk;
  readonly build: BuildView;
  readonly catalog: Catalog;
}): JSX.Element {
  return (
    <div className="pop-perk">
      <PerkDescription perk={perk} build={build} catalog={catalog} />
    </div>
  );
}

// A fitted mod at the tier the weapon takes it at, with that tier's lines when the wiki gives each of
// its numbers, or an iconic mod's lines.
function FittedMod({
  mod,
  tier,
}: {
  readonly mod: WeaponMod;
  readonly tier: ModTier | null;
}): JSX.Element {
  const lines = mod.iconic
    ? modEffectsAt(mod, null)
    : (knownEffects(mod).find((row) => row.tier === tier)?.lines ?? []);
  return (
    <>
      <p className="pop-mod-name">
        {mod.name}
        {tier !== null && <small> {modTierLabel(tier)}</small>}
      </p>
      {lines.length > 0 && <EffectLineList lines={lines} rangeNote={MOD_BETWEEN_TIERS} />}
    </>
  );
}

// The weapon in a slot: its picture, class, tier, the wiki's main numbers as bars, its iconic and
// intrinsic mods and the mods fitted on it.
export function WeaponCard({
  catalog,
  build,
  slot,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: WeaponSlot;
}): JSX.Element | null {
  const equipped = build.weapon(slot);
  if (equipped === null) return null;
  const { weapon, tier } = equipped;
  const highest = weaponStatMaxima(catalog.inventory.weapons);
  const fitted = MOD_SOCKETS.flatMap((socket) => {
    const mod = equipped.mods[socket];
    return mod === undefined ? [] : [{ socket, mod }];
  });
  return (
    <div className="pop-weapon">
      <div className="pop-head">
        <img src={weaponIconUrl(weapon.id)} alt="" width="96" height="48" />
        <div>
          <h4 className={tierRarity(tier)}>{weapon.name}</h4>
          <p className="pop-kind">
            {weaponClassLabel(weapon.class)} · {weaponKindLabel(weapon.kind)}
            {weapon.iconic && ' · Iconic'} · {weaponTierLabel(tier)}
          </p>
        </div>
      </div>
      <ul className="pop-bars">
        {weaponStats(weapon)
          .filter(({ key }) => BAR_STATS.has(key))
          .map(({ key, label, value, amount }) => (
            <li key={key}>
              <span>{label}</span>
              <b>{value}</b>
              <span className="pop-bar" aria-hidden="true">
                <span style={{ width: `${String(barLength(amount, highest.get(key)))}%` }} />
              </span>
            </li>
          ))}
      </ul>
      <WeaponModFacts weapon={weapon} />
      {fitted.length > 0 && (
        <div className="pop-mods">
          <p className="inv-facts-head">{MOD_LABELS.fitted}</p>
          <ul aria-label={MOD_LABELS.fitted}>
            {fitted.map(({ socket, mod }) => (
              <li key={socket}>
                <span className="pop-socket">{socketLabel(socket)}</span>
                <FittedMod mod={mod} tier={build.modTier(slot, mod)} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// A slotted quickhack at its tier, with its RAM cost at every tier.
export function QuickhackCard({ slotted }: { readonly slotted: SlottedQuickhack }): JSX.Element {
  return (
    <div className="pop-quickhack">
      <QuickhackDetails quickhack={slotted.quickhack} tier={slotted.tier} />
      <p className="pop-ram">{quickhackRamText(slotted.quickhack)}</p>
    </div>
  );
}

// A quick access item at its tier and what it does.
export function QuickItemCard({ equipped }: { readonly equipped: EquippedItem }): JSX.Element {
  return (
    <div className="pop-item">
      <div className="pop-head">
        <img src={quickItemIconUrl(equipped.item.id)} alt="" width="48" height="48" />
        <div>
          <h4 className={tierRarity(equipped.tier)}>{equipped.item.name}</h4>
          <p className="pop-kind">{weaponTierLabel(equipped.tier)}</p>
        </div>
      </div>
      <p className="info-text">{equipped.item.effect}</p>
    </div>
  );
}
