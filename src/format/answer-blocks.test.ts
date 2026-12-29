import { describe, expect, it } from 'vitest';
import { parseAnswer, parseInline } from './answer-blocks.js';

describe('parseAnswer', () => {
  it('splits paragraphs on blank lines and joins wrapped lines', () => {
    expect(parseAnswer('First line\nsecond line\n\nNext paragraph')).toEqual([
      { type: 'p', text: 'First line second line' },
      { type: 'p', text: 'Next paragraph' },
    ]);
  });

  it('turns "- " lines into a bullet list, even straight after a paragraph', () => {
    expect(parseAnswer('Cars registered after 2017:\n- First year: based on CO2\n- Second year: £200')).toEqual([
      { type: 'p', text: 'Cars registered after 2017:' },
      { type: 'ul', items: ['First year: based on CO2', 'Second year: £200'] },
    ]);
  });

  it('handles numbered lists and keeps bullets and numbers apart', () => {
    expect(parseAnswer('1. Apply online\n2) Pay the fee\n- Note')).toEqual([
      { type: 'ol', items: ['Apply online', 'Pay the fee'] },
      { type: 'ul', items: ['Note'] },
    ]);
  });

  it('appends an indented line to the previous list item', () => {
    expect(parseAnswer('- First\n   continued\n- Second')).toEqual([{ type: 'ul', items: ['First continued', 'Second'] }]);
  });

  it('does not treat a hyphen inside a sentence or a negative number as a bullet', () => {
    expect(parseAnswer('-5 degrees is cold\nA well-known rule')).toEqual([{ type: 'p', text: '-5 degrees is cold A well-known rule' }]);
  });

  it('returns nothing for empty text and tolerates CRLF', () => {
    expect(parseAnswer('')).toEqual([]);
    expect(parseAnswer('A\r\n\r\n- B')).toEqual([{ type: 'p', text: 'A' }, { type: 'ul', items: ['B'] }]);
  });
});

describe('parseInline', () => {
  it('marks bold runs and keeps the rest', () => {
    expect(parseInline('It costs **£34** online')).toEqual([
      { text: 'It costs ', bold: false },
      { text: '£34', bold: true },
      { text: ' online', bold: false },
    ]);
  });

  it('leaves an unmatched marker as plain text', () => {
    expect(parseInline('a ** b')).toEqual([{ text: 'a ** b', bold: false }]);
  });
});
