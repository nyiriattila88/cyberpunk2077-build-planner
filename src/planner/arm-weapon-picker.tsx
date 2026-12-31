import { useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot } from '../catalog/cyberware-catalog';
import type { Weapon } from '../catalog/inventory-catalog';
import { ArmWeaponDescription } from './arm-weapon';
import { cyberwareIconUrl } from './asset-urls';
import { blockReason, ICONIC } from './cyberware-wording';
import { ARM_WEAPON, capacityNote, OTHER_SLOT } from './inventory-wording';
import { ListPicker, type PickerEntry } from './list-picker';
import { useWeaponComparison } from './use-weapon-comparison';
import { CompareBox, type EquipOffer } from './weapon-comparison-panel';
import { NO_WEAPON_FILTER } from './weapon-filter';
import { WeaponListFilters } from './weapon-list-filters';

// Every arm weapon, greyed with the reason the build cannot install it, worded as on the Cyberware
// tab. One click installs one in place of what the arms hold, one click on the installed one takes it
// out, and either goes back to the detail. With Compare on the list holds the weapons of the wheel too,
// with their filters, and a click marks one for the panel under it.
export function ArmWeaponPicker({
  catalog,
  build,
  slot,
  onChange,
  onClose,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: CyberwareSlot;
  readonly onChange: (change: (draft: Build) => void) => void;
  readonly onClose: () => void;
}): JSX.Element {
  const [filter, setFilter] = useState(NO_WEAPON_FILTER);
  const { weapons, weaponSlots } = catalog.inventory;
  const armed = build.armWeapon()?.item ?? null;
  const changeAndClose = (change: (draft: Build) => void): void => {
    onChange(change);
    onClose();
  };
  const offerArmWeapon = (item: Cyberware): EquipOffer => {
    if (item === armed) return { kind: 'equipped' };
    const block = build.installBlock(slot, item);
    if (block !== null) return { kind: 'refused', reason: blockReason(catalog, block) };
    return {
      kind: 'free',
      equip: () => {
        changeAndClose((draft) => {
          draft.install(slot, item);
        });
      },
    };
  };
  const offerWeapon = (weapon: Weapon): EquipOffer =>
    weaponSlots.some((other) => build.weapon(other)?.weapon === weapon)
      ? { kind: 'equipped' }
      : { kind: 'refused', reason: OTHER_SLOT.weapon };
  const { comparing, setComparing, entries, panel } = useWeaponComparison({
    catalog,
    build,
    filter,
    held: armed,
    offerWeapon,
    offerArmWeapon,
  });
  const armEntry = (item: Cyberware): PickerEntry => {
    const offer = offerArmWeapon(item);
    return {
      key: item.id,
      name: item.name,
      picture: cyberwareIconUrl(item.id),
      note: capacityNote(build.cyberwareCost(item)),
      iconic: item.iconic === true ? ICONIC : null,
      reason: offer.kind === 'refused' ? offer.reason : null,
      current: offer.kind === 'equipped',
      details: (
        <ArmWeaponDescription
          catalog={catalog}
          build={build}
          item={item}
          tier={build.installTier(item)}
        />
      ),
      onPick: () => {
        if (offer.kind === 'free') offer.equip();
        else if (offer.kind === 'equipped') {
          changeAndClose((draft) => {
            draft.remove(slot);
          });
        }
      },
    };
  };
  return (
    <ListPicker
      id="inv-picker"
      label={ARM_WEAPON.picker}
      title={ARM_WEAPON.slot}
      // The comparison lists the weapons' wide pictures, and takes the details' place under the list,
      // so they move onto a card.
      shape={comparing ? 'wide' : 'square'}
      details={comparing ? 'beside' : 'under'}
      entries={comparing ? entries : catalog.cyberware.armWeapons.map(armEntry)}
      onClose={onClose}
      panel={panel}
    >
      <div className="inv-filters">
        {comparing && (
          <WeaponListFilters
            weapons={weapons}
            filter={filter}
            withArmWeapons
            onChange={setFilter}
          />
        )}
        <CompareBox checked={comparing} onChange={setComparing} />
      </div>
    </ListPicker>
  );
}
