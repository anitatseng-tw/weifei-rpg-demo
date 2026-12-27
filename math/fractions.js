(()=>{
const {lessons,exam,match}=FRACTIONS_DATA,V=FRACTIONS_VISUALS,app=document.getElementById('app');
const esc=V.esc,fmt=V.fmt,copy=o=>JSON.parse(JSON.stringify(o));
let mode='home',lesson=0,index=0,active='',practice=[],answers={},feedback=null,results=[];
let labPaper=[],labBox=Array.from({length:10},(_,i)=>i),labItem='chocolate',labKind='pizza',labN=6,labCount=0;
const get=k=>document.getElementById(k),on=(k,fn)=>{let e=get(k);if(e)e.onclick=fn},scroll=()=>window.scrollTo(0,0);
function keys(f,p){return f.type==='fraction'?[p+'n',...(f.fixedD?[]:[p+'d'])]:[p]}
function numberOK(v,n){return /^\d+$/.test(v??'')&&+v===+n}
function check(f,a,p){
 if(f.type==='fraction')return numberOK(a[p+'n'],f.answer[0])&&(f.fixedD||numberOK(a[p+'d'],f.answer[1]));
 if(f.type==='number')return numberOK(a[p],f.answer);
 if(f.type==='shade')return Array.isArray(a[p])&&new Set(a[p]).size===f.answer&&a[p].length===f.answer;
 return a[p]===f.answer;
}
function grade(q,a){let checks=q.fields.map((f,i)=>check(f,a,'f'+i));let ok=checks.every(Boolean);return {ok,pts:checks.filter(Boolean).length*q.points/checks.length}}
function complete(q,a){return q.fields.every((f,i)=>keys(f,'f'+i).every(k=>f.type==='shade'?Array.isArray(a[k]):a[k]!==undefined&&String(a[k]).length>0))}
function keypadKeys(q){return q.fields.flatMap((f,i)=>['number','fraction'].includes(f.type)?keys(f,'f'+i):[])}
function first(q){return keypadKeys(q)[0]||''}
function pad(q,a,k){if(!keypadKeys(q).includes(active))return;if(k==='清除')delete a[active];else if(k==='⌫')a[active]=(a[active]||'').slice(0,-1);else if(/^\d$/.test(k))a[active]=((a[active]||'')+k).slice(0,3)}
function inputButton(a,k,label){return '<button type="button" class="fr-answer '+(active===k?'active':'')+'" data-field="'+k+'" aria-label="'+label+'" aria-pressed="'+(active===k)+'">'+esc(a[k]||'□')+'</button>'}
function field(q,a,i){const f=q.fields[i],p='f'+i;if(f.type==='number')return '<span class="fr-inline">'+inputButton(a,p,'第 '+(i+1)+' 空')+'</span>';if(f.type==='fraction')return '<span class="fr-fraction fr-fill"><span>'+inputButton(a,p+'n','第 '+(i+1)+' 空分子')+'</span><span>'+(f.fixedD?'<span class="fixed">'+esc(f.answer[1])+'</span>':inputButton(a,p+'d','第 '+(i+1)+' 空分母'))+'</span></span>';return ''}
function prompt(q,a,interactive=true){return fmt(q.prompt).replace(/\{\{(\d+)\}\}/g,(_,i)=>interactive?field(q,a,+i):'（　）')}
function showAnswer(f,a,p,correct=false){if(f.type==='fraction'){let n=correct?f.answer[0]:a[p+'n'],d=correct||f.fixedD?f.answer[1]:a[p+'d'];return V.frac(n||'□',d||'□')}if(f.type==='shade')return correct?'塗 '+f.answer+' 份':'塗 '+(a[p]?.length||0)+' 份';if(f.type==='diagram')return correct?f.answer:(a[p]||'未作答');return fmt(correct?f.answer:(a[p]??'未作答'))}
function correctText(q,a={},correct=true){return q.fields.map((f,i)=>showAnswer(f,a,'f'+i,correct)).join('　、　')}
function renderQuestion(q,a){
 let shade=q.fields.findIndex(f=>f.type==='shade'),isMatch=q.fields.some(f=>f.type==='diagram'),kp=keypadKeys(q),promptHtml='<div class="question">'+prompt(q,a)+'</div>';
 let visual=q.visual?V.visual(q.visual,shade>=0?(a['f'+shade]||[]):null,shade>=0):'';
 let fields=q.fields.map((f,i)=>{let p='f'+i;if(f.type==='choice')return '<div class="field">'+(isMatch?'<span class="field-label">選擇正確寫法</span>':'')+'<div class="choices">'+f.options.map(x=>'<button type="button" class="choice '+(a[p]===x?'selected':'')+'" aria-pressed="'+(a[p]===x)+'" data-choice="'+esc(x)+'" data-key="'+p+'">'+fmt(x)+'</button>').join('')+'</div></div>';if(f.type==='diagram')return '<div class="field"><span class="field-label">選擇對應的圖形</span><div class="fr-match">'+match.map((v,j)=>{let x='ABCD'[j];return '<button class="choice '+(a[p]===x?'selected':'')+'" data-choice="'+x+'" data-key="'+p+'" aria-pressed="'+(a[p]===x)+'" aria-label="圖 '+x+'">'+x+V.diagram(v)+'</button>'}).join('')+'</div></div>';if(f.type==='shade')return '<div class="fr-shade-controls"><p class="notice">點選任意區塊上色，再點一次可取消。</p><button data-shade-clear="'+p+'">清除塗色</button></div>';return ''}).join('');
 let padHtml=kp.length?'<aside><p class="pad-caption">先點分子、分母或數字格，再按數字。</p><div class="pad">'+['1','2','3','4','5','6','7','8','9','0','⌫','清除'].map(k=>'<button data-keypad="'+k+'">'+k+'</button>').join('')+'</div></aside>':'';
 if(q.grouped){
 const lines=q.lines.map(line=>'<div class="fr-group-line">'+prompt({...q,prompt:line},a)+'</div>').join('');
 return '<div class="workarea fr-group-work"><div><div class="question fr-group-heading">'+fmt(q.heading)+'</div>'+visual+'<div class="fr-group-lines">'+lines+'</div></div>'+padHtml+'</div>';
}
return '<div class="workarea '+(!padHtml?'fr-no-pad':'')+'"><div>'+promptHtml+visual+fields+'</div>'+padHtml+'</div>';
}
function bind(q,a,render,change=()=>{}){
 app.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>{active=b.dataset.field;render()});
 app.querySelectorAll('[data-keypad]').forEach(b=>b.onclick=()=>{pad(q,a,b.dataset.keypad);change();render()});
 app.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{a[b.dataset.key]=b.dataset.choice;change();render()});
 const shade=q.fields.findIndex(f=>f.type==='shade');if(shade>=0){let p='f'+shade;app.querySelectorAll('[data-cell]').forEach(b=>{const click=()=>{let i=+b.dataset.cell,old=a[p]||[];a[p]=old.includes(i)?old.filter(x=>x!==i):[...old,i];change();render()};b.onclick=click;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();click()}}});app.querySelectorAll('[data-shade-clear]').forEach(b=>b.onclick=()=>{a[p]=[];change();render()})}
}
function disableFields(){app.querySelectorAll('[data-field],[data-keypad],[data-choice],[data-shade-clear]').forEach(b=>b.disabled=true);app.querySelectorAll('[data-cell]').forEach(b=>{b.removeAttribute('tabindex');b.style.pointerEvents='none'})}
function home(){mode='home';app.innerHTML='<section class="paper hero"><div><div class="sub">星辰智慧館 · 第 8 單元</div><h1>分數甜點櫃</h1><p>從公平切分到完整的 1，親手理解分數。</p><span class="status">公開體驗版</span></div><div class="fr-hero-art">'+V.art('pizza')+'</div></section><section class="paper"><h2>圖解講義與實作</h2><div class="grid">'+['認識分數','一盒也是一個整體','單位分數的累加'].map((n,i)=>'<button class="lesson-card" data-lesson="'+i+'"><strong>'+n+'</strong><span class="status">'+(i===2?'開放展示':'完整版篇章')+'</span></button>').join('')+'</div></section><section class="paper"><h2>單元實力評量</h2><p>公開體驗・前五題，不保存紀錄</p><button class="primary" id="exam-start">開始作答</button></section><section class="paper"><h2>錯題回顧</h2><button id="wrong-start">查看</button></section>';app.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>+b.dataset.lesson===2?showLesson():demoLocked(b.textContent));on('exam-start',startExam);on('wrong-start',()=>demoLocked('錯題回顧'));scroll()}
function showLesson(){lesson=2;let l=lessons[0];app.innerHTML='<section class="paper reading-note"><button id="back">← 講義目錄</button><h1>'+l.title+'</h1><p>'+l.lead+'</p>'+l.body+'<div id="lab"></div></section>';V.decorate(app);renderLab();on('back',home);scroll()}
function renderLab(){let root=get('lab');if(!root)return;let h='';{h='<h2>一份一份拼回完整的 1</h2><div class="fr-action-row"><button data-kind="pizza" aria-pressed="'+(labKind==='pizza')+'">披薩（6 份）</button><button data-kind="cake" aria-pressed="'+(labKind==='cake')+'">蛋糕（9 份）</button></div>'+V.visual({kind:'shape',shape:labKind,total:labN},Array.from({length:labCount},(_,i)=>i),false)+'<div class="fr-lab-result">'+labCount+' 個 '+V.frac(1,labN)+' = '+V.frac(labCount,labN)+(labCount===labN?' = 1（完整一個）':'')+'</div><div class="fr-action-row"><button id="lab-minus" '+(!labCount?'disabled':'')+'>拿走一份</button><button id="lab-plus" '+(labCount===labN?'disabled':'')+'>加上一份</button><button id="lab-reset">重新開始</button></div>'}
 root.innerHTML='<div class="fr-lab">'+h+'</div>';
 root.querySelectorAll('[data-cell]').forEach(b=>{const fn=()=>{let i=+b.dataset.cell;labPaper=labPaper.includes(i)?labPaper.filter(x=>x!==i):[...labPaper,i];renderLab()};b.onclick=fn;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}});
 root.querySelectorAll('[data-boxcell]').forEach(b=>b.onclick=()=>{let i=+b.dataset.boxcell;labBox=labBox.includes(i)?labBox.filter(x=>x!==i):[...labBox,i];renderLab()});
 root.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{labItem=b.dataset.item;labBox=Array.from({length:10},(_,i)=>i);renderLab()});
 root.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{labKind=b.dataset.kind;labN=labKind==='pizza'?6:9;labCount=0;renderLab()});
 on('lab-minus',()=>{labCount=Math.max(0,labCount-1);renderLab()});on('lab-plus',()=>{labCount=Math.min(labN,labCount+1);renderLab()});on('lab-reset',()=>{if(lesson===0)labPaper=[];else if(lesson===1)labBox=Array.from({length:10},(_,i)=>i);else labCount=0;renderLab()});
}let demoAnswers=[],demoPage=0;function startExam(){demoAnswers=exam.map(()=>({}));demoPage=0;active='';renderDemo()}
function renderDemo(){let q=exam[demoPage],a=demoAnswers[demoPage];if(!keypadKeys(q).includes(active))active=first(q);app.innerHTML='<section class="paper"><div class="row between"><h2>單元實力評量・體驗</h2><span>'+(demoPage+1)+' / '+exam.length+' 題</span></div><div class="bar"><i style="width:'+((demoPage+1)/exam.length*100)+'%"></i></div>'+renderQuestion(q,a)+'<div id="feedback" class="feedback"></div><div class="navline"><button id="exit">返回目錄</button><button id="prev" '+(!demoPage?'disabled':'')+'>上一題</button><button id="check" '+(!complete(q,a)?'disabled':'')+'>確認答案</button><button id="next">'+(demoPage===4?'結束體驗':'下一題')+'</button></div></section>';bind(q,a,renderDemo);on('exit',home);on('prev',()=>{demoPage--;active='';renderDemo()});on('check',()=>{get('feedback').textContent=grade(q,a).ok?'答對了！':'再想想看。'});on('next',()=>{if(demoPage===4){home();return;}demoPage++;active='';renderDemo()})}
on('home',home);home();
})();
