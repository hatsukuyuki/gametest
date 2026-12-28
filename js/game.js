let gameContent = null;
let currentLine = 0;
let endingTimer = null;
const screens = ['start-screen','chapter-screen','story-screen','ending-screen'];
const byId = (id) => document.getElementById(id);

async function loadContent(){
  try {
    const response = await fetch('content.json', {cache:'no-store'});
    if(!response.ok) throw new Error(`HTTP ${response.status}`);
    gameContent = await response.json();
    applyText();
  } catch(error) {
    console.warn('無法讀取 content.json，將使用 HTML 預設佔位文字。請透過本地伺服器開啟網站。', error);
  }
}
function applyText(){
  if(!gameContent) return;
  document.querySelectorAll('[data-text]').forEach(el=>{
    const key=el.getAttribute('data-text');
    if(Object.prototype.hasOwnProperty.call(gameContent.text,key)) el.textContent=gameContent.text[key];
  });
  document.title = `${gameContent.text.gameTitle}｜視覺小說試玩`;
}
function showScreen(id){
  screens.forEach(screenId=>{
    const el=byId(screenId);
    const active=screenId===id;
    el.hidden=!active;
    requestAnimationFrame(()=>el.classList.toggle('is-active',active));
  });
}
function startGame(){showScreen('chapter-screen')}
function beginPrologue(){
  currentLine=0;
  renderDialogue();
  showScreen('story-screen');
}
function renderDialogue(){
  const lines=gameContent?.dialogue || [];
  if(!lines.length) return;
  const line=lines[currentLine];
  // 本原型採全程旁白敘事，不顯示角色本人台詞。
  byId('speaker-name').textContent='旁白';
  byId('dialogue-text').textContent=line.text;
  byId('line-counter').textContent=`${String(currentLine+1).padStart(2,'0')} / ${String(lines.length).padStart(2,'0')}`;
  byId('progress-fill').style.width=`${((currentLine+1)/lines.length)*100}%`;
}
function advanceDialogue(){
  const lines=gameContent?.dialogue || [];
  if(currentLine < lines.length-1){currentLine++;renderDialogue();}
  else {
    showScreen('ending-screen');
    if(endingTimer) clearTimeout(endingTimer);
    // 黑屏結尾保留 3 秒，之後自動回到章節選擇；也可提前點按按鈕返回。
    endingTimer=setTimeout(returnToChapters,3000);
  }
}
function returnToChapters(){
  if(endingTimer) clearTimeout(endingTimer);
  showScreen('chapter-screen');
}
byId('start-button').addEventListener('click',startGame);
byId('back-to-start').addEventListener('click',()=>showScreen('start-screen'));
byId('prologue-button').addEventListener('click',beginPrologue);
byId('story-back').addEventListener('click',()=>showScreen('chapter-screen'));
byId('dialogue-advance').addEventListener('click',advanceDialogue);
byId('return-chapters').addEventListener('click',returnToChapters);
document.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){
    if(!byId('story-screen').hidden){event.preventDefault();advanceDialogue();}
    else if(!byId('ending-screen').hidden){event.preventDefault();returnToChapters();}
  }
  if(event.key==='Escape'&&!byId('story-screen').hidden) showScreen('chapter-screen');
});
loadContent();
