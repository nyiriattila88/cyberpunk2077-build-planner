import { useState, type JSX } from 'react';
import type { BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import { atTier, type Cyberware, type CyberwareSlot } from '../catalog/cyberware-catalog';
import type { Tier } from '../data/cyberware';
import { effectsAt, knownEffectsTier } from '../catalog/effect-lines';
import { cyberwareIconUrl, treeIconUrl } from './asset-urls';
import {
  ATTUNED,
  attunementText,
  BETWEEN_TIERS,
  blockReason,
  CAPACITY_BONUS,
  effectsHeading,
  topTierNote,
  effectsTooltip,
  QUICKHACK_SLOTS,
  slotName,
  tierRange,
} from './cyberware-wording';
import { EffectLineList } from './effect-line-list';
import { tierValueText } from './effect-line-text';

type CyberwarePickerProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: CyberwareSlot;
  // Installs the item, or takes it out when the slot holds it already.
  readonly onPick: (item: Cyberware) => void;
  readonly onSetTier: (tier: Tier) => void;
  readonly onClose: () => void;
};

// The installed item's tiers, the current one pressed and those the capacity cannot take disabled.
function TierChips({
  build,
  slot,
  onSetTier,
}: {
  readonly build: BuildView;
  readonly slot: CyberwareSlot;
  readonly onSetTier: (tier: Tier) => void;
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
            onSetTier(tier);
          }}
        >
          {tier}
        </button>
      ))}
    </div>
  );
}

// What the item does at the tier it holds in this slot, or at the tier it would go in at.
export function CyberwareDetails({
  catalog,
  build,
  item,
  tier,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly item: Cyberware;
  readonly tier: Tier;
}): JSX.Element {
  const attunement = attunementText(item);
  const armor = atTier(item.armor, item, tier);
  const capacityBonus = atTier(item.capacityBonus, item, tier);
  const quickhackSlots = atTier(item.quickhackSlots, item, tier);
  const shown = knownEffectsTier(item, tier);
  const ramHere = atTier(item.ram, item, tier);
  const ramTier = ramHere === undefined || typeof ramHere === 'number' ? tier : item.tiers.highest;
  const ram = atTier(item.ram, item, ramTier);
  return (
    <div className="cw-details" aria-live="polite">
      <h4>{item.name}</h4>
      <p>{item.effect}</p>
      <h5>{effectsHeading(shown)}</h5>
      {shown !== tier && <p className="hint">{topTierNote(tier, shown)}</p>}
      <EffectLineList lines={effectsAt(item, shown)} rangeNote={BETWEEN_TIERS} />
      {item.attunement !== undefined && attunement !== null && (
        <div className="cw-attunement">
          <img src={treeIconUrl(item.attunement.attribute)} alt="" width={32} height={32} />
          <p>
            <b>{catalog.tree(item.attunement.attribute).name}</b> {ATTUNED}
            <br />
            {attunement}
          </p>
        </div>
      )}
      <dl>
        <div>
          <dt>Cost</dt>
          <dd>{build.cyberwareCost(item)}</dd>
        </div>
        <div>
          <dt>Tiers</dt>
          <dd>{tierRange(item)}</dd>
        </div>
        {armor !== undefined && (
          <div>
            <dt>Armor</dt>
            <dd>{armor}</dd>
          </div>
        )}
        {capacityBonus !== undefined && (
          <div>
            <dt>{CAPACITY_BONUS}</dt>
            <dd>+{capacityBonus}</dd>
          </div>
        )}
        {quickhackSlots !== undefined && (
          <div>
            <dt>{QUICKHACK_SLOTS}</dt>
            <dd>{quickhackSlots}</dd>
          </div>
        )}
        {ram !== undefined && (
          <div>
            <dt>{ramTier === tier ? 'RAM' : `RAM at ${ramTier}`}</dt>
            <dd title={typeof ram === 'number' ? undefined : BETWEEN_TIERS}>
              {tierValueText(ram)}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

// The items a slot can take, in place of the body or under the slot's system on a narrow screen. One
// click installs an item at its highest tier, one click on the installed item takes it out.
export function CyberwarePicker({
  catalog,
  build,
  slot,
  onPick,
  onSetTier,
  onClose,
}: CyberwarePickerProps): JSX.Element {
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState<Cyberware | null>(null);
  const installed = build.installed(slot)?.item ?? null;
  const name = slotName(catalog, slot);
  const needle = query.trim().toLowerCase();
  const items = catalog.cyberware
    .system(slot.system)
    .items.filter((item) => build.installBlock(slot, item)?.kind !== 'wrong-slot')
    .filter((item) => item.name.toLowerCase().includes(needle));
  const details = shown ?? installed ?? items[0] ?? null;
  // The installed item at the tier it holds, any other at the tier an install would give it.
  const tierOf = (item: Cyberware): Tier =>
    item === installed
      ? (build.installed(slot)?.tier ?? item.tiers.highest)
      : build.installTier(item);
  return (
    <section
      id="cw-picker"
      className="cw-picker"
      aria-label={`Cyberware for ${name}`}
      onKeyDown={(event) => {
        if (event.key !== 'Escape') return;
        event.stopPropagation();
        onClose();
      }}
    >
      <div className="cw-picker-head">
        <h3>{name}</h3>
        <button type="button" className="cw-close" aria-label="Close" onClick={onClose}>
          ×
        </button>
      </div>
      <TierChips build={build} slot={slot} onSetTier={onSetTier} />
      <input
        type="search"
        className="cw-search"
        placeholder="Search"
        aria-label={`Search ${catalog.cyberware.system(slot.system).name} cyberware`}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
        }}
      />
      <ul className="cw-items">
        {items.map((item) => {
          const here = item === installed;
          const block = here ? null : build.installBlock(slot, item);
          return (
            <li key={item.id}>
              <button
                type="button"
                className={`cw-item${here ? ' installed' : ''}${block === null ? '' : ' blocked'}`}
                aria-pressed={here}
                aria-disabled={block !== null}
                title={`${effectsTooltip(item, tierOf(item))}${here ? '\nClick to remove' : ''}`}
                onClick={() => {
                  if (block === null) onPick(item);
                }}
                onMouseEnter={() => {
                  setShown(item);
                }}
                onFocus={() => {
                  setShown(item);
                }}
              >
                <img src={cyberwareIconUrl(item.id)} alt="" loading="lazy" width="48" height="48" />
                <span className="cw-item-name">{item.name}</span>
                <span className="cw-item-cost">{build.cyberwareCost(item)}</span>
                {block !== null && (
                  <span className="cw-item-reason">{blockReason(catalog, block)}</span>
                )}
              </button>
            </li>
          );
        })}
        {items.length === 0 && <li className="hint">Nothing matches.</li>}
      </ul>
      {details !== null && (
        <CyberwareDetails catalog={catalog} build={build} item={details} tier={tierOf(details)} />
      )}
    </section>
  );
}
