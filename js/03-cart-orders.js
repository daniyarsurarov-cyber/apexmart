// ApexMart: cart, orders/leads, listings storage, region filter, prices
const WA_NUMBER=(window.APEX_CONFIG&&window.APEX_CONFIG.whatsapp)||'996223303026';
const TT={
ky:{added:'Себетке кошулду',cleared:'Себет тазаланды',cart:'Себет',cartEmpty:'Себет бош',cartEmptyHint:'Каталогдон товар тандап, «Себетке» басыңыз.',total:'Жалпы сумма',name:'Атыңыз',phone:'Телефон (+996…)',send:'WhatsApp аркылуу жөнөтүү',clear:'Тазалоо',remove:'Өчүрүү',order:'Жаңы заказ',sent:'Заказ даярдалды, WhatsApp ачылды',formErr:'Атыңызды жана телефонуңузду туура жазыңыз',imgErr:'Сүрөт JPG, PNG же WebP жана 10 МБ чейин болушу керек',leadHint:'Телефонуңузду калтырыңыз, биз байланышабыз.',lead:'Өтүнмө',comment:'Суроо же комментарий',down:'↓ Төмөн',up:'↑ Жогору',avg:'→ Орточо',per:'сом / кг'},
ru:{added:'Добавлено в корзину',cleared:'Корзина очищена',cart:'Корзина',cartEmpty:'Корзина пуста',cartEmptyHint:'Выберите товар в каталоге и нажмите «В корзину».',total:'Итого',name:'Ваше имя',phone:'Телефон (+996…)',send:'Отправить в WhatsApp',clear:'Очистить',remove:'Удалить',order:'Новый заказ',sent:'Заказ подготовлен, открыт WhatsApp',formErr:'Укажите имя и корректный телефон',imgErr:'Фото должно быть JPG, PNG или WebP до 10 МБ',leadHint:'Оставьте телефон, мы свяжемся с вами.',lead:'Заявка',comment:'Вопрос или комментарий',down:'↓ Ниже',up:'↑ Выше',avg:'→ Средняя',per:'сом / кг'},
tr:{added:'Sepete eklendi',cleared:'Sepet temizlendi',cart:'Sepet',cartEmpty:'Sepet boş',cartEmptyHint:'Katalogdan ürün seçip «Sepete ekle» düğmesine basın.',total:'Toplam',name:'Adınız',phone:'Telefon (+996…)',send:'WhatsApp ile gönder',clear:'Temizle',remove:'Kaldır',order:'Yeni sipariş',sent:'Sipariş hazırlandı, WhatsApp açıldı',formErr:'Adınızı ve geçerli bir telefon girin',imgErr:'Fotoğraf JPG, PNG veya WebP olmalı ve 10 MB’ı geçmemeli',leadHint:'Telefonunuzu bırakın, sizinle iletişime geçelim.',lead:'Talep',comment:'Soru veya yorum',down:'↓ Düşük',up:'↑ Yüksek',avg:'→ Ortalama',per:'som / kg'}};
const T=()=>TT[H8.lang]||TT.ky;
const fmt=n=>n.toLocaleString('ru-RU');
const CK='apexmart_cart_v1',LK='apexmart_listings_v1',LEADK='apexmart_leads_v1';
const phoneOK=p=>/^\+?[0-9\s()-]{9,16}$/.test(p);
function pname(id){return H8.productNames[H8.lang][id-1]}
function loadCart(){try{const c=JSON.parse(localStorage.getItem(CK))||{},o={};Object.keys(c).forEach(k=>{const id=+k,q=+c[k];if(data.some(a=>a[0]===id)&&q>0)o[id]=Math.min(Math.floor(q),99)});return o}catch(e){return {}}}
function saveCart(c){try{localStorage.setItem(CK,JSON.stringify(c))}catch(e){}updCartNum()}
function updCartNum(){$('cartNum').textContent=Object.values(loadCart()).reduce((a,b)=>a+b,0)}
function add(id){const c=loadCart();c[id]=Math.min((c[id]||0)+1,99);saveCart(c);toast(T().added+': '+pname(id))}
function cartQty(id,d){const c=loadCart();c[id]=(c[id]||0)+d;if(c[id]<1)delete c[id];saveCart(c);showCart()}
function cartDel(id){const c=loadCart();delete c[id];saveCart(c);showCart()}
function cartClear(){saveCart({});closeModal();toast(T().cleared)}
function showCart(){const t=T(),c=loadCart(),ids=Object.keys(c).map(Number);
 if(!ids.length){modal(t.cartEmpty,t.cartEmptyHint);return}
 let total=0;
 const rows=ids.map(id=>{const x=data.find(a=>a[0]===id);total+=x[4]*c[id];return `<div class="crow"><div><b>${escapeHTML(pname(id))}</b><small>${fmt(x[4])} ${curr()} / ${escapeHTML(unitName(x[5]))}</small></div><div class="qty"><button type="button" aria-label="−" onclick="cartQty(${id},-1)">−</button><span>${c[id]}</span><button type="button" aria-label="+" onclick="cartQty(${id},1)">+</button><button type="button" aria-label="${t.remove}" onclick="cartDel(${id})">✕</button></div></div>`}).join('');
 modal(t.cart+' · '+ids.length,'',rows+`<p class="ctotal">${t.total}: <b>${fmt(total)} сом</b></p><input id="ordName" placeholder="${t.name}" autocomplete="name" maxlength="60"><input id="ordPhone" placeholder="${t.phone}" inputmode="tel" autocomplete="tel" maxlength="20"><button class="btn" type="button" onclick="sendOrder()">${t.send}</button> <button class="btn outline" type="button" onclick="cartClear()">${t.clear}</button>`)}
