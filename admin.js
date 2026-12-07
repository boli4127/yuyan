/* 双语通 · 登录、同步、管理员面板、PDF 账号卡 */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const g=(k,d)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const CFG=window.YY_CFG||{};
const SITE=location.origin+location.pathname.replace(/index\.html$/,'');
async function rpc(fn,args){
 const h={'Content-Type':'application/json',apikey:CFG.key};if(/^eyJ/.test(CFG.key||''))h.Authorization='Bearer '+CFG.key;
 const r=await fetch(String(CFG.url).replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:h,body:JSON.stringify(args||{})});
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok){const m=(j&&j.message)||('HTTP '+r.status);const e=new Error(m);e.code=m;throw e}
 return j}
let SESS=g('yy-sess',null),ADMIN=false,lastSent='',writing=false,ACC=[],STU=[],SEC={};

/* ---------- 同步 ---------- */
async function push(force){if(!SESS||writing)return;const P=YYP.get();const s=JSON.stringify(P);if(s===lastSent&&!force)return;writing=true;
 try{await rpc('yy_me_save',{t:SESS.token,d:Object.assign({},P,{acct:{name:SESS.name,login:SESS.login},upd:Date.now()})});lastSent=s}catch(e){if(e.code==='auth'){writing=false;return expired()}}writing=false}
function expired(){try{localStorage.removeItem('yy-sess')}catch(e){}location.reload()}
async function afterLogin(){
 ADMIN=SESS.role==='admin';window.YY_ADMIN=ADMIN;
 let d=null;try{d=await rpc('yy_me_get',{t:SESS.token})}catch(e){if(e.code==='auth')return expired()}
 const owner=g('yy-uid',null);
 if(owner!==SESS.login){try{localStorage.removeItem('yy-p')}catch(e){}YYP.set({})}
 if(d&&d.xp!=null){const loc=YYP.get();if(owner!==SESS.login||(d.xp||0)>(loc.xp||0)){delete d.acct;delete d.upd;YYP.set(d)}}
 localStorage.setItem('yy-uid',JSON.stringify(SESS.login));
 $('hello').textContent=SESS.name||SESS.login;
 document.querySelector('#tabs button[data-t=adm]').hidden=!ADMIN;
 $('logoutBtn').onclick=logout;
 YYstart();
 await push(true);
 setInterval(()=>push(false),6000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')push(false)});
 addEventListener('pagehide',()=>push(false))}
async function logout(){if(!confirm('确定退出登录吗？'))return;await push(true);try{await rpc('yy_logout',{t:SESS.token})}catch(e){}
 ['yy-sess','yy-uid','yy-p'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});location.reload()}

/* ---------- 登录页 ---------- */
async function gate(){
 const d=document.createElement('div');d.id='gate';document.body.appendChild(d);
 d.innerHTML='<form><div class="flags">🇬🇧 🇷🇺</div><h2>双语通</h2><p class="mute">正在连接…</p></form>';
 if(!CFG.url||!CFG.key){d.querySelector('p').textContent='网站还没设置好：请在 config.js 里填写 Supabase 地址和密钥。';return}
 let setup=false;try{setup=!(await rpc('yy_admin_exists'))}catch(e){d.querySelector('p').innerHTML='连接服务器失败。<br>如果你是网站管理员：请确认已在 Supabase 里运行 setup.sql。<br><button class="btn" onclick="location.reload()">重试</button>';return}
 d.innerHTML=`<form id="gForm" autocomplete="on"><div class="flags">🇬🇧 🇷🇺</div><h2>${setup?'创建管理员账号':'双语通 · 登录'}</h2>
<p class="mute" style="margin:0">${setup?'这是第一次打开网站。请为自己设置登录名和密码（至少6位），以后用它登录并为朋友开账号。':'用中文学英语和俄语。请输入管理员给你的登录名和密码。'}</p>
<label>登录名<input id="gUser" name="username" autocomplete="username" required autocapitalize="off" autocorrect="off" spellcheck="false"></label>
<label>密码<input id="gPass" name="password" type="password" autocomplete="${setup?'new-password':'current-password'}" required minlength="${setup?6:1}"></label>
${setup?'<label>再输入一次密码<input id="gPass2" type="password" autocomplete="new-password" required></label>':''}
<p id="gErr" role="alert"></p><button class="btn main wide" type="submit">${setup?'创建并登录':'登录'}</button>
${setup?'':'<p class="mute small" style="margin:12px 0 0">没有账号？请联系网站管理员。</p>'}</form>`;
 $('gForm').onsubmit=async e=>{e.preventDefault();const l=$('gUser').value.trim().toLowerCase(),p=$('gPass').value;const err=t=>{$('gErr').textContent=t;$('gPass').value=''};
  const btn=$('gForm').querySelector('button[type=submit]');btn.disabled=true;let r=null;
  try{if(setup){if(p!==$('gPass2').value){btn.disabled=false;return err('两次密码不一样')}r=await rpc('yy_admin_setup',{l,p})}else r=await rpc('yy_login',{l,p})}
  catch(x){btn.disabled=false;return err(x.code==='too_short'?'密码至少 6 位':x.code==='admin_exists'?'管理员已存在，请刷新页面':x.code==='bad_login'?'登录名太短':'网络错误，请重试')}
  btn.disabled=false;if(!r)return err('登录名或密码错误');
  SESS=r;localStorage.setItem('yy-sess',JSON.stringify(r));d.remove();afterLogin()};
 setTimeout(()=>{const u=$('gUser');if(u)u.focus()},100)}

