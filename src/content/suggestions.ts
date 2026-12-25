import { PROJECTS } from './projects';

/** Questions the chat offers. The chat route lets these straight through, so an offered question is never turned away. */
export const SUGGESTIONS = {
  Projects: ['Which project are you most proud of?', 'How does MR. Video understand a long video?', 'How does Case Diary avoid making things up?', 'What does ProtoFlow do differently?'],
  Work: ['What do you do at Forage AI?', 'What kind of role are you looking for?', 'What did you learn from your internships?', 'What are you best at?'],
  Thinking: ['What makes an agent trustworthy?', 'When would you not use an LLM?', 'How do you pick a model?', 'What are you learning now?'],
  Life: ['Why mountains?', 'Which bike, and why?', 'What do you do away from the screen?', 'What would you do if not AI?'],
} as const;

/** What Lokie offers along the ride, from this many metres on */
export const RIDE_ASKS = [
  { from: -1, ask: 'Why should I hire Lokesh?' },
  { from: 12, ask: 'How do you learn something new?' },
  { from: 38, ask: 'What was the LEGO robot story?' },
  { from: 58, ask: 'Why mountains?' },
  { from: 77, ask: 'How does MR. Video understand a long video?' },
  { from: 111, ask: 'What did you learn from your internships?' },
  { from: 141, ask: 'What do you do at Forage AI?' },
  { from: 164, ask: 'What is your final-year project about?' },
  { from: 182, ask: 'What kind of role are you looking for?' },
];
export const PAGE_ASKS: Record<string, string> = {
  '/work': 'Which project are you most proud of?',
  '/experience': 'What do you do at Forage AI?',
  '/education': 'How is college going?',
  '/about': 'What do you do away from the screen?',
  '/contact': 'What kind of role are you looking for?',
};
export const howAsk = (name: string) => `How does ${name} work?`;

/** The chat route lets every offered question straight through */
export const OFFERED = new Set<string>([...Object.values(SUGGESTIONS).flat(), ...RIDE_ASKS.map((r) => r.ask), ...Object.values(PAGE_ASKS), ...PROJECTS.map((p) => howAsk(p.name))]);