function pushLead(l){if(l.type==='order'||l.type==='lead')track(l.type,l.service||l.total);try{const a=JSON.parse(localStorage.getItem(LEADK)||'[]');a.unshift(l);localStorage.setItem(LEADK,JSON.stringify(a.slice(0,50)))}catch(e){}try{fetch((window.APEX_API||'')+'/api/leads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(l)}).catch(()=>{})}catch(e){}}
function openWA(text){window.open('https://wa.me/'+WA_NUMBER+'?text='+encodeURIComponent(text),'_blank','noopener')}
function sendOrder(){const t=T(),n=$('ordName').value.trim(),p=$('ordPhone').value.trim();
 if(n.length<2||!phoneOK(p)){toast(t.formErr);return}
 const c=loadCart();let total=0;
 const lines=Object.keys(c).map(id=>{const x=data.find(a=>a[0]==id);total+=x[4]*c[id];return '• '+pname(+id)+' × '+c[id]+' — '+fmt(x[4]*c[id])+' сом'});
 pushLead({type:'order',name:n,phone:p,items:c,total,date:new Date().toISOString()});
 openWA('ApexMart · '+t.order+'\n'+n+', '+p+'\n'+lines.join('\n')+'\n'+t.total+': '+fmt(total)+' сом');
 saveCart({});closeModal();toast(t.sent)}
function service(s){const t=T();
 modal(trD(s),t.leadHint,`<input id="ldName" placeholder="${t.name}" autocomplete="name" maxlength="60"><input id="ldPhone" placeholder="${t.phone}" inputmode="tel" autocomplete="tel" maxlength="20"><input id="ldNote" placeholder="${t.comment}" maxlength="300"><button class="btn" type="button" data-s="${escapeHTML(s)}" onclick="sendLead(this.dataset.s)">${t.send}</button>`)}
function sendLead(s){const t=T(),n=$('ldName').value.trim(),p=$('ldPhone').value.trim(),m=$('ldNote').value.trim();
 if(n.length<2||!phoneOK(p)){toast(t.formErr);return}
 pushLead({type:'lead',service:s,name:n,phone:p,note:m,date:new Date().toISOString()});
 openWA('ApexMart · '+t.lead+': '+s+'\n'+n+', '+p+(m?'\n'+m:''));closeModal();toast(t.sent)}
// images
function shrink(src,max,q){return new Promise(res=>{const im=new Image();im.onload=()=>{const r=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q))};im.onerror=()=>res(src);im.src=src})}
async function previewListingImages(e){const files=[...e.target.files].slice(0,6),box=$('imagePreview');box.innerHTML='';window.listingImgData=[];
 for(const f of files){if(!/^image\/(jpeg|png|webp)$/.test(f.type)||f.size>10*1024*1024){toast(T().imgErr);continue}
  const d=await new Promise(r=>{const rd=new FileReader();rd.onload=()=>r(rd.result);rd.readAsDataURL(f)});
  const s=await shrink(d,900,.78);window.listingImgData.push(s);const im=document.createElement('img');im.alt=f.name;im.src=s;box.appendChild(im)}}
function saveListings(){const slim=userListings.slice(0,8).map(x=>({...x,images:(x.images||[]).slice(0,3)}));
 try{localStorage.setItem(LK,JSON.stringify(slim))}catch(e){try{localStorage.setItem(LK,JSON.stringify(slim.map(x=>({...x,images:[]}))))}catch(_){}}}
try{JSON.parse(localStorage.getItem(LK)||'[]').forEach(x=>userListings.push(x))}catch(e){}
renderUserListings();
// prices with region highlight and translated labels
const REGN={ru:{'Чүй':'Чуйская','Талас':'Таласская','Ош':'Ошская','Ысык-Көл':'Иссык-Кульская','Баткен':'Баткенская','Жалал-Абад':'Джалал-Абадская','Нарын':'Нарынская'},tr:{'Чүй':'Çüy','Талас':'Talas','Ош':'Oş','Ысык-Көл':'Issık-Göl','Баткен':'Batken','Жалал-Абад':'Celal-Abad','Нарын':'Narın'}};
function priceRender(){const t=T(),a=prices[$('crop').value],avg=a.reduce((s,x)=>s+x[1],0)/a.length;
 $('priceRows').innerHTML=a.map(x=>{const nm=(REGN[H8.lang]||{})[x[0]]||x[0],on=regionSel&&x[0]===regionSel?' style="background:#eef8e8;font-weight:700"':'';
  return `<tr${on}><td>${nm}</td><td><b>${x[1]} сом</b></td><td>${t.per}</td><td class="${x[1]<avg?'down':x[1]>avg?'up':''}">${x[1]<avg?t.down:x[1]>avg?t.up:t.avg}</td></tr>`}).join('')}
$('regionPick').addEventListener('change',e=>{regionSel=e.target.value;render();priceRender();if(regionSel)document.getElementById('catalog').scrollIntoView({behavior:'smooth',block:'start'})});
// accessibility: dialogs + Esc
document.querySelectorAll('.modal').forEach(m=>{m.setAttribute('role','dialog');m.setAttribute('aria-modal','true')});
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelectorAll('.modal.open').forEach(m=>m.classList.remove('open'))});
updCartNum();render();priceRender();
