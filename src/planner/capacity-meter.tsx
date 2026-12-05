import { useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import { CYBERWARE_CAPACITY } from '../data/cyberware-capacity';

type CapacityMeterProps = {
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
};

const SHARDS = CYBERWARE_CAPACITY.shards;

// The capacity the shards add, typed in. The field keeps what is being typed until it is a number.
function ShardField({ build, onChange }: CapacityMeterProps): JSX.Element {
  const [draft, setDraft] = useState<string | null>(null);
  const set = (points: number): void => {
    onChange((next) => {
      next.setShardCapacity(points);
    });
  };
  return (
    <div className="cw-shards">
      <label>
        Capacity shards
        <input
          type="number"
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

// The capacity the cyberware uses of what the build has, the Edgerunner overrun and what it costs,
// the capacity shards, and the armor the cyberware gives.
export function CapacityMeter({ build, onChange }: CapacityMeterProps): JSX.Element {
  const max = build.capacity();
  const used = build.capacityUsed();
  const { edgerunner } = build.capacitySources();
  const overrun = build.capacityOverrun();
  const percent = (value: number): string => `${max === 0 ? 0 : (100 * value) / max}%`;
  return (
    <div className="cw-head">
      <div className={`cw-capacity${overrun > 0 ? ' over' : ''}`}>
        <div className="cw-capacity-line">
          <span className="cw-label">Capacity</span>
          <span className="cw-value">
            {used}
            <small>/{max}</small>
          </span>
          <span className="cw-left">{max - used} left</span>
        </div>
        <div
          className="cw-meter"
          role="meter"
          aria-label="Capacity used"
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={used}
        >
          <div className="cw-meter-fill" style={{ width: percent(used) }} />
          {edgerunner > 0 && (
            <div
              className="cw-meter-overrun"
              style={{ left: percent(max - edgerunner) }}
              title="Edgerunner: the last 50 cost max health"
            />
          )}
        </div>
        {overrun > 0 ? (
          <p className="cw-overrun">
            {overrun} over capacity with Edgerunner: -{build.maxHealthPenalty()}% max health
          </p>
        ) : (
          <p className="hint">Less capacity takes back the cyberware installed last.</p>
        )}
        <ShardField build={build} onChange={onChange} />
      </div>
      <div className="cw-armor">
        <span className="cw-label">Armor from cyberware</span>
        <span className="cw-value">{build.cyberwareArmor()}</span>
      </div>
    </div>
  );
}
