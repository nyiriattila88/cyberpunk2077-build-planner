import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { EquippedItem, EquippedWeapon, SlottedQuickhack } from '../build/loadout';
import { highestModTier, modEffectsAt } from '../build/mod-effects';
import { weaponParts, type WeaponPart } from '../build/weapon-parts';
import type { Catalog, Perk } from '../catalog/catalog';
import type { Weapon, WeaponSlot } from '../catalog/inventory-catalog';
import type { WeaponTier } from '../data/weapons';
import { quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { quickhackRamText } from './cyberdeck-wording';
import { EffectLineList } from './effect-line-list';
import { PerkDescription } from './info-panel';
import {
  MOD_LABELS,
  modSocketTexts,
  noModsText,
  partSocketText,
  weaponTierLabel,
  weaponTypeText,
} from './inventory-wording';
import { ModTierName } from './mod-tier-name';
import { QuickItemDetails } from './quick-item-details';
import { QuickhackDetails } from './quickhack-details';
import { tierRarity } from './tile-rarity';
import { WeaponModFacts } from './weapon-facts';
import { WeaponStatBars } from './weapon-stat-bars';
import { barScale, DETAIL_ONLY_STATS } from './weapon-stats';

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

// A mod on the weapon with its lines at the tier it has there, or an iconic mod's lines. A built-in one
// is a name alone, since it adds nothing.
function PartOnWeapon({ part }: { readonly part: WeaponPart }): JSX.Element {
  const { mod } = part;
  if (part.origin === 'built-in') return <p className="pop-mod-name">{mod.name}</p>;
  const lines = mod.iconic || part.tier !== null ? modEffectsAt(mod, part.tier) : [];
  return (
    <>
      <p className="pop-mod-name">
        {mod.name} <ModTierName tier={part.tier ?? highestModTier(mod)} />
      </p>
      {lines.length > 0 && <EffectLineList lines={lines} />}
    </>
  );
}

// Which mods the weapon can hold at the tier, a mark for each kind.
function ModSockets({
  weapon,
  tier,
  parts,
}: {
  readonly weapon: Weapon;
  readonly tier: WeaponTier;
  readonly parts: readonly WeaponPart[];
}): JSX.Element {
  const texts = modSocketTexts(weapon, tier);
  if (texts.length === 0) return <p className="pop-no-mods">{noModsText(parts)}</p>;
  return (
    <ul className="pop-sockets" aria-label={MOD_LABELS.takes}>
      {texts.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
  );
}

// A weapon: its picture, its name in its tier's colour, class, the mods it can hold, the wiki's main
// numbers as bars, its iconic and intrinsic mods and the mods on it: those it comes with and, in a slot,
// those fitted there.
export function WeaponCard({
  catalog,
  weapon,
  tier,
  mods = {},
}: {
  readonly catalog: Catalog;
  readonly weapon: Weapon;
  readonly tier: WeaponTier;
  readonly mods?: EquippedWeapon['mods'];
}): JSX.Element {
  const parts = weaponParts({ weapon, tier, mods }, catalog.inventory.mods);
  return (
    <div className="pop-weapon">
      <div className="pop-head">
        <img src={weaponIconUrl(weapon.id)} alt="" width="96" height="48" />
        <div>
          <h4 className={tierRarity(tier)}>{weapon.name}</h4>
          <p className="pop-kind">{weaponTypeText(weapon)}</p>
        </div>
      </div>
      <ModSockets weapon={weapon} tier={tier} parts={parts} />
      <WeaponStatBars weapon={weapon} weapons={barScale(catalog)} leaveOut={DETAIL_ONLY_STATS} />
      <WeaponModFacts weapon={weapon} />
      {parts.length > 0 && (
        <div className="pop-mods">
          <p className="inv-facts-head">{MOD_LABELS.fitted}</p>
          <ul aria-label={MOD_LABELS.fitted}>
            {parts.map((part) => (
              <li key={part.socket}>
                <span className="pop-socket">{partSocketText(part)}</span>
                <PartOnWeapon part={part} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// The weapon in a slot at its tier, with the mods fitted on it.
export function EquippedWeaponCard({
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
  return <WeaponCard catalog={catalog} {...equipped} />;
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

// A quick access item at its tier, its numbers and what it does.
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
      <QuickItemDetails item={equipped.item} />
    </div>
  );
}
