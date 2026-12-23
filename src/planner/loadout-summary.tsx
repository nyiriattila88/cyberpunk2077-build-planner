import type { JSX } from 'react';
import type { BuildView, InstalledCyberware } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { QuickAccessSlot, WeaponSlot } from '../catalog/inventory-catalog';
import { MOD_SOCKETS } from '../data/inventory-slots';
import { ArmQuickhackDetails } from './arm-quickhack';
import { InstalledArmWeaponCard } from './arm-weapon';
import {
  armWeaponIconUrl,
  cyberwareIconUrl,
  modIconUrl,
  quickhackIconUrl,
  quickItemIconUrl,
  weaponIconUrl,
} from './asset-urls';
import { cyberdeckText, quickhackSlotName, quickhackTierLabel } from './cyberdeck-wording';
import { CyberwareDetails } from './cyberware-picker';
import {
  ARM_QUICKHACK_SLOT,
  ARM_WEAPON,
  armQuickhackNote,
  armQuickhackTileLabel,
  armWeaponSummaryLabel,
  INSTALLED_CYBERWARE_NOTE,
  isPrimaryWeapon,
  PRIMARY_WEAPON,
  SECONDARY_WEAPON,
  socketLabel,
  weaponClassLabel,
  weaponKindLabel,
  weaponSlotName,
  weaponTierLabel,
  wheelSlotName,
} from './inventory-wording';
import { ModDetails } from './mod-details';
import { EquippedWeaponCard, QuickhackCard, QuickItemCard } from './popup-cards';
import { quickhackTile } from './quickhack-tile';
import { SlotFace } from './slot-tile';
import { SummaryEntry } from './summary-entry';
import { tierRarity } from './tile-rarity';

