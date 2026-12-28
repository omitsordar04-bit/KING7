'use strict';
/* app builds only: a normal browser gets a notice and the game never loads */
if(!(/Electron|; wv\)/.test(navigator.userAgent)||(window.Capacitor&&window.Capacitor.isNativePlatform()))){
 document.body.innerHTML='<p style="color:#fff;background:#000;padding:40px;text-align:center">এই গেম ব্রাউজারে খেলা যায় না। অ্যাপ ডাউনলোড করো।</p>';window.stop();throw 0;}
