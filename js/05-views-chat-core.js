const N={
ky:{navHome:'Башкы',navCat:'Каталог',navMkt:'Рынок',sell:'Сатуу',navChat:'Чат',navProf:'Профиль',news:'Агро кабар',chatT:'Чат',gTab:'🌍 Дүйнөлүк чат',pTab:'👥 Жеке чат',on:'Онлайн',off:'Локалдык режим',ph:'Билдирүү жазыңыз…',
 gNote:'Бул чатка баары жаза алат. Сылык болуңуз, спам жана шилтемелер жок.',lNote:'Сервер туташкан эмес: билдирүүлөр ушул түзмөктө гана сакталат. Реалдуу убакытта баарлашуу үчүн сайтты server.js аркылуу иштетиңиз.',
 welcome:'Дүйнөлүк чатка кош келиңиз! Суроо бериңиз, тажрыйба бөлүшүңүз.',support:'ApexMart колдоо',newChat:'Сатуучуну тандап, чат баштоо',guest:'Конок',dmHi:'Саламатсызбы! Кандай суроо бар?',
 regT:'Бир мүнөттө катталыңыз',regD:'Заказ, жарыя жана чат — бир профилде.',fName:'Атыңыз',fPhone:'Телефон (+996…)',fRegion:'Аймак',regBtn:'Катталуу',save:'Сактоо',roles:['Дыйкан','Сатып алуучу','Агроном','Сатуучу'],
 done:'Профиль толуктугу',orders:'Заказдар',ads:'Жарыялар',chats:'Чаттар',aAd:'Жарыя берүү',aCart:'Себет',aChat:'Чат',aEdit:'Оңдоо',aPhoto:'Сүрөт',aOut:'Чыгуу',myAds:'Менин жарыяларым',none:'Азырынча жок',outQ:'Профилди бул түзмөктөн өчүрөбү?',hello:'Салам',saved:'Профиль сакталды',bad:'Атыңызды жана телефонуңузду текшериңиз',
 seasons:['Жаз','Жай','Күз','Кыш']},
ru:{navHome:'Главная',navCat:'Каталог',navMkt:'Рынок',sell:'Продать',navChat:'Чат',navProf:'Профиль',news:'Агро-лента',chatT:'Чат',gTab:'🌍 Мировой чат',pTab:'👥 Личные чаты',on:'Онлайн',off:'Локальный режим',ph:'Напишите сообщение…',
 gNote:'В этом чате пишут все. Будьте вежливы, без спама и ссылок.',lNote:'Сервер не подключён: сообщения хранятся только на этом устройстве. Для общения в реальном времени запустите сайт через server.js.',
 welcome:'Добро пожаловать в мировой чат! Задавайте вопросы, делитесь опытом.',support:'Поддержка ApexMart',newChat:'Выберите продавца и начните чат',guest:'Гость',dmHi:'Здравствуйте! Чем помочь?',
 regT:'Регистрация за минуту',regD:'Заказы, объявления и чат — в одном профиле.',fName:'Ваше имя',fPhone:'Телефон (+996…)',fRegion:'Регион',regBtn:'Зарегистрироваться',save:'Сохранить',roles:['Фермер','Покупатель','Агроном','Продавец'],
 done:'Заполненность профиля',orders:'Заказы',ads:'Объявления',chats:'Чаты',aAd:'Подать объявление',aCart:'Корзина',aChat:'Чат',aEdit:'Править',aPhoto:'Фото',aOut:'Выйти',myAds:'Мои объявления',none:'Пока нет',outQ:'Удалить профиль на этом устройстве?',hello:'Здравствуйте',saved:'Профиль сохранён',bad:'Проверьте имя и телефон',
 seasons:['Весна','Лето','Осень','Зима']},
tr:{navHome:'Ana sayfa',navCat:'Katalog',navMkt:'Pazar',sell:'Sat',navChat:'Sohbet',navProf:'Profil',news:'Tarım',chatT:'Sohbet',gTab:'🌍 Genel sohbet',pTab:'👥 Özel sohbet',on:'Çevrimiçi',off:'Yerel mod',ph:'Mesaj yazın…',seasons:['İlkbahar','Yaz','Sonbahar','Kış'],aCart:'Sepet',aChat:'Sohbet',aAd:'İlan ver',orders:'Siparişler',ads:'İlanlar',chats:'Sohbetler',aOut:'Çıkış',save:'Kaydet',regBtn:'Kayıt ol'}};
const n=k=>((N[H8.lang]||{})[k])||N.ky[k];
const TIPS={spring:{ky:['Жазында үрөндүн өнүүсүн текшерип, топурактын жылуулугун өлчөңүз.','Көчөттөрдү кайтарым үшүктөн коргоңуз.'],ru:['Весной проверьте всхожесть семян и прогрев почвы.','Защитите рассаду от возвратных заморозков.'],tr:['İlkbaharda tohumun çimlenmesini ve toprak sıcaklığını kontrol edin.','Fideleri geç donlardan koruyun.']},
summer:{ky:['Ысыкта эртең менен же кечинде сугарыңыз.','Зыянкечтерди жана оорууларды үзгүлтүксүз текшериңиз.'],ru:['В жару поливайте утром или вечером.','Регулярно осматривайте посевы на вредителей и болезни.'],tr:['Sıcakta sabah veya akşam sulayın.','Ekinleri zararlılar ve hastalıklar için düzenli kontrol edin.']},
autumn:{ky:['Күздө топуракты айдап, органикалык жер семирткич кошуңуз.','Түшүмдү кургак, шамалдуу жерде сактаңыз.'],ru:['Осенью вспашите почву и внесите органические удобрения.','Храните урожай в сухом проветриваемом месте.'],tr:['Sonbaharda toprağı sürüp organik gübre ekleyin.','Ürünü kuru ve havadar yerde saklayın.']},
winter:{ky:['Кышында үрөн жана жер семирткич сатып алууну пландаңыз.','Дарактардын түбүн үшүктөн жабыңыз.'],ru:['Зимой планируйте закупку семян и удобрений.','Укройте приствольные круги деревьев от мороза.'],tr:['Kışın tohum ve gübre alımını planlayın.','Ağaç diplerini dondan koruyun.']}};
const EVER={ky:['ApexMart: түшүмдү түз сатыңыз, арачысыз.','Агроном керекпи? «Агрономдор» бөлүмүнөн суроо бериңиз.'],ru:['ApexMart: продавайте урожай напрямую, без посредников.','Нужен агроном? Задайте вопрос в разделе «Агрономы».'],tr:['ApexMart: ürününüzü aracısız doğrudan satın.','Ziraat uzmanı mı lazım? «Agronomlar» bölümüne sorun.']};
const SEAS={spring:'🌸',summer:'☀️',autumn:'🍂',winter:'❄️'},SKEYS=Object.keys(SEAS),FL={spring:'🌸',summer:'✨',autumn:'🍁',winter:'❄️'};
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const jset=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const UK='apexmart_user_v1',GK='apexmart_gchat_v1',DK='apexmart_dm_v1',SK='apexmart_season_v1';
const user=()=>jget(UK,null);
function myId(){let i=localStorage.getItem('apexmart_uid');if(!i){i='u'+Math.random().toString(36).slice(2,10);try{localStorage.setItem('apexmart_uid',i)}catch(e){}}return i} function myTok(){let t=localStorage.getItem('apexmart_tok');if(!t){const a=new Uint8Array(24);crypto.getRandomValues(a);t=Array.from(a,b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('apexmart_tok',t)}catch(e){}}return t}
const myName=()=>{const u=user();return u?u.name:n('guest')};
const tm=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
// ---- pages
const VIEWS=['home','catalog','market','chat','profile'];
function buildViews(){const m=document.getElementById('home'),map={hero:'home',stats:'home',catalog:'home',products:'catalog',prices:'market',smart:'market',help:'market',experts:'home',cta:'home'},box={};
 VIEWS.forEach(v=>{const d=document.createElement('div');d.className='view';d.id='v-'+v;box[v]=d});
 [...m.children].forEach(c=>{const k=c.id||['hero','stats','cta'].find(x=>c.classList.contains(x))||'';box[map[k]||'home'].appendChild(c)});
 VIEWS.forEach(v=>m.appendChild(box[v]))}
