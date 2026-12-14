import {exchangeDemo} from './exchange.js';
import {createCardController, exchangeBanner} from './exchange-ui.js';
import {cardCopy} from './exchange-copy.js';
import {addClarification,answerClarification,reviewClarification,clarificationCandidates,clarificationLabels,clarificationText} from './clarification.js';
import {renderClarifications} from './clarification-ui.js';
import {saveCheckpoint,changesText,handoffLabels} from './handoff-changes.js';
import {renderHandoffChanges} from './handoff-ui.js';
import {renderFirewall,coverageEditor} from './coverage-ui.js';
import {coverageDemo} from './coverage-demo.js';
import {withCoverage,emptyCoverage} from './evidence-coverage.js';
import {attachReport,currentReport,narrativeCopy} from './narrative-report.js';
import {budgetCopy,keyCopy,canStoreKey,storedKey,saveKey,forgetKey} from './key-storage.js';
import {careReport} from './care-report.js';
import {createLedger,activeSources,addAnalysis,addSource,reviseSource,removeSource,reconstruct,reconstructionChanges} from './reconstruction-core.js';
import {demoLedger,correctDemoDate} from './reconstruction-demo.js';
import {reconstructionCopy} from './reconstruction-copy.js';
import {mobileCopy} from './mobile-copy.js';
import {releaseCopy} from './release-copy.js';
import {productCopy} from './product-copy.js';
import {WORKSPACE_KEY,restoreWorkspace,workspaceJSON,handoffText} from './reconstruction-workspace.js';
import {PROVIDERS,defaultOutputBudget,connectionConfig,customConnection,customEndpoint,checkConnection,listModels,modelListEndpoint} from './provider-client.js';
import {reconstructOnDevice,CONNECTION_SAMPLE,assertConnectionSample} from './reconstruction-model.js';
import {isAndroid,deviceFetch,saveFile} from './device-client.js';

const root=document.querySelector('#reconstruction-app'),status=document.querySelector('#reconstruction-status');
const labels={zh:'简体中文',en:'English',es:'Español',fr:'Français',ja:'日本語',ko:'한국어'};
// getRandomValues also works on local HTTP previews where randomUUID is unavailable.
const newId=()=>typeof crypto.randomUUID==='function'?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URL(location.href).searchParams;
function readPref(key,fallback){try{return localStorage.getItem(key)||fallback;}catch{return fallback;}}
function setPref(key,value){try{localStorage.setItem(key,value);}catch{}}
const requested=params.get('lang')||readPref('care-notes.lang',navigator.language.split('-')[0]);
let lang=labels[requested]?requested:'en',sampleLang=lang,tab='capture';
let mode=params.get('mode')==='demo'?'demo':'own',own=createLedger(),storageOK=true,broken='';
try{const raw=localStorage.getItem(WORKSPACE_KEY);if(raw){broken=raw;own=restoreWorkspace(raw);broken='';}}catch{storageOK=false;}
let ownRaw=readPref(WORKSPACE_KEY,'');
let coverageExample=params.get('case')==='coverage';
let cardExample=mode==='demo'&&params.get('case')==='exchange';
if(cardExample||params.get('view')==='exchange')tab='exchange';
const buildExample=()=>cardExample?exchangeDemo(lang):coverageExample?coverageDemo(lang):demoLedger(lang);
let example=buildExample(),demoModified=false,ledger=mode==='demo'?example:own,result=reconstruct(ledger),changes=null,editing='',corrected=false,revision=0,questionLimit=3,reviewed=false;
let connection={provider:'openai',model:'',apiKey:''};
try{const p=JSON.parse(readPref('care-notes.connection.v1','{}'));if(['openai','deepseek','custom'].includes(p.provider))connection={provider:p.provider,model:typeof p.model==='string'?p.model.slice(0,128):'',apiKey:'',...(p.provider==='custom'?{baseUrl:typeof p.baseUrl==='string'?p.baseUrl.slice(0,1000):'',format:p.format==='responses'?'responses':'chat'}:{})};}catch{}
connection.apiKey=storedKey(connection);
let checked=false,busy=false,testConsent=false,sendConsent=false,controller=null,noticeTimer;
const drafts=Object.create(null),clarificationDrafts=Object.create(null);
let outputStyle=readPref('care-notes.output-style','json')==='compatible'?'compatible':'json';
let requestState={kind:'idle',message:'',code:''};
const v=()=>releaseCopy[lang];
let modelItems=[],modelListState='idle',modelListError='',listController=null,listRevision=0;
let webTransport=readPref('care-notes.web-transport','relay')==='direct'?'direct':'relay';
function connectionReady(){try{connection.provider==='custom'?customConnection(connection):connectionConfig(connection);return true;}catch{return false;}}
function requestPanel(){if(requestState.kind==='idle')return '';const title=requestState.kind==='running'?v().working:requestState.kind==='error'?v().failed:requestState.checking?v().testOK:v().done;return `<section class="request-status ${requestState.kind}" role="status" aria-live="polite"><h2>${esc(title)}</h2>${requestState.message?`<p>${esc(requestState.message)}</p>`:''}${requestState.code?`<p class="meta">${esc(requestState.code)}</p>`:''}${busy?button('stop',p().cancelRequest):''}</section>`;}

