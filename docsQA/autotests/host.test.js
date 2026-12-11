// Автотести логіки панелі ведучого host-panel.html (jsdom). Запуск: npm test
const {JSDOM}=require('jsdom');
const html=require('fs').readFileSync(require('path').join(__dirname,'../../host-panel.html'),'utf8');const errors=[];
function mk(st){const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.org/KEYTOPIA/host-panel.html',pretendToBeVisual:true,beforeParse(w){w.confirm=()=>true;if(st)for(const k in st)w.localStorage.setItem(k,st[k]);}});dom.virtualConsole.on('jsdomError',e=>errors.push(String(e)));return dom}
const t=(ok,n)=>{console.log((ok?'PASS ':'FAIL ')+n);if(!ok)process.exitCode=1};
let dom=mk(),w=dom.window,d=w.document;
const S=()=>JSON.parse(w.localStorage.getItem('kt_host_castle_room'));
const btn=(a,i)=>d.querySelector(`button[data-a="${a}"][data-i="${i}"]`);
t(d.querySelectorAll('#stages li').length===8,'TC-07 8 етапів');
btn('sensor',0).click();t(S().log[0].t.includes('гра не йде'),'датчик до старту відхилено');
d.querySelector('#startBtn').click();t(S().status==='running'&&S().st[0].s==='in_progress','старт: етап 1 активний');
btn('sensor',4).click();t(S().st[4].s==='locked'&&S().log[0].t.includes('не активний'),'TC-08 сигнал не того етапу не спрацьовує');
btn('sensor',0).click();t(S().st[0].s==='completed'&&S().st[1].s==='in_progress','датчик проходить етап 1, етап 2 активний');
btn('sensor',0).click();t(S().log[0].t.includes('Повторний'),'TC-09 повторний сигнал проігноровано');
btn('hint',1).click();d.querySelector('button[data-a="hint"][data-i="1"][data-l="2"]').click();
t(S().st[1].h===2&&d.querySelector('#hintCnt').textContent==='2','підказки рахуються');
btn('skip',1).click();t(S().st[1].s==='skipped'&&S().st[2].s==='in_progress','пропуск ведучим');
d.querySelector('#pauseBtn').click();t(S().status==='paused','пауза');
// reload
const st=Object.fromEntries(Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)]));
dom=mk(st);w=dom.window;d=w.document;
t(S().status==='paused'&&S().st[2].s==='in_progress'&&S().log[0].t.includes('відновлено'),'TC-12 відновлення після перезавантаження');
d.querySelector('#pauseBtn').click();t(S().status==='running','продовжено');
for(let i=2;i<8;i++)btn('done',i).click();
t(S().status==='won'&&S().rewarded&&!d.querySelector('#win').hidden,'TC-10 фінал: перемога і нагорода');
btn('sensor',7).click();t(S().log.filter(l=>l.t.includes('🏆')).length===1,'TC-11 нагорода не дублюється');
d.querySelector('#newGame').click();t(S().status==='idle'&&S().st[0].s==='available','нова гра');
d.querySelector('#startBtn').click();d.querySelector('#stopBtn').click();t(S().status==='stopped','аварійне завершення');
t(errors.length===0,'без JS-помилок '+errors.join('|'));
process.exit(process.exitCode||0);