function showView(v){if(!VIEWS.includes(v))v='home';document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));document.querySelectorAll('.bnav button[data-v]').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
 if(v==='chat')renderChat();if(v==='profile')renderProfile();window.scrollTo(0,0);try{history.replaceState(null,'','#'+v)}catch(e){}}
function goTo(id){if(VIEWS.includes(id)&&!document.getElementById(id)){showView(id);return}const e=document.getElementById(id);if(!e)return;const v=e.closest('.view');if(v)showView(v.id.slice(2));setTimeout(()=>e.scrollIntoView({behavior:'smooth',block:'start'}),40)}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href').length>1){e.preventDefault();goTo(a.getAttribute('href').slice(1))}});
function bnLabels(){['navHome','navCat','sell','navMkt','navChat','navProf'].forEach((k,i)=>{const b=$('bn'+(i+1));b.querySelector('i').textContent=n(k);b.setAttribute('aria-label',n(k))})}
// ---- ticker + seasons
function curSeason(){const s=localStorage.getItem(SK);if(SEAS[s])return s;const m=new Date().getMonth()+1;return m>=3&&m<=5?'spring':m<=8&&m>=6?'summer':m<=11&&m>=9?'autumn':'winter'}
function renderTicker(){const s=document.documentElement.dataset.season||'summer',l=H8.lang,it=(TIPS[s][l]||TIPS[s].ky).concat(EVER[l]||EVER.ky);
 $('ticker').innerHTML='<div class="tl">📰 '+n('news')+'</div><div class="tw"><div class="ti">'+it.concat(it).map(x=>'<span>'+escapeHTML(x)+'</span>').join('')+'</div></div>'}
