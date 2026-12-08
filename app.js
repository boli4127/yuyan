/* 双语通 · 学习部分：路线、单词卡、练习、文章、语法、发音、游戏、词库 */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuffle(a).slice(0,n);
const U=YY.units;
const ALL=[];U.forEach((u,ui)=>u.words.forEach(w=>{w.uid=u.id;w.ui=ui;ALL.push(w)}));
const XW=YY.extraWords||[];const ALLX=ALL.concat(XW);
const BYK={};ALLX.forEach(w=>BYK[w.k]=w);
const LN={en:'英语',ru:'俄语'};

/* ---------- 文本处理 ---------- */
const plain=s=>String(s).replace(/́/g,'');
const norm=s=>plain(s).toLowerCase().replace(/ё/g,'е').replace(/[’‘`]/g,"'").replace(/[.,!?;:«»"“”—–()…¿¡]/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim();
const alts=s=>String(s).split(' / ').map(x=>x.replace(/\s*\(.*?\)\s*/g,' ').trim()).filter(Boolean);
const first=s=>alts(s)[0];
const forSpeech=s=>plain(String(s).replace(/\s*\(.*?\)\s*/g,' ').replace(/ \/ /g,', ').replace(/…/g,'').replace(/·/g,','));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* ---------- 进度（保存在本机，并由 admin.js 同步到服务器） ---------- */
const DEF={v:1,xp:0,days:{},streak:{last:'',n:0},units:{},seen:{},srs:{},mist:{},stat:{n:0,ok:0},set:{lang:'both',rate:1,free:false}};
let P;
function load(){try{P=JSON.parse(localStorage.getItem('yy-p'))||{}}catch(e){P={}}
 P=Object.assign(JSON.parse(JSON.stringify(DEF)),P);P.set=Object.assign({},DEF.set,P.set||{});}
function save(){try{localStorage.setItem('yy-p',JSON.stringify(P))}catch(e){}head()}
load();
function addXp(n){P.xp+=n;const d=today();P.days[d]=(P.days[d]||0)+n;
 if(P.streak.last!==d){const y=new Date();y.setDate(y.getDate()-1);const ys=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
  P.streak.n=P.streak.last===ys?P.streak.n+1:1;P.streak.last=d}
 save()}
function streakNow(){const d=today();const y=new Date();y.setDate(y.getDate()-1);const ys=y.toISOString().slice(0,10);return (P.streak.last===d||P.streak.last===ys||P.streak.last===y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0'))?P.streak.n:0}
function head(){if(!$('sXp'))return;$('sXp').textContent=P.xp;$('sStreak').textContent=streakNow();$('sWords').textContent=Object.keys(P.seen).length}
const SRS_DAYS=[0,1,2,4,8,16,32,64];
function srsMark(k,lang,ok){const id=k+'|'+lang;const s=P.srs[id]||[0,0];let b=s[0];
 if(ok){b=Math.min(b+1,SRS_DAYS.length-1);if(P.mist[id]){P.mist[id]--;if(P.mist[id]<=0)delete P.mist[id]}}
 else{b=0;P.mist[id]=(P.mist[id]||0)+1}
 P.srs[id]=[b,Date.now()+SRS_DAYS[b]*864e5];P.stat.n++;if(ok)P.stat.ok++;if(window.YYfx)YYfx[ok?'ok':'no']()}
function unitDone(u){return ((P.units[u.id]||{}).t||0)>=70}
function unlocked(i){if(i===0||P.set.free||window.YY_ADMIN)return true;return unitDone(U[i-1])}
window.YYP={get:()=>P,set:o=>{P=Object.assign(JSON.parse(JSON.stringify(DEF)),o||{});P.set=Object.assign({},DEF.set,P.set||{});save()},reload:()=>{load();head();route(cur)},head};

/* ---------- 语音（朗读） ---------- */
let VOICES=[];
function loadVoices(){VOICES=speechSynthesis?speechSynthesis.getVoices():[]}
if(window.speechSynthesis){loadVoices();speechSynthesis.onvoiceschanged=loadVoices}
function voiceFor(lang){
 const pref=lang==='ru'?['Milena','Yuri','Katya','Google русский','Russian']:['Samantha','Google US English','Ava','Allison','Alex','Daniel','Karen'];
 const vs=VOICES.filter(v=>v.lang&&v.lang.toLowerCase().startsWith(lang));
 for(const p of pref){const v=vs.find(x=>x.name.includes(p));if(v)return v}
 return vs.find(v=>/en-us|ru-ru/i.test(v.lang))||vs[0]||null}
function hasVoice(lang){loadVoices();return !!voiceFor(lang)}
let curBtn=null;
function speak(text,lang,slow,btn){
 const SS=window.speechSynthesis;
 if(!SS){toast('这个浏览器不支持朗读');return Promise.resolve()}
 if(!VOICES.length)loadVoices();
 if(curBtn)curBtn.classList.remove('playing');
 const busy=SS.speaking||SS.pending;
 try{SS.resume()}catch(e){}
 if(busy)SS.cancel();
 return new Promise(res=>{
  let finished=false;const done=()=>{if(finished)return;finished=true;if(btn)btn.classList.remove('playing');res()};
  const say=(useVoice)=>{
   const u=new SpeechSynthesisUtterance(forSpeech(text));window._yyU=u;
   u.lang=lang==='ru'?'ru-RU':'en-US';const v=useVoice?voiceFor(lang):null;if(v)u.voice=v;
   u.rate=(slow?0.55:0.92)*(P.set.rate||1);u.volume=1;
   u.onend=done;
   u.onerror=e=>{const er=e&&e.error;if(useVoice&&v&&er!=='interrupted'&&er!=='canceled'){say(false)}else done()};
   SS.speak(u);
   if(lang==='ru'&&!v&&useVoice&&VOICES.length&&!speak.warned){speak.warned=1;toast('您的设备可能没有俄语语音。iPad：设置 → 辅助功能 → 朗读内容 → 声音 → 俄语，下载一个声音（例如 Milena）。',7000)}
  };
  if(btn){curBtn=btn;btn.classList.add('playing')}
  if(busy)setTimeout(()=>say(true),120);else say(true);
  setTimeout(done,4000+String(text).length*(slow?220:130));
 })}
/* iPad：第一次触摸时“解锁”朗读功能 */
(function(){let ok=false;const unlock=e=>{if(ok||!window.speechSynthesis)return;ok=true;if(e&&e.target&&e.target.closest&&e.target.closest('[data-say]'))return;try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(e){}};
 document.addEventListener('touchend',unlock,{capture:true});document.addEventListener('click',unlock,{capture:true})})();
function spk(text,lang,slow){return `<button class="spk ${lang}${slow?' slow':''}" data-say="${esc(text)}" data-lang="${lang}" ${slow?'data-slow="1"':''} aria-label="朗读">${slow?'🐢慢':'🔊'}</button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b){e.preventDefault();e.stopPropagation();speak(b.dataset.say,b.dataset.lang,!!b.dataset.slow,b)}},true);

/* ---------- 语音识别（跟读） ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function listen(lang){return new Promise((res,rej)=>{if(!SR)return rej('no');const r=new SR();r.lang=lang==='ru'?'ru-RU':'en-US';r.interimResults=false;r.maxAlternatives=3;
 let done=false;r.onresult=e=>{done=true;res([...e.results[0]].map(x=>x.transcript))};r.onerror=e=>{if(!done)rej(e.error||'err')};r.onend=()=>{if(!done)rej('nothing')};r.start();setTimeout(()=>{try{r.stop()}catch(e){}},6000)})}
function lev(a,b){const m=a.length,n=b.length;if(!m||!n)return Math.max(m,n);const d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
function sim(a,b){a=norm(a);b=norm(b);if(!a&&!b)return 1;return 1-lev(a,b)/Math.max(a.length,b.length)}
function micBtn(text,lang){return SR?`<button class="chip" data-mic="${esc(text)}" data-lang="${lang}">🎤 跟读${lang==='ru'?'俄语':'英语'}</button>`:''}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-mic]');if(!b)return;e.preventDefault();
 const target=b.dataset.mic,lang=b.dataset.lang;const orig=b.textContent;b.textContent='🎙️ 请说…';b.disabled=true;
 try{const said=await listen(lang);let best=0,bs='';alts(target).forEach(t=>said.forEach(s=>{const v=sim(s,t);if(v>best){best=v;bs=s}}));
  const sc=Math.round(best*100);b.textContent=(sc>=85?'🌟 ':sc>=60?'👍 ':'🔁 ')+sc+'分';toast(`识别到：“${bs}”　得分 ${sc}${sc>=85?'，太棒了！':sc>=60?'，不错，再听一遍原音。':'，再试一次，先听慢速朗读。'}`,4500);if(sc>=60)addXp(1)}
 catch(err){b.textContent=orig;toast(err==='not-allowed'?'请允许网站使用麦克风':'没有听清，请再试一次')}
 b.disabled=false;setTimeout(()=>{b.textContent=orig},6000)},true);

/* ---------- 提示条和弹窗 ---------- */
function toast(t,ms){let d=$('toast');if(!d){d=document.createElement('div');d.id='toast';d.style.cssText='position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:90;background:#1f2937;color:#fff;padding:10px 16px;border-radius:14px;max-width:92vw;font-size:15px;box-shadow:0 8px 24px rgba(0,0,0,.25)';document.body.appendChild(d)}
 d.textContent=t;d.hidden=false;clearTimeout(d._t);d._t=setTimeout(()=>d.hidden=true,ms||2500)}
