import type { CyberwareId } from './cyberware';

// The game's four quickhack categories, in the order the quickhacks below are grouped by.
export const QUICKHACK_CATEGORIES = ['combat', 'control', 'covert', 'ultimate'] as const;

export type QuickhackCategory = (typeof QUICKHACK_CATEGORIES)[number];

// Tier 1 to 5, and the iconic variant that Phantom Liberty sells in Dogtown.
export const QUICKHACK_TIERS = ['1', '2', '3', '4', '5', 'iconic'] as const;

export type QuickhackTier = (typeof QUICKHACK_TIERS)[number];

export type QuickhackData = {
  readonly id: string;
  readonly name: string;
  readonly category: QuickhackCategory;
  // The lowest tier the quickhack comes in, it goes up to tier 5 and the iconic variant if there is one.
  readonly minTier: QuickhackTier;
  readonly iconicVariant: boolean;
  readonly phantomLiberty: boolean;
  // The wiki lists a cost where it changes, the cost between two steps repeats the one before.
  readonly ramCost: Readonly<Partial<Record<QuickhackTier, number>>>;
  // The cyberdeck that holds the quickhack for good, which is the only way to have it.
  readonly builtInto?: CyberwareId;
};

// The quickhacks that go into a cyberdeck slot. Device and vehicle hacks are left out: every
// cyberdeck comes with them and they take no slot. Grouped by category, and build codes will walk this order, so a new quickhack goes
// at the very end and an entry is never moved or removed.
export const QUICKHACKS = [
  {
    id: 'overheat',
    name: 'Overheat',
    category: 'combat',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 3, '2': 4, '3': 6, '4': 7, '5': 9, iconic: 9 },
  },
  {
    id: 'short-circuit',
    name: 'Short Circuit',
    category: 'combat',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 3, '2': 4, '3': 5, '4': 7, '5': 10, iconic: 10 },
  },
  {
    id: 'contagion',
    name: 'Contagion',
    category: 'combat',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 5, '3': 6, '4': 9, '5': 12, iconic: 12 },
  },
  {
    id: 'synapse-burnout',
    name: 'Synapse Burnout',
    category: 'combat',
    minTier: '3',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '3': 10, '4': 14, '5': 16, iconic: 16 },
  },
  {
    id: 'reboot-optics',
    name: 'Reboot Optics',
    category: 'control',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 2, '2': 2, '3': 5, '4': 7, '5': 7, iconic: 7 },
  },
  {
    id: 'cyberware-malfunction',
    name: 'Cyberware Malfunction',
    category: 'control',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 4, '4': 4, '5': 4, iconic: 4 },
  },
  {
    id: 'cripple-movement',
    name: 'Cripple Movement',
    category: 'control',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 4, '4': 6, '5': 6, iconic: 6 },
  },
  {
    id: 'weapon-glitch',
    name: 'Weapon Glitch',
    category: 'control',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 4, '4': 6, '5': 6, iconic: 6 },
  },
  {
    id: 'ping',
    name: 'Ping',
    category: 'covert',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 4, '2': 4, '3': 5, '4': 5, '5': 7, iconic: 4 },
  },
  {
    id: 'bait',
    name: 'Bait',
    category: 'covert',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 2, '2': 3, '3': 3, '4': 4, '5': 4, iconic: 3 },
  },
  {
    id: 'request-backup',
    name: 'Request Backup',
    category: 'covert',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 3, '4': 4, '5': 6, iconic: 3 },
  },
  {
    id: 'memory-wipe',
    name: 'Memory Wipe',
    category: 'covert',
    minTier: '3',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '3': 8, '4': 10, '5': 32, iconic: 32 },
  },
  {
    id: 'sonic-shock',
    name: 'Sonic Shock',
    category: 'covert',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 4, '4': 5, '5': 6, iconic: 2 },
  },
  {
    id: 'cyberpsychosis',
    name: 'Cyberpsychosis',
    category: 'ultimate',
    minTier: '4',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '4': 22, '5': 22, iconic: 22 },
  },
  {
    id: 'suicide',
    name: 'Suicide',
    category: 'ultimate',
    minTier: '4',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '4': 24, '5': 24, iconic: 24 },
  },
  {
    id: 'system-collapse',
    name: 'System Collapse',
    category: 'ultimate',
    minTier: '4',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '4': 28, '5': 28, iconic: 28 },
  },
  {
    id: 'detonate-grenade',
    name: 'Detonate Grenade',
    category: 'ultimate',
    minTier: '4',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '4': 24, '5': 24, iconic: 24 },
  },
  {
    id: 'blackwall-gateway',
    name: 'Blackwall Gateway',
    category: 'ultimate',
    minTier: '3',
    iconicVariant: false,
    phantomLiberty: true,
    ramCost: { '3': 12, '4': 12, '5': 12 },
    builtInto: 'militech-canto',
  },
] as const satisfies readonly QuickhackData[];

export type QuickhackId = (typeof QUICKHACKS)[number]['id'];