function particles(s){document.querySelectorAll('.flake').forEach(e=>e.remove());for(let i=0;i<14;i++){const f=document.createElement('span');f.className='flake';f.textContent=FL[s];f.style.cssText='left:'+Math.round(Math.random()*100)+'vw;font-size:'+(14+Math.random()*14|0)+'px;animation-duration:'+(9+Math.random()*10).toFixed(1)+'s;animation-delay:-'+(Math.random()*12).toFixed(1)+'s';document.body.appendChild(f)}}
function setSeason(s){document.documentElement.dataset.season=s;try{localStorage.setItem(SK,s)}catch(e){}$('seasonBtn').textContent=SEAS[s];renderTicker();particles(s);document.querySelectorAll('.season-menu button').forEach(b=>b.classList.toggle('on',b.dataset.s===s));$('seasonMenu').classList.remove('open')}
function seasonUI(){const w=document.createElement('div');w.className='season-wrap';w.innerHTML='<button type="button" class="btn outline season-btn" id="seasonBtn" aria-label="Season"></button><div class="season-menu" id="seasonMenu">'+SKEYS.map(k=>'<button type="button" data-s="'+k+'">'+SEAS[k]+'</button>').join('')+'</div>';
 const nb=document.querySelector('.notify-btn');nb.after(w);$('seasonBtn').onclick=()=>$('seasonMenu').classList.toggle('open');w.querySelectorAll('.season-menu button').forEach(b=>b.onclick=()=>setSeason(b.dataset.s));
 document.addEventListener('click',e=>{const m=$('seasonMenu');if(m&&!e.target.closest('.season-wrap'))m.classList.remove('open')})}
function seasonTitles(){SKEYS.forEach((k,i)=>{const b=document.querySelector('.season-menu button[data-s="'+k+'"]');if(b){b.title=n('seasons')[i];b.setAttribute('aria-label',n('seasons')[i])}})}
// ---- chat
let sock=null,online=false,onlineN=0,chatTab='g',thread='support',gmsgs=jget(GK,null)||[];
const dms=()=>{const d=jget(DK,{});if(!d.support)d.support={title:'support',msgs:[]};return d};
function paint(){const el=$('msgs');if(!el)return;let list;if(chatTab==='g'){list=gmsgs.length?gmsgs:[{sys:1,text:n('welcome')}]}else{const t=dms()[thread];list=t&&t.msgs.length?t.msgs:[{sys:1,text:n('dmHi')}]}
 el.innerHTML=list.map(m=>m.sys?'<div class="msg sys"><p>'+escapeHTML(m.text)+'</p></div>':'<div class="msg'+(m.from===myId()?' me':'')+'"><small>'+escapeHTML(m.name)+' · '+tm(m.t)+'</small><p>'+escapeHTML(m.text)+'</p></div>').join('');el.scrollTop=el.scrollHeight}
