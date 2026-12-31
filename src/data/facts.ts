// One thing a text of the app says: a line of its own, or a lead-in with the points under it.
export type Fact = string | { readonly text: string; readonly points: readonly string[] };
