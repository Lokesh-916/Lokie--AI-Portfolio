/** The film is one ride. Everything on it is placed in metres from the start, so words, dogs and air all agree. */
export const PLACES = [
  { id: 'ghats', from: 0 }, { id: 'forest', from: 40 }, { id: 'falls', from: 78 }, { id: 'ladakh', from: 110 }, { id: 'snow', from: 162 }, { id: 'camp', from: 198 },
] as const;
export type PlaceId = (typeof PLACES)[number]['id'];
export const METRES = 238;
/** Pictures in the film, for wide and tall screens */
export const FRAMES = { wide: 561, tall: 281 } as const;
/** How many screens of scrolling the ride takes */
export const SCREENS = 38;
/** The picture taken at a point of the ride */
export const frameAt = (metres: number, shape: keyof typeof FRAMES = 'wide') => (metres / METRES) * (FRAMES[shape] - 1);

export interface Dog { id: string; name: string; says: string }
export const DOGS: Dog[] = [
  { id: 'golden', name: 'Golden Retriever', says: 'has never met a stranger' },
  { id: 'indie', name: 'Indie', says: 'runs this whole road' },
  { id: 'beagle', name: 'Beagle', says: 'smelled your lunch from here' },
  { id: 'pug2', name: 'Pug', says: 'walked four steps, needs a break' },
  { id: 'lab', name: 'Labrador', says: 'would like the ball now' },
  { id: 'beagle2', name: 'Beagle pup', says: 'is mostly ears' },
  { id: 'husky', name: 'Husky', says: 'thinks this is warm' },
  { id: 'husky2', name: 'Another Husky', says: 'was told to wait here' },
  { id: 'indie2', name: 'Indie', says: 'guards the tent' },
  { id: 'gsd2', name: 'German Shepherd', says: 'guards the biscuits' },
  { id: 'beagle3', name: 'Beagle', says: 'followed you all the way' },
  { id: 'golden2', name: 'Golden Retriever', says: 'saved you a seat' },
];
/** Centre x, centre y and height of each dog, as shares of the picture, on every second wide frame from the first one it is seen in */
export type Tracks = Record<'wide' | 'tall', Record<string, { from: number; at: ([number, number, number] | 0)[] }>>;
