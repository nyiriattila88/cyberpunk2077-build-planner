export type AttributeId = 'body' | 'reflexes' | 'technical-ability' | 'intelligence' | 'cool';

// The five attribute trees and the Relic tree of Phantom Liberty, which has no attribute.
export type TreeId = AttributeId | 'relic';

export type TreeData = {
  readonly id: TreeId;
  readonly name: string;
  // The game's own text, as the official build planner's help shows it.
  readonly description: string;
  // Our own short summary of that text, for the card beside the attribute screen's card.
  readonly summary: string;
};

export const isAttribute = (tree: TreeId): tree is AttributeId => tree !== 'relic';

// In the order of the game's character screen, the Relic last.
export const TREES = [
  {
    id: 'body',
    name: 'Body',
    description:
      'Body determines your raw physical power and fortitude.\n\nProgressing it improves your proficiency with Shotguns, Light Machine Guns and Blunt Weapons. It also enables you to open some doors by force, rip off turrets, and use intimidating or solo-trained dialogue choices.\n\n+2 Max Health per Attribute Point.',
    summary:
      'Physical strength and toughness. Raises your handling of shotguns, light machine guns and blunt weapons. Forces some doors open, tears turrets off their mounts and opens forceful or Solo dialogue options.',
  },
  {
    id: 'reflexes',
    name: 'Reflexes',
    description:
      'Reflexes determine your maneuverability and ability to evade enemy attacks.\n\nProgressing the Attribute improves your proficiency with Assault Rifles, Submachine Guns and Blades, and enables you to use advanced movements. It also enables you to make quick, observant remarks in dialogues.\n\n+0.5% Crit Chance per Attribute Point.',
    summary:
      'Speed and agility in a fight. Raises your handling of assault rifles, submachine guns and blades and opens advanced movement. Opens quick, perceptive dialogue options.',
  },
  {
    id: 'technical-ability',
    name: 'Technical Ability',
    description:
      'Technical Ability determines your techie know-how.\n\nProgressing it improves your proficiency with Explosives and Tech Weapons and allows you to be compatible with high-end cyberware. It also allows you to bypass some locks, override devices and exhibit tech-savvy skills in dialogues.\n\n+2 Armor per Attribute Point.',
    summary:
      'Know-how with machines and gear. Raises your handling of explosives and tech weapons and lets you install more demanding cyberware. Opens some locks, takes over devices and opens tech-minded dialogue options.',
  },
  {
    id: 'intelligence',
    name: 'Intelligence',
    description:
      'Intelligence determines your netrunning abilities.\n\nProgressing it improves your proficiency with Smart Weapons and allows you to unleash your full potential as a netrunner. It also enables you to access local subnets and show off your knowledge of the Net in dialogues.\n\n+1 Max RAM per 4 Attribute Points.',
    summary:
      'Netrunning. Raises your handling of smart weapons and your power as a netrunner. Opens local subnets and dialogue options about the Net.',
  },
  {
    id: 'cool',
    name: 'Cool',
    description:
      'Cool determines your assassination skills and stealth abilities.\n\nProgressing it improves your proficiency with Precision Rifles, Sniper Rifles, Handguns and Throwable Weapons. It also enables you to use advanced, stealthy Perk abilities and subtle or street-smart dialogue choices.\n\n+1.25% Crit Damage per Attribute Point.',
    summary:
      'Composure, stealth and assassination. Raises your handling of precision rifles, sniper rifles, handguns and throwing weapons. Opens stealthy perks and calm or street-wise dialogue options.',
  },
  {
    id: 'relic',
    name: 'Relic',
    description:
      "The Relic now offers access to powerful, new capabilities for your cyberware.\n\nThe Militech combat software that Songbird uploaded into your system is only ever given to a select few. After all, with great power comes great responsibility. In this case, it's the power of life and death – but mostly death. By hacking the Relic you carry in your head, Songbird has unlocked its safeguards, allowing you to discover the full potential of your cybernetic implants.\n\nSee for yourself what skills FIA secret agents have at their disposal. Develop new abilities by downloading archived corporate data from Militech data terminals located throughout Dogtown to earn more Relic Points.",
    summary:
      "Phantom Liberty only. Songbird lifts the Relic's safeguards, which opens new abilities for your cyberware. Relic points come from Militech data terminals across Dogtown.",
  },
] as const satisfies readonly TreeData[];
