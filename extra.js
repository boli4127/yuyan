/* 双语通 · 扩展：分级阅读、背单词中心（今日背词 / 抢答大挑战 / 翻牌记忆）、视频、音效、吉祥物、成就 */
(function(){
'use strict';
const A=window.YYA;if(!A)return;
const $=id=>document.getElementById(id);
const {esc,spk,speak,shuffle,pick,first,toast}=A;
const P=()=>A.P();
const lvOf=s=>YY.levels.find(l=>l.lv===s.lv);
const doneUnits=()=>A.U.filter(A.unitDone).length;
const lvOpen=l=>doneUnits()>=l.need||P().set.free||window.YY_ADMIN;
const XW_BY_STORY={};A.XW.forEach(w=>(XW_BY_STORY[w.story]=XW_BY_STORY[w.story]||[]).push(w));

/* ---------- 样式 ---------- */
document.head.insertAdjacentHTML('beforeend',`<style>
.shelf{border-radius:22px;padding:14px;margin:16px 0;color:#fff;position:relative;overflow:hidden}
.shelf h3{margin:0;font-size:21px}.shelf p{margin:2px 0 10px;opacity:.92;font-size:14px}
.shelf.lock{filter:grayscale(.85);opacity:.75}
.stories{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.story{background:#fff;color:var(--ink);border:0;border-radius:18px;padding:12px 10px;text-align:center;box-shadow:0 4px 0 rgba(0,0,0,.18);transition:transform .1s}
.story:active{transform:translateY(3px)}
.story .em{font-size:44px;line-height:1.1}.story b{display:block;font-size:16px;margin:4px 0 2px}
.stars{font-size:15px;letter-spacing:1px}.stars i{font-style:normal;filter:grayscale(1);opacity:.35}.stars i.on{filter:none;opacity:1}
.mz-w{display:inline-block;margin:0 1px}
.blank{white-space:nowrap;line-height:1.3;vertical-align:baseline;border:0;background:#e0e7ff;color:#3730a3;border-radius:6px;padding:0 6px;min-width:34px;font:inherit;font-weight:700;cursor:pointer}
.blank.open{background:#fef3c7;color:#92400e}
.glos{display:flex;flex-wrap:wrap;gap:6px}
.kh-top{display:flex;justify-content:space-between;align-items:center;font-weight:900;margin-bottom:8px}
.kh-time{height:12px;background:rgba(255,255,255,.25);border-radius:999px;overflow:hidden;margin-bottom:12px}.kh-time i{display:block;height:100%;background:#fff;transition:width .1s linear}
.kh-q{background:#fff;color:var(--ink);border-radius:18px;padding:18px;text-align:center;font-size:28px;font-weight:900;margin-bottom:12px;box-shadow:0 3px 10px rgba(0,0,0,.08);min-height:110px;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap}
.kh-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.kh-a{border:0;border-radius:14px;color:#fff;font-size:20px;font-weight:900;min-height:96px;padding:10px;display:flex;align-items:center;gap:10px;text-align:left;box-shadow:0 5px 0 rgba(0,0,0,.25);transition:opacity .2s,transform .1s}
.kh-a:active{transform:translateY(3px)}
.kh-a .sh{font-size:28px;flex:none;width:34px;text-align:center}
.kh-a.dim{opacity:.25}.kh-a.win{outline:5px solid #fff;box-shadow:0 0 0 9px #16a34a}
.kh-bg{background:linear-gradient(160deg,#46178f,#864cbf);border-radius:24px;padding:14px;color:#fff}
.kh-bg .card{color:var(--ink)}
.kh-res{text-align:center;padding:20px 10px}.kh-res .pt{font-size:48px;font-weight:900}
.podium{display:flex;align-items:flex-end;justify-content:center;gap:12px;margin:20px 0}
.podium>div{background:#fff;color:#46178f;border-radius:14px 14px 0 0;width:130px;text-align:center;padding:10px 6px;font-weight:900}
.mem{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
@media(max-width:520px){.mem{grid-template-columns:repeat(3,1fr)}}
.mc{perspective:600px;height:96px;border:0;background:none;padding:0}
.mc .in{position:relative;width:100%;height:100%;transition:transform .35s;transform-style:preserve-3d}
.mc.up .in,.mc.ok .in{transform:rotateY(180deg)}
.mc .fa{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:14px;display:flex;align-items:center;justify-content:center;padding:6px;font-weight:800;font-size:16px;text-align:center}
.mc .fr{background:linear-gradient(135deg,#16a34a,#2563eb);color:#fff;font-size:30px;box-shadow:0 4px 0 #1e3a8a}
.mc .bk{background:#fff;border:2px solid var(--line);transform:rotateY(180deg)}
.mc.ok .bk{background:var(--gl);border-color:var(--ok)}
.mascot{display:flex;gap:12px;align-items:flex-start;margin:12px 0}
.mascot .face{font-size:52px;line-height:1;animation:bob2 2s ease-in-out infinite alternate}
@keyframes bob2{to{transform:translateY(-6px) rotate(-4deg)}}
.mascot .bub{background:#fff;border:2px solid var(--line);border-radius:18px;padding:10px 14px;position:relative;flex:1}
.mascot .bub:before{content:"";position:absolute;left:-10px;top:18px;border:8px solid transparent;border-right-color:var(--line)}
.daily{background:linear-gradient(135deg,#16a34a,#0ea5e9);color:#fff;border-radius:22px;padding:18px;margin:12px 0}
.daily .btn{background:#fff;color:#16a34a;border-color:#fff;box-shadow:0 4px 0 rgba(0,0,0,.2)}
.daily b.n{font-size:34px}
.badges{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}
.badge{background:#fff;border:2px solid var(--line);border-radius:16px;padding:10px;text-align:center;font-size:13px}
.badge .e{font-size:34px}.badge.off{filter:grayscale(1);opacity:.4}
.vcard{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.vcard .c{flex:1;min-width:0}
.vcard a{text-decoration:none;font-weight:800;border-radius:999px;padding:6px 12px;font-size:14px;white-space:nowrap}
.vcard a.b{background:#e0f2fe;color:#0369a1}.vcard a.y{background:#fee2e2;color:#b91c1c}
#confetti{position:fixed;inset:0;pointer-events:none;z-index:120}
</style>`);

/* ---------- 音效和彩带 ---------- */
let AC=null;
function ac(){if(P().set.sound===false)return null;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}}
function tone(f,t0,d,type,vol){const c=ac();if(!c)return;const o=c.createOscillator(),g=c.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(0,c.currentTime+t0);g.gain.linearRampToValueAtTime(vol||.18,c.currentTime+t0+.01);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+t0+d);o.connect(g).connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+d+.05)}
function confetti(){let cv=$('confetti');if(cv)cv.remove();cv=document.createElement('canvas');cv.id='confetti';document.body.appendChild(cv);const W=cv.width=innerWidth,H=cv.height=innerHeight,c=cv.getContext('2d');
 const cols=['#16a34a','#2563eb','#dc2626','#f59e0b','#a855f7','#ec4899'];const ps=Array.from({length:140},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.35,vx:(Math.random()-.5)*14,vy:-Math.random()*14-4,s:Math.random()*8+5,r:Math.random()*6,vr:(Math.random()-.5)*.4,c:cols[Math.random()*cols.length|0]}));
 const t0=performance.now();(function f(t){c.clearRect(0,0,W,H);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.45;p.vx*=.99;p.r+=p.vr;c.save();c.translate(p.x,p.y);c.rotate(p.r);c.fillStyle=p.c;c.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);c.restore()});if(t-t0<2600)requestAnimationFrame(f);else cv.remove()})(t0)}
