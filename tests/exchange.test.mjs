import test from 'node:test';
import assert from 'node:assert/strict';
import {createLedger, activeSources, addSource, reviseSource, removeSource} from '../dist/reconstruction-core.js';
import {clarificationItems, reviewClarification} from '../dist/clarification.js';
import {workspaceJSON,restoreWorkspace,handoffText} from '../dist/reconstruction-workspace.js';
import {reconstructionCopy} from '../dist/reconstruction-copy.js';
import {createCardController} from '../dist/exchange-ui.js';
import {
  acceptReply, cardText, demoReply, exchangeDemo, exchangeItems, issueCard, matchReply,
  questionCard, readCard, replyCard, revokeCard, MAX_CARD_BYTES
} from '../dist/exchange.js';

const at = {id:'incoming', recordedAt:'2026-12-12T12:30:00+08:00'};
const key = 'door-question';
const restore = ledger => restoreWorkspace(workspaceJSON(ledger));
const state = ledger => exchangeItems(ledger)[0].state;

test('a question carries only its text, random return code and protocol metadata', () => {
  const ledger = exchangeDemo('en');
  const card = questionCard(ledger, key);
  assert.deepEqual(Object.keys(card).sort(), ['format','kind','question','ticket','version']);
  assert.match(card.ticket, /^[0-9a-f]{32}$/);
  const message = cardText(card,true);
  assert.doesNotMatch(message, /Sister|Brother|heard the door|living room|door-question|recordedAt|apiKey/);
  assert.equal(new URL(message.split('\n')[0].split(' · ')[1]).search,'?view=exchange');
  assert.deepEqual(readCard(message.replaceAll('\n','\r\n')),card);
  assert.deepEqual(readCard(cardText(card)),card);
  assert.equal(cardText(card).includes('https://'),false);
});

test('preview and composing a reply require no workspace write or analysis', () => {
  const ledger = exchangeDemo('zh'), before = workspaceJSON(ledger);
  const card = readCard(cardText(questionCard(ledger, key)));
  const reply = replyCard(card, '小姨', '没看清。\n日期不确定。');
  assert.equal(matchReply(ledger,readCard(cardText(reply,true))).q.id,key);
  assert.equal(workspaceJSON(ledger),before);
  assert.throws(()=>replyCard(reply,'A','B'),/invalid_card/);
  assert.throws(()=>acceptReply(ledger,card,at),/invalid_card/);
});

test('round trip adds independent original words, with local import time and explicit review', () => {
  const ledger = exchangeDemo('zh');
  const reply = demoReply(ledger,'zh');
  const accepted = acceptReply(restore(ledger),reply,at);
  assert.deepEqual(activeSources(accepted).slice(0,2),activeSources(ledger));
  assert.deepEqual(activeSources(accepted)[2],{...at,version:1,author:reply.author,text:reply.text});
  assert.equal(accepted.analyses.length,0);
  assert.equal(clarificationItems(accepted)[0].status,'answered');
  assert.equal(clarificationItems(reviewClarification(accepted,key))[0].status,'reviewed');
  const exportText = handoffText(accepted,reconstructionCopy.zh,()=>'?');
  assert.ok(exportText.includes(reply.text));
  assert.ok(!exportText.includes(reply.ticket));
  assert.equal(state(ledger),'waiting');
});

test('a consumed reply stays consumed after restoring, revising or withdrawing it', () => {
  const ledger = exchangeDemo('en'), reply = demoReply(ledger,'en');
  const accepted = acceptReply(ledger,reply,at);
  for (const current of [accepted,restore(accepted),removeSource(accepted,at.id,1),reviseSource(accepted,at.id,{text:'Correction'},1)]) {
    assert.equal(state(current),'used');
    assert.throws(()=>acceptReply(current,reply,{...at,id:'another'}),/used/);
    assert.throws(()=>acceptReply(current,{...reply,text:'A different answer'},at),/used/);
  }
});

