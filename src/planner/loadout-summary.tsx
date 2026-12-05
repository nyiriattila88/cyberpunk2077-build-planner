import type { JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import { MOD_SOCKETS } from '../data/inventory-slots';
import { quickhackIconUrl, quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { cyberdeckText, quickhackTierLabel } from './cyberdeck-wording';
import { socketLabel, weaponSlotName, weaponTierLabel } from './inventory-wording';

// The weapons slot by slot with their tier and mods, then the quick access items.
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
  const weapons = weaponSlots.flatMap((slot) => {
    const equipped = build.weapon(slot);
    return equipped === null ? [] : [{ slot, equipped }];
  });
  const items = quickAccessSlots.flatMap((slot) => {
    const equipped = build.quickItem(slot);
    return equipped === null ? [] : [{ slot, equipped }];
  });
  return (
    <div className="summary-loadout">
      {weapons.length === 0 && items.length === 0 ? (
        <p className="hint">No weapons or quick access items.</p>
      ) : (
        <ul>
          {weapons.map(({ slot, equipped }) => {
            const mods = MOD_SOCKETS.flatMap((socket) => {
              const mod = equipped.mods[socket];
              return mod === undefined ? [] : [`${socketLabel(socket)}: ${mod.name}`];
            });
            return (
              <li key={slot.id} className="summary-weapon">
                <img src={weaponIconUrl(equipped.weapon.id)} alt="" width="80" height="40" />
                <span className="summary-name">
                  {equipped.weapon.name} {weaponTierLabel(equipped.tier)}
                </span>
                <small>
                  {weaponSlotName(slot)}
                  {mods.length > 0 && ` · ${mods.join(', ')}`}
                </small>
              </li>
            );
          })}
          {items.map(({ slot, equipped }) => (
            <li key={slot.id}>
              <img src={quickItemIconUrl(equipped.item.id)} alt="" width="40" height="40" />
              <span className="summary-name">
                {equipped.item.name} {weaponTierLabel(equipped.tier)}
              </span>
              <small>{slot.name}</small>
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
        <ul>
          {slotted.map(({ index, found }) => (
            <li key={index}>
              <img src={quickhackIconUrl(found.quickhack.id)} alt="" width="40" height="40" />
              <span className="summary-name">
                {found.quickhack.name} {quickhackTierLabel(found.tier)}
              </span>
              <small>
                Slot {index + 1} · {found.ram} RAM
              </small>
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
