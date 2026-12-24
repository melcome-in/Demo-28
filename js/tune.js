// A quiet tune made in the browser: a tanpura-like drone and plucked notes in Mohanam.
window.Tune = (() => {
  let ctx, out, on=false, timer, next=0, step=0;
  const SA=146.83, R={S:1,R:9/8,G:5/4,P:3/2,D:5/3,s:2,r:9/4,g:5/2,p:3};
  const TUNE='S.G.P.D. s...D.P. G.P.D.s. r...s... g.r.s.D. P...G.R. S.R.G.P. G.R.S... D.s.r.g. p...g.r. s.D.P.G. P...G... R.G.P.D. s.D.P.G. R...G.R. S.......'.replace(/ /g,'');
  const BEAT=.33;
  function pluck(f,t,v,len){
    [[1,'triangle',1],[2,'sine',.42],[3.003,'sine',.16]].forEach(([m,type,k])=>{
      const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type;
      o.frequency.setValueAtTime(f*m*1.012,t); o.frequency.exponentialRampToValueAtTime(f*m,t+.07);
      g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(v*k,t+.008); g.gain.exponentialRampToValueAtTime(.0001,t+len/m**.5);
      o.connect(g).connect(out); o.start(t); o.stop(t+len+.05); });
  }
  function setup(){
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    out=ctx.createGain(); out.gain.value=0;
    const lp=ctx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3200;
    const dl=ctx.createDelay(1), fb=ctx.createGain(), wet=ctx.createGain(); dl.delayTime.value=.36; fb.gain.value=.38; wet.gain.value=.34;
    out.connect(lp); lp.connect(ctx.destination); lp.connect(dl); dl.connect(fb).connect(dl); dl.connect(wet).connect(ctx.destination);
  }
  function plan(){
    while(next<ctx.currentTime+.6){
      const c=TUNE[step%TUNE.length];
      if(step%8===0) pluck(SA*[.75,1,1,.5][(step/8)%4],next,.10,3.4);
      if(c!=='.') pluck(SA*2*R[c],next,.16,1.9);
      step++; next+=BEAT;
    }
  }
  return {
    get on(){ return on; },
    play(){ try{ if(!ctx) setup(); ctx.resume(); on=true; next=Math.max(next,ctx.currentTime+.12);
      out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(.75,ctx.currentTime,.6);
      clearInterval(timer); timer=setInterval(plan,200); plan(); }catch(e){ on=false; } },
    stop(){ if(!ctx) return; on=false; clearInterval(timer); out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0,ctx.currentTime,.12); }
  };
})();