window.YYfx={ok(){tone(660,0,.12);tone(990,.09,.18)},no(){tone(200,0,.22,'square',.08)},win(){[523,659,784,1047].forEach((f,i)=>tone(f,i*.11,.25,'triangle',.16))},tick(){tone(880,0,.04,'sine',.05)},confetti};

/* ---------- 小熊吉祥物 ---------- */
const TIPS=['每天 15 分钟，比周末学 2 小时更有效。先把「今日背词」做完！','学新词时一定要点 🔊 听，再点 🎤 跟读——耳朵和嘴巴一起记，最牢。','背课文的秘诀：先听三遍 → 挖空背 → 只看首字母背 → 只看中文背。','英语和俄语很多词是“亲戚”：brother / брат，new / но́вый。去「英俄同源」看看！','俄语重音很重要！重音标错，俄罗斯人可能听不懂。每个词都跟着 🔊 读。','答错了没关系，错的词会自动进「错题本」，明天再出现，直到你记住为止。','和朋友一起玩「抢答大挑战」的双人模式，看谁背得多！','先看儿童动画（玛莎和熊、小猪佩奇），简单的句子反复出现，最适合初学。','“书读百遍，其义自见”：一篇幼儿园小故事背熟，胜过读十篇不记住的。'];
function mascot(M){const p=P();const hero=M.querySelector('.card.hero');if(!hero)return;
 const due=dueWords().length,nw=newWords(dailyN()).length,dd=(p.daily||{})[A.today()];
 hero.insertAdjacentHTML('afterend',`<div class="daily"><div class="row" style="justify-content:space-between;align-items:center"><div><div style="font-weight:900;font-size:19px">🧠 今日背词${dd?' ✅ 已完成':''}</div><div style="opacity:.95">新词 <b class="n">${nw}</b>　复习 <b class="n">${due}</b></div></div><button class="btn" id="goDaily">${dd?'再练一次':'开始 →'}</button></div></div>
<div class="mascot"><div class="face">🐻</div><div class="bub"><b>小熊米沙：</b>${esc(TIPS[(new Date().getDate()+(p.xp%7))%TIPS.length])}</div></div>`);
 $('goDaily').onclick=()=>{A.route('game');setTimeout(()=>daily($('main')),30)}}

