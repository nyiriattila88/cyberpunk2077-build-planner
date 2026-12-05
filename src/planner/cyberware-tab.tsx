import { Fragment, useState, type CSSProperties, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware, CyberwareSlot, CyberwareSystem } from '../catalog/cyberware-catalog';
import type { SystemId } from '../data/cyberware';
import type { SlotId } from '../data/cyberware-slots';
import { cyberwareIconUrl } from './asset-urls';
import { BodyFigure } from './body-figure';
import { CapacityMeter } from './capacity-meter';
import { CyberwarePicker } from './cyberware-picker';
import { perkNeeded, slotName } from './cyberware-wording';

type CyberwareTabProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
};

type Change = CyberwareTabProps['onChange'];

// The column and row of each system around the figure on a wide screen. On a narrow screen they
// stack in data order.
const PLACES: Readonly<Record<SystemId, readonly [number, number]>> = {
  'frontal-cortex': [1, 1],
  arms: [1, 2],
  skeleton: [1, 3],
  'nervous-system': [1, 4],
  'integumentary-system': [1, 5],
  'operating-system': [3, 1],
  face: [3, 2],
  hands: [3, 3],
  'circulatory-system': [3, 4],
  legs: [3, 5],
};

const slotButtonId = (id: SlotId): string => `cw-slot-${id}`;

function TierChips({
  build,
  slot,
  onChange,
}: {
  readonly build: BuildView;
  readonly slot: CyberwareSlot;
  readonly onChange: Change;
}): JSX.Element | null {
  const installed = build.installed(slot);
  if (installed === null || installed.item.tierList.length < 2) return null;
  return (
    <div className="cw-tiers" role="group" aria-label={`${installed.item.name} tier`}>
      {installed.item.tierList.map((tier) => (
        <button
          key={tier}
          type="button"
          className="cw-tier"
          aria-pressed={tier === installed.tier}
          disabled={tier !== installed.tier && !build.canSetTier(slot, tier)}
          onClick={() => {
            onChange((draft) => {
              draft.setTier(slot, tier);
            });
          }}
        >
          {tier}
        </button>
      ))}
    </div>
  );
}

function SlotTile({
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
  const remove = (): void => {
    onChange((draft) => {
      draft.remove(slot);
    });
  };
  return (
    <li className={`cw-slot${selected ? ' selected' : ''}${lock === null ? '' : ' locked'}`}>
      <div className="cw-slot-row">
        <button
          id={slotButtonId(slot.id)}
          type="button"
          className="cw-slot-button"
          aria-label={
            installed === null
              ? `${name}: empty`
              : `${name}: ${installed.item.name} ${installed.tier}`
          }
          aria-disabled={lock !== null}
          aria-expanded={lock === null ? selected : undefined}
          aria-controls={selected ? 'cw-picker' : undefined}
          title={installed?.item.effect}
          onClick={() => {
            if (lock === null) onSelect();
          }}
        >
          {installed === null ? (
            <span className="cw-slot-empty" aria-hidden="true">
              {lock === null ? '+' : '×'}
            </span>
          ) : (
            <img src={cyberwareIconUrl(installed.item.id)} alt="" width="48" height="48" />
          )}
          <span className="cw-slot-text">
            <span className="cw-slot-name">
              {installed === null ? (lock === null ? 'Empty' : 'Locked') : installed.item.name}
            </span>
            {installed !== null && <small>{installed.tier}</small>}
            {lock !== null && <small>Needs {perkNeeded(lock.perk, lock.level)}</small>}
            {slot.only !== null && installed === null && lock === null && (
              <small>{slot.only.name} only</small>
            )}
          </span>
        </button>
        {installed !== null && (
          <button
            type="button"
            className="cw-remove"
            aria-label={`Remove ${installed.item.name} from ${name}`}
            onClick={remove}
          >
            ×
          </button>
        )}
      </div>
      {selected && <TierChips build={build} slot={slot} onChange={onChange} />}
    </li>
  );
}

function SystemBlock({
  system,
  children,
}: {
  readonly system: CyberwareSystem;
  readonly children: JSX.Element[];
}): JSX.Element {
  const [column, row] = PLACES[system.id];
  const style = { '--cw-column': column, '--cw-row': row } as CSSProperties;
  return (
    <section className="cw-system" style={style} aria-label={system.name}>
      <h3>{system.name}</h3>
      <ul>{children}</ul>
    </section>
  );
}

// The cyberware screen: the capacity on top, the systems around a figure, and the items of the
// selected slot in the middle, or under its system on a narrow screen.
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
      <CapacityMeter build={build} onChange={onChange} />
      <div className={`cw-board${selected === null ? '' : ' picking'}`}>
        {catalog.cyberware.systems.map((system) => (
          <Fragment key={system.id}>
            <SystemBlock system={system}>
              {system.slots.map((slot) => (
                <SlotTile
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
              ))}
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
            <BodyFigure />
            <p className="hint">Pick a slot to see what it takes.</p>
          </div>
        )}
      </div>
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