function statusPill(){const p=$('cstat');if(p){p.className='pill'+(online?' on':'');p.textContent=online?'● '+n('on')+' · '+onlineN:'○ '+n('off')}}
function renderChatCore(){const sel=Object.keys(dms()),sellers=[...new Set(data.map(x=>x[7]))];
 $('v-chat').innerHTML='<div class="title"><div><h2>'+n('chatT')+'</h2><p><span class="pill" id="cstat"></span></p></div></div><div class="ctabs"><button type="button" data-t="g" class="'+(chatTab==='g'?'on':'')+'">'+n('gTab')+'</button><button type="button" data-t="p" class="'+(chatTab==='p'?'on':'')+'">'+n('pTab')+'</button></div>'
 +(chatTab==='p'?'<div class="chips">'+sel.map(k=>'<button type="button" data-th="'+escapeHTML(k)+'" class="'+(k===thread?'on':'')+'">'+escapeHTML(k==='support'?n('support'):sellerName(dms()[k].title))+'</button>').join('')+'</div><select id="newDm" class="sort" style="width:100%;margin-bottom:10px"><option value="">'+n('newChat')+'</option>'+sellers.map(x=>'<option value="'+escapeHTML(x)+'">'+escapeHTML(sellerName(x))+'</option>').join('')+'</select>':'')
 +'<div class="chatbox"><div class="msgs" id="msgs"></div><form class="cform" id="cform"><input id="cin" maxlength="500" autocomplete="off" placeholder="'+n('ph')+'" aria-label="'+n('ph')+'"><button class="btn" type="submit" aria-label="Send">➤</button></form></div><p class="note">'+(chatTab==='g'?n('gNote')+' ':'')+(online?'':n('lNote'))+'</p>';
 $('v-chat').querySelectorAll('.ctabs button').forEach(b=>b.onclick=()=>{chatTab=b.dataset.t;renderChat()});
 $('v-chat').querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{thread=b.dataset.th;renderChat()});
 const nd=$('newDm');if(nd)nd.onchange=()=>{if(nd.value){const d=dms();if(!d[nd.value])d[nd.value]={title:nd.value,msgs:[]};jset(DK,d);thread=nd.value;renderChat()}};
 $('cform').onsubmit=sendMsg;statusPill();paint()}
let lastSend=0;
function sendMsg(e){e.preventDefault();const i=$('cin'),text=i.value.trim();if(!text||Date.now()-lastSend<800)return;lastSend=Date.now();const msg={id:lastSend+'',from:myId(),name:myName(),text:text.slice(0,500),t:lastSend};i.value='';
 if(chatTab==='g'){if(online)sock.emit('global:msg',msg);else{gmsgs.push(msg);gmsgs=gmsgs.slice(-60);jset(GK,gmsgs);paint()}}
 else{const d=dms();d[thread].msgs.push(msg);d[thread].msgs=d[thread].msgs.slice(-100);jset(DK,d);if(online)sock.emit('dm',{to:thread,msg});paint()}}
(function(){const sc=document.createElement('script');sc.src=(window.APEX_API||'')+'/socket.io/socket.io.js';sc.onload=()=>{try{sock=window.APEX_API?io(window.APEX_API):io();
 sock.on('connect',()=>{online=true;sock.emit('hello',{id:myId(),tok:myTok(),name:myName()});statusPill()});sock.on('disconnect',()=>{online=false;statusPill()});sock.on('auth_error',e=>{if(/another device/.test(e||'')&&!window._apxReId){window._apxReId=1;try{localStorage.removeItem('apexmart_uid');localStorage.removeItem('apexmart_tok')}catch(_){}sock.emit('hello',{id:myId(),tok:myTok(),name:myName()})}});
 sock.on('online',c=>{onlineN=c;statusPill()});sock.on('global:history',a=>{gmsgs=a;paint()});sock.on('global:msg',m=>{gmsgs.push(m);gmsgs=gmsgs.slice(-100);paint()});
 sock.on('dm',d=>{const dd=dms(),k=d.msg.from;if(!dd[k])dd[k]={title:d.msg.name,msgs:[]};dd[k].msgs.push(d.msg);jset(DK,dd);paint()})}catch(e){}};document.head.appendChild(sc)})();
// ---- profile
let editing=false;
function regForm(u){u=u||{};const roles=n('roles'),r=u.role!=null?u.role:0,regs=H8.regions.ky;
 return '<form class="pform" id="pf"><h2>'+n('regT')+'</h2><p class="muted" style="font-size:16px;margin:0">'+n('regD')+'</p><label>'+n('fName')+'<input id="pfN" maxlength="60" autocomplete="name" value="'+escapeHTML(u.name||'')+'"></label><label>'+n('fPhone')+'<input id="pfP" inputmode="tel" maxlength="20" autocomplete="tel" value="'+escapeHTML(u.phone||'')+'"></label><div class="chips" id="pfR">'+roles.map((x,i)=>'<button type="button" data-r="'+i+'" class="'+(i===r?'on':'')+'">'+['🧑‍🌾','🛒','👨‍🔬','🏪'][i]+' '+x+'</button>').join('')+'</div><label>'+n('fRegion')+'<select id="pfG">'+regs.map((x,i)=>'<option value="'+x+'"'+(x===u.region?' selected':'')+'>'+H8.regions[H8.lang][i]+'</option>').join('')+'</select></label><button class="btn" type="submit">'+(u.name?n('save'):n('regBtn'))+'</button></form>'}
