import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { WeaponSlot } from '../catalog/inventory-catalog';
import { MOD_SOCKETS } from '../data/inventory-slots';
import { modIconUrl, quickhackIconUrl, quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { cyberdeckText, quickhackSlotName, quickhackTierLabel } from './cyberdeck-wording';
import {
  modTierLabel,
  socketLabel,
  weaponClassLabel,
  weaponKindLabel,
  weaponSlotName,
  weaponTierLabel,
} from './inventory-wording';
import { ModDetails } from './mod-details';
import { QuickhackCard, QuickItemCard, WeaponCard } from './popup-cards';
import { SummaryEntry } from './summary-entry';
import { tierRarity } from './tile-rarity';

// A weapon slot as a picture card with the weapon's name, type and tier, its fitted mods under it.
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
    return mod === undefined ? [] : [{ socket, mod, modTier: build.modTier(slot, mod) }];
  });
  return (
    <>
      <SummaryEntry
        label={`${weaponSlotName(slot)}: ${weapon.name} ${weaponTierLabel(tier)}`}
        className="summary-weapon-card"
        popup={() => <WeaponCard catalog={catalog} build={build} slot={slot} />}
      >
        <img src={weaponIconUrl(weapon.id)} alt="" width="240" height="120" />
        <span className={`summary-weapon-name ${tierRarity(tier)}`}>{weapon.name}</span>
        <small className="summary-weapon-kind">
          {weaponClassLabel(weapon.class)} · {weaponKindLabel(weapon.kind)}
          {weapon.iconic && ' · Iconic'}
        </small>
        <small className="summary-weapon-tier">{weaponTierLabel(tier)}</small>
      </SummaryEntry>
      {fitted.length > 0 && (
        <ul className="summary-mods" aria-label={`Mods on ${weapon.name}`}>
          {fitted.map(({ socket, mod, modTier }) => (
            <li key={socket}>
              <SummaryEntry
                label={`${socketLabel(socket)}: ${mod.name}`}
                className="summary-item"
                popup={() => <ModDetails mod={mod} weaponTop={modTier} />}
              >
                <img src={modIconUrl(mod.id)} alt="" width="40" height="40" />
                <span className="summary-name">{mod.name}</span>
                <small>
                  {socketLabel(socket)}
                  {modTier !== null && ` · ${modTierLabel(modTier)}`}
                </small>
              </SummaryEntry>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// The weapons slot by slot as picture cards with their mods, then the quick access items.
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
  const items = quickAccessSlots.flatMap((slot) => {
    const equipped = build.quickItem(slot);
    return equipped === null ? [] : [{ slot, equipped }];
  });
  return (
    <div className="summary-loadout">
      <ul className="summary-weapons">
        {weaponSlots.map((slot) => (
          <li key={slot.id} className="summary-weapon">
            <h4>{weaponSlotName(slot)}</h4>
            <WeaponSummary catalog={catalog} build={build} slot={slot} />
          </li>
        ))}
      </ul>
      {items.length > 0 && (
        <ul className="summary-items">
          {items.map(({ slot, equipped }) => (
            <li key={slot.id}>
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
          ))}
        </ul>
      )}
      <button type="button" onClick={onEdit}>
        Edit inventory
      </button>
    </div>
  );
}

// The quickhacks in the cyberdeck's slots with their tier and RAM cost.
export function QuickhackSummary({
  build,
  onEdit,
}: {
  readonly build: BuildView;
  readonly onEdit: () => void;
}): JSX.Element {
  const slotted = Array.from({ length: build.quickhackSlots() }, (_, index) =>
    build.quickhack(index),
  ).flatMap((found, index) => (found === null ? [] : [{ index, found }]));
  return (
    <div className="summary-loadout">
      <p>{cyberdeckText(build.cyberdeck())}</p>
      {slotted.length > 0 && (
        <ul className="summary-items">
          {slotted.map(({ index, found }) => (
            <li key={index}>
              <SummaryEntry
                label={`${quickhackSlotName(index)}: ${found.quickhack.name} ${quickhackTierLabel(found.tier)}`}
                className="summary-item"
                popup={() => <QuickhackCard slotted={found} />}
              >
                <img src={quickhackIconUrl(found.quickhack.id)} alt="" width="40" height="40" />
                <span className="summary-name">
                  {found.quickhack.name} {quickhackTierLabel(found.tier)}
                </span>
                <small>
                  Slot {index + 1} · {found.ram} RAM
                </small>
              </SummaryEntry>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={onEdit}>
        Edit quickhacks
      </button>
    </div>
  );
}
