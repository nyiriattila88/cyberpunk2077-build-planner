import type { CyberwareId } from './cyberware';

type QuickhackCategory = 'combat' | 'control' | 'covert' | 'ultimate';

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
  // The cyberdeck the quickhack cannot be slotted without.
  readonly needs?: CyberwareId;
  // Our own wording of the base effect and what the upgrades add.
  readonly effect: string;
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
    effect:
      'Burns the enemy over time. Upgrades extend the burn, melt up to 40% armor and add Thermal damage to your attacks.',
  },
  {
    id: 'short-circuit',
    name: 'Short Circuit',
    category: 'combat',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 3, '2': 4, '3': 5, '4': 7, '5': 10, iconic: 10 },
    effect:
      'Deals damage, more to mechs, robots, drones and turrets. Upgrades extend control hacks, scale with Cyberware Malfunction and add an EMP effect.',
  },
  {
    id: 'contagion',
    name: 'Contagion',
    category: 'combat',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 5, '3': 6, '4': 9, '5': 12, iconic: 12 },
    effect:
      'Poisons the target over time and spreads to 2 enemies within 8 m, more at tier 3. Burn or Overheat detonates it at tier 4.',
  },
  {
    id: 'synapse-burnout',
    name: 'Synapse Burnout',
    category: 'combat',
    minTier: '3',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '3': 10, '4': 14, '5': 16, iconic: 16 },
    effect:
      'Heavy damage that grows 10% for each RAM unit spent, up to +300%. Cheaper after kills from tier 4.',
  },
  {
    id: 'reboot-optics',
    name: 'Reboot Optics',
    category: 'control',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 2, '2': 2, '3': 5, '4': 7, '5': 7, iconic: 7 },
    effect:
      'Resets detection and cuts enemy accuracy in combat for 8 to 15 s. Upgrades add headshot damage, blinding and RAM refunds.',
  },
  {
    id: 'cyberware-malfunction',
    name: 'Cyberware Malfunction',
    category: 'control',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 4, '4': 4, '5': 4, iconic: 4 },
    effect:
      'Disables enemy cyberware for 10 s and adds 5% damage taken per stack. Stacks up to 8 at tier 5, where it overloads for massive damage.',
  },
  {
    id: 'cripple-movement',
    name: 'Cripple Movement',
    category: 'control',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 4, '4': 6, '5': 6, iconic: 6 },
    effect:
      'Stops enemy movement and dodging for 12 s. Upgrades add melee damage and finisher setups.',
  },
  {
    id: 'weapon-glitch',
    name: 'Weapon Glitch',
    category: 'control',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 4, '4': 6, '5': 6, iconic: 6 },
    effect:
      "Jams the enemy's weapon for 14 s and cuts its accuracy. Upgrades extend it with target lock and blow the weapon up.",
  },
  {
    id: 'ping',
    name: 'Ping',
    category: 'covert',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 4, '2': 4, '3': 5, '4': 5, '5': 7, iconic: 4 },
    effect:
      'Untraceable. Reveals enemies and devices on the network for 8 to 16 s and speeds up Smart lock-on from tier 3.',
  },
  {
    id: 'bait',
    name: 'Bait',
    category: 'covert',
    minTier: '1',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '1': 2, '2': 3, '3': 3, '4': 4, '5': 4, iconic: 3 },
    effect:
      'Untraceable. Lures an enemy to you. Later tiers drop the alert, work in combat and redirect through cameras.',
  },
  {
    id: 'request-backup',
    name: 'Request Backup',
    category: 'covert',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 3, '4': 4, '5': 6, iconic: 3 },
    effect:
      'Untraceable. Calls an enemy within 10 to 30 m to the target, and up to 4 when the target is baited at tier 5.',
  },
  {
    id: 'memory-wipe',
    name: 'Memory Wipe',
    category: 'covert',
    minTier: '3',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '3': 8, '4': 10, '5': 32, iconic: 32 },
    effect:
      'Untraceable. The target stops noticing you and trace progress drops 25% outside combat. Tier 5 forces all enemies out of combat.',
  },
  {
    id: 'sonic-shock',
    name: 'Sonic Shock',
    category: 'covert',
    minTier: '2',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '2': 3, '3': 4, '4': 5, '5': 6, iconic: 2 },
    effect:
      'Untraceable. Deafens the target for 20 s. Upgrades jam its comms, hide it from allies and can knock it out.',
  },
  {
    id: 'cyberpsychosis',
    name: 'Cyberpsychosis',
    category: 'ultimate',
    minTier: '4',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '4': 22, '5': 22, iconic: 22 },
    effect:
      'Makes the enemy attack the nearest person or kill itself. Tier 5 adds duration and damage for each other quickhack on it.',
  },
  {
    id: 'suicide',
    name: 'Suicide',
    category: 'ultimate',
    minTier: '4',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '4': 24, '5': 24, iconic: 24 },
    effect:
      'Forces the enemy to shoot itself. RAM cost drops by 10 for 30 s after a melee finisher.',
  },
  {
    id: 'system-collapse',
    name: 'System Collapse',
    category: 'ultimate',
    minTier: '4',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '4': 28, '5': 28, iconic: 28 },
    effect:
      'Untraceable. Silently knocks the enemy out, and RAM cost drops by 12 after reducing trace progress.',
  },
  {
    id: 'detonate-grenade',
    name: 'Detonate Grenade',
    category: 'ultimate',
    minTier: '4',
    iconicVariant: true,
    phantomLiberty: false,
    ramCost: { '4': 24, '5': 24, iconic: 24 },
    effect:
      'Makes the enemy detonate its own grenade, which also pops weak spots of robots and turrets. Instant at tier 5.',
  },
  {
    id: 'blackwall-gateway',
    name: 'Blackwall Gateway',
    category: 'ultimate',
    minTier: '3',
    iconicVariant: false,
    phantomLiberty: true,
    ramCost: { '3': 12, '4': 12, '5': 12 },
    needs: 'militech-canto',
    effect:
      'Spreads to 3 enemies within 20 m and kills them through their cyberware, machines shut down. Each spread costs more RAM. Needs the Militech Canto cyberdeck.',
  },
] as const satisfies readonly QuickhackData[];

export type QuickhackId = (typeof QUICKHACKS)[number]['id'];