/* ---------- 管理员面板 ---------- */
let view='acc',msg='',sel=new Set(),stuSel=null;
window.YYadmin=function(M){if(!ADMIN){M.innerHTML='';return}
 M.innerHTML=`<div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">👑 管理</h2><span class="seg" id="av"><button data-v="acc" class="${view==='acc'?'on':''}">账号</button><button data-v="stu" class="${view==='stu'?'on':''}">学习情况</button></span></div>
<p class="mute small" style="margin:6px 0 0">在这里给朋友开账号。陌生人没有账号就进不了网站。</p></div><div id="ab"><p class="mute">加载中…</p></div>`;
 M.querySelectorAll('#av button').forEach(b=>b.onclick=()=>{view=b.dataset.v;stuSel=null;YYadmin(M)});
 load().then(draw)};
async function load(){try{const t=SESS.token;const [a,s]=await Promise.all([rpc('yy_adm_accounts',{t}),rpc('yy_adm_students',{t})]);
  ACC=a||[];SEC={};ACC.forEach(x=>SEC[x.login]=x.pw);STU=s||[]}catch(e){if(e.code==='auth')return expired();msg='网络错误，数据没有刷新'}}
function draw(){if(view==='stu')return stuSel?drawOne(stuSel):drawStu();drawAcc()}
const TR={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'e','ж':'zh','з':'z','и':'i','й':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'h','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ъ':'','ы':'y','ь':'','э':'e','ю':'yu','я':'ya','ә':'a','ғ':'g','қ':'k','ң':'n','ө':'o','ұ':'u','ү':'u','һ':'h','і':'i'};
function translit(n){return [...n.toLowerCase()].map(c=>TR[c]!==undefined?TR[c]:/[a-z0-9]/.test(c)?c:c===' '?'.':'').join('').replace(/\.+/g,'.').replace(/^\.|\.$/g,'').slice(0,16)}
function genPw(){const a='abcdefghjkmnpqrstuvwxyz23456789';const r=crypto.getRandomValues(new Uint32Array(7));return [...r].map(x=>a[x%a.length]).join('')}
function credText(a){return `双语通 · 英语+俄语学习网站\n网址：${SITE}\n\n姓名：${a.name}\n登录名：${a.login}\n密码：${a.pw}\n\n打开网址，输入登录名和密码即可开始学习。请不要把账号给别人。`}
function drawAcc(){const box=$('ab');if(!box)return;const list=ACC.slice();const seen={};STU.forEach(s=>seen[s.login]=s);
 box.innerHTML=`<div class="card"><h3>开新账号</h3><p class="mute small">每行写一个朋友的名字（中文也可以）。如果想自己定登录名，写成「名字, 登录名」。登录名和密码会自动生成。</p>
<textarea id="nNames" rows="4" style="width:100%;font-size:17px;padding:10px;border:2px solid var(--line);border-radius:14px" placeholder="例如：&#10;王丽&#10;Aigerim&#10;张伟, zhangwei"></textarea>
<div class="row" style="margin-top:8px"><input id="nCls" placeholder="分组／备注（可不填）" style="flex:1 1 180px;font-size:16px;padding:10px;border:2px solid var(--line);border-radius:12px"><button class="btn main" id="nMake">开账号</button></div>
${msg?`<p class="verdict">${esc(msg)}</p>`:''}</div>
<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">账号（${list.length}）</h3><div class="row"><button class="btn" id="cpAll" ${list.length?'':'disabled'}>${sel.size?'复制选中的':'全部复制'}</button><button class="btn main" id="pdfAll" ${list.length?'':'disabled'}>${sel.size?'选中的':'全部'}下载 PDF</button></div></div>
<p class="mute small" id="aNote">发给朋友：点他名字旁边的「PDF」，文件里只有他自己的登录名和密码，可以直接用微信/WhatsApp 转发。</p>
${list.length?list.map(a=>`<div class="acc" data-l="${esc(a.login)}"><input type="checkbox" class="aS" ${sel.has(a.login)?'checked':''} style="width:22px;height:22px;margin-top:3px"><div><b>${esc(a.name)}</b> ${a.cls?`<span class="mute small">${esc(a.cls)}</span>`:''} · ${seen[a.login]?'<span style="color:var(--ok)" class="small">已登录过</span>':'<span class="mute small">还没登录</span>'}<div class="cred"><span>登录名：${esc(a.login)}</span><span>密码：${esc(a.pw)}</span></div></div>
<div class="acts"><button class="chip" data-a="pdf">PDF</button><button class="chip" data-a="copy">复制</button><button class="chip" data-a="reset">重设密码</button><button class="chip" data-a="del">删除</button></div></div>`).join(''):'<p class="mute">还没有账号</p>'}</div>`;
 $('nMake').onclick=make;
 box.querySelectorAll('.aS').forEach(c=>c.onchange=()=>{const l=c.closest('.acc').dataset.l;c.checked?sel.add(l):sel.delete(l);drawAcc()});
 const chosen=()=>(sel.size?list.filter(a=>sel.has(a.login)):list);
 $('cpAll').onclick=()=>copy(chosen().map(credText).join('\n\n——————\n\n'));
 $('pdfAll').onclick=()=>savePdf('双语通 账号.pdf',chosen(),false);
 box.querySelectorAll('.acc .chip').forEach(b=>b.onclick=async()=>{const l=b.closest('.acc').dataset.l;const a=ACC.find(x=>x.login===l);if(!a)return;
  if(b.dataset.a==='pdf')savePdf(`${a.name} 双语通账号.pdf`,[a],true);
  else if(b.dataset.a==='copy')copy(credText(a));
  else if(b.dataset.a==='reset'){const pw=genPw();try{await rpc('yy_adm_reset',{t:SESS.token,l,p:pw})}catch(e){msg='出错了，没有保存';return drawAcc()}a.pw=pw;msg=`${a.name} 的新密码：${pw}（旧密码已失效）`;drawAcc()}
  else if(b.dataset.a==='del'){if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='再点一次确认删除';return}try{await rpc('yy_adm_delete',{t:SESS.token,l})}catch(e){msg='出错了，没有删除';return drawAcc()}ACC=ACC.filter(x=>x.login!==l);STU=STU.filter(x=>x.login!==l);sel.delete(l);msg=`已删除 ${a.name}`;drawAcc()}})}
