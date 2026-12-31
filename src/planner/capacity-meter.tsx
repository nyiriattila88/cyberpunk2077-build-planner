import { useMemo, useState, type CSSProperties, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import { CYBERWARE_CAPACITY } from '../data/cyberware-capacity';
import { furyChanceText, healthPenaltyText } from './overrun-wording';

type CapacityProps = {
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
};

const SHARDS = CYBERWARE_CAPACITY.shards;
const SHARD_SOURCE = 'https://cyberpunk.fandom.com/wiki/Cyberware_Capacity_Shard';

const percent = (value: number, of: number): string => `${of === 0 ? 0 : (100 * value) / of}%`;

type Tag = { readonly at: number; readonly text: string; readonly tone: 'used' | 'over' | 'armor' };

// A segmented bar that fills from the bottom, upright beside the systems and lying down on a narrow
// screen. Up to `fill` it is yellow, from there to `over` red, the rest is the empty track.
function SegmentBar({
  label,
  max,
  value,
  fill,
  over,
  tags,
}: {
  readonly label: string;
  readonly max: number;
  readonly value: number;
  readonly fill: number;
  readonly over: number;
  readonly tags: readonly Tag[];
}): JSX.Element {
  const style = {
    '--fill': percent(fill, max),
    '--over': percent(over, max),
  } as CSSProperties;
  return (
    <div className="cw-bar" style={style}>
      <div
        className="cw-bar-track"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
      />
      {tags.map((tag) => (
        <span
          key={tag.tone}
          className={`cw-bar-tag ${tag.tone}`}
          style={{ '--at': percent(tag.at, max) } as CSSProperties}
          aria-hidden="true"
        >
          {tag.text}
        </span>
      ))}
    </div>
  );
}

function ChipIcon(): JSX.Element {
  return (
    <svg className="cw-col-icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" />
      <path d="M9 6V2M15 6V2M9 22v-4M15 22v-4M6 9H2M6 15H2M22 9h-4M22 15h-4" />
    </svg>
  );
}

function ShieldIcon(): JSX.Element {
  return (
    <svg className="cw-col-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5z" />
    </svg>
  );
}

// The capacity the shards add, typed in. The field keeps what is being typed until it is a number.
function ShardField({ build, onChange }: CapacityProps): JSX.Element {
  const [draft, setDraft] = useState<string | null>(null);
  const set = (points: number): void => {
    onChange((next) => {
      next.setShardCapacity(points);
    });
  };
  return (
    <div className="cw-shards">
      <label>
        Shards
        <input
          type="number"
          aria-label="Capacity shards"
          inputMode="numeric"
          min={SHARDS.min}
          max={SHARDS.max}
          value={draft ?? build.shardCapacity()}
          onChange={(event) => {
            const text = event.target.value;
            setDraft(text);
            if (/^\d+$/.test(text)) set(Number(text));
          }}
          onBlur={() => {
            setDraft(null);
          }}
        />
      </label>
      <button
        type="button"
        disabled={build.shardCapacity() === SHARDS.max}
        onClick={() => {
          setDraft(null);
          set(SHARDS.max);
        }}
      >
        Max
      </button>
    </div>
  );
}

// The capacity the cyberware uses of what the build has, Edgerunner's overrun with what it costs and
// gives, and the capacity shards.
export function CapacityColumn({ build, onChange }: CapacityProps): JSX.Element {
  const max = build.capacity();
  const used = build.capacityUsed();
  const overrun = build.capacityOverrun();
  const plain = used - overrun;
  const tags: Tag[] = [{ at: plain, text: String(plain), tone: 'used' }];
  if (overrun > 0) tags.push({ at: used, text: `+${overrun}`, tone: 'over' });
  return (
    <section className={`cw-column cw-capacity${overrun > 0 ? ' over' : ''}`} aria-label="Capacity">
      <h3 className="cw-col-head">
        <ChipIcon />
        Capacity
      </h3>
      <p className="cw-col-total">
        {used}
        <small>/{max}</small>
      </p>
      <SegmentBar
        label="Capacity used"
        max={max}
        value={used}
        fill={plain}
        over={used}
        tags={tags}
      />
      <div className="cw-col-notes">
        {overrun > 0 ? (
          <>
            <p className="cw-overrun">
              {overrun} over with Edgerunner: {healthPenaltyText(build)}
            </p>
            <p className="cw-fury">{furyChanceText(build.furyChance())}</p>
          </>
        ) : (
          <p className="cw-left">{max - used} left</p>
        )}
        <p className="cw-help">
          To max it: level 60, Engineer 30, Renaissance Punk, Edgerunner, Chrome Compressor and
          every{' '}
          <a href={SHARD_SOURCE} target="_blank" rel="noreferrer">
            Capacity Shard
          </a>
          .
        </p>
        <ShardField build={build} onChange={onChange} />
      </div>
    </section>
  );
}

// The most armor the cyberware of the catalog can give, its best items at their top tier in every
// slot, as the full length of the armor bar.
const armorScale = (catalog: Catalog): number =>
  catalog.cyberware.systems.reduce((total, system) => {
    const best = system.items
      .map((item) => item.armor?.at(-1) ?? 0)
      .sort((a, b) => b - a)
      .slice(0, system.slots.length);
    return best.reduce((sum, armor) => sum + armor, total);
  }, 0);

// The armor the installed cyberware gives at its tiers.
export function ArmorColumn({
  catalog,
  build,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
}): JSX.Element {
  const scale = useMemo(() => armorScale(catalog), [catalog]);
  const armor = build.cyberwareArmor();
  return (
    <section className="cw-column cw-armor" aria-label="Armor">
      <h3 className="cw-col-head">
        <ShieldIcon />
        Armor
      </h3>
      <p className="cw-col-total">{armor}</p>
      <SegmentBar
        label="Armor from cyberware"
        max={scale}
        value={armor}
        fill={armor}
        over={armor}
        tags={[{ at: armor, text: String(armor), tone: 'armor' }]}
      />
    </section>
  );
}
