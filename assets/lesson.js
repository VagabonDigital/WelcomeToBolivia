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

function photo(url,page,caption,credit,index,label){
  const source=url===ENDING_PHOTO.url?{photoFallbackUrl:COVER.fallbackUrl,photoFallbackCaption:'Mi Teleférico · La Paz, Bolivia'}:url===COVER.url?{photoFallbackUrl:COVER.fallbackUrl,photoFallbackCaption:'Mi Teleférico · La Paz, Bolivia'}:FACTS.find(f=>f.photoUrl===url);
  const fallback=source?.photoFallbackUrl?' data-fallback-url="'+esc(source.photoFallbackUrl)+'" data-fallback-caption="'+esc(source.photoFallbackCaption||caption)+'"':'';
  const framing=source?.photoFraming?' data-photo-framing="'+esc(source.photoFraming)+'"':'';
  return '<div class="visual">'+
    '<img alt="'+esc(caption)+'" src="'+esc(url)+'" loading="eager"'+fallback+framing+'>'+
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
    '<p class="lead">Twelve extraordinary discoveries. Remarkable images. And a few questions about your part of the world.</p>'+
    '<div class="ctas">'+button('Explore Bolivia','begin')+'</div>';
  return img+panel(right);
}
function chapterLabel(n,f,which){
  return '<div class="kicker">'+String(n).padStart(2,'0')+' / '+FACTS.length+' &nbsp; · &nbsp; '+esc(which || f.tag)+'</div>';
}
function mosaic(f,print=false){
  return '<div class="culture-mosaic">'+f.themes.map(x=>'<figure class="culture-tile"><img src="'+esc(x.url)+'" data-culture-fallback="'+esc(x.fallback)+'" data-culture-fallback-alt="'+esc(x.fallbackAlt||x.alt)+'" data-culture-fallback-position="'+esc(x.fallbackPosition||x.position)+'" alt="'+esc(x.alt)+'" style="object-position:'+esc(x.position)+'" loading="eager"><figcaption>'+esc(x.alt)+'</figcaption></figure>').join('')+'</div>';
}
function cultureContent(f){
  return '<h1 class="display">The living <em>Andes.</em></h1><p class="culture-intro">'+esc(f.intro)+'</p><div class="culture-topics">'+f.themes.map(x=>'<div class="culture-topic"><h2>'+esc(x.title)+'</h2><p>'+esc(x.body)+'</p></div>').join('')+'</div><p class="culture-question">'+esc(f.question)+'</p>';
}
function culture(f){
  return '<div class="visual culture-visual">'+mosaic(f)+'<div class="photo-footer"><div class="photo-caption">'+esc(f.caption)+'</div></div></div>'+panel(cultureContent(f));
}
function bindCultureImages(root){
  root.querySelectorAll('img[data-culture-fallback]').forEach(img=>{
    const onError=()=>{if(!img.dataset.tried){img.dataset.tried='1';img.alt=img.dataset.cultureFallbackAlt;img.style.objectPosition=img.dataset.cultureFallbackPosition;img.parentElement.querySelector('figcaption').textContent=img.alt;img.src=img.dataset.cultureFallback;}else{img.hidden=true;img.parentElement.classList.add('unavailable');}};
    img.addEventListener('error',onError);
    if(img.complete&&!img.naturalWidth)onError();
  });
}
function fact(n){
  const f=FACTS[n-1],phase=phases[n-1],qIndex=questionNumbers[n-1];
  if(f.feature)return culture(f);
  const img=photo(f.photoUrl,f.photoPage,f.displayCaption||f.caption,f.credit,String(n).padStart(2,'0')+' / '+FACTS.length,f.place);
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
      '<ul class="vocab-line">'+f.words.map(w=>'<li><b>'+esc(w[0])+'</b> — '+esc(w[1])+'</li>').join('')+'</ul>'+
      '<div class="ctas">'+button('Another question','angle')+
      button('Back to story','story','text')+'</div>';
  }
  return img+panel(right);
}
const ENDING_PHOTO={url:"https://media.craiyon.com/gallery-previews/91148b1e50123e5a745b6203c69afc08f05937c8326ea801ade4f08c40173fec/de2e4268399c25e6c7b30903f7ee297b1ca7b1ffc35e3cd3fd933df3b1d59d2c-w640-clean.webp",page:"https://media.craiyon.com/gallery-previews/91148b1e50123e5a745b6203c69afc08f05937c8326ea801ade4f08c40173fec/de2e4268399c25e6c7b30903f7ee297b1ca7b1ffc35e3cd3fd933df3b1d59d2c-w640-clean.webp",caption:'Living traditions · The Andes'}; // AI-generated cultural illustration, not a documentary photograph.
function ending(){
  const img=photo(ENDING_PHOTO.url,ENDING_PHOTO.page,ENDING_PHOTO.caption,'Craiyon · AI-generated illustration','FIN / '+FACTS.length,'ONE COUNTRY, A THOUSAND STORIES');
  const right='<h1 class="display">Every country has an <em>extraordinary story.</em></h1>'+
    '<p class="prompt">'+esc(endingQuestions[closingQuestion%endingQuestions.length])+'</p>'+
    '<div class="ctas">'+button('Another question','ending-next')+
    button('Explore the stories','chapters','text')+'</div>';
  return img+panel(right);
}
function render(){
  $('screen').dataset.phase=slide===0?'intro':slide===total-1?'ending':FACTS[slide-1].feature?'culture':['clue','story','discuss'][phases[slide-1]];
  $('screen').innerHTML=slide===0?intro():slide===total-1?ending():fact(slide);
  $('progressFill').style.width=(100*(slide+1)/total)+'%';
  $('progress').setAttribute('aria-valuemax',String(total));
  $('progressCount').textContent=(slide+1)+' / '+total;
  $('progress').setAttribute('aria-valuenow',String(slide+1));
  $('progress').setAttribute('aria-valuetext',String(slide+1)+' of '+total+' slides');
  $('prev').disabled=slide===0;
  $('next').disabled=slide===total-1;
  $('next').textContent=slide===total-2?'Final thoughts':'Next story';
  bindCultureImages($('screen'));
  $('screen').querySelectorAll('.visual img:not([data-culture-fallback])').forEach(img=>{
    const handleError=()=>{
      if(img.dataset.fallbackUrl && img.dataset.fallbackAttempted!=='1'){
        img.dataset.fallbackAttempted='1';
        const text=img.dataset.fallbackCaption;
        img.alt=text;
        const caption=img.parentElement.querySelector('.photo-caption');
        if(caption)caption.textContent=text;
        delete img.dataset.photoFraming;
        img.src=img.dataset.fallbackUrl;
        return;
      }
      img.hidden=true;
      const fallback=img.parentElement.querySelector('.photo-fallback');
      if(fallback)fallback.hidden=false;
    };
    img.addEventListener('error',handleError);
    if(img.complete && !img.naturalWidth)handleError();
  });
}
function go(n){
  slide=Math.max(0,Math.min(total-1,n));
  render();
}
function setPhase(n){
  if(slide<=0||slide>=total-1||FACTS[slide-1].feature)return;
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
  $('onlyPrint').innerHTML='<div class="printpage"><img src="'+esc(COVER.url)+'" onerror="this.onerror=null;this.src=\'assets/photos/cover.jpg\'" alt=""><div class="printtext"><h2>AN UNLIKELY FIELD GUIDE</h2><h1>Welcome to Bolivia</h1><p>Twelve cultural and natural discoveries, remarkable images, and interesting questions linking Bolivia to a student’s own city, country and culture.</p><h2>TEACHING FLOW</h2><p>01 · Ask for a prediction</p><p>02 · Reveal the fascinating story</p><p>03 · Explore a question about the student’s world</p></div></div>'+
    FACTS.map((f,i)=>f.feature?'<div class="printpage culture-print">'+mosaic(f,true)+'<div class="printtext">'+cultureContent(f)+'</div></div>':'<div class="printpage"><img src="'+esc(f.photoUrl)+'" alt=""'+(f.photoFraming?' data-photo-framing="'+esc(f.photoFraming)+'"':'')+'><div class="printtext">'+
    '<h2>'+String(i+1).padStart(2,'0')+' · '+esc(f.tag)+'</h2>'+
    '<h1>'+esc(f.title)+'</h1><p class="pq">GUESS: '+esc(f.hook)+'</p>'+
    '<p>'+esc(f.story)+'</p><p>'+esc(f.extra)+'</p><h2>THINK DEEPER</h2>'+
    f.q.map(q=>'<p class="pq">• '+esc(q)+'</p>').join('')+
    '<h2>A DIFFERENT ANGLE</h2>'+f.home.map(q=>'<p class="pq">• '+esc(q)+'</p>').join('')+
    '</div></div>').join('');
  bindCultureImages($('onlyPrint'));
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
  else if((e.key===' '||e.key==='Enter')&&slide>0&&slide<total-1&&!FACTS[slide-1].feature){
    e.preventDefault();setPhase((phases[slide-1]+1)%3);
  }
});
initDialogs();
buildPrint();
render();