function modal(html){const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box"><button class="close" aria-label="关闭">✕</button>${html}</div>`;
 document.body.appendChild(m);document.body.style.overflow='hidden';const close=()=>{m.remove();document.body.style.overflow=''};
 m.onclick=e=>{if(e.target===m||e.target.closest('.close'))close()};return {el:m.querySelector('.box'),close}}
window.YYUI={toast,modal,esc};

/* ---------- 单词卡 ---------- */
function videoLinks(w){const en=first(w.en),ru=plain(first(w.ru));
 return `<div class="vid"><span class="mute">🎬 视频讲解：</span>
<a href="https://youglish.com/pronounce/${encodeURIComponent(en)}/english" target="_blank" rel="noopener">真人说英语</a>
<a href="https://youglish.com/pronounce/${encodeURIComponent(ru)}/russian" target="_blank" rel="noopener">真人说俄语</a>
<a href="https://search.bilibili.com/all?keyword=${encodeURIComponent(ru+' 俄语 发音')}" target="_blank" rel="noopener">B站</a>
<a href="https://www.youtube.com/results?search_query=${encodeURIComponent(ru+' pronunciation')}" target="_blank" rel="noopener">YouTube</a></div>`}
function langRow(w,l){const t=w[l];return `<div class="lang ${l}"><span class="tag ${l}">${l==='en'?'EN':'RU'}</span><div class="x"><div class="w">${esc(t)}</div><div class="p">${l==='en'?esc(w.ipa||''):esc(w.tr||'')}</div></div>${spk(t,l)}${spk(t,l,1)}</div>`}
function wordCard(w){const order=P.set.lang==='ru'?['ru','en']:['en','ru'];
 return `<div class="wc"><div class="zh">${esc(w.zh)}</div>${order.map(l=>langRow(w,l)).join('')}
<div class="row" style="margin-top:4px">${micBtn(first(w.en),'en')}${micBtn(first(w.ru),'ru')}</div>
${w.py?`<div class="sec"><b class="h">读音</b>${esc(w.py)}</div>`:''}
<div class="sec"><b class="h">真正含义</b>${w.m}</div>
${w.u?`<div class="sec"><b class="h">怎么用</b>${w.u}</div>`:''}
${w.w?`<div class="sec"><b class="h">什么场合</b>${w.w}</div>`:''}
${w.n?`<div class="sec n"><b class="h">英俄对比 · 注意</b>${w.n}</div>`:''}
${(w.ex||[]).length?`<div class="sec"><b class="h">例句</b></div>${w.ex.map(e=>`<div class="ex"><div class="l">${spk(e[0],'en')}<span>${esc(e[0])}</span></div><div class="l">${spk(e[1],'ru')}<span>${esc(e[1])}</span></div><div class="mute small">${esc(e[2])}</div></div>`).join('')}`:''}
${videoLinks(w)}</div>`}
function showWord(k){const w=BYK[k];if(!w)return;P.seen[k]=P.seen[k]||1;save();
 modal(`<div class="mute small" style="margin-top:8px">第${w.ui+1}单元 · ${esc(U[w.ui].zh)}</div>${wordCard(w)}`)}
window.YYshowWord=showWord;

/* ---------- 文章高亮 ---------- */
const FORMS={en:{},ru:{}};let MAXN=1;
ALLX.forEach(w=>{['en','ru'].forEach(l=>{const list=alts(w[l]).concat((l==='en'?w.ef:w.rf)||[]);list.forEach(f=>{const n=norm(f);if(!n)return;if(!FORMS[l][n])FORMS[l][n]=w.k;MAXN=Math.max(MAXN,n.split(' ').length)})})});
['i','a','no','you'].forEach(x=>{if(FORMS.en[x]==='i'&&x!=='i')delete FORMS.en[x]});
function highlight(text,l){
 const parts=String(text).split(/(\s+)/);const toks=[];parts.forEach(p=>{if(/^\s+$/.test(p)||!p)toks.push({s:p,sp:1});else toks.push({s:p})});
 const words=toks.map((t,i)=>t.sp?null:i).filter(i=>i!==null);let out=[],skip=new Set();
 const res=toks.map(t=>t.s);const mark={};
 for(let wi=0;wi<words.length;wi++){if(skip.has(wi))continue;
  for(let n=Math.min(MAXN,words.length-wi);n>=1;n--){const seg=words.slice(wi,wi+n).map(i=>toks[i].s).join(' ');const key=norm(seg);
   if(key&&FORMS[l][key]&&!(l==='en'&&n===1&&['i','a'].includes(key))){mark[wi]={n,k:FORMS[l][key]};for(let j=1;j<n;j++)skip.add(wi+j);break}}}
 let html='';let i=0;
 while(i<toks.length){const wi=words.indexOf(i);if(wi>=0&&mark[wi]){const m=mark[wi];const end=words[wi+m.n-1];
   const seg=toks.slice(i,end+1).map(t=>t.s).join('');const mt=seg.match(/^([«"“(—–-]*)(.*?)([.,!?;:»"”)…]*)$/s);
   html+=esc(mt[1])+`<span class="hl" data-w="${m.k}">${esc(mt[2])}</span>`+esc(mt[3]);i=end+1}
  else{html+=esc(toks[i].s);i++}}
 return html}
document.addEventListener('click',e=>{const h=e.target.closest('.hl[data-w]');if(h){e.preventDefault();showWord(h.dataset.w)}});

/* ---------- 练习引擎（类似 Duolingo） ---------- */
function tgtLang(){return P.set.lang==='both'?(Math.random()<.5?'en':'ru'):P.set.lang}
function distract(w,l,field,n){const pool=shuffle(ALL.filter(x=>x.k!==w.k&&norm(x[field])!==norm(w[field])));const near=pool.filter(x=>x.uid===w.uid);return shuffle(near.concat(pool)).filter((x,i,a)=>a.findIndex(y=>norm(y[field])===norm(x[field]))===i).slice(0,n)}
function makeQ(w,type,l){l=l||tgtLang();return {w,type,l}}
function sentQ(s,l){return {s,type:'order',l:l||tgtLang()}}
function genLesson(words,sents,n,types){const qs=[];types=types||['pick','rev','listen','type','match'];
 const ws=shuffle(words);let i=0;
 while(qs.length<n&&ws.length){const t=types[qs.length%types.length];
  if(t==='match'){if(ws.length>=4)qs.push({type:'match',ws:pick(words,Math.min(5,words.length)),l:tgtLang()});continue}
  if(t==='order'){if(sents&&sents.length)qs.push(sentQ(sents[qs.length%sents.length]));else qs.push(makeQ(ws[i++%ws.length],'pick'));continue}
  qs.push(makeQ(ws[i++%ws.length],t))}
 return shuffle(qs)}
