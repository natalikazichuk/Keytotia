// Автотести логіки онлайн-квесту castle-online.html (jsdom). Запуск: npm test
const {JSDOM}=require('jsdom');
const fs=require('fs');
const html=fs.readFileSync(require('path').join(__dirname,'../../castle-online.html'),'utf8');
const errors=[];
function mk(storage){
 const dom=new JSDOM(html,{runScripts:'dangerously',url:'https://example.org/KEYTOPIA/castle-online.html',pretendToBeVisual:true,beforeParse(w){
  w.confirm=()=>true;w.scrollTo=()=>{};w.HTMLElement.prototype.focus=function(){};
  if(storage)for(const k in storage)w.localStorage.setItem(k,storage[k]);
  w.addEventListener('error',e=>errors.push(e.message));
 }});
 dom.virtualConsole.on('jsdomError',e=>errors.push(String(e)));
 return dom;
}
const t=(ok,name)=>{console.log((ok?'PASS ':'FAIL ')+name);if(!ok)process.exitCode=1};
let dom=mk(),w=dom.window,d=w.document,$=s=>d.querySelector(s);
const vis=()=>[0,1,2,3,4].find(i=>!$('#s'+i).hidden);
t(vis()===0,'TC-01 старт: лист короля');
$('#start').click();t(vis()===1,'кнопка старту веде до гербу');
d.querySelector('[data-crest="eagle"]').click();
t(vis()===1&&$('#m1').textContent.includes('Не зовсім'),'TC-02 неправильний герб: повторна спроба');
t(!d.querySelector('[data-crest="lion"]').disabled,'після помилки можна обрати ще');
d.querySelector('[data-crest="lion"]').click();
t(!$('#n1').hidden&&$('#m1').textContent.includes('фрагмент'),'TC-03 правильний герб відкриває фрагмент і Далі');
d.querySelector('[data-hint="1"]').click();d.querySelector('[data-hint="1"]').click();
t($('#hn1').textContent.includes('H2'),'підказки H1-H2 відкриваються');
$('#n1').click();t(vis()===2,'екран предметів');
d.querySelector('[data-decoy]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
t(JSON.parse(w.localStorage.getItem('kt_castle_online')).found.length===0,'TC-04 приманка не рахується');
const items=[...d.querySelectorAll('[data-item]')];t(items.length===5,'5 предметів на малюнку');
items[0].dispatchEvent(new w.MouseEvent('click',{bubbles:true}));items[0].dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
t(JSON.parse(w.localStorage.getItem('kt_castle_online')).found.length===1,'повторне натискання не дублює');
// keyboard for the rest
items.slice(1).forEach(g=>{const it=d.querySelector('[data-item="'+g.dataset.item+'"]');it.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});
t(!$('#n2').hidden&&d.querySelectorAll('#ilist li.got').length===5,'усі 5 знайдено (клавіатурою теж)');
// reload mid-way: resume
const st=JSON.stringify(Object.fromEntries(Object.keys(w.localStorage).map(k=>[k,w.localStorage.getItem(k)])));
dom=mk(JSON.parse(st));w=dom.window;d=w.document;
t(vis()===2&&!d.querySelector('#n2').hidden,'прогрес відновлюється після перезавантаження');
d.querySelector('#n2').click();t(vis()===3,'екран шифру');
const press=l=>d.querySelector('#kb [data-l="'+l+'"]').click();
['К','Л','И','Ч','ok'].forEach(press);
t(d.querySelector('#m3').className.includes('bad'),'TC-05 неправильний шифр: повтор');
['К','Л','И','Ч','ok'].forEach(press);
t(!d.querySelector('#hn3').hidden,'після 2 помилок з’являється підказка');
['К','Л','Ю','Ч','ok'].forEach(press);
t(!d.querySelector('#n3').hidden,'КЛЮЧ розшифровано');
d.querySelector('#n3').click();t(vis()===4,'фінал');
let p=JSON.parse(w.localStorage.getItem('kt_passport'));
t(p.xp===100&&p.items.includes('blue_key')&&p.badges.includes('junior_detective'),'TC-06 нараховано 100 XP, ключ, значок');
// replay
d.querySelector('#reset').click();t(vis()===0,'почати заново');
d.querySelector('#start').click();d.querySelector('[data-crest="lion"]').click();d.querySelector('#n1').click();
d.querySelectorAll('[data-item]').forEach(g=>g.dispatchEvent(new w.MouseEvent('click',{bubbles:true})));d.querySelector('#n2').click();
['К','Л','Ю','Ч','ok'].forEach(press);d.querySelector('#n3').click();
p=JSON.parse(w.localStorage.getItem('kt_passport'));
t(p.xp===100&&p.items.length===2,'повторне проходження не дублює нагороди');
t(d.querySelector('#already').textContent.includes('один раз'),'повідомлення про вже отримані нагороди');
t(errors.length===0,'без JS-помилок '+errors.join(' | '));
