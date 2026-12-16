import type { CyberwareId, SystemId } from './cyberware';
import type { PerkId } from './perks';

export type SystemData = {
  readonly id: SystemId;
  readonly name: string;
};

export type SlotData = {
  readonly id: string;
  readonly system: SystemId;
  // The perk level that opens the slot. Without it the slot stays empty.
  readonly unlock?: { readonly perk: PerkId; readonly level: number };
  // The one item the slot takes, which then goes into no other slot of its system.
  readonly only?: CyberwareId;
};

export const CYBERWARE_SYSTEMS = [
  { id: 'operating-system', name: 'Operating System' },
  { id: 'frontal-cortex', name: 'Frontal Cortex' },
  { id: 'arms', name: 'Arms' },
  { id: 'skeleton', name: 'Skeleton' },
  { id: 'nervous-system', name: 'Nervous System' },
  { id: 'integumentary-system', name: 'Integumentary System' },
  { id: 'face', name: 'Face' },
  { id: 'hands', name: 'Hands' },
  { id: 'circulatory-system', name: 'Circulatory System' },
  { id: 'legs', name: 'Legs' },
] as const satisfies readonly SystemData[];

// The slots in the order a build code walks them. The operating system comes first because Chrome
// Compressor raises the capacity every later slot is checked against. A slot is never moved or
// removed, a new one goes last.
export const CYBERWARE_SLOTS = [
  { id: 'operating-system-1', system: 'operating-system' },
  { id: 'frontal-cortex-1', system: 'frontal-cortex' },
  { id: 'frontal-cortex-2', system: 'frontal-cortex' },
  { id: 'frontal-cortex-3', system: 'frontal-cortex' },
  { id: 'arms-1', system: 'arms' },
  { id: 'skeleton-1', system: 'skeleton' },
  { id: 'skeleton-2', system: 'skeleton' },
  { id: 'skeleton-3', system: 'skeleton', unlock: { perk: 'license-to-chrome', level: 3 } },
  { id: 'nervous-system-1', system: 'nervous-system' },
  { id: 'nervous-system-2', system: 'nervous-system' },
  { id: 'nervous-system-3', system: 'nervous-system' },
  { id: 'integumentary-system-1', system: 'integumentary-system' },
  { id: 'integumentary-system-2', system: 'integumentary-system' },
  { id: 'integumentary-system-3', system: 'integumentary-system' },
  { id: 'face-1', system: 'face' },
  // Phantom Liberty's main story installs the faceplate in a Face slot of its own.
  { id: 'face-2', system: 'face', only: 'behavioral-imprint-synced-faceplate' },
  { id: 'hands-1', system: 'hands' },
  { id: 'hands-2', system: 'hands', unlock: { perk: 'ambidextrous', level: 1 } },
  { id: 'circulatory-system-1', system: 'circulatory-system' },
  { id: 'circulatory-system-2', system: 'circulatory-system' },
  { id: 'circulatory-system-3', system: 'circulatory-system' },
  { id: 'legs-1', system: 'legs' },
] as const satisfies readonly SlotData[];

export type SlotId = (typeof CYBERWARE_SLOTS)[number]['id'];

// The slot whose arm weapon the weapon wheel holds as a fourth weapon (ADR 0031).
export const ARM_WEAPON_SLOT: SlotId = 'arms-1';
