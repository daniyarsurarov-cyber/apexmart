// ---- helpers for product data in every language
function curr(){return H8.lang==='tr'?'som':'сом'}
function unitName(v){return((UNIT[H8.lang]||{})[v])||v}
function sellerName(v){return((SELL[H8.lang]||{})[v])||v}
const SELL={ru:{'Фермердик чарба':'Фермерское хозяйство','Бак чарбасы':'Садоводство','Дыйкан чарба':'Крестьянское хозяйство','Көчөт өстүрүүчү':'Питомник саженцев','Үрөн сатуучу':'Продавец семян','Агро дүкөн':'Агромагазин','Агро камсыздоо':'Агроснабжение','Мал чарба':'Животноводческая ферма','Канаттуу чарба':'Птицеферма','Тоют өндүрүүчү':'Производитель кормов','Агроном-эксперт':'Агроном-эксперт','Лаборатория кызматы':'Лабораторная служба','Ирригация жабдыгы':'Оборудование для орошения','Агро шайман':'Агротехника'},
 tr:{'Фермердик чарба':'Çiftlik işletmesi','Бак чарбасы':'Bahçecilik','Дыйкан чарба':'Çiftçi işletmesi','Көчөт өстүрүүчү':'Fidan yetiştiricisi','Үрөн сатуучу':'Tohum satıcısı','Агро дүкөн':'Tarım mağazası','Агро камсыздоо':'Tarım tedariki','Мал чарба':'Hayvancılık çiftliği','Канаттуу чарба':'Kümes çiftliği','Тоют өндүрүүчү':'Yem üreticisi','Агроном-эксперт':'Ziraat uzmanı','Лаборатория кызматы':'Laboratuvar hizmeti','Ирригация жабдыгы':'Sulama ekipmanı','Агро шайман':'Tarım aletleri'}};
const UNIT={ru:{'кг':'кг','даана':'шт.','кап':'мешок','баш':'голова','визит':'визит','үлгү':'образец','топтом':'комплект'},tr:{'кг':'kg','даана':'adet','кап':'çuval','баш':'baş','визит':'ziyaret','үлгү':'numune','топтом':'set'}};

const NTIME={'Азыр':['Сейчас','Şimdi'],'Бүгүн':['Сегодня','Bugün']},notifTime=t=>{const m=NTIME[t];return m?(H8.lang==='ru'?m[0]:H8.lang==='tr'?m[1]:t):t};
Object.assign(N.ky,{notifNone:'Азырынча билдирүү жок.'});Object.assign(N.ru,{notifNone:'Пока нет уведомлений.'});Object.assign(N.tr,{notifNone:'Henüz bildirim yok.'});
Object.assign(D,{'Меню':['Меню','Menü']});
// ---- Turkish: any remaining Cyrillic unit word becomes Latin (observer keeps new content clean)
const TRU={'сом':'som','кг':'kg','даана':'adet','кап':'çuval','баш':'baş','визит':'ziyaret','үлгү':'numune','топтом':'set','га':'ha'};
function unitFixNode(nd){if(nd.nodeType===3){const v=nd.nodeValue;if(/[А-Яа-яҮүӨөҢң]/.test(v)){const r=v.replace(/(^|[\s\/(])(сом|кг|даана|кап|баш|визит|үлгү|топтом|га)(?=$|[\s\/.,):])/g,(m,a,w)=>a+TRU[w]);if(r!==v)nd.nodeValue=r}}else if(nd.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(nd.tagName))[...nd.childNodes].forEach(unitFixNode)}
if(typeof MutationObserver!=='undefined'){new MutationObserver(ms=>{if(H8.lang!=='tr')return;ms.forEach(m=>m.addedNodes.forEach(unitFixNode))}).observe(document.body,{childList:true,subtree:true})}
const _sl10=window.setLang;window.setLang=function(l){_sl10(l);if(l==='tr')unitFixNode(document.body);if(typeof render==='function')render();renderHome()};
// ---- season effects: unique motion per season, flash on change, pause when tab hidden
const FXK={winter:{em:['❄','❅','❆'],a:'snow',n:26,s:[11,24],dx:[4,12]},spring:{em:['🌸','🌷','🌼'],a:'petal',n:18,s:[16,26],dx:[14,30]},summer:{em:['✨','✨','🌾'],a:'rise',n:16,s:[14,24],dx:[-6,6]},autumn:{em:['🍁','🍂','🍃'],a:'leaf',n:18,s:[16,28],dx:[6,14]}};
const FLASH={spring:'#f9a8d4',summer:'#fde047',autumn:'#fb923c',winter:'#bfe3ff'},rnd=(a,b)=>a+Math.random()*(b-a);
function particles(s){document.querySelectorAll('.flake').forEach(e=>e.remove());const f=FXK[s],k=(window.innerWidth||800)<600?.6:1;
 for(let i=0;i<Math.round(f.n*k);i++){const e=document.createElement('span');e.className='flake fx-'+f.a;e.textContent=f.em[i%f.em.length];
  e.style.cssText='--x:'+rnd(0,98).toFixed(1)+'vw;--s:'+Math.round(rnd(f.s[0],f.s[1]))+'px;--d:'+rnd(f.a==='rise'?8:10,f.a==='rise'?15:20).toFixed(1)+'s;--dl:-'+rnd(0,16).toFixed(1)+'s;--dx:'+rnd(f.dx[0],f.dx[1]).toFixed(1)+'vw;--rot:'+Math.round(rnd(160,540))+'deg;--op:'+rnd(.55,.95).toFixed(2);document.body.appendChild(e)}}
function applySeason(say){const s=SKEYS[sIdx>>1],fx=sIdx%2===0;document.documentElement.dataset.season=s;setScene(s);renderTicker();document.querySelectorAll('.flake').forEach(e=>e.remove());if(fx)particles(s);
 const b=$('seasonBtn'),t=n('seasons')[sIdx>>1]+' · '+(fx?n('fxOn'):n('fxOff'));b.textContent=SEAS[s];b.classList.toggle('fxoff',!fx);b.title=t;b.setAttribute('aria-label',t);jset('apexmart_sfx_v1',sIdx);if($('heroSeason'))renderHome();
 if(say){let f=$('sflash');if(!f){f=document.createElement('div');f.id='sflash';document.body.appendChild(f)}f.style.cssText='--fc:'+FLASH[s];f.classList.remove('go');void f.offsetWidth;f.classList.add('go');toast(t)}}
document.addEventListener('visibilitychange',()=>document.body.classList.toggle('fxpause',!!document.hidden));
function trD(v){if(H8.lang==='ky')return v;const m=D[v];return m?m[H8.lang==='ru'?0:1]:v}
REGN.ru['Бишкек']='Бишкек';REGN.tr['Бишкек']='Bişkek';
Object.assign(D,{'Мал чарба боюнча кеңеш':['Консультация по животноводству','Hayvancılık danışmanlığı'],'Сатуучу катары катталуу':['Регистрация в качестве продавца','Satıcı olarak kayıt']});
applySeason(false);
render();renderHome();
if($('v-profile').classList.contains('on'))renderProfile();
