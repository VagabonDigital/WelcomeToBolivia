/* Welcome to Bolivia — editorial interactive lesson. All facts live in facts.js. */
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const total=FACTS.length+2;
const phaseNames=['clue','story','discuss'];
let slide=0;
const phases=Array(FACTS.length).fill(0);
const questionNumbers=Array(FACTS.length).fill(0);
let closingQuestion=0;
const endingQuestions=[
  'What is one extraordinary place in your country that every visitor should see?',
  'What do foreigners often misunderstand about your city or country?',
  'Which local tradition would completely surprise someone from Bolivia?',
  'If your country had its own Truth Trap, what would the first question be?'
];

function photo(url,page,caption,credit,index,label){
  return '<div class="visual">'+
    '<img alt="'+esc(caption)+'" src="'+esc(url)+'" loading="eager">'+
    '<div class="photo-fallback" hidden>Photograph unavailable<br><a style="color:white;font:14px DM Sans,Arial,sans-serif" href="'+esc(page)+'" target="_blank" rel="noopener noreferrer">Open original photo ↗</a></div>'+
    '<span class="photo-kicker">'+esc(label || 'FIELD NOTES / BOLIVIA')+'</span>'+
    '<span class="photo-number">'+esc(index)+'</span>'+
    '<div class="photo-footer"><div class="photo-caption">'+esc(caption)+'<br><span style="opacity:.7;font-size:10px">'+esc(credit)+'</span></div>'+
    '<a class="photo-link" href="'+esc(page)+'" target="_blank" rel="noopener noreferrer" aria-label="Open photograph and licence">Photo source ↗</a></div>'+
    '</div>';
}
function panel(html){
  return '<section class="panel" aria-live="polite"><div class="panel-inner">'+html+'</div></section>';
}
function button(text,action,kind){
  return '<button class="'+(kind==='text'?'text-button':'primary')+'" data-action="'+esc(action)+'">'+text+'</button>';
}
function intro(){
  const img=photo(COVER.url,COVER.page,'Mi Teleférico over La Paz','Parallelepiped09 · CC0','00 / 10','AN UNLIKELY FIELD GUIDE');
  const right='<div class="kicker">THE UNOFFICIAL INTRODUCTION</div>'+
    '<h1 class="display hero">Welcome<br>to <em>Bolivia.</em></h1>'+
    '<p class="dek">A country of improbable things.</p>'+
    '<p class="lead">A navy without an ocean. Dinosaurs on a cliff. Zebras directing traffic. And that’s barely the beginning.</p>'+
    '<div class="rule"></div><div class="micro">10 REAL STORIES &nbsp; / &nbsp; 11 REAL PHOTOGRAPHS &nbsp; / &nbsp; ENDLESS CONVERSATIONS</div>'+
    '<div class="ctas">'+button('Begin the journey <span aria-hidden="true">↗</span>','begin')+button('Explore the chapters →','chapters','text')+'</div>';
  return img+panel(right);
}
function chapterLabel(n,f,which){
  return '<div class="kicker">'+String(n).padStart(2,'0')+' / 10 &nbsp; · &nbsp; '+esc(which || f.tag)+'</div>';
}
function fact(n){
  const f=FACTS[n-1],phase=phases[n-1],qIndex=questionNumbers[n-1];
  const img=photo(f.photoUrl,f.photoPage,f.caption,f.credit,String(n).padStart(2,'0')+' / 10',f.place);
  const meta='<div class="inline-meta">'+esc(f.place)+'<span class="sep"></span>'+esc(f.tag)+'</div>';
  let right='';
  if(phase===0){
    right=chapterLabel(n,f,'THE DISCOVERY')+meta+
      '<h1 class="display">'+esc(f.title)+'</h1>'+
      '<div class="rule"></div><p class="prompt">'+esc(f.hook)+'</p>'+
      '<p class="tease">'+esc(f.tease)+'</p>'+
      '<div class="ctas">'+button('Reveal the story <span aria-hidden="true">↗</span>','reveal')+'</div>'+
      '<div class="phase-note">01 / GUESS FIRST · THERE ARE NO WRONG ANSWERS</div>';
  }else if(phase===1){
    right=chapterLabel(n,f,'THE REVEAL')+
      '<h1 class="display">'+esc(f.title)+'</h1>'+
      '<p class="story-copy">'+esc(f.story)+'</p>'+
      '<div class="rule"></div><p class="story-extra">'+esc(f.extra)+'</p>'+
      '<div class="ctas">'+button('Let’s talk about it <span aria-hidden="true">↗</span>','discuss')+
      button('← Back to the question','clue','text')+'</div>';
  }else{
    right=chapterLabel(n,f,'YOUR TURN')+
      '<h1 class="display">The <em>conversation.</em></h1>'+
      '<div class="discuss-block"><div class="discuss-label">LOOK A LITTLE DEEPER</div>'+
      '<p class="discuss-question">'+esc(f.q[qIndex%f.q.length])+'</p></div>'+
      '<div class="discuss-block"><div class="discuss-label">BACK TO YOUR COUNTRY / CITY</div>'+
      '<p class="discuss-question">'+esc(f.home[qIndex%f.home.length])+'</p></div>'+
      '<div class="vocab-line"><b>Words to keep</b> &nbsp; '+f.words.map(w=>'<b>'+esc(w[0])+'</b> — '+esc(w[1])).join(' &nbsp; · &nbsp; ')+'</div>'+
      '<div class="ctas">'+button('Another angle <span aria-hidden="true">↻</span>','angle')+
      button('← The story','story','text')+'</div>';
  }
  return img+panel(right);
}
function ending(){
  const img=photo(COVER.url,COVER.page,'Cable cars above the mountains of La Paz','Parallelepiped09 · CC0','FIN / 10','ONE COUNTRY, A THOUSAND STORIES');
  const right='<div class="kicker">NOW IT’S YOUR TURN</div>'+
    '<h1 class="display">Every country has an <em>extraordinary story.</em></h1>'+
    '<p class="dek">What’s yours?</p>'+
    '<div class="rule"></div>'+
    '<div class="discuss-label">A QUESTION FOR YOU</div>'+
    '<p class="prompt">'+esc(endingQuestions[closingQuestion%endingQuestions.length])+'</p>'+
    '<div class="ctas">'+button('Another question ↻','ending-next')+
    button('Revisit the stories →','chapters','text')+'</div>'+
    '<div class="phase-note">END OF THE JOURNEY / THE CONVERSATION CONTINUES</div>';
  return img+panel(right);
}
function render(){
  $('screen').innerHTML=slide===0?intro():slide===total-1?ending():fact(slide);
  $('pageCount').textContent=String(slide+1).padStart(2,'0')+' / '+String(total).padStart(2,'0');
  $('pageLabel').textContent=slide===0?'INTRODUCTION':slide===total-1?'THE FINALE':'STORY '+String(slide).padStart(2,'0')+' OF '+FACTS.length;
  $('progressFill').style.width=(100*(slide+1)/total)+'%';
  $('progressLabel').textContent=String(Math.round(100*(slide+1)/total))+'%';
  $('prev').disabled=slide===0;
  $('next').disabled=slide===total-1;
  $('next').textContent=slide===total-2?'Final thoughts →':'Next story →';
  $('screen').querySelectorAll('.visual img').forEach(img=>{
    img.addEventListener('error',()=>{
      img.hidden=true;
      const fallback=img.parentElement.querySelector('.photo-fallback');
      if(fallback)fallback.hidden=false;
    },{once:true});
  });
}
function go(n){
  slide=Math.max(0,Math.min(total-1,n));
  render();
}
function setPhase(n){
  if(slide<=0||slide>=total-1)return;
  phases[slide-1]=Math.max(0,Math.min(2,n));
  render();
}
function action(key){
  switch(key){
    case 'begin':go(1);break;
    case 'chapters':openDialog('indexDialog');break;
    case 'reveal':setPhase(1);break;
    case 'clue':setPhase(0);break;
    case 'story':setPhase(1);break;
    case 'discuss':setPhase(2);break;
    case 'angle':questionNumbers[slide-1]++;render();break;
    case 'ending-next':closingQuestion++;render();break;
  }
}
function openDialog(id){$(id).classList.add('open');$(id).querySelector('.modal-close').focus()}
function closeDialog(id){$(id).classList.remove('open')}
function initDialogs(){
  $('chaptersList').innerHTML=
    '<button data-slide="0"><span class="no">00</span> Welcome to Bolivia</button>'+
    FACTS.map((f,i)=>'<button data-slide="'+(i+1)+'"><span class="no">'+String(i+1).padStart(2,'0')+'</span>'+esc(f.title)+'</button>').join('')+
    '<button data-slide="'+(total-1)+'"><span class="no">11</span> Your extraordinary story</button>';
  $('creditsList').innerHTML=
    '<div class="credit-row"><b>Cover:</b> Mi Teleférico — Parallelepiped09 · CC0. <a target="_blank" rel="noopener noreferrer" href="'+esc(COVER.page)+'">Original & licence ↗</a></div>'+
    FACTS.map((f,i)=>'<div class="credit-row"><b>'+String(i+1).padStart(2,'0')+'. '+esc(f.title)+':</b> '+esc(f.credit)+'. <a target="_blank" rel="noopener noreferrer" href="'+esc(f.photoPage)+'">Original & licence ↗</a></div>').join('');
  document.querySelectorAll('.drawer').forEach(dialog=>{
    dialog.addEventListener('click',e=>{
      if(e.target===dialog||e.target.closest('[data-close]'))closeDialog(dialog.id);
      const jump=e.target.closest('[data-slide]');
      if(jump){go(Number(jump.dataset.slide));closeDialog(dialog.id)}
    });
  });
}
function buildPrint(){
  $('onlyPrint').innerHTML='<div class="printpage"><img src="'+esc(COVER.url)+'" alt=""><div class="printtext"><h2>AN UNLIKELY FIELD GUIDE</h2><h1>Welcome to Bolivia</h1><p>Ten surprising true stories, real photographs, and interesting questions linking Bolivia to a student’s own city, country and culture.</p><h2>TEACHING FLOW</h2><p>01 · Ask for a prediction</p><p>02 · Reveal the fascinating story</p><p>03 · Explore a question about the student’s world</p></div></div>'+
    FACTS.map((f,i)=>'<div class="printpage"><img src="'+esc(f.photoUrl)+'" alt=""><div class="printtext">'+
    '<h2>'+String(i+1).padStart(2,'0')+' · '+esc(f.tag)+'</h2>'+
    '<h1>'+esc(f.title)+'</h1><p class="pq">GUESS: '+esc(f.hook)+'</p>'+
    '<p>'+esc(f.story)+'</p><p>'+esc(f.extra)+'</p><h2>THINK DEEPER</h2>'+
    f.q.map(q=>'<p class="pq">• '+esc(q)+'</p>').join('')+
    '<h2>BACK TO YOUR COUNTRY</h2>'+f.home.map(q=>'<p class="pq">• '+esc(q)+'</p>').join('')+
    '<p><small>Photo: '+esc(f.credit)+' · '+esc(f.photoPage)+'</small></p></div></div>').join('');
}
$('screen').addEventListener('click',e=>{
  const btn=e.target.closest('[data-action]');
  if(btn)action(btn.dataset.action);
});
$('prev').addEventListener('click',()=>go(slide-1));
$('next').addEventListener('click',()=>go(slide+1));
$('indexBtn').addEventListener('click',()=>openDialog('indexDialog'));
$('creditsBtn').addEventListener('click',()=>openDialog('creditDialog'));
$('printBtn').addEventListener('click',()=>window.print());
$('fullBtn').addEventListener('click',()=>{
  if(document.fullscreenElement)document.exitFullscreen();
  else document.documentElement.requestFullscreen?.();
});
document.addEventListener('keydown',e=>{
  const dialog=document.querySelector('.drawer.open');
  if(dialog){if(e.key==='Escape')closeDialog(dialog.id);return}
  if(e.target.closest('button,a'))return;
  if(e.key==='ArrowRight'||e.key==='PageDown')go(slide+1);
  else if(e.key==='ArrowLeft'||e.key==='PageUp')go(slide-1);
  else if((e.key===' '||e.key==='Enter')&&slide>0&&slide<total-1){
    e.preventDefault();setPhase((phases[slide-1]+1)%3);
  }
});
initDialogs();
buildPrint();
render();