async function make(){const lines=$('nNames').value.split('\n').map(x=>x.trim()).filter(Boolean);const cls=$('nCls').value.trim();if(!lines.length)return;
 const btn=$('nMake');btn.disabled=true;btn.textContent='正在创建…';const taken=new Set(ACC.map(a=>a.login));const made=[];
 for(const line of lines){let [nm,lg]=line.split(/[,，]/).map(x=>x&&x.trim());let l;
  if(lg){l=lg.toLowerCase().replace(/[^a-z0-9._-]/g,'');if(!l||taken.has(l)){msg=`登录名「${lg}」不可用（只能用英文字母和数字，且不能重复）`;break}}
  else{const base=translit(nm)||'xuesheng';do{l=base+(10+Math.floor(Math.random()*90))}while(taken.has(l))}
  taken.add(l);const pw=genPw();
  try{await rpc('yy_adm_create',{t:SESS.token,l,n:nm,c:cls,p:pw});ACC.unshift({login:l,name:nm,cls,pw,created:Date.now()});made.push(l)}
  catch(e){msg=e.code==='login_taken'?`登录名 ${l} 已被占用`:'出错了，没有保存';break}}
 if(made.length){msg=`已开 ${made.length} 个账号。点「PDF」把账号发给朋友。`;sel=new Set(made);$('nNames').value=''}
 drawAcc()}
