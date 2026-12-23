'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowUp, ArrowUpRight, Briefcase, Check, Copy, Layers, Mountain, RotateCcw, Sparkle, Square } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Lokie, type Mood } from '@/components/Lokie';
import { PROJECTS } from '@/content/projects';
import { REPLACE_MARKER } from '@/lib/chat-stream';
import { sendConversationEmailIfNeeded } from '@/lib/chat-utils';

interface Message { role: 'user' | 'assistant'; content: string }

const STORE = 'chat';
const IDLE_EMAIL_MS = 2 * 60 * 1000;
const TOPICS = [
  { icon: Layers, name: 'Projects', ask: ['Which project are you most proud of?', 'How does MR. Video understand a long video?', 'How does Case Diary avoid making things up?', 'What does ProtoFlow do differently?'] },
  { icon: Briefcase, name: 'Work', ask: ['What do you do at Forage AI?', 'What kind of role are you looking for?', 'What did you learn from your internships?', 'What are you best at?'] },
  { icon: Sparkle, name: 'Thinking', ask: ['What makes an agent trustworthy?', 'When would you not use an LLM?', 'How do you pick a model?', 'What are you learning now?'] },
  { icon: Mountain, name: 'Life', ask: ['Why mountains?', 'Which bike, and why?', 'What do you do away from the screen?', 'What would you do if not AI?'] },
];

const mentioned = (text: string) => PROJECTS.filter((p) => text.toLowerCase().includes(p.name.toLowerCase())).slice(0, 3);

const Face = () => <Image className="face-small" src="/lokie/face.webp" alt="" width={44} height={44} />;

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  const copy = () => navigator.clipboard.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); }).catch(() => {});
  return <button className="copy" onClick={copy} aria-label={done ? 'Copied' : 'Copy this reply'}>{done ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}</button>;
}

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
  const [topic, setTopic] = useState(0);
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

  const clear = () => {
    request.current?.abort();
    update([]);
    setError('');
  };

  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = box.current!;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [input]);

  const asked = new Set(messages.filter((m) => m.role === 'user').map((m) => m.content));
  const nextUp = TOPICS.flatMap((t) => t.ask).filter((q) => !asked.has(q)).slice(0, 3);
  const waiting = busy && messages.at(-1)?.role === 'user';
  const [cheer, setCheer] = useState(false), was = useRef(false);
  useEffect(() => {
    if (busy) { was.current = true; return; }
    if (!was.current) return;
    was.current = false; setCheer(true); const t = setTimeout(() => setCheer(false), 2400); return () => clearTimeout(t);
  }, [busy]);
  const mood: Mood = error ? 'surprised' : busy ? 'laptop' : input.trim() ? 'think' : cheer ? 'wave' : 'sit';

  return (
    <div className={`chat${messages.length ? ' talking' : ''}`}>
      <Lokie mood={mood} talking={messages.length > 0} />
      <section className="talk">
      <div className="log" ref={log}>
        {messages.length === 0 ? (
          <div className="start">
            <h1>Hi, I am Lokie</h1>
            <p className="lead">The AI version of Lokesh. Ask about the projects, the work, or life away from the screen.</p>
            <div className="topics" role="tablist" aria-label="Topics">
              {TOPICS.map((t, i) => <button key={t.name} role="tab" aria-selected={i === topic} onClick={() => setTopic(i)}><t.icon size={18} aria-hidden="true" />{t.name}</button>)}
            </div>
            <div className="sugg" key={topic}>{TOPICS[topic].ask.map((q) => <button key={q} onClick={() => send(q)}>{q}<ArrowUpRight size={18} aria-hidden="true" /></button>)}</div>
          </div>
        ) : (
          <div className="inner" role="log" aria-live="polite">
            {messages.map((m, i) => {
              if (m.role === 'user') return <div key={i} className="msg user">{m.content}</div>;
              const writing = busy && i === messages.length - 1;
              const links = writing ? [] : mentioned(`${messages[i - 1]?.content ?? ''} ${m.content}`);
              return (
                <div key={i} className="msg assistant">
                  <Face />
                  <div className="text">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                    {links.length > 0 && <div className="cards">{links.map((p) => <Link key={p.slug} href={`/work/${p.slug}`}><b>{p.name}</b><span>{p.line}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div>}
                    {!writing && <CopyButton text={m.content} />}
                  </div>
                </div>
              );
            })}
            {waiting && <div className="msg assistant" role="status"><Face /><span className="dots3" aria-label="Lokie is typing"><i /><i /><i /></span></div>}
            {error && <p className="msg error" role="alert">{error}</p>}
            {!busy && <div className="after">{nextUp.map((q) => <button key={q} onClick={() => send(q)}>{q}</button>)}</div>}
          </div>
        )}
      </div>
      <div className="say">
        <div className="inner">
          <form onSubmit={(e) => { e.preventDefault(); send(input); }}>
            {messages.length > 0 && <button type="button" className="again" aria-label="Start over" title="Start over" onClick={clear}><RotateCcw size={18} aria-hidden="true" /></button>}
            <textarea ref={box} rows={1} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(input); } }} aria-label="Your message" placeholder="Ask Lokie" maxLength={1000} enterKeyHint="send" />
            {busy ? (
              <button type="button" aria-label="Stop" onClick={() => request.current?.abort()}><Square size={18} aria-hidden="true" /></button>
            ) : (
              <button aria-label="Send" disabled={!input.trim()}><ArrowUp size={20} aria-hidden="true" /></button>
            )}
          </form>
          <p>Lokesh may be emailed this chat and your IP address, so leave out anything private.</p>
        </div>
      </div>
      </section>
    </div>
  );
}
