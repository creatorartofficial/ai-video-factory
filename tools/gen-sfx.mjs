// Usage: node tools/gen-sfx.mjs [padDurationSeconds]
// Generates pure-code procedural SFX & warm ambient pad into public/sfx/*.wav (zero dependencies)
import fs from 'node:fs';

fs.mkdirSync('public/sfx', { recursive: true });
const SR = 44100;
const padDur = Math.max(10, Number(process.argv[2]) || 90);

function writeWav(name, samples) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    buf.writeInt16LE((Math.max(-1, Math.min(1, samples[i])) * 32767) | 0, 44 + i * 2);
  }
  fs.writeFileSync(`public/sfx/${name}.wav`, buf);
}

let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return (seed / 2147483647) * 2 - 1;
};

// tick: short soft blip (scene cut)
{
  const n = (SR * 0.07) | 0;
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    s[i] = Math.sin(2 * Math.PI * 1400 * t) * Math.exp(-t * 60) * 0.5;
  }
  writeWav('tick', s);
}

// pop: pitch drop (bubble/card pop)
{
  const n = (SR * 0.18) | 0;
  const s = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 520 * Math.exp(-t * 14) + 120;
    ph += (2 * Math.PI * f) / SR;
    s[i] = Math.sin(ph) * Math.exp(-t * 22) * 0.7;
  }
  writeWav('pop', s);
}

// stamp: thud + click (impact/reveal)
{
  const n = (SR * 0.5) | 0;
  const s = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 95 * Math.exp(-t * 6) + 45;
    ph += (2 * Math.PI * f) / SR;
    s[i] = Math.sin(ph) * Math.exp(-t * 9) * 0.9 + rnd() * Math.exp(-t * 90) * 0.5;
  }
  writeWav('stamp', s);
}

// printer: rapid noise bursts (typing/receipt)
{
  const n = (SR * 1.3) | 0;
  const s = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const g = Math.floor(t * 38) % 2 === 0 ? 1 : 0.25;
    const env = Math.min(1, t * 20) * Math.min(1, (1.3 - t) * 12);
    s[i] =
      rnd() * 0.35 * g * env +
      Math.sin(2 * Math.PI * (900 + 60 * Math.sin(t * 38 * 6.28)) * t) * 0.06 * env;
  }
  writeWav('printer', s);
}

// whoosh: filtered noise swell (transition)
{
  const n = (SR * 0.35) | 0;
  const s = new Float32Array(n);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const a = 0.05 + 0.4 * Math.sin((Math.PI * t) / 0.35);
    lp += a * (rnd() - lp);
    s[i] = lp * Math.sin((Math.PI * t) / 0.35) * 1.2;
  }
  writeWav('whoosh', s);
}

// pad: warm ambient chord bed
{
  const n = (SR * padDur) | 0;
  const s = new Float32Array(n);
  const notes = [110, 164.81, 220, 277.18];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    let v = 0;
    notes.forEach((f, k) => {
      v +=
        Math.sin(2 * Math.PI * f * t + Math.sin(t * 0.3 + k)) * 0.12 +
        Math.sin(2 * Math.PI * f * 1.003 * t) * 0.08;
    });
    const lfo = 0.75 + 0.25 * Math.sin((2 * Math.PI * t) / 9);
    const fade = Math.min(1, t / 3) * Math.min(1, (padDur - t) / 3);
    s[i] = v * lfo * fade * 0.5;
  }
  writeWav('pad', s);
}

console.log(`Generated SFX + ${padDur}s ambient pad in public/sfx/`);
