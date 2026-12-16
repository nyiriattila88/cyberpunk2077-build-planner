import { useEffect, useRef, useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { QuickAccessSlot, WeaponSlot } from '../catalog/inventory-catalog';
import type { ModSocketId } from '../data/inventory-slots';
import { cyberwareIconUrl, quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { CyberwareDetails } from './cyberware-picker';
import { ModPicker, QuickItemPicker, WeaponPicker } from './inventory-pickers';
import { EquippedWeaponCard, QuickItemCard } from './popup-cards';
import { PICK_WEAPON_ID, quickTileId, socketTileId, weaponTileId } from './inventory-ids';
import {
  quickTakerLabel,
  SECOND_HAND,
  weaponBlockReason,
  weaponSlotName,
  weaponTierLabel,
} from './inventory-wording';
import { SlotTile, type TileContent } from './slot-tile';
import { tierRarity } from './tile-rarity';
import { WeaponDetail } from './weapon-detail';

type InventoryTabProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
};

type Change = InventoryTabProps['onChange'];

// What the open list picks for: a weapon or a mod of the selected slot, or a quick access item.
type Picking =
  | { readonly kind: 'weapon' }
  | { readonly kind: 'mod'; readonly socket: ModSocketId }
  | { readonly kind: 'quick'; readonly slot: QuickAccessSlot };

const pickerOpener = (picking: Picking, slot: WeaponSlot): string => {
  switch (picking.kind) {
    case 'weapon':
      return weaponTileId(slot.id);
    case 'mod':
      return socketTileId(picking.socket);
    case 'quick':
      return quickTileId(picking.slot.id);
  }
};

// A slot of the wheel and its second hand, which the game fills only for dual wielding.
const hands = (slot: WeaponSlot): readonly WeaponSlot[] =>
  slot.second === null ? [slot] : [slot, slot.second];

// A weapon slot or second hand. A closed second hand is a locked tile with the reason beside it.
function WeaponSlotCard({
  catalog,
  build,
  slot,
  selected,
  onSelect,
  onChange,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: WeaponSlot;
  readonly selected: boolean;
  readonly onSelect: () => void;
  readonly onChange: Change;
}): JSX.Element {
  const equipped = build.weapon(slot);
  const lock = build.secondHandLock(slot);
  const reason = lock === null ? null : weaponBlockReason(lock);
  const name = weaponSlotName(slot);
  let content: TileContent;
  let label: string;
  if (reason !== null) {
    content = { kind: 'locked' };
    label = `${name}: ${reason}`;
  } else if (equipped === null) {
    content = { kind: 'empty' };
    label = `${name}: empty`;
  } else {
    content = {
      kind: 'filled',
      picture: weaponIconUrl(equipped.weapon.id),
      rarity: tierRarity(equipped.tier),
      badge: '',
      iconic: equipped.weapon.iconic,
    };
    label = `${name}: ${equipped.weapon.name}`;
  }
  const mods = equipped === null ? 0 : Object.keys(equipped.mods).length;
  return (
    <div className={slot.main === null ? 'inv-weapon' : 'inv-weapon second'}>
      <SlotTile
        id={weaponTileId(slot.id)}
        label={label}
        content={content}
        selected={selected}
        controls="inv-middle"
        popup={
          equipped === null
            ? undefined
            : () => <EquippedWeaponCard catalog={catalog} build={build} slot={slot} />
        }
        onOpen={onSelect}
        remove={
          equipped === null
            ? undefined
            : {
                label: `Remove ${equipped.weapon.name} from ${name}`,
                run: () => {
                  onChange((draft) => {
                    draft.unequipWeapon(slot);
                  });
                },
              }
        }
      />
      <span className="inv-weapon-caption" aria-hidden="true">
        <span className="inv-weapon-slot">{slot.main === null ? name : SECOND_HAND}</span>
        {reason === null ? (
          <span className="inv-weapon-name">{equipped?.weapon.name ?? 'Empty'}</span>
        ) : (
          <span className="inv-weapon-reason">{reason}</span>
        )}
        {mods > 0 && <small>{`${mods} ${mods === 1 ? 'mod' : 'mods'}`}</small>}
      </span>
    </div>
  );
}

// A quick access slot shows its item, or the installed cyberware it holds in place of one, as the game
// does. The cyberware is removed on the Cyberware tab, so its tile offers no remove button.
function QuickSlotTile({
  catalog,
  build,
  slot,
  selected,
  onOpen,
  onChange,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: QuickAccessSlot;
  readonly selected: boolean;
  readonly onOpen: () => void;
  readonly onChange: Change;
}): JSX.Element {
  const equipped = build.quickItem(slot);
  const taker = build.quickSlotTaker(slot);
  let content: TileContent;
  let label: string;
  let caption: string;
  let popup: (() => JSX.Element) | undefined;
  if (taker !== null) {
    caption = taker.item.name;
    content = {
      kind: 'filled',
      picture: cyberwareIconUrl(taker.item.id),
      rarity: tierRarity(taker.tier),
      badge: '',
      iconic: taker.item.iconic === true,
    };
    label = quickTakerLabel(slot, taker.item);
    popup = () => (
      <CyberwareDetails catalog={catalog} build={build} item={taker.item} tier={taker.tier} />
    );
  } else if (equipped === null) {
    caption = 'Empty';
    content = { kind: 'empty' };
    label = `${slot.name}: empty`;
  } else {
    caption = equipped.item.name;
    content = {
      kind: 'filled',
      picture: quickItemIconUrl(equipped.item.id),
      rarity: tierRarity(equipped.tier),
      badge: weaponTierLabel(equipped.tier),
    };
    label = `${slot.name}: ${equipped.item.name} ${weaponTierLabel(equipped.tier)}`;
    popup = () => <QuickItemCard equipped={equipped} />;
  }
  return (
    <li className="inv-quick">
      <SlotTile
        id={quickTileId(slot.id)}
        label={label}
        content={content}
        selected={selected}
        controls={selected ? 'inv-picker' : undefined}
        popup={popup}
        onOpen={onOpen}
        remove={
          equipped === null
            ? undefined
            : {
                label: `Remove ${equipped.item.name} from ${slot.name}`,
                run: () => {
                  onChange((draft) => {
                    draft.removeQuickItem(slot);
                  });
                },
              }
        }
      />
      <span className="inv-quick-caption" aria-hidden="true">
        <span className="inv-weapon-slot">{slot.name}</span>
        <span>{caption}</span>
      </span>
    </li>
  );
}

// The game's weapons screen: the weapon slots and quick access on the left, the selected weapon with
// its tier and mod sockets beside them, and the list picker in its place while something is picked.
export function InventoryTab({ catalog, build, onChange }: InventoryTabProps): JSX.Element {
  const { weaponSlots, quickAccessSlots } = catalog.inventory;
  const [selected, setSelected] = useState<WeaponSlot>(() =>
    catalog.inventory.weaponSlot('weapon-1'),
  );
  const [picking, setPicking] = useState<Picking | null>(null);
  // The control to focus once the picker has closed and the detail is back.
  const returnFocus = useRef<string | null>(null);

  useEffect(() => {
    if (picking !== null || returnFocus.current === null) return;
    document.getElementById(returnFocus.current)?.focus();
    returnFocus.current = null;
  }, [picking]);

  const close = (): void => {
    if (picking === null) return;
    // The weapon picker of a filled slot opens from the detail's Change weapon button.
    returnFocus.current =
      picking.kind === 'weapon' && build.weapon(selected) !== null
        ? PICK_WEAPON_ID
        : pickerOpener(picking, selected);
    setPicking(null);
  };

  const empty =
    weaponSlots.every((slot) => build.weapon(slot) === null) &&
    quickAccessSlots.every((slot) => build.quickItem(slot) === null);

  return (
    <div
      className="inventory"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      <div className="inv-board">
        <div className="inv-left">
          <section className="inv-group" aria-label="Weapons">
            <h3 className="inv-head">Weapons</h3>
            <ul className="inv-weapons">
              {weaponSlots.map((slot) => (
                <li key={slot.id} className="inv-weapon-hands">
                  {hands(slot).map((hand) => (
                    <WeaponSlotCard
                      key={hand.id}
                      catalog={catalog}
                      build={build}
                      slot={hand}
                      selected={hand === selected && picking?.kind !== 'quick'}
                      onSelect={() => {
                        setSelected(hand);
                        setPicking(build.weapon(hand) === null ? { kind: 'weapon' } : null);
                      }}
                      onChange={onChange}
                    />
                  ))}
                </li>
              ))}
            </ul>
          </section>
          <section className="inv-group" aria-label="Quick access">
            <h3 className="inv-head">Quick access</h3>
            <ul className="inv-quicks">
              {quickAccessSlots.map((slot) => (
                <QuickSlotTile
                  key={slot.id}
                  catalog={catalog}
                  build={build}
                  slot={slot}
                  selected={picking?.kind === 'quick' && picking.slot === slot}
                  onOpen={() => {
                    setPicking(
                      picking?.kind === 'quick' && picking.slot === slot
                        ? null
                        : { kind: 'quick', slot },
                    );
                  }}
                  onChange={onChange}
                />
              ))}
            </ul>
          </section>
        </div>
        <div id="inv-middle" className="inv-middle">
          {picking === null && (
            <WeaponDetail
              build={build}
              slot={selected}
              weapons={catalog.inventory.weapons}
              onChange={onChange}
              onPickWeapon={() => {
                setPicking({ kind: 'weapon' });
              }}
              onPickMod={(socket) => {
                setPicking({ kind: 'mod', socket });
              }}
            />
          )}
          {picking?.kind === 'weapon' && (
            <WeaponPicker
              key={selected.id}
              catalog={catalog}
              build={build}
              slot={selected}
              onChange={onChange}
              onClose={close}
            />
          )}
          {picking?.kind === 'mod' && (
            <ModPicker
              key={`${selected.id}-${picking.socket}`}
              catalog={catalog}
              build={build}
              slot={selected}
              socket={picking.socket}
              onChange={onChange}
              onClose={close}
            />
          )}
          {picking?.kind === 'quick' && (
            <QuickItemPicker
              key={picking.slot.id}
              catalog={catalog}
              build={build}
              slot={picking.slot}
              onChange={onChange}
              onClose={close}
            />
          )}
        </div>
      </div>
      <div className="cw-foot">
        <button
          type="button"
          disabled={empty}
          onClick={() => {
            setPicking(null);
            onChange((draft) => {
              draft.removeAllWeaponsAndItems();
            });
          }}
        >
          Remove all weapons and items
        </button>
      </div>
    </div>
  );
}
