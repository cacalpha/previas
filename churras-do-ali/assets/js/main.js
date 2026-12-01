(function(){
  var root=document.documentElement, $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};
  var WA='5548991449715';

  /* ---------- INTRO ---------- */
  var intro=$('#intro'), started=false;
  function ready(){ if(started) return; started=true; document.body.classList.add('ready'); }
  function finish(){
    if(intro.classList.contains('out')||intro.classList.contains('gone')) return;
    try{sessionStorage.setItem('ali-intro','1')}catch(e){}
    intro.classList.add('out');
    setTimeout(ready,380);
    setTimeout(function(){intro.classList.add('gone')},1100);
  }
  if(root.classList.contains('no-intro')){ ready(); }
  else{
    if(document.fonts&&document.fonts.load){ Promise.all([document.fonts.load('700 96px "Barlow Condensed"'),document.fonts.load('600 22px "Hanken Grotesk"')]).then(play,play); } else play();
    setTimeout(play,1500);
  }
  var played=false;
  function play(){
    if(played||root.classList.contains('no-intro')) return; played=true;
    intro.classList.add('play');
    setTimeout(finish,3500);
  }
  $('#skip').addEventListener('click',finish);

  /* ---------- fio de brasa + header ---------- */
  var fio=$('#fio'), top=$('#top'), wa=$('.wa'), ticking=false;
  function onScroll(){
    var h=document.documentElement.scrollHeight-innerHeight, y=scrollY;
    fio.style.transform='scaleX('+(h>0?Math.min(1,y/h):0)+')';
    top.classList.toggle('solid',y>40);
    wa.classList.toggle('show',y>innerHeight*.7);
    ticking=false;
  }
  addEventListener('scroll',function(){ if(!ticking){ticking=true;requestAnimationFrame(onScroll)} },{passive:true});
  onScroll();

  /* ---------- reveal (corte de faca e texto) ---------- */
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:0,rootMargin:'0px 0px -8% 0px'});
  $$('[data-reveal]').forEach(function(el){io.observe(el)});

  /* ---------- passos: palco troca com o scroll ---------- */
  var steps=$$('.step'), media=$$('.stage__m'), nEl=$('#stageN');
  function setStep(i){
    steps.forEach(function(s,k){s.classList.toggle('is-on',k===i)});
    media.forEach(function(m){
      var on=+m.dataset.i===i; m.classList.toggle('is-on',on);
      if(m.tagName==='VIDEO'){ on?m.play().catch(function(){}):m.pause(); }
    });
    nEl.textContent='0'+(i+1);
  }
  var so=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting) setStep(+e.target.dataset.i); });
  },{rootMargin:'-42% 0px -42% 0px',threshold:0});
  steps.forEach(function(s){so.observe(s)});
  setStep(0);

  /* ---------- vídeos dos cards: tocam só quando visíveis ---------- */
  var vo=new IntersectionObserver(function(es){
    es.forEach(function(e){ var v=e.target; e.isIntersecting?v.play().catch(function(){}):v.pause(); });
  },{threshold:.35});
  $$('.card video').forEach(function(v){vo.observe(v)});

  /* ---------- orçamento -> WhatsApp ---------- */
  var form=$('#form'), prev=$('#preview');
  function fmtDate(v){ if(!v) return ''; var p=v.split('-'); return p[2]+'/'+p[1]+'/'+p[0]; }
  function build(){
    var f=new FormData(form), tipo=f.get('tipo'), n=(f.get('n')||'').trim(), d=fmtDate(f.get('data')), loc=(f.get('local')||'').trim(), nome=(f.get('nome')||'').trim();
    var m='Olá, Ali! '+(nome?'Sou '+nome+'. ':'')+'Quero um orçamento de churrasco para '+(tipo?'um '+tipo:'um evento');
    if(n) m+=' com '+n+' pessoas';
    if(d) m+=', no dia '+d;
    if(loc) m+=', em '+loc;
    return m+'. Pode me ajudar?';
  }
  function render(){ prev.textContent=build(); }
  form.addEventListener('input',render); render();
  form.addEventListener('submit',function(e){
    e.preventDefault();
    window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(build()),'_blank','noopener');
  });
})();
