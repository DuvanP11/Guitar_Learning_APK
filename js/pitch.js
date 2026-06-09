// ============================================================================
//  pitch.js  —  Motor de audio compartido (micrófono + detección de tono)
//  Sin dependencias. Usa la Web Audio API nativa del navegador (gratis).
// ============================================================================

// Nombres de las notas (notación internacional)
export const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

// Nombres en español para mostrar al usuario principiante
export const NOTE_NAMES_ES = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];

// Afinación estándar de la guitarra (de la 6ª cuerda más grave a la 1ª más aguda)
// midi = número de nota MIDI, freq = frecuencia objetivo en Hz
export const STANDARD_TUNING = [
  { string: 6, name: "Mi",  note: "E2", midi: 40, freq: 82.41,  label: "6ª (Mi grave)" },
  { string: 5, name: "La",  note: "A2", midi: 45, freq: 110.00, label: "5ª (La)" },
  { string: 4, name: "Re",  note: "D3", midi: 50, freq: 146.83, label: "4ª (Re)" },
  { string: 3, name: "Sol", note: "G3", midi: 55, freq: 196.00, label: "3ª (Sol)" },
  { string: 2, name: "Si",  note: "B3", midi: 59, freq: 246.94, label: "2ª (Si)" },
  { string: 1, name: "Mi",  note: "E4", midi: 64, freq: 329.63, label: "1ª (Mi agudo)" },
];

// ----------------------------------------------------------------------------
//  Conversión frecuencia <-> nota musical
// ----------------------------------------------------------------------------

// De una frecuencia (Hz) al número de nota MIDI más cercano
export function noteFromPitch(frequency) {
  const noteNum = 12 * (Math.log(frequency / 440) / Math.log(2));
  return Math.round(noteNum) + 69; // 69 = A4 (La central)
}

// Del número de nota MIDI a su frecuencia exacta
export function frequencyFromNoteNumber(note) {
  return 440 * Math.pow(2, (note - 69) / 12);
}

// Qué tan desafinado está (en "cents", 100 cents = 1 semitono)
//  > 0  => suena más AGUDO que la nota objetivo (hay que AFLOJAR)
//  < 0  => suena más GRAVE  que la nota objetivo (hay que TENSAR)
export function centsOffFromPitch(frequency, note) {
  return Math.floor(
    (1200 * Math.log(frequency / frequencyFromNoteNumber(note))) / Math.log(2)
  );
}

// Nombre legible de una nota MIDI, p.ej. 64 -> "Mi4"
export function midiToNameES(midi) {
  const name = NOTE_NAMES_ES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}
export function midiToName(midi) {
  const name = NOTE_NAMES[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  return `${name}${octave}`;
}

// ----------------------------------------------------------------------------
//  Detección de tono por AUTOCORRELACIÓN (algoritmo ACF2+)
//  Es el método estándar y fiable para sonidos monofónicos como una cuerda.
//  Devuelve la frecuencia en Hz, o -1 si no hay señal suficiente.
// ----------------------------------------------------------------------------
export function autoCorrelate(buf, sampleRate) {
  const SIZE = buf.length;
  let rms = 0;

  for (let i = 0; i < SIZE; i++) {
    const val = buf[i];
    rms += val * val;
  }
  rms = Math.sqrt(rms / SIZE);

  // Si el volumen es muy bajo, no hay nota que medir
  if (rms < 0.01) return -1;

  let r1 = 0;
  let r2 = SIZE - 1;
  const thres = 0.2;

  for (let i = 0; i < SIZE / 2; i++) {
    if (Math.abs(buf[i]) < thres) { r1 = i; break; }
  }
  for (let i = 1; i < SIZE / 2; i++) {
    if (Math.abs(buf[SIZE - i]) < thres) { r2 = SIZE - i; break; }
  }

  const trimmed = buf.slice(r1, r2);
  const newSize = trimmed.length;

  const c = new Array(newSize).fill(0);
  for (let i = 0; i < newSize; i++) {
    for (let j = 0; j < newSize - i; j++) {
      c[i] = c[i] + trimmed[j] * trimmed[j + i];
    }
  }

  let d = 0;
  while (d < c.length - 1 && c[d] > c[d + 1]) d++;

  let maxval = -1;
  let maxpos = -1;
  for (let i = d; i < newSize; i++) {
    if (c[i] > maxval) { maxval = c[i]; maxpos = i; }
  }
  let T0 = maxpos;

  // Interpolación parabólica para mayor precisión
  const x1 = c[T0 - 1];
  const x2 = c[T0];
  const x3 = c[T0 + 1];
  const a = (x1 + x3 - 2 * x2) / 2;
  const b = (x3 - x1) / 2;
  if (a) T0 = T0 - b / (2 * a);

  if (T0 === 0) return -1;
  return sampleRate / T0;
}

// ----------------------------------------------------------------------------
//  Detección de tono por YIN  (de Cheveigné & Kawahara, 2002)
//  Es el método estándar de los afinadores: evita los "errores de octava"
//  (detectar la mitad o el doble de la frecuencia real) que confunden a la
//  autocorrelación simple, sobre todo en las cuerdas graves de la guitarra.
//  Devuelve la frecuencia en Hz, o -1 si no hay una nota clara.
// ----------------------------------------------------------------------------
export function detectPitchYIN(buf, sampleRate, opts = {}) {
  const threshold = opts.threshold ?? 0.12;
  const minFreq = opts.minFreq ?? 65;   // un poco por debajo de Mi grave (82 Hz)
  const maxFreq = opts.maxFreq ?? 1100; // cubre notas agudas para los acordes
  const SIZE = buf.length;

  // 1) Puerta de volumen: si casi no hay señal, no hay nota
  let rms = 0;
  for (let i = 0; i < SIZE; i++) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / SIZE);
  if (rms < 0.008) return -1;

  const W = SIZE >> 1; // ventana de comparación (mitad del buffer)
  const minTau = Math.max(2, Math.floor(sampleRate / maxFreq));
  const maxTau = Math.min(Math.floor(sampleRate / minFreq), W - 1);
  if (maxTau <= minTau) return -1;

  // 2) Función de diferencia d(tau)
  const d = new Float32Array(maxTau + 1);
  for (let tau = 1; tau <= maxTau; tau++) {
    let sum = 0;
    for (let j = 0; j < W; j++) {
      const diff = buf[j] - buf[j + tau];
      sum += diff * diff;
    }
    d[tau] = sum;
  }

  // 3) Diferencia media acumulada normalizada (la clave anti-octava)
  const cmnd = new Float32Array(maxTau + 1);
  cmnd[0] = 1;
  let running = 0;
  for (let tau = 1; tau <= maxTau; tau++) {
    running += d[tau];
    cmnd[tau] = running > 0 ? (d[tau] * tau) / running : 1;
  }

  // 4) Primer mínimo por debajo del umbral (dentro del rango de la guitarra)
  let tauEstimate = -1;
  for (let tau = minTau; tau <= maxTau; tau++) {
    if (cmnd[tau] < threshold) {
      while (tau + 1 <= maxTau && cmnd[tau + 1] < cmnd[tau]) tau++;
      tauEstimate = tau;
      break;
    }
  }
  // Si nada baja del umbral, usar el mínimo global (si es razonablemente bueno)
  if (tauEstimate === -1) {
    let best = Infinity, bestTau = -1;
    for (let tau = minTau; tau <= maxTau; tau++) {
      if (cmnd[tau] < best) { best = cmnd[tau]; bestTau = tau; }
    }
    if (best > 0.5 || bestTau < 0) return -1;
    tauEstimate = bestTau;
  }

  // 5) Interpolación parabólica para afinar el período
  const x0 = tauEstimate > 0 ? cmnd[tauEstimate - 1] : cmnd[tauEstimate];
  const x1 = cmnd[tauEstimate];
  const x2 = tauEstimate + 1 <= maxTau ? cmnd[tauEstimate + 1] : cmnd[tauEstimate];
  const denom = x0 + x2 - 2 * x1;
  const betterTau = denom !== 0 ? tauEstimate + 0.5 * (x0 - x2) / denom : tauEstimate;

  const freq = sampleRate / betterTau;
  if (freq < minFreq || freq > maxFreq) return -1;
  return freq;
}

