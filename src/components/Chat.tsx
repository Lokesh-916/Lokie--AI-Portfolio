'use client';
/* eslint-disable @next/next/no-img-element */

import { ArrowRight, ArrowUp, Square } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { REPLACE_MARKER } from '@/lib/chat-stream';
import { sendConversationEmailIfNeeded } from '@/lib/chat-utils';

interface Message { role: 'user' | 'assistant'; content: string }

const STORE = 'chat';
const IDLE_EMAIL_MS = 2 * 60 * 1000;
const SUGGESTIONS = [
  'What do you do at Forage AI?',
  'Which project are you most proud of?',
  'How does Case Diary avoid making things up?',
  'What kind of role are you looking for?',
];

function restore(): Message[] {
  try { return JSON.parse(sessionStorage.getItem(STORE) || '[]'); } catch { return []; }
}

export function Chat() {
  const router = useRouter();
  const query = useSearchParams().get('query');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const latest = useRef<Message[]>([]);
  const request = useRef<AbortController | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const update = useCallback((next: Message[]) => {
    latest.current = next;
    setMessages(next);
    try { sessionStorage.setItem(STORE, JSON.stringify(next)); } catch { /* storage can be blocked */ }
  }, []);

  const send = useCallback(async (text: string) => {
    const content = text.trim();
    if (!content || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    const history: Message[] = [...latest.current, { role: 'user', content }];
    update(history);
    setInput('');
    setError('');
    setBusy(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error || 'The chat is unavailable right now. Please try again in a bit.');
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let received = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        received += decoder.decode(value, { stream: true });
        const visible = received.slice(received.lastIndexOf(REPLACE_MARKER) + 1);
        if (visible) update([...history, { role: 'assistant', content: visible }]);
      }
    } catch (e) {
      if (!controller.signal.aborted) {
        const known = e instanceof Error && !(e instanceof TypeError);
        setError(known ? e.message : 'The connection dropped. Please send that again.');
      }
    } finally {
      request.current = null;
      setBusy(false);
    }
  }, [update]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    update(restore());
    if (query) {
      router.replace('/chat');
      send(query);
    }
  }, [query, router, send, update]);

  useEffect(() => {
    const el = log.current;
    if (el && messages.length) el.scrollTop = el.scrollHeight;
  }, [messages, busy, error]);

  // The visitor is told about this copy under the message box
  useEffect(() => {
    const email = () => {
      if (latest.current.at(-1)?.role === 'assistant') sendConversationEmailIfNeeded(latest.current);
    };
    const timer = setTimeout(email, IDLE_EMAIL_MS);
    window.addEventListener('pagehide', email);
    return () => { clearTimeout(timer); window.removeEventListener('pagehide', email); };
  }, [messages]);

  const waiting = busy && messages.at(-1)?.role === 'user';

  return (
    <div className="chat">
      <div className="log" ref={log}>
        <div className="inner" role="log" aria-live="polite">
          {messages.length === 0 ? (
            <div className="start">
              <div>
                <h1>Ask me anything</h1>
                <p className="lead" style={{ marginTop: 16 }}>An AI version of me, built on my projects, work and interests.</p>
              </div>
              <img src="/art/dog-sit.webp" width={500} height={665} alt="Ink sketch of a German Shepherd" />
              <div className="sugg">
                {SUGGESTIONS.map((s) => (
                  <button key={s} onClick={() => send(s)}>{s}<ArrowRight size={18} aria-hidden="true" /></button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>
                {m.role === 'user' ? m.content : <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>}
              </div>
            ))
          )}
          {waiting && <div className="dots" role="status" aria-label="Writing a reply"><i /><i /><i /></div>}
          {error && <p className="msg error" role="alert">{error}</p>}
        </div>
      </div>
      <div className="say">
        <div className="inner">
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Your message" placeholder="Ask about my work" maxLength={1000} autoComplete="off" enterKeyHint="send" />
            {busy ? (
              <button type="button" aria-label="Stop" onClick={() => request.current?.abort()}><Square size={18} aria-hidden="true" /></button>
            ) : (
              <button aria-label="Send" disabled={!input.trim()}><ArrowUp size={20} aria-hidden="true" /></button>
            )}
          </form>
          <p>I may be emailed a copy of this chat along with your IP address, so please leave out anything private.</p>
        </div>
      </div>
    </div>
  );
}