function renderProfileBase(){const u=user(),el=$('v-profile');
 if(!u||editing){el.innerHTML=regForm(u);let role=u&&u.role!=null?u.role:0;el.querySelectorAll('#pfR button').forEach(b=>b.onclick=()=>{role=+b.dataset.r;el.querySelectorAll('#pfR button').forEach(x=>x.classList.toggle('on',x===b))});
  $('pf').onsubmit=e=>{e.preventDefault();const nm=$('pfN').value.trim(),ph=$('pfP').value.trim();if(nm.length<2||!phoneOK(ph)){toast(n('bad'));return}jset(UK,{id:myId(),name:nm,phone:ph,role,region:$('pfG').value,joined:(u&&u.joined)||Date.now()});apiPost('/api/users',{id:myId(),tok:myTok(),name:nm,phone:ph,role,region:$('pfG').value});if(!u)track('signup',role);editing=false;if(online)sock.emit('hello',{id:myId(),tok:myTok(),name:nm});toast(n('saved'));renderProfile()};return}
 const av=localStorage.getItem(H8.avatarKey),sc=[u.name,u.phone,u.role!=null,u.region,av].filter(Boolean).length*20,ords=jget(LEADK,[]).filter(x=>x.type==='order'),ls=userListings.length;
 el.innerHTML='<div class="pcard"><div class="pbanner"></div><div class="pbody"><img class="av" src="'+escapeHTML($('headerAvatar').src)+'" alt=""><h2>'+n('hello')+', '+escapeHTML(u.name)+'!</h2><span class="badge2">'+['🧑‍🌾','🛒','👨‍🔬','🏪'][u.role]+' '+n('roles')[u.role]+'</span><p class="muted" style="margin:8px 0 0;font-size:15px">📍 '+escapeHTML(regL(u.region))+' · 📞 '+escapeHTML(u.phone)+'</p>'
 +'<div style="text-align:left;margin-top:16px"><b style="font-size:15px">'+n('done')+': '+sc+'%</b><div class="pbar"><i style="width:'+sc+'%"></i></div></div>'
 +'<div class="pst"><div><b>'+ords.length+'</b><small>'+n('orders')+'</small></div><div><b>'+ls+'</b><small>'+n('ads')+'</small></div><div><b>'+Object.keys(dms()).length+'</b><small>'+n('chats')+'</small></div></div>'
 +'<div class="pact"><button type="button" onclick="openListing()"><span>➕</span>'+n('aAd')+'</button><button type="button" onclick="showCart()"><span>🛒</span>'+n('aCart')+'</button><button type="button" onclick="showView(\'chat\')"><span>💬</span>'+n('aChat')+'</button><button type="button" onclick="editing=true;renderProfile()"><span>✏️</span>'+n('aEdit')+'</button><button type="button" onclick="openAvatarEditor()"><span>📷</span>'+n('aPhoto')+'</button><button type="button" onclick="logoutUser()"><span>🚪</span>'+n('aOut')+'</button></div>'
 +'<div class="plist"><h3>'+n('myAds')+'</h3>'+(ls?userListings.slice(0,5).map(x=>'<p>• '+escapeHTML(x.name)+' — '+fmt(+x.price||0)+' сом</p>').join(''):'<p>'+n('none')+'</p>')+'</div></div></div>'}
function logoutUser(){if(confirm(n('outQ'))){try{localStorage.removeItem(UK)}catch(e){}renderProfile()}}
// ---- wiring
buildViews();
const _sc=window.setCat;window.setCat=function(c){_sc(c);showView('catalog')};
$('search').addEventListener('input',()=>showView('catalog'));$('regionPick').addEventListener('change',()=>showView('catalog'));
seasonUI();setSeason(curSeason());
const _sl3=window.setLang;window.setLang=function(l){_sl3(l);bnLabels();seasonTitles();renderTicker();if($('v-chat').classList.contains('on'))renderChat();if($('v-profile').classList.contains('on'))renderProfile()};
bnLabels();seasonTitles();
showView(VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'home');
