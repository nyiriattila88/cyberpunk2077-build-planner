import { useState, type JSX } from 'react';
import type { Build, BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import { atTier, type Cyberware } from '../catalog/cyberware-catalog';
import { effectsAt } from '../catalog/effect-lines';
import type { Quickhack } from '../catalog/inventory-catalog';
import type { Tier } from '../data/cyberware';
import type { QuickhackTier } from '../data/quickhacks';
import { cyberwareIconUrl, quickhackIconUrl } from './asset-urls';
import {
  cyberdeckText,
  DECK_RAM,
  ICONIC_MARK,
  quickhackBlockReason,
  quickhackEffectsHeading,
  quickhackSlotName,
  quickhackTierLabel,
  quickhackTooltip,
  seconds,
} from './cyberdeck-wording';
import { BETWEEN_TIERS } from './cyberware-wording';
import { EffectLineList } from './effect-line-list';
import { effectLineText } from './effect-line-text';
import { ListPicker, type PickerEntry } from './list-picker';
import { SlotTile, type TileContent } from './slot-tile';
import { TierChips } from './tier-chips';
import { tierRarity } from './tile-rarity';

type CyberdeckTabProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly onChange: (change: (draft: Build) => void) => void;
  readonly onEditCyberware: () => void;
};

type Change = CyberdeckTabProps['onChange'];

const CATEGORY_LABELS: Readonly<Record<Quickhack['category'], string>> = {
  combat: 'Combat',
  control: 'Control',
  covert: 'Covert',
  ultimate: 'Ultimate',
};

const slotTileId = (index: number): string => `cd-slot-${index}`;

const ramAt = (quickhack: Quickhack, tier: QuickhackTier): string =>
  `${quickhack.ramCost[tier] ?? '?'} RAM`;

// The places of the lines the iconic variant words differently from tier 5: a value it raises or a
// line it adds.
const iconicRaises = (quickhack: Quickhack): ReadonlySet<number> => {
  const top = effectsAt(quickhack, '5').map(effectLineText);
  return new Set(
    effectsAt(quickhack, 'iconic').flatMap((line, index) =>
      effectLineText(line) === top[index] ? [] : [index],
    ),
  );
};

// What the quickhack does at one tier, with every figure the data has for that tier.
function QuickhackDetails({
  quickhack,
  tier,
}: {
  readonly quickhack: Quickhack;
  readonly tier: QuickhackTier;
}): JSX.Element {
  const uploadTime = quickhack.timing.get(tier)?.uploadTime ?? null;
  const duration = quickhack.timing.get(tier)?.duration ?? null;
  return (
    <>
      <h4>{quickhack.name}</h4>
      <h5>{quickhackEffectsHeading(tier)}</h5>
      <EffectLineList
        lines={effectsAt(quickhack, tier)}
        rangeNote={BETWEEN_TIERS}
        marked={tier === 'iconic' ? iconicRaises(quickhack) : new Set()}
        markLabel={ICONIC_MARK}
      />
      <dl>
        <div>
          <dt>Category</dt>
          <dd>{CATEGORY_LABELS[quickhack.category]}</dd>
        </div>
        <div>
          <dt>RAM</dt>
          <dd>{quickhack.ramCost[tier] ?? '?'}</dd>
        </div>
        {uploadTime !== null && (
          <div>
            <dt>Upload time</dt>
            <dd>{seconds(uploadTime)}</dd>
          </div>
        )}
        {duration !== null && (
          <div>
            <dt>Duration</dt>
            <dd>{seconds(duration)}</dd>
          </div>
        )}
        <div>
          <dt>Traceability</dt>
          <dd>{quickhack.traceability}</dd>
        </div>
      </dl>
    </>
  );
}

