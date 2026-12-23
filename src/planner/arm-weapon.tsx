import type { JSX } from 'react';
import type { Build, BuildView, InstalledCyberware } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot } from '../catalog/cyberware-catalog';
import { effectsAt } from '../catalog/effect-lines';
import type { ArmWeapon, Tier } from '../data/cyberware';
import { ArmQuickhackFacts, ArmQuickhackSection } from './arm-quickhack';
import { armWeaponIconUrl, cyberwareIconUrl } from './asset-urls';
import { CyberwareDetails } from './cyberware-picker';
import { cyberwareTile } from './cyberware-tile';
import {
  ATTUNED,
  attunementTexts,
  BETWEEN_TIERS,
  blockReason,
  EFFECTS_HEADING,
} from './cyberware-wording';
import { EffectLineList } from './effect-line-list';
import { ARM_WEAPON_TILE_ID, PICK_WEAPON_ID } from './inventory-ids';
import {
  ARM_WEAPON,
  armWeaponRemoveLabel,
  armWeaponTileLabel,
  capacityNote,
  INSTALLED_CYBERWARE_NOTE,
  weaponKindLabel,
} from './inventory-wording';
import { ListPicker, type PickerEntry } from './list-picker';
import { SlotTile, type TileContent } from './slot-tile';
import { tierRarity } from './tile-rarity';
import { useComparison } from './use-comparison';
import { CompareBox, WeaponComparisonPanel, type ComparedWeapon } from './weapon-comparison-panel';
import { WeaponStatBars } from './weapon-stat-bars';
import { DETAIL_ONLY_STATS, type WeaponStatKey } from './weapon-stats';

type Change = (change: (draft: Build) => void) => void;

// The numbers of every arm weapon, which the bars are measured against.
const armWeaponStats = (catalog: Catalog): readonly ArmWeapon[] =>
  catalog.cyberware.armWeapons.flatMap(({ armWeapon }) => armWeapon ?? []);

// An arm weapon as the Cyberware tab describes it, with its numbers as a weapon's bars, those in
// `leaveOut` aside.
function ArmWeaponDescription({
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
        <WeaponStatBars
          weapon={item.armWeapon}
          weapons={armWeaponStats(catalog)}
          leaveOut={leaveOut}
        />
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
function ArmWeaponFacts({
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

const kindText = ({ kind }: ArmWeapon): string =>
  [ARM_WEAPON.slot, ...(kind === null ? [] : [weaponKindLabel(kind)])].join(' · ');

// Every arm weapon, greyed with the reason the build cannot install it, worded as on the Cyberware
// tab. One click installs one in place of what the arms hold, one click on the installed one takes it
// out, and either goes back to the detail. With Compare on a click marks one instead, and the panel
// under the list compares the two marked, as in the weapon list.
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
  const { armWeapons } = catalog.cyberware;
  const armed = build.armWeapon()?.item ?? null;
  const { comparing, marked, setComparing, mark } = useComparison(armed);
  const blocked = (item: Cyberware): string | null => {
    const block = item === armed ? null : build.installBlock(slot, item);
    return block === null ? null : blockReason(catalog, block);
  };
  const install = (item: Cyberware): void => {
    onChange((draft) => {
      draft.install(slot, item);
    });
    onClose();
  };
  const entries = armWeapons.map((item): PickerEntry => ({
    key: item.id,
    name: item.name,
    picture: cyberwareIconUrl(item.id),
    note: capacityNote(build.cyberwareCost(item)),
    iconic: item.iconic === true,
    // Comparing puts nothing in, so it takes an item the build cannot.
    reason: comparing ? null : blocked(item),
    current: comparing ? marked.includes(item) : item === armed,
    details: (
      <ArmWeaponDescription
        catalog={catalog}
        build={build}
        item={item}
        tier={build.installTier(item)}
      />
    ),
    onPick: () => {
      if (comparing) {
        mark(item);
      } else if (item === armed) {
        onChange((draft) => {
          draft.remove(slot);
        });
        onClose();
      } else {
        install(item);
      }
    },
  }));
  const compared = marked.flatMap((item): readonly ComparedWeapon[] => {
    if (item.armWeapon === null) return [];
    const tier = build.installTier(item);
    return [
      {
        id: item.id,
        name: item.name,
        picture: armWeaponIconUrl(item.id),
        rarity: tierRarity(tier),
        kind: kindText(item.armWeapon),
        stats: item.armWeapon,
        facts: <ArmWeaponFacts catalog={catalog} item={item} tier={tier} />,
        equipped: item === armed,
        blocked: blocked(item),
        onEquip: () => {
          install(item);
        },
      },
    ];
  });
  return (
    <ListPicker
      id="inv-picker"
      label={ARM_WEAPON.picker}
      title={ARM_WEAPON.slot}
      shape="square"
      // The comparison takes the details' place under the list, so they move onto a card.
      details={comparing ? 'beside' : 'under'}
      entries={entries}
      onClose={onClose}
      panel={
        comparing ? (
          <WeaponComparisonPanel scale={armWeaponStats(catalog)} marked={compared} />
        ) : undefined
      }
    >
      <div className="inv-filters">
        <CompareBox checked={comparing} onChange={setComparing} />
      </div>
    </ListPicker>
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
