'use strict';
const assert=require("node:assert/strict");
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const Watch=vm.runInNewContext(fs.readFileSync(path.join(root,'dist/web/towlight.js'),'utf8')+'; towlight.Watch');
const trace = r=>[r.tick,r.saved,r.missed,r.score,r.quick,r.bestChain,r.strikes,r.port,r.starboard];
function expected(c, t, wait = 18) {
  const n=c.saved+c.missed;
  if (c.caught >= 0) {
    if(c.heldFor===wait)return 1;
    if(c.heldFor===wait+6)return 8;
    return 0;
  }
  if(n>=c.total)return 0;
  const d=c.channelX(n)-(c.port+c.starboard)/2;
  if (Math.abs(d)<27) return 0;
  return d<0 ? 5 : 10;
}
function play(course, controls, strict=true){
  const s = new Watch(course);
  const grab=[], saved=[], hits=[], lost=[], moves = new Uint8Array(2700);
  let oldId=-1,bank=0,lastSaved=-1;
  for(let j=0;j<2700;j++){
    moves[j]=controls(s,j);
    s.step(moves[j]);
    if(s.event&1){assert.equal(oldId,-1);oldId=s.caught;grab.push([s.tick,s.waveIndex(s.caught)]);}
    if(s.event&2){
      assert.equal(oldId,s.lastId);oldId=-1;bank+=s.bonus;
      assert(s.waveIndex(s.lastId)>lastSaved);
      lastSaved=s.waveIndex(s.lastId); saved.push([s.tick,lastSaved]);
    }
    if(s.event&4)hits.push(s.tick);
    if(s.event&8){ oldId=-1; lost.push([s.tick,s.waveIndex(s.lastId)]); }
    if(!strict)continue;
    assert.equal(s.done,j===2699);assert.equal(s.tick,j+1);
    assert(s.gap>=184-1e-9&&s.gap<=548+1e-9);assert(s.port>=158-1e-9&&s.starboard<=1442+1e-9);
    assert.equal(s.score,bank);assert.equal(s.saved,saved.length);assert.equal(s.missed,lost.length);
    assert.equal(s.strikes,hits.length);
    assert(s.chain<=s.bestChain&&s.bestChain<=s.saved&&s.quick<=s.saved);
    assert(s.saved+s.missed+(s.caught>=0?1:0)<=s.total);
    if (s.caught>=0) {
      assert.equal(s.objectState(s.caught),1);
      const x=s.objectX(s.caught),y=s.objectY(s.caught);
      assert(x>=s.port&&x<=s.starboard);
      assert(Math.abs(y-s.reachAt((x-s.port)/s.gap))<1e-6);
    }
  }
  assert.equal(s.saved+s.missed,16);
  const end=trace(s);
  for(let i=0;i<90;i++) s.step(i%16);
  assert.deepEqual(trace(s),end);assert.equal(s.event,0);
  const replay=new Watch(course);
  for(const mask of moves) replay.step(mask);
  assert.deepEqual(trace(replay),end);
  return {trace:end,grab,saved,hits,lost,moves};
}
function suite(){
  const all=[];
  for(let stage=0;stage<3;stage++){
    const idle=play(stage,()=>0),left=play(stage,(s,t)=>t%15<8?1:2),right=play(stage,(s,t)=>t%11<6?8:4);
    const held=play(stage,()=>9),both=play(stage,(s,t)=>expected(s,t));
    const walk=play(stage,(s,t)=>expected(s,t,38));
    const mash=play(stage,(s,t)=>t%34===0?9:0);
    const capped=play(stage,(s,t)=>t%12===0?1:8);
    const repeat=play(stage,(s,t)=>((t*23403+31291)>>>4)&15);
    for(const c of [idle,left,right,held]) assert.equal(c.trace[3],0);
    assert.equal(both.grab.length,16);assert.equal(both.saved.length,16);assert.equal(both.hits.length,0);
    assert.equal(walk.saved.length,16);assert.equal(walk.hits.length,0);
    assert(both.trace[3]>walk.trace[3]);assert(both.saved[0][0]<=480);
    const x={stage,ideal:both.trace.slice(0,7),patient:walk.trace.slice(0,7),noHands:idle.trace[1],oneSide:[left.trace[1],right.trace[1]],alwaysDown:held.trace[1],tapInPlace:[mash.trace[1],capped.trace[1]],other:repeat.trace[1]};
    all.push(x);
  }
  const first=[[-13,0,false],[-12,0,true],[8,44,true],[8,45,false],[0,0,true],[32,36,true],[107,108,true]];
  for (const [leftFire,rightFire,valid] of first){
    const p=new Watch(0);
    while(p.tick<307){
      const when=p.tick+1-192;
      p.step((when===leftFire?1:0)|(when===rightFire?8:0));
    }
    assert.equal(p.saved,valid?1:0,'timing '+leftFire+'/'+rightFire);
  }
  for (let i=0;i<16;i++){
    let p=new Watch(-1);assert.equal(p.course,2);for(let t=0;t<2700;t++)p.step(i);
    assert.equal(p.score,0,'constant keys '+i);
  }
  console.log(JSON.stringify({courses:all,thresholds:first.length,staticMasks:16,ok:true},null,1));
}
if(require.main===module) suite();
module.exports={Watch,trace,play,expected,suite};
