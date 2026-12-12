/* ---------------- 启动 ---------------- */
window.addEventListener('resize', () => { if (D) resizeView(); });
loadPrefs(); applyHand(); $('#bColor span').style.background = S.color;
renderGallery();
(function installTip(){
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (ios && !standalone && !localStorage.getItem('ps-install')) $('#installTip').classList.remove('hidden');
  $('#installClose').onclick = () => { localStorage.setItem('ps-install','1'); $('#installTip').classList.add('hidden'); };
})();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(()=>{});