test('a correction between preview and import blocks this ticket, even if the words revert',()=>{
  const ledger = exchangeDemo('en'), reply = demoReply(ledger,'en');
  matchReply(ledger,reply);
  const changed = reviseSource(ledger,'room',{text:'Correction'},1);
  const reverted = reviseSource(changed,'room',{text:activeSources(ledger)[1].text},2);
  for(const next of [changed,restore(changed),reverted]) {
    assert.equal(state(next),'stale');
    assert.throws(()=>acceptReply(next,reply,at),/stale/);
    assert.throws(()=>questionCard(next,key),/stale/);
  }
  const fresh = issueCard(reverted,key);
  assert.throws(()=>matchReply(fresh,reply),/unmatched/);
  assert.equal(state(acceptReply(restore(fresh),demoReply(fresh,'en'),at)),'used');
});

test('withdrawal disables reissue, while unrelated additions keep the card usable',()=>{
  const ledger = exchangeDemo('en'), reply = demoReply(ledger,'en');
  const withdrawn = restore(removeSource(ledger,'door',1));
  assert.throws(()=>issueCard(withdrawn,key),/withdrawn/);
  assert.throws(()=>acceptReply(withdrawn,reply,at),/withdrawn/);
  const more = addSource(ledger,{...at,id:'other',author:'Other',text:'Unrelated'});
  assert.equal(state(acceptReply(more,reply,at)),'used');
});

test('wrong workspace, revoked and replaced codes and altered questions fail closed',()=>{
  const ledger = exchangeDemo('en'), reply = demoReply(ledger,'en');
  for (const next of [createLedger(),exchangeDemo('en'),restore(revokeCard(ledger,key)),issueCard(ledger,key)])
    assert.throws(()=>acceptReply(next,reply,at),/unmatched/);
  assert.throws(()=>acceptReply(ledger,{...reply,question:'Another question'},at),/unmatched/);
  assert.throws(()=>matchReply(ledger,{...reply,ticket:'z'.repeat(32)}),/invalid_card/);
});

test('reissuing a used card preserves every earlier independent reply',()=>{
  const ledger = exchangeDemo('en');
  const first = acceptReply(ledger,demoReply(ledger,'en'),at);
  const newCard = issueCard(first,key);
  const next = acceptReply(newCard,replyCard(questionCard(newCard,key),'B','I did not see.'),{...at,id:'second'});
  assert.equal(restore(next).clarifications[0].answers.length,2);
  assert.equal(next.exchanges.length,1);
  assert.equal(next.exchanges[0].answerId,'second');
});

test('reject malformed, oversized, extended, wrong kind and wrong version inputs',()=>{
  const ledger = exchangeDemo('en'), reply = demoReply(ledger,'en');
  for (const raw of [null,'{}','{','[]','null',workspaceJSON(ledger),' '.repeat(MAX_CARD_BYTES+1),
    '界'.repeat(18000), 'https://example.org/\n'+cardText(reply)]) {
    assert.throws(()=>readCard(raw),/invalid_card/);
  }
  for (const change of [{version:2},{author:'  '},{text:'x'.repeat(5001)},{author:'a'.repeat(81)},
    {question:'  '},{question:'x'.repeat(1001)},{ticket:0},{kind:'question'},{extra:'no'},{text:[]},{apiKey:'no'}])
    assert.throws(()=>readCard(JSON.stringify({...reply,...change})),/invalid_card/);
  const largest = replyCard({...questionCard(ledger,key),question:'界'.repeat(1000)},'甲'.repeat(80),'🤝'.repeat(2500));
  assert.deepEqual(readCard(cardText(largest,true)),largest);
});

test('restore validates question, version and reply links, cardinality and ticket shape',()=>{
  for (const change of [
    r=>r.versions.pop(),r=>r.versions.push(1),r=>r.versions[0]=0,r=>r.versions[1]=3,
    r=>r.questionId='missing',r=>r.answerId='door',r=>r.ticket='bad',r=>r.state='used'
  ]) {
    const ledger = exchangeDemo('en');
    change(ledger.exchanges[0]);
    assert.throws(()=>restore(ledger),/invalid_exchange/);
  }
  const duplicate = exchangeDemo('zh');
  duplicate.exchanges.push({...duplicate.exchanges[0]});
  assert.throws(()=>restore(duplicate),/invalid_exchange/);
  assert.equal(restore(createLedger()).exchanges,undefined);
});

