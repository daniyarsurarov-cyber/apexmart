Object.assign(N.ky,{onbT:'ApexMart’ка кош келиңиз',onbD:'Кыргызстандын дыйкандары жана сатып алуучулары үчүн агромаркет.',onb:[['🛍️','Түз сатып алыңыз жана сатыңыз, арачысыз'],['📈','Базар баалары, топурак анализи жана аба ырайы'],['💬','Чат жана WhatsApp аркылуу ыкчам байланыш']],onbGo:'Баштоо',onbReg:'Катталуу',
 instT:'Тиркемени орнотуңуз',instD:'Башкы экранга кошуп, бир тийүү менен ачыңыз.',instBtn:'Орнотуу',instIos:'Safari’де «Бөлүшүү» → «Башкы экранга кошуу» баскычын басыңыз.',igT:'Эң жакшы иштөө үчүн браузерде ачыңыз: ⋯ → «Браузерде ачуу».',
 hbHi:'Салам, {n}!',hbFill:'профиль {n}%',hbReg:'1 мүнөттө катталыңыз: заказ, жарыя жана чат бир профилде.',hbBtn:'Профилге өтүү',hbRegBtn:'Катталуу'});
Object.assign(N.ru,{onbT:'Добро пожаловать в ApexMart',onbD:'Агромаркет для фермеров и покупателей Кыргызстана.',onb:[['🛍️','Покупайте и продавайте напрямую, без посредников'],['📈','Рыночные цены, анализ почвы и погода'],['💬','Быстрая связь через чат и WhatsApp']],onbGo:'Начать',onbReg:'Зарегистрироваться',
 instT:'Установите приложение',instD:'Добавьте на главный экран и открывайте одним касанием.',instBtn:'Установить',instIos:'В Safari нажмите «Поделиться» → «На экран Домой».',igT:'Для лучшей работы откройте в браузере: ⋯ → «Открыть в браузере».',
 hbHi:'Привет, {n}!',hbFill:'профиль {n}%',hbReg:'Регистрация за минуту: заказы, объявления и чат в одном профиле.',hbBtn:'В профиль',hbRegBtn:'Зарегистрироваться'});
Object.assign(N.tr,{onbT:'ApexMart’a hoş geldiniz',onbD:'Kırgızistan çiftçileri ve alıcıları için tarım pazarı.',onb:[['🛍️','Aracısız doğrudan alın ve satın'],['📈','Pazar fiyatları, toprak analizi ve hava durumu'],['💬','Sohbet ve WhatsApp ile hızlı iletişim']],onbGo:'Başla',onbReg:'Kayıt ol',
 instT:'Uygulamayı yükleyin',instD:'Ana ekrana ekleyin ve tek dokunuşla açın.',instBtn:'Yükle',instIos:'Safari’de «Paylaş» → «Ana Ekrana Ekle» düğmesine dokunun.',igT:'En iyi deneyim için tarayıcıda açın: ⋯ → «Tarayıcıda aç».',
 hbHi:'Merhaba, {n}!',hbFill:'profil %{n}',hbReg:'Bir dakikada kayıt olun: siparişler, ilanlar ve sohbet tek profilde.',hbBtn:'Profile git',hbRegBtn:'Kayıt ol'});
