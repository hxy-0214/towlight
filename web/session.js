// Fixed-step timing. A suspended tab cannot spend the crew's rescue time.
class HarborSession {
  constructor(Engine,emit,renderState,readBest,storeBest){
    this.Engine=Engine;
    this.emit=emit;
    this.renderState=renderState;
    this.readBest=readBest;
    this.storeBest=storeBest;
    this.v={world:new Engine(0),screen:'cover',input:0,ready:0,lang:'en',
      down:'',focus:'',hover:'',clock:0,low:false,muted:false,full:false,
      count:0,best:0,record:false,why:'',demonstration:false};
    this.round=0;
    this.sub=0;this.go=0;this.previousTime=null;this.signals=[0,0];
    this.samples=new Uint8Array(this.v.world.length);
    this.lastWorld=null;
    this.lastMode='play';
    this.pending=0;
  }
  transition(to){
    const v=this.v;
    v.screen=to;v.down='';v.focus='';v.hover='';v.input=0;v.ready=0;
    this.pending=0;this.sub=0;
    this.renderState(to);
  }
  launch(course=this.round) {
    const s=this.v;
    s.world=new this.Engine(course);
    this.round=s.world.course;s.record=false;
    s.best=this.readBest(this.round);this.samples.fill(0);
    this.lastWorld=null;
    s.demonstration=false;
    this.go=150;s.count=this.go/50;
    this.emit('clasp',.4);
    this.transition('count');
  }
  move(action) {
    const v=this.v;
    if(v.screen==='cover'){
      const p=action<=2?1:2;
      if(!(v.ready&p))this.emit('dip',.7,0,p===1?-.55:.55);
      v.ready|=p;
      if(v.ready===3)this.launch();
    } else if(v.screen==='play') this.pending|=action;
  }
  pause(cause){
    const v=this.v;
    if(v.screen==='play'||v.screen==='count'||v.screen==='replay'){
      this.lastMode=v.screen;
      v.why=cause;
      this.transition('pause');
    }
  }
  resume(){
    if(this.v.screen==='pause')this.transition(this.lastMode);
  }
  home(){
    this.lastWorld=null;this.v.demonstration=false;
    this.v.world=new this.Engine(this.round);this.transition('cover');
  }
  replay(isDemo=false){
    const v=this.v;
    if(!v.demonstration)this.lastWorld=v.world;
    v.world=new this.Engine(isDemo?0:this.round);
    v.demonstration=isDemo;
    if(isDemo){
      v.record=false;this.go=150;v.count=3;
      this.emit('clasp',.4);this.transition('count');
    }else this.transition('replay');
  }
  endReplay(){
    const v=this.v, demo=v.demonstration;
    v.world=this.lastWorld;this.lastWorld=null;v.demonstration=false;
    this.transition(demo?'help':'end');
  }
  exampleInput(s) {
    // Tutorial only. This input is never mixed with a human run or a record.
    const n=s.saved+s.missed;
    if(s.caught>=0){
      if(s.heldFor===21||s.heldFor===23)return 1;
      if(s.heldFor===26)return 8;
      return 0;
    }
    if(n>=s.total)return 0;
    const dx=s.channelX(n)-(s.port+s.starboard)/2;
    if(Math.abs(dx)<22)return 0;
    return dx<0?5:10;
  }
  finish(){
    const v=this.v;
    const score=v.world.score;
    if(score>v.best){
      v.record=true;v.best=score;
      this.storeBest(this.round,score);
    }
    this.emit('bell',.7);
    this.transition('end');
  }
  update(delta,activeMask) {
    const v=this.v;
    if(delta>1.0){
      this.pause('delay');delta=0;
    }
    if(!['pause','end','demoEnd'].includes(v.screen))v.clock+=Math.max(0,delta);
    if(v.screen!=='replay')v.input=v.demonstration?0:activeMask;
    if(!['count','play','replay'].includes(v.screen))return;
    this.sub+=Math.max(0,delta)*60;
    while(this.sub>=1-1e-8) {
      this.sub-=1;
      if(v.screen==='count'){
        this.go--;v.count=this.go/50;
        if(this.go===100||this.go===50)this.emit('dip',.46);
        if(this.go===0){
          v.count=0;this.emit('clasp',.72);
          const remainder=this.sub;this.transition(v.demonstration?'replay':'play');this.sub=remainder;
        }
        continue;
      }
      const s=v.world,replay=v.screen==='replay';
      let mask=activeMask|this.pending;
      this.pending=0;
      if(replay)mask=v.demonstration?this.exampleInput(s):this.samples[s.tick];
      else this.samples[s.tick]=mask;
      v.input=mask;
      s.step(mask);
      if(s.event)this.emit('event',s);
      if(s.done){
        if(v.demonstration){
          v.record=false;this.emit('bell',.7);this.transition('demoEnd');
        }else if(replay)this.endReplay();
        else this.finish();
        break;
      }
    }
  }
}
