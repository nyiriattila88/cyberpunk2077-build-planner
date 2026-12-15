import type { CyberwareId, Tier } from './cyberware';
import type { EffectLineData } from './effect-lines';

// What every cyberware item does, per tier, in our own words with the wiki's numbers. An item with
// no line has only the short summary in `effect`. The sources and the readings are in docs/data.md.
export const CYBERWARE_EFFECTS: Readonly<Record<CyberwareId, readonly EffectLineData<Tier>[]>> = {
  'arasaka-shadow': [
    {
      text: 'Breach Protocol buffer of {buffer}.',
      values: {
        buffer: [0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4],
      },
    },
    { text: 'Quickhacks enemies and devices while you scan.' },
    {
      text: 'Enemies need {trace}% longer to trace you.',
      from: 'T2',
      values: { trace: [40, 40, 40, 40, 40, 40, 40, 60, 100] },
    },
    { text: 'Covert quickhacks cost 2 RAM less.', from: 'T3' },
    { text: 'A takedown gives back 5 RAM.', from: 'T4' },
    { text: 'During Overclock quickhacks still start a trace but no longer raise it.', from: 'T5' },
  ],
  'biodyne-berserk': [
    {
      text: 'While active: {reduction}% damage reduction and Health never falls under 25%.',
      values: {
        reduction: [30, 30, 35, 35, 40, 40, 45, 45, 50],
      },
    },
    { text: 'While active: melee only, no items, no Stamina cost.' },
    {
      text: 'While active: {speed}% faster attacks, +{crit}% crit chance and +100% crit damage.',
      values: {
        speed: [15, 15, 20, 20, 25, 25, 30, 30, 30],
        crit: [5, 5, 10, 10, 15, 15, 20, 20, 20],
      },
    },
    { text: 'When it ends: 25% Health back for every enemy neutralized during it.' },
    {
      text: 'Lasts {duration} s, cooldown {cooldown} s.',
      values: {
        duration: [8, 8, 9, 9, 10, 10, 11, 11, 11],
        cooldown: [60, 55, 55, 50, 50, 45, 45, 40, 35],
      },
    },
  ],
  'biotech-sigma': [
    {
      text: 'Breach Protocol buffer of {buffer}.',
      values: {
        buffer: [1, 2, 2, 3, 3, 4, 4, 4, 4],
      },
    },
    { text: 'Quickhacks enemies and devices while you scan.' },
    {
      text: 'Combat quickhacks last {duration}% longer.',
      values: { duration: [15, 15, 15, 15, 15, 15, 15, 30, 60] },
    },
    { text: 'Damage over time from quickhacks is 10% higher.', from: 'T3' },
    {
      text: 'Monowire deals 25% more damage to enemies under a quickhack damage over time.',
      from: 'T4',
    },
    { text: 'Overclock refills the duration of running quickhack damage over time.', from: 'T5' },
  ],
  'chrome-compressor': [
    {
      text: 'Raises the cyberware capacity by {capacity}.',
      values: {
        capacity: [40, 43, 47, 50, 54, 57, 61, 65, 70],
      },
    },
  ],
  'dynalar-sandevistan': [
    { text: 'While active: time runs 50% slower for everyone but you.' },
    {
      text: 'While active: +{crit}% crit chance and +{critDamage}% crit damage.',
      values: {
        crit: [5, 5, 10, 10, 10, 10, 15, 15, 15],
        critDamage: [5, 5, 5, 5, 10, 10, 15, 15, 15],
      },
    },
    { text: 'Lasts up to 8 s, cooldown 55 s.' },
  ],
  'militech-apogee': [
    { text: 'Starts at any charge. While active: time runs 85% slower for everyone but you.' },
    {
      text: 'While active: +{bonus}% headshot damage, crit chance and crit damage.',
      values: { bonus: [15, 17, 20] },
    },
    { text: 'A kill while active: 10% more duration and 22% Stamina.' },
    { text: 'Lasts up to 6 s, cooldown {cooldown} s.', values: { cooldown: [30, 25, 25] } },
  ],
  'militech-berserk': [
    { text: 'While active: immune to all damage, melee only, no items, no Stamina cost.' },
    {
      text: 'While active: {speed}% faster attacks and {move}% faster movement.',
      values: { speed: [25, 25, 30, 30, 30], move: [15, 15, 20, 20, 20] },
    },
    { text: 'While active: more damage the lower your Health, up to +50% at 20% Health.' },
    { text: 'When it ends: 25% Health back for every enemy neutralized during it.' },
    {
      text: 'Lasts {duration} s, cooldown {cooldown} s.',
      values: {
        duration: [11, 11, 12, 12, 12],
        cooldown: [40, 35, 35, 30, 25],
      },
    },
  ],
  'militech-canto': [
    { text: 'Quickhacks enemies and devices while you scan.' },
    { text: 'Opens the Blackwall Gateway quickhack.' },
  ],
  'militech-falcon': [
    { text: 'Starts at any charge. While active: time runs 70% slower for everyone but you.' },
    {
      text: 'While active: +{damage}% damage, +{crit}% crit chance and +{critDamage}% crit damage.',
      values: {
        damage: [5, 5, 10, 10, 10],
        crit: [5, 5, 10, 10, 15],
        critDamage: [5, 5, 5, 10, 10],
      },
    },
    {
      text: 'A kill while active: 5% more duration and {health}% Health.',
      values: { health: [10, 10, 10, 10, 12] },
    },
    {
      text: 'Lasts up to {duration} s, cooldown {cooldown} s.',
      values: {
        duration: [9, 9, 10, 10, 10],
        cooldown: [40, 35, 35, 35, 30],
      },
    },
  ],
  'militech-paraline': [
    {
      text: 'Breach Protocol buffer of {buffer}.',
      values: {
        buffer: [0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4],
      },
    },
    { text: 'Quickhacks enemies and devices while you scan.' },
    { text: 'Quickhacks deal 10% more damage.', from: 'T2' },
    { text: 'Monowire deals 2% more damage for every RAM unit spent, up to 30%.', from: 'T3' },
    { text: 'Hitting the target with a Smart weapon speeds up a quickhack upload.', from: 'T4' },
    {
      text: 'During Overclock Smart weapons and Monowire add {bonus}% of their damage as Electrical damage.',
      from: 'T5',
      values: { bonus: [25, 40, 60] },
    },
  ],
  'moore-tech-berserk': [
    {
      text: 'While active: {reduction}% damage reduction and Health never falls under 25%.',
      values: {
        reduction: [30, 30, 35, 35, 40, 40, 45, 45, 50],
      },
    },
    { text: 'While active: melee only, no items, no Stamina cost.' },
    { text: 'When it ends: 25% Health back for every enemy neutralized during it.' },
    {
      text: 'Lasts {duration} s, cooldown {cooldown} s.',
      values: {
        duration: [8, 8, 9, 9, 10, 10, 11, 11, 11],
        cooldown: [60, [60, 25], [60, 25], [60, 25], [60, 25], [60, 25], [60, 25], [60, 25], 25],
      },
    },
  ],
  'netwatch-netdriver': [
    { text: 'Breach Protocol buffer of 4.' },
    { text: 'Quickhacks enemies and devices while you scan.' },
    { text: 'Quickhacks sent through cameras are 20% harder to trace.' },
    { text: 'Device and vehicle quickhacks cost half the RAM.' },
    {
      text: 'Combat quickhacks sent through devices: {damage}% more damage and {duration}% longer effects.',
      values: { damage: [15, 30, 30], duration: [20, 20, 50] },
    },
  ],
  'qiant-warp-dancer': [
    { text: 'While active: time runs 20% slower for everyone but you.' },
    {
      text: 'While active: +{chance}% mitigation chance and +{strength}% mitigation strength.',
      values: {
        chance: [14, 14, 18, 18, 24, 24, 24],
        strength: [7, 7, 9, 9, 12, 12, 15],
      },
    },
    {
      text: 'While active: {resist}% resistance to Thermal, Chemical and Electrical damage.',
      values: { resist: [30, 35, 40, 45, 50, 55, 60] },
    },
    {
      text: 'Lasts up to {duration} s, cooldown {cooldown} s.',
      values: {
        duration: [9, 9, 9, 9, 10, 10, 10],
        cooldown: [70, 65, 65, 60, 60, 50, 40],
      },
    },
  ],
  'raven-microcyber': [
    {
      text: 'Breach Protocol buffer of {buffer}.',
      values: {
        buffer: [2, 3, 3, 4, 4, 4, 4],
      },
    },
    { text: 'Quickhacks enemies and devices while you scan.' },
    {
      text: 'Quickhacks that spread reach {spread}% farther.',
      values: { spread: [40, 40, 40, 40, 40, 65, 100] },
    },
    { text: 'Quickhacks spread when the upload starts, not when it ends.', from: 'T4' },
    {
      text: 'During Overclock every quickhack has a 15% chance to spread to 2 more enemies.',
      from: 'T5',
    },
  ],
  'tetratronic-rippler': [
    {
      text: 'Breach Protocol buffer of {buffer}.',
      values: {
        buffer: [1, [1, 4], [1, 4], [1, 4], [1, 4], [1, 4], [1, 4], [1, 4], 4, 4, 4],
      },
    },
    { text: 'Quickhacks enemies and devices while you scan.' },
    { text: 'Weapons deal 15% more damage to enemies under a non-Combat quickhack.', from: 'T2' },
    {
      text: 'A Combat quickhack queued right before a non-Combat one deals 40% more damage.',
      from: 'T3',
    },
    { text: '+{ram} max RAM.', from: 'T4', values: { ram: [5, 5, 5, 8, 12] } },
    {
      text: 'Overclock uploads Reboot Optics and Weapon Glitch to every enemy within 8 m.',
      from: 'T5',
    },
  ],
  'zetatech-berserk': [
    {
      text: 'While active: {reduction}% damage reduction and Health never falls under 25%.',
      values: { reduction: [35, 35, 40, 40, 45, 45, 50] },
    },
    { text: 'While active: melee only, no items, no Stamina cost.' },
    {
      text: 'While active: {speed}% faster attacks and {fall}% less fall damage.',
      values: {
        speed: [10, 10, 15, 15, 20, 20, 20],
        fall: [20, 20, 25, 25, 30, 30, 30],
      },
    },
    { text: 'When it ends: 25% Health back for every enemy neutralized during it.' },
    {
      text: 'Lasts {duration} s, cooldown {cooldown} s.',
      values: {
        duration: [9, 9, 10, 10, 11, 11, 11],
        cooldown: [45, 40, 40, 35, 35, 30, 25],
      },
    },
  ],
  'zetatech-sandevistan': [
    {
      text: 'While active: time runs 30% slower for everyone but you, +{damage}% damage.',
      values: { damage: [3, 3, 6, 6, 9, 9, 12, 12, 12] },
    },
    {
      text: 'In midair: time runs 60% slower, +{damage}% damage, +{headshot}% headshot and weak spot damage, 30% less fall damage.',
      values: {
        damage: [6, 6, 12, 12, 18, 18, 24, 24, 24],
        headshot: [25, 25, 30, 30, 35, 35, 40, 40, 40],
      },
    },
    { text: 'Lasts up to 6 s, cooldown 45 s.' },
  ],
  axolotl: [
    {
      text: 'Every neutralized enemy cuts all cyberware cooldowns by {cut}% at once.',
      values: { cut: [5, 5.5, 6.5, 7, 7.5] },
    },
  ],
  bioconductor: [
    {
      text: 'Quickhacks can crit, with +{crit}% crit chance.',
      values: {
        crit: [15, 17, 20, 22, 25, 27, 30, 32, 35, 35, 35],
      },
    },
    { text: '4 max RAM less.' },
  ],
  'camillo-ram-manager': [
    {
      text: 'When free RAM falls to {threshold}% of the max, {recover}% of the max RAM comes back at once.',
      values: { threshold: [15, [15, 20], 20, 20, 20], recover: [20, [20, 23], 23, 23, 23] },
    },
    { text: '+2 max RAM. Cooldown 80 s.' },
  ],
  'cox-2-cybersomatic-optimizer': [
    {
      text: 'Quickhacks can crit, with +{crit}% crit chance.',
      values: { crit: [80, 85, 90, 95, 100, 100, 100] },
    },
    {
      text: '{ram} max RAM less.',
      values: { ram: [8, 8, 8, 8, 8, 6, 4] },
    },
  ],
  'ex-disk': [
    {
      text: '+{ram} max RAM and {upload}% faster quickhack uploads.',
      values: {
        ram: [4, 4, 5, 5, 6, 6, 6],
        upload: [20, 23, 25, 27, 30, 32, 35],
      },
    },
  ],
  'kerenzikov-boost-system': [
    {
      text: 'While Kerenzikov runs: shooting costs no Stamina and time runs {slow}% slower.',
      values: { slow: [5, 7, 10, 12, 15, 15, 15] },
    },
  ],
  'mechatronic-core': [
    {
      text: '{damage}% more damage to drones, robots, mechs and turrets.',
      values: {
        damage: [15, 17, 20, 22, 25, 27, 30, 32, 35, 37, 40],
      },
    },
    {
      text: '+{ram} max RAM.',
      values: {
        ram: [1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2],
      },
    },
  ],
  'memory-boost': [
    {
      text: 'Every neutralized enemy gives back {ram} RAM.',
      values: {
        ram: [0.4, 0.45, 0.7, 0.75, 1, 1.05, 1.25, 1.25, 1.25],
      },
    },
    { text: '+1 max RAM.' },
  ],
  'newton-module': [
    {
      text: 'Every neutralized enemy cuts all cyberware cooldowns by {cut}% at once.',
      values: {
        cut: [0.3, 0.4, 0.6, 0.65, 0.8, 0.85, 1, 1.05, 1.25, 1.3, 1.35],
      },
    },
  ],
  'quantum-tuner': [
    {
      text: 'When another cyberware is used up, its cooldown drops by up to {seconds} s. Recharges in 60 s outside combat.',
      values: { seconds: [30, 40, 50] },
    },
    { text: 'Every other cyberware cools down {cut}% faster.', values: { cut: [10, 12, 15] } },
  ],
  'ram-reallocator': [
    {
      text: 'When free RAM falls to {threshold}% of the max, {recover}% of the max RAM comes back at once.',
      values: {
        threshold: [20, 20, 20, 20, 20],
        recover: [35, 38, 40, 42, 45],
      },
    },
    {
      text: '+2 max RAM. Cooldown {cooldown} s.',
      values: { cooldown: [[95, 85], [95, 85], [95, 85], [95, 85], 85] },
    },
  ],
  'ram-upgrade': [
    {
      text: 'RAM recovers {rate} more units a second.',
      values: {
        rate: [
          0.05,
          [0.05, 0.2],
          [0.05, 0.2],
          [0.05, 0.2],
          [0.05, 0.2],
          [0.05, 0.2],
          [0.05, 0.2],
          [0.05, 0.2],
          0.2,
          0.2,
          0.2,
        ],
      },
    },
    { text: '+{ram} max RAM.', values: { ram: [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2] } },
  ],
  'self-ice': [
    {
      text: 'Blocks one enemy quickhack by itself, cooldown {cooldown} s.',
      values: { cooldown: [45, 42, 37, 34, 29, 26, 20] },
    },
    { text: '+{ram} max RAM.', values: { ram: [1, 1, 2, 2, 2, 2, 2] } },
  ],
  'electrifying-gorilla-arms': [
    {
      text: 'Melee hits deal Electrical damage with a {chance}% chance to shock.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    {
      text: '+{body} Body in attribute checks.',
      values: { body: [1, 1, 2, 2, 4, 4, 6, 6, 6] },
    },
  ],
  'electrifying-mantis-blades': [
    {
      text: 'Melee hits deal Electrical damage with a {chance}% chance to shock.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    { text: 'Leap at an enemy in range for a heavy hit.' },
  ],
  'electrifying-monowire': [
    {
      text: 'Hits deal Electrical damage with a {chance}% chance to shock.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    { text: 'Has a slot for a Control quickhack, uploaded to every enemy it hits.' },
  ],
  'electrifying-projectile-launch-system': [
    { text: 'Fires an explosive shell that deals heavy Electrical damage.' },
    { text: 'A charged shot: 30% more damage, 25% larger blast, 100% more chance to shock.' },
  ],
  'gorilla-arms': [
    {
      text: 'Melee hits deal Physical damage with a {chance}% chance to cause bleeding.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    {
      text: '+{body} Body in attribute checks.',
      values: { body: [1, 1, 2, 2, 4, 4, 6, 6, 6] },
    },
  ],
  'mantis-blades': [
    {
      text: 'Melee hits deal Physical damage with a {chance}% chance to cause bleeding.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    { text: 'Leap at an enemy in range for a heavy hit.' },
  ],
  'maxtac-mantis-blades': [
    {
      text: 'Melee hits deal Physical damage with a {chance}% chance to cause bleeding.',
      values: { chance: [15, 15, 20, 20, 20] },
    },
    {
      text: 'Killing a bleeding enemy gives back {health}% Health.',
      values: { health: [6, [6, 7.5], 7.5, 7.5, 7.5] },
    },
    { text: 'Leap at an enemy in range for a heavy hit.' },
  ],
  monowire: [
    {
      text: 'Hits deal Physical damage with a {chance}% chance to cause bleeding.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    { text: 'With the Jailbreak perk it takes a Control quickhack, uploaded by charged hits.' },
  ],
  'projectile-launch-system': [
    { text: 'Fires an explosive shell that deals heavy Physical damage.' },
    { text: 'A charged shot: 30% more damage, 25% larger blast, 40% more chance to dismember.' },
  ],
  'thermal-gorilla-arms': [
    {
      text: 'Melee hits deal Thermal damage with a {chance}% chance to burn.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    {
      text: '+{body} Body in attribute checks.',
      values: { body: [1, 1, 2, 2, 4, 4, 6, 6, 6] },
    },
  ],
  'thermal-mantis-blades': [
    {
      text: 'Melee hits deal Thermal damage with a {chance}% chance to burn.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    { text: 'Leap at an enemy in range for a heavy hit.' },
  ],
  'thermal-monowire': [
    {
      text: 'Hits deal Thermal damage with a {chance}% chance to burn.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    { text: 'Has a slot for a Control quickhack, uploaded to the enemies it hits.' },
  ],
  'thermal-projectile-launch-system': [
    {
      text: 'Fires an explosive shell that deals heavy Thermal damage, with a small chance to burn.',
    },
    { text: 'A charged shot: 30% more damage, 25% larger blast, 30% more chance to burn.' },
  ],
  'toxic-gorilla-arms': [
    {
      text: 'Melee hits deal Chemical damage with a {chance}% chance to poison.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    {
      text: '+{body} Body in attribute checks.',
      values: { body: [1, 1, 2, 2, 4, 4, 6, 6, 6] },
    },
  ],
  'toxic-mantis-blades': [
    {
      text: 'Melee hits deal Chemical damage with a {chance}% chance to poison.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    { text: 'Leap at an enemy in range for a heavy hit.' },
  ],
  'toxic-monowire': [
    {
      text: 'Hits deal Chemical damage with a {chance}% chance to poison.',
      values: { chance: [10, [10, 20], [10, 20], [10, 20], [10, 20], [10, 20], 20, 20, 20] },
    },
    { text: 'Has a slot for a Control quickhack, uploaded to the enemies it hits.' },
  ],
  'toxic-projectile-launch-system': [
    {
      text: 'Fires an explosive shell that deals heavy Chemical damage, with a small chance to poison.',
    },
    { text: 'A charged shot: 30% more damage, 25% larger blast, 30% more chance to poison.' },
  ],
  'bionic-joints': [],
  'dense-marrow': [
    {
      text: '{damage}% more melee damage, melee attacks cost 20% more Stamina.',
      values: {
        damage: [15, [15, 27], [15, 27], [15, 27], [15, 27], [15, 27], [15, 27], [15, 27], 27],
      },
    },
  ],
  'epimorphic-skeleton': [
    {
      text: '{health}% more max Health.',
      values: { health: [10, 10, 13, 13, 13] },
    },
  ],
  'feen-x': [
    {
      text: 'RAM recovers 250% faster while free RAM is under {ram}.',
      values: { ram: [3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7] },
    },
  ],
  'kinetic-frame': [
    {
      text: '+{chance}% mitigation chance while Stamina is above 85%.',
      values: {
        chance: [
          8,
          [8, 18],
          [8, 18],
          [8, 18],
          [8, 18],
          [8, 18],
          [8, 18],
          [8, 18],
          [8, 18],
          [8, 18],
          18,
        ],
      },
    },
  ],
  'para-bellum': [{ text: '{armor}% more armor.', values: { armor: [8, 8, 10, 10, 12, 12, 12] } }],
  'ram-recoup': [
    {
      text: 'Taking damage gives back RAM worth {share}% of the damage.',
      values: {
        share: [
          0.2,
          [0.2, 0.3],
          [0.2, 0.3],
          [0.2, 0.3],
          [0.2, 0.3],
          [0.2, 0.3],
          [0.2, 0.3],
          [0.2, 0.3],
          [0.2, 0.3],
          [0.2, 0.3],
          0.3,
        ],
      },
    },
    {
      text: '+{ram} max RAM.',
      values: { ram: [1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2] },
    },
  ],
  'rara-avis': [
    {
      text: '{armor}% more armor.',
      values: { armor: [30, [30, 40], [30, 40], [30, 40], 40, 40, 40] },
    },
  ],
  'scar-coalescer': [
    {
      text: '{armor}% more armor while Health is under 50%.',
      values: {
        armor: [10, 10, 12.5, 12.5, 15, 15, 17.5, 17.5, 20, 20, 22],
      },
    },
  ],
  scarab: [
    {
      text: 'While crouched: +{armor} armor, 20% slower movement.',
      values: {
        armor: [
          30,
          [30, 130],
          [30, 130],
          [30, 130],
          [30, 130],
          [30, 130],
          [30, 130],
          [30, 130],
          [30, 130],
          [30, 130],
          130,
        ],
      },
    },
  ],
  'spring-joints': [
    {
      text: '+{strength}% mitigation strength, up to the 90% cap.',
      values: {
        strength: [10, [10, 18], [10, 18], [10, 18], [10, 18], [10, 18], [10, 18], [10, 18], 18],
      },
    },
  ],
  'titanium-bones': [
    {
      text: '{carry}% more carrying capacity.',
      values: {
        carry: [
          30,
          [30, 66],
          [30, 66],
          [30, 66],
          [30, 66],
          [30, 66],
          [30, 66],
          [30, 66],
          [30, 66],
          [30, 66],
          66,
        ],
      },
    },
  ],
  'universal-booster': [
    {
      text: 'A health item also gives {armor}% more armor and {stamina}% lower Stamina costs for 5 s, stacking.',
      values: {
        armor: [5, [5, 10], [5, 10], [5, 10], [5, 10], [5, 10], 10],
        stamina: [15, [15, 30], [15, 30], [15, 30], [15, 30], [15, 30], 30],
      },
    },
  ],
  'adrenaline-converter': [
    {
      text: 'Entering combat: {speed}% faster movement for {seconds} s.',
      values: {
        speed: [20, 20, 25, 25, 30, 30, 35, 35, 40, 40, 40],
        seconds: [3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 9],
      },
    },
  ],
  'adreno-trigger': [
    {
      text: 'Entering combat: {speed}% faster movement for {seconds} s.',
      values: {
        speed: [20, 20, 25, 25, 30, 30, 30],
        seconds: [10, 15, 20, 25, 30, 35, 35],
      },
    },
  ],
  'atomic-sensors': [
    {
      text: 'Out of combat you move faster as enemies notice you, up to {speed}% at 80% detection. Combat ends it.',
      values: {
        speed: [20, 23, 29, 32, 38, 41, 47, 50, 56, 60, 64],
      },
    },
  ],
  'deep-field-visual-interface': [
    {
      text: 'Crit chance grows with distance, up to +{crit}% at {range} m.',
      values: {
        crit: [70, 75, 80, 85, 90, 92, 100],
        range: [85, 85, 90, 90, 95, 95, 100],
      },
    },
  ],
  kerenzikov: [
    { text: 'Aim and shoot while sliding, dodging or dashing.' },
    {
      text: 'Aiming then slows time by 60% for {seconds} s, cooldown {cooldown} s.',
      values: {
        seconds: [2, 2, 2.5, 2.5, 3, 3, 3.5, 3.5, 3.75],
        cooldown: [8, 7.5, 7.5, 7, 7, 6.5, 6.5, 6, 6],
      },
    },
  ],
  neofiber: [
    {
      text: '+{chance}% mitigation chance and +{strength}% mitigation strength.',
      values: {
        chance: [8, 8, 9, 9, 10, 10, 11],
        strength: [5, 6, 7, 8, 9, 10, 11],
      },
    },
  ],
  'reflex-tuner': [
    {
      text: 'Health under 25%: time runs {slow}% slower for {seconds} s, cooldown {cooldown} s.',
      values: {
        slow: [20, 20, 30, 30, 40, 40, 50, 50, 60, 60, 60],
        seconds: [2, 2.5, 2.5, 3, 3, 3.5, 3.5, 4, 4, 4.5, 4.5],
        cooldown: [60, 55, 55, 55, 50, 50, 45, 45, 40, 40, 35],
      },
    },
  ],
  revulsor: [
    {
      text: 'Health under 25%: time runs {slow}% slower for {seconds} s while you move at full speed, cooldown {cooldown} s.',
      values: {
        slow: [40, 40, 50, 50, 60, 60, 60],
        seconds: [3.5, [3.5, 4.5], [3.5, 4.5], [3.5, 4.5], 4.5, 4.5, 4.5],
        cooldown: [50, 50, 45, 45, 40, 40, 35],
      },
    },
  ],
  stabber: [
    {
      text: '+{crit}% crit chance with Blades and throwable weapons.',
      values: { crit: [10, 10.75, 12.25, 13, 14.5, 15.25, 16.75, 18, 20] },
    },
  ],
  'synaptic-accelerator': [
    {
      text: 'Enemy detection at 50%: time runs {slow}% slower for {seconds} s, cooldown 60 s.',
      values: {
        slow: [20, 20, 30, 30, 40, 40, 50, 50, 50],
        seconds: [2, 2.5, 2.5, 3, 3, 3.5, 3.5, 4, 4.5],
      },
    },
  ],
  'tyrosine-injector': [
    {
      text: 'A takedown gives +{headshot}% headshot damage and {speed}% faster movement for 15 s.',
      values: {
        headshot: [10, 10, 12.5, 12.5, 15, 15, 17.5, 17.5, 20, 20, 21],
        speed: [5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 11],
      },
    },
  ],
  'visual-cortex-support': [
    {
      text: 'Crit chance grows with distance, up to +{crit}% at 30 m.',
      values: {
        crit: [16, 17, 19, 20, 22, 23, 25, 26, 28, 29, 30],
      },
    },
  ],
  carapace: [
    {
      text: 'Armor works {bonus}% better against attacks from the side or behind.',
      values: { bonus: [20, 20, 24, 24, 28, 28, 32, 32, 32] },
    },
  ],
  'cellular-adapter': [
    {
      text: 'Each Technical Ability point: +1% explosion resistance, +0.5% tech weapon damage, +0.5% health item and grenade recharge speed.',
    },
  ],
  chitin: [{ text: 'Adds Health regeneration, the wiki gives no figure.' }],
  'cogito-lattice': [
    {
      text: "This implant's own armor rises {bonus}% while free RAM is under {ram}. Needs a cyberdeck.",
      values: {
        bonus: [200, 200, 210, 210, 220, 220, 230, 230, 240, 240, 240],
        ram: [2, 2, 4, 4, 6, 6, 8, 8, 10, 10, 10],
      },
    },
  ],
  countershell: [
    {
      text: 'Losing 35% Health within 3 s: +{chance}% mitigation chance for 4 s, cooldown 6 s.',
      values: {
        chance: [30, 30, 35, 35, 40, 40, 45, 45, 50, 50, 50],
      },
    },
  ],
  defenzikov: [
    {
      text: 'After Kerenzikov ends: +{chance}% mitigation chance for {seconds} s.',
      values: {
        chance: [50, 50, 70, 70, 90, 90, 90],
        seconds: [3, 3, 3.5, 3.5, 4, 4, 4],
      },
    },
  ],
  'nano-plating': [
    {
      text: 'A {chance}% chance to block a projectile, certain for {seconds} s after a dodge or dash or until one is blocked.',
      values: {
        chance: [4, 4, 5, 5, 6, 6, 7, 7, 7],
        seconds: [1.4, 1.4, 1.5, 1.5, 1.6, 1.6, 1.7, 1.7, 1.7],
      },
    },
    {
      text: 'Blocks at most 3 projectiles in {window} s.',
      values: { window: [6.5, 6.5, 6, 6, 5.5, 5.5, 5, 5, 5] },
    },
  ],
  'optical-camo': [
    {
      text: 'Enemies see you {visibility}% less for {seconds} s, cooldown {cooldown} s.',
      values: {
        visibility: [30, 30, 50, 50, 70, 70, 90, 90, 90],
        seconds: [4, 4, 5, 5, 6, 6, 7, 7, 7],
        cooldown: [70, 70, 60, 60, 55, 55, 50, 50, 50],
      },
    },
  ],
  'pain-editor': [
    { text: '{cut}% less damage from every source.', values: { cut: [6, 6, 7, 7, 7] } },
  ],
  painducer: [
    {
      text: '{share}% of the damage you take comes as damage over time instead.',
      values: { share: [25, 25, 30, 30, 30] },
    },
  ],
  'peripheral-inverse': [
    {
      text: 'An enemy attacking from 3 m deals {cut}% less damage, fading to none at 6 m.',
      values: { cut: [34, 36, 40, 42, 45] },
    },
  ],
  proxishield: [
    {
      text: 'An enemy attacking from 3 m deals {cut}% less damage, fading to none at 6 m.',
      values: {
        cut: [8, 8, 11, 11, 14, 14, 17, 17, 20, 20, 20],
      },
    },
  ],
  rangeguard: [
    {
      text: '+{armor} armor while no enemy is within 6 m.',
      values: {
        armor: [30, 30, 45, 45, 60, 60, 75, 75, 90, 90, 90],
      },
    },
  ],
  'shock-n-awe': [
    {
      text: 'Taking damage has a 10% chance to send out a shock that deals {damage} damage to enemies nearby.',
      values: {
        damage: [135, 135, 180, 180, 270, 270, 370, 370, 500, 500, 500],
      },
    },
  ],
  'subdermal-armor': [],
  'basic-kiroshi-optics': [
    {
      text: 'Cameras detect you {cut}% slower.',
      values: {
        cut: [20, 22, 25, 27, 30, 32, 35, 37, 40, 42, 44],
      },
    },
    {
      text: 'Up to {zoom}x zoom while scanning.',
      values: { zoom: [4, 4, 6, 6, 6, 6, 8, 8, 10, 10, 10] },
    },
  ],
  'behavioral-imprint-synced-faceplate': [
    { text: 'Out of combat, clears a bounty up to level 4 by changing your face and identity.' },
    { text: 'Cooldown {minutes} minutes.', values: { minutes: [25, 20, 15] } },
  ],
  'kiroshi-clairvoyant-optics': [
    {
      text: 'Scanning marks enemies within {range} m for 60 s.',
      values: { range: [12.5, 13.5, 15, 16, 17.5, 18.5, 19.5] },
    },
    { text: 'Up to {zoom}x zoom while scanning.', values: { zoom: [6, 6, 8, 8, 10, 10, 10] } },
  ],
  'kiroshi-cockatrice-optics': [
    { text: '+{crit}% crit chance.', values: { crit: [25, 27, 30, 32, 35] } },
    { text: 'Up to 10x zoom while scanning.' },
  ],
  'kiroshi-doomsayer-optics': [
    {
      text: 'Scanning marks explosives and traps near the crosshair within {range} m for 60 s.',
      values: {
        range: [10, 11.5, 14, 15.5, 18, 19.5, 22, 23.5, 26, 27.5, 29],
      },
    },
    {
      text: 'Up to {zoom}x zoom while scanning.',
      values: { zoom: [4, 4, 6, 6, 6, 6, 8, 8, 10, 10, 10] },
    },
  ],
  'kiroshi-sentry-optics': [
    {
      text: 'Scanning marks cameras and turrets within {range} m for 60 s.',
      values: {
        range: [15, 17, 20, 22, 25, 27, 30, 32, 35, 37, 39],
      },
    },
    {
      text: 'Up to {zoom}x zoom while scanning.',
      values: { zoom: [4, 4, 6, 6, 6, 6, 8, 8, 10, 10, 10] },
    },
  ],
  'kiroshi-stalker-optics': [
    {
      text: 'Aiming a tech weapon marks enemies behind cover in {cone}% of your view, up to {depth} m deep.',
      values: {
        cone: [10, 11, 13, 14, 16, 17, 19, 20, 22, 23, 24],
        depth: [15, 18, 23, 26, 31, 34, 39, 42, 47, 50, 53],
      },
    },
    {
      text: 'Up to {zoom}x zoom while scanning.',
      values: { zoom: [4, 4, 6, 6, 6, 6, 8, 8, 10, 10, 10] },
    },
  ],
  'kiroshi-the-oracle-optics': [
    {
      text: 'Scanning marks enemies within {enemies} m, also behind cover, for 60 s.',
      values: { enemies: [15, 16, 17.5, 18.5, 19.5] },
    },
    {
      text: 'Scanning marks cameras and turrets within {cameras} m and explosives and traps within {traps} m.',
      values: { cameras: [30, 32, 35, 37, 39], traps: [22, 23.5, 26, 27.5, 29] },
    },
    { text: 'Up to {zoom}x zoom while scanning.', values: { zoom: [8, 8, 10, 10, 10] } },
  ],
  'ballistic-coprocessor': [
    { text: 'Power weapons always ricochet, and the optics show the bounce.' },
    {
      text: 'Ricochets deal {damage}% more damage.',
      from: 'T2',
      values: { damage: [8, 11, 16, 18, 23, 25, 30, 30, 30] },
    },
  ],
  'handle-wrap': [
    {
      text: 'Equipping or throwing a throwable weapon: +{crit}% crit chance with throwables for 6 s.',
      values: { crit: [8, 10, 15, 17, 23, 25, 27] },
    },
  ],
  'immovable-force': [
    {
      text: '{recoil}% less recoil and 25% less bullet spread.',
      values: { recoil: [18, 20, 22, 24, 26, 28, 30, 33, 35] },
    },
    { text: 'Ranged weapon bonuses that need cover work everywhere.' },
  ],
  microgenerator: [
    {
      text: 'Reloading an empty weapon makes the next shot release a shock of up to {damage} Electrical damage, more with each bullet loaded, up to 5.',
      values: {
        damage: [75, 90, 120, 130, 155, 170, 200, 230, 250],
      },
    },
  ],
  'shock-absorber': [
    {
      text: '{recoil}% less recoil.',
      values: {
        recoil: [8, 9, 11, 12, 14, 15, 17, 18, 20, 22, 24],
      },
    },
  ],
  'smart-link': [
    { text: 'Unlocks smart targeting for Smart weapons.' },
    { text: '+{ram} max RAM.', values: { ram: [1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2] } },
    {
      text: '{lock}% longer target lock and +{critDamage}% crit damage with Smart weapons.',
      from: 'T3',
      values: {
        lock: [10, 10, 15, 15, 20, 20, 20],
        critDamage: [5, 7, 7, 10, 10, 12, 15],
      },
    },
  ],
  'tattoo-johnnys-special': [{ text: 'Unlocks smart targeting for Smart weapons.' }],
  'tattoo-together-forever': [{ text: 'Unlocks smart targeting for Smart weapons.' }],
  'tattoo-tyger-claws-dermal-imprint': [
    { text: 'Unlocks smart targeting for Smart weapons.' },
    {
      text: 'Smart weapons lock on {lock}% faster with a 20% smaller reticle.',
      from: 'T3',
      values: { lock: [10, 10, 15, 15, 20, 20, 20] },
    },
  ],
  'adrenaline-booster': [
    {
      text: 'A melee kill gives back {stamina}% Stamina.',
      values: {
        stamina: [10, 11, 13, 14, 16, 17, 19, 21, 23, 24, 25],
      },
    },
  ],
  biomonitor: [
    { text: 'Health under 50% uses your health item by itself.' },
    {
      text: 'Health items work {bonus}% better.',
      values: {
        bonus: [2, 3, 5, 6, 8, 9, 11, 12, 14, 15, 16],
      },
    },
  ],
  'black-mamba': [
    {
      text: 'Against poisoned enemies: {damage}% more damage of every other kind, 90% less Poison damage.',
      values: { damage: [10, 11.5, 14, 15.5, 18, 20, 22] },
    },
  ],
  'blood-pump': [
    {
      text: 'Works as a health item: {heal} Health at once, then {regen} Health a second for 6 s.',
      values: {
        heal: [45, 50, 60, 65, 70, 75, 85, 100, 110],
        regen: [9, 10, 12, 13, 15, 16, 17, 20, 23],
      },
    },
  ],
  'clutch-padding': [
    {
      text: 'Shooting costs {cut}% less Stamina.',
      values: {
        cut: [7, 8, 10, 11, 13, 14, 15, 16, 18, 19, 20],
      },
    },
  ],
  'electromag-recycler': [
    {
      text: 'A fully charged tech weapon hit gives back {share}% Health and Stamina.',
      values: { share: [2.5, 2.75, 3.25, 3.5, 4, 4.5, 5] },
    },
  ],
  'feedback-circuit': [
    {
      text: 'A fully charged tech weapon hit gives back {share}% Health.',
      values: { share: [1.5, 1.75, 2.25, 2.5, 3, 3.25, 3.5] },
    },
  ],
  'heal-on-kill': [
    {
      text: 'Every neutralized enemy gives back {share}% Health.',
      values: {
        share: [3, 3.25, 4, 4.25, 5, 5.25, 6, 6.25, 7, 7.25, 7.5],
      },
    },
  ],
  'isometric-stabilizer': [
    {
      text: 'Every attack costs {cut}% less Stamina.',
      values: { cut: [13, 14, 15, 16, 18, 19, 20] },
    },
  ],
  microrotors: [
    {
      text: '{speed}% faster melee attacks.',
      values: {
        speed: [10, 11, 13, 15, 17, 18, 20, 21, 23, 24, 25],
      },
    },
  ],
  'second-heart': [
    {
      text: 'When Health would reach 0 it fills up instead, cooldown {cooldown} s.',
      values: { cooldown: [300, 280, 240, 220, 220] },
    },
  ],
  threatevac: [
    {
      text: 'Health at 25%: {speed}% faster movement, more as Health falls, up to {top}%.',
      values: {
        speed: [5, 7, 10, 12, 15, 17, 20, 22, 25, 27, 29],
        top: [15, 17, 20, 22, 25, 27, 30, 32, 35, 37, 39],
      },
    },
  ],
  'fortified-ankles': [{ text: 'Hold jump to charge a longer jump.' }],
  'jenkins-tendons': [
    {
      text: 'Sprinting starts 30% faster and fades to 10% after 5 s, recovering at the same pace.',
    },
  ],
  'leeroy-ligament-system': [
    {
      text: '{speed}% faster movement.',
      values: {
        speed: [12, 13, 14, 15, 16, 17, 18, 19, 20],
      },
    },
  ],
  'lynx-paws': [
    {
      text: 'Moving is 50% quieter, crouched movement {speed}% faster, fall damage 20% lower.',
      values: { speed: [6, 6, 8, 8, 10, 10, 12, 12, 12] },
    },
  ],
  'reinforced-tendons': [{ text: 'Jump again in midair.' }],
};
