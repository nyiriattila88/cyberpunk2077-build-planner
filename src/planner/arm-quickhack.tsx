import type { JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { SlottedQuickhack } from '../build/loadout';
import type { Catalog } from '../catalog/catalog';
import { effectsAt } from '../catalog/effect-lines';
import { quickhackIconUrl } from './asset-urls';
import { EffectLineList } from './effect-line-list';
import { ARM_QUICKHACK_TILE_ID } from './inventory-ids';
import {
  ARM_QUICKHACK_SLOT,
  armQuickhackBlockReason,
  armQuickhackRemoveLabel,
  armQuickhackTileLabel,
} from './inventory-wording';
import { ListPicker, type PickerEntry } from './list-picker';
import { QuickhackDetails } from './quickhack-details';
import { quickhackTile } from './quickhack-tile';
import { SlotTile, type TileContent } from './slot-tile';

type Change = (change: (draft: Build) => void) => void;

// What the arm weapon's quickhack does, with the RAM the arm weapon pays for it.
export function ArmQuickhackDetails({
  slotted,
}: {
  readonly slotted: SlottedQuickhack;
}): JSX.Element {
  return <QuickhackDetails quickhack={slotted.quickhack} tier={slotted.tier} ram={slotted.ram} />;
}

// The quickhack on the arm weapon's own card, as a weapon's card lists its fitted mods.
export function ArmQuickhackFacts({
  slotted,
}: {
  readonly slotted: SlottedQuickhack;
}): JSX.Element {
  const { quickhack, tier } = slotted;
  return (
    <div className="pop-mods">
      <p className="inv-facts-head">{ARM_QUICKHACK_SLOT.name}</p>
      <p className="pop-mod-name">{quickhack.name}</p>
      <EffectLineList lines={effectsAt(quickhack, tier)} />
    </div>
  );
}

// The quickhack slot of a Monowire under its detail, as a weapon shows its mod sockets: locked until
// the build has the perk, empty, or holding a quickhack with what it does. Nothing for an arm weapon
// without the slot.
export function ArmQuickhackSection({
  build,
  onPick,
  onChange,
}: {
  readonly build: BuildView;
  readonly onPick: () => void;
  readonly onChange: Change;
}): JSX.Element | null {
  const lock = build.armQuickhackLock();
  if (lock?.kind === 'no-slot') return null;
  const slotted = build.armQuickhack();
  let content: TileContent = { kind: 'empty' };
  if (lock !== null) content = { kind: 'locked' };
  else if (slotted !== null) content = quickhackTile(slotted);
  return (
    <>
      <h4 className="inv-detail-head">{ARM_QUICKHACK_SLOT.name}</h4>
      <ul className="inv-sockets">
        <li className="inv-socket">
          <SlotTile
            id={ARM_QUICKHACK_TILE_ID}
            label={armQuickhackTileLabel(lock, slotted?.quickhack ?? null)}
            content={content}
            popup={
              slotted === null
                ? undefined
                : () => (
                    <div className="pop-quickhack">
                      <ArmQuickhackDetails slotted={slotted} />
                    </div>
                  )
            }
            onOpen={onPick}
            remove={
              slotted === null
                ? undefined
                : {
                    label: armQuickhackRemoveLabel(slotted.quickhack),
                    run: () => {
                      onChange((draft) => {
                        draft.removeArmQuickhack();
                      });
                    },
                  }
            }
          />
          <span className="inv-socket-name">
            {lock === null
              ? (slotted?.quickhack.name ?? ARM_QUICKHACK_SLOT.empty)
              : armQuickhackBlockReason(lock)}
          </span>
        </li>
      </ul>
      {slotted !== null && (
        <div className="inv-fitted">
          <div className="inv-mod">
            <ArmQuickhackDetails slotted={slotted} />
          </div>
        </div>
      )}
    </>
  );
}

// The quickhacks the arm weapon takes, each at the tier it goes in at. One click puts one in, one
// click on the one it holds takes it out, and either goes back to the detail.
export function ArmQuickhackPicker({
  catalog,
  build,
  onChange,
  onClose,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onChange: Change;
  readonly onClose: () => void;
}): JSX.Element {
  const slotted = build.armQuickhack();
  const entries = catalog.inventory.quickhacks
    .filter((quickhack) => build.armQuickhackBlock(quickhack) === null)
    .map((quickhack): PickerEntry => {
      const current = quickhack === slotted?.quickhack;
      return {
        key: quickhack.id,
        name: quickhack.name,
        picture: quickhackIconUrl(quickhack.id),
        note: '',
        reason: null,
        current,
        details: (
          <QuickhackDetails
            quickhack={quickhack}
            tier={quickhack.tierList.at(-1) ?? quickhack.minTier}
            ram={0}
          />
        ),
        onPick: () => {
          onChange((draft) => {
            if (current) draft.removeArmQuickhack();
            else draft.slotArmQuickhack(quickhack);
          });
          onClose();
        },
      };
    });
  return (
    <ListPicker
      id="inv-picker"
      label={ARM_QUICKHACK_SLOT.picker}
      title={ARM_QUICKHACK_SLOT.pickerTitle}
      shape="square"
      entries={entries}
      onClose={onClose}
    />
  );
}