// A weapon slot as a picture card with the weapon's name and type, its fitted mods under it.
function WeaponSummary({
  catalog,
  build,
  slot,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: WeaponSlot;
}): JSX.Element {
  const equipped = build.weapon(slot);
  if (equipped === null) return <p className="summary-weapon-empty">Empty</p>;
  const { weapon, tier } = equipped;
  const fitted = MOD_SOCKETS.flatMap((socket) => {
    const mod = equipped.mods[socket];
    return mod === undefined ? [] : [{ socket, mod }];
  });
  return (
    <>
      <SummaryEntry
        label={`${weaponSlotName(slot, build)}: ${weapon.name}`}
        className="summary-weapon-card"
        popup={() => <EquippedWeaponCard catalog={catalog} build={build} slot={slot} />}
      >
        <img src={weaponIconUrl(weapon.id)} alt="" width="240" height="120" />
        <span className={`summary-weapon-name ${tierRarity(tier)}`}>{weapon.name}</span>
        <small className="summary-weapon-kind">
          {weaponClassLabel(weapon.class)} · {weaponKindLabel(weapon.kind)}
          {weapon.iconic && ' · Iconic'}
        </small>
      </SummaryEntry>
      {fitted.length > 0 && (
        <ul className="summary-mods" aria-label={`Mods on ${weapon.name}`}>
          {fitted.map(({ socket, mod }) => (
            <li key={socket}>
              <SummaryEntry
                label={`${socketLabel(socket)}: ${mod.name}`}
                className="summary-item"
                popup={() => <ModDetails mod={mod} />}
              >
                <img src={modIconUrl(mod.id)} alt="" width="40" height="40" />
                <span className="summary-name">{mod.name}</span>
                <small>{socketLabel(socket)}</small>
              </SummaryEntry>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// The installed arm weapon as a picture card like a weapon's, with the cyberware's card on hover and
// its quickhack under it, as a weapon has its mods.
function ArmWeaponSummary({
  catalog,
  build,
  armed,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly armed: InstalledCyberware;
}): JSX.Element {
  const { item, tier } = armed;
  const slotted = build.armQuickhack();
  return (
    <>
      <SummaryEntry
        label={armWeaponSummaryLabel(item)}
        className="summary-weapon-card"
        popup={() => <InstalledArmWeaponCard catalog={catalog} build={build} armed={armed} />}
      >
        <img src={armWeaponIconUrl(item.id)} alt="" width="240" height="120" />
        <span className={`summary-weapon-name ${tierRarity(tier)}`}>{item.name}</span>
        <small className="summary-weapon-kind">{INSTALLED_CYBERWARE_NOTE}</small>
      </SummaryEntry>
      {slotted !== null && (
        <ul className="summary-mods" aria-label={`${ARM_QUICKHACK_SLOT.name} on ${item.name}`}>
          <li>
            <SummaryEntry
              label={armQuickhackTileLabel(null, slotted)}
              className="summary-item"
              popup={() => <ArmQuickhackDetails slotted={slotted} />}
            >
              <img src={quickhackIconUrl(slotted.quickhack.id)} alt="" width="40" height="40" />
              <span className="summary-name">{slotted.quickhack.name}</span>
              <small>{armQuickhackNote(slotted.tier)}</small>
            </SummaryEntry>
          </li>
        </ul>
      )}
    </>
  );
}

// A quick access slot's item, or the installed cyberware it holds in place of one, or nothing when it
// is empty.
function QuickSlotSummary({
  catalog,
  build,
  slot,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: QuickAccessSlot;
}): JSX.Element | null {
  const taker = build.quickSlotTaker(slot);
  if (taker !== null) {
    return (
      <li>
        <SummaryEntry
          label={`${slot.name}: ${taker.item.name}`}
          className="summary-item"
          popup={() => (
            <CyberwareDetails catalog={catalog} build={build} item={taker.item} tier={taker.tier} />
          )}
        >
          <img src={cyberwareIconUrl(taker.item.id)} alt="" width="40" height="40" />
          <span className="summary-name">{taker.item.name}</span>
          <small>{slot.name}</small>
        </SummaryEntry>
      </li>
    );
  }
  const equipped = build.quickItem(slot);
  if (equipped === null) return null;
  return (
    <li>
      <SummaryEntry
        label={`${slot.name}: ${equipped.item.name} ${weaponTierLabel(equipped.tier)}`}
        className="summary-item"
        popup={() => <QuickItemCard equipped={equipped} />}
      >
        <img src={quickItemIconUrl(equipped.item.id)} alt="" width="40" height="40" />
        <span className="summary-name">
          {equipped.item.name} {weaponTierLabel(equipped.tier)}
        </span>
        <small>{slot.name}</small>
      </SummaryEntry>
    </li>
  );
}

// The weapons slot by slot as picture cards with their mods, a dual wielded pair as its primary and
// secondary weapon, the installed arm weapon after them, then what the quick access slots hold: an
// item or an installed cyberware.
export function InventorySummary({
  catalog,
  build,
  onEdit,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onEdit: () => void;
}): JSX.Element {
  const { weaponSlots, quickAccessSlots } = catalog.inventory;
  const armed = build.armWeapon();
  const filled = quickAccessSlots.filter(
    (slot) => build.quickSlotTaker(slot) !== null || build.quickItem(slot) !== null,
  );
  return (
    <div className="summary-loadout">
      <ul className="summary-weapons">
        {weaponSlots.map((slot) => {
          const dual = isPrimaryWeapon(slot, build);
          return (
            <li key={slot.id} className="summary-weapon">
              <h4>{wheelSlotName(slot)}</h4>
              {dual && <h5>{PRIMARY_WEAPON}</h5>}
              <WeaponSummary catalog={catalog} build={build} slot={slot} />
              {dual && slot.second !== null && (
                <>
                  <h5>{SECONDARY_WEAPON}</h5>
                  <WeaponSummary catalog={catalog} build={build} slot={slot.second} />
                </>
              )}
            </li>
          );
        })}
        {armed !== null && (
          <li className="summary-weapon">
            <h4>{ARM_WEAPON.slot}</h4>
            <ArmWeaponSummary catalog={catalog} build={build} armed={armed} />
          </li>
        )}
      </ul>
      {filled.length > 0 && (
        <ul className="summary-items">
          {filled.map((slot) => (
            <QuickSlotSummary key={slot.id} catalog={catalog} build={build} slot={slot} />
          ))}
        </ul>
      )}
      <button type="button" onClick={onEdit}>
        Edit inventory
      </button>
    </div>
  );
}

// The cyberdeck's quickhack slots as its screen shows them, two to a row, each with its RAM cost. A
// build that slots no quickhack, as one without a cyberdeck, has no such section.
export function QuickhackSummary({
  build,
  onEdit,
}: {
  readonly build: BuildView;
  readonly onEdit: () => void;
}): JSX.Element | null {
  const slots = Array.from({ length: build.quickhackSlots() }, (_, index) =>
    build.quickhack(index),
  );
  if (slots.every((found) => found === null)) return null;
  return (
    <>
      <h3 className="summary-title">Quickhacks</h3>
      <div className="summary-loadout">
        <p>{cyberdeckText(build.cyberdeck())}</p>
        <ul className="summary-hacks" aria-label="Quickhack slots">
          {slots.map((found, index) => (
            <li key={index}>
              {found === null ? (
                <div
                  className="summary-hack"
                  role="group"
                  aria-label={`${quickhackSlotName(index)}: empty`}
                >
                  <SlotFace tile={{ kind: 'empty' }} />
                </div>
              ) : (
                <SummaryEntry
                  label={`${quickhackSlotName(index)}: ${found.quickhack.name} ${quickhackTierLabel(found.tier)}`}
                  className="summary-hack"
                  popup={() => <QuickhackCard slotted={found} />}
                >
                  <SlotFace tile={quickhackTile(found)} />
                  <span className="summary-hack-name">{found.quickhack.name}</span>
                  <small>{found.ram} RAM</small>
                </SummaryEntry>
              )}
            </li>
          ))}
        </ul>
        <button type="button" onClick={onEdit}>
          Edit quickhacks
        </button>
      </div>
    </>
  );
}
