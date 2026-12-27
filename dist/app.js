'use strict';
const records=[
 {name:'Sunny Side',description:'A little lift',color:'#efb72d',ink:'#143c75',mark:'✳',tracks:[
  'Put on a song you haven’t loved in years.',
  'Have the first few sips of your coffee wherever the light is nicest.',
  'Wear something today just because the color makes you happy.',
  'Give today’s sky a name as if it were a paint swatch.',
  'Make a three-song soundtrack for an imaginary road trip.',
  'Pick out a particularly good snack for later. Half the fun is looking forward to it.',
  'On your next walk, photograph the brightest color you find.',
  'One favorite song. A little dancing in the kitchen.'
 ]},
 {name:'Slow Afternoon',description:'For taking your time',color:'#da5534',ink:'#fff0d0',mark:'☕',tracks:[
  'Take your next cup of something warm to an open window.',
  'Read a few pages somewhere with especially lovely light.',
  'Bring a notebook to a park bench and see what comes to mind.',
  'Listen to one whole song without doing anything else.',
  'Open a window and listen for the furthest sound you can hear.',
  'Peel an orange slowly enough to notice its scent.',
  'Give yourself five minutes to write about whatever crosses your mind.'
 ]},
 {name:'Ordinary Magic',description:'For curious eyes',color:'#8e995c',ink:'#fff7dc',mark:'✿',tracks:[
  'Take a short walk with no soundtrack except the world around you.',
  'Paint a tiny picture of the nearest ordinary object. Talent entirely optional.',
  'Look for a plant growing somewhere unexpected on your next walk.',
  'Walk down a familiar street and notice everything yellow.',
  'Photograph a little patch of light or shadow at home.',
  'Take the long way home, just to see what’s there.'
 ]},
 {name:'Side by Side',description:'A little more connection',color:'#e34e30',ink:'#f8e8c4',mark:'✦',tracks:[
  'Send someone a little note about one specific thing you like about them.',
  'Send a friend a photo that says, “This made me think of you.”',
  'Ask someone which place they miss most.',
  'Invite a friend along for something ordinary, like a walk to buy bread.',
  'Send a voice note to someone whose voice you’d love to hear.',
  'Songs are time machines. Play one that takes you back to someone you love.',
  'Tell someone about a book you adored as a child and ask about theirs.',
  'Tell someone a small, funny thing that happened today.'
 ]}
];
const $=id=>document.getElementById(id);
function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function write(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true}catch{return false}}
let selected=-1, moment=null, busy=false, timer, toastTimer, currentWorld='records';
let saved=read('lightly.saved.v1',[]), contributions=read('lightly.contributions.v1',[]), tried=read('lightly.tried.v1',[]);
if(!Array.isArray(saved))saved=[];if(!Array.isArray(contributions))contributions=[];if(!Array.isArray(tried))tried=[];
let heard=records.map(()=>new Set());
let recordNodes=[];
records.forEach((r,i)=>{
 const b=document.createElement('button');b.className='record-card';b.type='button';b.setAttribute('aria-pressed',i===selected?'true':'false');
 b.innerHTML='<div class="album-object"><div class="sleeve-disc" aria-hidden="true" style="--sleeve-label:'+r.color+'"><span></span></div><div class="cover-wrap"><div class="cover-art" data-cover="'+i+'" aria-hidden="true"></div></div></div><div class="cover-caption"><strong>'+r.name+'</strong><small>'+r.description+'</small></div>';
 b.addEventListener('click',()=>selectRecord(i));$('records').append(b);recordNodes.push(b);
 const o=document.createElement('option');o.value=i;o.textContent=r.name;$('record-category').append(o);
});
function setColor(r){$('vinyl-title').textContent=r.name;$('vinyl-label').dataset.record=records.indexOf(r);document.documentElement.style.setProperty('--record-color',r.color);document.documentElement.style.setProperty('--record-ink',r.ink);$('vinyl-mark').className=r.name==='Sunny Side'?'sun-icon':'';if(r.name==='Sunny Side'){$('vinyl-mark').innerHTML=Array.from({length:8},(_,i)=>'<i style="--r:'+i*45+'deg"></i>').join('')}else{$('vinyl-mark').textContent=r.mark}}
function selectRecord(i){
 if(busy)return;
 selected=i;moment=null;const r=records[i];setColor(r);$('collection').hidden=true;$('experience').hidden=false;$('player-toolbar').hidden=false;$('room').classList.remove('browsing');$('room').classList.add('listening');$('playing-caption').textContent=r.name;recordNodes.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 $('playing-title').textContent=r.name;$('playing-state').textContent='On the turntable';$('player-art').classList.remove('playing');$('invitation-panel').classList.remove('revealed');
 $('paper-cover').dataset.cover=i;$('paper-cover').hidden=false;$('paper-label').textContent='SIDE A';$('invitation-line').textContent='Something lovely is on this record.';$('invitation-sub').textContent='Whenever you’re ready.';$('invitation-sub').hidden=false;
 $('drop-text').textContent='Drop the needle';$('save-invitation').hidden=true;$('below-paper').hidden=true;$('done-button').textContent="Off I go";
 $('drop-button').focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
}
function play(){
 if(busy||selected<0||currentWorld!=='records')return;
 busy=true;$('change-record').disabled=true;$('drop-button').disabled=true;$('record-hit').disabled=true;recordNodes.forEach(b=>b.disabled=true);
 const r=records[selected];let pool=[...r.tracks,...contributions.filter(c=>c.record===selected).map(c=>c.text)];pool=[...new Set(pool)];
 let options=pool.filter(t=>!heard[selected].has(t)&&t!==moment);
 if(!options.length){heard[selected].clear();options=pool.filter(t=>t!==moment)}
 const track=options[Math.floor(Math.random()*options.length)]||pool[0];heard[selected].add(track);
 $('player-art').classList.add('playing');$('playing-state').textContent='Finding a little moment…';$('drop-text').textContent='Listening…';
 $('invitation-panel').classList.remove('revealed');$('invitation-line').textContent='Just a moment…';$('invitation-sub').hidden=true;$('paper-cover').hidden=false;$('save-invitation').hidden=true;$('below-paper').hidden=true;
 timer=setTimeout(()=>{
  moment=track;$('playing-state').textContent='Now playing';$('invitation-panel').classList.add('revealed');$('paper-label').textContent=r.name.toUpperCase();$('paper-cover').hidden=true;
  $('invitation-line').textContent=moment;$('invitation-line').classList.remove('reveal-animation');void $('invitation-line').offsetWidth;$('invitation-line').classList.add('reveal-animation');
  $('drop-text').textContent='Play another';$('done-button').textContent="Off I go";$('save-invitation').hidden=false;updateSave();$('below-paper').hidden=false;
  $('drop-button').disabled=false;$('record-hit').disabled=false;$('change-record').disabled=false;recordNodes.forEach(b=>b.disabled=false);busy=false;
 },window.matchMedia('(prefers-reduced-motion: reduce)').matches?60:900)
}
function showCollection(){
 if(busy)return;
 $('player-art').classList.remove('playing');$('experience').hidden=true;$('player-toolbar').hidden=true;$('collection').hidden=false;
 $('room').classList.remove('listening');$('room').classList.add('browsing');
 const previous=selected;selected=-1;moment=null;recordNodes.forEach(b=>b.setAttribute('aria-pressed','false'));
 window.scrollTo({top:0,behavior:'instant'});if(previous>=0)recordNodes[previous].focus({preventScroll:true});
}
$('change-record').addEventListener('click',showCollection);
function updateSave(){const exists=saved.some(s=>s.text===moment);$('save-invitation').firstElementChild.textContent=exists?'♥':'♡';$('save-label').textContent=exists?'Saved':'Keep this moment';$('saved-count').hidden=saved.length===0;$('saved-count').textContent=saved.length}
function toast(text){clearTimeout(toastTimer);$('toast').textContent=text;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2600)}
$('drop-button').addEventListener('click',play);$('record-hit').addEventListener('click',play);
$('save-invitation').addEventListener('click',()=>{if(!moment)return;let k=saved.findIndex(s=>s.text===moment);if(k<0){saved.push({text:moment,record:selected});toast('A little moment kept.')}else{saved.splice(k,1);toast('Removed from saved moments.')}write('lightly.saved.v1',saved);updateSave()});
$('done-button').addEventListener('click',()=>{if(moment&&!tried.includes(moment)){tried.push(moment);write('lightly.tried.v1',tried)}$('player-art').classList.remove('playing');$('playing-state').textContent='Take your time';toast('Enjoy your little moment. Come back whenever.');$('done-button').textContent='Enjoy your moment';});
function renderSaved(){
 const list=$('saved-list');list.replaceChildren();if(!saved.length){const p=document.createElement('p');p.textContent='No moments saved yet.';p.className='modal-intro';list.append(p);return}
 saved.forEach(s=>{const row=document.createElement('div');row.className='saved-item';const p=document.createElement('p');p.textContent=s.text;const b=document.createElement('button');b.textContent='Remove';b.addEventListener('click',()=>{saved=saved.filter(x=>x.text!==s.text);write('lightly.saved.v1',saved);updateSave();updateRadioSave();renderSaved()});row.append(p,b);list.append(row)})
}
$('saved-open').addEventListener('click',()=>{renderSaved();$('saved-dialog').showModal()});
$('contribute-open').addEventListener('click',()=>{$('contribute-form').hidden=false;$('thanks').hidden=true;$('record-category').value=currentWorld==='radio'?'radio-'+nearestStation(radioFrequency):selected<0?0:selected;$('contribute-dialog').showModal()});
document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>$(b.dataset.close).close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){const box=d.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close()}}));
$('contribute-form').addEventListener('submit',e=>{e.preventDefault();const idea=$('idea').value.trim(),value=$('record-category').value,rec=Number(value);if(!idea)return;if(value.startsWith('radio-')){const station=Number(value.slice(6));if(!stations[station])return;contributions.push({text:idea,station})}else{if(!records[rec])return;contributions.push({text:idea,record:rec})};const kept=write('lightly.contributions.v1',contributions);$('idea').value='';$('contribute-form').hidden=true;$('thanks').textContent=kept?'Your little moment is in the collection now. Thank you.':'Your little moment is in this session’s collection. Thank you.';$('thanks').hidden=false});
setColor(records[0]);updateSave();

