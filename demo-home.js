const badgeSets={
chinese:[...['淡水小鎮','安平古堡參觀記','馬太鞍的巴拉告','狐狸的故事','巨人的花園','模仿貓'].map((name,i)=>['s'+String(i+7).padStart(2,'0'),name,'S','完成本課評量']),['ss','花語知識大師','SS','完成國語進階評量']],
math:[...['幾何建築師','公平分配員','魔法調配師','星光甜點師','星軌探索家'].map((name,i)=>['math-s0'+(i+5),name,'S','完成單元評量']),['math-ss','星律之書・真理的解讀者','SS','完成數學進階評量']],
science:[['nature-air','奇妙的空氣','S','完成空氣單元'],['nature-kitchen','廚房的實驗','S','完成廚房科學單元'],['','進階考試通關','S','完成自然進階考卷'],['nature-ss','翡翠鍊金','SS','完成自然進階評量']],
social:[['social-s','時光探索家','S','完成社會探索卷'],['social-ss','時光智慧守護者','SS','完成社會進階評量']],
legend:[['all-sss','萬象星典・永恆的知識賢者','SSS','集齊四科 SS 徽章']]};
const hallNames={chinese:'花語圖書館・國語',math:'星辰智慧館・數學',science:'翡翠鍊金工房・自然',social:'時光探索館・社會',legend:'傳說成就'};
let journalSubject='chinese',journalReturn=null;
function openJournal(){journalReturn=document.activeElement;closePanel();selectSubject(journalSubject);$('waveJournal').showModal()}
function badgeMarkup(b,large=false){return b[0]?'<img class="'+(large?'largeBadge':'')+'" src="badge-assets/'+b[0]+'.png" alt="'+b[1]+'">':'<span class="nature-medal">'+b[2]+'</span>'}
function selectSubject(subject,index=0){journalSubject=subject;let items=badgeSets[subject]||badgeSets.chinese,b=items[index]||items[0];document.querySelectorAll('#journalTabs button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.subject===subject)));$('journalBody').innerHTML='<section class="leftpage"><h1>冒險手冊</h1><div class="subjecttab">'+hallNames[subject]+'</div><nav>'+items.map((x,i)=>'<button onclick="selectSubject(&quot;'+subject+'&quot;,'+i+')" class="'+(i===index?'chosen':'')+'">'+badgeMarkup(x)+'<span>'+x[2]+'・'+x[1]+'</span></button>').join('')+'</nav></section><section class="rightpage"><h2>'+b[1]+'</h2><p>'+b[2]+'級徽章</p>'+badgeMarkup(b,true)+'<h3>取得方式</h3><p>'+b[3]+'（完整版）</p><p>公開體驗版・收藏展示</p></section>'}
const avatars=[['0','預設','avatar0','初始頭像'],['2','花語','avatar2','國語徽章收藏'],['4','紫星','avatar4','國語徽章收藏'],['6','星夜','avatar6','國語徽章收藏'],['social','時光修復學徒','avatar-social','完成社會探索卷'],['nature','粉髮鍊金學徒','avatar-nature','完成自然單元'],...['幾何建築師','公平分配員','魔法調配師','星光甜點師','星軌探索家'].map((n,i)=>['math-'+(i+5),n,'avatar-math-'+(i+5),'完成數學單元評量'])];
let avatar='0';function applyAvatar(){let a=avatars.find(x=>x[0]===avatar);$('activeAvatar').src='handbook-assets/'+a[2]+'.png';$('activeAvatar').hidden=avatar==='0'}
function openAvatars(){closePanel();renderAvatars();$('avatarDialog').showModal()}
function renderAvatars(){$('avatarBody').innerHTML='<p>所有頭像皆可試用・不記錄學習進度</p><div class="avatarGrid">'+avatars.map((a,i)=>'<button onclick="chooseAvatar('+i+')"><img src="handbook-assets/'+a[2]+'.png" alt=""><strong>'+a[1]+'</strong><small>'+a[3]+'</small><small>'+(avatar===a[0]?'使用中':'試用')+'</small></button>').join('')+'</div>'}
function chooseAvatar(i){avatar=avatars[i][0];applyAvatar();renderAvatars()}
applyAvatar();$('waveJournal').addEventListener('close',()=>journalReturn?.focus());if(location.hash==='#town')$('start').click();
