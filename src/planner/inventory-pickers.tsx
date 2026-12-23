import { useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { QuickAccessSlot, Weapon, WeaponSlot } from '../catalog/inventory-catalog';
import type { ModSocketId } from '../data/inventory-slots';
import type { GunKind } from '../data/weapons';
import { cyberwareIconUrl, modIconUrl, quickItemIconUrl, weaponIconUrl } from './asset-urls';
import { CyberwareDetails } from './cyberware-picker';
import {
  modBlockReason,
  modIconicText,
  modTypeLabel,
  INSTALLED_CYBERWARE_NOTE,
  quickItemBlockReason,
  socketLabel,
  weaponBlockReason,
  weaponClassLabel,
  weaponKindLabel,
  weaponSlotName,
  weaponTierLabel,
} from './inventory-wording';
import { ListPicker, type PickerEntry } from './list-picker';
import { ModDetails } from './mod-details';
import { MultiSelect } from './multi-select';
import { nameMatches } from './name-search';
import { WeaponCard } from './popup-cards';
import { QuickItemDetails } from './quick-item-details';
import { SearchField } from './search-field';
import { tierRarity } from './tile-rarity';
import { useComparison } from './use-comparison';
import { CompareBox, WeaponComparisonPanel, type ComparedWeapon } from './weapon-comparison-panel';
import { WeaponModFacts } from './weapon-facts';
import { filterWeapons, offeredGunKinds, openingWeaponChoice } from './weapon-filter';
import { weaponGroups, type WeaponGroup } from './weapon-groups';

type Change = (change: (draft: Build) => void) => void;

// Every weapon, filtered by groups, gun types, Iconic and name, with the reason beside each one the
// slot does not take: one a secondary refuses, or an iconic weapon another slot holds. The groups are
// the wiki's: the ranged classes, then Blade, Blunt and Throwable. The type filter offers the kinds
// the chosen groups have and hides when that leaves no choice, as for melee groups alone. A
// secondary's list opens filtered to the Power pistols and revolvers it takes. One click equips a
// weapon at its highest tier and goes back to the weapon, one click on the equipped weapon takes it
// out. With Compare on a click marks a weapon instead, two at most, and the panel under the list
// compares them. The marks are the picker's own state, never part of the address.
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
  const [chosenGroups, setChosenGroups] = useState<readonly WeaponGroup[]>(
    () => openingWeaponChoice(slot).groups,
  );
  const [chosenKinds, setChosenKinds] = useState<readonly GunKind[]>(
    () => openingWeaponChoice(slot).kinds,
  );
  const [iconicOnly, setIconicOnly] = useState(false);
  const [query, setQuery] = useState('');
  const groups = weaponGroups(weapons);
  const kinds = offeredGunKinds(weapons, chosenGroups);
  const equipped = build.weapon(slot)?.weapon ?? null;
  const { comparing, marked, setComparing, mark } = useComparison(equipped);
  const shown = filterWeapons(weapons, {
    groups: chosenGroups,
    kinds: chosenKinds,
    iconicOnly,
    query,
  });
  const equip = (weapon: Weapon): void => {
    onChange((draft) => {
      draft.equipWeapon(slot, weapon);
    });
    onClose();
  };
  const blocked = (weapon: Weapon): string | null => {
    const block = weapon === equipped ? null : build.weaponBlock(slot, weapon);
    return block === null ? null : weaponBlockReason(block, build);
  };
  const entries = shown.map((weapon): PickerEntry => ({
    key: weapon.id,
    name: weapon.name,
    picture: weaponIconUrl(weapon.id),
    note: weaponClassLabel(weapon.class),
    iconic: weapon.iconic,
    // Comparing puts nothing in, so it takes a weapon the slot cannot.
    reason: comparing ? null : blocked(weapon),
    current: comparing ? marked.includes(weapon) : weapon === equipped,
    // The top tier, the one equipping gives it, so the name has the colour the tile will have.
    details: <WeaponCard catalog={catalog} weapon={weapon} tier={weapon.tiers.max} />,
    onPick: () => {
      if (comparing) {
        mark(weapon);
      } else if (weapon === equipped) {
        onChange((draft) => {
          draft.unequipWeapon(slot);
        });
        onClose();
      } else {
        equip(weapon);
      }
    },
  }));
  const compared = (weapon: Weapon): ComparedWeapon => ({
    id: weapon.id,
    name: weapon.name,
    picture: weaponIconUrl(weapon.id),
    rarity: tierRarity(weapon.tiers.max),
    kind: [
      weaponClassLabel(weapon.class),
      weaponKindLabel(weapon.kind),
      ...(weapon.iconic ? ['Iconic'] : []),
    ].join(' · '),
    stats: weapon,
    facts: <WeaponModFacts weapon={weapon} />,
    equipped: weapon === equipped,
    blocked: blocked(weapon),
    onEquip: () => {
      equip(weapon);
    },
  });
  const name = weaponSlotName(slot, build);
  return (
    <ListPicker
      id="inv-picker"
      label={`Weapons for ${name}`}
      title={name}
      shape="wide"
      details="beside"
      entries={entries}
      onClose={onClose}
      panel={
        comparing ? (
          <WeaponComparisonPanel scale={weapons} marked={marked.map(compared)} />
        ) : undefined
      }
    >
      <div className="inv-filters">
        <MultiSelect
          label="Weapon class"
          allText="All classes"
          pluralText="classes"
          groups={[
            {
              label: 'Ranged',
              options: groups.ranged.map((id) => ({ value: id, label: weaponClassLabel(id) })),
            },
            {
              label: 'Melee',
              options: groups.melee.map((id) => ({ value: id, label: weaponKindLabel(id) })),
            },
          ]}
          chosen={chosenGroups}
          onChange={(next) => {
            // A type the new classes do not have would hide every gun of theirs.
            const offered = offeredGunKinds(weapons, next);
            setChosenGroups(next);
            setChosenKinds((current) => current.filter((kind) => offered.includes(kind)));
          }}
        />
        {kinds.length > 1 && (
          <MultiSelect
            label="Weapon type"
            allText="All types"
            pluralText="types"
            groups={[
              {
                label: null,
                options: kinds.map((id) => ({ value: id, label: weaponKindLabel(id) })),
              },
            ]}
            chosen={chosenKinds}
            onChange={setChosenKinds}
          />
        )}
        <label className="inv-check">
          <input
            type="checkbox"
            checked={iconicOnly}
            onChange={(event) => {
              setIconicOnly(event.target.checked);
            }}
          />
          Iconic only
        </label>
        <SearchField label="Search weapons" value={query} onChange={setQuery} />
        <CompareBox checked={comparing} onChange={setComparing} />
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
      iconic: item.iconic === true,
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
