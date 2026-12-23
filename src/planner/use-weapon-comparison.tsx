import type { ReactNode } from 'react';
import type { BuildView } from '../build/build';
import type { Catalog } from '../catalog/catalog';
import type { Cyberware } from '../catalog/cyberware-catalog';
import type { Weapon } from '../catalog/inventory-catalog';
import type { ArmWeapon } from '../data/cyberware';
import { ArmWeaponDescription, ArmWeaponFacts } from './arm-weapon';
import { armWeaponIconUrl, weaponIconUrl } from './asset-urls';
import { ARM_WEAPON, weaponClassLabel, weaponKindLabel } from './inventory-wording';
import type { PickerEntry } from './list-picker';
import { WeaponCard } from './popup-cards';
import { tierRarity } from './tile-rarity';
import { useComparison } from './use-comparison';
import {
  WeaponComparisonPanel,
  type ComparedWeapon,
  type EquipOffer,
} from './weapon-comparison-panel';
import { WeaponModFacts } from './weapon-facts';
import { filterArmWeapons, filterWeapons, type WeaponFilter } from './weapon-filter';
import { barScale } from './weapon-stats';

type WeaponComparison = {
  readonly comparing: boolean;
  readonly setComparing: (on: boolean) => void;
  // What the list shows while comparing: a click on an entry marks it.
  readonly entries: readonly PickerEntry[];
  readonly panel: ReactNode;
};

type WeaponComparisonOptions = {
  readonly catalog: Catalog;
  readonly build: BuildView;
  readonly filter: WeaponFilter;
  // What the picker's slot holds, which the comparison starts from.
  readonly held: Weapon | Cyberware | null;
  // What the picker makes of a weapon and of an arm weapon, one of which its slot does not take.
  readonly offerWeapon: (weapon: Weapon) => EquipOffer;
  readonly offerArmWeapon: (item: Cyberware) => EquipOffer;
};

const armKindText = ({ kind }: ArmWeapon): string =>
  [ARM_WEAPON.slot, ...(kind === null ? [] : [weaponKindLabel(kind)])].join(' · ');

const weaponKindText = (weapon: Weapon): string =>
  [
    weaponClassLabel(weapon.class),
    weaponKindLabel(weapon.kind),
    ...(weapon.iconic ? ['Iconic'] : []),
  ].join(' · ');

// The Compare box of the weapon list and of the arm weapon list. While it is on, either list holds
// every arm weapon and every weapon, so any two can be marked, and the panel under it compares them.
// An arm weapon comes first, where it is seen. Comparing puts nothing in, so nothing is greyed.
export function useWeaponComparison({
  catalog,
  build,
  filter,
  held,
  offerWeapon,
  offerArmWeapon,
}: WeaponComparisonOptions): WeaponComparison {
  const { comparing, marked, setComparing, mark } = useComparison(held?.id ?? null);
  if (!comparing) return { comparing, setComparing, entries: [], panel: undefined };

  const { weapons } = catalog.inventory;
  const { armWeapons } = catalog.cyberware;
  const markable = (item: Weapon | Cyberware) => ({
    key: item.id,
    name: item.name,
    iconic: item.iconic === true,
    reason: null,
    current: marked.includes(item.id),
    onPick: () => {
      mark(item.id);
    },
  });
  const entries = [
    ...filterArmWeapons(armWeapons, filter).map((item): PickerEntry => ({
      ...markable(item),
      picture: armWeaponIconUrl(item.id),
      note: ARM_WEAPON.slot,
      details: (
        <ArmWeaponDescription
          catalog={catalog}
          build={build}
          item={item}
          tier={build.installTier(item)}
        />
      ),
    })),
    ...filterWeapons(weapons, filter).map((weapon): PickerEntry => ({
      ...markable(weapon),
      picture: weaponIconUrl(weapon.id),
      note: weaponClassLabel(weapon.class),
      details: <WeaponCard catalog={catalog} weapon={weapon} tier={weapon.tiers.max} />,
    })),
  ];

  // Each at the tier equipping gives it.
  const comparedArmWeapon = (item: Cyberware, stats: ArmWeapon): ComparedWeapon => {
    const tier = build.installTier(item);
    return {
      id: item.id,
      name: item.name,
      picture: armWeaponIconUrl(item.id),
      rarity: tierRarity(tier),
      kind: armKindText(stats),
      stats,
      facts: <ArmWeaponFacts catalog={catalog} item={item} tier={tier} />,
      offer: offerArmWeapon(item),
    };
  };
  const comparedWeapon = (weapon: Weapon): ComparedWeapon => ({
    id: weapon.id,
    name: weapon.name,
    picture: weaponIconUrl(weapon.id),
    rarity: tierRarity(weapon.tiers.max),
    kind: weaponKindText(weapon),
    stats: weapon,
    facts: <WeaponModFacts weapon={weapon} />,
    offer: offerWeapon(weapon),
  });
  const compared = marked.flatMap((id): readonly ComparedWeapon[] => {
    const item = armWeapons.find((arm) => arm.id === id);
    if (item?.armWeapon) return [comparedArmWeapon(item, item.armWeapon)];
    const weapon = weapons.find((other) => other.id === id);
    return weapon === undefined ? [] : [comparedWeapon(weapon)];
  });
  return {
    comparing,
    setComparing,
    entries,
    panel: <WeaponComparisonPanel scale={barScale(catalog)} marked={compared} />,
  };
}
