// Files under public/ are served below the base path, which is the repository name on GitHub Pages.
// GitHub Pages lets a browser keep a file for ten minutes, so the hash of the images in the query makes
// it fetch them at once after one was replaced, and keep them through a release that touched none.
const assetUrl = (path: string): string =>
  `${import.meta.env.BASE_URL}${path}?v=${__IMAGES_HASH__}`;

// White glyphs on a transparent ground: the page colours them through a CSS mask by the tile's state.
export const perkIconUrl = (id: string): string => assetUrl(`images/perks/${id}.webp`);

// The game's attribute emblems and the Relic's sign, in their own colours.
export const treeIconUrl = (id: string): string => assetUrl(`images/attributes/${id}.png`);

// The pictures of the game's lifepath screen at 400 x 530, without its frame.
export const lifepathImageUrl = (id: string): string => assetUrl(`images/lifepaths/${id}.webp`);

// The official planner's tile, cable, hub and background art, by its path under images/planner/.
export const plannerArtUrl = (path: string): string => assetUrl(`images/planner/${path}`);

// gamestegy's item pictures, fit into 128 pixels, one per cyberware id.
export const cyberwareIconUrl = (id: string): string => assetUrl(`images/cyberware/${id}.webp`);

// gamestegy's arm weapon pictures on the weapon pictures' 320 x 160 canvas, for the places that show an
// arm weapon as a weapon. One per arm weapon's cyberware id.
export const armWeaponIconUrl = (id: string): string => assetUrl(`images/arm-weapons/${id}.webp`);

// gamestegy's weapon pictures at their own 320 x 160, centred on a transparent canvas of that size.
export const weaponIconUrl = (id: string): string => assetUrl(`images/weapons/${id}.webp`);

// gamestegy's scope, muzzle and mod pictures, fit into 128 pixels like the cyberware.
export const modIconUrl = (id: string): string => assetUrl(`images/mods/${id}.webp`);

// gamestegy's quickhack pictures, fit into 128 pixels.
export const quickhackIconUrl = (id: string): string => assetUrl(`images/quickhacks/${id}.webp`);

// gamestegy's health item and grenade pictures, fit into 128 pixels.
export const quickItemIconUrl = (id: string): string => assetUrl(`images/items/${id}.webp`);

// The body of the game's cyberware screen, gamestegy's render at 751 x 1280.
export const cyberwareBodyUrl = (): string => assetUrl('images/cyberware-body.webp');
