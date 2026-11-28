// All of Gobble Dash's sounds are synthesised with WebAudio — there are no
// audio files. The context is created lazily on the first user gesture,
// which is what desktop browsers require before they will play anything.

let context = null;
let master = null;
let muted = false;

export function unlockAudio() {
  if (context) {
    if (context.state === 'suspended') context.resume();
    return;
  }
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return;
  context = new AudioCtor();
  master = context.createGain();
  master.gain.value = 0.5;
  master.connect(context.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone({ from, to, seconds, type = 'square', volume = 0.5, delay = 0 }) {
  if (!context || muted) return;
  const start = context.currentTime + delay;
  const osc = context.createOscillator();
  const gain = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  osc.connect(gain).connect(master);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

function noise({ seconds, volume = 0.3, delay = 0, sweepTo = 400 }) {
  if (!context || muted) return;
  const start = context.currentTime + delay;
  const length = Math.max(1, Math.floor(context.sampleRate * seconds));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1800, start);
  filter.frequency.exponentialRampToValueAtTime(sweepTo, start + seconds);
  const gain = context.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
  source.connect(filter).connect(gain).connect(master);
  source.start(start);
}

export const sfx = {
  jump() {
    tone({ from: 500, to: 980, seconds: 0.14, type: 'square', volume: 0.32 });
  },
  doubleJump() {
    tone({ from: 700, to: 1350, seconds: 0.14, type: 'square', volume: 0.32 });
  },
  corn() {
    tone({ from: 880, to: 880, seconds: 0.07, type: 'sine', volume: 0.4 });
    tone({ from: 1318, to: 1318, seconds: 0.12, type: 'sine', volume: 0.4, delay: 0.07 });
  },
  pumpkin() {
    tone({ from: 659, to: 659, seconds: 0.08, type: 'triangle', volume: 0.45 });
    tone({ from: 880, to: 880, seconds: 0.08, type: 'triangle', volume: 0.45, delay: 0.08 });
    tone({ from: 1174, to: 1174, seconds: 0.16, type: 'triangle', volume: 0.45, delay: 0.16 });
  },
  knife() {
    noise({ seconds: 0.22, volume: 0.22, sweepTo: 300 });
  },
  stumble() {
    tone({ from: 220, to: 70, seconds: 0.25, type: 'sawtooth', volume: 0.5 });
    noise({ seconds: 0.18, volume: 0.3, sweepTo: 200 });
  },
  splash() {
    noise({ seconds: 0.3, volume: 0.35, sweepTo: 500 });
  },
  stage() {
    tone({ from: 523, to: 523, seconds: 0.09, type: 'triangle', volume: 0.4 });
    tone({ from: 784, to: 784, seconds: 0.14, type: 'triangle', volume: 0.4, delay: 0.09 });
  },
  caught() {
    tone({ from: 392, to: 392, seconds: 0.16, type: 'square', volume: 0.4 });
    tone({ from: 330, to: 330, seconds: 0.16, type: 'square', volume: 0.4, delay: 0.16 });
    tone({ from: 262, to: 196, seconds: 0.4, type: 'square', volume: 0.45, delay: 0.32 });
  },
  escaped() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((note, i) => {
      tone({ from: note, to: note, seconds: 0.16, type: 'triangle', volume: 0.42, delay: i * 0.11 });
    });
  },
};
