(()=>{
const W=[['banana','ばなな','food'],['kyuuri','きゅうり','food'],['ringo','りんご','food'],['tomato','とまと','food'],['kabocha','かぼちゃ','food'],
['inu','いぬ','animal'],['usagi','うさぎ','animal'],['neko','ねこ','animal'],['zou','ぞう','animal'],['uma','うま','animal']];
const KIND={food:'たべもの',animal:'どうぶつ'};
const NUM=['いち','に','さん','よん','ご'];
const COLORS=[['あか','#ff3b30'],['あお','#1e6fff'],['きいろ','#ffd60a'],['みどり','#34c759'],['オレンジ','#ff9500'],['むらさき','#a63fdc']];
const $=s=>document.querySelector(s);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const N=5;
let snd=true,music=true,ac=null,game='a',round=0,order=[],lock=false,screen='menu';
const USE_SYNTH_FALLBACK=true; // 録音ファイルが無いときに、端末の読み上げ声で代わりに読むか(falseで無音)
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
function tone(fs,d=.12,type='sine',vol=.12){
  if(!snd)return;
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();
    fs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;
      const t=ac.currentTime+i*d;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+d+.12);
      o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.15);});}catch(e){}
}
const yes=()=>tone([660,880,1175],.1,'triangle');
const no=()=>tone([330,262],.14,'sine',.08);
const tick=()=>tone([880],.05,'square',.04);
/* ---- 声(録音ファイル voice/○○.mp3)。無いときは読み上げ声で代用 ---- */
const clips={};let vtoken=0,playing=null;
function loadClip(id){
  if(clips[id])return clips[id];
  return clips[id]=new Promise(res=>{
    let a;try{a=new Audio('voice/'+id+'.mp3');}catch(e){res(null);return;}
    let fin=false;const done=ok=>{if(fin)return;fin=true;if(!ok)delete clips[id];res(ok?a:null);};
    a.preload='auto';
    a.addEventListener('canplaythrough',()=>done(true),{once:true});
    a.addEventListener('error',()=>done(false),{once:true});
    setTimeout(()=>done(false),4000);
    try{a.load();}catch(e){done(false);}
  });
}
function stopVoice(){
  vtoken++;
  if(playing){try{playing.pause();}catch(e){}playing=null;}
  if('speechSynthesis' in window)try{speechSynthesis.cancel();}catch(e){}
}
async function speak(ids,text){
  if(!snd)return;
  stopVoice();const tok=vtoken;
  const list=await Promise.all(ids.map(loadClip));
  if(tok!==vtoken)return;
  if(list.some(x=>!x)){ if(USE_SYNTH_FALLBACK)say(text); return; }
  duck(true);
  for(const a of list){
    if(tok!==vtoken)return;
    await new Promise(res=>{playing=a;a.currentTime=0;a.onended=res;a.onerror=res;const p=a.play();if(p&&p.catch)p.catch(res);});
  }
  if(tok===vtoken){playing=null;duck(false);}
}
/* ---- BGM ---- */
let bgm=null,bgmTimer=null,duckOn=false;
const BGMV=.4;
function bgmEl(){if(bgm)return bgm;try{bgm=new Audio('bgm.mp3');bgm.loop=true;bgm.volume=0;}catch(e){bgm=null;}return bgm;}
function fade(to,ms,after){
  const b=bgmEl();if(!b)return;clearInterval(bgmTimer);
  const from=b.volume,steps=Math.max(1,ms/40);let i=0;
  bgmTimer=setInterval(()=>{i++;b.volume=Math.max(0,Math.min(1,from+(to-from)*i/steps));if(i>=steps){clearInterval(bgmTimer);if(after)after();}},40);
}
function duck(on){duckOn=on;if(bgm&&!bgm.paused)fade(on?BGMV*.3:BGMV,200);}
function bgmPlay(){
  if(!music||!snd)return;const b=bgmEl();if(!b)return;
  const p=b.play();if(p&&p.catch)p.catch(()=>{});fade(duckOn?BGMV*.3:BGMV,600);
}
function bgmStop(){if(!bgm)return;fade(0,500,()=>{try{bgm.pause();}catch(e){}});}
document.addEventListener('visibilitychange',()=>{if(!bgm)return;if(document.hidden){try{bgm.pause();}catch(e){}}else if(screen!=='menu')bgmPlay();});
function say(t){
  if(!snd||!('speechSynthesis' in window))return;
  try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.8;u.pitch=1.15;speechSynthesis.speak(u);}catch(e){}
}
function burst(target,n=14){
  if(reduce)return;
  const r=target.getBoundingClientRect(),cx=r.left+r.width/2+scrollX,cy=r.top+r.height/2+scrollY;
  const cols=['#ff5a5a','#ffb300','#34c759','#2f9bff','#a63fdc'];
  for(let i=0;i<n;i++){
    const s=el('span','spark','★');s.setAttribute('aria-hidden','true');
    const a=Math.random()*Math.PI*2,d=70+Math.random()*90;
    s.style.cssText=`left:${cx}px;top:${cy}px;color:${cols[i%5]};--dx:${Math.cos(a)*d}px;--dy:${Math.sin(a)*d-30}px;font-size:${20+Math.random()*20}px`;
    document.body.appendChild(s);setTimeout(()=>s.remove(),1000);
  }
}
function confetti(){
  if(reduce)return;
  const box=$('#confetti');box.innerHTML='';
  for(let i=0;i<46;i++){
    const c=el('i');c.style.cssText=`left:${Math.random()*100}%;background:hsl(${Math.random()*360} 90% 60%);animation-duration:${2+Math.random()*2}s;animation-delay:${Math.random()*.8}s;--r:${(Math.random()*720-360)|0}deg;--w:${6+Math.random()*8}px`;
    box.appendChild(c);
  }
  setTimeout(()=>box.innerHTML='',4800);
}
function ripple(e){
  if(reduce)return;const b=e.target.closest('button');if(!b)return;
  const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*1.6;
  const d=el('span','rip');d.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;
  b.appendChild(d);setTimeout(()=>d.remove(),600);
}
document.addEventListener('pointerdown',ripple);
function show(id){
  screen=id;
  ['menu','play','done'].forEach(x=>{const s=$('#'+x);s.hidden=x!==id;if(x===id){s.classList.remove('scr');void s.offsetWidth;s.classList.add('scr');}});
  if(id==='menu')window.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
}
function stars(){
  const box=$('#stars');box.innerHTML='';
  for(let i=0;i<N;i++){const s=el('span',i<round?'on':'off',i<round?'★':'☆');if(i===round-1)s.classList.add('new');box.appendChild(s);}
}
function wiggle(t){t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake');}
function right(target,ids,text){
  lock=true;yes();burst(target);target.classList.add('hop','glow');round++;stars();
  const m=$('#msg');m.textContent='せいかい!';m.classList.remove('bump');void m.offsetWidth;m.classList.add('bump');
  speak(ids,text);setTimeout(next,1700);
}
function wrong(target){
  no();wiggle(target);target.classList.add('miss');
  const m=$('#msg');m.textContent='もういちど やってみよう';m.classList.remove('bump');void m.offsetWidth;m.classList.add('bump');
  setTimeout(()=>speak(['p-mouichido'],'もういちど やってみよう'),350);
}
const pickOthers=(w,n,key=x=>x[0])=>shuffle(W.filter(x=>key(x)!==key(w))).slice(0,n);
const CID={'あか':'c-aka','あお':'c-ao','きいろ':'c-kiiro','みどり':'c-midori','オレンジ':'c-orange','むらさき':'c-murasaki'};
const LID={'ば':'l-ba','き':'l-ki','り':'l-ri','と':'l-to','か':'l-ka','い':'l-i','う':'l-u','ね':'l-ne','ぞ':'l-zo'};
const GAMES={
 a:{seq:()=>shuffle(W).slice(0,N),make(w,st){
   $('#q').textContent='これは どっち?';
   const c=el('div','card big pop',`<img src="img/${w[0]}.png" alt="${w[1]}">`);
   const row=el('div','choices');
   [['food','ringo','tabemono'],['animal','inu','doubutsu']].forEach(([k,im,pid])=>{
     const b=el('button','choice',`<img src="img/${im}.png" alt=""><b>${KIND[k]}</b>`);b.type='button';
     b.onclick=()=>{if(lock)return;k===w[2]?right(c,[w[0],'p-'+pid],w[1]+'! '+KIND[k]):wrong(c);};row.appendChild(b);});
   st.append(c,row);speak(['p-dochira'],'これは どっち?');}},
 b:{seq:()=>shuffle(W).slice(0,N),make(w,st){
   $('#q').innerHTML=`<span>${w[1]}</span> は どれかな?`;
   const row=el('div','choices three');
   shuffle([w,...pickOthers(w,2)]).forEach((x,i)=>{
     const b=el('button','card pop',`<img src="img/${x[0]}.png" alt="${x[1]}">`);b.type='button';b.style.animationDelay=i*90+'ms';
     b.onclick=()=>{if(lock)return;x[0]===w[0]?right(b,[w[0]],w[1]+'!'):wrong(b);};row.appendChild(b);});
   const rep=el('button','speak','もういちど きく');rep.type='button';rep.onclick=()=>speak([w[0],'p-dore'],w[1]+' は どれかな?');
   st.append(row,rep);speak([w[0],'p-dore'],w[1]+' は どれかな?');}},
 c:{seq:()=>shuffle([1,2,3,4,5]).map(n=>[n,W[Math.floor(Math.random()*W.length)]]),make([n,w],st){
   $('#q').textContent='いくつ あるかな?';
   const items=el('div','items');
   for(let i=0;i<n;i++){
     const it=el('button','it pop',`<img src="img/t-${w[0]}.png" alt="${w[1]}">`);it.type='button';it.style.animationDelay=i*120+'ms';
     it.onclick=()=>{it.classList.remove('boing');void it.offsetWidth;it.classList.add('boing');tick();speak(['n-'+(i+1)],NUM[i]);};items.appendChild(it);}
   const row=el('div','choices three');
   const opts=shuffle([n,...shuffle([1,2,3,4,5].filter(x=>x!==n)).slice(0,2)]);
   opts.forEach(v=>{const b=el('button','num',String(v));b.type='button';b.setAttribute('aria-label',v+'こ');
     b.onclick=()=>{if(lock)return;v===n?right(b,['n-'+n],NUM[n-1]+'!'):wrong(b);};row.appendChild(b);});
   st.append(items,row);$('#msg').textContent='えを タップして かぞえてみよう';speak(['p-ikutsu'],'いくつ あるかな?');}},
 d:{seq:()=>shuffle(COLORS).slice(0,N),make(w,st){
   $('#q').innerHTML=`<span>${w[0]}</span> は どれかな?`;
   const row=el('div','choices three');
   shuffle([w,...shuffle(COLORS.filter(x=>x[0]!==w[0])).slice(0,2)]).forEach((x,i)=>{
     const b=el('button','swatch pop');b.type='button';b.style.background=x[1];b.style.animationDelay=i*90+'ms';b.dataset.name=x[0];b.setAttribute('aria-label','いろ');
     b.onclick=()=>{if(lock)return;x[0]===w[0]?right(b,[CID[w[0]]],w[0]+'!'):wrong(b);};row.appendChild(b);});
   const rep=el('button','speak','もういちど きく');rep.type='button';rep.onclick=()=>speak([CID[w[0]],'p-dore'],w[0]+' は どれかな?');
   st.append(row,rep);speak([CID[w[0]],'p-dore'],w[0]+' は どれかな?');}},
 e:{seq:()=>shuffle(W).slice(0,N),make(w,st){
   $('#q').textContent='かげは だれかな?';
   const c=el('div','card big pop shadow',`<img class="sil" src="img/t-${w[0]}.png" alt="かげ" data-ans="${w[1]}">`);
   const row=el('div','choices three');
   shuffle([w,...pickOthers(w,2)]).forEach((x,i)=>{
     const b=el('button','card pop',`<img src="img/${x[0]}.png" alt="${x[1]}">`);b.type='button';b.style.animationDelay=(i*90+200)+'ms';
     b.onclick=()=>{if(lock)return;if(x[0]===w[0]){c.classList.add('reveal');right(b,[w[0]],w[1]+'!');}else wrong(b);};row.appendChild(b);});
   st.append(c,row);speak(['p-kage'],'かげは だれかな?');}},
 f:{seq:()=>shuffle(W).slice(0,N),make(w,st){
   const first=w[1][0];
   $('#q').innerHTML=`<span>${w[1]}</span> の はじめの もじは?`;
   const c=el('div','card big pop',`<img src="img/${w[0]}.png" alt="${w[1]}">`);
   const letters=[...new Set(W.map(x=>x[1][0]))].filter(x=>x!==first);
   const row=el('div','choices three');
   shuffle([first,...shuffle(letters).slice(0,2)]).forEach((l,i)=>{
     const b=el('button','letter pop',l);b.type='button';b.style.animationDelay=(i*90+150)+'ms';
     b.onclick=()=>{if(lock)return;l===first?right(b,[LID[first],w[0]],first+'! '+w[1]):wrong(b);};row.appendChild(b);});
   st.append(c,row);speak([w[0],'p-hajime'],w[1]+' の はじめの もじは?');}},
};
function start(g){game=g;round=0;lock=false;order=GAMES[g].seq();show('play');stars();bgmPlay();next();}
function next(){
  lock=false;$('#msg').textContent='';
  if(round>=N){finish();return;}
  const st=$('#stage');st.innerHTML='';GAMES[game].make(order[round],st);
}
function finish(){
  show('done');tone([523,659,784,1047],.13,'triangle');speak(['p-yoku'],'よくできました!');
  const m=$('.medal');burst(m,22);setTimeout(()=>burst(m,22),400);confetti();$('#dtitle').focus();
}
document.querySelectorAll('[data-game]').forEach(b=>b.onclick=()=>start(b.dataset.game));
$('#back').onclick=()=>{stopVoice();bgmStop();show('menu');};
$('#again').onclick=()=>start(game);
$('#tomenu').onclick=()=>{stopVoice();bgmStop();show('menu');};
$('#snd').onclick=e=>{snd=!snd;e.currentTarget.setAttribute('aria-pressed',snd);e.currentTarget.textContent='おと: '+(snd?'ON':'OFF');if(!snd){stopVoice();if(bgm){try{bgm.pause();}catch(x){}}}else if(screen!=='menu')bgmPlay();};
$('#bgmBtn').onclick=e=>{music=!music;e.currentTarget.setAttribute('aria-pressed',music);e.currentTarget.textContent='おんがく: '+(music?'ON':'OFF');if(!music){if(bgm){try{bgm.pause();}catch(x){}}}else if(screen!=='menu')bgmPlay();};
})();