/* The second world: tune imaginary FM stations, not a live broadcast. */
const stations=[
 {frequency:88.3,name:'Window Seat',tracks:[
  'Find a window seat, bring a warm drink, and watch the world for a few minutes.',
  'Stretch out in a patch of sun for a few lovely, unnecessary minutes.',
  'Read the first page of a book you’ve never opened.',
  'Leave your phone in another room while you enjoy your next cup of tea.',
  'Sit near a plant, a pet or an open window for a moment. Just sit.'
 ]},
 {frequency:93.7,name:'Good Company',tracks:[
  'Ask an old friend if they fancy a little walk.',
  'Text a very specific, very silly observation to the friend who’ll appreciate it.',
  'Write someone a tiny postcard, just because they exist.',
  'Invite someone you can happily sit in silence with out for a coffee.',
  'Tell someone, out of the blue, “I’m really glad I know you.”',
  'Invite someone over for whatever happens to be in the fridge.'
 ]},
 {frequency:99.1,name:'Odd Little Joys',tracks:[
  'Give your breakfast an absurdly grand restaurant-menu description.',
  'Tell your houseplant something mildly scandalous.',
  'Look at the clouds and see if you can spot something that looks like a dog.',
  'Put on your most unnecessarily cheerful pair of socks.',
  'Sing along to the next song as though your kitchen were a very small concert hall.',
  'Write a very serious museum label for an ordinary object in your home.'
 ]},
 {frequency:104.5,name:'The Scenic Route',tracks:[
  'Take a five-minute detour down a street you’ve never explored.',
  'Order something you’ve never tasted the next time you stop for a snack.',
  'Look up a bakery in a city you’d love to visit. Imagine walking there tomorrow.',
  'Take a little evening stroll in a different corner of your neighborhood.',
  'Browse a bookstore shelf you wouldn’t normally visit.',
  'Take the bus to an unfamiliar stop and see what’s nearby.'
 ]}
];
stations.forEach((s,i)=>{const option=document.createElement('option');option.value='radio-'+i;option.textContent=s.name+' (Little radio)';$('record-category').append(option)});
let radioFrequency=88.3,radioMoment=null,radioTimer=null,radioTuned=false,radioDragging=false,radioPointer=null,promptPointer=null,promptAngle=0;
const radioHeard=stations.map(()=>new Set());
function nearestStation(f){return stations.reduce((best,s,i)=>Math.abs(s.frequency-f)<Math.abs(stations[best].frequency-f)?i:best,0)}
function clampRadio(f){return Math.max(88,Math.min(108,Math.round(f*10)/10))}
function updateRadioFrequency(f,showSearching=false){
 radioFrequency=clampRadio(f);
 const ratio=(radioFrequency-88)/20;
 $('radio-art').style.setProperty('--radio-angle',(-130+ratio*260)+'deg');
 $('radio-art').style.setProperty('--tune-ratio',ratio);
 // A small marker follows the physical gauge arc.
 $('radio-art').style.setProperty('--dial-cos',-Math.cos((20+140*ratio)*Math.PI/180));
 $('radio-art').style.setProperty('--dial-sin',Math.sin((20+140*ratio)*Math.PI/180));
 $('radio-art').style.setProperty('--dial-needle-angle',(-70+ratio*140)+'deg');
 $('frequency-readout').textContent=radioFrequency.toFixed(1);$('radio-slider').value=radioFrequency;
 const station=stations[nearestStation(radioFrequency)];
 $('station-name').textContent=showSearching?'Searching…':station.name;
 $('radio-knob').setAttribute('aria-valuenow',radioFrequency.toFixed(1));
 $('radio-knob').setAttribute('aria-valuetext',radioFrequency.toFixed(1)+' FM, '+(showSearching?'searching':station.name));
 $('radio-slider').setAttribute('aria-valuetext',radioFrequency.toFixed(1)+' FM, '+(showSearching?'searching':station.name));
}
function currentStation(){return stations[nearestStation(radioFrequency)]}
function readyStation(){
 clearTimeout(radioTimer);if(currentWorld!=='radio')return;
 const station=currentStation();radioMoment=null;radioTuned=false;
 updateRadioFrequency(station.frequency);
 $('radio-note').classList.remove('tuning','is-tuned');
 $('radio-note-station').textContent=station.frequency.toFixed(1)+' FM · '+station.name.toUpperCase();
 $('radio-invitation-line').textContent='What’s on this station?';
 $('radio-invitation-sub').textContent='Turn the right dial to find out.';
 $('radio-invitation-sub').hidden=false;$('radio-save').hidden=true;
}
function revealMoment(){
 clearTimeout(radioTimer);if(currentWorld!=='radio')return;
 const i=nearestStation(radioFrequency),station=stations[i];
 let pool=[...new Set([...station.tracks,...contributions.filter(c=>c.station===i).map(c=>c.text)])];
 let options=pool.filter(t=>!radioHeard[i].has(t)&&t!==radioMoment);
 if(!options.length){radioHeard[i].clear();options=pool.filter(t=>t!==radioMoment)}
 radioMoment=options[Math.floor(Math.random()*options.length)]||pool[0];radioHeard[i].add(radioMoment);
 updateRadioFrequency(station.frequency);radioTuned=true;
 $('radio-note').classList.remove('tuning');$('radio-note').classList.add('is-tuned');
 $('radio-note-station').textContent=station.frequency.toFixed(1)+' FM · '+station.name.toUpperCase();
 const line=$('radio-invitation-line');line.textContent=radioMoment;line.classList.remove('reveal-animation');void line.offsetWidth;line.classList.add('reveal-animation');
 $('radio-invitation-sub').hidden=true;$('radio-save').hidden=false;updateRadioSave();
}
function tuneRadio(value,commit=true){
 clearTimeout(radioTimer);updateRadioFrequency(value,true);radioTuned=false;
 $('radio-note').classList.remove('is-tuned');$('radio-note').classList.add('tuning');
 $('radio-note-station').textContent='TUNING IN';$('radio-invitation-line').textContent='Finding a station…';
 $('radio-invitation-sub').hidden=true;$('radio-save').hidden=true;
 if(commit)radioTimer=setTimeout(readyStation,window.matchMedia('(prefers-reduced-motion: reduce)').matches?40:280);
}
function updatePromptDial(ratio){
 ratio=Math.max(0,Math.min(1,ratio));const a=(20+140*ratio)*Math.PI/180;
 $('radio-art').style.setProperty('--prompt-cos',-Math.cos(a));
 $('radio-art').style.setProperty('--prompt-sin',Math.sin(a));
 $('radio-art').style.setProperty('--prompt-needle-angle',(-70+ratio*140)+'deg');
 $('radio-art').style.setProperty('--prompt-angle',(-130+ratio*260)+'deg');
}
function drawMoment(){
 if(currentWorld!=='radio')return;
 clearTimeout(radioTimer);const s=currentStation();updateRadioFrequency(s.frequency);
 updatePromptDial(.10+Math.random()*.80);
 $('radio-note').classList.remove('is-tuned');$('radio-note').classList.add('tuning');
 $('radio-note-station').textContent=s.frequency.toFixed(1)+' FM · '+s.name.toUpperCase();
 $('radio-invitation-line').textContent='Just a moment…';$('radio-invitation-sub').hidden=true;$('radio-save').hidden=true;
 radioTimer=setTimeout(revealMoment,window.matchMedia('(prefers-reduced-motion: reduce)').matches?40:450);
}
function updateRadioSave(){
 const exists=saved.some(s=>s.text===radioMoment);
 $('radio-save').firstElementChild.textContent=exists?'♥':'♡';$('radio-save-label').textContent=exists?'Saved':'Keep this moment';
 $('saved-count').hidden=saved.length===0;$('saved-count').textContent=saved.length;
}
$('radio-save').addEventListener('click',()=>{if(!radioMoment)return;const n=saved.findIndex(s=>s.text===radioMoment);if(n<0){saved.push({text:radioMoment,station:nearestStation(radioFrequency)});toast('A little moment kept.')}else{saved.splice(n,1);toast('Removed from saved moments.')}write('lightly.saved.v1',saved);updateRadioSave();updateSave()});
$('radio-slider').addEventListener('input',e=>tuneRadio(Number(e.target.value),false));
$('radio-slider').addEventListener('change',e=>tuneRadio(Number(e.target.value)));
function frequencyFromAngle(e){
 const rect=$('radio-knob').getBoundingClientRect(),dx=e.clientX-(rect.left+rect.width/2),dy=e.clientY-(rect.top+rect.height/2);
 return Math.atan2(dx,-dy)*180/Math.PI;
}
const knob=$('radio-knob');
knob.addEventListener('pointerdown',e=>{
 if(e.button!==0&&e.pointerType==='mouse')return;
 e.preventDefault();knob.focus({preventScroll:true});knob.setPointerCapture(e.pointerId);
 radioPointer={id:e.pointerId,startAngle:frequencyFromAngle(e),lastAngle:frequencyFromAngle(e),total:0,frequency:radioFrequency,x:e.clientX,y:e.clientY,moved:false};radioDragging=true;
});
knob.addEventListener('pointermove',e=>{
 if(!radioPointer||e.pointerId!==radioPointer.id)return;
 const angle=frequencyFromAngle(e);let delta=angle-radioPointer.lastAngle;if(delta>180)delta-=360;if(delta< -180)delta+=360;
 radioPointer.total+=delta;radioPointer.lastAngle=angle;
 if(Math.hypot(e.clientX-radioPointer.x,e.clientY-radioPointer.y)>5)radioPointer.moved=true;
 if(radioPointer.moved)tuneRadio(radioPointer.frequency+radioPointer.total/13,false)
});
function finishKnob(e){
 if(!radioPointer||e.pointerId!==radioPointer.id)return;
 const moved=radioPointer.moved;radioPointer=null;radioDragging=false;
 if(moved)tuneRadio(radioFrequency);else{const i=nearestStation(radioFrequency);tuneRadio(stations[(i+1)%stations.length].frequency)}
}
knob.addEventListener('pointerup',finishKnob);knob.addEventListener('pointercancel',finishKnob);
knob.addEventListener('keydown',e=>{
 let f=radioFrequency;
 if(e.key==='ArrowRight'||e.key==='ArrowUp')f=stations[Math.min(stations.length-1,nearestStation(radioFrequency)+1)].frequency;else if(e.key==='ArrowLeft'||e.key==='ArrowDown')f=stations[Math.max(0,nearestStation(radioFrequency)-1)].frequency;else if(e.key==='Home')f=88;else if(e.key==='End')f=108;
 else if(e.key==='Enter'||e.key===' '){f=stations[(nearestStation(radioFrequency)+1)%stations.length].frequency}else return;
 e.preventDefault();tuneRadio(f)
});
$('radio-glass-tuner').addEventListener('click',e=>{const r=e.currentTarget.getBoundingClientRect();const ratio=e.detail===0?(radioFrequency-88)/20:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));tuneRadio(88+ratio*20)});
// The second physical dial selects a fresh moment without changing station.
const promptKnob=$('prompt-knob');
function promptAngleFromEvent(e){const rect=promptKnob.getBoundingClientRect();return Math.atan2(e.clientX-rect.left-rect.width/2,-(e.clientY-rect.top-rect.height/2))*180/Math.PI}
promptKnob.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();promptKnob.focus({preventScroll:true});promptKnob.setPointerCapture(e.pointerId);promptPointer=e.pointerId;});
promptKnob.addEventListener('pointermove',e=>{if(e.pointerId===promptPointer)updatePromptDial((promptAngleFromEvent(e)+140)/280)});
promptKnob.addEventListener('pointerup',e=>{if(e.pointerId===promptPointer){promptPointer=null;drawMoment()}});
promptKnob.addEventListener('pointercancel',()=>{promptPointer=null});
promptKnob.addEventListener('click',e=>{if(e.detail===0)drawMoment()});
$('prompt-arc').addEventListener('click',drawMoment);
$('station-guide').addEventListener('click',()=>tuneRadio(stations[(nearestStation(radioFrequency)+1)%stations.length].frequency));
$('moment-guide').addEventListener('click',drawMoment);
$('radio-slider').addEventListener('keydown',e=>{let i=nearestStation(radioFrequency);if(e.key==='ArrowRight'||e.key==='ArrowUp')i=Math.min(stations.length-1,i+1);else if(e.key==='ArrowLeft'||e.key==='ArrowDown')i=Math.max(0,i-1);else if(e.key==='Home')i=0;else if(e.key==='End')i=stations.length-1;else return;e.preventDefault();tuneRadio(stations[i].frequency)});
for(let i=0;i<=40;i++){const tick=document.createElement('i');if(i%8===0)tick.className='major';else if(i%2===0)tick.className='medium';$('analog-ticks').append(tick)}
updatePromptDial(.5);
function setWorld(world){
 if(currentWorld===world||busy)return;
 if(world==='radio'){
  currentWorld='radio';
  $('player-art').classList.remove('playing');if(moment)$('playing-state').textContent='Take your time';
  $('experience').hidden=true;$('collection').hidden=true;$('player-toolbar').hidden=true;$('radio-room').hidden=false;
  $('room').classList.remove('browsing','listening');$('room').classList.add('radio-mode');
  if($('radio-note').classList.contains('tuning'))readyStation();else updateRadioFrequency(radioFrequency);
 }else{
  currentWorld='records';clearTimeout(radioTimer);
  $('radio-room').hidden=true;$('room').classList.remove('radio-mode');
  if(selected<0){$('collection').hidden=false;$('experience').hidden=true;$('player-toolbar').hidden=true;$('room').classList.add('browsing')}
  else{$('collection').hidden=true;$('experience').hidden=false;$('player-toolbar').hidden=false;$('room').classList.add('listening')}
 }
 $('world-records').setAttribute('aria-pressed',String(world==='records'));$('world-radio').setAttribute('aria-pressed',String(world==='radio'));
 window.scrollTo({top:0,behavior:'instant'});
}
$('world-records').addEventListener('click',()=>setWorld('records'));$('world-radio').addEventListener('click',()=>setWorld('radio'));
updateRadioFrequency(radioFrequency);
