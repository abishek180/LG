/**
 * Detects someone BLOWING into the microphone (not talking, not music).
 *
 * Why this works:
 * - Blowing on a mic is "wind noise": a loud, broadband, noise-like signal
 *   that is strongest in the LOW frequencies (< ~600 Hz).
 * - Voice / music are tonal (energy in harmonic peaks), so their spectrum
 *   is "peaky" rather than flat.
 * So we look for: low-band energy well above the room's own noise floor
 * AND a spectrally flat (noise-like) signal, sustained for ~80 ms.
 *
 * The room noise floor is measured for a moment at start, so it adapts to
 * quiet bedrooms and noisy streets alike.
 */
export type BlowFrame = {
  /** 0..1 smoothed low-band level */
  level: number;
  /** 0..1 level needed to count as a blow */
  threshold: number;
  /** is this frame a blow? */
  blowing: boolean;
  /** 0..1 how hard (above threshold) */
  strength: number;
  calibrating: boolean;
  /** 0..1 spectral flatness (1 = pure noise, ~0 = pure tone) */
  flatness: number;
};

type Opts = {
  onFrame: (f: BlowFrame) => void;
  /** fires repeatedly while blowing; faster for harder blows */
  onPuff: (strength: number) => void;
};

const CALIBRATE_MS = 700;
const FLAT_MIN = 0.1;

export class BlowDetector {
  private ctx: AudioContext;
  private stream?: MediaStream;
  private raf = 0;
  private stopped = false;

  /**
   * Must be constructed synchronously inside a click/tap handler so iOS
   * Safari allows the AudioContext to start.
   */
  constructor(private opts: Opts) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    void this.ctx.resume();
  }

  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        // phone "voice" processing removes exactly the wind noise we need
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
    });
    if (this.stopped) {
      this.stream.getTracks().forEach((t) => t.stop());
      return;
    }
    await this.ctx.resume();

    const analyser = this.ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.25;
    analyser.minDecibels = -95;
    analyser.maxDecibels = -15;
    this.ctx.createMediaStreamSource(this.stream).connect(analyser);

    const binHz = this.ctx.sampleRate / analyser.fftSize;
    const lowA = Math.max(1, Math.round(40 / binHz));
    const lowB = Math.round(600 / binHz);
    const flatA = Math.round(150 / binHz);
    const flatB = Math.min(analyser.frequencyBinCount - 1, Math.round(4000 / binHz));
    const freq = new Float32Array(analyser.frequencyBinCount);
    const MIN_DB = -95;
    const MAX_DB = -15;
    const norm = (db: number) => Math.max(0, Math.min(1, (db - MIN_DB) / (MAX_DB - MIN_DB)));

    const t0 = performance.now();
    const calib: number[] = [];
    let floor = 0;
    let streak = 0;
    let spread = 0;
    let level = 0;
    let blowMs = 0;
    let lastPuff = 0;
    let prev = t0;

    const loop = (now: number) => {
      if (this.stopped) return;
      // real elapsed time (capped) so detection is right at any frame rate
      const dt = Math.min(250, now - prev);
      prev = now;
      analyser.getFloatFrequencyData(freq);

      // low-band level (0..1, from the average dB in 40–600 Hz)
      let lowDb = 0;
      for (let i = lowA; i <= lowB; i++) lowDb += Math.max(MIN_DB, freq[i]);
      const low = norm(lowDb / (lowB - lowA + 1));

      // spectral flatness on LINEAR power (150 Hz – 4 kHz), tilt-compensated:
      // wind noise falls ~6 dB/octave, so multiply power by f² to level it.
      // Result: wind noise → ~0.4+, voice/music (harmonic peaks) → < 0.1
      let logSum = 0;
      let sum = 0;
      for (let i = flatA; i <= flatB; i++) {
        const f = (i * binHz) / 1000;
        const pwr = Math.pow(10, Math.max(MIN_DB, freq[i]) / 10) * f * f + 1e-12;
        logSum += Math.log(pwr);
        sum += pwr;
      }
      const n = flatB - flatA + 1;
      const flatness = Math.exp(logSum / n) / (sum / n);

      // fast attack, slower release
      level += (low - level) * (low > level ? 0.6 : 0.15);

      const calibrating = now - t0 < CALIBRATE_MS;
      if (calibrating) {
        // use the quieter half only, so an early blow doesn't inflate the floor
        calib.push(low);
        const quiet = [...calib].sort((a, b) => a - b).slice(0, Math.max(1, Math.ceil(calib.length / 2)));
        floor = quiet.reduce((a, b) => a + b, 0) / quiet.length;
        spread = Math.sqrt(quiet.reduce((a, b) => a + (b - floor) ** 2, 0) / quiet.length);
        this.opts.onFrame({ level, threshold: 1, blowing: false, strength: 0, calibrating, flatness });
        this.raf = requestAnimationFrame(loop);
        return;
      }

      // threshold sits clearly above the room's own noise
      const threshold = Math.min(0.6, Math.max(floor + 0.05, floor + spread * 2.5, 0.09));
      const above = level - threshold;
      // must be loud in the lows AND noise-like (voice/music are tonal)
      // decide on the INSTANT level (the smoothed one lags after loud sounds stop)
      const blowing = above > 0 && low > threshold && flatness > FLAT_MIN;
      const strength = Math.max(0, Math.min(1, above / 0.15));

      if (blowing) {
        blowMs += dt;
        streak++;
      } else {
        blowMs = Math.max(0, blowMs - dt * 1.5);
        streak = 0;
      }

      // sustained (>=50ms and >=2 frames) so single clicks/taps never count
      const active = blowMs >= 50 && streak >= 2;
      if (active) {
        // harder blow → candles go out faster; catch up if frames are slow
        const interval = 180 - strength * 130;
        if (now - lastPuff > interval * 3) lastPuff = now - interval;
        let n = 0;
        while (now - lastPuff >= interval && n < 2) {
          lastPuff += interval;
          n++;
          this.opts.onPuff(strength);
        }
      }

      this.opts.onFrame({ level, threshold, blowing: active, strength, calibrating: false, flatness });
      if (process.env.NODE_ENV !== "production") (window as unknown as { __blow?: object }).__blow = { level, threshold, flatness, blowMs };
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.stopped = true;
    cancelAnimationFrame(this.raf);
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.ctx.close().catch(() => {});
  }
}
