import {activeSources, reviseSource} from './reconstruction-core.js';
import {addClarification} from './clarification.js';
import {cardCopy} from './exchange-copy.js';
import {saveFile} from './device-client.js';
import {
  MAX_CARD_BYTES, acceptReply, cardText, demoReply, exchangeItems,
  issueCard, matchReply, questionCard, readCard, replyCard, revokeCard
} from './exchange.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
const button = (action, label, attrs = '') =>
  `<button type="button" data-action="card-${action}" ${attrs}>${esc(label)}</button>`;
const art = `<svg class="card-art" viewBox="0 0 156 120" aria-hidden="true" fill="none">
  <g transform="rotate(-12 60 65)"><rect x="12" y="21" width="95" height="71" rx="11" fill="#b3f3d4"/>
  <circle cx="31" cy="41" r="7" fill="#18866e"/><path d="M46 41H85M26 59H88M26 71H51" stroke="#18866e" stroke-width="4" stroke-linecap="round"/></g>
  <g transform="rotate(9 94 68)"><path d="M64 38H132Q142 38 142 48V87Q142 97 132 97H119L105 108V97H64Q54 97 54 87V48Q54 38 64 38Z" fill="#fff"/>
  <path d="M73 56H120M73 69H113M73 82H93" stroke="#4562cc" stroke-width="4" stroke-linecap="round"/></g>
  <path d="M124 21L132 10M132 29L146 24" stroke="#ffca75" stroke-width="4" stroke-linecap="round"/></svg>`;

export function exchangeBanner(lang, demo) {
  const c = cardCopy(lang);
  return `<section class="card-banner"><div><h2>${c.home}</h2><p>${c.blurb}</p>
    <div class="toolbar">${button('start', c.start)}${demo ? '' : button('demo', c.demo)}</div></div>${art}</section>`;
}

function output(card, c) {
  return `<article class="panel card-envelope">
    <p class="card-tag">${card.kind === 'question' ? c.card : c.answer} · ${card.ticket.slice(-6)}</p>
    <h2>${esc(card.question)}</h2>
    ${card.kind === 'reply' ? `<strong>${esc(card.author)}</strong><blockquote>${esc(card.text)}</blockquote>` : ''}
    <p>${card.kind === 'question' ? c.directions : c.return}</p>
    <p class="note">${c.privacy}</p>
    <details><summary>${c.raw}</summary><pre>${esc(cardText(card))}</pre></details>
    <div class="toolbar">${button('copy', c.copy, 'class="primary"')}${button('file', c.file)}</div>
  </article>`;
}

function originals(item, c, open = false) {
  const quote = (s, label = '') => `<p class="meta">${esc(label)} ${esc(s.author)} · v${s.version}</p><blockquote>${esc(s.text)}</blockquote>`;
  return `<details ${open ? 'open' : ''}><summary>${c.local}</summary>
    ${item.current.map((s,i) => {
      if (!s) return `<p class="note">${c.withdrawn}</p>`;
      const old = item.previous[i];
      return old && old.version !== s.version ? quote(old, c.before) + quote(s, c.now) : quote(s);
    }).join('')}</details>`;
}

function outbox(ledger, c, d) {
  const sources = activeSources(ledger), items = exchangeItems(ledger);
  const selected = items.find(i => i.q.id === d.outId && i.state === 'waiting');
  return `${selected ? output(questionCard(ledger, selected.q.id), c) + button('back', c.back) : ''}
    ${!selected && sources.length ? `<section class="panel card-create"><h2>${c.create}</h2>
      <form id="card-ask"><label>${c.question}<textarea name="cardQuestion" maxlength="1000" required placeholder="${c.placeholder}">${esc(d.question)}</textarea></label>
      <p class="meta">${c.omitted}</p><fieldset><legend>${c.choose}</legend><div class="card-refs">
        ${[...sources].reverse().map(s => `<label class="consent"><input type="checkbox" name="cardRef" value="${esc(s.id)}" ${d.refs.includes(s.id) ? 'checked' : ''}>
          <span><strong>${esc(s.author)}</strong> · v${s.version}<br>${esc(s.text)}</span></label>`).join('')}
      </div></fieldset><button class="primary" type="submit">${c.issue}</button></form></section>` : ''}
    ${!sources.length ? `<section class="panel"><p>${c.empty}</p>${button('capture', c.add)}</section>` : ''}
    ${items.length ? `<section class="panel"><h2>${c.saved} · ${items.length}</h2>
      ${items.reverse().map(i => {
        const id = `data-id="${esc(i.q.id)}"`;
        return `<article class="card-row"><p class="card-tag">${c[i.state]}${i.row ? ' · '+i.row.ticket.slice(-6) : ''}</p>
          <h3>${esc(i.q.question)}</h3>${originals(i,c,i.state === 'stale')}
          <div class="toolbar">
          ${i.state === 'waiting' ? button('show', c.card, id) : ''}
          ${i.withdrawn ? '' : button('issue', i.row ? c.change : c.issue, id)}
          ${i.row && !i.row.answerId ? button('revoke', c.close, id+' class="quiet"') : ''}
          ${button('inspect', c.inspect, id+' class="quiet"')}</div></article>`;
      }).join('')}</section>` : ''}`;
}

