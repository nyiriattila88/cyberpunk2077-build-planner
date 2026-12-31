// A lifepath of character creation. The texts are in our words.
export type LifepathData = {
  readonly id: string;
  readonly name: string;
  // What stands for it in a build link, so it never changes.
  readonly letter: string;
  // The life V comes from, as the game sums it up.
  readonly description: string;
};

// In the order the game's own screen lists them.
export const LIFEPATHS = [
  {
    id: 'nomad',
    name: 'Nomad',
    letter: 'n',
    description:
      'Raised in a clan on the roads of the Badlands, living off scrap and stolen fuel. It was a hard life, but it taught V to be honest, to stand by their word and to love freedom, things money cannot buy in Night City.',
  },
  {
    id: 'streetkid',
    name: 'Streetkid',
    letter: 's',
    description:
      'Brought up by the streets of Night City, among its gangs, fixers, dolls and dealers. The strong rule the weak there, and of all the laws in the city that is the one V still keeps.',
  },
  {
    id: 'corpo',
    name: 'Corpo',
    letter: 'c',
    description:
      'Made a career in a megacorporation, where secrets are weapons and rules are there to be bent. Nobody plays fair, you win or you lose, and hardly anyone gets out alive with a clean conscience.',
  },
] as const satisfies readonly LifepathData[];

export type Lifepath = (typeof LIFEPATHS)[number];
export type LifepathId = Lifepath['id'];
