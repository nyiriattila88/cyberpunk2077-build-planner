import type { JSX } from 'react';
import type { Build, BuildView, InstalledCyberware } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { CyberwareSlot } from '../catalog/cyberware-catalog';
import { ArmQuickhackFacts, ArmQuickhackSection } from './arm-quickhack';
import { armWeaponIconUrl, cyberwareIconUrl } from './asset-urls';
import { CyberwareDetails } from './cyberware-picker';
import { cyberwareTile } from './cyberware-tile';
import { blockReason } from './cyberware-wording';
import { ARM_WEAPON_TILE_ID, PICK_WEAPON_ID } from './inventory-ids';
import {
  ARM_WEAPON,
  armWeaponRemoveLabel,
  armWeaponTileLabel,
  capacityNote,
  INSTALLED_CYBERWARE_NOTE,
} from './inventory-wording';
import { ListPicker, type PickerEntry } from './list-picker';
import { SlotTile, type TileContent } from './slot-tile';

type Change = (change: (draft: Build) => void) => void;

// The card of the installed arm weapon: what it does and the quickhack in it, as a weapon's card lists
// its fitted mods.
export function InstalledArmWeaponCard({
  catalog,
  build,
  armed,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly armed: InstalledCyberware;
}): JSX.Element {
  const slotted = build.armQuickhack();
  return (
    <>
      <CyberwareDetails catalog={catalog} build={build} item={armed.item} tier={armed.tier} />
      {slotted !== null && <ArmQuickhackFacts slotted={slotted} />}
    </>
  );
}

// The weapon wheel's fourth place, a view of the arm weapon slot (ADR 0031): the installed arm weapon,
// or empty, also while the arms hold an item that is no weapon. Removing it takes the cyberware out.
export function ArmWeaponCard({
  catalog,
  build,
  slot,
  selected,
  onOpen,
  onChange,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: CyberwareSlot;
  readonly selected: boolean;
  readonly onOpen: () => void;
  readonly onChange: Change;
}): JSX.Element {
  const armed = build.armWeapon();
  const content: TileContent =
    armed === null ? { kind: 'empty' } : cyberwareTile(armed, armWeaponIconUrl(armed.item.id));
  return (
    <div className="inv-weapon">
      <SlotTile
        id={ARM_WEAPON_TILE_ID}
        label={armWeaponTileLabel(armed?.item ?? null)}
        content={content}
        selected={selected}
        controls="inv-middle"
        popup={
          armed === null
            ? undefined
            : () => <InstalledArmWeaponCard catalog={catalog} build={build} armed={armed} />
        }
        onOpen={onOpen}
        remove={
          armed === null
            ? undefined
            : {
                label: armWeaponRemoveLabel(armed.item),
                run: () => {
                  onChange((draft) => {
                    draft.remove(slot);
                  });
                },
              }
        }
      />
      <span className="inv-weapon-caption" aria-hidden="true">
        <span className="inv-weapon-slot">{ARM_WEAPON.slot}</span>
        <span className="inv-weapon-name">{armed?.item.name ?? ARM_WEAPON.empty}</span>
        {armed !== null && <span className="inv-weapon-note">{INSTALLED_CYBERWARE_NOTE}</span>}
      </span>
    </div>
  );
}

// Every arm weapon, greyed with the reason the build cannot install it, worded as on the Cyberware
// tab. One click installs one in place of what the arms hold, one click on the installed one takes it
// out, and either goes back to the detail.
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
  readonly onChange: Change;
  readonly onClose: () => void;
}): JSX.Element {
  const armed = build.armWeapon()?.item ?? null;
  const entries = catalog.cyberware.armWeapons.map((item): PickerEntry => {
    const current = item === armed;
    const block = current ? null : build.installBlock(slot, item);
    return {
      key: item.id,
      name: item.name,
      picture: cyberwareIconUrl(item.id),
      note: capacityNote(build.cyberwareCost(item)),
      iconic: item.iconic === true,
      reason: block === null ? null : blockReason(catalog, block),
      current,
      details: (
        <CyberwareDetails
          catalog={catalog}
          build={build}
          item={item}
          tier={build.installTier(item)}
        />
      ),
      onPick: () => {
        onChange((draft) => {
          if (current) draft.remove(slot);
          else draft.install(slot, item);
        });
        onClose();
      },
    };
  });
  return (
    <ListPicker
      id="inv-picker"
      label={ARM_WEAPON.picker}
      title={ARM_WEAPON.slot}
      shape="square"
      entries={entries}
      onClose={onClose}
    />
  );
}

// What the installed arm weapon does at its tier, as the Cyberware tab shows an item, with its
// quickhack slot when it has one, or that the place is empty.
export function ArmWeaponDetail({
  catalog,
  build,
  onPick,
  onPickQuickhack,
  onChange,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onPick: () => void;
  readonly onPickQuickhack: () => void;
  readonly onChange: Change;
}): JSX.Element {
  const armed = build.armWeapon();
  return (
    <section id="inv-detail" className="inv-detail" aria-label={ARM_WEAPON.detail}>
      <h3 className="inv-detail-slot">{ARM_WEAPON.slot}</h3>
      {armed === null ? (
        <>
          <p className="hint">{ARM_WEAPON.emptyHint}</p>
          <button id={PICK_WEAPON_ID} type="button" onClick={onPick}>
            {ARM_WEAPON.pick}
          </button>
        </>
      ) : (
        <>
          <CyberwareDetails catalog={catalog} build={build} item={armed.item} tier={armed.tier} />
          <div className="inv-detail-actions">
            <button id={PICK_WEAPON_ID} type="button" onClick={onPick}>
              {ARM_WEAPON.change}
            </button>
          </div>
          <ArmQuickhackSection build={build} onPick={onPickQuickhack} onChange={onChange} />
        </>
      )}
    </section>
  );
}
