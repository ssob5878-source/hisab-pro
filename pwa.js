(()=>{"use strict";
  const bar=document.getElementById('pwa-install-bar'),button=document.getElementById('pwa-install-button'),help=document.getElementById('pwa-install-help');
  let promptEvent=null;
  const installed=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  if(bar&&!installed())bar.hidden=false;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;if(bar&&!installed())bar.hidden=false;});
  window.addEventListener('appinstalled',()=>{promptEvent=null;if(bar)bar.hidden=true;});
  if(button)button.addEventListener('click',async()=>{
    if(promptEvent){const p=promptEvent;promptEvent=null;try{await p.prompt();const result=await p.userChoice;if(result.outcome==='accepted'&&bar)bar.hidden=true;}catch(e){if(help){help.hidden=false;}}}
    else if(help){help.textContent=/iPhone|iPad|iPod/.test(navigator.userAgent)?'من Safari اضغط مشاركة، ثم «إضافة إلى الشاشة الرئيسية».':'من قائمة المتصفح (⋮) اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».';help.hidden=!help.hidden;}
  });
  if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(e=>console.warn('تعذر تفعيل الوضع دون اتصال:',e));
})();
