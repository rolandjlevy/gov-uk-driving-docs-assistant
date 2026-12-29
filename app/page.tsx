'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import { parseAnswer, parseInline } from '../src/format/answer-blocks.js';

type Source = { url: string; title: string };
type Reply = { status: 'answered' | 'not_covered'; answer: string; sources: Source[] } | { error: string };

const EXAMPLES = [
  'How much is the vehicle tax for a petrol car?',
  'Do I need to tell DVLA when I sell my car?',
  'How many theory test questions are there?',
  'Can I drive in France on a UK licence?',
  'Which MOT garage is cheapest near Leicester?',
];
const MAX_CHARS = 500;
const MIN_CHARS = 3;
const SLOW_AFTER_MS = 5000;

const shortUrl = (s: string) => s.replace(/^https?:\/\/(www\.)?/, '');

function Inline({ text }: { text: string }) {
  return <>{parseInline(text).map((p, i) => (p.bold ? <strong key={i}>{p.text}</strong> : <Fragment key={i}>{p.text}</Fragment>))}</>;
}

function SourceLine({ source }: { source: Source }) {
  return (
    <p className="src">
      Source: <a href={source.url} target="_blank" rel="noreferrer">{shortUrl(source.title)}<span className="sr"> (opens in a new tab)</span></a>
    </p>
  );
}

function Answer({ text, sources }: { text: string; sources: Source[] }) {
  const blocks = parseAnswer(text);
  return (
    <>
      {blocks.map((b, i) => (
        <Fragment key={i}>
          {b.type === 'p' && <p><Inline text={b.text} /></p>}
          {b.type === 'ul' && <ul>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ul>}
          {b.type === 'ol' && <ol>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ol>}
          {i === 0 && sources.length > 0 && <SourceLine source={sources[0]} />}
        </Fragment>
      ))}
      {blocks.length === 0 && sources.length > 0 && <SourceLine source={sources[0]} />}
    </>
  );
}

export default function Home() {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [reply, setReply] = useState<Reply | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // After a few seconds, say it is still working (a question can take up to a minute).
  useEffect(() => {
    if (!busy) { setSlow(false); return; }
    const t = setTimeout(() => setSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(t);
  }, [busy]);

  // When an answer arrives, move focus to its heading so keyboard and screen-reader users land on it.
  useEffect(() => { if (reply) heading.current?.focus(); }, [reply]);

  async function ask(text: string) {
    if (busy) return;
    setBusy(true); setReply(null);
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: text }) });
      setReply(await res.json());
    } catch { setReply({ error: 'Could not reach the server. Check your connection and try again.' }); }
    setBusy(false);
  }

  const tooShort = q.trim().length < MIN_CHARS;
  const status = busy ? (slow ? 'Still working. Complex questions can take up to a minute.' : 'Searching GOV.UK…') : '';

  return (
    <>
      <h1>Ask about UK driving</h1>
      <p className="muted">Answers come only from GOV.UK driving and vehicle pages, with the page cited. If the pages do not cover it, it says so.</p>
      <p className="muted">Unofficial demo, not GOV.UK. I built it to show how an AI agent is built and measured: <a href="/evals">see the Evals</a>.</p>
      <form onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <label htmlFor="q">Your question</label>
        <textarea id="q" ref={box} value={q} maxLength={MAX_CHARS} aria-describedby="q-help" onChange={(e) => setQ(e.target.value)} />
        <p id="q-help" className="muted help">
          <span>{tooShort ? `Type at least ${MIN_CHARS} characters.` : ''}</span>
          <span>{q.length}/{MAX_CHARS}</span>
        </p>
        <button className="ask" disabled={busy || tooShort} aria-busy={busy}>
          {busy ? 'Searching GOV.UK…' : 'Ask'}
          {busy && <span className="spinner" aria-hidden="true" />}
        </button>
        <p role="status" className="muted status">{status}</p>
      </form>
      <p className="muted try">Or start from an example:</p>
      <div className="chips">{EXAMPLES.map((e) => <button key={e} type="button" disabled={busy} onClick={() => { setQ(e); box.current?.focus(); }}>{e}</button>)}</div>
      {reply && 'error' in reply && (
        <div className="card err">
          <h2 ref={heading} tabIndex={-1}>That didn’t work</h2>
          <p>{reply.error}</p>
        </div>
      )}
      {reply && 'status' in reply && (
        <div className={'card' + (reply.status === 'not_covered' ? ' nc' : '')}>
          <h2 ref={heading} tabIndex={-1}>{reply.status === 'not_covered' ? 'Not covered by the GOV.UK pages I can search' : 'Answer'}</h2>
          <Answer text={reply.answer} sources={reply.sources} />
          {reply.sources.length > 1 && (
            <div className="sources"><strong>All sources</strong><ul>{reply.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{shortUrl(s.title)}<span className="sr"> (opens in a new tab)</span></a></li>)}</ul></div>
          )}
        </div>
      )}
      <section id="about" className="about">
        <h2>About this project</h2>
        <p>I built this to show how to build an AI agent and measure whether it works. It searches 70 GOV.UK driving and vehicle pages, can read a full page when needed, and cites what it used.</p>
        <p>I use evals to measure it: the same questions go to the model on its own, to a single search and to the agent, and a second model scores each answer against expected facts. The expected facts are only partly checked by hand so far. <a href="/evals">See the results</a>, including where it fails.</p>
        <p>It can still get things wrong. Your question is sent to Anthropic and Voyage AI to be answered; this app doesn&apos;t save it.</p>
        <p><a href="https://github.com/rolandjlevy/gov-uk-driving-docs-assistant">Source code</a> · Built by <a href="https://rolandlevy.co.uk">Roland Levy</a></p>
      </section>
    </>
  );
}
