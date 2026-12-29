// Turns the plain-text answer from the agent into simple blocks the page can render as paragraphs and lists.
// Pure and dependency-free so it can be unit tested. It never produces HTML: the page renders blocks as React nodes.
export type Block = { type: 'p'; text: string } | { type: 'ul'; items: string[] } | { type: 'ol'; items: string[] };
export type Inline = { text: string; bold: boolean };

const BULLET = /^\s*(?:[-*•–])\s+(.*)$/;
const NUMBERED = /^\s*\d{1,2}[.)]\s+(.*)$/;

export function parseAnswer(raw: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const flushPara = () => { if (para.length) { blocks.push({ type: 'p', text: para.join(' ') }); para = []; } };
  const flushList = () => { if (list) { blocks.push(list); list = null; } };

  for (const line of raw.replace(/\r\n?/g, '\n').split('\n')) {
    const text = line.trim();
    if (!text) { flushPara(); flushList(); continue; }
    const b = BULLET.exec(line);
    const n = b ? null : NUMBERED.exec(line);
    if (b || n) {
      flushPara();
      const type = b ? 'ul' : 'ol';
      if (list && list.type !== type) flushList();
      if (!list) list = { type, items: [] };
      list.items.push((b ?? n)![1].trim());
    } else if (list && /^\s{2,}\S/.test(line)) {
      // An indented line continues the previous list item.
      list.items[list.items.length - 1] += ' ' + text;
    } else {
      flushList();
      para.push(text);
    }
  }
  flushPara(); flushList();
  return blocks;
}

/** Split text on **bold** markers. Unmatched markers are left as plain text. */
export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*([^*]+)\*\*/g;
  let last = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > last) out.push({ text: text.slice(last, m.index), bold: false });
    out.push({ text: m[1], bold: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), bold: false });
  return out;
}