/* ---------- 今日背词（间隔重复） ---------- */
function dailyN(){return P().set.daily||5}
function lang1(){const l=P().set.lang;return l==='both'?['en','ru']:[l]}
function dueWords(){const now=Date.now(),p=P();return A.ALLX.filter(w=>lang1().some(l=>{const s=p.srs[w.k+'|'+l];return s&&s[1]<=now}))}
function newWords(n){const p=P();const open=A.U.filter((u,i)=>A.unlocked(i)).map(u=>u.id);return A.ALL.filter(w=>!p.seen[w.k]&&open.includes(w.uid)).slice(0,n)}
function daily(M){const nw=newWords(dailyN());const due=dueWords().slice(0,15);const back=()=>A.route('game');
 if(!nw.length&&!due.length){M.innerHTML=`<div class="done-box"><div class="big">🎉</div><h2>今天的任务都完成了！</h2><p class="mute">没有新词也没有要复习的词。去「阅读」背一篇小故事吧。</p><button class="btn main wide" id="dB">好的</button></div>`;$('dB').onclick=back;return}
 let j=0;
 function learn(){if(j>=nw.length)return quiz();const w=nw[j];
  M.innerHTML=`<div class="ex-top"><button class="xbtn" id="dq">✕</button><div class="bar"><i style="width:${j/nw.length*100}%"></i></div><b>新词 ${j+1}/${nw.length}</b></div>${A.wordCard(w)}<button class="btn main wide" id="dn">${j<nw.length-1?'记住了，下一个 →':'学完了，开始练习 →'}</button>`;
  $('dq').onclick=back;setTimeout(()=>speak(w[P().set.lang==='ru'?'ru':'en'],P().set.lang==='ru'?'ru':'en'),250);
  $('dn').onclick=()=>{P().seen[w.k]=1;A.save();j++;window.scrollTo(0,0);learn()}}
 function quiz(){if(!nw.length)return review();M.innerHTML='<div id="exBox"></div>';
  const qs=[];nw.forEach(w=>{qs.push(A.makeQ(w,'pick'),A.makeQ(w,'listen'),A.makeQ(w,'type'))});if(nw.length>=4)qs.push({type:'match',ws:nw.slice(0,5),l:A.tgtLang()});
  A.runEx($('exBox'),shuffle(qs),{onQuit:back,doneTitle:'新词练习完成！',onDone:review})}
 function review(){const r=due.filter(w=>!nw.includes(w));if(!r.length)return fin();M.innerHTML=`<div class="card" style="text-align:center"><div style="font-size:50px">🔁</div><h2>复习时间</h2><p>有 ${r.length} 个以前学过的词该复习了。复习能把短期记忆变成长期记忆。</p><button class="btn main wide" id="rv">开始复习</button></div>`;
  $('rv').onclick=()=>{M.innerHTML='<div id="exBox"></div>';A.runEx($('exBox'),shuffle(r.map(w=>A.makeQ(w,pick(['pick','rev','listen','type'],1)[0]))),{onQuit:back,doneTitle:'复习完成！',onDone:fin})}}
 function fin(){const p=P();p.daily=p.daily||{};p.daily[A.today()]=1;A.addXp(10);YYfx.win();confetti();
  M.innerHTML=`<div class="done-box"><div class="big">🏅</div><h2>今日背词完成！</h2><p>学了 ${nw.length} 个新词，复习了 ${due.length} 个词。</p><p class="mute">明天再来，系统会按记忆曲线安排复习。</p><button class="btn main wide" id="dB">返回</button></div>`;$('dB').onclick=back}
 learn()}

/* ---------- 背单词中心 ---------- */
const GAMES2=[['kahoot','🎯','抢答大挑战','限时抢答，答得越快分越高，连对有奖励。可以和朋友双人对战！','#864cbf'],['memory','🃏','翻牌记忆','翻开两张牌，找到单词和它的中文','#0ea5e9'],['flash','📇','闪卡','看词回忆意思，按记忆程度安排复习','#16a34a'],['listen','🎧','听音选词','只听声音选单词，练耳朵','#2563eb'],['spell','✍️','拼写听写','听读音写单词，俄语有屏幕键盘','#f59e0b'],['speak','🎤','跟读打分','对着麦克风读，系统打分','#dc2626'],['match','🧩','配对消消乐','限时把单词和中文配对','#14b8a6'],['order','🧱','句子拼装','把单词排成正确的句子','#8b5cf6'],['speed','⚡','快速反应','60 秒答对尽量多的题','#ea580c'],['mist','📕','错题复习','专门练答错过的词','#be123c']];
function vGame(M){const p=P();const due=dueWords().length,nw=newWords(dailyN()).length,dd=(p.daily||{})[A.today()];
 M.innerHTML=`<h2>🧠 背单词</h2>
<div class="daily"><div class="row" style="justify-content:space-between;align-items:center"><div><div style="font-weight:900;font-size:20px">今日背词 ${dd?'✅':''}</div><div>新词 <b class="n">${nw}</b>　该复习 <b class="n">${due}</b></div><div class="small" style="opacity:.9">学新词 → 马上练习 → 复习旧词（按记忆曲线）</div></div><button class="btn" id="gDaily">${dd?'再来一次':'开始 →'}</button></div>
<div class="row" style="margin-top:10px;font-size:14px">每天新词：${[5,10,15].map(n=>`<button class="chip ${dailyN()===n?'on':''}" data-dn="${n}" style="background:${dailyN()===n?'#fff':'rgba(255,255,255,.2)'};color:${dailyN()===n?'#16a34a':'#fff'};border-color:#fff">${n} 个</button>`).join('')}</div></div>
<div class="card"><div class="row"><b>词的范围：</b><select id="gSrc" style="font-size:16px;padding:8px;border-radius:10px;border:2px solid var(--line)"><option value="learned">已学过的词</option><option value="due">该复习的 (${due})</option><option value="mist">错题本 (${Object.keys(p.mist).length})</option><option value="read">读过的故事生词</option><option value="readall">全部故事生词 (${A.XW.length})</option><option value="all">全部课程单词 (${A.ALL.length})</option>${A.U.map((u,i)=>`<option value="${u.id}">第${i+1}单元 ${esc(u.zh)}</option>`).join('')}</select></div>
<div class="row" style="margin-top:8px"><b>语言：</b><span class="seg" id="gLang">${[['en','英语'],['both','英俄混合'],['ru','俄语']].map(([k,t])=>`<button data-l="${k}" class="${p.set.lang===k?'on':''}">${t}</button>`).join('')}</span></div></div>
<div class="games">${GAMES2.map(g=>`<button class="game" data-g="${g[0]}" style="border-color:${g[4]}33"><div class="ic">${g[1]}</div><b style="color:${g[4]}">${g[2]}</b><small>${g[3]}</small></button>`).join('')}</div>
<div class="card small"><b>📈 我的纪录</b>　抢答最高分 ${p.best_kahoot||0}　·　翻牌最少步数 ${p.best_mem||'—'}　·　配对最快 ${p.best_match?p.best_match+'秒':'—'}　·　快速反应 ${p.best_speed||0} 题</div>`;
 $('gSrc').value=A.getSrc();$('gSrc').onchange=e=>A.setSrc(e.target.value);
 $('gDaily').onclick=()=>daily(M);
 M.querySelectorAll('[data-dn]').forEach(b=>b.onclick=()=>{p.set.daily=+b.dataset.dn;A.save();vGame(M)});
 M.querySelectorAll('#gLang button').forEach(b=>b.onclick=()=>{p.set.lang=b.dataset.l;A.save();vGame(M)});
 M.querySelectorAll('.game').forEach(b=>b.onclick=()=>{const g=b.dataset.g;if(g==='kahoot')return kahootSetup(M);if(g==='memory')return memory(M);A.startGame(g)})}
