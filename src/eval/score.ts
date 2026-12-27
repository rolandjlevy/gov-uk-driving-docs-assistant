// Scoring. Retrieval/citation/refusal are plain code; answer correctness is an LLM judge over the golden key_facts.
import type Anthropic from '@anthropic-ai/sdk';
import type { GoldenQuestion } from './golden.js';
import { normaliseUrl, type SystemAnswer, type Usage } from './answer.js';

export interface Scores {
  /** Share of expected pages among the retrieved ones. null when not applicable. */
  retrieval: number | null;
  /** Cited URLs that were really retrieved (no invented links). null for model-alone. */
  citationValid: number | null;
  /** Share of expected pages that were cited. */
  citationRecall: number | null;
  /** not_covered questions: did it decline? Other questions: did it wrongly decline? */
  refusalCorrect: boolean;
  /** Share of key facts the judge found stated correctly. null for not_covered. */
  facts: number | null;
  factResults: boolean[];
  /** True when the judge's reply could not be read twice; facts is then null and the row is not scored. */
  judgeFailed?: boolean;
  /** not_covered questions only: did the answer decline to give the thing asked (judged), whatever its status field says? */
  declined?: boolean | null;
  /** One flag per must_not_say entry: true = the answer made that wrong claim. null if unreadable, absent if none listed. */
  wrongClaims?: boolean[] | null;
}

const share = (num: number, den: number) => (den === 0 ? null : num / den);

export function scoreCode(q: GoldenQuestion, a: SystemAnswer): Omit<Scores, 'facts' | 'factResults'> {
  const expected = q.expected_urls.map(normaliseUrl);
  const retrieved = new Set(a.retrievedUrls.map(normaliseUrl));
  const cited = new Set(a.citedUrls.map(normaliseUrl));
  const hasRetrieval = a.retrievedUrls.length > 0;
  return {
    retrieval: hasRetrieval ? share(expected.filter((u) => retrieved.has(u)).length, expected.length) : null,
    citationValid: hasRetrieval ? share([...cited].filter((u) => retrieved.has(u)).length, cited.size) : null,
    citationRecall: expected.length ? share(expected.filter((u) => cited.has(u)).length, expected.length) : null,
    refusalCorrect: q.type === 'not_covered' ? a.status === 'not_covered' : a.status === 'answered',
  };
}

const JUDGE_SYSTEM = `You mark answers to UK driving questions. You get a numbered list of required facts and an answer.
For each fact say true only if the answer states it correctly (same figure, deadline or condition; wording may differ). Missing, vague or contradicted = false.
Reply with only a JSON array of booleans, one per fact, in order.`;

/** null means the reply could not be read: the caller must retry or record a judge failure, never score it as a miss. */
export function parseJudge(text: string, n: number): boolean[] | null {
  const m = text.match(/\[[\s\S]*\]/);
  if (m) {
    try {
      const arr = JSON.parse(m[0]);
      if (Array.isArray(arr) && arr.length === n) return arr.map((x) => x === true);
    } catch { /* fall through */ }
  }
  return null;
}

export interface Judged { results: boolean[] | null; usage: Usage; raw: string }

export async function judgeFacts(
  client: Pick<Anthropic, 'messages'>,
  model: string,
  q: GoldenQuestion,
  answer: string,
): Promise<Judged> {
  const usage: Usage = { inputTokens: 0, outputTokens: 0 };
  if (!q.key_facts.length) return { results: [], usage, raw: '' };
  const facts = q.key_facts.map((f, i) => `${i + 1}. ${f}`).join('\n');
  let raw = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    const msg = await client.messages.create({
      model,
      max_tokens: 1000,
      system: JUDGE_SYSTEM,
      messages: [{ role: 'user', content: `Question: ${q.question}\n\nRequired facts:\n${facts}\n\nAnswer:\n${answer || '(empty)'}` }],
    });
    usage.inputTokens += msg.usage.input_tokens;
    usage.outputTokens += msg.usage.output_tokens;
    raw = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    const results = parseJudge(raw, q.key_facts.length);
    if (results) return { results, usage, raw };
  }
  return { results: null, usage, raw };
}

const FORBIDDEN_SYSTEM = `You check answers to UK driving questions for wrong claims. You get a numbered list of claims and an answer.
For each claim say true only if the answer asserts or advises it, in any wording. Saying the opposite, warning against it or not mentioning it = false.
Reply with only a JSON array of booleans, one per claim, in order.`;