// The deck's RAM at its tier, or at its top tier where the wiki skips its own, as the Cyberware picker
// shows it, with the tier it is at.
const knownRam = (
  os: Cyberware,
  tier: Tier,
): { readonly tier: Tier; readonly value: number } | undefined => {
  const here = atTier(os.ram, os, tier);
  if (typeof here === 'number') return { tier, value: here };
  if (here === undefined) return undefined;
  const top = atTier(os.ram, os, os.tiers.highest);
  return typeof top === 'number' ? { tier: os.tiers.highest, value: top } : undefined;
};

// The operating system of the build's cyberware: its picture, name, tier, effect and what it means for
// the quickhacks, with a way to the Cyberware tab when there are no quickhack slots.
function OperatingSystemCard({
  build,
  onEditCyberware,
}: {
  readonly build: BuildView;
  readonly onEditCyberware: () => void;
}): JSX.Element {
  const deck = build.cyberdeck();
  const ram = deck.kind === 'cyberdeck' ? knownRam(deck.os, deck.tier) : undefined;
  return (
    <section className="cd-os" aria-label="Operating System">
      <h3 className="inv-head">Operating System</h3>
      {deck.kind === 'no-os' ? (
        <div className="cd-os-body">
          <div className="cd-os-picture empty" aria-hidden="true" />
          <div>
            <p>{cyberdeckText(deck)}</p>
          </div>
        </div>
      ) : (
        <div className="cd-os-body">
          <img
            className={`cd-os-picture ${tierRarity(deck.tier)}`}
            src={cyberwareIconUrl(deck.os.id)}
            alt=""
            width="128"
            height="128"
          />
          <div>
            <h4 className="cd-os-name">
              {deck.os.name} <span className="cd-os-tier">{deck.tier}</span>
            </h4>
            <p className="cd-os-effect">{deck.os.effect}</p>
            <p className={deck.kind === 'cyberdeck' ? 'cd-os-slots' : 'cd-os-none'}>
              {cyberdeckText(deck)}
            </p>
            {ram !== undefined && (
              <p className="cd-os-ram">
                {ram.tier === deck.tier ? DECK_RAM : `${DECK_RAM} at ${ram.tier}`}{' '}
                <b className="effect-value">{ram.value}</b>
              </p>
            )}
          </div>
        </div>
      )}
      {deck.kind !== 'cyberdeck' && (
        <button type="button" onClick={onEditCyberware}>
          Install a cyberdeck on the Cyberware tab
        </button>
      )}
    </section>
  );
}

function QuickhackTile({
  build,
  index,
  selected,
  onOpen,
  onChange,
}: {
  readonly build: BuildView;
  readonly index: number;
  readonly selected: boolean;
  readonly onOpen: () => void;
  readonly onChange: Change;
}): JSX.Element {
  const slotted = build.quickhack(index);
  const name = quickhackSlotName(index);
  const content: TileContent =
    slotted === null
      ? { kind: 'empty' }
      : {
          kind: 'filled',
          picture: quickhackIconUrl(slotted.quickhack.id),
          rarity: tierRarity(slotted.tier),
          badge: quickhackTierLabel(slotted.tier),
        };
  return (
    <li className="cd-slot">
      <SlotTile
        id={slotTileId(index)}
        label={
          slotted === null
            ? `${name}: empty`
            : `${name}: ${slotted.quickhack.name} ${quickhackTierLabel(slotted.tier)}`
        }
        content={content}
        selected={selected}
        controls={selected ? 'cd-picker' : undefined}
        title={slotted === null ? undefined : quickhackTooltip(slotted.quickhack, slotted.tier)}
        onOpen={onOpen}
        remove={
          slotted === null
            ? undefined
            : {
                label: `Remove ${slotted.quickhack.name} from ${name}`,
                run: () => {
                  onChange((draft) => {
                    draft.removeQuickhack(index);
                  });
                },
              }
        }
      />
      <span className="cd-slot-caption" aria-hidden="true">
        {slotted === null ? 'Empty' : slotted.quickhack.name}
        {slotted !== null && <small>{slotted.ram} RAM</small>}
      </span>
    </li>
  );
}

