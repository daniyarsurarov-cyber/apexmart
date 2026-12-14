// ---- SEO/marketing: language links, product deep links, sharing, html lang
function shareProduct(id){const x=data[id-1];if(!x)return;const url=location.origin+'/?p='+id+'&utm_source=share'+(H8.lang!=='ky'?'&lang='+H8.lang:''),t=pname(id)+' · '+fmt(x[4])+' сом · ApexMart';track('share',id);if(navigator.share){navigator.share({title:'ApexMart',text:t,url}).catch(()=>{})}else openWA(t+'\n'+url)}
const _d9=window.h8details||window.details;window.details=function(id){_d9(id);track('product_view',id);const mx=$('mx');if(mx)mx.insertAdjacentHTML('beforeend','<button class="btn outline" type="button" style="margin-top:10px" onclick="shareProduct('+id+')">↗ '+n('shareCard')+'</button>')};
const _sl9=window.setLang;window.setLang=function(l){_sl9(l);document.documentElement.lang=l};
document.documentElement.lang=H8.lang;
{const q=new URLSearchParams(location.search),ql=q.get('lang');
 if(ql==='ky'||ql==='ru'||ql==='tr'){const t0=window.toast;window.toast=()=>{};try{setLang(ql)}finally{window.toast=t0}}
 const pid=+q.get('p');if(pid>=1&&pid<=data.length)setTimeout(()=>{showView('market');details(pid)},400)}
