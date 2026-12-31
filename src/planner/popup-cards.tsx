import type { JSX, ReactNode } from 'react';
import type { BuildView } from '../build/build';
import type { EquippedItem, SlottedQuickhack } from '../build/loadout';
import { highestModTier, modEffectsAt } from '../build/mod-effects';
import type { Catalog, Perk } from '../catalog/catalog';
import type { Weapon, WeaponMod, WeaponSlot } from '../catalog/inventory-catalog';
import { MOD_SOCKETS } from '../data/inventory-slots';
import type { ModTier } from '../data/weapon-mods';
import type { WeaponTier } from '../data/weapons';
import { quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { quickhackRamText } from './cyberdeck-wording';
import { EffectLineList } from './effect-line-list';
import { PerkDescription } from './info-panel';
import {
  MOD_LABELS,
  modSocketTexts,
  NO_MODS,
  socketLabel,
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

// A fitted mod with its lines at the tier the weapon takes it at, or an iconic mod's lines.
function FittedMod({
  mod,
  tier,
}: {
  readonly mod: WeaponMod;
  readonly tier: ModTier | null;
}): JSX.Element {
  const lines = mod.iconic || tier !== null ? modEffectsAt(mod, tier) : [];
  return (
    <>
      <p className="pop-mod-name">
        {mod.name} <ModTierName tier={tier ?? highestModTier(mod)} />
      </p>
      {lines.length > 0 && <EffectLineList lines={lines} />}
    </>
  );
}

// Which mods the weapon can hold at the tier, a mark for each kind.
function ModSockets({
  weapon,
  tier,
}: {
  readonly weapon: Weapon;
  readonly tier: WeaponTier;
}): JSX.Element {
  const texts = modSocketTexts(weapon, tier);
  if (texts.length === 0) return <p className="pop-no-mods">{NO_MODS}</p>;
  return (
    <ul className="pop-sockets" aria-label={MOD_LABELS.takes}>
      {texts.map((text) => (
        <li key={text}>{text}</li>
      ))}
    </ul>
  );
}

// A weapon: its picture, its name in its tier's colour, class, the mods it can hold, the wiki's main
// numbers as bars and its iconic and intrinsic mods, then `children`, such as the mods fitted on it in
// a slot.
export function WeaponCard({
  catalog,
  weapon,
  tier,
  children,
}: {
  readonly catalog: Catalog;
  readonly weapon: Weapon;
  readonly tier: WeaponTier;
  readonly children?: ReactNode;
}): JSX.Element {
  return (
    <div className="pop-weapon">
      <div className="pop-head">
        <img src={weaponIconUrl(weapon.id)} alt="" width="96" height="48" />
        <div>
          <h4 className={tierRarity(tier)}>{weapon.name}</h4>
          <p className="pop-kind">{weaponTypeText(weapon)}</p>
        </div>
      </div>
      <ModSockets weapon={weapon} tier={tier} />
      <WeaponStatBars weapon={weapon} weapons={barScale(catalog)} leaveOut={DETAIL_ONLY_STATS} />
      <WeaponModFacts weapon={weapon} />
      {children}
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
  const fitted = MOD_SOCKETS.flatMap((socket) => {
    const mod = equipped.mods[socket];
    return mod === undefined ? [] : [{ socket, mod }];
  });
  return (
    <WeaponCard catalog={catalog} weapon={equipped.weapon} tier={equipped.tier}>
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
    </WeaponCard>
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
