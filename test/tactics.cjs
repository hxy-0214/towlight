'use strict';
const assert=require('node:assert/strict');
const {Watch,trace,play,expected}=require('./simulation.cjs');
const report={};
for (let course=0;course<3;course++) {
 let worst=0, arg=0;
 for (let period=2; period<=48;period++){
   const w=new Watch(course);
   for(let t=0;t<2700;t++)w.step(t%period===0?9:0);
   if(w.saved>worst){worst=w.saved;arg=period;}
 }
 // A fixed bit pattern, including opposing keys and double taps. Not human play.
 const scramble=play(course,(s,t)=>((t*23403+31291)>>>4)&15);
 const incoming=play(course,(s,t)=>expected(s,t,38));
 let late=play(course,(s,t)=>expected(s,t,54));
 let stall=play(course,(s,t)=>expected(s,t,20)&3);
 const masks=new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15]);
 for(const x of masks) assert.equal(0,play(course,()=>x,false).trace[3]);
 report[course]={tapMax:worst,period:arg,scramble:scramble.trace[1],patient:incoming.trace[1],late:late.trace[1],lateHits:late.trace[6],half:stall.trace[1]};
}
console.log(JSON.stringify(report));
for(const r of Object.values(report)){
 assert(r.tapMax<8,'stationary double-tap can meet the rescue target');
 assert(r.scramble<8,'off-course test pattern unexpectedly met the target');
 assert.equal(r.half,0);
 assert.equal(r.patient,16);
 assert.equal(r.late,16);
}
