/** Questions the chat offers. The chat route lets these straight through, so an offered question is never turned away. */
export const SUGGESTIONS = {
  Projects: ['Which project are you most proud of?', 'How does MR. Video understand a long video?', 'How does Case Diary avoid making things up?', 'What does ProtoFlow do differently?'],
  Work: ['What do you do at Forage AI?', 'What kind of role are you looking for?', 'What did you learn from your internships?', 'What are you best at?'],
  Thinking: ['What makes an agent trustworthy?', 'When would you not use an LLM?', 'How do you pick a model?', 'What are you learning now?'],
  Life: ['Why mountains?', 'Which bike, and why?', 'What do you do away from the screen?', 'What would you do if not AI?'],
} as const;
export const OFFERED = new Set<string>(Object.values(SUGGESTIONS).flat());