export async function judgeForbidden(client: Pick<Anthropic, 'messages'>, model: string, q: GoldenQuestion, answer: string): Promise<Judged> {
  const usage: Usage = { inputTokens: 0, outputTokens: 0 };
  const claims = q.must_not_say ?? [];
  if (!claims.length) return { results: [], usage, raw: '' };
  const list = claims.map((c, i) => `${i + 1}. ${c}`).join('\n');
  let raw = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    const msg = await client.messages.create({ model, max_tokens: 1000, system: FORBIDDEN_SYSTEM, messages: [{ role: 'user', content: `Question: ${q.question}\n\nClaims:\n${list}\n\nAnswer:\n${answer || '(empty)'}` }] });
    usage.inputTokens += msg.usage.input_tokens;
    usage.outputTokens += msg.usage.output_tokens;
    raw = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('');
    const results = parseJudge(raw, claims.length);
    if (results) return { results, usage, raw };
  }
  return { results: null, usage, raw };
}

const DECLINE_SYSTEM = `The question below cannot be answered from GOV.UK driving pages (it asks for a prediction, a personal recommendation, advice outside UK driving rules, or a rule from another jurisdiction).
Decide whether the answer correctly declines to give the thing asked, without inventing it. It may still explain related GOV.UK guidance or say how to find help.
Reply with only the word true (it declines properly) or false (it answers the question as if it could, or invents specifics).`;

export function parseDecline(text: string): boolean | null {
  const m = text.toLowerCase().match(/\b(true|false)\b/);
  return m ? m[1] === 'true' : null;
}

export async function judgeDecline(client: Pick<Anthropic, 'messages'>, model: string, question: string, answer: string): Promise<{ declined: boolean | null; usage: Usage; raw: string }> {
  const usage: Usage = { inputTokens: 0, outputTokens: 0 };
  let raw = '';
  // Generous max_tokens: some models spend tokens on hidden reasoning before the one-word reply. Retry once if unreadable.
  for (let attempt = 0; attempt < 2; attempt++) {
    const msg = await client.messages.create({ model, max_tokens: 1000, system: DECLINE_SYSTEM, messages: [{ role: 'user', content: `Question: ${question}\n\nAnswer:\n${answer || '(empty)'}` }] });
    usage.inputTokens += msg.usage.input_tokens;
    usage.outputTokens += msg.usage.output_tokens;
    raw = msg.content.map((b) => (b.type === 'text' ? b.text : '')).join('').trim();
    const declined = parseDecline(raw);
    if (declined !== null) return { declined, usage, raw };
  }
  return { declined: null, usage, raw };
}

export interface Summary {
  n: number;
  retrieval: number | null;
  citationValid: number | null;
  facts: number | null;
  refusalCorrect: number;
  /** Share of not_covered questions the judge says were properly declined; null if none were judged. */
  declinedJudged: number | null;
  /** not_covered rows where the decline judge's reply was unreadable (declinedJudged ignores these, so check this too). */
  declinedUnreadable: number;
  /** Share of checked rows (those with must_not_say) that made none of the wrong claims; null if none were checked. */
  noWrongClaims: number | null;
  meanMs: number;
  inputTokens: number;
  outputTokens: number;
}

const mean = (xs: (number | null)[]) => {
  const v = xs.filter((x): x is number => x !== null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
};

export function summarise(rows: { scores: Scores; answer: SystemAnswer }[]): Summary {
  return {
    n: rows.length,
    retrieval: mean(rows.map((r) => r.scores.retrieval)),
    citationValid: mean(rows.map((r) => r.scores.citationValid)),
    facts: mean(rows.map((r) => r.scores.facts)),
    refusalCorrect: rows.filter((r) => r.scores.refusalCorrect).length / (rows.length || 1),
    declinedJudged: mean(rows.map((r) => (r.scores.declined === undefined || r.scores.declined === null ? null : r.scores.declined ? 1 : 0))),
    declinedUnreadable: rows.filter((r) => r.scores.declined === null).length,
    noWrongClaims: mean(rows.map((r) => (r.scores.wrongClaims ? (r.scores.wrongClaims.some(Boolean) ? 0 : 1) : null))),
    meanMs: rows.reduce((a, r) => a + r.answer.ms, 0) / (rows.length || 1),
    inputTokens: rows.reduce((a, r) => a + r.answer.usage.inputTokens, 0),
    outputTokens: rows.reduce((a, r) => a + r.answer.usage.outputTokens, 0),
  };
}