test('source capacity or invalid attribution never consumes the pending ticket',()=>{
  let ledger = exchangeDemo('en');
  const reply = demoReply(ledger,'en');
  assert.throws(()=>acceptReply(ledger,reply,{...at,id:'door'}));
  assert.throws(()=>acceptReply(ledger,reply,{...at,recordedAt:'invalid'}));
  for(let n=2;n<40;n++) ledger=addSource(ledger,{...at,id:'s'+n,text:'Entry',author:'A'});
  assert.throws(()=>acceptReply(ledger,reply,at),/full/);
  assert.equal(state(ledger),'waiting');
});

test('foreign questions and draft replies remain escaped and separate across all interface languages',async()=>{
  const empty = createLedger();
  let lang='en', commits=0;
  const ui = createCardController({context:()=>({ledger:empty,lang}),commit:()=>commits++,redraw:()=>{},notify:assert.fail});
  const card = {...questionCard(exchangeDemo('en'),key),question:'<script>no</script>'};
  ui.reset(true);
  ui.input({name:'cardRaw',value:cardText(card)});
  await ui.act('preview');
  ui.input({name:'cardWords',value:'</textarea><img src=x>'});
  for (lang of ['zh','en','fr','ko','es','ja']) {
    const html=ui.render();
    assert.match(html,/&lt;script&gt;/);
    assert.doesNotMatch(html,/<img|<script>|undefined/);
  }
  assert.equal(ui.dirty(),true);
  ui.reset();
  assert.equal(ui.dirty(),false);
  assert.equal(commits,0);
});

test('a failed workspace write leaves the reply available for retry',async()=>{
  let ledger = exchangeDemo('zh'), blocked = true, notice;
  const ui = createCardController({context:()=>({ledger,lang:'en'}),notify:value=>notice=value,redraw:()=>{},
    newId:()=> 'reply',timestamp:()=>at.recordedAt,commit:next=>{if(blocked)throw Error('save');ledger=next;}});
  ui.reset(true);
  ui.input({name:'cardRaw',value:cardText(demoReply(ledger,'zh'))});
  await ui.act('preview');
  await ui.act('accept');
  assert.match(notice,/Could not save/);
  assert.equal(state(ledger),'waiting');
  assert.match(ui.render(),/card-accept/);
  blocked=false;
  await ui.act('accept');
  assert.equal(state(ledger),'used');
  assert.doesNotMatch(ui.render(),/card-accept/);
});

test('stale preview shows both versions, never an accept button',async()=>{
  let ledger=exchangeDemo('zh');
  const ui=createCardController({context:()=>({ledger,lang:'zh',sample:true}),commit:next=>ledger=next,redraw:()=>{},notify:assert.fail});
  ui.reset(true,true);
  await ui.act('correct');
  assert.equal(state(ledger),'stale');
  const html=ui.render();
  assert.match(html,/发出时的旧原话/);
  assert.match(html,/听到开门声是 19:55/);
  assert.match(html,/20:55 我听到开门声/);
  assert.doesNotMatch(html,/data-action="card-accept"/);
});

test('switching workspaces while a file opens drops the late result',async()=>{
  const ledger=createLedger();
  const ui=createCardController({context:()=>({ledger,lang:'en'}),redraw:assert.fail,notify:assert.fail});
  ui.reset(true);
  let finish;
  const reading=ui.file({files:[{size:200,text:()=>new Promise(r=>finish=r)}]});
  ui.reset(true);
  finish(cardText(questionCard(exchangeDemo('en'),key)));
  await reading;
  assert.equal(ui.dirty(),false);
  assert.doesNotMatch(ui.render(),/Who did you see/);
});
