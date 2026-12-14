// One question, one local return address. No workspace identifiers cross devices.
// A card is plain text. Possession of a ticket is NOT proof of authorship.
import {activeSources, createLedger} from './reconstruction-core.js';
import {addClarification, answerClarification, clarificationItems, historicalSource} from './clarification.js';

const FORMAT = 'care-notes-card';
const HEADER = 'Care Notes · https://care-notes.lthihuong602.chatgpt.site/?view=exchange';
export const MAX_CARD_BYTES = 49152;
const check = (ok, code = 'invalid_card') => { if (!ok) throw Error(code); };
const validTicket = v => typeof v === 'string' && /^[0-9a-f]{32}$/.test(v);
const validText = (v, max) => typeof v === 'string' && v.length <= max && v.trim().length > 0;
const shape = (v, keys) => v && typeof v === 'object' && !Array.isArray(v) &&
  Object.keys(v).length === keys.length && keys.every(key => Object.hasOwn(v, key));

function validateCard(card) {
  const keys = ['format', 'version', 'kind', 'ticket', 'question'];
  if (card?.kind === 'reply') keys.push('author', 'text');
  check(shape(card, keys) && card.format === FORMAT && card.version === 1);
  check(['question', 'reply'].includes(card.kind) && validTicket(card.ticket) && validText(card.question, 1000));
  if (card.kind === 'reply') check(validText(card.author, 80) && validText(card.text, 5000));
  return card;
}

export function readCard(raw) {
  check(typeof raw === 'string' && raw.length <= MAX_CARD_BYTES);
  check(new TextEncoder().encode(raw).byteLength <= MAX_CARD_BYTES);
  let body = raw.trim();
  if (body.startsWith(HEADER + '\n') || body.startsWith(HEADER + '\r\n')) body = body.slice(HEADER.length);
  let card;
  try { card = JSON.parse(body); } catch { throw Error('invalid_card'); }
  return validateCard(card);
}

export function cardText(card, withLink = false) {
  return (withLink ? HEADER + '\n' : '') + JSON.stringify(validateCard(card), null, 2);
}

export function replyCard(card, author, text) {
  check(validateCard(card).kind === 'question');
  return validateCard({...card, kind: 'reply', author, text});
}

function newTicket() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
}

// At most one card per question. Reissuing retires the earlier ticket. The
// independent reply source and its clarification history survive replacement.
export function validateExchanges(ledger, rows) {
  check(Array.isArray(rows) && rows.length <= 80, 'invalid_exchange');
  const questions = new Map(clarificationItems(ledger).map(q => [q.id, q]));
  const tickets = new Set(), questionIds = new Set(), replies = new Set();
  return rows.map(row => {
    check(shape(row, ['ticket', 'questionId', 'versions', 'answerId']), 'invalid_exchange');
    const {ticket, questionId, versions, answerId} = row;
    const q = questions.get(questionId);
    check(q && !questionIds.has(questionId) && validTicket(ticket) && !tickets.has(ticket), 'invalid_exchange');
    check(Array.isArray(versions) && versions.length === q.refs.length && versions.every((version, i) =>
      Number.isSafeInteger(version) && version >= q.refs[i].version &&
      historicalSource(ledger, {id: q.refs[i].id, version})), 'invalid_exchange');
    if (answerId !== null) {
      check(!replies.has(answerId) && q.answers.some(a => a.id === answerId && a.version === 1), 'invalid_exchange');
      replies.add(answerId);
    }
    questionIds.add(questionId);
    tickets.add(ticket);
    return {ticket, questionId, versions: [...versions], answerId};
  });
}

export function exchangeItems(ledger) {
  const rows = validateExchanges(ledger, ledger.exchanges ?? []);
  const sources = new Map(activeSources(ledger).map(s => [s.id, s]));
  return clarificationItems(ledger).map(q => {
    const row = rows.find(r => r.questionId === q.id);
    const current = q.refs.map(r => sources.get(r.id));
    const withdrawn = current.some(s => !s);
    const changed = row && current.some((s, i) => s?.version !== row.versions[i]);
    const state = row?.answerId ? 'used' : withdrawn ? 'withdrawn' : changed ? 'stale' : row ? 'waiting' : 'ready';
    const previous = (changed && !withdrawn) ? q.refs.map((r,i) =>
      historicalSource(ledger, {id:r.id, version:row.versions[i]})) : [];
    return {q, row, current, previous, state, withdrawn};
  });
}

export function issueCard(ledger, questionId) {
  const item = exchangeItems(ledger).find(i => i.q.id === questionId);
  check(item && !item.withdrawn, 'withdrawn');
  check(ledger.sources.length < 40, 'full');
  const row = {questionId, ticket: newTicket(), versions: item.current.map(s => s.version), answerId: null};
  const others = (ledger.exchanges || []).filter(r => r.questionId !== questionId);
  return {...ledger, exchanges: validateExchanges(ledger, [...others, row])};
}

export function revokeCard(ledger, questionId) {
  const rows = validateExchanges(ledger, ledger.exchanges || []);
  check(rows.some(r => r.questionId === questionId && !r.answerId), 'unmatched');
  return {...ledger, exchanges: rows.filter(r => r.questionId !== questionId)};
}

export function questionCard(ledger, questionId) {
  const item = exchangeItems(ledger).find(i => i.q.id === questionId);
  check(item && item.state === 'waiting', item?.state || 'unmatched');
  return validateCard({format: FORMAT, version: 1, kind: 'question', ticket: item.row.ticket, question: item.q.question});
}

// Preview is read-only. Re-run this exact check at import, even after a successful preview.
export function matchReply(ledger, card) {
  check(validateCard(card).kind === 'reply');
  const item = exchangeItems(ledger).find(i => i.row?.ticket === card.ticket);
  check(item && item.q.question === card.question, 'unmatched');
  check(item.state === 'waiting', item.state);
  check(ledger.sources.length < 40, 'full');
  return item;
}

export function acceptReply(ledger, card, {id, recordedAt}) {
  const {q} = matchReply(ledger, card);
  const next = answerClarification(ledger, q.id, {id, author: card.author, text: card.text, recordedAt});
  const rows = next.exchanges.map(r => r.ticket === card.ticket ? {...r, answerId: id} : r);
  return {...next, exchanges: validateExchanges(next, rows)};
}

export function exchangeDemo(lang) {
  const zh = lang === 'zh', recordedAt = '2026-10-12T21:30:00+08:00';
  const ledger = createLedger([
    {id:'door', author:zh?'姐姐':'Sister', recordedAt, text:zh?'20:55 我听到开门声，以为妈妈出去了。':'At 20:55 I heard the door and thought Mum went out.'},
    {id:'room', author:zh?'弟弟':'Brother', recordedAt, text:zh?'21:00 我回来时，妈妈在客厅。':'Mum was in the living room when I got back at 21:00.'}
  ]);
  const question = zh?'【虚构示例】20:55 开门时，你亲眼看到了谁？':'[Fictional] Who did you see at the door at 20:55?';
  return issueCard(addClarification(ledger, {id:'door-question', question,
    refs:[{id:'door',version:1},{id:'room',version:1}]}), 'door-question');
}

export function demoReply(ledger, lang) {
  return replyCard(questionCard(ledger, 'door-question'), lang === 'zh'?'小姨':'Aunt',
    lang === 'zh'?'是我开的门。我去拿快递了，没看到妈妈有没有出去。':'I opened the door to collect a parcel. I did not see whether Mum went out.');
}
