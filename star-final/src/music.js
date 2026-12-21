// 明亮高八度音乐盒《Jingle Bells》—— Astra 建议：旋律 E5–E7、112BPM 轻快、高八度分解和弦伴奏、短包络+轻回声。WebAudio 合成。
// 浏览器自动播放限制：首次用户点击后才会真正出声（tryStart 会在 pointerdown 里重试）。

const BEAT = 60 / 112 / 2; // 八分音符为一格：112 BPM 轻快（原低沉版慢且低八度）

// [midi(60=C4), 拍数]；null 表示休止 —— 副歌完整一遍
const SCORE = [
  // Jin-gle bells, jin-gle bells, jin-gle all the way
  [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
  [76, 1], [79, 1], [84, 1], [86, 1], [88, 3], [null, 1],
  // Oh what fun it is to ride in a one-horse o-pen sleigh
  [89, 1], [89, 1], [89, 1], [89, 1],
  [89, 1], [88, 1], [88, 1], [88, 1],
  [88, 1], [86, 1], [86, 1], [88, 1], [86, 2], [79, 2],
  // Jin-gle bells, jin-gle bells, jin-gle all the way
  [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2],
  [76, 1], [79, 1], [84, 1], [86, 1], [88, 3], [null, 1],
  // Oh what fun it is to ride in a one-horse open sleigh
  [91, 1.5], [91, .5], [89, 1], [86, 1], [84, 3], [null, 2],
];

export function createMusic() {
  let ctx = null, master = null, timer = 0;
  let wanted = false, playing = false;

  function ensure() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = .13;
    master.connect(ctx.destination);
    // 轻回声，营造八音盒的空灵感
    const delay = ctx.createDelay(1); delay.delayTime.value = .21;
    const feedback = ctx.createGain(); feedback.gain.value = .16;
    const wet = ctx.createGain(); wet.gain.value = .14;
    master.connect(delay); delay.connect(feedback); feedback.connect(delay);
    delay.connect(wet); wet.connect(ctx.destination);
  }

  function bell(midi, at, dur, vol = 1) {
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    for (const [mult, hv, decay] of [[1, 1, 1.4], [2, .18, .8], [4.16, .05, .5]]) {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = mult === 2 ? "triangle" : "sine"; // 高八度泛音三角波提亮
      osc.frequency.value = f * mult;
      osc.detune.value = (Math.random() - .5) * 7;
      const peak = .26 * hv * vol;
      gain.gain.setValueAtTime(0, at);
      gain.gain.linearRampToValueAtTime(peak, at + .006); // Astra: 快速敲击起音
      gain.gain.exponentialRampToValueAtTime(Math.max(peak * .22, .0002), at + .12);
      gain.gain.exponentialRampToValueAtTime(.0001, at + Math.max(dur * 1.1, .75) * decay);
      osc.connect(gain); gain.connect(master);
      osc.start(at); osc.stop(at + 2.4);
    }
  }

  function scheduleLoop() {
    if (!playing) return;
    let t = ctx.currentTime + .1, beatIdx = 0;
    const roots = [72, 79, 81, 77]; // C G Am F 高八度分解和弦
    for (const [midi, beats] of SCORE) {
      if (midi !== null) bell(midi, t, beats * BEAT);
      for (let b = 0; b < beats; b++) { // 每格轻敲分解和弦，低音只在小节头轻支撑
        const root = roots[Math.floor(beatIdx / 8) % 4];
        bell(root + [0, 4, 7, 12][beatIdx % 4], t + b * BEAT, BEAT, .16);
        if (beatIdx % 8 === 0) bell(root - 5, t + b * BEAT, BEAT * 2, .1);
        beatIdx++;
      }
      t += beats * BEAT;
    }
    timer = setTimeout(scheduleLoop, Math.max((t - ctx.currentTime) * 1000 - 500, 500));
  }

  function tryStart() {
    wanted = true;
    ensure();
    if (ctx.state === "suspended") ctx.resume();
    if (ctx.state === "running" && !playing) { playing = true; scheduleLoop(); }
    return playing;
  }

  function stop() {
    wanted = false; playing = false;
    clearTimeout(timer);
  }

  function toggle() {
    if (wanted) { stop(); return false; }
    return tryStart();
  }

  // 自动播放被拦截时，任何一次点击后自动恢复
  window.addEventListener("pointerdown", () => {
    if (wanted && !playing) tryStart();
  }, { passive: true });

  return {
    tryStart, toggle, stop,
    get playing() { return playing; },
  };
}
