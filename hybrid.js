'use strict';
(()=>{
const panel=document.querySelector('#hero-play');if(!panel)return;
const $=(selector)=>panel.querySelector(selector),buttons=[...panel.querySelectorAll('[data-hero-step]')],choices=[...panel.querySelectorAll('[data-scenario]')];
const stageLabels=['REQUEST','PLAN','APPROVE','ACT','VERIFY'],wanted='This is a demo note.',other='This is a draft note.',note='sample-note.txt';
const common=[
 ['A person asks for one note.','The request is to write one fictional note. Asking does not authorize a write.',['Target',note],['Requested text',wanted]],
 ['Ramzy proposes one write.','The plan is limited to the named note and exact text. It cannot give itself permission.',['Planned target',note],['Plan status','Awaiting a person’s decision']]
];
const allowed=['The person allows this step.','A fictional approval lets this exact simulated write proceed. It does not authorize another task.',['Decision','Allowed'],['Scope',note+' only']];
const wrote=['The worker attempts the write.','The simulated worker reports an attempt. The result is not verified yet.',['Worker report','Attempted'],['Proof','Independent read-back pending']];
const rows={
 approved:{outcome:'verified',label:'Verified',end:4,details:[...common,allowed,wrote,['Independent check matched.','The simulated verifier found the right file and exact text. The worker’s claim alone wasn’t enough.',['Expected',wanted],['Read-back',wanted]]]},
 denied:{outcome:'denied',label:'Request denied',end:2,details:[...common,['The person denies the request.','The simulation stops at approval. The worker can’t write anything without permission.',['Decision','Denied'],['Action taken','No write']],['This step did not run.','The request stopped at approval, so the worker did not try to write the note.',['Worker','Not started'],['Reason','Permission denied']],['There was no result to check.','Verification was skipped because no write was attempted.',['Read-back','Not run'],['Outcome','Stopped at approval']]]},
 mismatch:{outcome:'mismatch',label:'Verification failed',end:4,details:[...common,allowed,wrote,['Independent check found a mismatch.','The worker reported an attempt, but the observed text did not match the request. The run is not verified.',['Expected',wanted],['Read-back',other]]]}
};
let selected='approved',stage=4,playing=false,timer=0;
function stop(){if(timer)clearTimeout(timer);timer=0;playing=false}
function render(announce){
 const row=rows[selected],item=row.details[stage];
 panel.dataset.outcome=playing?'running':row.outcome;
 choices.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.scenario===selected)));
 buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===stage));b.dataset.signal=playing&&i>stage?'waiting':i>row.end?'skipped':i===row.end&&row.outcome!=='verified'?'halted':'complete';});
 $('#hero-stage-kicker').textContent='0'+(stage+1)+' / '+stageLabels[stage];
 $('#hero-result').textContent=playing?'Stage '+(stage+1)+' of '+(row.end+1):row.label;
 $('#hero-stage-title').textContent=item[0];$('#hero-stage-copy').textContent=item[1];
 const data=$('#hero-evidence');data.replaceChildren();
 for(const [label,value] of item.slice(2)){const wrap=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=value;wrap.append(dt,dd);data.append(wrap)}
 if(announce)$('#hero-announcement').textContent=row.label+'. '+item[0];
}
function choose(mode){if(!Object.hasOwn(rows,mode))return;stop();selected=mode;stage=rows[mode].end;render(true)}
function inspect(n){if(!Number.isInteger(n)||n<0||n>=buttons.length)return;stop();stage=n;render(true)}
function play(){
 stop();const row=rows[selected];const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(panel.getBoundingClientRect().bottom>window.innerHeight||panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start',behavior:reduced?'instant':'smooth'});
 if(reduced){stage=row.end;render(true);choices.find(b=>b.dataset.scenario===selected)?.focus({preventScroll:true});return}
 playing=true;stage=0;render(false);
 choices.find(b=>b.dataset.scenario===selected)?.focus({preventScroll:true});
 function next(){if(!playing)return;if(stage>=row.end){stop();render(true);return}stage++;render(false);timer=window.setTimeout(next,385)}
 timer=window.setTimeout(next,385);
}
choices.forEach(b=>b.addEventListener('click',()=>choose(b.dataset.scenario)));
buttons.forEach(b=>b.addEventListener('click',()=>inspect(Number(b.dataset.heroStep))));
document.querySelector('[data-hero-play]')?.addEventListener('click',play);
for(const group of [choices,buttons])group.forEach((b,i)=>b.addEventListener('keydown',e=>{let n=e.key==='ArrowRight'||e.key==='ArrowDown'?i+1:e.key==='ArrowLeft'||e.key==='ArrowUp'?i-1:e.key==='Home'?0:e.key==='End'?group.length-1:null;if(n===null)return;e.preventDefault();const next=group[(n+group.length)%group.length];next.focus();next.click()}));
window.addEventListener('hashchange',()=>{if(playing){stop();stage=rows[selected].end;render(false)}});
render(false);
})();
