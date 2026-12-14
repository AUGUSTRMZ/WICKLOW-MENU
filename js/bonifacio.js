(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const dialog = byId('boniWelcome'), clip = byId('boniClip');
  const actor = clip.parentElement, replay = byId('boniReplay');
  const sound = byId('boniSound'), go = byId('boniGo'), canvas = byId('boniCanvas');
  const preview = new URLSearchParams(location.search).get('saludo') === 'prueba';
  let packed = false, drawId, run = 0, dismiss, failed = false;
  // The MP4 stores the silhouette as a second panel for decoders that lose VP9 alpha.
  const useMask = () => {
    packed = true;
    clip.classList.add('packed');
    clip.removeAttribute('poster');
    clip.src = 'assets/boni/rotulo-labios-mascara.mp4';
    canvas.hidden = false;
  };
  const probe = document.createElement('canvas');
  const ctx = probe.getContext('2d', {willReadFrequently:true});
  const output = canvas.getContext('2d');
  function paint() {
    if (!packed || clip.readyState < 2) return;
    const {width,height}=canvas;
    if (probe.width !== width*2) {probe.width=width*2;probe.height=height}
    try {
      ctx.drawImage(clip,0,0);
      const frame = ctx.getImageData(0,0,width,height);
      const mask = ctx.getImageData(width,0,width,height).data;
      for (let k=3;k<frame.data.length;k+=4) frame.data[k] = mask[k-3];
      output.putImageData(frame,0,0);
      actor.classList.add('ready');
    } catch { /* A file URL can restrict canvas reads. Keep the transparent poster. */ }
  }
  function draw() {
    if (!packed || clip.paused || !dialog.open) return;
    paint();
    drawId = clip.requestVideoFrameCallback ? clip.requestVideoFrameCallback(draw) : requestAnimationFrame(draw);
  }
  function stopDrawing() {
    if (drawId == null) return;
    if (clip.cancelVideoFrameCallback) clip.cancelVideoFrameCallback(drawId);
    else cancelAnimationFrame(drawId);
    drawId = undefined;
  }
  function label() {
    const audible = !clip.paused && !clip.muted;
    sound.querySelector('span').textContent = audible ? 'Silenciar' : 'Escuchar';
    sound.setAttribute('aria-label',audible?'Silenciar saludo':'Escuchar desde el principio');
  }
  function close() {
    ++run;
    clearTimeout(dismiss);
    stopDrawing();
    clip.pause();
    if (dialog.open) dialog.close();
  }
  function start(manual) {
    if (failed) return;
    const token = ++run;
    clearTimeout(dismiss);
    stopDrawing();
    if (!dialog.open) dialog.showModal();
    clip.muted = false;
    clip.currentTime = 0;
    label();
    // A blocked sound permission should never lock the menu.
    clip.play().catch(async err => {
      if (token !== run || !dialog.open || err.name==='AbortError') return;
      if (err.name==='NotAllowedError' && !manual) {
        clip.muted = true;
        try {await clip.play()} catch {label()}
      } else label();
    });
    if (!preview) dismiss = setTimeout(close, 12000);
  }
  clip.addEventListener('playing', () => {
    if (!dialog.open) {clip.pause();return}
    if (!packed && location.protocol!=='file:') {
      ctx.drawImage(clip,0,0,2,2,0,0,2,2);
      if (ctx.getImageData(0,0,1,1).data[3]>200) {
        useMask();start(false);return;
      }
    }
    if (!packed) actor.classList.add('ready');
    stopDrawing();
    draw();
    label();
    clearTimeout(dismiss);
    if (!preview) dismiss = setTimeout(close, 9500);
  });
  clip.addEventListener('pause',()=>{stopDrawing();label()});
  clip.addEventListener('ended', () => {
    if (!preview) {close(); return}
    clearTimeout(dismiss);
    stopDrawing();
    label();
  });
  clip.addEventListener('error',()=>{
    if (!packed) { useMask();if(dialog.open)start(false);return }
    failed=true;close();replay.hidden=true;
  });
  sound.onclick = () => {
    if (clip.muted || clip.paused) start(true);
    else {clip.muted=true;label()}
  };
  replay.onclick = () => start(true);
  go.onclick = close;
  dialog.addEventListener('click', e => {if (e.target===dialog) close()});
  dialog.addEventListener('cancel',close);
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && dialog.open) close();
  });
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg/.test(navigator.userAgent));
  if (apple || !clip.canPlayType('video/webm; codecs="vp9, opus"')) useMask();
  else clip.src = 'assets/boni/rotulo-labios-saludo.webm';
  if (preview && !matchMedia('(prefers-reduced-motion: reduce)').matches) start(false);
  else if (preview) dialog.showModal();
})();