function words(min){const w=A.srcWords();if(w.length>=min)return w;toast(A.getSrc()==='read'?'先去「阅读」读几篇故事吧，这里先用全部课程单词':'这个范围的词太少，先用全部课程单词',3000);return A.ALL}

/* ---------- 抢答大挑战（Kahoot 风格） ---------- */
const KC=[['#e21b3c','▲'],['#1368ce','◆'],['#d89e00','●'],['#26890c','■']];
function kahootSetup(M){M.innerHTML=`<div class="kh-bg"><button class="chip" id="kb">← 返回</button><div style="text-align:center;padding:10px"><div style="font-size:60px">🎯</div><h2 style="font-size:30px">抢答大挑战</h2><p>每题 15 秒。答得越快分数越高，连续答对还有加分！</p></div>
<div class="card"><b>模式</b><div class="row" style="margin:8px 0"><span class="seg" id="km"><button data-m="1" class="on">👤 单人</button><button data-m="2">👥 双人轮流</button></span></div>
<div id="kn" hidden><input id="n1" class="inp" style="font-size:17px" value="玩家1"><input id="n2" class="inp" style="font-size:17px;margin-top:6px" value="玩家2"></div>
<b>题数</b><div class="row" style="margin-top:8px"><span class="seg" id="kq">${[10,15,20].map((n,i)=>`<button data-n="${n}" class="${i?'':'on'}">${n} 题</button>`).join('')}</span></div></div>
<button class="btn wide" id="kgo" style="background:#fff;color:#46178f;font-size:22px;min-height:60px">开始！</button></div>`;
 let mode=1,nq=10;$('kb').onclick=()=>A.route('game');
 M.querySelectorAll('#km button').forEach(b=>b.onclick=()=>{mode=+b.dataset.m;M.querySelectorAll('#km button').forEach(x=>x.classList.toggle('on',x===b));$('kn').hidden=mode===1});
 M.querySelectorAll('#kq button').forEach(b=>b.onclick=()=>{nq=+b.dataset.n;M.querySelectorAll('#kq button').forEach(x=>x.classList.toggle('on',x===b))});
 $('kgo').onclick=()=>kahoot(M,mode===1?[{n:'我',s:0,st:0}]:[{n:$('n1').value||'玩家1',s:0,st:0},{n:$('n2').value||'玩家2',s:0,st:0}],nq)}
