import { useEffect, useRef, useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { CyberwareSlot } from '../catalog/cyberware-catalog';
import type { QuickAccessSlot, WeaponSlot } from '../catalog/inventory-catalog';
import type { ModSocketId } from '../data/inventory-slots';
import { ArmQuickhackPicker } from './arm-quickhack';
import { ArmWeaponCard, ArmWeaponDetail } from './arm-weapon';
import { ArmWeaponPicker } from './arm-weapon-picker';
import { quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { CyberwareDetails } from './cyberware-picker';
import { cyberwareTile } from './cyberware-tile';
import { ModPicker, QuickItemPicker, WeaponPicker } from './inventory-pickers';
import { EquippedWeaponCard, QuickItemCard } from './popup-cards';
import {
  ARM_QUICKHACK_TILE_ID,
  ARM_WEAPON_TILE_ID,
  PICK_WEAPON_ID,
  quickTileId,
  socketTileId,
  weaponTileId,
} from './inventory-ids';
import {
  isPrimaryWeapon,
  PRIMARY_WEAPON,
  quickTakerLabel,
  SECONDARY_WEAPON,
  weaponBlockReason,
  weaponSlotName,
  weaponTierLabel,
  wheelSlotName,
} from './inventory-wording';
import { revealIfBelowScreen } from './reveal-below-screen';
import { useSlotMove } from './slot-move';
import { SlotTile, type TileContent, type TileDrag } from './slot-tile';
import { tierRarity } from './tile-rarity';
import { WeaponDetail } from './weapon-detail';
import { barScale } from './weapon-stats';

type InventoryTabProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
};

type Change = InventoryTabProps['onChange'];

// The place whose detail shows beside the slots: a weapon slot, or the arm weapon slot that the weapon
// wheel shows as a fourth weapon.
type Place =
  | { readonly kind: 'weapon'; readonly slot: WeaponSlot }
  | { readonly kind: 'arm'; readonly slot: CyberwareSlot };

// What the open list picks for: a weapon or a mod of the selected slot, an arm weapon or its
// quickhack, or a quick access item.
type Picking =
  | { readonly kind: 'weapon' }
  | { readonly kind: 'mod'; readonly socket: ModSocketId }
  | { readonly kind: 'arm' }
  | { readonly kind: 'arm-quickhack' }
  | { readonly kind: 'quick'; readonly slot: QuickAccessSlot };

// The control that takes the focus back once the list closes. A filled place's list opens from the
// detail's change button, an empty one's from its tile.
const pickerOpener = (picking: Picking, place: Place, build: BuildView): string => {
  switch (picking.kind) {
    case 'weapon':
    case 'arm':
      if (place.kind === 'arm') {
        return build.armWeapon() === null ? ARM_WEAPON_TILE_ID : PICK_WEAPON_ID;
      }
      return build.weapon(place.slot) === null ? weaponTileId(place.slot.id) : PICK_WEAPON_ID;
    case 'mod':
      return socketTileId(picking.socket);
    case 'arm-quickhack':
      return ARM_QUICKHACK_TILE_ID;
    case 'quick':
      return quickTileId(picking.slot.id);
  }
};

// A slot of the wheel and its secondary weapon, which the game fills only for dual wielding.
const hands = (slot: WeaponSlot): readonly WeaponSlot[] =>
  slot.second === null ? [slot] : [slot, slot.second];

// A weapon slot or its secondary weapon. A closed secondary is a locked tile with the reason beside
// it, and while the secondary holds a weapon the slot's own reads as the primary.
function WeaponSlotCard({
  catalog,
  build,
  slot,
  selected,
  drag,
  onSelect,
  onChange,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: WeaponSlot;
  readonly selected: boolean;
  readonly drag: TileDrag;
  readonly onSelect: () => void;
  readonly onChange: Change;
}): JSX.Element {
  const equipped = build.weapon(slot);
  const lock = build.secondHandLock(slot);
  const reason = lock === null ? null : weaponBlockReason(lock, build);
  const name = weaponSlotName(slot, build);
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
        drag={drag}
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
        <span className="inv-weapon-slot">
          {slot.main === null ? wheelSlotName(slot) : SECONDARY_WEAPON}
        </span>
        {isPrimaryWeapon(slot, build) && <span className="inv-weapon-slot">{PRIMARY_WEAPON}</span>}
        {reason === null ? (
          <span className="inv-weapon-name">{equipped?.weapon.name ?? 'Empty'}</span>
        ) : (
          <span className="inv-weapon-reason">{reason}</span>
        )}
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
    content = cyberwareTile(taker);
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
  const { armWeaponSlot } = catalog.cyberware;
  const [place, setPlace] = useState<Place>(() => ({
    kind: 'weapon',
    slot: catalog.inventory.weaponSlot('weapon-1'),
  }));
  const [picking, setPicking] = useState<Picking | null>(null);
  // The control to focus once the picker has closed and the detail is back.
  const returnFocus = useRef<string | null>(null);
  const middle = useRef<HTMLDivElement>(null);
  // Set by a tap on a tile, so the panel the tap fills comes into sight once it has rendered, and not
  // when the tab opens or a picker closes.
  const reveal = useRef(false);

  useEffect(() => {
    if (picking !== null || returnFocus.current === null) return;
    document.getElementById(returnFocus.current)?.focus();
    returnFocus.current = null;
  }, [picking]);

  useEffect(() => {
    if (!reveal.current || middle.current === null) return;
    reveal.current = false;
    revealIfBelowScreen(middle.current, window.innerHeight);
  }, [place, picking]);

  const close = (): void => {
    if (picking === null) return;
    returnFocus.current = pickerOpener(picking, place, build);
    setPicking(null);
  };

  // A weapon dragged to another slot swaps with what that slot holds, and its detail opens there.
  const drag = useSlotMove<WeaponSlot>({
    canMove: (from, to) => build.canMoveWeapon(from, to),
    move: (from, to) => {
      onChange((draft) => {
        draft.moveWeapon(from, to);
      });
      setPlace({ kind: 'weapon', slot: to });
      setPicking(null);
    },
  });

  // The quickhack list closes by itself once the slot it picks for is gone, with its Monowire.
  const pickingArmQuickhack =
    picking?.kind === 'arm-quickhack' && build.armQuickhackLock() === null;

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
                      drag={drag(hand, build.weapon(hand) !== null)}
                      selected={
                        place.kind === 'weapon' && place.slot === hand && picking?.kind !== 'quick'
                      }
                      onSelect={() => {
                        reveal.current = true;
                        setPlace({ kind: 'weapon', slot: hand });
                        setPicking(build.weapon(hand) === null ? { kind: 'weapon' } : null);
                      }}
                      onChange={onChange}
                    />
                  ))}
                </li>
              ))}
              {armWeaponSlot !== null && (
                <li>
                  <ArmWeaponCard
                    catalog={catalog}
                    build={build}
                    slot={armWeaponSlot}
                    selected={place.kind === 'arm' && picking?.kind !== 'quick'}
                    onOpen={() => {
                      reveal.current = true;
                      setPlace({ kind: 'arm', slot: armWeaponSlot });
                      setPicking(build.armWeapon() === null ? { kind: 'arm' } : null);
                    }}
                    onChange={onChange}
                  />
                </li>
              )}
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
                    const open = !(picking?.kind === 'quick' && picking.slot === slot);
                    reveal.current = open;
                    setPicking(open ? { kind: 'quick', slot } : null);
                  }}
                  onChange={onChange}
                />
              ))}
            </ul>
          </section>
        </div>
        <div id="inv-middle" ref={middle} className="inv-middle">
          {place.kind === 'arm' &&
            (picking === null || (picking.kind === 'arm-quickhack' && !pickingArmQuickhack)) && (
              <ArmWeaponDetail
                catalog={catalog}
                build={build}
                onPick={() => {
                  setPicking({ kind: 'arm' });
                }}
                onPickQuickhack={() => {
                  setPicking({ kind: 'arm-quickhack' });
                }}
                onChange={onChange}
              />
            )}
          {place.kind === 'arm' && pickingArmQuickhack && (
            <ArmQuickhackPicker
              catalog={catalog}
              build={build}
              onChange={onChange}
              onClose={close}
            />
          )}
          {place.kind === 'arm' && picking?.kind === 'arm' && (
            <ArmWeaponPicker
              catalog={catalog}
              build={build}
              slot={place.slot}
              onChange={onChange}
              onClose={close}
            />
          )}
          {place.kind === 'weapon' && picking === null && (
            <WeaponDetail
              build={build}
              slot={place.slot}
              weapons={barScale(catalog)}
              mods={catalog.inventory.mods}
              onChange={onChange}
              onPickWeapon={() => {
                setPicking({ kind: 'weapon' });
              }}
              onPickMod={(socket) => {
                setPicking({ kind: 'mod', socket });
              }}
            />
          )}
          {place.kind === 'weapon' && picking?.kind === 'weapon' && (
            <WeaponPicker
              key={place.slot.id}
              catalog={catalog}
              build={build}
              slot={place.slot}
              onChange={onChange}
              onClose={close}
            />
          )}
          {place.kind === 'weapon' && picking?.kind === 'mod' && (
            <ModPicker
              key={`${place.slot.id}-${picking.socket}`}
              catalog={catalog}
              build={build}
              slot={place.slot}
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
