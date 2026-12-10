import { Platform, Vibration } from 'react-native';

let webIntervalId: ReturnType<typeof setInterval> | null = null;
let audioCtx: AudioContext | null = null;

function playWebChime(): void {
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
    const notes = [659.25, 880]; // E5 -> A5 gentle hydration chime
    notes.forEach((freq, idx) => {
      if (!audioCtx) {
        return;
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.16 + 0.36);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 0.38);
    });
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
      playWebChime();
      webIntervalId = setInterval(playWebChime, 1800);
    }
    return;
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
      Vibration.cancel();
    } catch {
      // Ignore in test environments
    }
  }
}