function kahoot(M,players,nq){const ws=words(4);const total=nq*(players.length>1?1:1);let i=0,timer=null;const T=15000;
 function q(){if(i>=total)return end();const pl=players[i%players.length];const w=pick(ws,1)[0],l=A.tgtLang();const type=pick(['mean','mean','listen','rev'],1)[0];
  const field=type==='rev'||type==='listen'?l:'zh';const ops=shuffle([w].concat(A.distract(w,l,field,3)));
  const prompt=type==='mean'?`<span class="tag ${l}">${A.LN[l]}</span> ${esc(w[l])} ${spk(w[l],l)}`:type==='listen'?`🎧 听，选出你听到的${A.LN[l]} ${spk(w[l],l)}`:`“${esc(w.zh)}” 用${A.LN[l]}怎么说？`;
  M.innerHTML=`<div class="kh-bg"><div class="kh-top"><span>第 ${i+1}/${total} 题</span>${players.length>1?`<span class="chip on" style="background:#fff;color:#46178f">轮到：${esc(pl.n)}</span>`:''}<span>⭐ ${pl.s}</span></div><div class="kh-time"><i id="kt" style="width:100%"></i></div><div class="kh-q">${prompt}</div>
<div class="kh-grid">${ops.map((o,j)=>`<button class="kh-a" data-j="${j}" style="background:${KC[j][0]}"><span class="sh">${KC[j][1]}</span><span>${esc(field==='zh'?o.zh:o[field])}</span></button>`).join('')}</div><div id="kr"></div></div>`;
  if(type!=='rev')setTimeout(()=>speak(w[l],l),200);
  const t0=Date.now();let over=false;
  timer=setInterval(()=>{const left=Math.max(0,T-(Date.now()-t0));const b=$('kt');if(b)b.style.width=left/T*100+'%';if(left<=0)answer(-1)},100);
  M.querySelectorAll('.kh-a').forEach(b=>b.onclick=()=>answer(+b.dataset.j));
  function answer(j){if(over)return;over=true;clearInterval(timer);const ok=j>=0&&ops[j]===w;const el=Date.now()-t0;
   let pts=0;if(ok){pl.st++;pts=Math.round(500+500*(1-el/T))+Math.min(pl.st-1,5)*100}else pl.st=0;pl.s+=pts;A.srsMark(w.k,l,ok);
   M.querySelectorAll('.kh-a').forEach((b,k)=>{if(ops[k]===w)b.classList.add('win');else b.classList.add('dim')});
   $('kr').innerHTML=`<div class="kh-res"><div style="font-size:26px;font-weight:900">${ok?'✅ 正确！':j<0?'⏰ 时间到！':'❌ 答错了'}</div>${ok?`<div class="pt">+${pts}</div>${pl.st>1?`<div>🔥 连对 ${pl.st} 题！</div>`:''}`:`<div style="font-size:18px;margin-top:6px">${esc(w[l])} = ${esc(w.zh)}</div>`}<button class="btn wide" id="kn2" style="background:#fff;color:#46178f;margin-top:12px">下一题 →</button></div>`;
   speak(w[l],l);$('kn2').onclick=()=>{i++;q()};$('kn2').scrollIntoView({block:'nearest',behavior:'smooth'})}}
 function end(){const p=P();const best=Math.max(...players.map(x=>x.s));if(players.length===1){p.best_kahoot=Math.max(p.best_kahoot||0,best)}A.addXp(Math.min(30,Math.round(best/500)));A.save();YYfx.win();confetti();
  const sorted=players.slice().sort((a,b)=>b.s-a.s);
  M.innerHTML=`<div class="kh-bg"><div style="text-align:center"><div style="font-size:56px">🏆</div><h2 style="font-size:28px">${players.length>1?(sorted[0].s===sorted[1].s?'平局！':esc(sorted[0].n)+' 获胜！'):'挑战完成！'}</h2></div>
<div class="podium">${sorted.map((x,k)=>`<div style="height:${k?110:150}px"><div style="font-size:30px">${k?'🥈':'🥇'}</div>${esc(x.n)}<div style="font-size:24px">${x.s}</div></div>`).join('')}</div>
${players.length===1?`<p style="text-align:center">最高纪录：${p.best_kahoot} 分</p>`:''}<button class="btn wide" id="ka" style="background:#fff;color:#46178f">再玩一次</button><button class="btn wide" id="kb2" style="margin-top:8px;color:var(--ink)">返回</button></div>`;
  $('ka').onclick=()=>kahootSetup(M);$('kb2').onclick=()=>A.route('game')}
 q()}

/* ---------- 翻牌记忆 ---------- */
function memory(M){const ws=pick(words(6),6),l=A.tgtLang();let cards=shuffle(ws.flatMap(w=>[{k:w.k,t:first(w[l]),s:1},{k:w.k,t:w.zh}]));let up=[],moves=0,got=0,t0=Date.now(),lock=false;
 M.innerHTML=`<div class="row" style="justify-content:space-between"><button class="chip" id="mb">← 返回</button><b>步数 <span id="mv">0</span> · 找到 <span id="mg">0</span>/6</b></div><h2 style="margin:10px 0">🃏 翻牌记忆：${A.LN[l]} ↔ 中文</h2>
<div class="mem">${cards.map((c,i)=>`<button class="mc" data-i="${i}"><div class="in"><div class="fa fr">?</div><div class="fa bk" style="${c.s?'color:'+(l==='ru'?'var(--ru)':'var(--en)')+';font-size:18px':''}">${esc(c.t)}</div></div></button>`).join('')}</div><p class="mute small">提示：每翻开一个外语词都会读出来，边听边记。</p>`;
 $('mb').onclick=()=>A.route('game');
 M.querySelectorAll('.mc').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,c=cards[i];if(lock||b.classList.contains('up')||b.classList.contains('ok'))return;b.classList.add('up');if(c.s)speak(c.t,l);up.push(b);
  if(up.length===2){moves++;$('mv').textContent=moves;const [x,y]=up;up=[];const cx=cards[+x.dataset.i],cy=cards[+y.dataset.i];
   if(cx.k===cy.k){x.classList.add('ok');y.classList.add('ok');A.srsMark(cx.k,l,true);got++;$('mg').textContent=got;
    if(got===6){const p=P();p.best_mem=p.best_mem?Math.min(p.best_mem,moves):moves;A.addXp(8);A.save();confetti();YYfx.win();setTimeout(()=>{M.insertAdjacentHTML('beforeend',`<div class="done-box"><h2>🎉 全部找到！</h2><p>${moves} 步 · ${Math.round((Date.now()-t0)/1000)} 秒 · 最好 ${p.best_mem} 步</p><button class="btn main wide" id="ma">再来一局</button></div>`);$('ma').onclick=()=>memory(M);$('ma').scrollIntoView({behavior:'smooth'})},500)}}
   else{lock=true;YYfx.no();setTimeout(()=>{x.classList.remove('up');y.classList.remove('up');lock=false},900)}}})}

