// Whether a name holds the searched text, whatever its case and the spaces around the search. Every
// list's search field narrows by this one rule.
export const nameMatches = (name: string, query: string): boolean =>
  name.toLowerCase().includes(query.trim().toLowerCase());
