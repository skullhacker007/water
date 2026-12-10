import { NativeModules, Platform, Vibration } from 'react-native';

let webIntervalId: ReturnType<typeof setInterval> | null = null;
let audioCtx: AudioContext | null = null;
let flowSource: AudioBufferSourceNode | null = null;
let flowGain: GainNode | null = null;
let flowLfo: OscillatorNode | null = null;

function strikeBell(ctx: AudioContext, startTime: number): void {
  // Metallic bell harmonics (fundamental + overtones)
  const partials = [
    { freq: 987.77, gain: 0.22, decay: 0.55 }, // B5
    { freq: 1480.0, gain: 0.14, decay: 0.42 }, // F#6
    { freq: 1975.53, gain: 0.1, decay: 0.32 }, // B6
    { freq: 2960.0, gain: 0.06, decay: 0.22 }, // F#7
  ];

  partials.forEach(p => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(p.freq, startTime);

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(p.gain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, startTime + p.decay);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + p.decay + 0.02);
  });
}

function playWebBellAlarm(): void {
  try {
    const g = globalThis as unknown as {
      AudioContext?: typeof AudioContext;
      webkitAudioContext?: typeof AudioContext;
    };
    const Ctor = g.AudioContext ?? g.webkitAudioContext;
    if (!Ctor) {
      return;
    }
    if (!audioCtx) {
      audioCtx = new Ctor();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    const now = audioCtx.currentTime;
    // Classic double-bell ring cadence: ring-ring!
    strikeBell(audioCtx, now);
    strikeBell(audioCtx, now + 0.24);
  } catch {
    // Ignore audio errors when autoplay is blocked
  }
}

export function startAlarmSound(options?: {
  soundEnabled?: boolean;
  vibrationEnabled?: boolean;
}): void {
  stopAlarmSound();
  const soundEnabled = options?.soundEnabled ?? true;
  const vibrationEnabled = options?.vibrationEnabled ?? true;

  if (Platform.OS === 'web') {
    if (soundEnabled) {
      playWebBellAlarm();
      webIntervalId = setInterval(playWebBellAlarm, 1450);
    }
    return;
  }

  if (soundEnabled) {
    try {
      NativeModules.WaterAlarmModule?.startBellAlarm?.();
    } catch {
      // Ignore in test environments
    }
  }

  if (vibrationEnabled) {
    try {
      Vibration.vibrate([0, 450, 350, 450], true);
    } catch {
      // Ignore in test environments
    }
  }
}

export function stopAlarmSound(): void {
  if (webIntervalId !== null) {
    clearInterval(webIntervalId);
    webIntervalId = null;
  }
  if (Platform.OS !== 'web') {
    try {
      NativeModules.WaterAlarmModule?.stopBellAlarm?.();
    } catch {
      // Ignore in test environments
    }
    try {
      Vibration.cancel();
    } catch {
      // Ignore in test environments
    }
  }
}

export function playSplashWaterSound(): void {
  if (Platform.OS === 'web') {
    try {
      const g = globalThis as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctor = g.AudioContext ?? g.webkitAudioContext;
      if (!Ctor) {
        return;
      }
      if (!audioCtx) {
        audioCtx = new Ctor();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const now = audioCtx.currentTime;
      const dropTimes = [0.25, 0.75, 1.3, 1.85];
      const baseFreqs = [580, 720, 860, 1020];
      dropTimes.forEach((offset, idx) => {
        if (!audioCtx) {
          return;
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        const t0 = now + offset;
        const f0 = baseFreqs[idx];
        osc.frequency.setValueAtTime(f0, t0);
        osc.frequency.exponentialRampToValueAtTime(f0 * 1.45, t0 + 0.14);
        gain.gain.setValueAtTime(0.001, t0);
        gain.gain.exponentialRampToValueAtTime(0.11, t0 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, t0 + 0.22);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.24);
      });
    } catch {
      // Ignore audio errors when autoplay is blocked
    }
    return;
  }

  try {
    NativeModules.WaterAlarmModule?.playWaterSplash?.();
  } catch {
    // Ignore in test environments
  }
}

export function stopSplashWaterSound(): void {
  if (Platform.OS !== 'web') {
    try {
      NativeModules.WaterAlarmModule?.stopWaterSplash?.();
    } catch {
      // Ignore in test environments
    }
  }
}

export function startWaterFlowSound(): void {
  if (Platform.OS === 'web') {
    try {
      if (flowSource) {
        if (audioCtx && audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        return;
      }
      const g = globalThis as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const Ctor = g.AudioContext ?? g.webkitAudioContext;
      if (!Ctor) {
        return;
      }
      if (!audioCtx) {
        audioCtx = new Ctor();
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }

      // Smooth 3-second seamless brownian river noise buffer (no sharp transients/beeps)
      const sampleRate = audioCtx.sampleRate;
      const length = sampleRate * 3;
      const buffer = audioCtx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.022 * white) / 1.022;
        data[i] = lastOut * 2.4;
      }
      // Crossfade loop ends to eliminate any seam click
      const fadeSamples = Math.min(2048, Math.floor(length / 8));
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples;
        data[i] = data[i] * t + data[length - fadeSamples + i] * (1 - t);
      }

      const src = audioCtx.createBufferSource();
      src.buffer = buffer;
      src.loop = true;

      const lowpass = audioCtx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 520;
      lowpass.Q.value = 0.7;

      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 120;
      lfo.connect(lfoGain);
      lfoGain.connect(lowpass.frequency);

      const gain = audioCtx.createGain();
      const now = audioCtx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.026, now + 1.1);

      src.connect(lowpass);
      lowpass.connect(gain);
      gain.connect(audioCtx.destination);

      src.start();
      lfo.start();
      flowSource = src;
      flowGain = gain;
      flowLfo = lfo;
    } catch {
      // Ignore audio errors when autoplay is blocked
    }
  }
}

export function stopWaterFlowSound(): void {
  if (Platform.OS === 'web') {
    try {
      flowSource?.stop();
      flowSource?.disconnect();
    } catch {
      // Ignore stop errors
    }
    try {
      flowLfo?.stop();
      flowLfo?.disconnect();
    } catch {
      // Ignore stop errors
    }
    try {
      flowGain?.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    flowSource = null;
    flowLfo = null;
    flowGain = null;
  }
}