const KB=['йцукенгшщзхъ','фывапролджэ','ячсмитьбюё'];
function runEx(box,qs,opt){
 opt=opt||{};let idx=0,right=0,total=qs.length,firstTry={},queue=qs.slice(),answered=0;
 const totalQ=qs.length;
 function bar(){return `<div class="ex-top"><button class="xbtn" id="exQuit" aria-label="退出">✕</button><div class="bar"><i style="width:${Math.round(answered/totalQ*100)}%"></i></div><b>${answered}/${totalQ}</b></div>`}
 function next(){
  if(!queue.length)return finish();
  const q=queue.shift();idx++;
  box.innerHTML=bar()+'<div id="qArea"></div><div style="height:140px"></div>';
  $('exQuit').onclick=()=>{if(confirm('确定退出练习吗？本次进度不保存。'))opt.onQuit?opt.onQuit():null};
  const A=$('qArea');
  if(q.type==='match')return doMatch(A,q);
  if(q.type==='order')return doOrder(A,q);
  const w=q.w,l=q.l,word=first(w[l]);
  let check;
  if(q.type==='pick'){
   const ops=shuffle([w].concat(distract(w,l,'zh',3)));
   A.innerHTML=`<div class="q-t">这个${LN[l]}是什么意思？</div><div class="q-big">${spk(w[l],l)}<span>${esc(w[l])}</span></div><div class="opts">${ops.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o.zh)}</button>`).join('')}</div>`;
   setTimeout(()=>speak(w[l],l),250);
   let sel=-1;A.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{A.querySelectorAll('.opt').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.i;ready(true)});
   check=()=>{const ok=ops[sel]===w;A.querySelectorAll('.opt').forEach((b,i)=>{if(ops[i]===w)b.classList.add('right');else if(i===sel)b.classList.add('wrong')});return ok};
  }else if(q.type==='rev'||q.type==='listen'){
   const ops=shuffle([w].concat(distract(w,l,l,3)));
   A.innerHTML=q.type==='rev'?`<div class="q-t">用${LN[l]}怎么说？</div><div class="q-big">“${esc(w.zh)}”</div>`:`<div class="q-t">听一听，选出你听到的${LN[l]}</div><div class="q-big"><button class="btn ${l}" id="pl1">🔊 再听一次</button><button class="btn" id="pl2">🐢 慢速</button></div>`;
   A.innerHTML+=`<div class="opts">${ops.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o[l])}</button>`).join('')}</div>`;
   if(q.type==='listen'){setTimeout(()=>speak(w[l],l),250);$('pl1').onclick=()=>speak(w[l],l);$('pl2').onclick=()=>speak(w[l],l,1)}
   let sel=-1;A.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{A.querySelectorAll('.opt').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.i;speak(ops[sel][l],l);ready(true)});
   check=()=>{const ok=ops[sel]===w;A.querySelectorAll('.opt').forEach((b,i)=>{if(ops[i]===w)b.classList.add('right');else if(i===sel)b.classList.add('wrong')});return ok};
  }else if(q.type==='type'){
   A.innerHTML=`<div class="q-t">听写：用${LN[l]}写出来</div><div class="q-big">${spk(w[l],l)}${spk(w[l],l,1)}<span style="font-size:22px">“${esc(w.zh)}”</span></div>
<input class="inp" id="tIn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" lang="${l}" placeholder="${l==='ru'?'用俄文字母输入…':'Type in English…'}">
${l==='ru'?`<div class="kb" id="kb">${KB.map(r=>`<div>${[...r].map(c=>`<button data-k="${c}">${c}</button>`).join('')}</div>`).join('')}<div><button class="wide" data-k=" ">空格</button><button class="wide" data-k="⌫">⌫ 删除</button></div></div>`:''}`;
   setTimeout(()=>speak(w[l],l),250);
   const inp=$('tIn');inp.oninput=()=>ready(!!inp.value.trim());
   inp.onkeydown=e=>{if(e.key==='Enter'&&inp.value.trim()){e.preventDefault();doCheck()}};
   if(l!=='ru'||!('ontouchstart' in window))setTimeout(()=>inp.focus(),300);
   const kb=$('kb');if(kb)kb.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;inp.value=k==='⌫'?inp.value.slice(0,-1):inp.value+k;ready(!!inp.value.trim())};
   check=()=>{const v=norm(inp.value);return alts(w[l]).some(a=>norm(a)===v)};
  }
  let fbEl=null;
  function ready(on){let f=$('fbar');if(!f){f=document.createElement('div');f.className='fb';f.id='fbar';f.innerHTML='<div class="in"><button class="btn main wide" id="chk">检查</button></div>';document.body.appendChild(f);$('chk').onclick=doCheck}$('chk').disabled=!on}
  ready(false);
  function doCheck(){if(!check)return;const ok=check();answered+=ok?1:0;
   const key=w.k+q.type+l;if(!(key in firstTry))firstTry[key]=ok;
   srsMark(w.k,l,ok);if(ok){right++;addXp(1)}else{queue.push(q)}
   if(!ok)answered+=0;
   const f=$('fbar');f.className='fb '+(ok?'ok':'no');
   f.innerHTML=`<div class="in"><h3>${ok?pickPraise():'正确答案：'}</h3>${ok?`<p>${esc(w[l])} = ${esc(w.zh)}</p>`:`<p><b>${esc(w[l])}</b> = ${esc(w.zh)}　<span class="mute small">这题稍后会再出现</span></p>`}<div class="row" style="flex-wrap:nowrap">${spk(w[l],l)}<button class="chip" id="seeW">看讲解</button><button class="btn ${ok?'main':'ru'} wide" id="goN" style="flex:1">继续</button></div></div>`;
   speak(w[l],l);$('seeW').onclick=()=>showWord(w.k);$('goN').onclick=()=>{f.remove();next()};
   if(!ok)answered=answered;
   if(ok&&opt.onOk)opt.onOk(q)}
 }
 function pickPraise(){return pick(['太棒了！','正确！','好极了！','对啦！','Отли́чно! 太好了！','Great! 很好！'],1)[0]}
 function doMatch(A,q){
  const ws=q.ws,l=q.l;const L=shuffle(ws),R=shuffle(ws);let selL=null,selR=null,left=ws.length,err=0;
  A.innerHTML=`<div class="q-t">配对：${LN[l]} ↔ 中文</div><div class="pairs">${L.map((w,i)=>`<button class="opt" data-s="L" data-k="${w.k}" style="grid-column:1;grid-row:${i+1}">${esc(first(w[l]))}</button>`).join('')}${R.map((w,i)=>`<button class="opt" data-s="R" data-k="${w.k}" style="grid-column:2;grid-row:${i+1}">${esc(w.zh)}</button>`).join('')}</div>`;
  A.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
   if(b.dataset.s==='L'){A.querySelectorAll('[data-s=L]').forEach(x=>x.classList.remove('sel'));selL=b;speak(first(BYK[b.dataset.k][l]),l)}else{A.querySelectorAll('[data-s=R]').forEach(x=>x.classList.remove('sel'));selR=b}
   b.classList.add('sel');
   if(selL&&selR){const a=selL,c=selR;selL=selR=null;
    if(a.dataset.k===c.dataset.k){a.classList.add('right');c.classList.add('right');srsMark(a.dataset.k,l,true);setTimeout(()=>{a.classList.add('gone');c.classList.add('gone')},350);left--;
     if(!left){right++;answered++;addXp(2);firstTry['m'+idx]=!err;setTimeout(()=>{const f=document.createElement('div');f.className='fb ok';f.id='fbar';f.innerHTML=`<div class="in"><h3>${err?'完成！':'全部配对正确！'}</h3><button class="btn main wide" id="goN">继续</button></div>`;document.body.appendChild(f);$('goN').onclick=()=>{f.remove();next()}},450)}}
    else{err++;a.classList.add('wrong');c.classList.add('wrong');srsMark(a.dataset.k,l,false);setTimeout(()=>{a.classList.remove('wrong','sel');c.classList.remove('wrong','sel')},500)}}})}
 function doOrder(A,q){
  const s=q.s,l=q.l,txt=l==='en'?s[0]:s[1];const toks=plain(txt).split(/\s+/).filter(Boolean);
  const bank=shuffle(toks.map((t,i)=>({t,i})));const ans=[];
  A.innerHTML=`<div class="q-t">把句子翻译成${LN[l]}</div><div class="q-big" style="font-size:22px">“${esc(s[2])}”</div><div class="tiles ans" id="ans"></div><div class="tiles" id="bank">${bank.map((b,j)=>`<button class="tile" data-j="${j}">${esc(b.t)}</button>`).join('')}</div>`;
  const draw=()=>{$('ans').innerHTML=ans.map((j,p)=>`<button class="tile" data-p="${p}">${esc(bank[j].t)}</button>`).join('');
   $('bank').querySelectorAll('.tile').forEach(b=>b.classList.toggle('used',ans.includes(+b.dataset.j)));
   $('ans').querySelectorAll('.tile').forEach(b=>b.onclick=()=>{ans.splice(+b.dataset.p,1);draw()});readyO(ans.length===toks.length)};
  $('bank').querySelectorAll('.tile').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;if(ans.includes(j))return;ans.push(j);speak(bank[j].t,l);draw()});
  function readyO(on){let f=$('fbar');if(!f){f=document.createElement('div');f.className='fb';f.id='fbar';f.innerHTML='<div class="in"><button class="btn main wide" id="chk">检查</button></div>';document.body.appendChild(f);$('chk').onclick=chk}$('chk').disabled=!on}
  readyO(false);
  function chk(){const got=norm(ans.map(j=>bank[j].t).join(' '));const ok=got===norm(txt);if(!(('o'+txt) in firstTry))firstTry['o'+txt]=ok;if(ok){right++;answered++;addXp(2)}else queue.push(q);
   const f=$('fbar');f.className='fb '+(ok?'ok':'no');
   f.innerHTML=`<div class="in"><h3>${ok?pickPraise():'正确答案：'}</h3><p><b>${esc(txt)}</b><br><span class="mute small">${esc(s[2])}${s[3]?' · '+esc(s[3]):''}</span></p><div class="row" style="flex-wrap:nowrap">${spk(txt,l)}<button class="btn ${ok?'main':'ru'} wide" id="goN" style="flex:1">继续</button></div></div>`;
   speak(txt,l);$('goN').onclick=()=>{f.remove();next()}}}
 function finish(){const f=$('fbar');if(f)f.remove();
  const firsts=Object.values(firstTry);const sc=firsts.length?Math.round(firsts.filter(Boolean).length/firsts.length*100):100;
  addXp(opt.bonus||10);if(window.YYfx){YYfx.win();if(sc>=80)YYfx.confetti()}
  box.innerHTML=`<div class="done-box"><div class="big">${sc>=90?'🏆':sc>=70?'🎉':'💪'}</div><h2>${opt.doneTitle||'练习完成！'}</h2><div class="sc">${sc}%</div><p class="mute">第一次就答对的比例 · 获得 ⚡${(opt.bonus||10)} 经验</p><button class="btn main wide" id="exDone">继续</button></div>`;
  $('exDone').onclick=()=>opt.onDone&&opt.onDone(sc)}
 next();
}
window.YYrunEx=runEx;

