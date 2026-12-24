// Background music. Plays the song below; if the file is missing, the soft built-in tune (js/tune.js) plays instead.
window.Music = (() => {
  const SONG = 'public/music/Aazhi Mazhai Kanna - Lyrical Ponniyin Selvan Part - 2 @ARRahman Mani Ratnam Harini.mp3';
  const audio = new Audio();
  let want=false, missing=false, onchange=()=>{};
  audio.loop=true; audio.preload='auto'; audio.volume=.75;
  audio.addEventListener('error',()=>{ missing=true; if(want){ Tune.play(); onchange(Tune.on); } });
  audio.addEventListener('play',()=>onchange(true));
  audio.addEventListener('pause',()=>onchange(false));   // also covers calls and headset buttons
  audio.src=SONG.split('/').map(encodeURIComponent).join('/');
  return {
    get on(){ return missing ? Tune.on : !audio.paused; },
    set onchange(f){ onchange=f; },
    play(){ want=true; if(missing){ Tune.play(); onchange(Tune.on); return; }
      audio.play()?.catch(()=>{ if(!missing) onchange(false); }); },
    stop(){ want=false; audio.pause(); Tune.stop(); onchange(false); }
  };
})();
