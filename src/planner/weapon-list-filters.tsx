import type { JSX } from 'react';
import type { Weapon } from '../catalog/inventory-catalog';
import { ARM_WEAPON, weaponClassLabel, weaponKindLabel } from './inventory-wording';
import { MultiSelect } from './multi-select';
import { SearchField } from './search-field';
import { offeredGunKinds, withGroups, type WeaponFilter } from './weapon-filter';
import { ARM_WEAPON_GROUP, weaponGroups } from './weapon-groups';

// The filters over a list of weapons: groups, gun types, Iconic and name. The groups are the wiki's:
// the ranged classes, then Blade, Blunt and Throwable, and the arm weapons in a list that has them.
// The type filter offers the kinds the chosen groups have and hides when that leaves no choice, as for
// melee groups alone.
export function WeaponListFilters({
  weapons,
  filter,
  withArmWeapons,
  onChange,
}: {
  readonly weapons: readonly Weapon[];
  readonly filter: WeaponFilter;
  readonly withArmWeapons: boolean;
  readonly onChange: (filter: WeaponFilter) => void;
}): JSX.Element {
  const groups = weaponGroups(weapons);
  const kinds = offeredGunKinds(weapons, filter.groups);
  return (
    <>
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
            options: [
              ...groups.melee.map((id) => ({ value: id, label: weaponKindLabel(id) })),
              ...(withArmWeapons ? [{ value: ARM_WEAPON_GROUP, label: ARM_WEAPON.slot }] : []),
            ],
          },
        ]}
        chosen={filter.groups}
        onChange={(next) => {
          onChange(withGroups(weapons, filter, next));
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
          chosen={filter.kinds}
          onChange={(next) => {
            onChange({ ...filter, kinds: next });
          }}
        />
      )}
      <label className="inv-check">
        <input
          type="checkbox"
          checked={filter.iconicOnly}
          onChange={(event) => {
            onChange({ ...filter, iconicOnly: event.target.checked });
          }}
        />
        Iconic only
      </label>
      <SearchField
        label="Search weapons"
        value={filter.query}
        onChange={(query) => {
          onChange({ ...filter, query });
        }}
      />
    </>
  );
}