// ---- analytics (privacy-light: random id, no personal data)
const SRC=(()=>{try{const u=new URLSearchParams(location.search).get('utm_source');if(u)sessionStorage.setItem('apx_src',u.slice(0,30));return sessionStorage.getItem('apx_src')||(document.referrer?new URL(document.referrer).hostname.slice(0,30):'direct')}catch(e){return 'direct'}})();
function track(t,m){if(!/^https?:/.test(location.protocol||''))return;try{fetch(apiUrl('/api/events'),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({type:t,uid:myId(),src:SRC,meta:String(m==null?'':m).slice(0,60)}),keepalive:true}).catch(()=>{})}catch(e){}}
let errN=0;window.addEventListener('error',e=>{if(errN++<5)track('error',(e.message||'')+' '+String(e.filename||'').split('/').pop()+':'+(e.lineno||0))});
try{if(!sessionStorage.getItem('apx_v')){sessionStorage.setItem('apx_v','1');track('visit',location.pathname)}}catch(e){}
const _sv=window.showView;window.showView=function(v){_sv(v);if(v==='catalog')v='market';track('view',v);if(v==='home')renderHomeBanner()};
const _ad=window.add;window.add=function(id){_ad(id);track('cart_add',id)};
{let st;$('search').addEventListener('input',e=>{clearTimeout(st);const v=String((e.target&&e.target.value)||'').trim();st=setTimeout(()=>{if(v.length>=2)track('search',v.toLowerCase())},1200)})}
// ---- onboarding, install, Instagram in-app browser hint, home banner, socials
$('quick').insertAdjacentHTML('afterend','<div id="homeBanner"></div><div class="inst" id="installCard" hidden></div>');
$('ticker').insertAdjacentHTML('afterend','<div class="igbar" id="igbar" hidden></div>');
document.querySelectorAll('[content*="__BASE__"]').forEach(e=>e.setAttribute('content',e.getAttribute('content').replace('__BASE__',location.origin)));
const UA=()=>(typeof navigator!=='undefined'&&navigator.userAgent)||'';
const inApp=()=>/Instagram|FBAN|FBAV|FB_IAB/i.test(UA());
function showOnb(){modal(n('onbT'),n('onbD'),'<div class="onb">'+n('onb').map(x=>'<p><span>'+x[0]+'</span><b>'+escapeHTML(x[1])+'</b></p>').join('')+'</div><div class="chips">'+['ky','ru','tr'].map(l=>'<button type="button" class="'+(H8.lang===l?'on':'')+'" onclick="setLang(\''+l+'\');showOnb()">'+l.toUpperCase()+'</button>').join('')+'</div><button class="btn" type="button" onclick="closeModal()">'+n('onbGo')+'</button> <button class="btn outline" type="button" onclick="closeModal();showView(\'profile\')">'+n('onbReg')+'</button>')}
let deferred=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;renderInstall()});
window.addEventListener('appinstalled',()=>{track('install');renderInstall()});
const isStandalone=()=>{try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}catch(e){return false}};
function renderInstall(){const c=$('installCard');if(!c)return;const ios=/iphone|ipad|ipod/i.test(UA());
 if(isStandalone()||inApp()||(!deferred&&!ios)||localStorage.getItem('apexmart_inst_x')){c.hidden=true;return}
 c.hidden=false;c.innerHTML='<div><b>📲 '+n('instT')+'</b><p>'+n('instD')+'</p></div><button class="btn" type="button" id="instBtn">'+n('instBtn')+'</button><button class="x" type="button" aria-label="Close" id="instX">✕</button>';
 $('instBtn').onclick=async()=>{if(deferred){deferred.prompt();try{await deferred.userChoice}catch(e){}deferred=null;renderInstall()}else modal(n('instT'),n('instIos'))};
 $('instX').onclick=()=>{try{localStorage.setItem('apexmart_inst_x','1')}catch(e){}c.hidden=true}}
function igBar(){const b=$('igbar');if(!b)return;let seen=false;try{seen=!!sessionStorage.getItem('apx_ig')}catch(e){}
 if(!inApp()||seen){b.hidden=true;return}b.hidden=false;b.innerHTML='<span>'+n('igT')+'</span><button type="button" aria-label="Close" id="igX">✕</button>';$('igX').onclick=()=>{try{sessionStorage.setItem('apx_ig','1')}catch(e){}b.hidden=true}}
function renderHomeBanner(){const b=$('homeBanner');if(!b)return;const u=user();
 if(!u){b.innerHTML='<div class="hb"><div><b>'+n('hbReg')+'</b></div><button class="btn" type="button" onclick="showView(\'profile\')">'+n('hbRegBtn')+'</button></div>';return}
 const x=xpNow(),i=RK.reduce((a,r,k)=>x>=r[1]?k:a,0),sc=[u.name,u.phone,u.role!=null,u.region,!!localStorage.getItem(H8.avatarKey)].filter(Boolean).length*20;
 b.innerHTML='<div class="hb"><div><b>'+n('hbHi').replace('{n}',escapeHTML(u.name))+'</b><p>Rank '+RK[i][0]+' · '+x+' XP'+(sc<100?' · '+n('hbFill').replace('{n}',sc):'')+'</p></div><button class="btn outline" type="button" style="color:#fff;border-color:#fff" onclick="showView(\'profile\')">'+n('hbBtn')+'</button></div>'}
function socialLinks(){const c=window.APEX_CONFIG||{},f=document.querySelector('footer');if(!f||f.querySelector('.soc'))return;const L=[];
 if(c.instagram)L.push('<a href="https://instagram.com/'+encodeURIComponent(c.instagram)+'" target="_blank" rel="noopener">Instagram</a>');
 if(c.telegram)L.push('<a href="https://t.me/'+encodeURIComponent(c.telegram)+'" target="_blank" rel="noopener">Telegram</a>');
 L.push('<a href="https://wa.me/'+WA_NUMBER+'" target="_blank" rel="noopener">WhatsApp</a>');f.insertAdjacentHTML('beforeend','<div class="soc">'+L.join('')+'</div>')}
const _sl7=window.setLang;window.setLang=function(l){_sl7(l);renderHomeBanner();renderInstall();igBar()};
renderHomeBanner();renderInstall();igBar();socialLinks();
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol||''))navigator.serviceWorker.register('sw.js').catch(()=>{});
try{if(!localStorage.getItem('apexmart_onb_v1')&&!/[?&]p=\d/.test(location.search)){setTimeout(()=>{try{localStorage.setItem('apexmart_onb_v1','1')}catch(e){}showOnb()},900)}}catch(e){}
