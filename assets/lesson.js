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
  "If you could teleport to one of the places we explored today, which would you choose?",
  "What is one thing about your part of the world that sounds made up but is actually true?",
  "If Bolivia had to give you a souvenir based on one of today's stories, what would you choose?",
  "If you could take me on a mystery tour of a place you know well, where would we end up?"
];

const PHOTO_CAPTIONS=[
  'Naval personnel · Ceremonial formation',
  'Legislative Palace · Plaza Murillo, La Paz',
  'Dinosaur footprints · Cal Orck’o, Sucre',
  'Cebrita traffic educator · La Paz',
  'Titicaca water frog · Aquarium photograph',
  'Salar de Uyuni · Potosí Department',
  'Mining landscape · location unverified',
  'Cholita wrestling · El Alto, Bolivia',
  'Bolivian river dolphin · Amazon Basin',
  'Gate of the Sun · Tiwanaku',
  'Mi Teleférico · La Paz, Bolivia'
];
function photo(url,page,caption,credit,index,label){
  return '<div class="visual">'+
    '<img alt="'+esc(caption)+'" src="'+esc(url)+'" loading="eager"'+(url===COVER.url?' data-cover-trial="1"':url===FACTS[0].photoUrl?' data-navy-trial="1"':url===FACTS[1].photoUrl?' data-clock-trial="1"':url===FACTS[2].photoUrl?' data-dino-trial="1"':url===FACTS[3].photoUrl?' data-zebra-trial="1"':url===FACTS[10].photoUrl?' data-teleferico-trial="1"':url===FACTS[4].photoUrl?' data-frog-trial="1"':url===FACTS[5].photoUrl?' data-salar-trial="1"':url===FACTS[6].photoUrl?' data-potosi-trial="1"':url===FACTS[7].photoUrl?' data-cholita-trial="1"':url===FACTS[8].photoUrl?' data-dolphin-trial="1"':'')+'>'+
    '<div class="photo-fallback" hidden>Photograph unavailable</div>'+
    '<div class="photo-footer"><div class="photo-caption">'+esc(caption)+'</div></div>'+
    '</div>';
}
function panel(html){
  return '<section class="panel" aria-live="polite"><div class="panel-inner">'+html+'</div></section>';
}
function button(text,action,kind){
  return '<button class="'+(kind==='text'?'text-button':'primary')+'" data-action="'+esc(action)+'">'+text+'</button>';
}
function intro(){
  const img=photo(COVER.url,COVER.page,'Tomarapi church · Nevado Sajama, Bolivia',COVER.credit,'00 / '+FACTS.length,'AN UNLIKELY FIELD GUIDE');
  const right='<h1 class="display hero">Welcome to<br><em>Bolivia.</em></h1>'+
    '<p class="dek">A country of improbable things.</p>'+
    '<p class="lead">Eleven extraordinary stories. Real photographs. And a few questions about your part of the world.</p>'+
    '<div class="ctas">'+button('Explore Bolivia','begin')+'</div>';
  return img+panel(right);
}
function chapterLabel(n,f,which){
  return '<div class="kicker">'+String(n).padStart(2,'0')+' / '+FACTS.length+' &nbsp; · &nbsp; '+esc(which || f.tag)+'</div>';
}
function fact(n){
  const f=FACTS[n-1],phase=phases[n-1],qIndex=questionNumbers[n-1];
  const img=photo(f.photoUrl,f.photoPage,PHOTO_CAPTIONS[n-1],f.credit,String(n).padStart(2,'0')+' / '+FACTS.length,f.place);
  const meta='<div class="inline-meta">'+esc(f.place)+'<span class="sep"></span>'+esc(f.tag)+'</div>';
  let right='';
  if(phase===0){
    right='<h1 class="display">'+esc(f.title)+'</h1>'+
      '<p class="prompt">'+esc(f.hook)+'</p>'+
      '<div class="ctas">'+button('Reveal the story','reveal')+'</div>';
  }else if(phase===1){
    right='<h1 class="display">'+esc(f.title)+'</h1>'+
      '<p class="story-copy">'+esc(f.story)+'</p>'+
      '<p class="story-extra">'+esc(f.extra)+'</p>'+
      '<div class="ctas">'+button('Let’s talk about it','discuss')+
      button('Back to question','clue','text')+'</div>';
  }else{
    right='<h1 class="display">Over to <em>you.</em></h1>'+
      '<div class="discuss-block"><div class="discuss-label">Something to consider</div>'+
      '<p class="discuss-question">'+esc(f.q[qIndex%f.q.length])+'</p></div>'+
      '<div class="discuss-block"><div class="discuss-label">A different angle</div>'+
      '<p class="discuss-question">'+esc(f.home[qIndex%f.home.length])+'</p></div>'+
      '<div class="vocab-line">'+f.words.map(w=>'<b>'+esc(w[0])+'</b> — '+esc(w[1])).join(' &nbsp; · &nbsp; ')+'</div>'+
      '<div class="ctas">'+button('Another question','angle')+
      button('Back to story','story','text')+'</div>';
  }
  return img+panel(right);
}
function ending(){
  const img=photo(COVER.fallbackUrl,COVER.fallbackPage,'Mi Teleférico · La Paz, Bolivia',COVER.fallbackCredit,'FIN / '+FACTS.length,'ONE COUNTRY, A THOUSAND STORIES');
  const right='<h1 class="display">Every country has an <em>extraordinary story.</em></h1>'+
    '<p class="prompt">'+esc(endingQuestions[closingQuestion%endingQuestions.length])+'</p>'+
    '<div class="ctas">'+button('Another question','ending-next')+
    button('Explore the stories','chapters','text')+'</div>';
  return img+panel(right);
}
function render(){
  $('screen').dataset.phase=slide===0?'intro':slide===total-1?'ending':['clue','story','discuss'][phases[slide-1]];
  $('screen').innerHTML=slide===0?intro():slide===total-1?ending():fact(slide);
  $('progressFill').style.width=(100*(slide+1)/total)+'%';
  $('progress').setAttribute('aria-valuemax',String(total));
  $('progressCount').textContent=(slide+1)+' / '+total;
  $('progress').setAttribute('aria-valuenow',String(slide+1));
  $('progress').setAttribute('aria-valuetext',String(slide+1)+' of '+total+' slides');
  $('prev').disabled=slide===0;
  $('next').disabled=slide===total-1;
  $('next').textContent=slide===total-2?'Final thoughts':'Next story';
  $('screen').querySelectorAll('.visual img').forEach(img=>{
    img.addEventListener('error',()=>{
      if(img.dataset.coverTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=COVER.fallbackUrl;
        const caption=img.parentElement.querySelector('.photo-caption');
        if(caption)caption.textContent='Mi Teleférico · La Paz, Bolivia';
        return;
      }
      if(img.dataset.navyTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[0].photoFallbackUrl;
        const caption=img.parentElement.querySelector('.photo-caption');
        if(caption)caption.textContent='Bolivian Navy · Lake Titicaca';
        return;
      }
      if(img.dataset.clockTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[1].photoFallbackUrl;
        img.alt='Backwards clock · La Paz';
        const caption=img.parentElement.querySelector('.photo-caption');
        if(caption)caption.textContent='Backwards clock · La Paz';
        return;
      }
      if(img.dataset.dinoTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[2].photoFallbackUrl;
        return;
      }
      if(img.dataset.zebraTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[3].photoFallbackUrl;
        return;
      }
      if(img.dataset.telefericoTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[10].photoFallbackUrl;
        return;
      }
      if(img.dataset.frogTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[4].photoFallbackUrl;
        return;
      }
      if(img.dataset.salarTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[5].photoFallbackUrl;
        return;
      }
      if(img.dataset.potosiTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[6].photoFallbackUrl;
        img.alt='Cerro Rico · Potosí';
        const caption=img.parentElement.querySelector('.photo-caption');
        if(caption)caption.textContent='Cerro Rico · Potosí';
        return;
      }
      if(img.dataset.cholitaTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[7].photoFallbackUrl;
        return;
      }
      if(img.dataset.dolphinTrial==='1' && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        img.src=FACTS[8].photoFallbackUrl;
        return;
      }
      img.hidden=true;
      const fallback=img.parentElement.querySelector('.photo-fallback');
      if(fallback)fallback.hidden=false;
    });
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
    '<button data-slide="'+(total-1)+'"><span class="no">'+String(total-1).padStart(2,'0')+'</span> Your extraordinary story</button>';
  document.querySelectorAll('.drawer').forEach(dialog=>{
    dialog.addEventListener('click',e=>{
      if(e.target===dialog||e.target.closest('[data-close]'))closeDialog(dialog.id);
      const jump=e.target.closest('[data-slide]');
      if(jump){go(Number(jump.dataset.slide));closeDialog(dialog.id)}
    });
  });
}
function buildPrint(){
  $('onlyPrint').innerHTML='<div class="printpage"><img src="'+esc(COVER.url)+'" onerror="this.onerror=null;this.src=\'assets/photos/cover.jpg\'" alt=""><div class="printtext"><h2>AN UNLIKELY FIELD GUIDE</h2><h1>Welcome to Bolivia</h1><p>Eleven surprising true stories, real photographs, and interesting questions linking Bolivia to a student’s own city, country and culture.</p><h2>TEACHING FLOW</h2><p>01 · Ask for a prediction</p><p>02 · Reveal the fascinating story</p><p>03 · Explore a question about the student’s world</p></div></div>'+
    FACTS.map((f,i)=>'<div class="printpage"><img src="'+esc(f.photoUrl)+'" alt=""><div class="printtext">'+
    '<h2>'+String(i+1).padStart(2,'0')+' · '+esc(f.tag)+'</h2>'+
    '<h1>'+esc(f.title)+'</h1><p class="pq">GUESS: '+esc(f.hook)+'</p>'+
    '<p>'+esc(f.story)+'</p><p>'+esc(f.extra)+'</p><h2>THINK DEEPER</h2>'+
    f.q.map(q=>'<p class="pq">• '+esc(q)+'</p>').join('')+
    '<h2>A DIFFERENT ANGLE</h2>'+f.home.map(q=>'<p class="pq">• '+esc(q)+'</p>').join('')+
    '</div></div>').join('');
}
$('screen').addEventListener('click',e=>{
  const btn=e.target.closest('[data-action]');
  if(btn)action(btn.dataset.action);
});
$('prev').addEventListener('click',()=>go(slide-1));
$('next').addEventListener('click',()=>go(slide+1));
$('indexBtn').addEventListener('click',()=>openDialog('indexDialog'));
$('printBtn').addEventListener('click',()=>{closeDialog('indexDialog');window.print()});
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