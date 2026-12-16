import type { EffectLineData } from './effect-lines';
import type { QuickhackId, QuickhackTier } from './quickhacks';

export type QuickhackEffectData = {
  readonly lines: readonly EffectLineData<QuickhackTier>[];
  // Seconds per tier, from the quickhack's lowest tier to its iconic variant. Left out where the wiki
  // gives none.
  readonly uploadTime?: readonly number[];
  readonly duration?: readonly number[];
  // How much trace progress an upload adds, one figure for every tier.
  readonly traceability: number;
};

// What every quickhack does, per tier, in our own words with the wiki's numbers. The wiki gives no
// cooldown for any of them. The sources and the readings are in docs/data.md.
export const QUICKHACK_EFFECTS: Readonly<Record<QuickhackId, QuickhackEffectData>> = {
  overheat: {
    lines: [
      { text: 'Sets the target on fire for Thermal damage over time.' },
      { text: 'Uploading it again to a burning target extends the burn.', from: '2' },
      { text: 'Every hit on the target adds 0.5 s to the burn.', from: '3' },
      { text: "Melts 5% of the target's armor a second, up to 40%.", from: '4' },
      {
        text: 'Hits on the target add Thermal damage worth {share}% of their Physical damage.',
        from: '5',
        values: { share: [10, 20] },
      },
    ],
    uploadTime: [2, 2, 2, 2, 2, 2],
    duration: [5, 5, 5, 5, 5, 5],
    traceability: 30,
  },
  'short-circuit': {
    lines: [
      { text: 'Electrical damage, more against mechs, robots, drones and turrets.' },
      { text: 'Control quickhacks on the target last 3 s longer.', from: '2' },
      {
        text: '{bonus}% more damage for each Cyberware Malfunction stack on the target.',
        from: '3',
        values: { bonus: [10, 10, 10, 25] },
      },
      { text: "The target's weak spot explodes.", from: '3' },
      { text: 'Adds an EMP that deals damage over 3 s.', from: '4' },
      { text: '20% more damage against enemies below a High threat level.', from: '5' },
    ],
    uploadTime: [1.5, 1.5, 1, 1, 0.5, 0.5],
    traceability: 30,
  },
  contagion: {
    lines: [
      {
        text: 'Poison damage over time that spreads to {targets} enemies within 8 m. Does nothing to mechs, robots, drones and turrets.',
        values: { targets: [2, 4, 4, 4, 4] },
      },
      { text: 'Stacks {stacks} times.', values: { stacks: [2, 2, 2, 2, 3] } },
      {
        text: 'A burn or Overheat on the target makes the poison explode, which ends it.',
        from: '4',
      },
      { text: 'Each further enemy it spreads to takes 15% more damage.', from: '5' },
    ],
    uploadTime: [3, 3, 2, 2, 2],
    duration: [6, 7, 8, 8, 8],
    traceability: 30,
  },
  'synapse-burnout': {
    lines: [
      {
        text: 'Heavy damage, 10% more for every RAM unit spent, up to +{cap}%.',
        values: { cap: [300, 300, 300, 400] },
      },
      {
        text: 'Neutralizing an enemy with it cuts its RAM cost by 2 for 15 s, stacking 3 times.',
        from: '4',
      },
      {
        text: 'During Overclock:',
        from: '5',
        points: [
          { text: 'The RAM bonus is 100% larger' },
          { text: 'A kill with it adds 3 s to Overclock' },
        ],
      },
    ],
    uploadTime: [3, 3, 3, 3],
    traceability: 30,
  },
  'reboot-optics': {
    lines: [
      {
        text: "Out of combat it resets the target's detection, in combat it lowers their accuracy.",
        to: '3',
      },
      {
        text: 'Out of combat it blinds the target, in combat it cuts their accuracy hard.',
        from: '4',
      },
      {
        text: 'Against the target:',
        from: '3',
        points: [
          { text: '+{bonus}% headshot damage', values: { bonus: [15, 15, 15, 30] } },
          { text: '+{bonus}% weak spot damage', values: { bonus: [15, 15, 15, 30] } },
        ],
      },
      {
        text: 'A headshot or weak spot kill on the target gives back 3 RAM and passes the quickhack to the nearest enemy.',
        from: '5',
      },
    ],
    uploadTime: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3],
    duration: [8, 15, 15, 15, 15, 15],
    traceability: 15,
  },
  'cyberware-malfunction': {
    lines: [
      {
        text: "Shuts off the target's cyberware and makes them take {bonus}% more damage from everything, per stack.",
        values: { bonus: [5, 5, 5, 5, 15] },
      },
      { text: 'Stacks {stacks} times.', from: '3', values: { stacks: [3, 5, 8, 8] } },
      { text: "At 2 stacks the target's cyberware stays off for good.", from: '3' },
      {
        text: 'At 3 stacks it deals Electrical damage over time, renewed by each upload.',
        from: '4',
      },
      {
        text: 'At full stacks the cyberware overloads for heavy damage, and the target cannot take this quickhack again.',
        from: '5',
      },
    ],
    uploadTime: [0.3, 0.3, 0.3, 0.3, 0.3],
    duration: [10, 10, 10, 10, 10],
    traceability: 15,
  },
  'cripple-movement': {
    lines: [
      { text: 'The target cannot move, and their movement and dodge cyberware stops.' },
      { text: 'The target takes 15% more melee damage.', from: '3' },
      { text: 'The target is 20% easier to finish with a melee Finisher.', from: '4' },
      {
        text: 'A Finisher on the target gives back:',
        from: '5',
        points: [
          { text: '{health}% Health', values: { health: [5, 10] } },
          { text: '{ram} RAM', values: { ram: [2, 4] } },
        ],
      },
    ],
    uploadTime: [0.3, 0.3, 0.3, 0.3, 0.3],
    duration: [12, 12, 12, 12, 12],
    traceability: 15,
  },
  'weapon-glitch': {
    lines: [
      { text: "Jams the target's weapon.", to: '3' },
      {
        text: "Lowers the target's accuracy and turns off their smart targeting and tech weapon penetration.",
      },
      {
        text: 'A Smart weapon lock on the target keeps the quickhack going until the lock ends.',
        from: '3',
      },
      {
        text: "Blows up the target's main weapon, and the sidearm they switch to suffers the glitch.",
        from: '4',
      },
      {
        text: 'Each upload gives +{crit}% crit chance with Smart weapons for 10 s, stacking 5 times.',
        from: '5',
        values: { crit: [6, 12] },
      },
    ],
    uploadTime: [0.3, 0.3, 0.3, 0.3, 0.3],
    duration: [14, 14, 14, 14, 14],
    traceability: 15,
  },
  ping: {
    lines: [
      { text: 'Cannot be traced. Shows the enemies and devices on the local network.' },
      { text: 'Smart weapons lock on 25% faster against pinged enemies.', from: '3' },
      { text: 'Marks devices and lets you quickhack them through walls.', from: '5' },
    ],
    uploadTime: [1, 1, 1, 1, 1, 1],
    duration: [8, 8, 12, 12, 16, 30],
    traceability: 0,
  },
  bait: {
    lines: [
      { text: 'Cannot be traced. Draws the target to where you are, alerted.', to: '1' },
      {
        text: 'Cannot be traced. Draws the target to where you are without alerting them.',
        from: '2',
      },
      { text: 'Works in combat and pulls the target out of cover.', from: '3' },
      { text: 'Sent through a camera, it draws the target to the camera.', from: '4' },
      { text: 'Uploading it again out of combat sends the target back.', from: '5' },
    ],
    uploadTime: [0.3, 0.3, 0.3, 0.3, 0.3, 0.3],
    duration: [15, 15, 15, 15, 15, 15],
    traceability: 0,
  },
  'request-backup': {
    lines: [
      {
        text: "Calls one enemy within {range} m to the target's position.",
        values: { range: [10, 15, 20, 30, 30] },
      },
      { text: 'On a target under Sonic Shock it sends the target to an ally instead.', from: '3' },
      { text: 'Works in combat and pulls the target out of cover.', from: '4' },
      {
        text: 'On a target under Bait it calls up to {count} enemies.',
        from: '5',
        values: { count: [4, 5] },
      },
    ],
    uploadTime: [2, 2, 2, 2, 2],
    duration: [15, 15, 15, 15, 15],
    traceability: 0,
  },
  'memory-wipe': {
    lines: [
      { text: 'Cannot be traced.' },
      { text: 'The target does not notice you for a short time.' },
      { text: 'Out of combat the trace drops by {trace}%.', values: { trace: [25, 35, 35, 35] } },
      { text: 'Quickhacks queued after it cannot be traced.', from: '4' },
      { text: 'Every enemy leaves combat.', from: '5' },
    ],
    uploadTime: [1.5, 1.5, 10, 3],
    traceability: 0,
  },
  'sonic-shock': {
    lines: [
      {
        text: 'Cannot be traced. Deafens the target so they detect you less, but quickhacks on them still start and raise a trace.',
      },
      { text: 'Cuts their comms, and quickhacks on them no longer raise the trace.', from: '3' },
      { text: 'Their allies no longer notice them.', from: '4' },
      { text: 'On a target under Memory Wipe and Reboot Optics it knocks them out.', from: '5' },
    ],
    uploadTime: [1, 1, 1, 2, 2],
    duration: [20, 20, 20, 20, 20],
    traceability: 0,
  },
  cyberpsychosis: {
    lines: [
      {
        text: 'The target attacks whoever is nearest, friend or foe, or kills themselves when no one is near.',
      },
      {
        text: 'Placing a Cyberware Malfunction stack or an EMP cuts its RAM cost by 6 for 60 s, stacking 3 times.',
      },
      {
        text: 'For every other quickhack on the target:',
        from: '5',
        points: [
          { text: 'It deals {bonus}% more damage', values: { bonus: [25, 40] } },
          { text: 'The effect lasts {bonus}% longer', values: { bonus: [25, 40] } },
        ],
      },
    ],
    uploadTime: [1.5, 1.5, 1.5],
    duration: [20, 60, 60],
    traceability: 50,
  },
  suicide: {
    lines: [
      { text: 'The target shoots themselves.' },
      { text: 'A melee Finisher cuts its RAM cost by 10 for 30 s, stacking 2 times.' },
      {
        text: 'Killing an enemy with it gives back {health}% Health.',
        from: '5',
        values: { health: [10, 20] },
      },
    ],
    duration: [1, 1, 1],
    traceability: 50,
  },
  'system-collapse': {
    lines: [
      { text: 'Cannot be traced. Knocks the target out without a sound.' },
      { text: 'Lowering the trace cuts its RAM cost by 12 until used, stacking 2 times.' },
      {
        text: 'Neutralizing an enemy with it lowers the trace by {trace}%.',
        from: '5',
        values: { trace: [20, 40] },
      },
      { text: 'Neutralizing an enemy netrunner with it takes the whole trace away.', from: '5' },
    ],
    uploadTime: [1, 1, 1],
    traceability: 50,
  },
  'detonate-grenade': {
    lines: [
      {
        text: "Sets off the grenade in the target's hand, its kind decides the blast. Also blows up the weak spots of robots, drones, mechs and turrets.",
      },
      {
        text: 'Blowing up an enemy, vehicle or device with a quickhack cuts its RAM cost by {cut} for 60 s, stacking {stacks} times.',
        values: { cut: [10, 10, 15], stacks: [2, 2, 1] },
      },
      { text: 'The grenade goes off right after the upload.', from: '5' },
    ],
    uploadTime: [1, 1, 1],
    duration: [15, 1, 1],
    traceability: 50,
  },
  'blackwall-gateway': {
    lines: [
      {
        text: 'Spreads to 3 enemies within 20 m and deals lethal damage to cyberware and nerves. Mechs, robots, drones and turrets shut down.',
      },
      { text: 'Each spread takes RAM, uploads faster and costs more than the one before.' },
    ],
    uploadTime: [9, 9, 9],
    traceability: 50,
  },
};
