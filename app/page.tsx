'use client';
import { useState } from 'react';

type Source = { url: string; title: string };
type Reply = { status: 'answered' | 'not_covered'; answer: string; sources: Source[] } | { error: string };

const EXAMPLES = [
  'How much is the vehicle tax for a petrol car?',
  'Do I need to tell DVLA when I sell my car?',
  'How many theory test questions are there?',
  'Can I drive in France on a UK licence?',
  'Which MOT garage is cheapest near Leicester?',
];

export default function Home() {
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<Reply | null>(null);

  async function ask(text: string) {
    if (busy) return;
    setBusy(true); setReply(null);
    try {
      const res = await fetch('/api/ask', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ question: text }) });
      setReply(await res.json());
    } catch { setReply({ error: 'Could not reach the server. Try again.' }); }
    setBusy(false);
  }

  return (
    <>
      <h1>Ask about UK driving</h1>
      <p className="muted">Answers come only from GOV.UK driving and vehicle pages, with the page cited. If the pages do not cover it, it says so.</p>
      <form onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <label htmlFor="q">Your question</label>
        <textarea id="q" value={q} maxLength={500} onChange={(e) => setQ(e.target.value)} />
        <button disabled={busy || q.trim().length < 3} aria-busy={busy}>
          {busy ? 'Searching GOV.UK…' : 'Ask'}
          {busy && <span className="spinner" aria-hidden="true" />}
        </button>
      </form>
      <div className="chips">{EXAMPLES.map((e) => <button key={e} type="button" onClick={() => { setQ(e); ask(e); }}>{e}</button>)}</div>
      {reply && 'error' in reply && <div className="card err">{reply.error}</div>}
      {reply && 'status' in reply && (
        <div className={'card' + (reply.status === 'not_covered' ? ' nc' : '')}>
          {reply.status === 'not_covered' && <strong>Not covered by the GOV.UK pages I can search.{'\n'}</strong>}
          {reply.answer}
          {reply.sources.length > 0 && (
            <div className="sources"><strong>Sources</strong><ul>{reply.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.title}</a></li>)}</ul></div>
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
