/* TOWLIGHT | Canvas renderer. Geometry is in water-space (1600 × 900).
 * The same drawing functions run on the exhibit and in the local replay renderer. */
function createHarbor(ctx, makeCanvas, emblem) {
  'use strict';
  const W=1600,H=900, TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs;
  const saturate = v=>Math.max(0,Math.min(1,v));
  const clamp = (v,lo,hi)=>Math.max(lo,Math.min(v,hi));
  const ramp = (a,b,p)=>a+(b-a)*p;
  const ease = p=>1-Math.pow(1-saturate(p),3);
  const gold='#ffb627',mint='#26e0c2',milk='#f7f3e6',ice='#d3f5f7',ink='#061824',navy='#081f2e',red='#ff5428';
  const display='"Relay", Impact, "Arial Black", sans-serif';
  const sans='"East", "Microsoft YaHei", "PingFang SC", Arial, sans-serif';
  const mono='"Gauge", "SFMono-Regular", Consolas, monospace';
  let c=ctx;
  const shapes=new Map();
  function path(d,color,stroke,w=1) {
    let p=shapes.get(d);
    if (!p) {p=new Path2D(d);shapes.set(d,p);}
    if(color){c.fillStyle=color;c.fill(p);}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p);}
  }
  function poly(a,color,edge,l=1) {
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    c.closePath();
    if(color){c.fillStyle=color;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke();}
  }
  function line(a,color,w=2,cap='round') {
    c.beginPath();c.moveTo(a[0],a[1]);
    for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
    c.lineJoin='round';c.lineCap=cap;c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  function rect(x,y,w,h,r,color,edge=null,l=1) {
    const k=Math.min(r,w/2,h/2);
    c.beginPath();c.moveTo(x+k,y);c.lineTo(x+w-k,y);c.quadraticCurveTo(x+w,y,x+w,y+k);
    c.lineTo(x+w,y+h-k);c.quadraticCurveTo(x+w,y+h,x+w-k,y+h);
    c.lineTo(x+k,y+h);c.quadraticCurveTo(x,y+h,x,y+h-k);c.lineTo(x,y+k);c.quadraticCurveTo(x,y,x+k,y);c.closePath();
    if(color){c.fillStyle=color;c.fill();}
    if(edge){c.strokeStyle=edge;c.lineWidth=l;c.stroke();}
  }
  function oval(x,y,rx,ry,color,edge=null,w=1,angle=0) {
    c.beginPath();c.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),angle,0,TAU);
    if(color){c.fillStyle=color;c.fill()}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke();}
  }
  function arc(x,y,r,a,b,color,w=2) {
    c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.stroke();
  }
  function gradient(x0,y0,x1,y1,stops) {
    const g=c.createLinearGradient(x0,y0,x1,y1);
    for(const [a,b] of stops)g.addColorStop(a,b);
    return g;
  }
  function halo(x,y,rr,rgb,opacity=1,stretch=1) {
    c.save();c.translate(x,y);c.scale(1,stretch);
    const g=c.createRadialGradient(0,0,0,0,0,rr);
    g.addColorStop(0,'rgba('+rgb+','+opacity+')');g.addColorStop(.36,'rgba('+rgb+','+opacity*.46+')');
    g.addColorStop(1,'rgba('+rgb+',0)');
    c.fillStyle=g;c.fillRect(-rr,-rr,rr*2,rr*2);c.restore();
  }
  function glyph(s,x,y,size,face,fill,align='center',weight=700,max=0,spacing=0) {
    c.save();c.textAlign=align;c.textBaseline='middle';c.fillStyle=fill;
    c.font=weight+' '+size+'px '+face;
    if ('letterSpacing' in c)c.letterSpacing=spacing+'px';
    if(max>0 && c.measureText(s).width>max)c.fillText(s,x,y,max);
    else c.fillText(s,x,y);
    c.restore();
  }
  function rng(seed) {
    let s=seed>>>0;
    return ()=>{ s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296; };
  }
  function cache(w,h,fn) {
    const tile=makeCanvas(w,h),old=c;c=tile.getContext('2d');
    c.lineJoin='round';c.lineCap='round';
    fn();c=old;
    return tile;
  }
  // Every shore stone is cut into individually lit facets.
  function rock(x,y,size,angle,variant,wet=true) {
    c.save();c.translate(x,y);c.scale(size/57,size/57);c.rotate(angle);
    if(wet) {
      oval(-3,18,74,51,'rgba(1,11,20,.45)');
      path('M-70 5Q-76-21-41-46L9-54 55-30Q87 6 60 34L35 48 0 45-35 50-64 26Z','#2e828a');
      path('M-74-4Q-70-43-19-55L9-59 53-35 73-11 56-26 29-33-6-52-29-45-56-31Z','#cafdf2');
      path('M-69 11L-68 23-50 42-23 52-42 49-62 36-76 14Z M32 51L55 40 74 10 68 31 52 44Z','#83d4cf');
    }
    path('M-62 11L-54-21-25-44 13-48 44-32 64-8 54 24 25 42-26 44-53 29Z','#06131e',ink,3);
    path('M-60 9L-51-21-23-43 16-45 39-32 57-9 34 12 4 23-36 13Z',variant?'#1a3446':'#163043');
    path('M-59 9L-52-20-24-41-8-23-25-12-35 12Z',variant?'#3b5966':'#2f5160');
    path('M-24-42L14-46 39-32 12-16-7-22Z',variant?'#52717c':'#436374');
    path('M38-32 59-9 34 10 10-16Z','#254356');
    path('M-36 12L4 23 24 41-24 41-48 28Z','#0a1e30');
    path('M-59 3L-52-19-24-42 12-46-20-36-31-31-46-18Z','#6f9298');
    path('M-5-22L11-15 0 7 1-9-13-8Z M31 15L20 32 22 16Z','#0d2334');
    if(wet){line([-65,24,-53,36,-30,42],'#a7d8d9',3);line([43,-36,56,-22,64,-17],'#f9f3d9',2);}
    c.restore();
  }
  function pine(x,y,s) {
    c.save();c.translate(x,y);c.scale(s,s);
    line([0,-9,1,25],'#071622',6);
    path('M0-64L-18-28-9-31-26-5-14-9-31 13Q-6 20 0 17L31 13 14-9 26-5 9-31 18-28Z','#03121b');
    path('M-1-61L-18-28-8-32-24-8-14-11-29 12-7 2-3-20-10-16 0-33Z','#164044');
    path('M0-62L8-31 3-33 15-10 4-14 18 7 4 2Z','#0a272f');
    c.restore();
  }
  function jetty(x,y,flip) {
    c.save();c.translate(x,y);c.scale(flip,1);c.rotate(-.17);
    rect(-35,-8,216,76,5,'rgba(3,14,22,.7)');
    rect(-32,-26,203,79,3,'#614535',ink,6);
    for(let s=0;s<15;s++) {
      let a=-27+s*13;
      rect(a,-22,11,68,1,s%3===0?'#89674d':'#ae8057');
      line([a+3,-20,a+3,40],'#d19c62',1);
      line([a+8,2,a+8,23],'#846147',1);
    }
    for(let off of [17,86,158])for(let k of [-24,42]){
      oval(off,k,10,10,'#392f2c',ink,3);
      oval(off-1,k-3,8,7,'#b48d70');
      oval(off-2,k-4,4.3,3.3,'#79573e');
    }
    rect(8,-9,37,32,3,'#876045',ink,3);line([11,-6,42,20],'#cb9560',5);
    oval(101,7,15,15,ink);oval(101,7,10,10,'#996343',milk,4);
    for(let i=0;i<4;i++)arc(101,7,10,i*1.57,i*1.57+.66,red,5);
    c.restore();
  }
  function lighthouse(x,y) {
    c.save();c.translate(x,y);
    oval(0,65,86,37,'#061924');oval(0,54,82,35,'#254456');
    oval(0,50,61,28,'#55727a');oval(0,55,54,22,'#152f3a');
    path('M-28-64L-43 53Q-4 80 43 53L28-64Z',milk,ink,5);
    path('M-29-64L-42 52Q-29 62-16 64L-7-64Z','#8195a2');
    path('M-37 9Q1 26 36 9L32-23Q1-9-33-23Z','#e85435');
    path('M-33-22L-37 9-13 16-11-15Z','#972f2b');
    rect(-8,36,16,28,4,'#0a2535');
    rect(4,-46,11,15,5,'#0e364a');
    oval(0,-63,43,19,'#061823');oval(0,-70,44,15,'#cf5033',ink,4);
    rect(-25,-113,50,48,6,'#ffc462',ink,5);
    rect(-13,-109,30,36,5,'#fffab9');
    for(const i of [-24,-8,16,25])line([i,-114,i,-68],ink,4);
    path('M-36-111Q-32-125 0-142Q29-131 36-111Z','#f35a32',ink,5);
    path('M-35-112Q-30-127 0-140L-11-113Z','#ab3c32');
    line([0,-139,0,-157],ink,5);oval(0,-157,4,4,'#ffbd51');
    halo(3,-92,91,'255,172,50',.62);
    halo(4,-90,47,'255,209,71',.96);
    oval(4,-91,10,12,'#fffbd4');
    c.restore();
  }
  function island(side,hero,random){
    const landWidth=hero?1:.42;
    c.save();if(side<0){c.translate(W,H);c.scale(-1,-1);}
    c.scale(landWidth,1);
    const a=[-45,-50,263,-50,234,50,167,93,122,142,156,185,132,232,209,296,198,342,154,399,87,420,129,526,80,564,55,666,126,708,173,791,239,855,263,977,-55,977];
    for(const [d,col] of [[72,'rgba(17,99,111,.32)'],[48,'#215f70'],[27,'#2b8689'],[19,'#6eb1b0'],[11,'#a6ded3'],[6,'#185069'],[0,'#102b39']]){
      c.save();c.translate(d,0);poly(a,col);c.restore();
    }
    for(let i=2;i<a.length-2;i+=2){
      const x=a[i],y=a[i+1];rock(x-12,y,37+random()*25,random()*3,i%4===0,false);
      rock(x-80,y+6,37+random()*41,random()*3,false,false);
      if(random()>.55)rock(x+54,y+28,12+random()*14,i*.39,true,true);
    }
    poly([-90,-10,207,-10,132,76,69,120,122,213,94,247,158,298,119,374,29,429,66,505,7,630,87,730,104,801,211,932,-32,949], '#081a25');
    c.restore();
    if(!hero)return;
    c.save();
    if(side>0) {
      jetty(8,545,1);
      for(let i=0;i<13;i++)pine(random()*101-9,random()*178+222,.43+random()*.41);
      for(let i=0;i<12;i++)pine(random()*132-13,random()*152+781,.51+random()*.61);
      lighthouse(105,331);
    }else{
      jetty(1589,440,-1);
      for(let i=0;i<19;i++)pine(1608-random()*125,random()*269+514,.44+random()*.74);
      for(let i=0;i<13;i++)pine(1628-random()*133,random()*140+22,.55+random()*.62);
      for(let j=0;j<3;j++){
        c.save();c.translate(1573-34*j,142+61*j);c.rotate(-.21);
        rect(-36,-15,72,54,3,'#143748',ink,5);
        rect(-24,20,15,11,2,'#fbbd63');rect(9,20,12,11,2,'#ffdf97');
        path('M-47 13L-39-21 31-21 44 13Z','#aa4e3a',ink,4);
        path('M-43 6L-32-21 29-21 39 6Z','#ec7745');
        for(let i=0;i<6;i++)line([-30+i*11,-19,-36+i*13,7],'#813e36',2);
        halo(1,22,50,'255,146,18',.42);
        c.restore();
      }
    }
    c.restore();
  }
  // Layered gouache colors are baked once. Foam, current and the search
  // beams are redrawn every frame. No external texture or network request.
  function baseSea(hero) {
    const random=rng(72901);
    return cache(W,H,()=>{
      c.fillStyle=gradient(0,0,0,H,[[0,'#061826'],[.31,'#0e374b'],[.59,'#12536a'],[.85,'#0b384b'],[1,'#061c2c']]);c.fillRect(0,0,W,H);
      halo(805,493,792,'18,111,139',.64,.81);
      halo(1214,531,430,'17,111,118',.31,.9);
      halo(531,756,417,'7,37,68',.6,.8);
      for(let s=0;s<38;s++){
        c.save();c.translate(random()*W,random()*H);c.rotate(-.56+random()*.32);
        oval(0,0,160+random()*376,17+random()*82,random()>.52?'rgba(48,177,175,.039)':'rgba(3,22,42,.047)');
        c.restore();
      }
      // Wide curving bands give each water depth a separate contour.
      for(let i=0;i<13;i++){
        let y=74*i-44;
        c.beginPath();c.moveTo(0,y);
        c.bezierCurveTo(300,y+123,709,y-53,1018,y+7);
        c.quadraticCurveTo(1350,y+18,1600,y-64);
        c.lineWidth=3+random()*16;c.strokeStyle='rgba(5,28,49,.087)';c.stroke();
      }
      for(let i=0;i<1700;i++){
        const x=random()*W,y=random()*H,k=4+random()**2*50;
        const col=random()<.42?'rgba(171,234,230,.062)':'rgba(0,14,34,.103)';
        poly([x,y,x+k*.42,y-2,x+k,y-1.8,x+k*.59,y+1+random()*3],col);
      }
      for(let side of [1,-1])island(side,hero,random);
      // Fine, fixed screen print grain. It stays behind the game pieces.
      const pixels=c.getImageData(0,0,W,H),pix=pixels.data;
      for(let i=0;i<pix.length;i+=4) {
        const dust=(random()+random()-1)*7;
        pix[i]+=dust;pix[i+1]+=dust;pix[i+2]+=dust;
      }
      c.putImageData(pixels,0,0);
    });
  }
  const sea=baseSea(false),cover=baseSea(true);
  const rngW=rng(907), ripples=Array.from({length:182},(_,i)=>({
    x:rngW()*1480+60,y:rngW()*1100-130,s:16+Math.pow(rngW(),2)*56,phase:rngW()*TAU,
    k:27+rngW()*37,speed:.48+rngW()*.45,taper:i%3===0
  }));
  function beam(x,y,dx,dy,r,color,power) {
    c.save();c.translate(x,y);let d=Math.hypot(dx,dy);
    c.rotate(Math.atan2(dy,dx));
    let rgb='rgba('+color+',';
    let lights=gradient(0,0,d,0,[[0,rgb+power+')'],[.73,rgb+(power*.44)+')'],[1,rgb+'0)']]);
    poly([0,-6,d,-r,d,r,0,6],lights);
    c.globalAlpha*=.38;poly([0,0,d,-r*.68,d,r*.92,0,1],lights);
    c.restore();
  }
  function water(t,hero,active) {
    c.drawImage(hero?cover:sea,0,0);
    if(hero) {
      let a=-.16+.24*sin(t*.31);
      beam(109,240,916*cos(a),920*sin(a),141,'255,215,138',.25);
      halo(111,241,42,'255,200,82',.76);
      for(let j=0;j<5;j++){
        let x=1525-j*11;
        for(let i=0;i<6;i++){
          let y=333+i*12+5*cos(i+j+t*1.3);
          let size=12+6*sin(t*1.65+4*j+i);
          oval(x+sin(i)*12,y,size,1.5,'rgba(255,168,79,'+(.23/(j+1))+')');
        }
      }
    }
    for(let i=0;i<ripples.length;i++) {
      const p=ripples[i], k=t*p.speed+p.phase;
      const x=p.x+16*sin(k), y=((p.y+1100+t*p.k*(active?1.7:.47))%1100)-80;
      if(y<0||y>900)continue;
      const w=p.s*(.77+sin(k*2.7)*.23);
      const alpha=(.048+.055*(.5+.5*cos(k*3.2)))*(hero?1.1:.85);
      if(p.taper)poly([x-w*.54,y+1,x-w*.24,y-2,x,y-.4,x+w*.57,y-3,x+w*.25,y+1.3,x-w*.24,y+2.2],'rgba(168,244,248,'+alpha+')');
      else line([x-w*.5,y,x-w*.12,y-2,x+w*.48,y+sin(k)*3],'rgba(168,236,237,'+alpha+')',1.4);
      if(i%14===0)oval(x+24,y+10,w*.15,1.7,'rgba(176,235,241,.27)');
    }
  }
  function ripple(x,y,w,t,color,power=1) {
    for(let i=0;i<3;i++){
      const f=(t*.54+i*.333+1)%1,r=w*(.66+.46*f);
      c.save();c.globalAlpha*=power*(1-f)*.74;c.translate(x,y);c.scale(1,.67);
      arc(0,0,r,.25+i*.35,2.3+i*.39,color,2.1);
      arc(0,0,r,3.3+i*.45,5.62+i*.35,color,2);
      c.restore();
    }
  }
  function pearl(x,y,size,alpha){
    c.save();c.translate(x,y);c.scale(size,size);c.globalAlpha*=alpha;
    path('M0-10L2-2 8 0 2 2 0 10-2 2-8 0-2-2Z',milk);
    c.restore();
  }
  function tail(x,y,scale,angle,t,motion,side){
    c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle*.85);
    for(let s of [-1,1]){
      c.save();c.scale(s,1);
      const p=sin((side+s)*3+t*2.8);
      const grad=gradient(0,29,0,230,[[0,'rgba(194,247,245,.43)'],[1,'rgba(145,242,224,0)']]);
      poly([12,26,35,13,58,77,96,182,104,230,77,198,49,122,21,89],grad);
      for(let q=0;q<24;q++){
        const phase=(t*(.59+motion*.43)+q*.4132+17.64*side+12)%1;
        const h=phase*201,r=(.6+sin(3.13*q+p)*.34)*(4.6-2*phase);
        const xr=32+.34*h+(6+phase*14)*sin(q*13+phase*4);
        c.globalAlpha=(1-phase)*(.7+.23*p);
        oval(xr,12+h,r*.83,r*(1+phase),q%3?'#d1f6f2':'#58c5cd');
        if(q%4===0)line([xr+1,h+17,xr+3,h+23,xr+10,h+35],ice,1.6);
      }
      c.globalAlpha=1;
      path('M38-9Q48 27 61 52L51 46 64 75Q49 57 45 39L40 43 32 8Z','rgba(214,251,237,.84)');
      c.restore();
    }
    for(let q=0;q<20;q++){
      const phase=(t+.3773*q)%1;
      const x=sin(q*5.2+phase*1.85)*(9+phase*23);
      c.globalAlpha=(1-phase)*.61;oval(x,51+151*phase,2.7+phase*4,6+phase*6,'#b4ecf2');
    }
    c.restore();
  }
  function hullArt(k) {
    const col=k===1?gold:mint,accent=k===1?'#ffe391':'#99ffeb',sand=k===1?'#e37511':'#0e9d9e',shade=k===1?'#a24a22':'#076978';
    return cache(182,246,()=>{
      c.translate(91,124);
      path('M0-96C-33-72-47-30-47 2L-42 63Q-41 74-34 78H34Q41 74 42 63L47 2C47-30 33-72 0-96Z',ink,ink,5);
      path('M-43-18L-39 68Q0 78 39 68L44-18 30 11H-33Z',shade);
      path('M0-95Q-53-48-37 59Q-34 67 0 68Q34 67 37 59Q53-48 0-95Z',col,milk,3.7);
      path('M0-93Q-44-51-39 19L-32-4-25-30Z',accent);
      path('M0-93Q37-54 39 21L22 9 19-29Z',sand);
      path('M0-79Q-19-53-24-30L-19-19H19L24-30Q19-53 0-79Z',sand,shade,2);
      path('M-12-49L0-69 11-49 7-39-7-39Z',accent);
      path('M-5-53L0-62 5-53Z',ink);
      path('M-39-9L-29-16-25 6-41 15Z M39-9L29-16 25 6 41 15Z',milk);
      path('M-39-23L-29-30-28-24-40-15Z M39-23L29-30 28-24 40-15Z',milk);
      // Rubber rails, runners, stern and engine mounts.
      for(const s of [-1,1]){
        c.save();c.scale(s,1);
        path('M40-4L45-3 44 24 39 35 37 12Z',ink);
        line([31,17,30,48,24,54],ink,3);
        line([29,20,28,43],accent,2);
        oval(38,11,4,5,'#cadfd9',ink,2);
        rect(12,61,12,18,3,'#314451',ink,3);
        rect(13,71,10,5,2,'#668996');
        c.restore();
      }
      rect(-25,-25,50,74,9,'#072333',ink,4);
      path('M-20-29L-9-36H9L20-29 24-11H-24Z','#b2e8e8',ink,3);
      path('M-19-26L-6-32 6-32 18-26 22-14H-22Z','#215571');
      path('M-18-25L-7-30 3-30-11-15H-20Z','#43889a');
      line([0,-33,0,-14],ink,3.2);
      path('M-23-12L-29-6-27 29-22 34H22L27 29 29-6 23-12Z','#91adae',ink,3);
      rect(-26,-14,52,39,7,milk,ink,2.7);
      rect(-21,-9,42,30,4,k===1?'#fbc241':'#37d5b8');
      if(k===1)path('M-8 0L0-6 6-6 6 13H-2V2L-8 5Z',ink);
      else path('M-10-3L-6-7H6L10-3V2L-1 8H10V14H-10V7L2 0V-1H-3V1H-10Z',ink);
      line([-13,37,13,37],sand,3);
      rect(-17,48,34,9,2,ink);line([-12,52,11,52],accent,1.6);
      circleLamp(0,-77,5);
      rect(-16,23,32,6,2,'#c6ddd3',ink,2);rect(-14,24,13,4,1,'#ff7349');rect(1,24,13,4,1,milk);
      line([-20,20,-22,46],ink,1.9);
      oval(-22,47,2.3,2.3,milk);
    });
  }
  function circleLamp(x,y,r){
    oval(x,y,r+2,r+2,ink);
    oval(x,y,r,r,'#fffad8');
  }
  const craft=[null,hullArt(1),hullArt(2)];
  function lights(x,y,s,a,aim,range,t,side) {
    const lx=x+sin(a)*77*s,ly=y-cos(a)*77*s;
    beam(lx,ly,clamp(aim-lx,-265,265)+8*sin(t*1.7+side),-range,range*.27,side===1?'255,227,151':'172,255,236',.40);
    halo(lx,ly,61*s,side===1?'255,215,94':'108,254,227',.42);
  }
  function boat(x,y,s,a,t,side,hit=false,lit=false) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
    oval(5,11,50,82,'rgba(2,10,23,.49)');
    if(hit)halo(0,0,133,'255,72,51',.9);
    if(lit)halo(0,0,135,'255,222,110',.82);
    c.drawImage(craft[side],-91,-124);
    halo(0,-77,19,'255,245,193',.93);oval(0,-78,4.8,4.8,'#ffffff');
    if (sin(t*5.8+side)>0.3)halo(-10,25,11,'253,94,32',.94);
    c.restore();
  }
  function bridge(x1,x2,y,depth,t,level,offline) {
    const w=x2-x1;
    const point=(p,top=1)=>{
      const xx=x1+w*p, sag=4*p*(1-p);
      return [xx,y+sag*((top===1?depth:depth-27)+sin(10*p+t*3.3)*2.9)];
    };
    if(offline)c.globalAlpha=.32;
    const cord=level>=1?'#ffefb5':'#fdce65', web=level>0?'#fff1af':'#8bcdbf';
    const n=Math.max(7,Math.round(w/37)), bottom=[],top=[];
    for(let i=0;i<=n;i++){bottom.push(...point(i/n));top.push(...point(i/n,0));}
    c.save();c.translate(0,7);
    line(bottom,'rgba(3,23,33,.52)',10);c.restore();
    const contour=[...bottom];for(let i=top.length-2;i>=0;i-=2)contour.push(top[i],top[i+1]);
    poly(contour,'rgba(10,44,52,.32)');
    for(let i=0;i<n;i++){
      const a=point(i/n,0),b=point((i+1)/n),d=point((i+1)/n,0),e=point(i/n);
      line([...a,...b],web,1.6);line([...e,...d],web,1.55);
    }
    line(top,'#103745',4);line(top,web,2);
    line(bottom,'#332e26',8);line(bottom,cord,4.5);
    if(level>0){c.save();c.shadowBlur=15;c.shadowColor='#ffd044';line(bottom,'#ffefb2',4.9);c.restore();}
    for (let i=0;i<=n;i++){
      const [x,b]=point(i/n);
      if(i%2===0||i===n){oval(x,b,6.5,6.5,ink);oval(x,b-1,5.3,5.3,i%4?gold:milk);}
    }
    c.globalAlpha=1;
  }
  const portraits=[
    ['#eca76a','#402c29','#247897'],['#9b5d40','#211e26','#ca4745'],
    ['#f4c091','#482f2a','#1e777a'],['#af6f4c','#291e2a','#8965ad']
  ];
  // A face and one waving arm make the rescue call legible at a distance.
  function ring(x,y,scale,t,kind,waiting,glow=1) {
    const [skin,hair,vest]=portraits[kind%portraits.length];
    c.save();c.translate(x,y+2*sin(t*4+kind));c.scale(scale,scale);
    if(waiting){
      halo(0,0,96,'254,143,32',.27*glow);
      ripple(0,8,54,t,'#d6fcfc',.74);
    }
    oval(2,10,43,34,'rgba(6,22,32,.45)');
    c.save();c.rotate(.13*sin(t*3));
    oval(0,0,37,33,ink,milk,2.5);
    oval(0,3,30,26,'#175365','#a0371e',12);
    oval(0,0,30,26,null,red,12);
    c.save();c.scale(1,.86);
    for (let i=0;i<4;i++){c.beginPath();c.strokeStyle=milk;c.lineWidth=12;c.lineCap='butt';c.arc(0,0,30,i*1.5708+.26,i*1.5708+.83);c.stroke();}
    c.restore();
    oval(0,-1,23,19,null,ink,1.8);oval(0,-1,36,31.5,null,'#ffe6af',1.2);
    for(let i=0;i<4;i++){c.rotate(Math.PI/2);rect(-3.5,-38,7,7,2,milk,ink,2)}
    c.restore();
    c.save();c.rotate(-.076*sin(3.2*t+kind));
    oval(0,3,18,17,vest,ink,3);
    c.save();c.translate(13,-2);c.rotate(.13+.50*sin(t*5.1+kind));
    line([1,0,12,-18,8,-30],ink,12);line([1,0,12,-18,9,-30],vest,7);
    oval(9,-31,6,6,skin,ink,2.5);c.restore();
    line([-9,1,-19,9,-19,16],ink,11);line([-9,1,-19,9,-19,16],vest,7.5);
    oval(-20,17,5.1,5.1,skin,ink,1.9);
    path('M-13-7L-3 1-2 16-9 16-15 6Z M14-7L4 1 3 16 10 15 16 5Z','#ffcc53',ink,1.7);
    oval(-1,-10,15.2,14.6,skin,ink,2.9);
    path('M-16-10Q-23-28-5-29Q13-33 15-15L11-10 7-16 1-14-4-15-10-16-13-10Z',hair,ink,2.5);
    path('M-16-19Q-14-33 0-32Q15-32 15-20Q-1-23-16-19Z','#ffe588',ink,2.2);
    line([-13,-21,-6,-23,6,-22,14,-20],'#f39636',3);
    oval(-6,-9,1.5,2,ink);oval(5,-9,1.5,2,ink);
    line([-3,-4,0,-3,2,-4],'#783931',1.3);
    c.restore();
    if(waiting){
      const a=.62+.38*cos(5.1*t+kind);
      c.globalAlpha*=a;
      for(let side of [-1,1]){line([side*17,-47,side*26,-59],'#ffd571',4);}
      line([0,-51,0,-66],milk,4);
    }
    c.restore();
  }
  function glowTrail(x,y,a,sz,t,k) {
    halo(x,y,139*sz,k===1?'255,173,39':'36,210,177',.10);
    for(let p=0;p<6;p++){
      const f=.5+.5*sin(4*t+p);
      const dx=sin(a)*(129+p*7)+42*cos(p*3.3+k*.7);
      oval(x+dx,y+98+p*17,(8+f*12)*sz,1.35+f,'rgba('+(k===1?'255,206,78':'106,249,211')+','+(.07+.18*f)+')');
    }
  }
  function shadeEdges(amount) {
    c.save();
    c.globalAlpha=amount;
    let g=gradient(0,0,0,H,[[0,'rgba(2,10,19,.79)'],[.27,'rgba(2,12,26,.0)'],[.70,'rgba(1,10,25,.0)'],[1,'rgba(2,12,22,.86)']]);
    c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
  }
  function bobber(x,y,t,side) {
    const light=side>0?'#ff6753':mint;
    y+=sin(t*4+side)*2.3;
    ripple(x,y+20,30,t,'#82d9e6',.59);
    oval(x+2,y+20,25,11,'#072335');
    c.save();c.translate(x,y);c.rotate(.08*sin(t*2.4));
    path('M-14 10L-7-15 6-15 14 10 19 16Q0 25-19 16Z',light,ink,3);
    line([-9,-1,8,-1],milk,6);rect(-6,-22,12,9,3,light,ink,3);
    line([-8,13,9,13],'#10515c',2);
    halo(0,-21,32,side>0?'255,111,38':'55,229,165',.66+.34*sin(t*4+side));
    oval(0,-20,4,4,milk);c.restore();
  }
  function coverWorld(t,low) {
    const p=low?0:t;
    water(p,true,false);
    const xp=471+14*sin(p*.83),xs=1129+16*sin(p*.79+1),ty=537+4*sin(p*1.6);
    const sway=low?0:.12*sin(p*1.9);
    const center=800+20*sin(p*.92+2);
    const ya=-.24+sway, yb=.24+sway;
    rock(289,412,43,.31,true);rock(1309,415,37,-1.3,true);
    rock(355,205,23,1.4,false);
    rock(1281,667,21,2.2,false);
    bobber(320,642,p,1);bobber(1343,608,p+1,-1);
    glowTrail(xp,ty,-ya,1.16,p,1);
    glowTrail(xs,ty,-yb,1.16,p,2);
    tail(xp,ty,1.22,-ya,p,.7,1);tail(xs,ty+7,1.22,-yb,p,.7,2);
    lights(xp,ty,1.23,-ya,center+84,235,p,1);
    lights(xs,ty+7,1.23,-yb,center-84,235,p,2);
    bridge(xp+18,xs-18,ty+19,76+sin(p*1.8)*5,p,1,false);
    boat(xp,ty,1.24,-ya,p,1);boat(xs,ty+7,1.24,-yb,p,2);
    ring(center,446+sin(p*2.31)*7,1.53,p,2,true);
    c.save();c.translate(center,529+4*sin(p*3));
    line([-15,-7,0,5,15,-7],'#fff5bc',4);
    line([-12,6,0,15,12,6],'rgba(255,241,166,.56)',3);c.restore();
    for(let i=0;i<11;i++)pearl(267+(i*179)%1127,345+(i*119)%309,.33+(i%4)*.123,.34+.34*sin(p*2+i*65));
    shadeEdges(.88);
  }
  function objectDraw(s,t) {
    // Draw only live sprites. Offscreen waves have no effect on the frame rate.
    for(let i=0;i<s.count;i++) {
      let y=s.objectY(i),x=s.objectX(i);
      if(y < -126||y>1030)continue;
      const kind=s.objectType(i),state=s.objectState(i);
      if(kind===0){
        if(state!==0&&state!==3) continue;
        if(state===3){c.save();c.globalAlpha=1-saturate((y-696)/180);}
        const id=s.waveIndex(i);
        if(state===0 && s.waveTime(i)-s.tick<87){
          c.save();c.globalAlpha*=saturate((536-y)/164)*.33;
          c.setLineDash([5,13]);line([x,y+62,x*.48+s.channelX(id)*.52,603],milk,3);c.restore();
        }
        ring(x,y,1.04,t,id,true);
        if(state===3)c.restore();
      }else{
        c.save();
        if(state===4)c.globalAlpha=.72;
        ripple(x,y,kind===1?67:82,t*.85,'#bcecef',.55);
        rock(x,y,kind===1?43:55,.11*(i%10-5),i%2===0);
        if(y<525&&y>37){
          c.save();c.translate(x,y-5);c.rotate(Math.PI/4);
          rect(-11,-11,22,22,3,'#ff7640',ink,2.6);c.restore();
          glyph('!',x,y-4,23,mono,ink);
        }
        c.restore();
      }
    }
  }
  function bay(s,t,low) {
    const motion=low?0:t,frame=s.tick;
    const hi=frame-s.hitAt;
    const x1=s.port,x2=s.starboard, gap=x2-x1,mid=(x1+x2)/2;
    const heal=frame-s.awardAt;
    const ta=s.pv*.041+sin(motion*2)*.025, tb=s.sv*.041-sin(motion*2.1)*.025;
    c.save();
    if(hi<12&&!low){const a=(12-hi)*.52;c.translate(a*sin(frame*8.3),a*cos(frame*4.6));}
    water(motion,false,true);
    for (let j=0;j<2;j++) {
      let u=j?1:-1;
      for(let k=0;k<3;k++) {
        const y=((frame*4.8+337*k+1010+j*102)%1010)-72;
        const x=800+667*u;
        if(y<40 || y>928)continue;
        const b=(j+k)%2===1;oval(x,y,6,6,b?mint:gold,ink,2);
        line([x,y+9,x,y+19],'rgba(155,230,237,.34)',1.9);
      }
    }
    let seek=mid;
    let first=Infinity;
    for(let i=0;i<s.count;i++)if(!s.objectState(i)&&!s.objectType(i)){
      const wait=s.waveTime(i)-s.tick;
      if(wait>=-14 && wait<first){first=wait;seek=s.objectX(i);}
    }
    if(first>161)seek=mid;
    let speed=low ? .02 : 1;
    tail(x1,610,1,ta,motion,speed,1);tail(x2,610,1,tb,motion,speed,2);
    lights(x1,610,1,ta,seek+32,405,motion,1);lights(x2,610,1,tb,seek-32,405,motion,2);
    objectDraw(s,motion);
    bridge(x1,x2,610,s.sag,motion,s.caught>=0?1:0,s.disabled);
    if(s.caught>=0){
      const x=s.objectX(s.caught),y=s.objectY(s.caught);
      halo(x,y,112,'255,218,83',.4);
      ring(x,y,1.01,motion,s.waveIndex(s.caught),false);
      arc(x,y,50,-Math.PI/2,-Math.PI/2+TAU*(1-s.heldFor/s.holdLimit),gold,4);
    }
    boat(x1,610,1,ta,motion,1,hi<20&&s.hitSide===1,(s.fresh&1)!==0);
    boat(x2,610,1,tb,motion,2,hi<20&&s.hitSide===2,(s.fresh&2)!==0);
    if(heal<39){
      const f=heal/39,r=1-ease(f);
      const x=s.lastId>=0?s.objectX(s.lastId):mid;
      c.save();c.globalAlpha=1-f*f;
      if(!low){ring(x,614-110*ease(f),Math.max(.10,r),t,Math.max(0,s.saved-1),false);}
      halo(x,577,60+(1-r)*94,'255,218,68',.39*r);
      for(let j=0;j<(low?4:15);j++){
        const a=TAU*j/15, rad=21+(1-r)*(75+(j%4)*15);
        pearl(x+cos(a)*rad,573+sin(a)*rad-f*31,.36+(j%5)*.17,1);
      }
      c.restore();
    }
    if(hi<31){
      const f=hi/31,x=s.hitSide===1?x1:x2;
      c.save();c.globalAlpha=1-f;
      for(let j=0;j<(low?4:20);j++){
        const a=TAU*j/20,rad=39+f*(55+(j%5)*19);
        oval(x+cos(a)*rad,610+sin(a)*rad-16*sin(f*3),3,7,j%2?ice:'#ff8a49',null,0,a);
      }
      c.restore();
    }
    c.restore();
    shadeEdges(.98);
  }
  // Drawn hit areas and focusable HTML controls share one geometry.
  let hitAreas=[],v,cn,clock;
  const L=(en,zh)=>cn?zh:en;
  function place(id,caption,x,y,w,h,key=null) {
    hitAreas.push({id,caption,x,y,w,h,key});
    return {hot:v.hover===id||v.focus===id,down:v.down===id||!!(key&&(v.input&key))};
  }
  function icon(name,x,y,color,size=1) {
    c.save();c.translate(x,y);c.scale(size,size);
    if(name==='sound'||name==='quiet'){
      path('M-17-5H-10L-1-13V13L-10 5H-17Z',color);
      if(name==='sound'){arc(0,0,9,-.88,.88,color,2.9);arc(0,0,15,-.84,.84,color,2.4);}
      else {line([6,-5,16,5],color,3);line([6,5,16,-5],color,3);}
    }else if(name==='expand'||name==='shrink'){
      for(let i=0;i<4;i++){c.rotate(Math.PI/2);line(name==='expand'?[5,-13,13,-13,13,-5]:[7,-14,7,-7,14,-7],color,3);}
    }else if(name==='pause'){
      rect(-11,-13,8,26,2,color);rect(3,-13,8,26,2,color);
    }else if(name==='play'){
      path('M-9-14L14 0-9 14Z',color);
    }else if(name==='close'){
      line([-10,-10,10,10],color,3);line([-10,10,10,-10],color,3);
    }else if(name==='restart'||name==='replay'){
      arc(0,0,13,-1.1,3.68,color,3.5);path('M-20-9L-5-13-6 1Z',color);
      if(name==='replay')path('M-4-6L6 0-4 6Z',color);
    }else if(name==='book'){
      oval(0,0,14,14,null,color,2.4);glyph('?',0,1,23,mono,color);
    }else if(name==='home'){
      path('M-17 0L0-15 17 0H12V14H3V5H-3V14H-12V0Z',color);
    }else if(name==='medal'){
      path('M-15-12H15L19-6V9L0 21-19 9V-6Z',color);
      path('M-9 0L-2 6 10-6',null,ink,3.7);
    }else if(name==='left'||name==='right'){
      if(name==='right')c.scale(-1,1);
      line([-4,-10,-15,0,-4,10],color,3.9);
      line([-15,0,15,0],color,3.9);
    }
    c.restore();
  }
  function roundBtn(id,caption,symbol,x,y,w=54) {
    let a=place(id,caption,x-w/2,y-27,w,54);
    const active=a.hot||a.down;
    y+=a.down?2:0;
    rect(x-w/2,y-26,w,52,26,active?'#204659':'rgba(3,20,32,.80)',active?'#defffe':'#56818c',active?2.6:1.5);
    if(!symbol)glyph(caption,x,y+1,20,sans,active?'#ffffff':milk);
    else icon(symbol,x,y,active?milk:'#d4f1ed',.86);
  }
  function preferences(inPlay) {
    const x=1540,y=inPlay?158:58;
    if(!inPlay){
      const q=place('help',L('How to play','玩法说明'),40,31,202,55);
      rect(40,31+(q.down?2:0),cn?177:192,54,28,q.hot?'#1f4758':'rgba(3,20,32,.78)',q.hot?milk:'#56818c',q.hot?2.6:1.5);
      icon('book',70,58,ice,.85);
      glyph(L('How to play','玩法说明'),96,59,20,sans,milk,'left');
      roundBtn('language',cn?'EN':'中文',null,x-143,y,74);
    }
    roundBtn('sound',v.muted?L('Turn sound on','打开声音'):L('Mute sound','静音'),v.muted?'quiet':'sound',x-66,y);
    roundBtn('screen',L('Full screen','全屏切换'),v.full?'shrink':'expand',x,y);
  }
  function bigButton(id,caption,x,y,w=400,h=77,what='play') {
    const a=place(id,caption,x-w/2,y-h/2,w,h+8);
    const q=a.down?6:a.hot?-3:0, bg=a.hot?'#ffcc5c':gold;
    rect(x-w/2-3,y-h/2+5,w+6,h+9,21,'rgba(1,9,20,.58)');
    rect(x-w/2,y-h/2+8,w,h,18,'#bf6417',ink,5);
    rect(x-w/2,y-h/2+q,w,h,18,bg,ink,5);
    line([x-w/2+19,y-h/2+q+4,x+w/2-19,y-h/2+q+4],'#fff1af',3);
    const fs=cn?32:37;
    c.save();c.font='800 '+fs+'px '+(cn?sans:display);
    const tw=Math.min(w-95,c.measureText(caption).width+3);c.restore();
    icon(what,x-tw/2-17,y+q,ink,.86);
    glyph(caption,x+19,y+q+(cn?1:2),fs,cn?sans:display,ink,'center',800,w-80,cn?1:1.1);
    if(v.focus===id)rect(x-w/2-6,y-h/2-6,w+12,h+18,22,null,milk,3);
  }
  function quietButton(id,caption,x,y,w,action=null) {
    const a=place(id,caption,x-w/2,y-29,w,58);
    let ty=y+(a.down?3:0);
    rect(x-w/2,ty-29,w,58,14,a.hot?'#1b4755':'rgba(5,24,37,.88)',a.hot?milk:'#507782',1.9);
    if(action)icon(action,x-w/2+35,ty,a.hot?milk:ice,.83);
    glyph(caption,x+(action?14:0),ty+1,22,sans,milk,'center',700,w-(action?60:28));
  }
  function keyFace(x,y,w,h,k,lit,held,shade,focus=false){
    const col=held?milk:ink, ty=y+(held?5:0);
    rect(x-w/2,y-h/2+5,w,h,14,'#030d16',ink,3.5);
    rect(x-w/2,ty-h/2,w,h,14,col,(lit||held)?milk:shade,2.6);
    if(focus)rect(x-w/2-5,ty-h/2-5,w+10,h+11,19,null,milk,2.6);
    const fg=held?ink:shade;
    if(k===4||k===8)icon(k===4?'left':'right',x,ty,fg,Math.min(1.32,w/55));
    else glyph(k===1?'A':'D',x,ty+1,h*.60,mono,fg);
  }
  function pad(s,side,home=false){
    const left=side===1,x=home?(left?368:1232):(left?173:1427),y=home?759:808;
    const ww=home?78:104,hh=home?65:78,sp=ww+15, col=left?gold:mint;
    const loaded=s&&s.caught>=0;
    const player=left?1:2;
    const ready=!!(s&&s.fresh&player);
    const f=loaded&&!ready?(v.low?.65:.55+.45*sin(clock*10)):0;
    const outer=left?1:8;
    for(let i=0;i<2;i++){
      const k=left?(i?2:1):(i?8:4),xx=x+sp*(i-.5),skin=loaded&&k===outer;
      const a=v.demonstration?{hot:false,down:!!(v.input&k)}:place('helm'+k,left?(i?L('P1 right','一号艇右移'):L('P1 left','一号艇左移')):(i?L('P2 right','二号艇右移'):L('P2 left','二号艇左移')),xx-ww/2-5,y-hh/2-7,ww+10,hh+19,k);
      if(skin&&!ready&&!a.down){
        halo(xx,y,91,left?'255,193,55':'47,217,201',.3+.44*f,.8);
        const margin=4.8+3.2*f;
        rect(xx-ww/2-margin,y-hh/2-margin,ww+margin*2,hh+margin*2,18,null,col,2.3+1.7*f);
      }
      keyFace(xx,y,ww,hh,k,skin||a.hot,a.down,col,v.focus==='helm'+k);
    }
    let action;
    if(home){
      const picked=(v.ready&player)!==0;
      action=picked?L('READY','就绪'):L('STEER','掌舵');
    }else if(loaded) action=ready?L('SET','已拉紧'):L('PULL','拉网');
    else action=L('STEER','掌舵');
    const str='P'+side+'  /  '+action;
    glyph(str,x,y-(home?61:65),24,sans,col,'center',700,212,1.7);
  }
  function topStrip(s){
    c.save();c.fillStyle=gradient(0,0,0,182,[[0,'rgba(3,13,23,.84)'],[1,'rgba(2,16,28,0)']]);c.fillRect(0,0,W,184);
    // Split type lockup and ring dial stay above moving water.
    glyph('TOW',54,63,47,display,milk,'left',800,104,1.3);
    c.font='800 47px '+display;
    const tail=54+c.measureText('TOW').width+4;
    glyph('LIGHT',tail,63,47,display,gold,'left',800,138,1.3);
    const route=cn?['静港','礁湾','夜航']:['PORTSIDE','REEF RUN','NIGHT TIDE'];
    glyph('0'+(s.course+1)+'  /  '+route[s.course],54,106,22,sans,'#b9e4e2','left',700,315,2);
    const left=(s.length-s.tick)/60;
    const hot=left<=10;
    const col=hot?'#ff8566':gold;
    const pulse=hot&&!v.low ? .24+.21*Math.cos(left*TAU):.12;
    halo(800,85,103,hot?'255,78,39':'241,181,56',pulse);
    oval(800,85,62,62,'rgba(3,16,28,.92)','#082436',4);
    arc(800,85,54,0,TAU,'#225169',6);
    arc(800,85,54,-Math.PI/2,-Math.PI/2+Math.max(.001,TAU*left/45),col,7);
    glyph(String(Math.ceil(left)).padStart(2,'0'),800,84,57,display,hot?'#ffbaa1':milk,'center',800);
    glyph('SEC',800,115,16,mono,col,'center',700,64,1.8);
    const hl=s.tick-s.awardAt, success=s.saved>=s.target;
    const main=L('SAVED ','获救 ') +String(s.saved).padStart(2,'0');
    glyph(main,1466,58,cn?37:46,cn?sans:display,success?mint:milk,'right',800,290,1.15);
    glyph(String(s.score).padStart(4,'0')+' '+L('PT','分')+'   /   '+(s.chain>=2?L('STREAK ','连救 ')+s.chain:L('GOAL ','目标 ')+s.target),1468,101,23,mono,'#83f5d9','right',700,392,.4);
    if(hl<26)halo(1397,55,121,'82,254,196',.21*(1-hl/26));
    c.restore();
    roundBtn('pause',L('Pause','暂停'),'pause',1541,65);
  }
  function feedback(s) {
    const mid=(s.port+s.starboard)/2;
    if (s.caught>=0) {
      const charge=s.fresh,pulse=v.low?.5:.5+.5*sin(8*clock);
      const x=clamp(mid,315,1285);
      const yy=476-4*pulse;
      halo(x,yy,216,'255,205,55',.21,.49);
      rect(x-174,yy-35,348,70,18,'#071c29',gold,3);
      const word=L('PULL APART','向外拉网');
      glyph(word,x,yy+2,cn?32:38,cn?sans:display,milk,'center',800,177,.9);
      for(let side of [1,2]){
        const dir=side===1?-1:1, on=(charge&side)!==0;
        const col=on?milk:side===1?gold:mint;
        const a=x+dir*(126+5*pulse);
        if(on)line([a-13,yy,a-4,yy+9,a+14,yy-10],mint,6);
        else icon(side===1?'left':'right',a,yy,col,1.28);
      }
    }
    const passed=s.tick-s.awardAt;
    if(passed>=0&&passed<68&&s.caught<0){
      const f=passed/68, x=clamp(s.objectX(s.lastId),318,1282),y=439-(v.low?0:49*ease(f));
      c.save();c.globalAlpha*=saturate((1-f)*3);
      halo(x,y,129,'38,224,194',.28,.53);
      rect(x-110,y-28,220,56,16,'rgba(5,25,35,.90)','#55dfbd',2);
      glyph(L('SAVED','救起')+'  +'+s.bonus,x,y+1,cn?26:31,cn?sans:display,milk,'center',800,196);
      c.restore();
    }
    const gap=s.tick-s.hitAt;
    if(gap<43){
      const x=clamp(s.hitSide===1?s.port:s.starboard,194,1406);
      c.save();c.globalAlpha=saturate((43-gap)/16);
      rect(x-91,483,182,40,12,ink,'#ff7647',2.5);
      glyph(L('REEF HIT','擦礁减速'),x,504,21,sans,'#ff9f74','center',700,159);c.restore();
    }else if(s.tick-s.lossAt<43&&s.caught<0){
      c.save();c.globalAlpha=saturate((43-s.tick+s.lossAt)/17);
      rect(mid-92,458,184,42,12,ink,'#81bfc9',2);
      glyph(L('DRIFTED BY','错过了'),mid,480,20,sans,'#add6dd','center',700,163);c.restore();
    }
    if(v.screen==='replay'&&!v.demonstration){
      quietButton('closeReplay',L('End replay','结束回放'),800,812,232,'close');
    }else{
      pad(s,1);pad(s,2);
      let str= s.caught>=0?L('Tap  A + → together','两边一起点按  A  和  →'):
        s.disabled?L('Reel recovering…','正在恢复…'):
        s.saved<2?L('Steer the net under the ring','左右掌舵，用网接住救生圈'):
        (s.saved>=8?L('Goal reached! Keep going.','目标达成，继续救援！'):L('Keep both boats clear of rocks','两艘船都要避开暗礁'));
      glyph(str,800,800,cn?27:26,sans,s.caught>=0?'#ffdd83':milk,'center',700,830);
      if(s.caught>=0){
        const left=s.holdLimit-s.heldFor;
        rect(650,832,300,8,4,'#164654');rect(650,832,300*left/s.holdLimit,8,4,left>27?gold:'#ff6e40');
      }else{
        const total=s.target;
        for(let i=0;i<total;i++){
          const x=800+(i-(total-1)*.5)*28;
          oval(x,842,6.7,6.7,i<s.saved?mint:'#275568',i<s.saved?milk:'#4d7b89',1.25);
        }
      }
    }
  }
  function coverView() {
    let t=clock;
    coverWorld(t,v.low);
    preferences(false);
    const rise=v.low?0:2.5*sin(t*1.6);
    c.save();
    c.translate(800,164+rise);
    halo(0,0,560,'3,15,28',.78,.46);
    c.drawImage(emblem,-469,-121,938,266);
    c.restore();
    const spread=cn?191:235;
    line([800-spread-57,332,800-spread,332],'#89b5b7',2);
    line([800+spread,332,800+spread+57,332],'#89b5b7',2);
    glyph(L('2 PLAYERS    /    45-SECOND RESCUE','双人合作    /    45 秒海湾救援'),800,332,cn?25:23,sans,milk,'center',700,spread*2-10,cn?2:2.4);
    pad(null,1,true);pad(null,2,true);
    const wait=v.ready===1?L('WAITING FOR  P2','等二号艇就绪'):v.ready===2?L('WAITING FOR  P1','等一号艇就绪'):L('START RESCUE','开始救援');
    bigButton('launch',wait,800,760,384,80);
    glyph(L('Space to start, or steer on both sides','按空格开始，或两边分别按键就绪'),800,841,21,sans,'#b1d6dd','center',700,655,.25);
    const p=place('info',L('Credits and controls','说明与鸣谢'),1464,823,104,48);
    glyph(L('Credits','鸣谢'),1548,852,21,sans,p.hot?milk:'#bdd8df','right',700,100,.5);
  }
  function dialog(y,h,w=920) {
    c.fillStyle='rgba(0,10,19,.70)';c.fillRect(0,0,W,H);
    rect(800-w/2,y+9,w,h,35,'#020e18',ink,4);
    rect(800-w/2,y,w,h,33,'#0b2737','#58828a',2.5);
    rect(800-w/2+17,y+17,w-34,h-34,21,null,'rgba(122,200,197,.16)',1.5);
    for(let x of [844-w/2,756+w/2])for(let v of [y+44,y+h-44]){
      oval(x,v,5.5,5.5,'#527782',ink,1);line([x-3,v+2,x+3,v-2],'#273c45',1.5);
    }
  }
  function infoView() {
    const help=v.screen==='help';
    dialog(93,713,1054);
    glyph(help?L('HOW TO PLAY','双人玩法'):L('ABOUT TOWLIGHT','关于 TOWLIGHT'),800,174,cn?54:67,cn?sans:display,milk,'center',800,797,1.8);
    if(help){
      const a=[
        [L('STEER TOGETHER','并肩掌舵'),L('P1 uses A / D. P2 uses ← / →. The boats move sideways.','左手玩家用 A、D，右手玩家用 ←、→。各自左右移动。')],
        [L('CATCH THE RING','接住救生圈'),L('Get the ring between the boats. Keep both hulls off the rocks.','让橙白圈落在两船之间的网里。两边都别擦到暗礁。')],
        [L('TAP OUT TO LIFT','同时往外拉'),L('When the ring lands, tap A and → together. Release and repeat!','一入网，两人一起点按 A 和 →。松开再救下一个，长按不连发。')]
      ];
      for(let i=0;i<3;i++){
        const y=271+132*i;
        if(i>0)line([387,y-64,1215,y-64],'#2b4856',1.6);
        if(i===0){boat(429,y,.48,-.17,0,1);boat(489,y,.48,.17,0,2);}
        if(i===1)ring(458,y,.95,0,0,false);
        if(i===2){icon('left',424,y,gold,1.4);icon('right',492,y,mint,1.4);}
        glyph(a[i][0],557,y-19,cn?29:35,cn?sans:display,i===2?gold:milk,'left',800,636,.6);
        glyph(a[i][1],557,y+21,21,sans,'#badce0','left',700,645);
      }
      glyph(L('Rescue 8 in 45 seconds. Quick pulls and streaks add points.','45 秒救起 8 人达标。迅速拉网、连续救援都能加分。'),800,648,23,sans,mint,'center',700,866);
    }else{
      const copy=[
        L('Original local co-op · Two people, one keyboard or touchscreen','原创同屏合作游戏 · 两人共用一块键盘或多点触控屏'),
        L('Kotlin/JS game rules · Canvas art · JetBrains IntelliJ IDEA','Kotlin/JS 规则 · Canvas 绘图 · JetBrains IntelliJ IDEA'),
        L('AI-assisted design, programming, artwork and testing','使用 AI 辅助设计、编程、美术和测试'),
        L('Fonts: Barlow and IBM Plex Mono. Sound effects made with Sound.','字体采用 Barlow 和 IBM Plex Mono，音效由 Sound 制作。'),
        L('No microphone, camera or network. Best scores stay in this browser.','不调用摄像头、麦克风或网络。最佳成绩只留在本浏览器。'),
        L('P / Esc  Pause     M  Sound     F  Full screen     L  Language','P / Esc 暂停     M 声音     F 全屏     L 切换语言')
      ];
      for(let j=0;j<copy.length;j++)glyph(copy[j],800,267+j*54,24,sans,j===0?gold:j===5?mint:ice,'center',700,869);
      quietButton('license',L('Read licenses','查看许可'),800,632,273);
    }
    roundBtn('back',L('Return','返回'),'close',1236,165);
    if(help){
      quietButton('tutorial',L('Watch demo','操作示范'),624,733,285,'replay');
      bigButton('startNow',L('CAST OFF','立即出航'),949,730,310,62);
    }else bigButton('backHome',L('RETURN TO PORT','返回港口'),800,730,342,62,'home');
  }
  function pauseView() {
    dialog(160,580,861);
    glyph(L('WATCH PAUSED','救援已暂停'),800,263,cn?57:75,cn?sans:display,milk,'center',800,679);
    const reason=v.why==='focus'?L('Window changed. The clock is stopped.','窗口已切换，计时已冻结。'):v.why==='delay'?L('The display stalled. The clock is stopped.','画面停顿，计时已冻结。'):L('Ready when you are.','准备好就继续。');
    glyph(reason,800,338,24,sans,'#afcfd6');
    bigButton('continue',L('RESUME','继续救援'),800,436,374,77);
    quietButton('again',v.demonstration?L('Restart demo','重看示范'):L('Restart','重开本局'),654,556,268,'restart');
    quietButton('home',L('Title screen','回到首页'),946,556,268,'home');
    quietButton('motion',v.low?L('Motion: reduced','动效已减弱'):L('Motion: normal','动效正常'),648,646,275);
    quietButton('sound',v.muted?L('Sound: off','声音已关'):L('Sound: on','声音已开'),946,646,269,v.muted?'quiet':'sound');
  }
  function scoreView(s) {
    const cleared=s.saved>=s.target, perfect=s.saved===s.total;
    dialog(80,741,951);
    const tag=perfect?L('ALL ABOARD!','全员获救！'):cleared?L('MISSION COMPLETE','救援成功'):(s.saved<4?L('TRY ANOTHER RUN','再来一局'):L('SO CLOSE, CREW','再试一次'));
    glyph(v.demonstration?L('DEMO RESULT    /    45 SECONDS','示范成绩    /    45 秒'):L('END OF WATCH     /     45 SECONDS','救援结束    /    45 秒'),800,155,22,sans,cleared?mint:gold,'center',700,687,2);
    glyph(tag,800,234,cn?66:82,cn?sans:display,milk,'center',800,819,1);
    const y=379;
    for(let i=0;i<2;i++){
      const x=i?990:610;
      glyph(i?L('TEAM SCORE','队伍得分'):L('PEOPLE SAVED','获救人数'),x,y-70,22,sans,'#a1c7cf','center',700,309,1.7);
      glyph(i?String(s.score):s.saved+' / '+s.total,x,y+3,80,display,i?gold:mint,'center',800,303);
    }
    line([800,314,800,426],'#2d5560',2);
    const fun=L('Fast lifts '+s.quick+'      /      Best streak '+s.bestChain+'      /      Reef bumps '+s.strikes,
      '快速救援 '+s.quick+'      /      最长连救 '+s.bestChain+'      /      擦礁 '+s.strikes);
    glyph(fun,800,477,24,sans,ice,'center',700,790);
    const str=v.demonstration?L('SCRIPTED RUN  /  SCORE NOT SAVED','自动示范  /  不计入纪录'):!cleared?L('Catch the ring, then tap A + → together.','先接住圈，再一起点按 A 和 →。下一局救起 8 人就达标！'):
      v.record?L('NEW LOCAL BEST','刷新本机纪录'):L('Best on this route: '+v.best+' pts','本航线最高分  '+v.best);
    glyph(str,800,538,23,sans,gold,'center',700,803,.55);
    if(v.demonstration)bigButton('startNow',L('START RESCUE','开始救援'),800,630,370,76);
    else bigButton('again',L('PLAY AGAIN','再来一局'),800,630,370,76,'restart');
    quietButton('home',L('Title','首页'),528,740,217,'home');
    if(v.demonstration)quietButton('tutorial',L('Watch demo','再看示范'),800,740,244,'replay');
    else quietButton('watch',L('Watch replay','看回放'),800,740,244,'replay');
    quietButton('next',L('New route','换航线'),1072,740,233,'right');
  }
  function draw(view) {
    v=view;cn=v.lang==='zh';clock=v.clock;hitAreas=[];
    const s=v.world;
    c.save();c.lineJoin='round';c.lineCap='round';
    c.fillStyle='#06131e';c.fillRect(0,0,W,H);
    if(v.screen==='cover')coverView();
    else if(v.screen==='help'||v.screen==='info'){
      coverWorld(clock,v.low);infoView();
    }else{
      bay(s,clock,v.low);
      if(v.screen==='play'||v.screen==='replay'){
        topStrip(s);feedback(s);
        if(v.screen==='play')preferences(true);
        if(v.screen==='replay'&&!v.demonstration)glyph(L('REPLAY','本局回放'),800,184,24,sans,mint);
      }else if(v.screen==='count'){
        const f=v.count%1;
        halo(800,332,264,'3,18,30',.9);
        glyph(String(Math.ceil(v.count)),800,310,v.low?172:158+26*f,display,gold,'center',800);
        glyph(L('Catch the ring, then tap A + → together.','先用网接圈，再同时点按  A  和  →'),800,457,33,sans,milk,'center',700,921);
        glyph(L('8 rescues  /  45 seconds','目标 8 人  /  45 秒'),800,511,24,sans,ice,'center',700,599,1.8);
        pad(s,1);pad(s,2);
        roundBtn('pause',L('Pause','暂停'),'pause',1541,65);
      }else if(v.screen==='pause')pauseView();
      else if(v.screen==='end'||v.screen==='demoEnd')scoreView(s);
      if(v.demonstration&&(v.screen==='replay'||v.screen==='count')){
        rect(359,46,282,49,18,'#071e2c','#498377',1.8);
        glyph(L('SCRIPTED INPUTS','自动操作示范'),500,71,24,sans,mint,'center',700,252,1.0);
        quietButton('closeReplay',L('End demo','结束示范'),1287,163,215,'close');
      }
    }
    c.restore();
    return hitAreas;
  }
  return {draw};
}