/* ---------- 页面路由 ---------- */
let cur='path';
function route(t,arg){cur=t;const f=$('fbar');if(f)f.remove();if(window.speechSynthesis)speechSynthesis.cancel();
 document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
 const M=$('main');M.innerHTML='';window.scrollTo(0,0);
 const V=Object.assign({path:vPath,unit:vUnit,pron:vPron,game:vGames,art:vArts,gram:vGram,dict:vDict,cog:vCog,set:vSet,adm:()=>window.YYadmin&&YYadmin(M)},window.YYviews||{});(V[t]||vPath)(M,arg);if(window.YYafter)YYafter(t,M,arg)}
window.YYroute=route;
document.addEventListener('click',e=>{const b=e.target.closest('#tabs button');if(b)route(b.dataset.t)});

/* ---------- 学习路线 ---------- */
const STEPS=[['w','📘','学单词'],['p','🏋️','练习'],['s','💬','句子'],['g','📐','语法'],['a','📖','文章'],['t','🏆','单元测验']];
function vPath(M){
 const done=U.filter(unitDone).length;const dToday=P.days[today()]||0;const goal=30;
 M.innerHTML=`<div class="card hero"><svg class="ring" viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="#e5e7eb" stroke-width="10"/><circle cx="40" cy="40" r="34" fill="none" stroke="#2e8f8c" stroke-width="10" stroke-linecap="round" stroke-dasharray="213.6" stroke-dashoffset="${213.6*(1-Math.min(1,dToday/goal))}" transform="rotate(-90 40 40)"/><text x="40" y="46" text-anchor="middle" font-size="18" font-weight="900" fill="#1d2b45">${Math.min(dToday,999)}</text></svg>
<div><b style="font-size:19px">今日目标：${dToday}/${goal} ⚡</b><div class="mute small">已完成 ${done}/${U.length} 个单元 · 已学 ${Object.keys(P.seen).length}/${ALL.length} 个词 · 正确率 ${P.stat.n?Math.round(P.stat.ok/P.stat.n*100)+'%':'—'}</div>
<div class="row" style="margin-top:8px"><span class="seg" id="langSeg">${[['en','只学英语'],['both','英俄同学'],['ru','只学俄语']].map(([k,t])=>`<button data-l="${k}" class="${P.set.lang===k?'on':''}">${t}</button>`).join('')}</span></div></div></div>
${Object.keys(P.mist).length?`<div class="card row" style="justify-content:space-between"><span>📕 错题本里有 <b>${Object.keys(P.mist).length}</b> 个词需要复习</span><button class="btn" id="goMist">去复习</button></div>`:''}
<div class="path">${U.map((u,i)=>{const lk=!unlocked(i);const st=P.units[u.id]||{};
  return `<div class="unit-h ${lk?'lock':''}"><div><small>第 ${i+1} 单元 ${lk?'🔒':''}</small><b>${u.icon} ${esc(u.zh)}</b><small>${esc(u.en)} · ${esc(u.ru)}</small></div>${st.t!=null?`<span class="tag g" style="font-size:14px">测验 ${st.t}%</span>`:''}</div>
<div class="nodes">${STEPS.map(([k,ic,nm],j)=>{const d=k==='t'?(st.t||0)>=70:!!st[k];const isCur=!lk&&!d&&STEPS.slice(0,j).every(([kk])=>kk==='t'?(st.t||0)>=70:!!st[kk]);
   const off=[0,-60,-90,-60,0,60][j]*(i%2?-1:1);
   return `<button class="node ${lk?'lock':d?'done':''} ${isCur?'cur':''}" style="transform:translateX(${off}px)" data-u="${i}" data-s="${k}">${d?'✓':ic}<span class="lb">${nm}</span></button>`}).join('')}</div>`}).join('')}</div>`;
 M.querySelectorAll('#langSeg button').forEach(b=>b.onclick=()=>{P.set.lang=b.dataset.l;save();vPath(M)});
 const gm=$('goMist');if(gm)gm.onclick=()=>{route('game');setTimeout(()=>startGame('mist'),50)};
 M.querySelectorAll('.node').forEach(b=>b.onclick=()=>{const i=+b.dataset.u;if(!unlocked(i))return toast('先完成上一单元的测验（≥70%）才能解锁。也可以在「设置」里打开“自由模式”。',4000);route('unit',{i,s:b.dataset.s})});
 const c=M.querySelector('.node.cur');if(c)setTimeout(()=>c.scrollIntoView({block:'center',behavior:'smooth'}),100)}
function markStep(u,k,v){P.units[u.id]=P.units[u.id]||{};P.units[u.id][k]=v===undefined?1:v;save()}