async function copy(t){const n=$('aNote');try{await navigator.clipboard.writeText(t);if(n)n.textContent='✅ 已复制，可以粘贴到微信 / WhatsApp。'}catch(e){if(n)n.textContent='复制失败，请用 PDF。'}}

/* 学习情况 */
const UN=YY.units;
function summary(d){d=d||{};const st=d.stat||{};const done=UN.filter(u=>((d.units||{})[u.id]||{}).t>=70).length;
 return {xp:d.xp||0,streak:(d.streak||{}).n||0,last:(d.streak||{}).last||'',done,words:Object.keys(d.seen||{}).length,acc:st.n?Math.round(st.ok/st.n*100):null,n:st.n||0,mist:Object.keys(d.mist||{}).length}}
function ago(t){if(!t)return '—';const m=Math.round((Date.now()-t)/60000);if(m<1)return '刚刚';if(m<60)return m+' 分钟前';const h=Math.round(m/60);if(h<24)return h+' 小时前';return Math.round(h/24)+' 天前'}
function drawStu(){const box=$('ab');if(!box)return;const nm={};ACC.forEach(a=>nm[a.login]=a.name);
 const rows=STU.map(s=>({l:s.login,n:nm[s.login]||s.login,upd:s.upd,...summary(s.data)})).sort((a,b)=>(b.upd||0)-(a.upd||0));
 box.innerHTML=`<div class="card scroll"><h3>学习情况（${rows.length} 人登录过）</h3>${rows.length?`<table><tr><th>姓名</th><th>最近</th><th>⚡经验</th><th>🔥连续</th><th>单元</th><th>词</th><th>正确率</th></tr>${rows.map(r=>`<tr data-l="${esc(r.l)}" style="cursor:pointer"><td><b>${esc(r.n)}</b></td><td class="small">${ago(r.upd)}</td><td>${r.xp}</td><td>${r.streak}</td><td>${r.done}/${UN.length}</td><td>${r.words}</td><td>${r.acc==null?'—':r.acc+'%'}</td></tr>`).join('')}</table>`:'<p class="mute">还没有人登录学习。</p>'}<button class="btn" id="rf">🔄 刷新</button></div>`;
 box.querySelectorAll('tr[data-l]').forEach(t=>t.onclick=()=>{stuSel=t.dataset.l;drawOne(stuSel)});
 $('rf').onclick=()=>load().then(draw)}
function drawOne(l){const box=$('ab');const s=STU.find(x=>x.login===l);if(!s){stuSel=null;return drawStu()}const a=ACC.find(x=>x.login===l)||{};const d=s.data||{};const m=summary(d);
 const byk={};UN.forEach(u=>u.words.forEach(w=>byk[w.k]=w));
 box.innerHTML=`<div class="card"><button class="chip" id="bk">← 全部学员</button><h2 style="margin-top:10px">${esc(a.name||l)}</h2>
<p>最近学习：${ago(s.upd)} · 经验 ⚡${m.xp} · 连续 🔥${m.streak} 天 · 学过 ${m.words} 个词 · 答题 ${m.n} 次，正确率 ${m.acc==null?'—':m.acc+'%'}</p>
<h3>单元进度</h3><table><tr><th>单元</th><th>完成的步骤</th><th>测验</th></tr>${UN.map((u,i)=>{const x=(d.units||{})[u.id]||{};return `<tr><td>${u.icon} ${i+1}. ${esc(u.zh)}</td><td>${['w','p','s','g','a'].filter(k=>x[k]).length}/5</td><td>${x.t!=null?x.t+'%':'—'}</td></tr>`}).join('')}</table>
<h3>错题本（${m.mist}）</h3><p>${Object.keys(d.mist||{}).map(k=>{const [kk,lg]=k.split('|');const w=byk[kk];return w?`<span class="tag ${lg}" style="margin:2px;font-size:14px">${esc(w[lg])}（${esc(w.zh)}）</span>`:''}).join(' ')||'<span class="mute">没有</span>'}</p></div>`;
 $('bk').onclick=()=>{stuSel=null;drawStu()}}