const t=()=>reconstructionCopy[lang],m=()=>mobileCopy[lang],p=()=>productCopy[lang];
const method=()=>ledger.analyses.at(-1)?.method||'manual';
const hasClarificationEdits=()=>Boolean(clarificationDrafts.question?.trim()||clarificationDrafts.refs?.length||Object.values(clarificationDrafts).some(d=>d?.text?.trim()||d?.author?.trim()));
const otherEdits=()=>Boolean(editing||drafts.new?.trim()||hasClarificationEdits());
const hasEdits=()=>otherEdits()||cards.dirty();
const notice=message=>{clearTimeout(noticeTimer);status.textContent=message;noticeTimer=setTimeout(()=>{status.textContent='';},12000);};
const button=(action,label,attrs='')=>`<button type="button" data-action="${action}" ${attrs}>${esc(label)}</button>`;
const sourceName=id=>activeSources(ledger).find(s=>s.id===id)?.author||id;
const sourceLink=id=>`<a href="#source-${esc(id)}" data-source="${esc(id)}">${esc(p().originals)} · ${esc(id)}</a>`;
function timeLabel(time){if(!time.start)return t().unknownTime;const f=new Intl.DateTimeFormat(t().locale,{dateStyle:'medium',timeStyle:'short'});return `${f.format(new Date(time.start))} — ${f.format(new Date(time.end))} (${Intl.DateTimeFormat().resolvedOptions().timeZone})`;}
function localTimestamp(){const now=new Date(),minutes=-now.getTimezoneOffset();return new Date(now.getTime()+minutes*60000).toISOString().slice(0,-1)+(minutes<0?'-':'+')+String(Math.floor(Math.abs(minutes)/60)).padStart(2,'0')+':'+String(Math.abs(minutes)%60).padStart(2,'0');}
function persist(){if(mode==='demo'){example=ledger;return;}own=ledger;if(broken)return;try{if((localStorage.getItem(WORKSPACE_KEY)||'')!==ownRaw)throw Error('storage_conflict');const next=workspaceJSON(ledger);localStorage.setItem(WORKSPACE_KEY,next);ownRaw=next;storageOK=true;}catch{storageOK=false;}}
function update(next,requireSave=false){
 const raw=workspaceJSON(next);
 if(raw.length>4000000)throw Error('too_large');
 // A card can leave the device, so never issue it or consume its reply
 // until the matching workspace state has actually been written.
 if(requireSave&&mode==='own'){
   try{
     if(broken||!storageOK||(localStorage.getItem(WORKSPACE_KEY)||'')!==ownRaw)throw Error();
     localStorage.setItem(WORKSPACE_KEY,raw);
     ownRaw=raw;own=next;
   }catch{throw Error('save');}
 }
 const before=result;if(!busy)requestState={kind:'idle',message:'',code:''};ledger=next;result=reconstruct(ledger,{questionLimit});changes=reconstructionChanges(before,result);revision++;reviewed=false;sendConsent=false;if(mode==='demo')demoModified=true;
 if(!requireSave||mode==='demo')persist();
 if(!requireSave)render();
}
function clearDrafts(){cards.reset();for(const k of Object.keys(clarificationDrafts))delete clarificationDrafts[k];for(const k of Object.keys(drafts))delete drafts[k];editing='';}
function route(next){tab=next;render();window.scrollTo({top:0,behavior:'instant'});}
async function copyText(text){
 try{if(isAndroid())globalThis.CareNotesNative.copyText(text);else await navigator.clipboard.writeText(text);notice(p().copied);}
 catch{notice(p().copyFailed);}
}
function startCardDemo(){
 if(busy||hasEdits()&&!confirm(p().exit))return;
 mode='demo';coverageExample=false;cardExample=true;sampleLang=lang;
 ledger=exchangeDemo(lang);example=ledger;result=reconstruct(ledger);changes=null;
 demoModified=false;corrected=false;reviewed=false;sendConsent=false;questionLimit=3;revision++;
 requestState={kind:'idle',message:'',code:''};
 clearDrafts();cards.reset(true,true);route('exchange');
}
const cards=createCardController({
 context:()=>({ledger,lang,busy,sample:mode==='demo',otherEdits:otherEdits()}),
 commit:next=>update(next,true), redraw:()=>route('exchange'), notify:notice,
 startDemo:startCardDemo,newId,timestamp:localTimestamp,copy:copyText,
 navigate:(next,id)=>{
   route(next);
   if(!id)return;
   const item=document.getElementById('question-'+id);
   if(item){item.tabIndex=-1;item.focus();item.scrollIntoView({block:'start'});}
 }
});
cards.reset(tab==='exchange',cardExample);
const navIcons={
 capture:'M5 3h10l4 4v14H5z M9 11h6M9 15h4',
 ai:'M10 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2z M19 2v5M16.5 4.5h5',
 review:'M4 6l2 2 3-4M12 6h8M4 13l2 2 3-4M12 13h8M4 20h16',
 exchange:'M3 4h14v10H9l-4 3v-3H3z M20 9h1v10h-3v3l-4-3h-4 M7 9h6',
 settings:'M3 6h8M15 6h6M3 12h3M10 12h11M3 18h10M17 18h4 M15 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M10 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M17 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0'
};
function navigation(){
 const names={capture:p().capture,ai:v().ai,review:v().results,exchange:cardCopy(lang).nav,settings:p().settings};
 return Object.keys(names).map(name=>`<button type="button" data-action="${name}" aria-current="${tab===name?'page':'false'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${navIcons[name]}"/></svg><span>${esc(names[name])}</span></button>`).join('');
}
function destination(){try{return connection.provider==='custom'?customEndpoint(connection.baseUrl,connection.format):PROVIDERS[connection.provider].origin+PROVIDERS[connection.provider].path;}catch{return '—';}}
function direct(){return isAndroid()||connection.provider==='custom'||webTransport==='direct';}
function transportText(){return isAndroid()?p().native:direct()?p().direct:p().proxy;}
function saveConnection(){const {apiKey,...pref}=connection;setPref('care-notes.connection.v1',JSON.stringify(pref));}
function resetConsent(){checked=false;testConsent=false;sendConsent=false;if(!busy)requestState={kind:'idle',message:'',code:''};}
function settings(){const c=m(),u=p();return `<section class="panel"><h2>${esc(c.setup)}</h2><fieldset ${busy?'disabled':''}>
<label>${esc(c.provider)}<select id="provider"><option value="openai" ${connection.provider==='openai'?'selected':''}>OpenAI</option><option value="deepseek" ${connection.provider==='deepseek'?'selected':''}>DeepSeek</option><option value="custom" ${connection.provider==='custom'?'selected':''}>${esc(u.custom)}</option></select></label>
${connection.provider==='custom'?`<label>${esc(u.format)}<select id="api-format"><option value="chat" ${connection.format==='chat'?'selected':''}>${esc(u.chat)}</option><option value="responses" ${connection.format==='responses'?'selected':''}>${esc(u.responses)}</option></select></label><label>${esc(u.baseUrl)}<input id="base-url" type="url" value="${esc(connection.baseUrl)}" maxlength="1000" placeholder="https://…/v1" autocomplete="off" autocapitalize="none" spellcheck="false"></label><p class="meta">${esc(u.baseHint)}</p><label>${esc(v().jsonMode)}<select id="output-style"><option value="json" ${outputStyle==='json'?'selected':''}>${esc(v().standard)}</option><option value="compatible" ${outputStyle==='compatible'?'selected':''}>${esc(v().compatible)}</option></select></label><p class="meta">${esc(v().jsonHint)}</p>`:''}
<label>${esc(c.key)}<input id="api-key" type="password" value="${esc(connection.apiKey)}" maxlength="512" autocomplete="off" autocapitalize="none" spellcheck="false"></label><p class="meta">${esc(keyCopy[lang][connection.apiKey&&storedKey(connection)===connection.apiKey?2:7])}</p>${canStoreKey()?`<div class="toolbar">${button('save-key',keyCopy[lang][0])}${button('forget-key',keyCopy[lang][1])}</div>`:''}
${!isAndroid()&&connection.provider!=='custom'?`<label>${esc(v().webTransport)}<select id="web-transport"><option value="relay" ${webTransport==='relay'?'selected':''}>${esc(v().relayTransport)}</option><option value="direct" ${webTransport==='direct'?'selected':''}>${esc(v().directTransport)}</option></select></label>`:''}
${button('get-models',v().getModels,'class="primary"')}<p class="meta">${esc(v().modelsHint)}</p><div id="model-catalog">${catalogHTML()}</div>
<label>${esc(c.model)}<input id="model" value="${esc(connection.model)}" maxlength="128" placeholder="${esc(v().manualModel)}" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
<p class="meta" id="destination">${esc(c.destination)}: ${esc(destination())}</p><p class="meta">${esc(transportText())}</p>
<label class="consent"><input id="test-consent" type="checkbox" ${testConsent?'checked':''}><span>${esc(c.testConsent)}</span></label>
<div class="toolbar">${button('test',busy?t().busy:v().optionalTest,`class="primary" ${busy?'disabled':''}`)}${button('disconnect',c.disconnect)}</div></fieldset>${checked?`<p class="success">${esc(v().testOK)}</p>${button('ai',v().ai)}`:''}</section>`;}
function catalogHTML(){return `${modelListState==='loading'?`<p role="status">${esc(v().loadingModels)}</p>`:''}${modelListState==='error'?`<p role="status">${esc(v().modelsFailed)} ${esc(errorMessage(modelListError))}</p><p class="meta">${esc(modelListError)}</p>`:''}${modelListState==='success'?`<p role="status">${esc(modelItems.length?v().modelsLoaded:v().modelsEmpty)}</p>`:''}${modelItems.length?`<label>${esc(v().chooseModel)}<select id="model-choice"><option value="">${esc(v().chooseModel)}</option>${modelItems.map(id=>`<option value="${esc(id)}" ${connection.model===id?'selected':''}>${esc(id)}</option>`).join('')}</select></label>`:''}`;}
function clearCatalog(){listRevision++;listController?.abort();listController=null;modelItems=[];modelListState='idle';modelListError='';const slot=root.querySelector('#model-catalog');if(slot)slot.innerHTML='';}
function errorMessage(code,usingDirect=direct()){return code==='models_forbidden'?v().modelsForbidden:code==='models_unsupported'?v().modelsUnsupported:code==='relay_network'?v().relayNetwork:code==='relay_provider_network'?v().relayProviderNetwork:code==='provider_network'?(isAndroid()?v().network:usingDirect?p().cors:v().relayProviderNetwork):m().errors[code]||v().network;}
async function relayCall(path,payload,signal){let response;try{response=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json','X-Care-Notes':'mobile-ai'},body:JSON.stringify(payload),signal});}catch{throw Error('relay_network');}let body;try{body=await response.json();}catch{throw Error('relay_network');}if(!response.ok)throw Error(body.error==='provider_network'?'relay_provider_network':body.error||'relay_network');return body;}
async function fetchModelList(){if(busy||modelListState==='loading')return;clearCatalog();const stamp=listRevision,{model,...selected}=connection,usingDirect=direct();modelListState='loading';const ctl=new AbortController();listController=ctl;render();const timeout=setTimeout(()=>ctl.abort(),20000);try{modelListEndpoint(selected);const answer=usingDirect?await listModels({...selected,fetchImpl:deviceFetch,signal:ctl.signal}):await relayCall('./api/mobile/models',{connection:selected,consent:true},ctl.signal);if(stamp!==listRevision)return;if(!Array.isArray(answer.models)||answer.models.some(x=>typeof x!=='string'||x.length>128))throw Error('provider_invalid');modelItems=answer.models;modelListState='success';}catch(error){if(stamp!==listRevision)return;modelListState='error';modelListError=ctl.signal.aborted?'provider_timeout':error.message;}finally{clearTimeout(timeout);if(stamp===listRevision){listController=null;render();}}}
function aiControls(){const sources=activeSources(ledger);return `<div class="analysis-action"><label class="consent"><input id="send-consent" type="checkbox" ${sendConsent?'checked':''} ${busy?'disabled':''}><span>${esc(p().sendConsent)}</span></label><p class="meta">${esc(m().destination)}: ${esc(destination())}</p><p class="meta">${esc(transportText())}</p>${button('analyse',busy?v().working:v().start,`class="primary wide" ${busy||!sources.length?'disabled':''}`)}${!connectionReady()?`<p class="meta">${esc(p().connectionNeeded)}</p>${button('settings',v().configure)}`:''}</div>`;}
function aiPage(){const sources=activeSources(ledger);return `${requestPanel()}<section class="panel ai-workspace"><div class="section-heading"><h2>${esc(v().ai)}</h2><span class="mode">${esc(connectionReady()?v().ready:v().notReady)}</span></div><div class="provider-summary"><strong>${esc(connection.provider==='custom'?p().custom:PROVIDERS[connection.provider].name)}</strong><span>${esc(connection.model||'—')}</span>${button('settings',v().setup,'class="quiet"')}</div><p>${sources.length} ${esc(v().sourceCount)}</p>${!sources.length?`<p>${esc(v().empty)}</p>${button('capture',p().goCapture)}`:''}<p class="meta">${esc(narrativeCopy[lang][7])}</p><p class="meta">${esc(budgetCopy[lang].replace('{n}',defaultOutputBudget(connection)))}</p>${aiControls()}</section><details class="panel"><summary>${esc(v().payload)} (${sources.length})</summary>${sources.map(x=>`<article class="account"><h3>${esc(x.author)}</h3><p class="original">${esc(x.text)}</p>${sourceLink(x.id)}</article>`).join('')}</details>${result.claims.length?button('review',v().view,'class="wide"'):''}`;}
function sourceCard(s){const c=t();return `<article class="source" id="source-${esc(s.id)}"><div class="source-head"><h3>${esc(s.author)}</h3><span class="meta">${esc(c.version)} ${s.version}</span></div>${editing===s.id?`<form id="edit-source" data-id="${esc(s.id)}"><label>${esc(c.sources)}<textarea name="text" required maxlength="5000">${esc(drafts[s.id]??s.text)}</textarea></label><div class="toolbar"><button type="submit" class="primary">${esc(c.save)}</button>${button('cancel',c.cancel)}</div></form>`:`<p class="original">${esc(s.text)}</p><div class="toolbar compact">${button('edit',c.edit,`data-id="${esc(s.id)}"`)}${button('delete',p().delete,`class="quiet" data-id="${esc(s.id)}" ${busy?'disabled':''}`)}</div>`}${result.unanalysed.includes(s.id)?`<p class="meta">${esc(c.pending)}</p>`:''}<details><summary>${esc(c.history)}</summary><p class="meta">${esc(s.id)}</p>${ledger.sources.find(x=>x.id===s.id).versions.map(v=>`<p class="meta">${esc(c.version)} ${v.version}</p><blockquote>${esc(v.text)}</blockquote>`).join('')}</details></article>`;}
function capture(){const c=t(),u=p(),sources=activeSources(ledger);return `<section class="panel composer"><h2>${esc(c.add)}</h2><form id="add-source"><label class="sr-only" for="new-text">${esc(c.add)}</label><textarea id="new-text" name="text" maxlength="5000" required placeholder="${esc(u.placeholder)}">${esc(drafts.new??'')}</textarea><label>${esc(m().author)}<input name="author" maxlength="80" value="${esc(drafts.author??'')}"></label><div class="toolbar"><button type="submit" class="primary" ${sources.length>=40?'disabled':''}>${esc(u.save)}</button><button type="submit" data-next="ai">${esc(v().savedThenAI)}</button></div></form><p class="meta">${esc(mode==='demo'?m().exampleOnly:storageOK?u.local:m().storageFailed)}</p></section>${exchangeBanner(lang,mode==='demo')}${sources.length?`<section class="panel next-action"><div><h2>${esc(v().ai)}</h2><p class="meta">${esc(v().stepHint)}</p></div>${button('ai',v().start,'class="primary"')}</section><section class="panel"><h2>${esc(c.sources)} <span class="count">${sources.length}</span></h2>${[...sources].reverse().map(sourceCard).join('')}</section>`:`<section class="panel empty"><p>${esc(u.emptyReview)}</p>${button('demo',u.startDemo)}</section>`}`;}
function changesPanel(){if(!changes||![changes.withdrawnClaims.length,changes.withdrawnRelations.length,changes.addedClaims.length,changes.updatedClaims.length].some(Boolean))return '';const c=t();return `<section class="panel changes"><h2>${esc(c.changes)}</h2><div class="changes-grid"><div><b>${changes.withdrawnClaims.length}</b>${esc(c.withdrawn)}</div><div><b>${changes.withdrawnRelations.length}</b>${esc(c.linksWithdrawn)}</div><div><b>${changes.addedClaims.length+changes.updatedClaims.length}</b>${esc(c.added)}</div></div>${changes.withdrawnClaims.map(x=>`<blockquote class="retired">${esc(x.quote)}</blockquote>`).join('')}${changes.updatedClaims.map(x=>`<blockquote>${esc(x.after.quote)}<p class="meta">${esc(timeLabel(x.before.time))} → ${esc(timeLabel(x.after.time))}</p></blockquote>`).join('')}</section>`;}
function legacyReportPage(){const r=careReport(ledger,lang,t(),timeLabel);return `<section class="panel care-report"><p class="mode">${esc(r.status)}</p><h2>${esc(r.title)}</h2>${r.empty?`<p>${esc(r.labels[10])}</p>${button('ai',v().start,'class="primary"')}`:`${r.metadata?`<p class="meta">${esc(r.labels[18])}: ${esc(new Date(r.metadata.createdAt).toLocaleString(t().locale))} · ${esc(r.labels[19])}: ${esc(r.metadata.model)}</p>`:`<p class="meta">${esc(r.labels[17])}</p>`}${r.help?`<p class="meta">${esc(r.help)}</p>`:''}${r.pending?`<p class="note">${esc(r.labels[14])}</p>${button('ai',v().start)}`:''}${r.sections.map(s=>`<section class="report-section"><h3>${esc(s.title)}</h3>${s.items.map(i=>`<article><p>${esc(i.text)}</p><p class="meta">${esc(i.detail)}</p><div class="report-refs">${[...new Set(i.refs)].map(sourceLink).join(' ')}</div></article>`).join('')}</section>`).join('')}<section class="report-section"><h3>${esc(r.labels[6])}</h3><p>${esc(r.labels[7])}</p></section><p class="meta">${esc(r.labels[20])}</p>`}</section>`;}
function reportPage(){
 const saved=currentReport(ledger),n=narrativeCopy[lang]||narrativeCopy.en;
 const meta=saved?`<p class="meta">${esc(saved.createdAt)} · ${esc(saved.model)}</p>`:'';
 return `${meta}${renderFirewall(ledger,lang)}${mode==='own'?coverageEditor(ledger,lang):''}`;
}
function review(){const c=t(),u=p(),sources=activeSources(ledger),claims=new Map(ledger.analyses.flatMap(a=>a.claims.map(x=>[x.key,x])));return `${requestPanel()}${reportPage()}${renderClarifications(ledger,lang,{busy,drafts:clarificationDrafts})}${renderHandoffChanges(ledger,lang,{reviewed,busy})}<section class="panel"><p>${esc(lang==='zh'?'虚构多来源演示：家属说法冲突、摄像头断线、服药情况未知。无需 API。':'Fictional multi-source demo: conflicting accounts, a camera outage and unknown medication events. No API needed.')}</p>${button('coverage-demo',lang==='zh'?'体验观察覆盖防火墙':'Try the coverage firewall')}</section>${mode==='demo'&&!coverageExample&&!cardExample?`<section class="panel demo-action"><p>${esc(c.intro)}</p><div class="toolbar">${button('correct',corrected?c.corrected:c.correct,`class="primary" ${corrected||sources.find(s=>s.id==='e2')?.version!==1?'disabled':''}`)}${button('reset',c.reset)}</div></section>`:''}${changesPanel()}${!sources.length?`<section class="panel empty"><p>${esc(u.emptyReview)}</p>${button('demo',u.startDemo)}${button('capture',u.goCapture)}</section>`:`${result.unanalysed.length?`<section class="panel"><p class="note">${esc(result.claims.length?u.pending:v().empty)}</p>${button('ai',v().start,'class="primary"')}</section>`:''}<details class="panel"><summary>${esc(c.accounts)}</summary>${result.claims.length?[...result.claims].sort((a,b)=>(a.time.start||'z').localeCompare(b.time.start||'z')).map(x=>`<article class="account"><h3>${esc(sourceName(x.sourceId))}</h3><p class="meta">${esc(c.basis[x.basis])}</p><blockquote>${esc(x.quote)}</blockquote><p class="meta">${esc(timeLabel(x.time))}</p>${x.polarity==='unknown'?`<p class="note">${esc(c.unknownFact)}</p>`:''}${sourceLink(x.sourceId)}</article>`).join(''):sources.map(s=>`<article class="account"><h3>${esc(s.author)}</h3><blockquote>${esc(s.text)}</blockquote>${sourceLink(s.id)}</article>`).join('')}</details>
${result.relations.length?`<section class="panel"><h2>${esc(c.relations)}</h2>${result.relations.map(r=>`<article class="relationship ${r.status==='withdrawn'?'retired':''}"><h3>${esc(r.status==='withdrawn'?c.withdrawal:c[r.type])}</h3>${[r.from,r.to].map(id=>{const x=claims.get(id);return x?`<p class="meta">${esc(sourceName(x.sourceId))}</p><blockquote>${esc(x.quote)}</blockquote>${sourceLink(x.sourceId)}`:'';}).join('')}</article>`).join('')}<p class="meta">${esc(c.scope)}</p></section>`:''}
<section class="panel"><h2>${esc(c.questions)}</h2>${result.questions.length?result.questions.map(q=>`<article class="question"><p>${esc(sourceName(q.sourceId))} — ${esc(q.kind==='time'?c.timeQuestion:c.sourceQuestion)}</p>${button('edit',c.edit,`data-id="${esc(q.sourceId)}"`)}</article>`).join('')+button('skip',c.skip):`<p class="meta">${esc(c.none)}</p>`}</section>
<section class="panel export"><h2>${esc(u.ready)}</h2><p>${esc(reviewed?m().reviewed:m().reviewNeeded)}</p><div class="toolbar">${button('mark-reviewed',m().review,reviewed||busy?'disabled':'')}${button('handoff',m().handoff,!reviewed||busy?'disabled':'')}${button('print',u.print,!reviewed||busy?'disabled':'')}${button('copy',u.copy,!reviewed||busy?'disabled':'')}</div></section>`}`;}
function render(){const c=t(),u=p();document.documentElement.lang=c.locale;document.title=`Care Notes · ${u.title}`;
root.innerHTML=`<main><header><a class="brand" href="./index.html">CARE NOTES</a><label class="language"><span class="sr-only">${esc(c.language)}</span><select id="lab-language" aria-label="${esc(c.language)}">${Object.entries(labels).map(([code,name])=>`<option value="${code}" ${lang===code?'selected':''}>${name}</option>`).join('')}</select></label></header>
<div class="workspace-switch">${button('own',m().own,`aria-pressed="${mode==='own'}" ${busy?'disabled':''}`)}${button('demo',m().demo,`aria-pressed="${mode==='demo'}" ${busy?'disabled':''}`)}</div>
<div class="intro"><h1>${esc(tab==='ai'?v().ai:tab==='review'?v().results:tab==='settings'?u.settings:tab==='exchange'?cardCopy(lang).title:u.title)}</h1><p>${esc(tab==='capture'?u.subtitle:tab==='exchange'?cardCopy(lang).intro:v().stepHint)}</p>${mode==='demo'?`<span class="mode">${esc(['model','openai'].includes(method())?m().demo+' · '+c.live:demoModified?m().demo+' · '+c.local:c.demo)}</span>`:''}</div>
<nav class="app-nav" aria-label="Care Notes">${navigation()}</nav>
<div id="workspace-content">${tab==='capture'?capture():tab==='ai'?aiPage():tab==='review'?review():tab==='exchange'?cards.render():`${requestPanel()}${settings()}<section class="panel"><h2>${esc(u.help)}</h2>${u.guide.map(([heading,body])=>`<details><summary>${esc(heading)}</summary><p>${esc(body)}</p></details>`).join('')}${readPref('care-notes.records.v1','')?`<details><summary>${esc(keyCopy[lang][5])}</summary><p>${esc(keyCopy[lang][6])}</p><a href="./records.html">${esc(u.legacy)}</a></details>`:''}</section><section class="panel"><h2>${esc(m().backup)}</h2><p>${esc(u.backupHelp)}</p><p class="meta">${esc(mode==='demo'?m().exampleOnly:storageOK?m().saved:m().storageFailed)}</p><div class="toolbar">${button('download',m().backup)}<label class="button">${esc(m().restore)}<input id="restore" type="file" accept=".json,application/json" ${busy?'disabled':''}></label>${mode==='own'?button('clear',m().clear,`class="danger" ${busy?'disabled':''}`):''}${broken?button('broken',m().backup):''}</div></section><p class="meta">${esc(u.about)}</p>`}</div><footer>${esc(m().privacy)}</footer></main><pre id="print-sheet"></pre>`;
}
async function modelRequest(checking){if(busy)return;if(checking?!testConsent:!sendConsent){requestState={kind:'error',message:checking?m().testConsent:p().sendConsent,code:'consent_required'};render();return;}if(!checking&&hasEdits()){requestState={kind:'error',message:v().pending,code:'unsaved_changes'};render();return;}if(!checking&&ledger.analyses.length>=100){notice(m().errors.too_large);return;}
const selected={...connection};try{selected.provider==='custom'?customConnection(selected):connectionConfig(selected);}catch{requestState={kind:'error',message:m().errors.invalid_connection,code:'invalid_connection'};route('settings');return;}
const sources=checking?CONNECTION_SAMPLE:activeSources(ledger),snapshot=revision,reportLanguage=lang;busy=true;controller=new AbortController();const callController=controller;let timedOut=false;const timeout=setTimeout(()=>{timedOut=true;callController.abort();},245000);requestState={kind:'running',message:'',code:'',checking};render();
try{let body;if(direct()){const options={...selected,outputStyle:selected.provider==='custom'?outputStyle:'json',fetchImpl:deviceFetch,signal:callController.signal,maxOutputTokens:defaultOutputBudget(selected),reportLanguage};body=checking?await checkConnection(options):await reconstructOnDevice(sources,options);}else{body=await relayCall(checking?'./api/mobile/connection':'./api/mobile/reconstruct',{connection:selected,consent:true,...(checking?{}:{sources,language:reportLanguage})},callController.signal);}
if(snapshot!==revision){requestState={kind:'error',message:t().stale,code:'stale_result'};return;}if(checking){if(body.checked!==true)throw Error('check_failed');checked=true;saveConnection();requestState={kind:'success',message:'',code:'',checking:true};}else{const metadata={createdAt:new Date().toISOString(),model:body.model||selected.model,language:reportLanguage};update(attachReport(addAnalysis(ledger,body.proposal,{sources,method:'model',metadata}),body.report,metadata));tab='review';requestState={kind:'success',message:t().live,code:'',checking:false};window.scrollTo({top:0,behavior:'instant'});}}
catch(error){const code=timedOut?'provider_timeout':callController.signal.aborted?'cancelled':error.message;const message=code==='provider_timeout'?v().timeout:code==='cancelled'?p().cancelled:errorMessage(code);requestState={kind:'error',message,code,checking};}finally{clearTimeout(timeout);controller=null;busy=false;testConsent=false;sendConsent=false;render();}}
function handoff(){if(!reviewed||hasEdits()){notice(m().pendingEdits);return null;}return handoffText(ledger,t(),timeLabel);}
function switchMode(next){if(next===mode){route(next==='demo'?'review':'capture');return;}if(hasEdits()&&!confirm(p().exit))return;persist();mode=next;requestState={kind:'idle',message:'',code:''};if(mode==='demo'&&!demoModified){example=buildExample();sampleLang=lang;}ledger=mode==='own'?own:example;result=reconstruct(ledger);changes=null;corrected=false;reviewed=false;sendConsent=false;questionLimit=3;revision++;clearDrafts();
 if(mode==='demo'&&cardExample&&!demoModified)cards.reset(true,true);
 route(mode==='demo'?(cardExample?'exchange':'review'):'capture');}
root.addEventListener('click',async event=>{if(event.target.closest('a.brand')){event.preventDefault();route('capture');return;}const source=event.target.closest('[data-source]');if(source){event.preventDefault();tab='capture';render();document.getElementById('source-'+source.dataset.source)?.scrollIntoView({block:'start'});return;}const b=event.target.closest('button[data-action]');if(!b||b.disabled)return;
if(b.dataset.action.startsWith('card-'))return cards.act(b.dataset.action.slice(5),b.dataset.id);
try{switch(b.dataset.action){
case 'exchange':case 'capture':case 'ai':case 'review':case 'settings':route(b.dataset.action);break;
case 'own':case 'demo':if(!busy)switchMode(b.dataset.action);break;
case 'coverage-demo':if(busy||hasEdits()&&!confirm(p().exit))return;persist();mode='demo';cardExample=false;coverageExample=true;ledger=coverageDemo(lang);example=ledger;sampleLang=lang;result=reconstruct(ledger);demoModified=false;changes=null;corrected=false;reviewed=false;clearDrafts();revision++;route('review');break;
case 'remove-coverage':{if(busy)return;const state=ledger.coverage||emptyCoverage(),id=b.dataset.id;update(withCoverage(ledger,{...state,profiles:state.profiles.filter(p=>p.id!==id),bindings:state.bindings.filter(x=>x.profileId!==id),assertions:state.assertions.filter(x=>x.profileId!==id)}));break;}
case 'keep-question':{if(busy)return;const q=clarificationCandidates(ledger,lang)[Number(b.dataset.index)];if(!q)return;update(addClarification(ledger,{...q,id:'q-'+newId()}));notice(mode==='own'&&!storageOK?m().storageFailed:clarificationLabels(lang).saved);break;}
case 'review-question':case 'reopen-question':{if(busy||hasEdits()){notice(m().pendingEdits);return;}update(reviewClarification(ledger,b.dataset.id,{reopen:b.dataset.action==='reopen-question'}));notice(mode==='own'&&!storageOK?m().storageFailed:clarificationLabels(lang).reviewSaved);break;}
case 'export-questions':{if(busy||hasEdits()){notice(m().pendingEdits);return;}saveFile(clarificationText(ledger,lang),'care-notes-clarifications.txt','text/plain;charset=utf-8');break;}
case 'get-models':await fetchModelList();break;
case 'save-key':saveConnection();notice(keyCopy[lang][saveKey(connection)?2:3]);break;
case 'forget-key':if(forgetKey(connection)){connection.apiKey='';resetConsent();render();notice(keyCopy[lang][4]);}else notice(keyCopy[lang][3]);break;
case 'test':await modelRequest(true);break;
case 'analyse':await modelRequest(false);break;
case 'stop':controller?.abort();break;
case 'disconnect':clearCatalog();connection.apiKey='';resetConsent();render();break;
case 'edit':editing=b.dataset.id;tab='capture';render();document.getElementById('source-'+editing)?.scrollIntoView({block:'center'});root.querySelector('#edit-source textarea')?.focus();break;
case 'cancel':delete drafts[editing];editing='';render();break;
case 'delete':{if(!confirm(p().deleteConfirm))return;const s=activeSources(ledger).find(s=>s.id===b.dataset.id);update(removeSource(ledger,s.id,s.version));break;}
case 'correct':if(busy)return;corrected=true;update(correctDemoDate(ledger,sampleLang));notice(t().stateSaved);break;
case 'reset':if(busy||demoModified&&!confirm(t().resetConfirm))return;ledger=buildExample();sampleLang=lang;example=ledger;result=reconstruct(ledger);changes=null;corrected=false;demoModified=false;questionLimit=3;reviewed=false;sendConsent=false;clearDrafts();revision++;render();break;
case 'skip':questionLimit=0;result=reconstruct(ledger,{questionLimit});render();break;
case 'mark-reviewed':if(hasEdits()){notice(m().pendingEdits);return;}reviewed=true;render();break;
case 'save-checkpoint':{if(busy||!reviewed||hasEdits()){notice(handoffLabels(lang).review);return;}if(ledger.handoffCheckpoint&&!confirm(handoffLabels(lang).replace))return;update(saveCheckpoint(ledger));notice(mode==='own'&&!storageOK?m().storageFailed:handoffLabels(lang).saved);break;}
case 'export-changes':{if(busy||!reviewed||hasEdits()){notice(handoffLabels(lang).review);return;}if(ledger.handoffCheckpoint)saveFile(changesText(ledger,lang),'care-notes-handoff-changes.txt','text/plain;charset=utf-8');break;}
case 'handoff':{const text=handoff();if(text)saveFile(text,'care-notes-handoff.txt','text/plain;charset=utf-8');break;}
case 'copy':{const text=handoff();if(text)await copyText(text);break;}
case 'print':{const text=handoff();if(text){document.getElementById('print-sheet').textContent=text;isAndroid()?globalThis.CareNotesNative.printPage():window.print();}break;}
case 'download':saveFile(workspaceJSON(ledger),'care-notes-workspace.json','application/json');break;
case 'broken':if(broken)saveFile(broken,'care-notes-recovery.json','application/json');break;
case 'clear':if(!confirm(m().clearConfirm))return;try{localStorage.removeItem(WORKSPACE_KEY);ownRaw='';broken='';storageOK=true;}catch{storageOK=false;}clearDrafts();update(createLedger());break;
}}catch(error){notice(m().errors[error.message]||t().failed);}});
root.addEventListener('submit',event=>{
 const form=event.target;
 if(form.id==='card-ask'||form.id==='card-answer'){event.preventDefault();if(!busy)cards.submit(form);return;}
 if(form.id!=='clarification-question'&&!form.classList?.contains('clarification-answer'))return;
 event.preventDefault();if(busy)return;
 try{const f=new FormData(form);let next;
 if(form.id==='clarification-question'){
  const ids=f.getAll('refs');next=addClarification(ledger,{id:'q-'+newId(),question:String(f.get('question')||'').trim(),refs:activeSources(ledger).filter(s=>ids.includes(s.id)).map(({id,version})=>({id,version}))});
 }else next=answerClarification(ledger,form.dataset.id,{id:'e-'+newId(),author:String(f.get('replyAuthor')||'').trim(),text:String(f.get('replyText')||'').trim(),recordedAt:localTimestamp()});
 update(next);
 if(form.id==='clarification-question'){delete clarificationDrafts.question;delete clarificationDrafts.refs;}else delete clarificationDrafts[form.dataset.id];
 render();notice(mode==='own'&&!storageOK?m().storageFailed:clarificationLabels(lang)[form.id==='clarification-question'?'saved':'answerSaved']);
 }catch(error){notice(error.message==='duplicate_clarification'?clarificationLabels(lang).duplicate:clarificationLabels(lang).error);}
});
root.addEventListener('submit',event=>{if(event.target.id!=='coverage-form')return;event.preventDefault();if(busy)return;try{const f=new FormData(event.target),source=activeSources(ledger).find(s=>s.id===f.get('source'));if(!source||!f.get('reviewed'))return;const state=ledger.coverage||emptyCoverage(),id='obs-'+source.id,kind=f.get('eventClass');const profile={id,type:'caregiver',label:source.author,subject:String(f.get('subject')).trim(),capabilities:[kind],contractCapabilities:[kind],reviewed:true,mode:f.get('mode'),active:[{start:new Date(f.get('start')).toISOString(),end:new Date(f.get('end')).toISOString()}],unavailable:[],blindSpots:f.get('blind')?[String(f.get('blind'))]:[],cadenceSeconds:null,heartbeats:[],clockOffsetSeconds:0,clockUncertaintySeconds:0,reliability:{level:'unknown',basis:lang==='zh'?'使用者声明，未独立验证':'User declaration, not independently verified'},silenceMeaningful:false};update(withCoverage(ledger,{...state,profiles:[...state.profiles.filter(p=>p.id!==id),profile],bindings:[...state.bindings.filter(b=>b.sourceId!==source.id),{sourceId:source.id,sourceVersion:source.version,profileId:id}],assertions:state.assertions.filter(a=>a.profileId!==id)}));notice(lang==='zh'?'观察范围已保存；结论已重新核对。':'Coverage saved; claims rechecked.');}catch{notice(lang==='zh'?'请检查观察对象及起止时间。':'Check the subject and time range.');}});
root.addEventListener('submit',event=>{if(!['add-source','edit-source'].includes(event.target.id))return;event.preventDefault();const form=new FormData(event.target),text=form.get('text')?.trim();if(!text)return;try{if(event.target.id==='edit-source'){const id=event.target.dataset.id,s=activeSources(ledger).find(s=>s.id===id);const next=reviseSource(ledger,id,{text},s.version);delete drafts[id];editing='';update(next);}else{const next=addSource(ledger,{id:`e-${newId()}`,text,author:form.get('author')?.trim()||m().unknownAuthor,recordedAt:localTimestamp()});delete drafts.new;delete drafts.author;update(next);}if(event.submitter?.dataset.next==='ai')route('ai');notice(mode==='demo'?m().exampleOnly:storageOK?p().local:m().storageFailed);}catch(error){notice(m().errors[error.message]||t().failed);}});
root.addEventListener('input',event=>{const el=event.target;
 if(el.name?.startsWith('card')){cards.input(el);return;}
 if(['question','replyText','replyAuthor'].includes(el.name)){const form=el.closest('form');if(el.name==='question')clarificationDrafts.question=el.value;else{const d=clarificationDrafts[form.dataset.id]||={};d[el.name==='replyText'?'text':'author']=el.value;}reviewed=false;return;}
if(el.matches('textarea')){const form=el.closest('form');drafts[form.dataset.id||'new']=el.value;reviewed=false;}if(el.name==='author')drafts.author=el.value;const key={'api-key':'apiKey',model:'model','base-url':'baseUrl'}[el.id];if(key){if(key!=='model')clearCatalog();connection[key]=el.value.trim();if(key==='baseUrl'){connection.apiKey=storedKey(connection);const keyInput=root.querySelector('#api-key');if(keyInput)keyInput.value=connection.apiKey;}resetConsent();for(const id of ['test-consent','send-consent']){const box=root.querySelector('#'+id);if(box)box.checked=false;}const dest=root.querySelector('#destination');if(dest)dest.textContent=m().destination+': '+destination();if(key!=='apiKey')saveConnection();}});
root.addEventListener('change',async event=>{const el=event.target;
if(el.id==='card-file'){await cards.file(el);return;}
if(el.name==='cardRef'){cards.input(el);return;}if(el.name==='refs'){clarificationDrafts.refs=[...el.closest('form').querySelectorAll('input[name=refs]:checked')].map(x=>x.value);return;}if(el.id==='model-choice'){connection.model=el.value;resetConsent();saveConnection();render();}if(el.id==='web-transport'){clearCatalog();webTransport=el.value==='direct'?'direct':'relay';setPref('care-notes.web-transport',webTransport);resetConsent();render();}if(el.id==='output-style'){outputStyle=el.value;setPref('care-notes.output-style',outputStyle);resetConsent();render();}if(el.id==='test-consent')testConsent=el.checked;if(el.id==='send-consent')sendConsent=el.checked;if(el.id==='provider'){clearCatalog();connection={provider:el.value,apiKey:'',model:'',...(el.value==='custom'?{baseUrl:'',format:'chat'}:{})};connection.apiKey=storedKey(connection);resetConsent();saveConnection();render();}if(el.id==='api-format'){clearCatalog();connection.format=el.value;connection.apiKey=storedKey(connection);resetConsent();saveConnection();render();}if(el.id==='lab-language'){lang=el.value;setPref('care-notes.lang',lang);if(mode==='demo'&&!demoModified&&!hasEdits()){sampleLang=lang;ledger=buildExample();example=ledger;result=reconstruct(ledger);if(cardExample)cards.reset(true,true);}testConsent=false;sendConsent=false;render();}if(el.id==='restore'&&el.files[0]){const file=el.files[0];if(file.size>12000000){notice(m().badBackup);return;}try{const next=restoreWorkspace(await file.text());if(!confirm(m().restoreConfirm))return;mode='own';clearDrafts();broken='';ownRaw=readPref(WORKSPACE_KEY,'');update(next);route('capture');notice(storageOK?p().local:m().storageFailed);}catch{notice(m().badBackup);}}});
window.addEventListener('beforeunload',event=>{if(hasEdits()||busy){event.preventDefault();event.returnValue='';}});
window.addEventListener('pagehide',()=>{clearCatalog();connection.apiKey='';resetConsent();controller?.abort();});
window.addEventListener('pageshow',event=>{if(event.persisted)render();});
window.addEventListener('care-notes-back',()=>{if(tab!=='capture'){route('capture');return;}if((hasEdits()||busy)&&!confirm(p().exit))return;connection.apiKey='';controller?.abort();globalThis.CareNotesNative?.closeApp();});
render();
if(!isAndroid()){if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});}