function inbox(ledger, c, d) {
  if (d.accepted) return `<section class="panel"><h2>${c.success}</h2>
    <div class="toolbar">${button('inspect', c.inspect, `class="primary" data-id="${esc(d.accepted)}"`)}${button('done', c.done)}</div></section>`;
  if (!d.card) return `<section class="panel card-create"><h2>${c.importTitle}</h2>
    <p>${c.noSave}</p><label>${c.paste}<textarea name="cardRaw" spellcheck="false" maxlength="${MAX_CARD_BYTES}" autocomplete="off">${esc(d.raw)}</textarea></label>
    <div class="toolbar">${button('preview', c.preview, 'class="primary"')}
      <label class="button">${c.openFile}<input type="file" id="card-file" accept=".json,application/json"></label>
      ${button('discard', c.discard, 'class="quiet"')}</div></section>`;
  const card = d.card;
  if (d.reply) return output(d.reply, c) + `<div class="toolbar">${button('edit', c.edit)}${button('discard', c.discard)}</div>`;
  const heading = `<p class="card-tag">${card.kind === 'question' ? c.questionFrom : c.incoming} · ${card.ticket.slice(-6)}</p><h2>${esc(card.question)}</h2>`;
  if (card.kind === 'question') return `<section class="panel card-envelope">${heading}<p>${c.recipient}</p>
    <form id="card-answer"><label>${c.by}<input name="cardAuthor" value="${esc(d.author)}" maxlength="80" required autocomplete="off"></label>
    <label>${c.words}<textarea name="cardWords" maxlength="5000" required>${esc(d.words)}</textarea></label>
    <div class="toolbar"><button type="submit" class="primary">${c.prepare}</button>${button('discard', c.discard)}</div></form></section>`;
  let match, error;
  try { match = matchReply(ledger, card); } catch (e) { error = c.errors[e.message] || c.errors.invalid_card; }
  const local = match || exchangeItems(ledger).find(i => i.row?.ticket === card.ticket && i.q.question === card.question);
  return `<section class="panel card-envelope">${heading}
    <div class="card-reply"><strong>${esc(card.author)}</strong><blockquote>${esc(card.text)}</blockquote></div>
    ${error ? `<p class="note" role="alert">${error}</p>` : ''}
    ${local ? originals(local, c, true) : ''}
    ${match ? `<p class="meta">${c.confirm}</p>` : ''}
    <div class="toolbar">${match ? button('accept', c.accept, 'class="primary"') : button('send', c.back)}${button('discard', c.discard)}</div>
  </section>`;
}

