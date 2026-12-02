// Ambient sound for the header's sound pill (UI.wave).
// Off by default and never starts by itself. A soft pad made in Web Audio, no audio files.
// The choice is remembered for the visit; if it was on, it resumes on the first tap or key press.
// Remove this file (and the .nav__sound button) to drop sound entirely.
(() => {
  const soundBtn = document.querySelector('.nav__sound');
  if (!soundBtn || !window.UI) return;
  let actx = null, master = null, soundOn = false;
  const buildPad = () => {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    master = actx.createGain(); master.gain.value = 0;
    const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 0.4;
    const delay = actx.createDelay(2); delay.delayTime.value = 0.42;
    const fb = actx.createGain(); fb.gain.value = 0.35;
    lp.connect(master); lp.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(master);
    master.connect(actx.destination);
    // A, E, A, C#, E: an open, calm chord. Each voice breathes on its own slow cycle.
    [110, 164.81, 220, 277.18, 329.63].forEach((f, i) => {
      const g = actx.createGain(); g.gain.value = 0.12 / (1 + i * 0.35);
      const lfo = actx.createOscillator(), depth = actx.createGain();
      lfo.frequency.value = 0.05 + i * 0.023; depth.gain.value = g.gain.value * 0.8;
      lfo.connect(depth); depth.connect(g.gain); lfo.start();
      [-5, 5].forEach((cents, j) => {
        const o = actx.createOscillator(); o.type = j ? 'triangle' : 'sine';
        o.frequency.value = f; o.detune.value = cents; o.connect(g); o.start();
      });
      g.connect(lp);
    });
    const buf = actx.createBuffer(1, actx.sampleRate * 2, actx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const noise = actx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 0.7;
    const ng = actx.createGain(); ng.gain.value = 0.012;
    noise.connect(bp); bp.connect(ng); ng.connect(master); noise.start();
  };
  const play = () => {
    if (!actx) buildPad();
    actx.resume();
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(0.32, actx.currentTime, 0.9);
  };
  const quiet = () => {
    if (!actx) return;
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(0, actx.currentTime, 0.25);
    setTimeout(() => { if (!soundOn && actx) actx.suspend(); }, 1600);
  };
  const sound = UI.wave(soundBtn, (on) => {
    soundOn = on;
    try { sessionStorage.setItem('nr-sound', on ? 'on' : 'off'); } catch (e) {}
    on ? play() : quiet();
  });
  document.addEventListener('visibilitychange', () => { if (!actx || !soundOn) return; document.hidden ? actx.suspend() : actx.resume(); });
  let remembered = null; try { remembered = sessionStorage.getItem('nr-sound'); } catch (e) {}
  if (remembered === 'on') {
    soundOn = true; sound.set(true, true);
    const resume = (e) => {
      removeEventListener('pointerdown', resume, true); removeEventListener('keydown', resume, true);
      if (soundOn && !(e.target.closest && e.target.closest('.nav__sound'))) play();
    };
    addEventListener('pointerdown', resume, true); addEventListener('keydown', resume, true);
  }
})();