/* ---------- 单元学习 ---------- */
function vUnit(M,a){const u=U[a.i];const s=a.s;
 const back=`<button class="chip" id="uBack">← 返回路线</button>`;
 const head=`<div class="row" style="justify-content:space-between">${back}<span class="mute small">第${a.i+1}单元 · ${esc(u.zh)}</span></div>`;
 const goBack=()=>route('path');
 const nextStep=()=>{const j=STEPS.findIndex(x=>x[0]===s);if(j<STEPS.length-1)route('unit',{i:a.i,s:STEPS[j+1][0]});else route('path')};
 if(s==='w'){let j=0;const draw=()=>{const w=u.words[j];P.seen[w.k]=P.seen[w.k]||1;save();
   M.innerHTML=head+`<h2 style="margin-top:10px">${u.icon} 学单词 <span class="mute small">${j+1}/${u.words.length}</span></h2><p class="mute small" style="margin:0">${esc(u.goal)}</p><div class="bar" style="margin:10px 0"><i style="width:${(j+1)/u.words.length*100}%"></i></div>${wordCard(w)}
<div class="nav2"><button class="btn" id="wPrev" ${j?'':'disabled'}>← 上一个</button><button class="btn main" id="wNext">${j<u.words.length-1?'下一个 →':'学完了，去练习 ✓'}</button></div>`;
   $('uBack').onclick=goBack;$('wPrev').onclick=()=>{j--;draw()};$('wNext').onclick=()=>{if(j<u.words.length-1){j++;draw();window.scrollTo(0,0)}else{markStep(u,'w');addXp(5);nextStep()}};
   setTimeout(()=>speak(w[P.set.lang==='ru'?'ru':'en'],P.set.lang==='ru'?'ru':'en'),300)};draw();return}
 if(s==='p'){M.innerHTML='<div id="exBox"></div>';runEx($('exBox'),genLesson(u.words,u.sents,12),{onQuit:goBack,onDone:()=>{markStep(u,'p');nextStep()},doneTitle:'练习完成！'});return}
 if(s==='s'){M.innerHTML=head+`<h2 style="margin-top:10px">💬 重点句子</h2><p class="mute small">先听、跟读，然后做句子拼装练习。</p>${u.sents.map(x=>`<div class="wc"><div class="zh" style="font-size:18px">${esc(x[2])}</div><div class="lang en"><span class="tag en">EN</span><div class="x"><div class="w" style="font-size:19px">${esc(x[0])}</div></div>${spk(x[0],'en')}${spk(x[0],'en',1)}</div><div class="lang ru"><span class="tag ru">RU</span><div class="x"><div class="w" style="font-size:19px">${highlight(x[1],'ru')}</div></div>${spk(x[1],'ru')}${spk(x[1],'ru',1)}</div><div class="row">${micBtn(x[0],'en')}${micBtn(x[1],'ru')}</div>${x[3]?`<div class="sec n"><b class="h">注意</b>${esc(x[3])}</div>`:''}</div>`).join('')}<button class="btn main wide" id="sGo">开始句子练习 →</button>`;
  $('uBack').onclick=goBack;$('sGo').onclick=()=>{M.innerHTML='<div id="exBox"></div>';runEx($('exBox'),shuffle(u.sents.map(x=>sentQ(x)).concat(u.sents.slice(0,3).map(x=>sentQ(x)))),{onQuit:goBack,onDone:()=>{markStep(u,'s');nextStep()},doneTitle:'句子练习完成！'})};return}
 if(s==='g'){M.innerHTML=head+`<div class="card" style="margin-top:10px"><h2>📐 ${esc(u.gram.t)}</h2><div class="gram">${u.gram.html}</div></div><button class="btn main wide" id="gOk">我看懂了 ✓</button>`;
  addSpeakToTables(M);$('uBack').onclick=goBack;$('gOk').onclick=()=>{markStep(u,'g');addXp(5);nextStep()};return}
 if(s==='a'){M.innerHTML=head+'<div id="artBox"></div>';article($('artBox'),u,()=>{markStep(u,'a');addXp(5);nextStep()});$('uBack').onclick=goBack;return}
 if(s==='t'){M.innerHTML=head+`<div class="card" style="margin-top:10px;text-align:center"><div style="font-size:50px">🏆</div><h2>第${a.i+1}单元测验</h2><p>15 道题，单词 + 听力 + 拼写 + 句子。第一次答对率 ≥ 70% 就能解锁下一单元。</p><p class="mute small">学习语言：${P.set.lang==='both'?'英俄混合':LN[P.set.lang]}（可在路线页顶部切换）</p><button class="btn main wide" id="tGo">开始测验</button></div>`;
  $('uBack').onclick=goBack;$('tGo').onclick=()=>{M.innerHTML='<div id="exBox"></div>';runEx($('exBox'),genLesson(u.words,u.sents,15,['pick','listen','type','rev','order','type','pick']),{bonus:20,onQuit:goBack,doneTitle:'测验完成！',onDone:sc=>{const best=Math.max(sc,(P.units[u.id]||{}).t||0);markStep(u,'t',best);
   if(sc>=70){toast(a.i<U.length-1?'🎉 下一单元已解锁！':'🎉 你完成了全部单元！');route('path')}else{toast('还差一点！复习一下再试（需要 ≥70%）',3500);route('unit',{i:a.i,s:'t'})}}})};return}
}
function addSpeakToTables(root){root.querySelectorAll('.gram td').forEach(td=>{const t=td.textContent.trim();if(!t||t.length>60)return;
 const cyr=/[а-яё]/i.test(t),lat=/^[A-Za-z][A-Za-z '’,.!?-]*$/.test(t)&&!/[一-鿿]/.test(t);
 if(cyr&&!/[一-鿿]/.test(t)){td.insertAdjacentHTML('beforeend',' '+spk(t.replace(/[（(].*$/,''),'ru').replace('class="spk','style="width:30px;height:30px;font-size:13px;vertical-align:middle" class="spk'))}
 else if(lat&&t.length>1){td.insertAdjacentHTML('beforeend',' '+spk(t,'en').replace('class="spk','style="width:30px;height:30px;font-size:13px;vertical-align:middle" class="spk'))}})}

/* ---------- 文章阅读器 ---------- */
function article(box,u,onDone){let mode=P.set.lang==='ru'?'ru':P.set.lang==='en'?'en':'both',showZh=false,playing=false;
 function draw(){box.innerHTML=`<div class="card" style="margin-top:10px"><h2>📖 ${esc(u.art.t)}</h2><p class="mute small" style="margin:0 0 8px">黄色的词是学过的单词，点一下看详细讲解。每句话都可以单独朗读。</p>
<div class="row"><span class="seg" id="aMode">${[['en','英语'],['both','双语'],['ru','俄语']].map(([k,t])=>`<button data-m="${k}" class="${mode===k?'on':''}">${t}</button>`).join('')}</span><button class="chip ${showZh?'on':''}" id="aZh">中文翻译+讲解</button><button class="chip" id="aPlay">${playing?'⏹ 停止':'▶️ 全文朗读'}</button></div>
<div id="aLines">${u.art.lines.map((x,i)=>`<div class="art-line" data-i="${i}">${mode!=='ru'?`<div class="t">${spk(x[0],'en')}<span class="s">${highlight(x[0],'en')}</span></div>`:''}${mode!=='en'?`<div class="t">${spk(x[1],'ru')}<span class="s">${highlight(x[1],'ru')}</span></div>`:''}
<div class="zh" ${showZh?'':'hidden'}>${esc(x[2])}</div>${x[3]?`<div class="note" ${showZh?'':'hidden'}>💡 ${esc(x[3])}</div>`:''}<div class="zh-btn" ${showZh?'hidden':''}><button class="chip" data-show="${i}" style="font-size:13px;min-height:30px;padding:2px 10px">看翻译</button></div></div>`).join('')}</div></div>
${onDone?'<button class="btn main wide" id="aDone">读完了 ✓</button>':''}`;
  box.querySelectorAll('#aMode button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;draw()});
  $('aZh').onclick=()=>{showZh=!showZh;draw()};
  box.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{const L=b.closest('.art-line');L.querySelectorAll('.zh,.note').forEach(e=>e.hidden=false);b.parentNode.hidden=true});
  $('aPlay').onclick=async()=>{if(playing){playing=false;speechSynthesis.cancel();draw();return}playing=true;draw();
   for(let i=0;i<u.art.lines.length&&playing;i++){const L=box.querySelector(`.art-line[data-i="${i}"]`);L.classList.add('reading');L.scrollIntoView({block:'center',behavior:'smooth'});
    const x=u.art.lines[i];if(mode!=='ru')await speak(x[0],'en');if(!playing)break;if(mode!=='en')await speak(x[1],'ru');L.classList.remove('reading');await new Promise(r=>setTimeout(r,300))}
   playing=false;const b=$('aPlay');if(b)b.textContent='▶️ 全文朗读'};
  const d=$('aDone');if(d)d.onclick=()=>{playing=false;if(window.speechSynthesis)speechSynthesis.cancel();onDone()}}
 draw()}
function vArts(M){M.innerHTML=`<h2>📖 文章</h2><p class="mute">每篇文章都用到了该单元学过的单词和句子，英语、俄语、中文三语对照。</p>${U.map((u,i)=>`<button class="dl card" style="width:100%;text-align:left;margin:8px 0" data-i="${i}"><span style="font-size:30px">${u.icon}</span><div class="c"><b>${esc(u.art.t)}</b><small>第${i+1}单元 · ${esc(u.zh)} ${unlocked(i)?'':'🔒'}</small></div><span>›</span></button>`).join('')}`;
 M.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!unlocked(i))return toast('这个单元还没解锁');M.innerHTML='<button class="chip" id="aBack">← 文章列表</button><div id="artBox"></div>';$('aBack').onclick=()=>vArts(M);article($('artBox'),U[i],null)})}

/* ---------- 语法 ---------- */
function vGram(M){M.innerHTML=`<h2>📐 语法</h2><p class="mute">每一课都把英语和俄语放在一起对比，用中文讲清楚。</p>${U.map((u,i)=>`<details class="card"><summary style="cursor:pointer;font-weight:900;font-size:17px">${u.icon} 第${i+1}课：${esc(u.gram.t)}</summary><div class="gram" style="margin-top:10px">${u.gram.html}</div></details>`).join('')}
<details class="card"><summary style="cursor:pointer;font-weight:900;font-size:17px">🔤 补充：俄语的“格”是什么？</summary><div class="gram" style="margin-top:10px">
<p>俄语名词会根据在句子里的作用改变词尾，这叫“格”，一共 6 个。英语只在代词里还保留一点（I / me / my）。先记住最常用的用法就够了：</p>
<table><tr><th>格</th><th>回答</th><th>常见用法</th><th>例子（Москва́ 莫斯科）</th></tr>
<tr><td>主格</td><td>谁？什么？</td><td>主语</td><td>Москва́ — большо́й го́род.</td></tr>
<tr><td>属格</td><td>谁的？没有什么？</td><td>из, у, нет, 数字5+</td><td>Я из Москвы́.</td></tr>
<tr><td>与格</td><td>给谁？</td><td>мне нра́вится, звони́ть кому́</td><td>Я звоню́ ма́ме.</td></tr>
<tr><td>宾格</td><td>谁？什么？（宾语）</td><td>动作对象、去哪 в/на</td><td>Я е́ду в Москву́.</td></tr>
<tr><td>工具格</td><td>用什么？和谁？</td><td>с（和）、付款方式</td><td>ко́фе с молоко́м, ка́ртой</td></tr>
<tr><td>前置格</td><td>在哪里？关于什么？</td><td>в, на（在）、о（关于）</td><td>Я живу́ в Москве́.</td></tr></table></div></details>`;
 addSpeakToTables(M)}