/* ---------- 分级阅读 ---------- */
function stars(id){const s=(P().story||{})[id]||{};return `<span class="stars"><i class="${s.r?'on':''}">⭐</i><i class="${s.q?'on':''}">⭐</i><i class="${s.m?'on':''}">⭐</i></span>`}
function markStory(id,k){const p=P();p.story=p.story||{};p.story[id]=p.story[id]||{};if(!p.story[id][k]){p.story[id][k]=1;A.addXp(5)}A.save()}
function vRead(M){const d=doneUnits();
 M.innerHTML=`<h2>📚 分级阅读</h2><p class="mute">从幼儿园小故事开始，一级一级往上读。每篇三颗星：⭐读完 ⭐答对理解题 ⭐背下来。完成更多单元会解锁更难的等级。</p>
${YY.levels.map(l=>{const open=lvOpen(l);const ss=YY.stories.filter(s=>s.lv===l.lv);const got=ss.reduce((n,s)=>n+Object.keys((P().story||{})[s.id]||{}).length,0);
 return `<div class="shelf ${open?'':'lock'}" style="background:linear-gradient(135deg,${l.c},${l.c}cc)"><h3>${l.icon} ${esc(l.zh)} ${open?'':'🔒'}</h3><p>${esc(l.d)}${open?` · ⭐ ${got}/${ss.length*3}`:` · 完成 ${l.need} 个单元后解锁（现在 ${d} 个）`}</p>
<div class="stories">${ss.map(s=>`<button class="story" data-s="${s.id}"><div class="em">${s.icon}</div><b>${esc(s.t)}</b>${stars(s.id)}</button>`).join('')}</div></div>`}).join('')}
<h2>📖 单元课文</h2><p class="mute">每个单元配套的课文，用到该单元的单词和句子。</p>${A.U.map((u,i)=>`<button class="dl card" style="width:100%;text-align:left;margin:8px 0" data-u="${i}"><span style="font-size:30px">${u.icon}</span><div class="c"><b>${esc(u.art.t)}</b><small>第${i+1}单元 · ${esc(u.zh)} ${A.unlocked(i)?'':'🔒'}</small></div><span>›</span></button>`).join('')}`;
 M.querySelectorAll('.story').forEach(b=>b.onclick=()=>{const s=YY.stories.find(x=>x.id===b.dataset.s);if(!lvOpen(lvOf(s)))return toast(`完成 ${lvOf(s).need} 个单元后解锁这个等级。也可以在「设置」打开自由模式。`,3500);story(M,s,'read')});
 M.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const i=+b.dataset.u;if(!A.unlocked(i))return toast('这个单元还没解锁');M.innerHTML='<button class="chip" id="aBack">← 阅读</button><div id="artBox"></div>';$('aBack').onclick=()=>vRead(M);A.article($('artBox'),A.U[i],null)})}
function story(M,s,tab){const lv=lvOf(s);const gw=XW_BY_STORY[s.id]||[];
 M.innerHTML=`<div class="row" style="justify-content:space-between"><button class="chip" id="sBack">← 阅读</button><span class="tag" style="background:${lv.c};color:#fff;font-size:13px">${lv.icon} ${esc(lv.zh)}</span></div>
<h2 style="margin:10px 0 4px">${s.icon} ${esc(s.t)} ${stars(s.id)}</h2>
<div class="seg" id="sTab" style="margin:6px 0">${[['read','📖 读'],['mem','🧠 背'],['quiz','✅ 测']].map(([k,t])=>`<button data-t="${k}" class="${tab===k?'on':''}">${t}</button>`).join('')}</div><div id="sBody"></div>`;
 $('sBack').onclick=()=>vRead(M);M.querySelectorAll('#sTab button').forEach(b=>b.onclick=()=>story(M,s,b.dataset.t));
 const B=$('sBody');
 if(tab==='read'){B.innerHTML='<div id="artBox"></div><div class="card"><b>📝 生词</b> <span class="mute small">点一下看讲解，这些词会进入「背单词 → 故事生词」</span><div class="glos" style="margin-top:8px">'+gw.map(w=>`<button class="chip" data-gw="${w.k}">${esc(w.zh)} · ${esc(w.en)} · ${esc(w.ru)}</button>`).join('')+'</div></div>';
  A.article($('artBox'),{art:{t:s.t,lines:s.lines}},()=>{markStory(s.id,'r');toast('⭐ 读完了！接下来试试「背」');story(M,s,'mem')});
  B.querySelectorAll('[data-gw]').forEach(b=>b.onclick=()=>A.showWord(b.dataset.gw));return}
 if(tab==='quiz')return quiz(B,s,M);
 memorize(B,s,M)}