// ----------------------------------------------------------------------------
//  AudioEngine  —  gestiona el micrófono y entrega frecuencias en vivo
//  Lo comparten el afinador, el entrenador de acordes y las lecciones.
// ----------------------------------------------------------------------------
export class AudioEngine {
  constructor() {
    this.audioContext = null;
    this.analyser = null;
    this.mediaStream = null;
    this.source = null;
    this.highpass = null;
    this.buffer = null;
    this.running = false;
    this.rafId = null;
    this._listeners = new Set();
    // Suavizado: pequeña mediana para estabilizar la lectura
    this._history = [];
  }

  // Pide permiso de micrófono y arranca el análisis. Devuelve true/false.
  async start() {
    if (this.running) return true;
    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false,
        },
        video: false,
      });

      // Algunos navegadores arrancan el contexto en estado "suspended"
      if (this.audioContext.state === "suspended") {
        await this.audioContext.resume();
      }

      this.source = this.audioContext.createMediaStreamSource(this.mediaStream);

      // Filtro pasa-altos: elimina zumbidos graves (red eléctrica 50/60 Hz,
      // ruido de manos/mesa) que están por debajo de la cuerda más grave (82 Hz).
      // Esto evita que el detector se enganche una octava abajo.
      this.highpass = this.audioContext.createBiquadFilter();
      this.highpass.type = "highpass";
      this.highpass.frequency.value = 72;
      this.highpass.Q.value = 0.7;

      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 2048;

      this.source.connect(this.highpass);
      this.highpass.connect(this.analyser);
      this.buffer = new Float32Array(this.analyser.fftSize);

      this.running = true;
      this._loop();
      return true;
    } catch (err) {
      console.error("No se pudo acceder al micrófono:", err);
      this.running = false;
      return false;
    }
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
    }
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
    }
    this.audioContext = null;
    this.analyser = null;
    this.mediaStream = null;
    this.source = null;
    this.highpass = null;
    this._history = [];
  }

  // Suscribirse a las lecturas. callback({ frequency, midi, cents, clarity })
  onPitch(callback) {
    this._listeners.add(callback);
    return () => this._listeners.delete(callback);
  }

  _loop() {
    if (!this.running) return;
    this.analyser.getFloatTimeDomainData(this.buffer);
    const freq = detectPitchYIN(this.buffer, this.audioContext.sampleRate);

    let payload;
    if (freq > 0 && freq < 2000) {
      // Mediana de las últimas lecturas para estabilidad visual
      this._history.push(freq);
      if (this._history.length > 5) this._history.shift();
      const sorted = [...this._history].sort((a, b) => a - b);
      const smooth = sorted[Math.floor(sorted.length / 2)];

      const midi = noteFromPitch(smooth);
      const cents = centsOffFromPitch(smooth, midi);
      payload = { frequency: smooth, midi, cents, detected: true };
    } else {
      this._history = [];
      payload = { frequency: -1, midi: -1, cents: 0, detected: false };
    }

    this._listeners.forEach((cb) => {
      try { cb(payload); } catch (e) { console.error(e); }
    });

    this.rafId = requestAnimationFrame(() => this._loop());
  }
}