/* 修改管理员密码（显示在“设置”页） */
window.YYsetExtra=function(el){if(!SESS)return;el.innerHTML=`<div class="card"><b>账号</b><p class="small">当前登录：${esc(SESS.name||SESS.login)}（${esc(SESS.login)}）${ADMIN?' · 管理员':''}</p>${ADMIN?`<details><summary style="cursor:pointer;font-weight:800">修改我的密码</summary><input id="op" type="password" placeholder="旧密码" class="inp" style="margin-top:8px;font-size:17px"><input id="np" type="password" placeholder="新密码（至少6位）" class="inp" style="margin-top:8px;font-size:17px"><button class="btn main" id="cp" style="margin-top:8px">保存</button><p id="cpm"></p></details>`:'<p class="mute small">忘记密码请联系管理员重设。</p>'}</div>`;
 const b=$('cp');if(b)b.onclick=async()=>{try{const ok=await rpc('yy_change_pw',{t:SESS.token,old:$('op').value,p:$('np').value});$('cpm').textContent=ok?'✅ 密码已修改':'旧密码不对'}catch(e){$('cpm').textContent=e.code==='too_short'?'新密码至少 6 位':'出错了'}}};

/* ---------- PDF 账号卡 ---------- */
const FONT='"PingFang SC","Hiragino Sans GB","Noto Sans SC","Microsoft YaHei","PT Sans",sans-serif';
function wrap(c,t,maxW){const L=[];let cur='';for(const ch of [...t]){const n=cur+ch;if(c.measureText(n).width>maxW&&cur){L.push(cur);cur=ch.trim()?ch:''}else cur=n}if(cur)L.push(cur);return L}
function fit(c,t,w,size,weight){let f=size;c.font=`${weight} ${f}px ${FONT}`;while(c.measureText(t).width>w&&f>14){f-=2;c.font=`${weight} ${f}px ${FONT}`}}
function card(c,x,y,w,h,a,big){const pad=big?50:30,k=big?1.6:1;
 c.fillStyle='#fff';c.fillRect(x,y,w,h);
 c.fillStyle='#16a34a';c.fillRect(x,y,w,big?14:9);
 c.fillStyle='#1f2937';fit(c,a.name,w-2*pad,Math.round(32*k),800);let yy=y+pad+Math.round(32*k);c.fillText(a.name,x+pad,yy);
 yy+=Math.round(30*k);c.fillStyle='#6b7280';c.font=`400 ${Math.round(17*k)}px ${FONT}`;c.fillText('双语通 · 英语 + 俄语',x+pad,yy);
 yy+=Math.round(46*k);
 const row=(lab,val,size)=>{c.fillStyle='#6b7280';c.font=`400 ${Math.round(18*k)}px ${FONT}`;c.fillText(lab,x+pad,yy);const lw=c.measureText(lab).width+12;
  c.fillStyle='#111827';fit(c,val,w-2*pad-lw,size,800);c.fillText(val,x+pad+lw,yy);yy+=Math.round(44*k)};
 row('登录名：',a.login,Math.round(26*k));row('密　码：',a.pw||'—',Math.round(32*k));
 c.fillStyle='#2563eb';c.font=`700 ${Math.round(16*k)}px ${FONT}`;wrap(c,'网址：'+SITE,w-2*pad).slice(0,2).forEach(l=>{c.fillText(l,x+pad,yy);yy+=Math.round(22*k)});
 c.fillStyle='#6b7280';c.font=`400 ${Math.round(15*k)}px ${FONT}`;yy+=4;wrap(c,'打开网址 → 输入登录名和密码。账号只给你本人用。',w-2*pad).forEach(l=>{c.fillText(l,x+pad,yy);yy+=Math.round(21*k)})}
