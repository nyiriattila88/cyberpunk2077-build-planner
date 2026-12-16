import { Fragment, useState, type CSSProperties, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot, CyberwareSystem } from '../catalog/cyberware-catalog';
import type { SystemId, Tier } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import { cyberwareIconUrl } from './asset-urls';
import { AttunementSummary } from './attunement-summary';
import { BodyRender } from './body-render';
import { ArmorColumn, CapacityColumn } from './capacity-meter';
import { CyberwareDetails, CyberwarePicker } from './cyberware-picker';
import { ICONIC, perkNeeded, slotName } from './cyberware-wording';
import { Padlock, SlotTile, type TileContent, type TileRarity } from './slot-tile';

type CyberwareTabProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
};

type Change = CyberwareTabProps['onChange'];

type Side = 'left' | 'right';

// The side of the body and the row of each system, as on the game's cyberware screen. On a narrow
// screen they stack in data order.
const PLACES: Readonly<Record<SystemId, readonly [Side, number]>> = {
  'frontal-cortex': ['left', 1],
  arms: ['left', 2],
  skeleton: ['left', 3],
  'nervous-system': ['left', 4],
  'integumentary-system': ['left', 5],
  'operating-system': ['right', 1],
  face: ['right', 2],
  hands: ['right', 3],
  'circulatory-system': ['right', 4],
  legs: ['right', 5],
};

// The game's rarity by the tier's number: T5 and its plus tiers are legendary.
const RARITY: Readonly<Record<string, TileRarity>> = {
  T1: 'common',
  T2: 'uncommon',
  T3: 'rare',
  T4: 'epic',
  T5: 'legendary',
};

const rarityOf = (tier: Tier): TileRarity => RARITY[tier.slice(0, 2)] ?? 'legendary';

// The last word of an item's name, such as Faceplate, for a note beside a system's name.
const shortName = (item: Cyberware): string => item.name.split(' ').at(-1) ?? item.name;

const slotButtonId = (id: SlotId): string => `cw-slot-${id}`;

// A slot that a perk opens sits at the outer end of its row, away from the body.
const inRowOrder = (slots: readonly CyberwareSlot[], side: Side): readonly CyberwareSlot[] => {
  const opened = slots.filter((slot) => slot.unlock !== null);
  const plain = slots.filter((slot) => slot.unlock === null);
  return side === 'left' ? [...opened, ...plain] : [...plain, ...opened];
};

function CyberwareSlotTile({
  catalog,
  build,
  slot,
  selected,
  onSelect,
  onChange,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: CyberwareSlot;
  readonly selected: boolean;
  readonly onSelect: () => void;
  readonly onChange: Change;
}): JSX.Element {
  const installed = build.installed(slot);
  const lock = build.slotLock(slot);
  const name = slotName(catalog, slot);
  let content: TileContent;
  let label: string;
  if (lock !== null) {
    content = { kind: 'locked' };
    label = `${name}: locked, needs ${perkNeeded(lock.perk, lock.level)}`;
  } else if (installed === null) {
    content = { kind: 'empty' };
    label = `${name}: empty${slot.only === null ? '' : `, ${slot.only.name} only`}`;
  } else {
    content = {
      kind: 'filled',
      picture: cyberwareIconUrl(installed.item.id),
      rarity: rarityOf(installed.tier),
      badge: '',
      iconic: installed.item.iconic === true,
    };
    label = `${name}: ${installed.item.name}${installed.item.iconic === true ? `, ${ICONIC}` : ''}`;
  }
  return (
    <li>
      <SlotTile
        id={slotButtonId(slot.id)}
        label={label}
        content={content}
        selected={selected}
        controls={selected ? 'cw-picker' : undefined}
        popup={
          installed === null
            ? undefined
            : () => (
                <CyberwareDetails
                  catalog={catalog}
                  build={build}
                  item={installed.item}
                  tier={installed.tier}
                />
              )
        }
        onOpen={onSelect}
        remove={
          installed === null
            ? undefined
            : {
                label: `Remove ${installed.item.name} from ${name}`,
                run: () => {
                  onChange((draft) => {
                    draft.remove(slot);
                  });
                },
              }
        }
      />
    </li>
  );
}

function SystemBlock({
  build,
  system,
  children,
}: {
  readonly build: BuildView;
  readonly system: CyberwareSystem;
  readonly children: (side: Side) => JSX.Element[];
}): JSX.Element {
  const [side, row] = PLACES[system.id];
  const style = { '--cw-row': row } as CSSProperties;
  const lock = system.slots.map((slot) => build.slotLock(slot)).find((found) => found !== null);
  const only = system.slots.find((slot) => slot.only !== null)?.only ?? null;
  return (
    <section className={`cw-system ${side}`} style={style} aria-label={system.name}>
      <h3 className="cw-system-head">
        <span className="cw-system-name">{system.name}</span>
        {only !== null && (
          <small className="cw-system-note" title={`${only.name} only`}>
            {shortName(only)} only
          </small>
        )}
        {lock !== undefined && (
          <small className="cw-system-lock">
            <Padlock />
            Needs {perkNeeded(lock.perk, lock.level)}
          </small>
        )}
      </h3>
      <ul className="cw-tiles">{children(side)}</ul>
    </section>
  );
}

// The game's cyberware screen: the capacity on the far left, the systems on both sides of the body
// and the armor on the far right. A slot's items open in place of the body, or under its system on a
// narrow screen. What the attunements add sits under it all.
export function CyberwareTab({ catalog, build, onChange }: CyberwareTabProps): JSX.Element {
  const [selected, setSelected] = useState<CyberwareSlot | null>(null);
  const close = (): void => {
    if (selected === null) return;
    setSelected(null);
    document.getElementById(slotButtonId(selected.id))?.focus();
  };
  const pick = (slot: CyberwareSlot, item: Cyberware): void => {
    onChange((draft) => {
      if (draft.installed(slot)?.item === item) draft.remove(slot);
      else draft.install(slot, item);
    });
  };
  const empty = catalog.cyberware.slots.every((slot) => build.installed(slot) === null);
  return (
    <div
      className="cyberware"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      <div className={`cw-board${selected === null ? '' : ' picking'}`}>
        <CapacityColumn build={build} onChange={onChange} />
        {catalog.cyberware.systems.map((system) => (
          <Fragment key={system.id}>
            <SystemBlock build={build} system={system}>
              {(side) =>
                inRowOrder(system.slots, side).map((slot) => (
                  <CyberwareSlotTile
                    key={slot.id}
                    catalog={catalog}
                    build={build}
                    slot={slot}
                    selected={slot === selected}
                    onSelect={() => {
                      setSelected(slot === selected ? null : slot);
                    }}
                    onChange={onChange}
                  />
                ))
              }
            </SystemBlock>
            {selected?.system === system.id && (
              <CyberwarePicker
                key={selected.id}
                catalog={catalog}
                build={build}
                slot={selected}
                onPick={(item) => {
                  pick(selected, item);
                }}
                onClose={close}
              />
            )}
          </Fragment>
        ))}
        {selected === null && (
          <div className="cw-middle">
            <BodyRender />
            <p className="hint">Pick a slot to see what it takes.</p>
          </div>
        )}
        <ArmorColumn catalog={catalog} build={build} />
      </div>
      <AttunementSummary catalog={catalog} build={build} />
      <div className="cw-foot">
        <button
          type="button"
          disabled={empty}
          onClick={() => {
            setSelected(null);
            onChange((draft) => {
              draft.removeAllCyberware();
            });
          }}
        >
          Remove all cyberware
        </button>
      </div>
    </div>
  );
}
