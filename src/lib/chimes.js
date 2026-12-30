// All the small sounds: countdown ticks, the midnight chime and the fireworks.
let ctx;
let muted = false;

export function unlock() {
  ctx ??= new AudioContext();
  ctx.resume();
  loadExplosions();
}

export function setMuted(value) {
  muted = value;
}

function note(midi, delay = 0, volume = 0.16, length = 0.5) {
  if (!ctx || muted) return;
  const at = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(volume, at + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length);
}

export const tick = () => note(72);
export const chime = () => [72, 76, 79, 84, 88].forEach((m, i) => note(m, i * 0.09, 0.14, 2));

// Fireworks: recorded explosions from static/sounds. Swap those files to change the sound.
const FILES = [1, 2, 3].map((n) => `/sounds/firework${n}.mp3`);
let explosions = [];
let output;

function loadExplosions() {
  if (output) return;
  output = ctx.createDynamicsCompressor(); // keeps overlapping bangs from distorting
  output.connect(ctx.destination);
  for (const file of FILES) {
    fetch(file)
      .then((response) => response.arrayBuffer())
      .then((data) => ctx.decodeAudioData(data))
      .then((sound) => explosions.push(sound))
      .catch(() => console.warn(`Could not load ${file}`));
  }
}

export function boom({ pan, size, scene }) {
  if (!ctx || muted || !explosions.length) return;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  const side = ctx.createStereoPanner();
  source.buffer = explosions[Math.floor(Math.random() * explosions.length)];
  source.playbackRate.value = 1.2 - size * 0.25 + Math.random() * 0.1; // bigger is deeper
  gain.gain.value = (scene === 'night' ? 0.8 : 0.2) * size; // soft behind the note and song
  side.pan.value = pan * 0.6;
  source.connect(gain).connect(side).connect(output);
  source.start();
}