function quiz(B,s,M){const gw=XW_BY_STORY[s.id]||[];let i=0,right=0;
 function q(){if(i>=s.q.length){const ok=right>=Math.ceil(s.q.length/2);if(ok){markStory(s.id,'q');confetti();YYfx.win()}
   B.innerHTML=`<div class="done-box"><div class="big">${ok?'🌟':'💪'}</div><h2>答对 ${right}/${s.q.length}</h2><p class="mute">${ok?'理解题过关！':'再读一遍文章，再来试试。'}</p>${gw.length?'<button class="btn main wide" id="gwx">练习这篇的生词</button>':''}<button class="btn wide" style="margin-top:8px" id="rdx">${ok?'去背课文':'回去再读'}</button></div>`;
   const g=$('gwx');if(g)g.onclick=()=>{B.innerHTML='<div id="exBox"></div>';A.runEx($('exBox'),A.genLesson(gw,null,Math.min(12,gw.length*3),['pick','listen','type','rev']),{onQuit:()=>story(M,s,'quiz'),onDone:()=>story(M,s,'quiz'),doneTitle:'生词练习完成！'})};
   $('rdx').onclick=()=>story(M,s,ok?'mem':'read');return}
  const [qq,ops,ans]=s.q[i];const order=shuffle(ops.map((o,j)=>j));
  B.innerHTML=`<div class="card"><div class="mute small">理解题 ${i+1}/${s.q.length}</div><div class="q-t" style="margin-top:6px">${esc(qq)}</div><div class="kh-grid">${order.map((j,k)=>`<button class="kh-a" data-j="${j}" style="background:${KC[k][0]};min-height:70px"><span class="sh">${KC[k][1]}</span><span>${esc(ops[j])}</span></button>`).join('')}</div></div>`;
  B.querySelectorAll('.kh-a').forEach(b=>b.onclick=()=>{const ok=+b.dataset.j===ans;if(ok){right++;YYfx.ok()}else YYfx.no();B.querySelectorAll('.kh-a').forEach(x=>x.classList.add(+x.dataset.j===ans?'win':'dim'));setTimeout(()=>{i++;q()},ok?700:1500)})}
 q()}
function memorize(B,s,M){const p=P();let L=p.set.lang==='en'?'en':'ru',lvl=1;
 const seed=(a,b)=>((a*7919+b*104729)%13)/13;
 function mask(text,li){const parts=String(text).split(/(\s+)/);let wi=0;
  return parts.map(t=>{if(!t.trim())return t;wi++;const m=t.match(/^([«"“(—–-]*)(.*?)([.,!?;:»"”)…]*)$/s);const core=m[2];if(!core)return esc(t);
   const hide=lvl===4||(lvl===2&&seed(li,wi)<.4&&core.length>1)||lvl===3;
   if(!hide||lvl===1)return esc(t);
   const shown=lvl===3?esc([...A.plain(core)][0])+'＿'.repeat(Math.min(5,Math.max(1,[...core].length-1))):'＿＿';
   return esc(m[1])+`<button class="blank" data-full="${esc(core)}">${shown}</button>`+esc(m[3])}).join('')}
 function draw(){B.innerHTML=`<div class="card"><p class="small" style="margin-top:0"><b>背诵四步法：</b>① 全文跟读 3 遍 → ② 挖空背 → ③ 只看首字母背 → ④ 只看中文背。想不起来就点空格偷看一下。</p>
<div class="row"><span class="seg" id="mL"><button data-l="en" class="${L==='en'?'on':''}">英语</button><button data-l="ru" class="${L==='ru'?'on':''}">俄语</button></span></div>
<div class="row" style="margin-top:8px"><span class="seg" id="mV">${[[1,'① 全文'],[2,'② 挖空'],[3,'③ 首字母'],[4,'④ 只看中文']].map(([k,t])=>`<button data-v="${k}" class="${lvl===k?'on':''}">${t}</button>`).join('')}</span></div>
<div id="mLines">${s.lines.map((x,i)=>{const t=L==='en'?x[0]:x[1];return `<div class="art-line"><div class="t">${spk(t,L)}<span class="s">${mask(t,i)}</span></div><div class="zh">${esc(x[2])}</div><div class="row" style="margin-top:4px">${spk(t,L,1)}${A.micBtn(t,L)}</div></div>`}).join('')}</div>
<div class="row" style="margin-top:10px"><button class="chip" id="mAll">▶️ 全文朗读</button></div></div>
<button class="btn main wide" id="mTest">🏁 背诵测试：逐句拼出来</button>`;
  B.querySelectorAll('#mL button').forEach(b=>b.onclick=()=>{L=b.dataset.l;draw()});
  B.querySelectorAll('#mV button').forEach(b=>b.onclick=()=>{lvl=+b.dataset.v;draw()});
  B.querySelectorAll('.blank').forEach(b=>b.onclick=()=>{b.textContent=b.dataset.full;b.classList.add('open');speak(b.dataset.full,L)});
  $('mAll').onclick=async()=>{for(const x of s.lines){await speak(L==='en'?x[0]:x[1],L);await new Promise(r=>setTimeout(r,250))}};
  $('mTest').onclick=()=>{B.innerHTML='<div id="exBox"></div>';A.runEx($('exBox'),s.lines.map(x=>A.sentQ(x,L)),{onQuit:()=>story(M,s,'mem'),doneTitle:'背诵测试完成！',onDone:sc=>{if(sc>=70){markStory(s.id,'m');toast('⭐ 背下来了！太厉害了！')}else toast('还差一点，再背一背（需要 ≥70%）',3000);story(M,s,'mem')}})}}
 draw()}