function page(){const cv=document.createElement('canvas');cv.width=1240;cv.height=1754;const c=cv.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,1240,1754);c.textBaseline='alphabetic';return [cv,c]}
async function savePdf(name,list,single){const n=$('aNote');if(n)n.textContent='正在生成 PDF…';
 try{await document.fonts.ready}catch(e){}
 const pages=[];const M=80,W=1240-2*M;
 if(single){const [cv,c]=page();c.fillStyle='#1f2937';c.font=`800 54px ${FONT}`;c.fillText('🇬🇧 🇷🇺 双语通 · 登录信息',M,M+60);
  c.fillStyle='#6b7280';c.font=`400 26px ${FONT}`;wrap(c,'用中文学英语和俄语。这是你的个人账号，请不要转发给别人。',W).forEach((l,i)=>c.fillText(l,M,M+115+i*36));
  card(c,M,M+190,W,560,list[0],true);c.strokeStyle='#1f2937';c.lineWidth=3;c.strokeRect(M,M+190,W,560);
  c.fillStyle='#1f2937';c.font=`700 26px ${FONT}`;let y=M+830;c.fillText('怎么开始：',M,y);c.font=`400 24px ${FONT}`;
  ['1. 用 Safari 或 Chrome 打开上面的网址。','2. 输入登录名和密码，点「登录」。','3. 从「学习路线」第 1 单元开始，每天学 15 分钟。','4. 点 🔊 听读音，点 🐢 听慢速，点 🎤 跟读打分。','5. iPad 如果俄语没有声音：设置 → 辅助功能 → 朗读内容 → 声音 → 俄语，下载一个声音。'].forEach(t=>{y+=44;wrap(c,t,W).forEach((l,i)=>{c.fillText(l,M,y+i*32);if(i)y+=32})});
  pages.push(cv)}
 else{const per=6,cw=W/2,ch=(1754-M-200)/3;
  for(let p=0;p<list.length;p+=per){const [cv,c]=page();c.fillStyle='#1f2937';c.font=`800 44px ${FONT}`;c.fillText('双语通 · 账号卡片',M,M+46);
   c.fillStyle='#6b7280';c.font=`400 22px ${FONT}`;c.fillText('沿虚线剪开，每人一张。',M,M+86);
   const top=M+120;list.slice(p,p+per).forEach((a,i)=>{const x=M+(i%2)*cw,y=top+Math.floor(i/2)*ch;card(c,x,y,cw,ch,a,false);c.strokeStyle='#9ca3af';c.lineWidth=2;c.setLineDash([10,7]);c.strokeRect(x,y,cw,ch);c.setLineDash([])});
   c.fillStyle='#9ca3af';c.font=`400 18px ${FONT}`;c.fillText(`${p/per+1}/${Math.ceil(list.length/per)}`,1240-M-40,1754-40);pages.push(cv)}}
 const pdf=buildPdf(pages.map(cv=>atob(cv.toDataURL('image/jpeg',0.92).split(',')[1])));
 download(name,pdf,'application/pdf');if(n)n.textContent='✅ PDF 已生成，可以发给朋友了。'}
function download(name,data,type){const b=new Blob([data],{type});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
function buildPdf(jpgs){const parts=[],offs=[];let len=0;const enc=new TextEncoder();
 const add=x=>{const b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length};
 const bin=s=>{const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
 const obj=(i,body)=>{offs[i]=len;add(`${i} 0 obj\n`);body();add('\nendobj\n')};
 add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));const N=jpgs.length;
 obj(1,()=>add('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>add(`<< /Type /Pages /Count ${N} /Kids [${jpgs.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`));
 jpgs.forEach((j,i)=>{const p=3+i*3,ct=p+1,im=p+2;const cs='q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
  obj(p,()=>add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${im} 0 R >> >> /Contents ${ct} 0 R >>`));
  obj(ct,()=>add(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
  obj(im,()=>{add(`<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>\nstream\n`);add(bin(j));add('\nendstream')})});
 const total=3+N*3;const x=len;add(`xref\n0 ${total}\n0000000000 65535 f \n`);for(let i=1;i<total;i++)add(String(offs[i]).padStart(10,'0')+' 00000 n \n');
 add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`);
 const out=new Uint8Array(len);let o=0;parts.forEach(b=>{out.set(b,o);o+=b.length});return out}

/* ---------- 启动 ---------- */
if(SESS)afterLogin();else gate();
})();