// Every quickhack for one deck slot, with the slotted one's tier chips, each with its RAM cost at the
// tier it has or would go in at, and the reason beside one that cannot go in. The list stays open.
function QuickhackPicker({
  catalog,
  build,
  index,
  onChange,
  onClose,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly index: number;
  readonly onChange: Change;
  readonly onClose: () => void;
}): JSX.Element {
  const slotted = build.quickhack(index);
  const entries = catalog.inventory.quickhacks.map((quickhack): PickerEntry => {
    const current = quickhack === slotted?.quickhack;
    const block = current ? null : build.quickhackBlock(index, quickhack);
    const tier = current ? slotted.tier : (quickhack.tierList.at(-1) ?? quickhack.minTier);
    return {
      key: quickhack.id,
      name: quickhack.name,
      picture: quickhackIconUrl(quickhack.id),
      note: ramAt(quickhack, tier),
      reason: block === null ? null : quickhackBlockReason(block),
      current,
      details: <QuickhackDetails quickhack={quickhack} tier={tier} />,
      onPick: () => {
        onChange((draft) => {
          if (current) draft.removeQuickhack(index);
          else draft.slotQuickhack(index, quickhack);
        });
      },
    };
  });
  const name = quickhackSlotName(index);
  return (
    <ListPicker
      id="cd-picker"
      label={`Quickhacks for ${name}`}
      title={name}
      shape="square"
      entries={entries}
      onClose={onClose}
    >
      {slotted !== null && (
        <TierChips
          name={slotted.quickhack.name}
          tiers={slotted.quickhack.tierList}
          current={slotted.tier}
          label={quickhackTierLabel}
          canSet={(tier) => build.canSetQuickhackTier(index, tier)}
          onSet={(tier) => {
            onChange((draft) => {
              draft.setQuickhackTier(index, tier);
            });
          }}
        />
      )}
    </ListPicker>
  );
}

// The cyberdeck: the operating system from the build's cyberware and its quickhack slots, with the
// list picker beside them.
export function CyberdeckTab({
  catalog,
  build,
  onChange,
  onEditCyberware,
}: CyberdeckTabProps): JSX.Element {
  const [selected, setSelected] = useState<number | null>(null);
  const slots = build.quickhackSlots();
  const open = selected !== null && selected < slots ? selected : null;
  const close = (): void => {
    if (open === null) return;
    setSelected(null);
    document.getElementById(slotTileId(open))?.focus();
  };
  const anySlotted = Array.from({ length: slots }, (_, index) => build.quickhack(index)).some(
    (slotted) => slotted !== null,
  );
  return (
    <div
      className="cyberdeck"
      onKeyDown={(event) => {
        if (event.key === 'Escape') close();
      }}
    >
      <div className="cd-board">
        <div className="cd-left">
          <OperatingSystemCard build={build} onEditCyberware={onEditCyberware} />
          {slots > 0 && (
            <section className="cd-quickhacks" aria-label="Quickhacks">
              <h3 className="inv-head">Quickhacks</h3>
              <ul className="cd-slots">
                {Array.from({ length: slots }, (_, index) => (
                  <QuickhackTile
                    key={index}
                    build={build}
                    index={index}
                    selected={index === open}
                    onOpen={() => {
                      setSelected(index === open ? null : index);
                    }}
                    onChange={onChange}
                  />
                ))}
              </ul>
            </section>
          )}
        </div>
        <div className="cd-right">
          {open === null ? (
            slots > 0 && <p className="hint cd-hint">Pick a quickhack slot to see what it takes.</p>
          ) : (
            <QuickhackPicker
              key={open}
              catalog={catalog}
              build={build}
              index={open}
              onChange={onChange}
              onClose={close}
            />
          )}
        </div>
      </div>
      {slots > 0 && (
        <div className="cw-foot">
          <button
            type="button"
            disabled={!anySlotted}
            onClick={() => {
              setSelected(null);
              onChange((draft) => {
                draft.removeAllQuickhacks();
              });
            }}
          >
            Remove all quickhacks
          </button>
        </div>
      )}
    </div>
  );
}
