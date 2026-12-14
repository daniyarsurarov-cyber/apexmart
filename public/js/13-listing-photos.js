Object.assign(N.ky,{imgBad:'Бул сүрөттү ача албадык. Башка сүрөттү тандаңыз.',imgMax:'Эң көп 6 сүрөт'});
Object.assign(N.ru,{imgBad:'Не удалось открыть это фото. Выберите другое.',imgMax:'Не более 6 фото'});
Object.assign(N.tr,{imgBad:'Bu fotoğraf açılamadı. Başka bir fotoğraf seçin.',imgMax:'En fazla 6 fotoğraf'});
Object.assign(D,{'Кыргызстандын айыл чарбасына арналган санариптик маркетплейс — дыйкан, сатып алуучу жана агро адистер үчүн бирдиктүү мейкиндик.':['Цифровой маркетплейс для сельского хозяйства Кыргызстана: единое пространство для фермеров, покупателей и агроспециалистов.','Kırgızistan tarımı için dijital pazar yeri: çiftçiler, alıcılar ve tarım uzmanları için ortak alan.'],
 'Түшүмдү түз сатыңыз, үрөн жана агротоварларды табыңыз, малды жана агроном кызматтарын салыштырыңыз. Маалыматка таянып, ишенимдүү чечим кабыл алыңыз.':['Продавайте урожай напрямую, находите семена и агротовары, сравнивайте скот и услуги агрономов. Принимайте уверенные решения на основе данных.','Ürününüzü doğrudan satın, tohum ve tarım ürünlerini bulun, hayvanları ve ziraat uzmanı hizmetlerini karşılaştırın. Verilere dayanarak güvenle karar verin.']});
regDOM();
// ---- product gallery: thumbnails switch the main photo, main photo opens a full-screen viewer
(function(){const d=document.createElement('div');d.className='lb';d.id='lb';d.hidden=true;d.innerHTML='<button type="button" class="lbx" aria-label="Close">✕</button><img alt="">';document.body.appendChild(d);
 const close=()=>{d.hidden=true};d.onclick=close;document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
 document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;const th=t.closest('.product-detail-gallery img');
  if(th){const m=document.querySelector('#mx .detail-main-img');if(m){m.src=th.src;m.dataset.fb='';document.querySelectorAll('#mx .product-detail-gallery img').forEach(x=>x.classList.toggle('sel',x===th))}return}
  const mi=t.closest('#mx .detail-main-img');if(mi){d.querySelector('img').src=mi.src;d.hidden=false}})})();
// ---- listing photos: add up to 6, remove one by one, any image format the phone can open
window.listingImgData=window.listingImgData||[];
function renderListingPreview(){const box=$('imagePreview');if(!box)return;box.innerHTML=(window.listingImgData||[]).map((d,i)=>'<div class="pv"><img src="'+d+'" alt=""><button type="button" aria-label="Remove" onclick="removeListingImg('+i+')">✕</button></div>').join('')}
function removeListingImg(i){window.listingImgData.splice(i,1);renderListingPreview()}
async function compressFile(file){const d=await new Promise(r=>{const rd=new FileReader();rd.onload=()=>r(rd.result);rd.onerror=()=>r(null);rd.readAsDataURL(file)});if(!d)return null;const im=await loadImg(d);if(!im)return null;
 const k=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}
async function previewListingImages(e){const list=window.listingImgData=window.listingImgData||[],files=[...(e.target.files||[])];e.target.value='';
 for(const f of files){if(list.length>=6){toast(n('imgMax'));break}if(!/^image\//.test(f.type)||f.size>15*1024*1024){toast(n('imgBad'));continue}const d=await compressFile(f);if(!d){toast(n('imgBad'));continue}list.push(d);renderListingPreview()}renderListingPreview()}
const _ol=window.openListing;window.openListing=function(){_ol();window.listingImgData=[];renderListingPreview()};
