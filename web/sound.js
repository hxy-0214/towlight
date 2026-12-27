/* All samples are decoded locally. The audio graph is created on user input. */
function createSound(samples) {
  let ac=null, master, breeze, uploaded=false, quiet=false, hidden=false;
  const clips=new Map();
  let failed=false;
  function gain() {
    if(!master)return;
    const p=master.gain;
    p.cancelScheduledValues(ac.currentTime);
    p.setTargetAtTime((quiet||hidden)?0:.63,ac.currentTime,.025);
  }
  function emit(name, volume=1, offset=0, pan=0) {
    if(!ac||!master||!clips.has(name)||ac.state!=='running'||quiet||hidden)return;
    const src=ac.createBufferSource(),node=ac.createGain();
    src.buffer=clips.get(name);node.gain.value=volume;src.connect(node);
    if(ac.createStereoPanner) {
      const pos=ac.createStereoPanner();pos.pan.value=Math.max(-.87,Math.min(.87,pan));node.connect(pos);pos.connect(master);
    }else node.connect(master);
    src.start(ac.currentTime+offset);
  }
  async function wake() {
    if(quiet||hidden||failed)return;
    try {
      if (!ac){
        const C=window.AudioContext||window.webkitAudioContext;
        if(!C){failed=true;return;}
        ac=new C();
        master=ac.createGain();master.gain.value=.63;master.connect(ac.destination);
      }
      if(ac.state==='suspended')await ac.resume();
      if(!uploaded) {
        uploaded=true;
        await Promise.all(Object.entries(samples).map(async ([n,str])=>{
          const raw=Uint8Array.from(atob(str),z=>z.charCodeAt(0));
          const sample=await ac.decodeAudioData(raw.buffer);
          clips.set(n,sample);
        }));
        const tide=ac.createBufferSource();tide.buffer=clips.get('tide');tide.loop=true;
        breeze=ac.createGain();breeze.gain.value=.31;
        tide.connect(breeze);breeze.connect(master);tide.start();
      }
    }catch(e){failed=true;}
  }
  function event(s) {
    if(s.event&4)emit('knock',.91,0,s.hitSide===1?-.7:.7);
    if(s.event&1)emit('haul',.63);
    if(s.event&2){emit('clasp',.44);emit('bell',.74,.063);}
    if(s.event&8)emit('dip',.59);
  }
  return {
    wake,event,emit,
    mute(value){quiet=value;gain();if(!value)void wake()},
    hide(value){hidden=value;gain()},
    dim(value){if(breeze)breeze.gain.setTargetAtTime(value ? .093 : .29,ac.currentTime,.23)}
  };
}
