'use strict';
// Exercise the JS boundary that a Kotlin-only unused-symbol inspection cannot see.
const {Watch}=require('./simulation.cjs');
const assert=require('node:assert/strict');
const samples=[];
for (let k=0;k<3;k++){
  const w=new Watch(k);
  assert.equal(w.total,16);
  assert.equal(w.target,8);
  assert.equal(w.holdLimit,108);
  assert.equal(w.channelX(0),800);
  assert(w.count>w.total);
  w.step(0);
  assert.equal(w.tick,1);
  let rings=0;
  for(let i=0;i<w.count;i++){
    const x=w.objectX(i),y=w.objectY(i);
    assert(Number.isFinite(x)&&Number.isFinite(y));
    assert.equal(w.objectState(i),0);
    const wave=w.waveIndex(i);
    assert(wave>=0 && wave<w.total);
    assert([0,1,2].includes(w.objectType(i)));
    if(w.objectType(i)===0) {
      const t=w.waveTime(i);
      assert(t>0 && t<=w.length);
      assert(w.channelX(wave)>0&&w.channelX(wave)<1600);
      rings++;
    }
  }
  assert.equal(rings,w.total);
  samples.push([k,w.count,rings]);
}
console.log(JSON.stringify({jsSurface:true,routes:samples}));
