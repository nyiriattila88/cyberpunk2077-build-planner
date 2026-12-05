// Files under public/ are served below the base path, which is the repository name on GitHub Pages.
// GitHub Pages lets a browser keep a file for ten minutes, so the release in the query makes it fetch
// an image a release has replaced under the same name.
const assetUrl = (path: string): string =>
  `${import.meta.env.BASE_URL}${path}?v=${__APP_VERSION__}`;

// White glyphs on a transparent ground: the page colours them through a CSS mask by the tile's state.
export const perkIconUrl = (id: string): string => assetUrl(`images/perks/${id}.png`);

// The game's attribute emblems and the Relic's sign, in their own colours.
export const treeIconUrl = (id: string): string => assetUrl(`images/attributes/${id}.png`);

// The official planner's tile, cable, hub and background art, by its path under images/planner/.
export const plannerArtUrl = (path: string): string => assetUrl(`images/planner/${path}`);

// The wiki's item pictures, scaled to 128 pixels by its image server, one per cyberware id.
export const cyberwareIconUrl = (id: string): string => assetUrl(`images/cyberware/${id}.webp`);

// The body of the game's cyberware screen, its dark backdrop made transparent.
export const cyberwareBodyUrl = (): string => assetUrl('images/cyberware-body.webp');
