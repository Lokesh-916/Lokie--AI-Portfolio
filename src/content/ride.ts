/** The film is one ride. Everything on it is placed in metres from the start, so words, dogs and air all agree. */
export const PLACES = [
  { id: 'ghats', from: 0 }, { id: 'forest', from: 40 }, { id: 'falls', from: 78 }, { id: 'ladakh', from: 110 }, { id: 'snow', from: 162 }, { id: 'camp', from: 198 },
] as const;
export type PlaceId = (typeof PLACES)[number]['id'];
export const METRES = 238;
/** Pictures in the film, as video and as single files */
export const STRIP = 561;
export const FRAMES = { wide: 281, tall: 281 } as const;
/** How many screens of scrolling the ride takes */
export const SCREENS = 38;
/** Metres reached after each even share of the scroll. Open country slides by slower than a forest at the same speed, so the scroll covers more of it. */
const PACE = [0, 10.4, 20.6, 30.1, 38.8, 46.7, 54.3, 62, 69.9, 78, 86.4, 94.9, 103.8, 113.7, 125.6, 140, 152.8, 163.6, 173.5, 182.9, 192.3, 202, 212.2, 223.3, 238];
export const metresAt = (share: number) => { const x = Math.min(1, Math.max(0, share)) * (PACE.length - 1), i = Math.min(PACE.length - 2, Math.floor(x)); return PACE[i] + (PACE[i + 1] - PACE[i]) * (x - i); };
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
/** Centre x, centre y and height of each dog, as shares of the picture, on every second frame of the video from the first one it is seen in */
export type Tracks = Record<'wide' | 'tall', Record<string, { from: number; at: ([number, number, number] | 0)[] }>>;
