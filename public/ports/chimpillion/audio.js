'use strict';
;(() => {
  let ctx, reed, bus, ticket = 0;
  const hz = key => 440 * 2 ** ((key - 69) / 12);

  function play(name, value) {
    if (!bus) {
      bus = ctx.createGain();
      bus.gain.value = .65;
      bus.connect(ctx.destination);
    }
    const now = ctx.currentTime + .005;
    // Each bend is a [fraction of the note, frequency] pair.
    function voice(shape, at, length, level, start, ...bends) {
      const osc = ctx.createOscillator(), amp = ctx.createGain();
      const t = now + at, end = t + length;
      if (shape === reed) osc.setPeriodicWave(reed);
      else osc.type = shape;
      osc.frequency.setValueAtTime(start, t);
      for (const [pos, freq] of bends) osc.frequency.exponentialRampToValueAtTime(freq, t + pos * length);
      const gain = amp.gain;
      gain.setValueAtTime(0, t);
      gain.linearRampToValueAtTime(level, t + Math.min(.006, length * .04));
      gain.exponentialRampToValueAtTime(level * .46, t + length * .34);
      gain.exponentialRampToValueAtTime(.0001, end);
      osc.connect(amp).connect(bus);
      osc.start(t);
      osc.stop(end);
    }
    function wood(at, freq, level = .19) {
      voice('sine', at, .093, level, freq * 1.5, [.11, freq], [1, freq * .84]);
      voice('triangle', at, .037, level * .38, freq * 3.1, [.48, freq * 2.3]);
    }
    function pluck(at, key, length = .17, level = .15) {
      const f = hz(key);
      voice(reed, at, length, level, f * .92, [.057, f]);
      voice('sine', at, length * .82, level * .57, f * .5);
    }

    switch (name) {
      case 'tap': wood(0, 365); break;
      case 'tick': wood(0, 575, .09); break;
      case 'phew':
        voice('sine',.02,.41,.10,870,[.12,1200],[.76,515],[1,428]);
        voice('triangle',.09,.33,.035,1090,[.68,519],[1,410]);
        break;
      case 'return':
        voice('triangle',0,.19,.12,289,[.56,105],[1,141]);
        voice('sine',.12,.67,.14,135,[.47,552],[.87,1115],[1,781]);
        pluck(.62,76,.17,.09);pluck(.72,81,.22,.08);
        break;
      case 'treasure':
        wood(0,196);wood(.081,247);
        [60,64,67,72,76,79,84].forEach((k,i)=>pluck(.11+i*.076,k,.36,.13));
        pluck(.65,72,.62,.10);
        break;
      case 'on': pluck(0, 64, .13); pluck(.084, 72, .21); break;
      case 'no':
        wood(0, 304, .15);
        wood(.074, 232, .12);
        break;
      case 'miss':
        voice(reed, 0, .23, .12, 392, [.48, 330]);
        voice('triangle', .15, .37, .15, 294, [.55, 220], [1, 196]);
        wood(.19, 146, .11);
        break;
      case 'chimp':
        voice(reed, 0, .16, .13, 425, [.34, 738], [.94, 523]);
        voice(reed, .125, .24, .14, 482, [.27, 888], [.6, 745], [1, 619]);
        voice('sine', .125, .18, .075, 241, [.35, 444], [1, 324]);
        break;
      case 'start':
        wood(0, 166);
        pluck(0, 55, .18);
        pluck(.095, 60, .14);
        pluck(.165, 64, .14);
        wood(.255, 196, .14);
        pluck(.255, 72, .28);
        break;
      case 'drop': {
        const tier = Math.max(0, Math.min(5, Math.trunc(value) || 0));
        voice('triangle', 0, .3, .11, 589, [.15, 680], [.76, 193], [1, 156]);
        voice('sine', .042, .21, .09, 326, [.96, 101]);
        wood(.211, 155, .2);
        const notes = [60, 64, 67, 72, 76, 79, 84];
        const rhythm = [.245, .35, .44, .565, .65, .735, .88];
        for (let i = 0; i <= tier + 1; i++) {
          const last = i === tier + 1;
          pluck(rhythm[i], notes[i], last ? .3 : .152, .16 - i * .006);
          if (last && tier >= 2) pluck(rhythm[i] + .13, notes[i] - 12, .26, .065);
        }
        if (tier >= 3) wood(.55, 196, .15);
        if (tier === 5) pluck(.88, 67, .4, .12);
        break;
      }
      case 'end':
        for (const [at, key] of [[0,55],[.1,60],[.17,64],[.26,72],[.49,69],[.585,67],[.71,76],[.91,72]]) {
          pluck(at, key, at === .91 ? .48 : .22);
        }
        for (const at of [0, .26, .46, .71, .91]) wood(at, at === .46 ? 236 : 146, .16);
        pluck(.91, 60, .5, .115);
        break;
    }
  }

  window.chime = function chime(name, value = 0) {
    try {
      const id = ++ticket;
      if (name === 'off') {
        // Retire this bus so a quick re-enable can't revive scheduled notes.
        if (bus) {
          const old = bus;
          bus = null;
          old.gain.linearRampToValueAtTime(0, ctx.currentTime + .009);
          setTimeout(() => old.disconnect(), 45);
        }
        return;
      }
      if (!ctx || ctx.state === 'closed') {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!Audio || navigator.userActivation?.hasBeenActive === false) return;
        ctx = new Audio();
        bus = null;
        // A rounded pulse with a hollow, flute-like attack.
        reed = ctx.createPeriodicWave(new Float32Array(6), new Float32Array([0, 1, .12, .24, 0, .06]));
      }
      if (ctx.state === 'running') play(name, value);
      else ctx.resume().then(() => {
        if (id === ticket && ctx.state === 'running') play(name, value);
      }).catch(() => {});
    } catch { /* Audio is optional when the browser restricts playback. */ }
  };
})();