/* ---------- 视频 ---------- */
function vVideo(M){const yt=q=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q),bl=q=>'https://search.bilibili.com/all?keyword='+encodeURIComponent(q);
 M.innerHTML=`<h2>🎬 视频学习</h2><div class="card"><b>看视频的正确方法（每个视频 10 分钟就够）</b><ol style="margin:8px 0 0;padding-left:22px"><li>第一遍：开中文字幕，看懂故事。</li><li>第二遍：关掉字幕，只听。</li><li>第三遍：一句一暂停，跟着读（影子跟读）。</li><li>把听到的新词在「词库」里搜一搜。</li></ol><p class="mute small" style="margin:8px 0 0">下面是 B站 / YouTube 的搜索链接，会在新页面打开，选一个播放量高的看。</p></div>
${YY.videos.map(c=>`<div class="card"><h3 style="margin-bottom:2px">${esc(c.t)}</h3><p class="mute small" style="margin:0 0 6px">${esc(c.d)}</p>${c.items.map(v=>`<div class="vcard"><span class="tag ${v[1]}">${v[1]==='en'?'EN':'RU'}</span><div class="c"><b>${esc(v[0])}</b></div><a class="b" href="${bl(v[3])}" target="_blank" rel="noopener">B站</a><a class="y" href="${yt(v[2])}" target="_blank" rel="noopener">YouTube</a></div>`).join('')}</div>`).join('')}`}

/* ---------- 成就 ---------- */
function badges(){const p=P();const seen=Object.keys(p.seen).length,du=doneUnits(),st=p.story||{};const read=Object.values(st).filter(x=>x.r).length,memd=Object.values(st).filter(x=>x.m).length;
 p.maxStreak=Math.max(p.maxStreak||0,A.streakNow());
 return [['🌱','第一步','学会第 1 个词',seen>=1],['📘','小词库','学会 30 个词',seen>=30],['📚','大词库','学会 100 个词',seen>=100],['🔥','三天坚持','连续学习 3 天',p.maxStreak>=3],['🔥','一周坚持','连续学习 7 天',p.maxStreak>=7],['💎','月度坚持','连续学习 30 天',p.maxStreak>=30],
  ['🏁','第一单元','通过第 1 单元测验',du>=1],['🎓','半程','通过 5 个单元',du>=5],['👑','全部通关','通过全部单元',du>=A.U.length],['🧸','小读者','读完 5 篇故事',read>=5],['🧠','背诵达人','背下 3 篇故事',memd>=3],['🎯','抢答高手','抢答一局 8000 分',(p.best_kahoot||0)>=8000],['⚡','经验 500','累计 500 经验',p.xp>=500],['✅','神准','答题 50 次以上且正确率 ≥90%',p.stat.n>=50&&p.stat.ok/p.stat.n>=.9]]}
function setExtra(M){const ex=$('setExtra');if(!ex)return;const p=P();const b=badges();
 ex.insertAdjacentHTML('beforebegin',`<div class="card"><b>🏅 成就（${b.filter(x=>x[3]).length}/${b.length}）</b><div class="badges" style="margin-top:8px">${b.map(x=>`<div class="badge ${x[3]?'':'off'}"><div class="e">${x[0]}</div><b>${x[1]}</b><div class="mute">${x[2]}</div></div>`).join('')}</div></div>
<div class="card"><b>音效</b><p class="mute small">答对、答错、完成时的提示音。</p><button class="btn ${p.set.sound===false?'':'main'}" id="sSnd">${p.set.sound===false?'🔇 已关闭（点击打开）':'🔊 已打开（点击关闭）'}</button></div>`);
 $('sSnd').onclick=()=>{p.set.sound=p.set.sound===false;A.save();A.route('set')}}

/* ---------- 挂到主程序 ---------- */
window.YYviews=Object.assign(window.YYviews||{},{game:vGame,art:vRead,video:vVideo});
const UC=['#16a34a','#0ea5e9','#f59e0b','#ec4899','#14b8a6','#8b5cf6','#ef4444','#2563eb','#d946ef','#ea580c'];
function colorPath(M){M.querySelectorAll('.unit-h').forEach((h,i)=>{if(!h.classList.contains('lock'))h.style.background=`linear-gradient(135deg,${UC[i%UC.length]},${UC[i%UC.length]}bb)`});
 M.querySelectorAll('.node').forEach(n=>{if(n.classList.contains('lock')||n.classList.contains('done'))return;const c=UC[+n.dataset.u%UC.length];n.style.background=c;n.style.boxShadow=`0 6px 0 ${c}99`})}
window.YYafter=function(t,M){if(t==='path'){colorPath(M);mascot(M)}if(t==='set')setExtra(M)};
})();
