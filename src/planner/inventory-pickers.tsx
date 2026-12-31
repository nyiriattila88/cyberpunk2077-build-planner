import { useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware } from '../catalog/cyberware-catalog';
import type { QuickAccessSlot, Weapon, WeaponSlot } from '../catalog/inventory-catalog';
import type { ModSocketId } from '../data/inventory-slots';
import { cyberwareIconUrl, modIconUrl, quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { CyberwareDetails } from './cyberware-picker';
import { ICONIC } from './cyberware-wording';
import {
  modBlockReason,
  modIconicText,
  modTypeLabel,
  INSTALLED_CYBERWARE_NOTE,
  OTHER_SLOT,
  quickItemBlockReason,
  socketLabel,
  weaponBlockReason,
  weaponClassLabel,
  weaponIconicNote,
  weaponSlotName,
  weaponTierLabel,
} from './inventory-wording';
import { ListPicker, type PickerEntry } from './list-picker';
import { ModDetails } from './mod-details';
import { nameMatches } from './name-search';
import { WeaponCard } from './popup-cards';
import { QuickItemDetails } from './quick-item-details';
import { SearchField } from './search-field';
import { useWeaponComparison } from './use-weapon-comparison';
import { CompareBox, type EquipOffer } from './weapon-comparison-panel';
import {
  filterWeapons,
  NO_WEAPON_FILTER,
  openingWeaponChoice,
  withoutArmWeapons,
  type WeaponFilter,
} from './weapon-filter';
import { WeaponListFilters } from './weapon-list-filters';

type Change = (change: (draft: Build) => void) => void;

// Every weapon, narrowed by the filters over the list, with the reason beside each one the slot does
// not take: one a secondary refuses, or an iconic weapon another slot holds. A secondary's list opens
// filtered to the Power pistols and revolvers it takes. One click equips a weapon at its highest tier
// and goes back to the weapon, one click on the equipped weapon takes it out. With Compare on the list
// holds the arm weapons too, and a click marks a weapon for the panel under it, two at most. The marks
// are the picker's own state, never part of the address.
export function WeaponPicker({
  catalog,
  build,
  slot,
  onChange,
  onClose,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: WeaponSlot;
  readonly onChange: Change;
  readonly onClose: () => void;
}): JSX.Element {
  const { weapons } = catalog.inventory;
  const [filter, setFilter] = useState<WeaponFilter>(() => ({
    ...NO_WEAPON_FILTER,
    ...openingWeaponChoice(slot),
  }));
  const equipped = build.weapon(slot)?.weapon ?? null;
  const changeAndClose: Change = (change) => {
    onChange(change);
    onClose();
  };
  const offerWeapon = (weapon: Weapon): EquipOffer => {
    if (weapon === equipped) return { kind: 'equipped' };
    const block = build.weaponBlock(slot, weapon);
    if (block !== null) return { kind: 'refused', reason: weaponBlockReason(block, build) };
    return {
      kind: 'free',
      equip: () => {
        changeAndClose((draft) => {
          draft.equipWeapon(slot, weapon);
        });
      },
    };
  };
  const offerArmWeapon = (item: Cyberware): EquipOffer =>
    item === build.armWeapon()?.item
      ? { kind: 'equipped' }
      : { kind: 'refused', reason: OTHER_SLOT.armWeapon };
  const { comparing, setComparing, entries, panel } = useWeaponComparison({
    catalog,
    build,
    filter,
    held: equipped,
    offerWeapon,
    offerArmWeapon,
  });
  const weaponEntry = (weapon: Weapon): PickerEntry => {
    const offer = offerWeapon(weapon);
    return {
      key: weapon.id,
      name: weapon.name,
      picture: weaponIconUrl(weapon.id),
      note: weaponClassLabel(weapon.class),
      iconic: weaponIconicNote(weapon),
      reason: offer.kind === 'refused' ? offer.reason : null,
      current: offer.kind === 'equipped',
      // The top tier, the one equipping gives it, so the name has the colour the tile will have.
      details: <WeaponCard catalog={catalog} weapon={weapon} tier={weapon.tiers.max} />,
      onPick: () => {
        if (offer.kind === 'free') offer.equip();
        else if (offer.kind === 'equipped') {
          changeAndClose((draft) => {
            draft.unequipWeapon(slot);
          });
        }
      },
    };
  };
  const name = weaponSlotName(slot, build);
  return (
    <ListPicker
      id="inv-picker"
      label={`Weapons for ${name}`}
      title={name}
      shape="wide"
      details="beside"
      entries={comparing ? entries : filterWeapons(weapons, filter).map(weaponEntry)}
      onClose={onClose}
      panel={panel}
    >
      <div className="inv-filters">
        <WeaponListFilters
          weapons={weapons}
          filter={filter}
          withArmWeapons={comparing}
          onChange={setFilter}
        />
        <CompareBox
          checked={comparing}
          onChange={(on) => {
            setComparing(on);
            // The slot takes no arm weapon, so their group goes with the comparison.
            if (!on) setFilter(withoutArmWeapons(filter));
          }}
        />
      </div>
    </ListPicker>
  );
}

// The mods for one socket of the weapon: those of the socket's kind that the weapon accepts, with the
// reason beside one its tier is too low for. One click fits a mod and goes back to the weapon.
export function ModPicker({
  catalog,
  build,
  slot,
  socket,
  onChange,
  onClose,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: WeaponSlot;
  readonly socket: ModSocketId;
  readonly onChange: Change;
  readonly onClose: () => void;
}): JSX.Element {
  const [query, setQuery] = useState('');
  const fitted = build.weapon(slot)?.mods[socket] ?? null;
  const type = build.modSockets(slot).find((found) => found.id === socket)?.type ?? null;
  const entries = catalog.inventory.mods
    .filter((mod) => {
      const kind = build.modBlock(slot, socket, mod)?.kind;
      return kind !== 'wrong-socket' && kind !== 'wrong-weapon';
    })
    .filter((mod) => nameMatches(mod.name, query))
    .map((mod): PickerEntry => {
      const current = mod === fitted;
      const block = current ? null : build.modBlock(slot, socket, mod);
      return {
        key: mod.id,
        name: mod.name,
        picture: modIconUrl(mod.id),
        note: modIconicText(mod),
        reason: block === null ? null : modBlockReason(block, build),
        current,
        details: <ModDetails key={mod.id} mod={mod} />,
        onPick: () => {
          onChange((draft) => {
            if (current) draft.removeMod(slot, socket);
            else draft.fitMod(slot, socket, mod);
          });
          onClose();
        },
      };
    });
  const name = `${weaponSlotName(slot, build)}, ${socketLabel(socket)}`;
  return (
    <ListPicker
      id="inv-picker"
      label={`Mods for ${name}`}
      title={type === null ? name : `${name}: ${modTypeLabel(type)}`}
      shape="square"
      entries={entries}
      onClose={onClose}
    >
      <SearchField label="Search mods" value={query} onChange={setQuery} />
    </ListPicker>
  );
}

// The installed cyberware a quick access slot can hold, then the slot's items. One click puts a
// cyberware or an item in, an item at its highest tier, where it stays, and the list stays open.
// The cyberware the slot shows comes out on the Cyberware tab, not here.
export function QuickItemPicker({
  catalog,
  build,
  slot,
  onChange,
  onClose,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: QuickAccessSlot;
  readonly onChange: Change;
  readonly onClose: () => void;
}): JSX.Element {
  const equipped = build.quickItem(slot);
  const shown = build.quickSlotTaker(slot)?.item ?? null;
  const takers = build.quickSlotTakers(slot).map(({ item, tier }): PickerEntry => {
    const current = item === shown;
    return {
      key: `cyberware-${item.id}`,
      name: item.name,
      picture: cyberwareIconUrl(item.id),
      note: INSTALLED_CYBERWARE_NOTE,
      iconic: item.iconic === true ? ICONIC : null,
      reason: null,
      current,
      removable: false,
      details: <CyberwareDetails catalog={catalog} build={build} item={item} tier={tier} />,
      onPick: () => {
        if (current) return;
        onChange((draft) => {
          draft.chooseQuickSlotTaker(slot, item);
        });
      },
    };
  });
  const items = slot.items.map((item): PickerEntry => {
    const current = item === equipped?.item;
    const block = current ? null : build.quickItemBlock(slot, item);
    return {
      key: item.id,
      name: item.name,
      picture: quickItemIconUrl(item.id),
      // The top tier, the one equipping gives it.
      note: weaponTierLabel(item.tiers.max),
      reason: block === null ? null : quickItemBlockReason(block),
      current,
      details: (
        <>
          <h4>{item.name}</h4>
          <QuickItemDetails item={item} />
        </>
      ),
      onPick: () => {
        onChange((draft) => {
          if (current) draft.removeQuickItem(slot);
          else draft.equipQuickItem(slot, item);
        });
      },
    };
  });
  return (
    <ListPicker
      id="inv-picker"
      label={`Items for ${slot.name}`}
      title={slot.name}
      shape="square"
      entries={[...takers, ...items]}
      onClose={onClose}
    />
  );
}
