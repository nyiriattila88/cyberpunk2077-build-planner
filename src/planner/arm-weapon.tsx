import type { JSX } from 'react';
import type { Build, BuildView, InstalledCyberware } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot } from '../catalog/cyberware-catalog';
import { effectsAt } from '../catalog/effect-lines';
import type { Tier } from '../data/cyberware';
import { ArmQuickhackFacts, ArmQuickhackSection } from './arm-quickhack';
import { armWeaponIconUrl } from './asset-urls';
import { CyberwareDetails } from './cyberware-picker';
import { cyberwareTile } from './cyberware-tile';
import { ATTUNED, attunementTexts, BETWEEN_TIERS, EFFECTS_HEADING } from './cyberware-wording';
import { EffectLineList } from './effect-line-list';
import { ARM_WEAPON_TILE_ID, PICK_WEAPON_ID } from './inventory-ids';
import {
  ARM_WEAPON,
  armWeaponRemoveLabel,
  armWeaponTileLabel,
  INSTALLED_CYBERWARE_NOTE,
} from './inventory-wording';
import { SlotTile, type TileContent } from './slot-tile';
import { WeaponStatBars } from './weapon-stat-bars';
import { barScale, DETAIL_ONLY_STATS, type WeaponStatKey } from './weapon-stats';

type Change = (change: (draft: Build) => void) => void;

// An arm weapon as the Cyberware tab describes it, with its numbers as a weapon's bars, those in
// `leaveOut` aside.
export function ArmWeaponDescription({
  catalog,
  build,
  item,
  tier,
  leaveOut,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly item: Cyberware;
  readonly tier: Tier;
  readonly leaveOut?: ReadonlySet<WeaponStatKey>;
}): JSX.Element {
  return (
    <CyberwareDetails catalog={catalog} build={build} item={item} tier={tier}>
      {item.armWeapon !== null && (
        <WeaponStatBars weapon={item.armWeapon} weapons={barScale(catalog)} leaveOut={leaveOut} />
      )}
    </CyberwareDetails>
  );
}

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
      <ArmWeaponDescription
        catalog={catalog}
        build={build}
        item={armed.item}
        tier={armed.tier}
        leaveOut={DETAIL_ONLY_STATS}
      />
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

// An arm weapon's effects and attunement, for a short look beside another one.
export function ArmWeaponFacts({
  catalog,
  item,
  tier,
}: {
  readonly catalog: Catalog;
  readonly item: Cyberware;
  readonly tier: Tier;
}): JSX.Element {
  const attuned = item.attunements[0];
  return (
    <div className="inv-facts">
      <div>
        <p className="inv-facts-head">{EFFECTS_HEADING}</p>
        <EffectLineList lines={effectsAt(item, tier)} rangeNote={BETWEEN_TIERS} />
      </div>
      {attuned !== undefined && (
        <div>
          <p className="inv-facts-head">
            {catalog.tree(attuned.attribute).name} {ATTUNED}
          </p>
          <ul>
            {attunementTexts(item).map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

// The installed arm weapon's numbers and what it does at its tier, with its quickhack slot when it has
// one, or that the place is empty.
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
          <ArmWeaponDescription
            catalog={catalog}
            build={build}
            item={armed.item}
            tier={armed.tier}
          />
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
