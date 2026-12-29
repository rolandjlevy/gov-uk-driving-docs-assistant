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
const COUNT_FROM = 400;

const shortUrl = (s: string) => s.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function Inline({ text }: { text: string }) {
  return <>{parseInline(text).map((p, i) => (p.bold ? <strong key={i}>{p.text}</strong> : <Fragment key={i}>{p.text}</Fragment>))}</>;
}

function ExternalLink({ source, children }: { source: Source; children: React.ReactNode }) {
  return <a href={source.url} target="_blank" rel="noreferrer">{children}<span className="sr"> (opens in a new tab)</span></a>;
}

function Answer({ text, sources }: { text: string; sources: Source[] }) {
  const blocks = parseAnswer(text);
  const first = sources[0] && <p className="src">Source: <ExternalLink source={sources[0]}>{shortUrl(sources[0].title)}</ExternalLink></p>;
  return (
    <>
      {blocks.map((b, i) => (
        <Fragment key={i}>
          {b.type === 'p' && <p><Inline text={b.text} /></p>}
          {b.type === 'ul' && <ul>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ul>}
          {b.type === 'ol' && <ol>{b.items.map((t, j) => <li key={j}><Inline text={t} /></li>)}</ol>}
          {i === 0 && first}
        </Fragment>
      ))}
      {blocks.length === 0 && first}
    </>
  );
}

export default function Home() {
  const [q, setQ] = useState('');
  const [asked, setAsked] = useState('');
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [reply, setReply] = useState<Reply | null>(null);
  const box = useRef<HTMLInputElement>(null);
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
    setBusy(true); setReply(null); setAsked(text.trim());
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: text }) });
      setReply(await res.json());
    } catch { setReply({ error: 'Could not reach the server. Check your connection and try again.' }); }
    setBusy(false);
  }

  const tooShort = q.trim().length < MIN_CHARS;
  const status = busy ? (slow ? 'Still working. Complex questions can take up to a minute.' : 'Searching GOV.UK…') : '';
  const hint = tooShort ? `Type at least ${MIN_CHARS} characters.` : q.length >= COUNT_FROM ? `${q.length}/${MAX_CHARS} characters` : '';

  return (
    <>
      <div className="cols">
        <section className="col-main">
          <h1>Ask about driving and vehicles</h1>
          <p className="lede">Licences, MOT, tax, penalty points. Every answer cites the GOV.UK page it came from, or says plainly that it can’t help.</p>
          <form className="ask-form" onSubmit={(e) => { e.preventDefault(); if (!tooShort) ask(q); }}>
            <label htmlFor="q" className="sr">Your question</label>
            <input id="q" ref={box} type="text" value={q} maxLength={MAX_CHARS} autoComplete="off" enterKeyHint="send" placeholder="e.g. How do I renew my driving licence?" aria-describedby="q-help" onChange={(e) => setQ(e.target.value)} />
            <button className="ask" disabled={busy || tooShort} aria-busy={busy}>
              {busy ? 'Searching…' : 'Ask'}
              {busy && <span className="spinner" aria-hidden="true" />}
            </button>
          </form>
          <p id="q-help" className="help">{hint}</p>
          <p role="status" className="status">{status}</p>
          <div className="chips" role="group" aria-label="Example questions">
            <span className="try">Try:</span>
            {EXAMPLES.map((e) => <button key={e} type="button" disabled={busy} onClick={() => { setQ(e); box.current?.focus(); }}>{e}</button>)}
          </div>
          {reply && 'error' in reply && (
            <article className="card err">
              <h2 className="pill" ref={heading} tabIndex={-1}>Problem</h2>
              <p>{reply.error}</p>
            </article>
          )}
          {reply && 'status' in reply && reply.status === 'answered' && (
            <article className="card">
              <h2 className="pill" ref={heading} tabIndex={-1}>Answered</h2>
              <Answer text={reply.answer} sources={reply.sources} />
              {reply.sources.length > 0 && (
                <div className="sources">
                  <h3>Sources</h3>
                  <ol>{reply.sources.map((s) => (
                    <li key={s.url}><ExternalLink source={s}><span className="t">{shortUrl(s.title)}</span><span className="u">{shortUrl(s.url)}</span></ExternalLink></li>
                  ))}</ol>
                </div>
              )}
            </article>
          )}
          {reply && 'status' in reply && reply.status === 'not_covered' && (
            <article className="card nc">
              <h2 className="pill" ref={heading} tabIndex={-1}>Not covered</h2>
              {asked && <p className="asked">{asked}</p>}
              <p><strong>Not covered by the GOV.UK pages I can search.</strong></p>
              <Answer text={reply.answer} sources={reply.sources} />
            </article>
          )}
        </section>
        <aside id="how" aria-labelledby="how-h">
          <div className="dark">
            <h2 id="how-h" className="label">How it works</h2>
            <div className="step"><span className="mono">1 · search_docs</span><p>Looks up passages in 70 GOV.UK driving and vehicle pages.</p></div>
            <div className="step"><span className="mono">2 · read_page</span><p>Opens a whole page when a passage isn’t enough to be sure.</p></div>
            <div className="step"><span className="mono">3 · answer</span><p>Replies with the facts and the pages used, or says it isn’t covered. Code rejects any cited page the agent did not retrieve.</p></div>
          </div>
          <p className="aside-note">It is scored on a fixed set of questions, including ones it should refuse. <a href="/evals">See how it scores</a>.</p>
        </aside>
      </div>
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