// Drafts, foreign cards and pending replies live only in this controller.
// Only explicit issue/revoke/accept actions may write to the owner's ledger.
export function createCardController({context, commit, redraw, navigate, notify, startDemo, newId, timestamp, copy}) {
  let d;
  function reset(receive = false, demo = false) {
    d = {receive, refs:[], question:'', raw:'', author:'', words:'', demo};
    if (demo) d.card = demoReply(context().ledger, context().lang);
  }
  reset();
  const dirty = () => Boolean(d.question.trim() || d.refs.length || d.words.trim() || d.author.trim() || d.raw.trim() || (d.card && !d.demo));
  function render() {
    const {ledger, lang, busy, sample} = context(), c = cardCopy(lang);
    const waiting = exchangeItems(ledger).filter(i => i.state === 'waiting').length;
    return `<fieldset class="exchange" ${busy ? 'disabled' : ''}>
      <div class="card-tabs">${button('send', c.send + (waiting ? ' · '+waiting : ''), `aria-pressed="${!d.receive}"`)}
        ${button('receive', c.receive, `aria-pressed="${d.receive}"`)}</div>
      ${d.demo ? `<section class="card-demo"><div><h2>${c.fiction}</h2><p>${d.card && !d.corrected ? c.demoHint : c.demoNote}</p></div>
        <div class="toolbar">${d.card && !d.corrected && d.card.kind === 'reply' ? button('correct', c.correction) : ''}${button('demo', c.restart)}</div></section>` : ''}
      ${d.receive ? inbox(ledger,c,d) : outbox(ledger,c,d)}
      ${!sample ? button('demo', c.demo, 'class="quiet"') : ''}</fieldset>`;
  }
  function input(el) {
    const key = {cardQuestion:'question', cardAuthor:'author', cardWords:'words', cardRaw:'raw'}[el.name];
    if (key) d[key] = el.value;
    if (el.name === 'cardRef') d.refs = [...el.form.querySelectorAll('[name=cardRef]:checked')].map(x => x.value);
  }
  function fail(error) {
    const {errors} = cardCopy(context().lang);
    notify(errors[error.message] || errors.limit);
  }
  function guard() {
    const {busy, otherEdits} = context();
    if (busy || otherEdits) throw Error('draft');
  }
  function open(raw) {
    const card = readCard(raw);
    d = {...d, receive:true, raw:'', card, demo:false};
    redraw();
  }
  async function file(el) {
    const file = el.files[0], before = d;
    if (!file || context().busy) return;
    el.value = '';
    try {
      if (file.size > MAX_CARD_BYTES) throw Error('invalid_card');
      const raw = await file.text();
      if (before === d && d.receive && !d.card && !context().busy) open(raw);
    } catch { fail(Error('invalid_card')); }
  }
  function submit(form) {
    const {ledger} = context();
    try {
      const data = new FormData(form);
      if (form.id === 'card-ask') {
        guard();
        const ids = data.getAll('cardRef'), question = data.get('cardQuestion')?.trim();
        const refs = activeSources(ledger).filter(s => ids.includes(s.id)).map(({id,version}) => ({id,version}));
        if (!refs.length || !question) throw Error('required');
        const id = 'q-'+newId();
        commit(issueCard(addClarification(ledger, {id, question, refs}), id));
        d.refs = []; d.question = ''; d.outId = id;
      } else {
        d.author = data.get('cardAuthor').trim();
        d.words = data.get('cardWords').trim();
        d.reply = replyCard(d.card, d.author, d.words);
      }
      redraw();
    } catch (error) { fail(error); }
  }
  async function act(action, id) {
    const {ledger, lang, busy} = context(), c = cardCopy(lang);
    if (busy) return;
    try {
      switch (action) {
        case 'capture': navigate('capture'); return;
        case 'start': navigate('exchange'); return;
        case 'demo': startDemo(); return;
        case 'inspect': navigate('review', id); return;
        case 'send': d.receive = false; d.outId = ''; break;
        case 'receive': d.receive = true; break;
        case 'back': d.outId = ''; break;
        case 'show': d.outId = id; break;
        case 'issue': {
          guard();
          const item = exchangeItems(ledger).find(i => i.q.id === id);
          if (!item || (item.state === 'waiting' && !confirm(c.replace))) return;
          commit(issueCard(ledger, id));
          d.outId = id;
          break;
        }
        case 'revoke':
          guard();
          if (!confirm(c.closeConfirm)) return;
          commit(revokeCard(ledger, id));
          d.outId = ''; notify(c.revoked); break;
        case 'copy': case 'file': {
          const card = d.receive ? d.reply : questionCard(ledger, d.outId);
          if (action === 'file') saveFile(cardText(card), `care-notes-${card.kind}-${card.ticket.slice(-6)}.json`, 'application/json');
          else await copy(cardText(card, true));
          return;
        }
        case 'preview': open(d.raw); return;
        case 'edit': d.reply = null; break;
        case 'discard':
          if ((d.words.trim() || d.author.trim()) && !confirm(c.discardConfirm)) return;
          // Leave a partially composed outgoing question intact.
          Object.assign(d, {card:null, reply:null, raw:'', author:'', words:'', demo:false}); break;
        case 'done': d.accepted = ''; break;
        case 'correct':
          if (!d.demo || !context().sample || d.corrected) return;
          guard();
          commit(reviseSource(ledger, 'door', {text:c.revised}, 1));
          d.corrected = true; break;
        case 'accept': {
          guard();
          const item = matchReply(ledger, d.card);
          commit(acceptReply(ledger, d.card, {id:'e-'+newId(), recordedAt:timestamp()}));
          d.accepted = item.q.id; d.card = null; d.raw = ''; break;
        }
        default: return;
      }
      redraw();
    } catch (error) { fail(error); }
  }
  return {reset, dirty, render, input, file, submit, act};
}
