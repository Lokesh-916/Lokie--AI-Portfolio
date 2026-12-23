export const SHOTS = [
  { id: 'ghats', name: 'Western Ghats', wide: 64, tall: 32, screens: 4.6 },
  { id: 'forest', name: 'Forest road', wide: 56, tall: 28, screens: 4.4 },
  { id: 'falls', name: 'The falls', wide: 52, tall: 26, screens: 4.4 },
  { id: 'ladakh', name: 'Ladakh', wide: 76, tall: 38, screens: 5.4 },
  { id: 'snow', name: 'Snow pass', wide: 48, tall: 24, screens: 4.2 },
  { id: 'camp', name: 'Camp', wide: 48, tall: 24, screens: 3.4 },
] as const;
export type ShotId = (typeof SHOTS)[number]['id'];
/** Where each place begins, in screens of scrolling */
export const START: number[] = SHOTS.map((_, i) => SHOTS.slice(0, i).reduce((n, s) => n + s.screens, 0));
export const SCREENS = SHOTS.reduce((n, s) => n + s.screens, 0);
/** How long the dots are in the air between two places, in screens of scrolling */
export const SWAP = 1.1;

export interface Dog { id: string; name: string; says: string }
export const DOGS: Partial<Record<ShotId, Dog[]>> = {
  forest: [
    { id: 'golden', name: 'Golden Retriever', says: 'has never met a stranger' },
    { id: 'indie', name: 'Indie', says: 'runs this whole road' },
    { id: 'beagle', name: 'Beagle', says: 'smelled your lunch from here' },
    { id: 'pug2', name: 'Pug', says: 'walked four steps, needs a break' },
    { id: 'lab', name: 'Labrador', says: 'would like the ball now' },
    { id: 'beagle2', name: 'Beagle pup', says: 'is mostly ears' },
  ],
  falls: [{ id: 'gsdside', name: 'German Shepherd', says: 'always gets the back seat' }],
  snow: [
    { id: 'husky', name: 'Husky', says: 'thinks this is warm' },
    { id: 'husky2', name: 'Another Husky', says: 'was told to wait here' },
  ],
  camp: [
    { id: 'indie2', name: 'Indie', says: 'guards the tent' },
    { id: 'gsd2', name: 'German Shepherd', says: 'guards the biscuits' },
    { id: 'beagle3', name: 'Beagle', says: 'followed you all the way' },
    { id: 'golden2', name: 'Golden Retriever', says: 'saved you a seat' },
  ],
};
export const PACK = Object.values(DOGS).flat().length;
/** Centre x, centre y and height of each dog on every frame, as shares of the picture. 0 when it is out of view. */
export type Tracks = Record<'wide' | 'tall', Partial<Record<ShotId, Record<string, ([number, number, number] | 0)[]>>>>;
