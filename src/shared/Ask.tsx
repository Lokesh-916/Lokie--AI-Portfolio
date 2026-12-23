'use client';

import { ArrowUp, RotateCcw, Square, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PROJECTS } from '@/content/projects';
import { REPLACE_MARKER } from '@/lib/chat-stream';
import { sendConversationEmailIfNeeded } from '@/lib/chat-utils';
import { listen, openProject } from './open';

interface Message { role: 'user' | 'assistant'; content: string }
const STORE = 'chat', IDLE_EMAIL_MS = 2 * 60 * 1000;
const IDEAS = ['Which project are you most proud of?', 'How do you find out why an agent fails?', 'What do you do at Forage AI?', 'When would you not use an LLM?', 'Why mountains?'];
const mentioned = (text: string) => PROJECTS.filter((p) => text.toLowerCase().includes(p.name.toLowerCase())).slice(0, 3);

export function Ask() {
  const box = useRef<HTMLDialogElement>(null), log = useRef<HTMLDivElement>(null), latest = useRef<Message[]>([]), request = useRef<AbortController | null>(null);
  const [messages, setMessages] = useState<Message[]>([]), [input, setInput] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const update = useCallback((next: Message[]) => { latest.current = next; setMessages(next); try { sessionStorage.setItem(STORE, JSON.stringify(next)); } catch { /* storage can be blocked */ } }, []);

  const send = useCallback(async (text: string) => {
    const content = text.trim(); if (!content || request.current) return;
    const controller = new AbortController(); request.current = controller;
    const history: Message[] = [...latest.current, { role: 'user', content }]; update(history); setInput(''); setError(''); setBusy(true);
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }), signal: controller.signal });
      if (!res.ok || !res.body) { const body = await res.json().catch(() => null); throw new Error(body?.error || 'The chat is unavailable right now. Please try again in a bit.'); }
      const reader = res.body.getReader(), decoder = new TextDecoder(); let received = '';
      for (;;) { const { done, value } = await reader.read(); if (done) break; received += decoder.decode(value, { stream: true }); const visible = received.slice(received.lastIndexOf(REPLACE_MARKER) + 1); if (visible) update([...history, { role: 'assistant', content: visible }]); }
    } catch (e) { if (!controller.signal.aborted) setError(e instanceof Error && !(e instanceof TypeError) ? e.message : 'The connection dropped. Please send that again.'); }
    finally { request.current = null; setBusy(false); }
  }, [update]);

  useEffect(() => { try { update(JSON.parse(sessionStorage.getItem(STORE) || '[]')); } catch { /* same */ } return listen('open-ask', (q) => { if (!box.current!.open) box.current!.showModal(); if (q) void send(q); }); }, [send, update]);
  useEffect(() => { const el = log.current; if (el) el.scrollTop = el.scrollHeight; }, [messages, busy, error]);
  // The visitor is told about this copy under the message box
  useEffect(() => {
    const email = () => { if (latest.current.at(-1)?.role === 'assistant') void sendConversationEmailIfNeeded(latest.current); };
    const timer = setTimeout(email, IDLE_EMAIL_MS); addEventListener('pagehide', email); return () => { clearTimeout(timer); removeEventListener('pagehide', email); };
  }, [messages]);

  return (
    <dialog ref={box} className="ask" aria-label="Ask Lokesh" data-lenis-prevent onClick={(e) => { if (e.target === box.current) box.current!.close(); }}>
      <div className="in">
        <header><h2>Ask me anything</h2>{messages.length > 0 && <button type="button" aria-label="Start over" title="Start over" onClick={() => { request.current?.abort(); update([]); setError(''); }}><RotateCcw size={18} aria-hidden="true" /></button>}<button type="button" aria-label="Close" onClick={() => box.current!.close()}><X size={22} aria-hidden="true" /></button></header>
        <div className="log" ref={log} role="log" aria-live="polite">
          {!messages.length && <><p>An AI version of me, built on my projects, work and interests. It says so when it does not know.</p><div className="ideas">{IDEAS.map((q) => <button type="button" key={q} onClick={() => send(q)}>{q}</button>)}</div></>}
          {messages.map((m, i) => m.role === 'user' ? <div key={i} className="me">{m.content}</div> : (
            <div key={i} className="it"><ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
              {!(busy && i === messages.length - 1) && mentioned(`${messages[i - 1]?.content ?? ''} ${m.content}`).map((p) => <button type="button" className="ref" key={p.slug} onClick={() => { box.current!.close(); openProject(p.slug); }}>{p.name}</button>)}</div>
          ))}
          {busy && messages.at(-1)?.role === 'user' && <div className="it wait" role="status">Thinking</div>}
          {error && <p role="alert" className="bad">{error}</p>}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); void send(input); }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} aria-label="Your question" placeholder="Ask about my work" maxLength={1000} enterKeyHint="send" autoComplete="off" />
          {busy ? <button type="button" aria-label="Stop" onClick={() => request.current?.abort()}><Square size={18} aria-hidden="true" /></button> : <button aria-label="Send" disabled={!input.trim()}><ArrowUp size={20} aria-hidden="true" /></button>}
        </form>
        <p className="note">I may be emailed this chat and your IP address, so leave out anything private.</p>
      </div>
    </dialog>
  );
}
