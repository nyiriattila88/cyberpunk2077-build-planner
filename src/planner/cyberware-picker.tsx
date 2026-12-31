import { Fragment, useState, type JSX, type ReactNode } from 'react';
import type { BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import { atTier, type Cyberware, type CyberwareSlot } from '../catalog/cyberware-catalog';
import type { Tier } from '../data/cyberware';
import type { AttributeId } from '../data/trees';
import { effectsAt } from '../catalog/effect-lines';
import { cyberwareIconUrl, treeIconUrl } from './asset-urls';
import { filterCyberware, offeredAttunements } from './cyberware-filter';
import {
  ATTUNED,
  attunementTexts,
  BETWEEN_TIERS,
  blockReason,
  BUFFER_SIZE,
  CAPACITY_BONUS,
  capacityCostText,
  EFFECTS_HEADING,
  ICONIC,
  QUICKHACK_SLOTS,
  slotName,
} from './cyberware-wording';
import { EffectLineList } from './effect-line-list';
import { tierValueText } from './effect-line-text';
import { MultiSelect } from './multi-select';
import { SearchField } from './search-field';
import { StressedText } from './stressed-text';

type CyberwarePickerProps = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly slot: CyberwareSlot;
  // Installs the item, or takes it out when the slot holds it already.
  readonly onPick: (item: Cyberware) => void;
  readonly onClose: () => void;
};

// What the item does at its top tier, where the build keeps it: its numbers first, as the wiki's
// infobox lists them, then its effects. `children` are further numbers, such as an arm weapon's bars.
export function CyberwareDetails({
  catalog,
  build,
  item,
  tier,
  children,
}: {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly item: Cyberware;
  readonly tier: Tier;
  readonly children?: ReactNode;
}): JSX.Element {
  const attuned = item.attunements[0];
  const armor = atTier(item.armor, item, tier);
  const capacityBonus = atTier(item.capacityBonus, item, tier);
  const quickhackSlots = atTier(item.quickhackSlots, item, tier);
  const ram = atTier(item.ram, item, tier);
  const buffer = atTier(item.buffer, item, tier);
  return (
    <div className="cw-details" aria-live="polite">
      <h4>{item.name}</h4>
      {item.iconic === true && <p className="cw-iconic">{ICONIC}</p>}
      <p>
        <StressedText text={item.effect} />
      </p>
      <dl>
        <div>
          <dt>Cyberware capacity</dt>
          <dd>{capacityCostText(catalog, item, build.cyberwareCost(item))}</dd>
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
            <dt>RAM</dt>
            <dd title={typeof ram === 'number' ? undefined : BETWEEN_TIERS}>
              {tierValueText(ram)}
            </dd>
          </div>
        )}
        {buffer !== undefined && (
          <div>
            <dt>{BUFFER_SIZE}</dt>
            <dd title={typeof buffer === 'number' ? undefined : BETWEEN_TIERS}>
              {tierValueText(buffer)}
            </dd>
          </div>
        )}
      </dl>
      {children}
      <h5>{EFFECTS_HEADING}</h5>
      <EffectLineList lines={effectsAt(item, tier)} rangeNote={BETWEEN_TIERS} />
      {attuned !== undefined && (
        <div className="cw-attunement">
          <img src={treeIconUrl(attuned.attribute)} alt="" width={32} height={32} />
          <p>
            <b>{catalog.tree(attuned.attribute).name}</b> {ATTUNED}
            {attunementTexts(item).map((text) => (
              <Fragment key={text}>
                <br />
                <StressedText text={text} />
              </Fragment>
            ))}
          </p>
        </div>
      )}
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
  onClose,
}: CyberwarePickerProps): JSX.Element {
  const [query, setQuery] = useState('');
  const [attributes, setAttributes] = useState<readonly AttributeId[]>([]);
  const [shown, setShown] = useState<Cyberware | null>(null);
  const installed = build.installed(slot)?.item ?? null;
  const name = slotName(catalog, slot);
  const fitting = catalog.cyberware
    .system(slot.system)
    .items.filter((item) => build.installBlock(slot, item)?.kind !== 'wrong-slot');
  const offered = offeredAttunements(fitting);
  const items = filterCyberware(fitting, { attributes, query });
  const details = shown ?? installed ?? items[0] ?? null;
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
      <div className="cw-filters">
        {offered.length > 0 && (
          <MultiSelect
            label="Attunement"
            allText="All attunements"
            pluralText="attunements"
            groups={[
              {
                label: null,
                options: offered.map((id) => ({ value: id, label: catalog.tree(id).name })),
              },
            ]}
            chosen={attributes}
            onChange={setAttributes}
          />
        )}
        <SearchField
          label={`Search ${catalog.cyberware.system(slot.system).name} cyberware`}
          value={query}
          onChange={setQuery}
        />
      </div>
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
                title={here ? 'Click to remove' : undefined}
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
                <span className="cw-item-name">
                  {item.name}
                  {item.iconic === true && <small className="cw-item-iconic">{ICONIC}</small>}
                </span>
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
        <CyberwareDetails
          catalog={catalog}
          build={build}
          item={details}
          tier={build.installTier(details)}
        />
      )}
    </section>
  );
}
