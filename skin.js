/* 双语通 — 与 physics50/50 相同的设计：侧边栏 + 首页仪表盘 */
(function(){
const A=window.YYA;if(!A)return;
const $=id=>document.getElementById(id);const esc=A.esc;const P=()=>A.P();
const STEPK=['w','p','s','g','a','t'];
const UC=['#2e8f8c','#2f6fb5','#7466cf','#d9902a','#2c9a5a','#d2502a','#3d8fa0','#1c2d48','#b0569a','#5a7d2a'];
const NAV=[['home','⌂','首页'],['path','🗺','学习路线'],['game','🧠','背单词'],['art','📚','阅读'],['pron','🗣','发音'],['gram','📐','语法'],['dict','🔎','词库'],['cog','🔗','英俄同源'],['video','🎬','视频'],['set','⚙','设置'],['adm','👑','管理']];
const TITLE={home:'首页',path:'学习路线',unit:'学习路线',game:'背单词',art:'阅读',pron:'发音',gram:'语法',dict:'词库',cog:'英俄同源',video:'视频',set:'设置',adm:'管理'};
let CUR='home';

/* 样式（最后加载，盖过旧样式） */
const lk=document.createElement('link');lk.rel='stylesheet';lk.href='skin.css?v=1';document.head.appendChild(lk);
if(!document.querySelector('link[href*="Montserrat"]')){const f=document.createElement('link');f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&display=swap';document.head.appendChild(f)}
const mt=document.querySelector('meta[name=theme-color]');if(mt)mt.content='#1c2d48';

/* ---------- 框架 ---------- */
document.body.classList.add('sk');
const app=document.createElement('div');app.id='skApp';app.hidden=true;
app.innerHTML=`<aside id="side" aria-label="菜单"><div class="skAv" id="skAv">AЯ</div><div class="skHi" id="skHi">你好！</div><div class="skCls" id="skCls"></div>
<nav id="skNav">${NAV.map(([id,ic,t])=>`<button data-p="${id}"${id==='adm'?' hidden':''}><span class="ic" aria-hidden="true">${ic}</span><span>${t}</span><span class="bd" hidden></span></button>`).join('')}</nav>
<div class="skPromo"><div class="fx">Aa</div><b>今日背词</b><p>每天几分钟，卡片 + 抢答，越背越牢</p><button id="skPlay">开始</button></div>
<button class="skOut" id="skOut">退出登录</button></aside>
<div id="skMain"><div id="skTop"><div class="skTop1"><button id="skBurger" aria-label="菜单">☰</button><h1 id="skTitle">首页</h1></div><span class="skPill" id="skPill"></span></div></div>`;
const main=$('main');document.body.insertBefore(app,main);$('skMain').appendChild(main);

function mark(t){CUR=t;$('skTitle').textContent=TITLE[t]||'';document.querySelectorAll('#skNav button').forEach(b=>b.classList.toggle('on',b.dataset.p===(t==='unit'?'path':t)));document.body.classList.remove('skOpen');refresh()}
function go(p){A.route(p);window.scrollTo(0,0)}
document.querySelectorAll('#skNav button').forEach(b=>b.onclick=()=>go(b.dataset.p));
$('skBurger').onclick=e=>{e.stopPropagation();document.body.classList.toggle('skOpen')};
document.addEventListener('click',e=>{if(document.body.classList.contains('skOpen')&&!e.target.closest('#side')&&!e.target.closest('#skBurger'))document.body.classList.remove('skOpen')});
$('skPlay').onclick=()=>{go('game');setTimeout(()=>{const d=$('gDaily');if(d)d.click()},60)};
$('skOut').onclick=()=>$('logoutBtn').click();

/* 路由钩子 */
const prevAfter=window.YYafter;
window.YYafter=function(t,M,a){if(prevAfter)prevAfter(t,M,a);mark(t)};
window.YYviews=Object.assign(window.YYviews||{},{home:drawHome});
const prevStart=window.YYstart;
window.YYstart=function(){prevStart();app.hidden=false;A.route('home')};

/* ---------- 数据 ---------- */
const dk=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function dueCount(){const now=Date.now(),s=P().srs;return Object.values(s).filter(v=>v&&v[1]<=now).length}
function stepsDone(u){const st=P().units[u.id]||{};return STEPK.filter(k=>k==='t'?(st.t||0)>=70:!!st[k]).length}
function nextUnit(){for(let i=0;i<A.U.length;i++){if(!A.unitDone(A.U[i]))return A.unlocked(i)?i:-1}return -1}
function first(n){return String(n||'').trim().split(/\s+/)[0]||''}
function initials(n){n=String(n||'').trim();if(!n)return 'AЯ';if(/[一-鿿]/.test(n))return n.slice(-2);return n.split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()}

/* ---------- 首页 ---------- */
function drawHome(M){
 const p=P(),nm=($('hello').textContent||'').trim();
 const hr=new Date().getHours(),hi=hr<5?'夜深了':hr<11?'早上好':hr<14?'中午好':hr<18?'下午好':'晚上好';
 const due=dueCount(),seen=Object.keys(p.seen).length,total=A.ALL.length,done=A.U.filter(A.unitDone).length;
 const td=p.days[A.today()]||0,acc=p.stat.n?Math.round(p.stat.ok/p.stat.n*100):null,sk=A.streakNow();
 const nu=nextUnit(),u=nu>=0?A.U[nu]:null;
 // 本周
 const DN=['一','二','三','四','五','六','日'];const mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
 const wk=DN.map((_,i)=>{const d=new Date(mon);d.setDate(mon.getDate()+i);return p.days[dk(d)]||0});
 const mx=Math.max(1,...wk),ti=(new Date().getDay()+6)%7,wsum=wk.reduce((a,b)=>a+b,0);
 // 掌握程度
 const lv=[0,0,0];Object.values(p.srs).forEach(v=>{const b=v[0];lv[b>=5?2:b>=2?1:0]++});
 const nw=Math.max(0,total*2-lv[0]-lv[1]-lv[2]);
 const parts=[['刚学',lv[0],'#d9902a','需要多复习'],['熟悉',lv[1],'#2f6fb5','已经复习过几次'],['牢记',lv[2],'#2e8f8c','长期记住了']];
 const sum=lv[0]+lv[1]+lv[2];let off=0;const C=2*Math.PI*52;
 const arcs=sum?parts.filter(x=>x[1]).map(([,n,c])=>{const L=n/sum*C;const s=`<circle cx="70" cy="70" r="52" fill="none" stroke="${c}" stroke-width="20" stroke-dasharray="${L} ${C-L}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=L;return s}).join(''):'';
 // 易错词
 const weak=Object.entries(p.mist).sort((a,b)=>b[1]-a[1]).slice(0,6).map(([id,n])=>{const [k,l]=id.split('|');const w=A.BYK[k];return w?{w,l,n}:null}).filter(Boolean);
 M.innerHTML=`<div class="skHero"><h2>${hi}${nm?'，'+esc(first(nm)):''}！</h2>
<p>${due?`有 <b>${due}</b> 个词到了复习时间，趁热巩固一下。`:u?`继续第 ${nu+1} 单元「${esc(u.zh)}」，已完成 ${stepsDone(u)}/6 步。`:'所有单元都完成了，太棒了！去阅读里读故事吧。'}</p>
<button class="go" id="hGo">▶ ${u?'继续学习':'去阅读'}</button><button class="go alt" id="hDaily">🧠 今日背词</button>
<div class="skTiles" aria-hidden="true"><span style="left:0;top:8px;width:84px;height:84px;background:#8fd0c8;color:#1c4f5e;--r:-6deg">A</span><span style="left:118px;top:36px;width:110px;height:110px;background:#f4f6f9;color:#1c2d48;font-size:46px;--r:4deg">Я</span><span style="right:0;top:0;width:74px;height:74px;background:#a99be8;color:#fff;--r:5deg">Ж</span><span style="left:30px;top:128px;width:70px;height:70px;background:#eef1f5;color:#1c2d48;font-size:24px;--r:-4deg">th</span><span style="right:6px;top:118px;width:68px;height:68px;background:#f0b43c;color:#fff;--r:6deg">ё</span><span style="left:226px;top:166px;width:44px;height:44px;border-radius:50%;background:#e7ebf1;color:#1c2d48;font-size:20px">文</span></div></div>
<div class="skStats">
<div class="skStat mint"><div class="si">📚</div><div class="sl">已学单词</div><div class="sv">${seen}</div><div class="ss">共 ${total} 个核心词</div></div>
<div class="skStat"><div class="si">⚡</div><div class="sl">经验值</div><div class="sv">${p.xp}</div><div class="ss">今天 +${td}${td>=30?' · 目标达成 ✓':' · 目标 30'}</div></div>
<div class="skStat"><div class="si">🏆</div><div class="sl">完成单元</div><div class="sv">${done}<small style="font-size:18px;color:var(--mute)">/${A.U.length}</small></div><div class="ss">${acc==null?'还没做练习':'正确率 '+acc+'%'}</div></div>
<div class="skStat lav"><div class="si">🔥</div><div class="sl">连续学习</div><div class="sv">${sk}</div><div class="ss">天</div></div></div>
<div class="skRow"><div class="card"><h3>本周学习</h3><div class="mute" style="font-size:14px;margin-top:4px">每天获得的经验值 · 本周共 ${wsum}</div>
<div class="skBars">${wk.map((c,i)=>`<div>${c?`<b>${c}</b>`:''}<i class="${c?'':'z'}" style="height:${c?Math.max(10,c/mx*120):6}px"></i><small style="${i===ti?'color:var(--ink);font-weight:700':''}">周${DN[i]}</small></div>`).join('')}</div></div>
<div class="card"><h3>单词掌握程度</h3>${sum?`<div class="skDonut"><svg viewBox="0 0 140 140"><circle cx="70" cy="70" r="52" fill="none" stroke="#e6ebf2" stroke-width="20"/>${arcs}<text x="70" y="72" text-anchor="middle" font-family="Montserrat" font-weight="800" font-size="28" fill="#1d2b45">${sum}</text><text x="70" y="91" text-anchor="middle" font-size="13" fill="#6c7890">个词</text></svg>
<div class="skLeg">${parts.map(([n,c,col,d])=>`<div><i style="background:${col}"></i><span><b>${n}</b><small>${d}</small></span><b>${c}</b></div>`).join('')}<small class="mute">英语、俄语分开计算 · 还有 ${nw} 个没练过</small></div></div>`:'<p class="skEmpty">做过练习或背过单词后，这里会显示你记住了多少。</p>'}</div></div>
<div class="card skCard skWeak"><div class="row" style="justify-content:space-between"><h3>最容易错的词</h3>${weak.length?'<button class="btn main" id="hMist">错题复习</button>':''}</div>${weak.length?weak.map((x,i)=>`<div class="wr" data-i="${i}"><span><b>${esc(x.l==='ru'?A.plain(x.w.ru):x.w.en)}</b> <small>${x.l==='ru'?'俄语':'英语'} · ${esc(x.w.zh)}</small></span><span class="skMiss">错 ${x.n}</span><button class="spk ${x.l==='ru'?'ru':''}" data-say="${i}" aria-label="朗读">🔊</button></div>`).join(''):'<p class="skEmpty">做练习时答错的词会出现在这里，方便集中复习。</p>'}</div>
<div class="card skCard"><h3>我的单元</h3><div class="skUnits">${A.U.map((un,i)=>{const n=stepsDone(un),lkd=!A.unlocked(i),c=UC[i%UC.length];return `<button class="skU ${lkd?'lock':''}" data-u="${i}"><span class="ui" style="background:${lkd?'#9aa6b8':c}">${lkd?'🔒':i+1}</span><span style="flex:1;min-width:0"><b>${un.icon} ${esc(un.zh)}</b><small>${n}/6 步${A.unitDone(un)?' · ✓ 已完成':''}</small><span class="tr"><i style="width:${n/6*100}%;background:${c}"></i></span></span></button>`}).join('')}</div></div>`;
 $('hGo').onclick=()=>{if(u){const st=P().units[u.id]||{};const s=STEPK.find(k=>k==='t'?(st.t||0)<70:!st[k])||'w';A.route('unit',{i:nu,s})}else go('art')};
 $('hDaily').onclick=()=>$('skPlay').click();
 const hm=$('hMist');if(hm)hm.onclick=()=>{go('game');setTimeout(()=>A.startGame('mist'),60)};
 M.querySelectorAll('.wr').forEach(r=>r.onclick=e=>{const x=weak[+r.dataset.i];if(e.target.closest('[data-say]')){const b=e.target.closest('[data-say]');A.speak(x.l==='ru'?x.w.ru:x.w.en,x.l,false,b);return}A.showWord(x.w.k)});
 M.querySelectorAll('.skU').forEach(b=>b.onclick=()=>{const i=+b.dataset.u;if(!A.unlocked(i)){A.toast('先完成上一个单元的测验（70分以上）就能解锁');return}const st=P().units[A.U[i].id]||{};A.route('unit',{i,s:STEPK.find(k=>k==='t'?(st.t||0)<70:!st[k])||'w'})});
}

/* ---------- 侧边栏刷新 ---------- */
function refresh(){
 const nm=($('hello').textContent||'').trim();
 $('skAv').textContent=initials(nm);$('skHi').textContent=nm?`你好，${first(nm)}！`:'你好！';
 $('skCls').textContent=window.YY_ADMIN?'管理员':nm?'学员':'';
 const ob=document.querySelector('#tabs button[data-t=adm]');document.querySelector('#skNav button[data-p=adm]').hidden=!ob||ob.hidden;
 const due=dueCount(),bd=document.querySelector('#skNav button[data-p=game] .bd');bd.hidden=!due;bd.textContent=due;
 $('skPill').innerHTML=`🔥 <b>${A.streakNow()}</b> <span class="hide">天 · </span>⚡ <b>${P().xp}</b><span class="hide"> · 📚 <b>${Object.keys(P().seen).length}</b></span>`;
}
setInterval(()=>{if(!app.hidden)refresh()},1500);
})();