/* ---------- 发音 ---------- */
function vPron(M){
 const yt=q=>`https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`,bl=q=>`https://search.bilibili.com/all?keyword=${encodeURIComponent(q)}`;
 M.innerHTML=`<h2>🗣️ 发音入门</h2>
<div class="card"><b>语音检查</b><p class="small" style="margin:4px 0 8px">点下面两个按钮。如果俄语没有声音或者是英语口音在读，请在 iPad：<b>设置 → 辅助功能 → 朗读内容 → 声音 → 俄语</b>，下载 “Milena”。</p>
<div class="row"><button class="btn en" data-say="Hello! Nice to meet you." data-lang="en">🔊 英语测试</button><button class="btn ru" data-say="Здравствуйте! Очень приятно." data-lang="ru">🔊 俄语测试</button></div>
<p class="small mute" style="margin:8px 0 0">英语声音：${hasVoice('en')?'✅ 有':'⚠️ 未找到'}　俄语声音：${hasVoice('ru')?'✅ 有':'⚠️ 未找到'}${SR?'　跟读打分：✅ 可用':'　跟读打分：此浏览器不支持'}</p></div>
<div class="card"><h3>🇷🇺 俄语字母表（33个）</h3><p class="small mute">点字母听读音。俄语基本“怎么写就怎么读”，学会字母就能读出任何单词。</p>
<div class="alpha">${YY.ruAlphabet.map(a=>`<button class="a" data-say="${esc(a[3])}" data-lang="ru"><b>${esc(a[0])}</b> <span class="tag ru">${esc(a[1])}</span><small>${esc(a[2])}</small><span style="font-size:15px;font-weight:800">${esc(a[3])}</span> <small style="display:inline">${esc(a[4])}</small>${a[5]?`<small>💡${esc(a[5])}</small>`:''}</button>`).join('')}</div>
<div class="vid" style="margin-top:12px"><span class="mute">🎬 视频：</span><a href="${bl('俄语字母 发音 零基础')}" target="_blank" rel="noopener">B站 俄语字母</a><a href="${yt('russian alphabet pronunciation for beginners')}" target="_blank" rel="noopener">YouTube Russian alphabet</a></div></div>
<div class="card"><h3>🇷🇺 俄语发音三大规则</h3>
<p><b>1. 重音</b>：每个词一个重音（本站用 ́ 标出），重读的元音读得更长更响。重音位置要和单词一起背。</p>
<p><b>2. 元音弱化</b>：不重读的 <b>о</b> 读成 <b>а</b>：молоко́ → [малако́]，хорошо́ → [харашо́]。不重读的 е、я 接近 и：сестра́ → [систра́]。</p>
<div class="row">${['молоко́','хорошо́','спаси́бо','сестра́'].map(w=>`<button class="chip" data-say="${w}" data-lang="ru">🔊 ${w}</button>`).join('')}</div>
<p><b>3. 词尾清化</b>：词尾的浊辅音读成清辅音：хлеб → [хлеп]，друг → [друк]，муж → [муш]。</p>
<div class="row">${['хлеб','друг','муж','год'].map(w=>`<button class="chip" data-say="${w}" data-lang="ru">🔊 ${w}</button>`).join('')}</div>
<p><b>软音和硬音</b>：辅音后面跟 е, ё, и, ю, я 或 ь 时变“软”（舌面抬向上颚）：брат（硬）vs. брать（软）。</p>
<div class="row">${['брат','брать','мат','мать'].map(w=>`<button class="chip" data-say="${w}" data-lang="ru">🔊 ${w}</button>`).join('')}</div></div>
<div class="card"><h3>🇬🇧 英语：中国人最容易读错的音</h3><div class="scroll"><table><tr><th>音</th><th>怎么发</th><th>练习</th></tr>${YY.enSounds.map(s=>`<tr><td><b>${esc(s[0])}</b></td><td>${esc(s[1])}<div class="mute small">${esc(s[3])}</div></td><td>${s[2].split(/,\s*|\s*\/\s*/).map(w=>`<button class="chip" style="margin:2px" data-say="${esc(w)}" data-lang="en">🔊 ${esc(w)}</button>`).join('')}</td></tr>`).join('')}</table></div>
<div class="vid"><span class="mute">🎬 视频：</span><a href="${bl('英语音标 发音 零基础')}" target="_blank" rel="noopener">B站 英语音标</a><a href="${yt('English pronunciation th v w for beginners')}" target="_blank" rel="noopener">YouTube</a></div></div>
<div class="card"><h3>🔗 英语和俄语的共同点</h3><p>俄语的 <b>р</b> 是大舌颤音，英语的 r 是卷舌不振动——完全不同，要分开练。但 <b>м, н, т, к, п, с</b> 和英语 m, n, t, k, p, s 几乎一样；俄语 <b>в</b> = 英语 <b>v</b>，俄语 <b>ф</b> = 英语 <b>f</b>。</p>
<p>注意“假字母”：俄语 <b>Р</b> 读 r，<b>Н</b> 读 n，<b>В</b> 读 v，<b>С</b> 读 s，<b>У</b> 读 u，<b>Х</b> 读 kh——长得像英语字母，读音却不同！</p>
<div class="row">${['ресторан','нет','вода','сок','утро','хорошо'].map(w=>`<button class="chip" data-say="${w}" data-lang="ru">🔊 ${w}</button>`).join('')}</div></div>`}

/* ---------- 词库 ---------- */
function vDict(M){M.innerHTML=`<h2>🔎 词库</h2><input class="inp" id="dq" placeholder="搜索：中文、英语或俄语……" style="font-size:18px"><div class="row" style="margin:10px 0"><span class="mute small">共 ${ALL.length} 个词条，点开看详细讲解</span></div><div id="dl"></div>`;
 const draw=()=>{const q=norm($('dq').value);const list=ALL.filter(w=>!q||norm(w.en+' '+w.ru+' '+w.zh+' '+(w.tr||'')).includes(q));
  $('dl').innerHTML=list.map(w=>`<div class="dl" data-k="${w.k}"><div class="c"><b>${esc(w.zh)}</b><small><span class="tag en">EN</span> ${esc(w.en)}　<span class="tag ru">RU</span> ${esc(w.ru)}</small></div>${spk(w.en,'en')}${spk(w.ru,'ru')}</div>`).join('')||'<p class="mute">没有找到</p>';
  $('dl').querySelectorAll('.dl').forEach(d=>d.onclick=e=>{if(!e.target.closest('button'))showWord(d.dataset.k)})};
 $('dq').oninput=draw;draw()}

/* ---------- 英俄同源 ---------- */
function vCog(M){M.innerHTML=`<h2>🔗 英俄同源词：一次学两个</h2><p class="mute">这些词在英语和俄语里读音相近、意思相同。有的是外来词（taxi / такси́），有的是几千年前就同源的“亲戚”（brother / брат）。</p>
<div class="card scroll"><table><tr><th>英语</th><th>俄语</th><th>中文</th></tr>${YY.cognates.map(c=>`<tr><td>${spk(c[0],'en').replace('class="spk','style="width:30px;height:30px;font-size:13px" class="spk')} <b>${esc(c[0])}</b></td><td>${spk(c[1],'ru').replace('class="spk','style="width:30px;height:30px;font-size:13px" class="spk')} <b>${esc(c[1])}</b></td><td>${esc(c[2])}</td></tr>`).join('')}</table></div>
<h2>⚠️ 假朋友：长得像，意思不一样！</h2><p class="mute">这些词最容易翻译错，机器翻译也常错。</p>
<div class="card scroll"><table><tr><th>俄语</th><th>真正意思</th><th>英语对照</th></tr>${YY.falseFriends.map(c=>`<tr><td>${spk(c[0],'ru').replace('class="spk','style="width:30px;height:30px;font-size:13px" class="spk')} <b>${esc(c[0])}</b></td><td>${esc(c[1])}</td><td class="mute">${esc(c[2])}</td></tr>`).join('')}</table></div>
<button class="btn main wide" id="cogGame">🎮 同源词配对游戏</button>`;
 $('cogGame').onclick=()=>{const ws=pick(YY.cognates,6).map((c,i)=>({k:'cg'+i,en:c[0],ru:c[1],zh:c[2]}));cogMatch(M,ws)}}
function cogMatch(M,ws){M.innerHTML=`<button class="chip" id="cb">← 返回</button><h2 style="margin-top:10px">把英语和俄语配成一对</h2><div class="pairs" id="pp"></div><p id="pmsg" class="mute"></p>`;$('cb').onclick=()=>route('cog');
 const L=shuffle(ws),R=shuffle(ws);let sl=null,sr=null,left=ws.length;
 $('pp').innerHTML=L.map((w,i)=>`<button class="opt" data-s="L" data-k="${w.k}" style="grid-column:1;grid-row:${i+1}">${esc(w.en)}</button>`).join('')+R.map((w,i)=>`<button class="opt" data-s="R" data-k="${w.k}" style="grid-column:2;grid-row:${i+1}">${esc(w.ru)}</button>`).join('');
 const by={};ws.forEach(w=>by[w.k]=w);
 $('pp').querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const w=by[b.dataset.k];if(b.dataset.s==='L'){sl=b;speak(w.en,'en')}else{sr=b;speak(w.ru,'ru')}
  $('pp').querySelectorAll(`[data-s=${b.dataset.s}]`).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');
  if(sl&&sr){const a=sl,c=sr;sl=sr=null;if(a.dataset.k===c.dataset.k){a.classList.add('right');c.classList.add('right');setTimeout(()=>{a.classList.add('gone');c.classList.add('gone')},350);$('pmsg').textContent=`${w.en} = ${w.ru} = ${w.zh}`;if(!--left){addXp(5);$('pmsg').innerHTML='🎉 全部完成！<button class="btn main" id="again">再来一局</button>';$('again').onclick=()=>cogMatch(M,pick(YY.cognates,6).map((c,i)=>({k:'cg'+i,en:c[0],ru:c[1],zh:c[2]})))}}
   else{a.classList.add('wrong');c.classList.add('wrong');setTimeout(()=>{a.classList.remove('wrong','sel');c.classList.remove('wrong','sel')},500)}}})}

