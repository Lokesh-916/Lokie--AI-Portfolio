export const WORLDS = [
  { id: 'pass', name: 'The Pass', line: 'Walk around a motorcycle at the top of a mountain road' },
  { id: 'gallery', name: 'The Gallery', line: 'A concrete museum where every project is a sculpture' },
  { id: 'board', name: 'The Board', line: 'Fly low over a circuit board with the projects etched on its chips' },
  { id: 'lake', name: 'The Lake', line: 'One jetty, one day. Scrolling moves the sun' },
  { id: 'table', name: 'The Table', line: 'Twenty-one things on a table. Pick any of them up' },
] as const;
export type WorldId = (typeof WORLDS)[number]['id'];

/** Rendered frames in each world, for wide and tall screens */
export const FRAMES: Record<Exclude<WorldId, 'table'>, { wide: number; tall: number }> = {
  pass: { wide: 72, tall: 36 }, gallery: { wide: 96, tall: 48 }, board: { wide: 96, tall: 48 }, lake: { wide: 56, tall: 36 },
};
