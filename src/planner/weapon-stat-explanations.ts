import type { WeaponStatKey } from './weapon-stats';

// What each number of a weapon means and, where less is better, that it is.
export const WEAPON_STAT_EXPLANATIONS: Readonly<Record<WeaponStatKey, string>> = {
  damagePerHit: 'Damage of one hit, before armor, crits and headshots change it.',
  attacksPerSecond: 'How many shots or swings the weapon makes in a second.',
  reloadSeconds: 'Seconds a reload takes. Lower is better.',
  magazineSize: 'Rounds the weapon holds before it needs a reload.',
  chargeSeconds: 'Seconds a shot takes to charge fully. Lower is better.',
  effectiveRange:
    'How far away a hit still does its full damage, in meters. Farther away the damage falls off.',
  handling:
    'How steady the weapon is in the hand, from its recoil, bullet spread and sway. Higher is steadier.',
  projectiles: 'Bullets or pellets one shot fires at once.',
  lockOnSeconds:
    'Seconds the weapon takes to lock on to a target, which its rounds then follow. Lower is better.',
  hipTargets:
    'How many targets the weapon locks on to at once when you fire from the hip. The Targeting Prism perk adds one, except on a sniper rifle.',
  aimingTargets:
    'How many targets the weapon locks on to at once while you aim. The Targeting Prism perk adds one and the Headhopper mod up to two, except on a sniper rifle.',
  staminaCost: 'Stamina one attack takes. Lower is better.',
  returnSeconds: 'Seconds until a thrown weapon is back in your hand. Lower is better.',
  headshotMultiplier: 'What a headshot adds to the damage. +100% doubles it.',
  critChance: 'What the weapon adds to your chance that a hit is a critical one.',
  critDamage: 'What the weapon adds to the bonus damage of your critical hits.',
  armorPenetration:
    "How much of the enemy's armor a hit ignores. At 100% the armor takes nothing off the damage.",
  weight: 'How much of your carrying capacity the weapon takes. Lower is better.',
  bleedChance:
    'Chance that a hit makes the enemy bleed: Physical damage over time, and they cannot sprint.',
  burnChance: 'Chance that a hit sets the enemy on fire: Thermal damage over time.',
  shockChance: 'Chance that a hit shocks the enemy: Electrical damage over time.',
  poisonChance: 'Chance that a hit poisons the enemy: Chemical damage over time.',
  stunChance: 'Chance that a hit stuns the enemy, who cannot act for a moment.',
  blindingChance: 'Chance that a hit blinds the enemy for a moment.',
  empChance:
    'Chance that a hit sets off an EMP, which deals Electrical damage and briefly disables cyberware.',
  quickhackChance: "Chance that a hit uploads the quickhack the weapon's own mod names.",
  knockdownChance: 'What the weapon adds to the chance that a hit knocks the enemy down.',
  dismembermentChance: 'What the weapon adds to the chance that a hit takes off a limb.',
};