/* ---------- 游戏 ---------- */
let gSrc='learned';
function srcWords(){if(gSrc==='all')return ALL;if(gSrc==='read')return XW.filter(w=>(P.story||{})[w.story]);if(gSrc==='readall')return XW;if(gSrc==='mist'){const ks=Object.keys(P.mist).map(x=>x.split('|')[0]);return ALLX.filter(w=>ks.includes(w.k))}
 if(gSrc==='due'){const now=Date.now();return ALLX.filter(w=>['en','ru'].some(l=>{const s=P.srs[w.k+'|'+l];return s&&s[1]<=now}))}
 if(gSrc.startsWith('u')){return ALL.filter(w=>w.uid===gSrc)}
 const l=ALL.filter(w=>P.seen[w.k]);return l.length>=4?l:U[0].words}
function srcSents(){const us=gSrc.startsWith('u')?U.filter(u=>u.id===gSrc):gSrc==='all'?U:U.filter((u,i)=>unlocked(i));return [].concat(...us.map(u=>u.sents))}
const GAMES=[['flash','🃏','闪卡记忆','看词回忆意思，按记忆程度自动安排复习（间隔重复法）'],['listen','🎧','听音选词','只听声音，选出听到的单词'],['spell','✍️','拼写听写','听读音写出单词，俄语有屏幕键盘'],['match','🧩','配对消消乐','限时把单词和中文配对'],['order','🧱','句子拼装','把单词排成正确的句子'],['speak','🎤','跟读打分','对着麦克风读，系统给发音打分'],['speed','⚡','快速反应','60秒内答对尽可能多的题'],['mist','📕','错题复习','专门练你答错过的词']];
function vGames(M){const due=ALL.filter(w=>['en','ru'].some(l=>{const s=P.srs[w.k+'|'+l];return s&&s[1]<=Date.now()})).length;
 M.innerHTML=`<h2>🎮 背诵游戏</h2><div class="card"><div class="row"><b>词的范围：</b><select id="gSrc" style="font-size:16px;padding:8px;border-radius:10px;border:2px solid var(--line)"><option value="learned">已学过的词</option><option value="due">今天该复习的 (${due})</option><option value="mist">错题本 (${Object.keys(P.mist).length})</option><option value="all">全部词</option>${U.map((u,i)=>`<option value="${u.id}">第${i+1}单元 ${esc(u.zh)}</option>`).join('')}</select></div>
<div class="row" style="margin-top:8px"><b>语言：</b><span class="seg" id="gLang">${[['en','英语'],['both','混合'],['ru','俄语']].map(([k,t])=>`<button data-l="${k}" class="${P.set.lang===k?'on':''}">${t}</button>`).join('')}</span></div></div>
<div class="games">${GAMES.map(g=>`<button class="game" data-g="${g[0]}"><div class="ic">${g[1]}</div><b>${g[2]}</b><small>${g[3]}</small></button>`).join('')}</div>`;
 $('gSrc').value=gSrc;$('gSrc').onchange=e=>gSrc=e.target.value;
 M.querySelectorAll('#gLang button').forEach(b=>b.onclick=()=>{P.set.lang=b.dataset.l;save();vGames(M)});
 M.querySelectorAll('.game').forEach(b=>b.onclick=()=>startGame(b.dataset.g))}
function startGame(g){const M=$('main');const back=()=>route('game');
 if(g==='mist'){gSrc='mist';g='mixed'}
 const ws=srcWords();if(ws.length<(g==='order'||g==='speak'?1:4)&&g!=='order'){toast(gSrc==='mist'?'错题本是空的，太棒了！':gSrc==='due'?'今天没有要复习的词':'词太少了，先去学几个词吧');return route('game')}
 if(g==='mixed'){M.innerHTML='<div id="exBox"></div>';const pool=ws.length>=4?ws:ALL;runEx($('exBox'),genLesson(ws.length?ws:pool,null,Math.min(15,Math.max(6,ws.length*2)),['pick','listen','type','rev']),{onQuit:back,onDone:back,doneTitle:'复习完成！'});return}
 if(g==='listen'){M.innerHTML='<div id="exBox"></div>';runEx($('exBox'),pick(ws,10).map(w=>makeQ(w,'listen')),{onQuit:back,onDone:back});return}
 if(g==='spell'){M.innerHTML='<div id="exBox"></div>';runEx($('exBox'),pick(ws,10).map(w=>makeQ(w,'type')),{onQuit:back,onDone:back,doneTitle:'听写完成！'});return}
 if(g==='order'){const ss=srcSents();if(!ss.length)return toast('没有句子');M.innerHTML='<div id="exBox"></div>';runEx($('exBox'),pick(ss,8).map(s=>sentQ(s)),{onQuit:back,onDone:back});return}
 if(g==='match')return matchGame(M,ws,back);
 if(g==='flash')return flash(M,ws,back);
 if(g==='speak')return speakGame(M,ws,back);
 if(g==='speed')return speedGame(M,ws,back)}
function flash(M,ws,back){const now=Date.now();
 const list=ws.slice().sort((a,b)=>{const L=P.set.lang==='ru'?'ru':'en';const sa=P.srs[a.k+'|'+L]||[0,0],sb=P.srs[b.k+'|'+L]||[0,0];return sa[1]-sb[1]}).slice(0,20);
 let i=0,known=0;
 function draw(){if(i>=list.length){addXp(5);M.innerHTML=`<div class="done-box"><div class="big">🃏</div><h2>闪卡完成！</h2><p>认识 ${known}/${list.length} 个</p><button class="btn main wide" id="fb">返回</button></div>`;$('fb').onclick=back;return}
  const w=list[i],l=tgtLang();
  M.innerHTML=`<div class="ex-top"><button class="xbtn" id="fq">✕</button><div class="bar"><i style="width:${i/list.length*100}%"></i></div><b>${i+1}/${list.length}</b></div>
<div class="fc" id="fc"><div class="in"><div class="f"><span class="tag ${l}">${LN[l]}</span><div style="font-size:34px;font-weight:900;margin:14px 0">${esc(w[l])}</div><div class="mute small">${esc(l==='en'?w.ipa||'':w.tr||'')}</div><p class="mute small" style="margin-top:20px">想一想它是什么意思，然后点卡片翻面</p></div>
<div class="f b"><div style="font-size:24px;font-weight:900">${esc(w.zh)}</div><div style="margin:8px 0;font-size:18px"><span class="tag en">EN</span> ${esc(w.en)}<br><span class="tag ru">RU</span> ${esc(w.ru)}</div><div class="small" style="text-align:left">${w.m}</div></div></div></div>
<div class="row" style="justify-content:center">${spk(w[l],l)}${spk(w[l],l,1)}<button class="chip" id="fd">看完整讲解</button></div>
<div class="row" id="fbtn" style="margin-top:14px;display:grid;grid-template-columns:1fr 1fr 1fr" hidden><button class="btn ru" data-r="0">不认识</button><button class="btn" data-r="1">模糊</button><button class="btn main" data-r="2">认识</button></div>`;
  setTimeout(()=>speak(w[l],l),250);
  $('fq').onclick=back;$('fd').onclick=()=>showWord(w.k);
  $('fc').onclick=()=>{$('fc').classList.toggle('flip');$('fbtn').hidden=false};
  M.querySelectorAll('#fbtn button').forEach(b=>b.onclick=()=>{const r=+b.dataset.r;const id=w.k+'|'+l;
   if(r===2){known++;srsMark(w.k,l,true)}else if(r===0)srsMark(w.k,l,false);else{const s=P.srs[id]||[0,0];P.srs[id]=[Math.max(0,s[0]),Date.now()+864e5]}
   P.seen[w.k]=1;save();addXp(1);i++;draw()})}
 draw()}
