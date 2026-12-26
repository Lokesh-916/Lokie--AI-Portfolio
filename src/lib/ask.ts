import { SEAL_MARKER } from '@/lib/chat-stream';

export interface Message { role: 'user' | 'assistant'; content: string; /** The server's signature. A reply without one is forgotten. */ seal?: string }
/** One conversation per tab, shared by the chat page and the Lokie who follows you around */
const STORE = 'chat';
export function restore(): Message[] { try { return JSON.parse(sessionStorage.getItem(STORE) || '[]'); } catch { return []; } }
export function keep(messages: Message[]) { try { sessionStorage.setItem(STORE, JSON.stringify(messages)); } catch { /* storage can be blocked */ } }

/** Sends the conversation and calls back with the reply so far. Throws an error with a sentence fit to show. */
export async function ask(messages: Message[], signal: AbortSignal, onText: (text: string, seal?: string) => void) {
  try {
    const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages }), signal });
    if (!res.ok || !res.body) { const body = await res.json().catch(() => null); throw new Error(body?.error || 'The chat is unavailable right now. Please try again in a bit.'); }
    const reader = res.body.getReader(), decoder = new TextDecoder(); let got = '';
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      got += decoder.decode(value, { stream: true });
      const [text, seal] = got.split(SEAL_MARKER); if (text) onText(text, seal);
    }
  } catch (e) { throw e instanceof Error && !(e instanceof TypeError) ? e : new Error('The connection dropped. Please send that again.'); }
}
