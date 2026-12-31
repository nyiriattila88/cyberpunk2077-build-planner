// A lifepath of character creation. The texts are in our words.
export type LifepathData = {
  readonly id: string;
  readonly name: string;
  // What stands for it in a build link, so it never changes.
  readonly letter: string;
  // Where V's story starts.
  readonly start: string;
  // The side job only this lifepath has.
  readonly sideJob: string;
};

// In the order the game's own screen lists them.
export const LIFEPATHS = [
  {
    id: 'nomad',
    name: 'Nomad',
    letter: 'n',
    start: 'V has left the clan behind and sets out from the Badlands for Night City.',
    sideJob: "These Boots Are Made for Walkin'",
  },
  {
    id: 'streetkid',
    name: 'Streetkid',
    letter: 's',
    start: 'V is back in Heywood and steals a car to settle the debt of a bartender.',
    sideJob: 'Small Man, Big Mouth',
  },
  {
    id: 'corpo',
    name: 'Corpo',
    letter: 'c',
    start: 'V works in counterintelligence at Arasaka and is about to lose the job.',
    sideJob: 'War Pigs',
  },
] as const satisfies readonly LifepathData[];

export type Lifepath = (typeof LIFEPATHS)[number];
export type LifepathId = Lifepath['id'];
