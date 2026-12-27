(() => {
 'use strict';
 const stage=document.getElementById('stage'),canvas=document.getElementById('game');
 const playLayer=document.getElementById('handles'),notice=document.getElementById('callout');
 const credits=document.getElementById('licenses'),returnFromLicense=document.getElementById('return');
 const showLoading=document.getElementById('boot');
 const q=new URLSearchParams(location.search);
 const chooseLang=()=>q.get('lang')==='zh'||(q.get('lang')!=='en'&&/^zh/i.test(navigator.language))?'zh':'en';
 const canvasFor=(w,h)=>{const z=document.createElement('canvas');z.width=w;z.height=h;return z;};
 const getPref=(key,def)=>{try {const s=localStorage.getItem('towlight.v1.'+key);return s===null?def:s;}catch(_){return def;}};
 const setPref=(key,value)=>{try {localStorage.setItem('towlight.v1.'+key,String(value))}catch(_){}};
 const startLang=q.has('lang')?chooseLang():getPref('lang',chooseLang());
 const sfx=createSound(AUDIO);
 const emit=(key,...data)=>{if(key==='event')sfx.event(data[0]);else sfx.emit(key,...data)};
 let frameState='', announced='',keys=new Set(),fingers=new Map(), clickHeld=new Map(),btns=new Map(),boxes=[],noPointer=false;
 const session=new HarborSession(towlight.Watch,emit,resetScreen,r=>Number(getPref('best'+r,'0'))||0,(r,n)=>setPref('best'+r,n));
 const v=session.v;
 v.lang=startLang==='zh'?'zh':'en';
 v.low=getPref('low',matchMedia('(prefers-reduced-motion: reduce)').matches?'1':'0')==='1';
 v.muted=getPref('mute','0')==='1';
 if(v.muted)sfx.mute(true);
 const tr=(en,zh)=>v.lang==='zh'?zh:en;
 const codes={KeyA:1,KeyD:2,ArrowLeft:4,ArrowRight:8,KeyJ:4,KeyK:8};
 const collect=()=>{let m=0;for(const k of keys)m|=codes[k]||0;for(const e of fingers.values())m|=e;return m;};
 function announce(msg){if(msg!==announced){announced=msg;notice.textContent=msg;}}
 function clearHands(){
   keys.clear();fingers.clear();clickHeld.clear();v.input=0;v.down='';v.hover='';session.pending=0;
 }
 function resetScreen(to){
   clearHands();frameState='';announced='';
   sfx.dim(to==='pause'||to==='end'||to==='demoEnd');
   if(to==='end') {shoutResult();}
 }
 function shoutResult(){
   announce(tr('End of watch. '+v.world.saved+' saved. Score '+v.world.score,
   '本局结束，救起 '+v.world.saved+' 人，得分 '+v.world.score));
 }
 function locale(){
   document.documentElement.lang=v.lang==='zh'?'zh-CN':'en';
   document.title=tr('TOWLIGHT — 45-second rescue','TOWLIGHT · 45 秒双人救援');
   canvas.setAttribute('aria-label',tr('Local rescue game. Steer with A, D and the two arrow keys. Lift with A and Right.','同屏两人救援。A、D 和左右方向键开船，同时点按 A 和右方向键拉网。'));
   returnFromLicense.textContent=tr('Back','返回');
   frameState='';
 }
 function changeLanguage(){v.lang=v.lang==='zh'?'en':'zh';setPref('lang',v.lang);locale();}
 function sound(){v.muted=!v.muted;setPref('mute',v.muted?'1':'0');sfx.mute(v.muted);if(!v.muted)sfx.emit('dip',.54);frameState='';}
 async function fullscreen(){
   try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else if(stage.requestFullscreen)await stage.requestFullscreen({navigationUI:'hide'});
     else if(stage.webkitRequestFullscreen)await stage.webkitRequestFullscreen();
     else throw Error('no fullscreen');
   }catch(_){const b=document.getElementById('toast');b.hidden=false;b.textContent=tr('Use F11 for browser full screen.','可按 F11 切换浏览器全屏。');clearTimeout(fullscreen.timer);fullscreen.timer=setTimeout(()=>b.hidden=true,2800);}
 }
 function switchFull(){v.full=!!(document.fullscreenElement||document.webkitFullscreenElement);frameState='';}
 function go(id){
   if(credits.open)return;
   if(id!=='sound')void sfx.wake();
   switch(id){
     case 'help':session.transition('help');break;
     case 'info':session.transition('info');break;
     case 'backHome':case 'back':case 'home':session.home();break;
     case 'launch':case 'startNow':session.launch(v.world.course);break;
     case 'again':if(v.demonstration)session.replay(true);else session.launch();break;
     case 'next':session.launch(v.world.course+1);break;
     case 'language':changeLanguage();break;
     case 'pause':session.pause('player');break;
     case 'continue':session.resume();break;
     case 'sound':sound();break;
     case 'screen':void fullscreen();break;
     case 'watch':session.replay();break;
     case 'tutorial':session.replay(true);break;
     case 'closeReplay':session.endReplay();break;
     case 'motion':v.low=!v.low;setPref('low',v.low?'1':'0');frameState='';break;
     case 'license':clearHands();credits.showModal();returnFromLicense.focus();break;
     default:{
       const k=boxes.find(b=>b.id===id)?.key;
       if(k)session.move(k);
     }
   }
 }
 function press(e) {
   if(credits.open||e.metaKey||e.ctrlKey||e.altKey||e.isComposing)return;
   const code=e.code,k=codes[code]||0;
   const useKeys=['Space','Enter','Escape','KeyP','KeyR','KeyH','KeyM','KeyF','KeyL','Tab'];
   if(!k&&!useKeys.includes(code))return;
   if(code==='Tab'){noPointer=true;return;}
   if((code==='Enter'||code==='Space')&&noPointer&&document.activeElement?.tagName==='BUTTON')return;
   e.preventDefault();
   if(e.repeat)return;
   void sfx.wake();
   if(k){
     if(!keys.has(code)) {
       if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();
       keys.add(code);session.move(k);
     }
     return;
   }
   if(code==='KeyM'){sound();return;}
   if(code==='KeyF'){void fullscreen();return;}
   if(code==='KeyL'){changeLanguage();return;}
   if(code==='KeyH'&&v.screen==='cover'){go('help');return;}
   if(code==='Escape'||code==='KeyP'){
     if(v.screen==='pause')session.resume();
     else if(['help','info','end','demoEnd'].includes(v.screen)&&code==='Escape')session.home();
     else if((v.screen==='replay'||(v.demonstration&&v.screen==='count'))&&code==='Escape')session.endReplay();
     else session.pause('player');return;
   }
   if(code==='KeyR'&&['end','demoEnd'].includes(v.screen)){session.replay(v.demonstration);return;}
   if(code==='Enter'||code==='Space'){
     if(['cover','help','end','demoEnd'].includes(v.screen))session.launch(v.world.course);
     else if(v.screen==='info')session.home();
     else if(v.screen==='pause')session.resume();
     else if(v.screen==='replay'||(v.demonstration&&v.screen==='count'))session.endReplay();
     else if(v.screen==='play')session.pause('player');
   }
 }
 function release(e){keys.delete(e.code);}
 function ptrUp(e){
   if(fingers.has(e.pointerId))fingers.delete(e.pointerId);
   const name=clickHeld.get(e.pointerId);clickHeld.delete(e.pointerId);
   if(name&&v.down===name) v.down='';
   if(e.pointerType!=='mouse') v.hover='';
 }
 function controls(){
   const f=[v.screen,v.muted,v.full,v.low,v.lang,v.ready].join('.');
   if(f===frameState){return;}
   const desired=new Set(boxes.map(a=>a.id));
   for(const [key,b] of btns){
     if(!desired.has(key)){b.remove();btns.delete(key);}
   }
   frameState=f;
   for(const box of boxes){
     const {id,x,y,w,h,key,caption}=box;
     let b=btns.get(id);
     if(!b){
       b=document.createElement('button');
       b.type='button';b.dataset.action=id;
       b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')v.hover=id});
       b.addEventListener('pointerleave',()=>{if(v.hover===id)v.hover=''});
       b.addEventListener('pointerdown',e=>{
         if(e.button!==0||credits.open)return;
         noPointer=false;v.focus='';
         if(document.activeElement?.tagName==='BUTTON')document.activeElement.blur();
         if(key){
           e.preventDefault();
           try{b.setPointerCapture(e.pointerId)}catch(_){}
           fingers.set(e.pointerId,key);void sfx.wake();session.move(key);
         }else{v.down=id;clickHeld.set(e.pointerId,id);}
       });
       b.addEventListener('lostpointercapture',ptrUp);
       b.addEventListener('click',e=>{
         e.preventDefault();
         if(!key||e.detail===0)go(id);
       });
       b.addEventListener('focus',()=>{if(noPointer)v.focus=id;});
       b.addEventListener('blur',()=>{if(v.focus===id)v.focus='';});
       playLayer.appendChild(b);btns.set(id,b);
     }
     b.setAttribute('aria-label',caption);
     b.style.left=x/16+'%';b.style.top=y/9+'%';b.style.width=w/16+'%';b.style.height=h/9+'%';
   }
 }
 function inactive(){clearHands();session.pause('focus');sfx.hide(true);}
 function active(){if(!document.hidden)sfx.hide(false);}
 function status(){
   const s=v.world;
   if(v.screen==='play'||v.screen==='replay'){
     const text=tr('Saved '+s.saved+' of '+s.target+', score '+s.score+' · '+Math.ceil((2700-s.tick)/60)+'s','已救起 '+s.saved+' 人，目标 '+s.target+' 人，得分 '+s.score+'，还剩 '+Math.ceil((2700-s.tick)/60)+' 秒');
     if(canvas.getAttribute('aria-description')!==text)canvas.setAttribute('aria-description',text);
     if(v.demonstration)announce(tr('Control demo, '+s.saved+' saved','自动示范，已救起 '+s.saved+' 人'));
     else if(s.caught>=0)announce(tr('Pull apart. Tap A and right arrow.','向外拉网，点按 A 和右方向键。'));
     else announce(tr(s.saved+' saved, steer for the next ring','救起 '+s.saved+' 人，准备接圈。'));
   }else {
     canvas.removeAttribute('aria-description');
     if(v.screen==='end')shoutResult();
     else if(v.screen==='demoEnd')announce(tr('Demo result. '+s.saved+' saved. No record stored.','操作示范结束，救起 '+s.saved+' 人。不计入纪录。'));
     else if(v.screen==='pause')announce(tr('Paused','已暂停'));
     else if(v.screen==='count')announce(v.demonstration?tr('Scripted demonstration','自动示范开始'):tr('Get ready','准备出航'));
     else if(v.screen==='cover')announce(tr('Two players. Start with Space. H for instructions.','两位玩家，空格开始，按 H 查看玩法。'));
     else announce(v.screen==='help'?tr('How to play','玩法说明'):tr('About Towlight','关于 Towlight'));
   }
 }
 async function boot(){
   locale();
   const logo=new Image();logo.src=EMBLEM;
   await Promise.all([logo.decode(),document.fonts.load('800 50px Relay'),document.fonts.load('700 32px East'),document.fonts.load('700 24px Gauge')]);
   const context=canvas.getContext('2d',{alpha:false});
   const shore=createHarbor(context,canvasFor,logo);
   let last=0;
   let lastDraw=-99;
   function render(tm){
     const dt=last?Math.max(0,(tm-last)/1000):0;last=tm;
     session.update(dt,collect());
     const isPlaying=v.screen==='play'||v.screen==='count'||v.screen==='replay';
     const interval=(document.hidden?180:isPlaying?0:v.screen==='cover'?1000/42:1000/22);
     if(tm-lastDraw>=interval||!frameState){
       lastDraw=tm;
       boxes=shore.draw(v);controls();status();
     }
     requestAnimationFrame(render);
   }
   window.addEventListener('keydown',press);window.addEventListener('keyup',release);
   for(const name of ['pointerup','pointercancel'])window.addEventListener(name,ptrUp,{capture:true});
   playLayer.addEventListener('contextmenu',e=>e.preventDefault());
   window.addEventListener('blur',inactive);window.addEventListener('focus',active);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)inactive();else{last=0;active();}});
   document.addEventListener('fullscreenchange',switchFull);document.addEventListener('webkitfullscreenchange',switchFull);
   returnFromLicense.addEventListener('click',()=>credits.close());
   document.getElementById('legal').textContent=LICENSES;
   credits.addEventListener('close',()=>{v.focus='';v.down='';});
   showLoading.hidden=true;
   render(performance.now());
 }
 boot().catch(e=>{showLoading.textContent=tr('Could not start. Open the original file in a current version of Chrome or Edge.','加载失败，请用新版 Chrome 或 Edge 打开原版 HTML 文件。');console.error(e);});
})();