function matchGame(M,ws,back){let round=0,t0=Date.now(),errs=0,timer;const rounds=3;
 function draw(){if(round>=rounds){clearInterval(timer);const sec=Math.round((Date.now()-t0)/1000);addXp(8);const best=P.best_match||0;if(!best||sec<best)P.best_match=sec;save();
   M.innerHTML=`<div class="done-box"><div class="big">🧩</div><h2>完成！</h2><div class="sc">${sec} 秒</div><p class="mute">错误 ${errs} 次 · 最好成绩 ${P.best_match} 秒</p><button class="btn main wide" id="mA">再来一局</button><button class="btn wide" style="margin-top:8px" id="mB">返回</button></div>`;$('mA').onclick=()=>matchGame(M,ws,back);$('mB').onclick=back;return}
  const set=pick(ws,Math.min(5,ws.length)),l=tgtLang();const L=shuffle(set),R=shuffle(set);let sl=null,sr=null,left=set.length;
  M.innerHTML=`<div class="ex-top"><button class="xbtn" id="mq">✕</button><div class="bar"><i style="width:${round/rounds*100}%"></i></div><b id="mt">0s</b></div><div class="q-t">第 ${round+1}/${rounds} 轮：${LN[l]} ↔ 中文</div><div class="pairs">${L.map((w,i)=>`<button class="opt" data-s="L" data-k="${w.k}" style="grid-column:1;grid-row:${i+1}">${esc(first(w[l]))}</button>`).join('')}${R.map((w,i)=>`<button class="opt" data-s="R" data-k="${w.k}" style="grid-column:2;grid-row:${i+1}">${esc(w.zh)}</button>`).join('')}</div>`;
  $('mq').onclick=()=>{clearInterval(timer);back()};
  M.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{if(b.dataset.s==='L'){sl=b;speak(first(BYK[b.dataset.k][l]),l)}else sr=b;
   M.querySelectorAll(`[data-s=${b.dataset.s}]`).forEach(x=>x.classList.remove('sel'));b.classList.add('sel');
   if(sl&&sr){const a=sl,c=sr;sl=sr=null;if(a.dataset.k===c.dataset.k){a.classList.add('right');c.classList.add('right');srsMark(a.dataset.k,l,true);setTimeout(()=>{a.classList.add('gone');c.classList.add('gone')},300);if(!--left){round++;setTimeout(draw,500)}}
    else{errs++;srsMark(a.dataset.k,l,false);a.classList.add('wrong');c.classList.add('wrong');setTimeout(()=>{a.classList.remove('wrong','sel');c.classList.remove('wrong','sel')},450)}}})}
 timer=setInterval(()=>{const e=$('mt');if(e)e.textContent=Math.round((Date.now()-t0)/1000)+'s'},500);draw()}
function speakGame(M,ws,back){if(!SR){M.innerHTML=`<div class="card"><h2>🎤 跟读打分</h2><p>这个浏览器不支持语音识别。iPad 请用 Safari（iOS 14.5 以上），电脑请用 Chrome。</p><p>你仍然可以：点 🔊 听原音，再点 🐢 慢速，自己跟读。</p><button class="btn" id="sb">返回</button></div>`;$('sb').onclick=back;return}
 const list=pick(ws,8);let i=0,tot=0;
 function draw(){if(i>=list.length){addXp(5);M.innerHTML=`<div class="done-box"><div class="big">🎤</div><h2>跟读完成</h2><div class="sc">${Math.round(tot/list.length)}分</div><button class="btn main wide" id="sb">返回</button></div>`;$('sb').onclick=back;return}
  const w=list[i],l=tgtLang(),t=first(w[l]);
  M.innerHTML=`<div class="ex-top"><button class="xbtn" id="sq">✕</button><div class="bar"><i style="width:${i/list.length*100}%"></i></div><b>${i+1}/${list.length}</b></div>
<div class="card" style="text-align:center"><span class="tag ${l}">${LN[l]}</span><div style="font-size:34px;font-weight:900;margin:10px 0">${esc(t)}</div><div class="mute">${esc(w.zh)} · ${esc(l==='en'?w.ipa||'':w.tr||'')}</div><div class="row" style="justify-content:center;margin:12px 0">${spk(t,l)}${spk(t,l,1)}</div>
<button class="btn ${l} wide" id="rec" style="font-size:20px;min-height:64px">🎤 按下后开始读</button><p id="res" style="font-size:18px;min-height:2em"></p><button class="btn wide" id="nx">下一个 →</button></div>`;
  $('sq').onclick=back;setTimeout(()=>speak(t,l),300);let bestS=0;
  $('rec').onclick=async()=>{$('rec').textContent='🎙️ 正在听…';try{const said=await listen(l);const s=Math.round(Math.max(...said.map(x=>sim(x,t)))*100);bestS=Math.max(bestS,s);
   $('res').innerHTML=`${s>=85?'🌟':s>=60?'👍':'🔁'} <b>${s} 分</b>　识别到：“${esc(said[0])}”`}catch(e){$('res').textContent='没听清，再试一次'}$('rec').textContent='🎤 再读一次'};
  $('nx').onclick=()=>{tot+=bestS;srsMark(w.k,l,bestS>=60);i++;draw()}}
 draw()}
function speedGame(M,ws,back){let sc=0,end=Date.now()+60000,timer;
 function q(){const left=Math.max(0,Math.ceil((end-Date.now())/1000));if(!left)return done();
  const w=pick(ws,1)[0],l=tgtLang();const ops=shuffle([w].concat(distract(w,l,'zh',3)));
  M.innerHTML=`<div class="ex-top"><button class="xbtn" id="zq">✕</button><div class="bar"><i id="zb" style="width:${left/60*100}%;background:var(--amber)"></i></div><b>✅ ${sc}</b></div><div class="q-big"><span class="tag ${l}">${LN[l]}</span>${esc(w[l])}</div><div class="opts">${ops.map((o,i)=>`<button class="opt" data-i="${i}">${esc(o.zh)}</button>`).join('')}</div>`;
  $('zq').onclick=()=>{clearInterval(timer);back()};
  M.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=ops[+b.dataset.i]===w;b.classList.add(ok?'right':'wrong');srsMark(w.k,l,ok);if(ok)sc++;else{end-=3000;M.querySelectorAll('.opt')[ops.indexOf(w)].classList.add('right')}setTimeout(q,ok?250:900)})}
 function done(){clearInterval(timer);addXp(Math.min(20,sc));const best=Math.max(P.best_speed||0,sc);P.best_speed=best;save();
  M.innerHTML=`<div class="done-box"><div class="big">⚡</div><h2>时间到！</h2><div class="sc">${sc} 题</div><p class="mute">最好成绩 ${best} 题（答错扣 3 秒）</p><button class="btn main wide" id="zA">再来一次</button><button class="btn wide" style="margin-top:8px" id="zB">返回</button></div>`;$('zA').onclick=()=>speedGame(M,ws,back);$('zB').onclick=back}
 timer=setInterval(()=>{const b=$('zb');const left=Math.max(0,(end-Date.now())/1000);if(b)b.style.width=left/60*100+'%';if(left<=0)done()},250);q()}
window.startGame=startGame;
window.YYA={speak,spk,highlight,runEx,showWord,modal,toast,addXp,srsMark,shuffle,pick,norm,plain,first,alts,sentQ,makeQ,genLesson,distract,unitDone,unlocked,U,ALL,ALLX,XW,BYK,P:()=>P,save,LN,tgtLang,listen,sim,SR,micBtn,wordCard,today,article,streakNow,setSrc:v=>gSrc=v,getSrc:()=>gSrc,srcWords,startGame,route:(...a)=>route(...a),esc};

/* ---------- 设置 ---------- */
function vSet(M){M.innerHTML=`<h2>⚙️ 设置</h2>
<div class="card"><b>学习语言</b><p class="mute small">“英俄同学”会在练习里随机出英语和俄语题，单词卡总是同时显示两种语言。</p><span class="seg" id="sl">${[['en','只学英语'],['both','英俄同学'],['ru','只学俄语']].map(([k,t])=>`<button data-l="${k}" class="${P.set.lang===k?'on':''}">${t}</button>`).join('')}</span></div>
<div class="card"><b>朗读速度</b><div class="row" style="margin-top:8px"><span class="seg" id="sr">${[[0.75,'慢'],[1,'正常'],[1.2,'快']].map(([k,t])=>`<button data-r="${k}" class="${P.set.rate==k?'on':''}">${t}</button>`).join('')}</span><button class="btn ru" data-say="Как дела́? Всё хорошо́, спаси́бо." data-lang="ru">🔊 试听</button></div></div>
<div class="card"><b>自由模式</b><p class="mute small">打开后所有单元直接解锁，不用按顺序。适合已经有基础的人。</p><button class="btn ${P.set.free?'main':''}" id="sf">${P.set.free?'✅ 已打开（点击关闭）':'打开自由模式'}</button></div>
<div class="card"><b>我的学习数据</b><p class="small">经验 ⚡${P.xp} · 连续 🔥${streakNow()} 天 · 学过 ${Object.keys(P.seen).length} 个词 · 答题 ${P.stat.n} 次，正确率 ${P.stat.n?Math.round(P.stat.ok/P.stat.n*100)+'%':'—'}</p>
<div class="row" style="align-items:flex-end;gap:4px;height:80px">${Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()-13+i);const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const v=P.days[k]||0;return `<div title="${k}: ${v}" style="flex:1;background:${v?'var(--g)':'#e5e7eb'};height:${Math.max(4,Math.min(80,v*2))}px;border-radius:4px"></div>`}).join('')}</div><p class="mute small" style="margin:4px 0 0">最近 14 天每天的经验</p></div>
<div id="setExtra"></div>`;
 M.querySelectorAll('#sl button').forEach(b=>b.onclick=()=>{P.set.lang=b.dataset.l;save();vSet(M)});
 M.querySelectorAll('#sr button').forEach(b=>b.onclick=()=>{P.set.rate=+b.dataset.r;save();vSet(M)});
 $('sf').onclick=()=>{P.set.free=!P.set.free;save();vSet(M)};
 if(window.YYsetExtra)YYsetExtra($('setExtra'))}

window.YYstart=function(){$('topbar').hidden=false;head();route('path')};
})();
