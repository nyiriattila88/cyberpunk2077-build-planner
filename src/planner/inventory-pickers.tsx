import { useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { QuickAccessSlot, Weapon, WeaponSlot } from '../catalog/inventory-catalog';
import type { ModSocketId } from '../data/inventory-slots';
import { GUN_KINDS, type GunKind } from '../data/weapons';
import { modIconUrl, quickItemIconUrl, weaponIconUrl } from './asset-urls';
import {
  modBlockReason,
  modTiersText,
  modTypeLabel,
  quickItemBlockReason,
  socketLabel,
  weaponClassLabel,
  weaponKindLabel,
  weaponSlotName,
  weaponTierLabel,
  weaponTierRange,
} from './inventory-wording';
import { ListPicker, type PickerEntry } from './list-picker';
import { ModDetails } from './mod-details';
import { TierChips } from './tier-chips';
import { WeaponFacts, WeaponStats } from './weapon-facts';
import { weaponGroupOf, weaponGroups, type WeaponGroup } from './weapon-groups';

type Change = (change: (draft: Build) => void) => void;

type IconicFilter = 'all' | 'iconic' | 'regular';

const matches = (name: string, query: string): boolean =>
  name.toLowerCase().includes(query.trim().toLowerCase());

function SearchField({
  label,
  value,
  onChange,
}: {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
}): JSX.Element {
  return (
    <input
      type="search"
      className="cw-search"
      placeholder="Search"
      aria-label={label}
      value={value}
      onChange={(event) => {
        onChange(event.target.value);
      }}
    />
  );
}

function WeaponDetails({ weapon }: { readonly weapon: Weapon }): JSX.Element {
  return (
    <>
      <h4>{weapon.name}</h4>
      <p>
        {weaponClassLabel(weapon.class)} · {weaponKindLabel(weapon.kind)}
        {weapon.iconic && ' · Iconic'}
        {weapon.manufacturer !== null && ` · ${weapon.manufacturer}`} ·{' '}
        {weaponTierRange(weapon.tiers)}
      </p>
      <WeaponStats weapon={weapon} />
      <WeaponFacts weapon={weapon} />
    </>
  );
}

// Every weapon, filtered by group, gun type, Iconic and name. The groups are the wiki's: the ranged
// classes, then Blade, Blunt and Throwable. The type filter offers the kinds the chosen group has and
// hides when that leaves no choice, as for a melee group. One click equips a weapon at its highest
// tier and goes back to the weapon, one click on the equipped weapon takes it out.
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
  const [group, setGroup] = useState<WeaponGroup | 'all'>('all');
  const [chosenKind, setChosenKind] = useState<GunKind | 'all'>('all');
  const [iconic, setIconic] = useState<IconicFilter>('all');
  const [query, setQuery] = useState('');
  const groups = weaponGroups(weapons);
  const inGroup = weapons.filter((weapon) => group === 'all' || weaponGroupOf(weapon) === group);
  const kinds = GUN_KINDS.filter((kind) => inGroup.some((weapon) => weapon.kind === kind));
  const kind = chosenKind !== 'all' && kinds.includes(chosenKind) ? chosenKind : 'all';
  const equipped = build.weapon(slot)?.weapon ?? null;
  const entries = inGroup
    .filter((weapon) => kind === 'all' || weapon.kind === kind)
    .filter((weapon) => iconic === 'all' || weapon.iconic === (iconic === 'iconic'))
    .filter((weapon) => matches(weapon.name, query))
    .map((weapon): PickerEntry => ({
      key: weapon.id,
      name: weapon.name,
      picture: weaponIconUrl(weapon.id),
      note: weapon.iconic ? 'Iconic' : weaponClassLabel(weapon.class),
      reason: null,
      current: weapon === equipped,
      details: <WeaponDetails weapon={weapon} />,
      onPick: () => {
        onChange((draft) => {
          if (weapon === equipped) draft.unequipWeapon(slot);
          else draft.equipWeapon(slot, weapon);
        });
        onClose();
      },
    }));
  const name = weaponSlotName(slot);
  return (
    <ListPicker
      id="inv-picker"
      label={`Weapons for ${name}`}
      title={name}
      shape="wide"
      entries={entries}
      onClose={onClose}
    >
      <div className="inv-filters">
        <select
          className="inv-class"
          aria-label="Weapon class"
          value={group}
          onChange={(event) => {
            setGroup(event.target.value as WeaponGroup | 'all');
          }}
        >
          <option value="all">All classes</option>
          <optgroup label="Ranged">
            {groups.ranged.map((id) => (
              <option key={id} value={id}>
                {weaponClassLabel(id)}
              </option>
            ))}
          </optgroup>
          <optgroup label="Melee">
            {groups.melee.map((id) => (
              <option key={id} value={id}>
                {weaponKindLabel(id)}
              </option>
            ))}
          </optgroup>
        </select>
        {kinds.length > 1 && (
          <select
            className="inv-class"
            aria-label="Weapon type"
            value={kind}
            onChange={(event) => {
              setChosenKind(event.target.value as GunKind | 'all');
            }}
          >
            <option value="all">All types</option>
            {kinds.map((id) => (
              <option key={id} value={id}>
                {weaponKindLabel(id)}
              </option>
            ))}
          </select>
        )}
        <select
          className="inv-class"
          aria-label="Iconic"
          value={iconic}
          onChange={(event) => {
            setIconic(event.target.value as IconicFilter);
          }}
        >
          <option value="all">Iconic or not</option>
          <option value="iconic">Iconic only</option>
          <option value="regular">Not iconic</option>
        </select>
        <SearchField label="Search weapons" value={query} onChange={setQuery} />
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
    .filter((mod) => matches(mod.name, query))
    .map((mod): PickerEntry => {
      const current = mod === fitted;
      const block = current ? null : build.modBlock(slot, socket, mod);
      return {
        key: mod.id,
        name: mod.name,
        picture: modIconUrl(mod.id),
        note: modTiersText(mod),
        reason: block === null ? null : modBlockReason(block),
        current,
        details: <ModDetails key={mod.id} mod={mod} weaponTop={build.modTier(slot, mod)} />,
        onPick: () => {
          onChange((draft) => {
            if (current) draft.removeMod(slot, socket);
            else draft.fitMod(slot, socket, mod);
          });
          onClose();
        },
      };
    });
  const name = `${weaponSlotName(slot)}, ${socketLabel(socket)}`;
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

// The items of a quick access slot, with the equipped item's tier chips. One click equips an item at
// its highest tier and the list stays open for its tier.
export function QuickItemPicker({
  build,
  slot,
  onChange,
  onClose,
}: {
  readonly build: BuildView;
  readonly slot: QuickAccessSlot;
  readonly onChange: Change;
  readonly onClose: () => void;
}): JSX.Element {
  const equipped = build.quickItem(slot);
  const entries = slot.items.map((item): PickerEntry => {
    const current = item === equipped?.item;
    const block = current ? null : build.quickItemBlock(slot, item);
    return {
      key: item.id,
      name: item.name,
      picture: quickItemIconUrl(item.id),
      note: weaponTierRange(item.tiers),
      reason: block === null ? null : quickItemBlockReason(block),
      current,
      details: (
        <>
          <h4>{item.name}</h4>
          <p>{item.effect}</p>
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
      entries={entries}
      onClose={onClose}
    >
      {equipped !== null && (
        <TierChips
          name={equipped.item.name}
          tiers={equipped.item.tierList}
          current={equipped.tier}
          label={weaponTierLabel}
          canSet={(tier) => build.canSetQuickItemTier(slot, tier)}
          onSet={(tier) => {
            onChange((draft) => {
              draft.setQuickItemTier(slot, tier);
            });
          }}
        />
      )}
    </ListPicker>
  );
}
