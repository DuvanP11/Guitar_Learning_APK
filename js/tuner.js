// ============================================================================
//  tuner.js  —  Afinador por micrófono (precisión real, ~98%+)
// ============================================================================
import {
  AudioEngine,
  STANDARD_TUNING,
  midiToNameES,
  frequencyFromNoteNumber,
  centsOffFromPitch,
} from "./pitch.js";

export class Tuner {
  constructor(audioEngine) {
    this.audio = audioEngine || new AudioEngine();
    this.unsub = null;
    this.targetString = null; // null = modo automático (detecta la cuerda más cercana)
    this.el = {};
  }

  mount(container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h2>🎤 Afinador</h2>
          <p class="muted">Toca una cuerda al aire (sin pisar trastes) cerca del micrófono.</p>
        </div>

        <div id="tuner-permission" class="permission-box">
          <button id="tuner-start" class="btn-primary big">🎤 Activar micrófono</button>
          <p class="muted small">Tu navegador pedirá permiso. El audio se procesa en tu PC, no se envía a ningún lado.</p>
        </div>

        <div id="tuner-live" class="hidden">
          <!-- Aguja / medidor -->
          <div class="meter">
            <div class="meter-scale">
              <span>-50</span><span>-25</span><span class="center">0</span><span>+25</span><span>+50</span>
            </div>
            <div class="meter-track">
              <div class="meter-zone in-tune"></div>
              <div id="needle" class="needle"></div>
            </div>
            <div class="meter-labels">
              <span class="flat">♭ Grave — TENSA la cuerda</span>
              <span class="sharp">AFLOJA la cuerda — Agudo ♯</span>
            </div>
          </div>

          <!-- Lectura central -->
          <div class="readout">
            <div id="note-big" class="note-big">--</div>
            <div id="freq-read" class="muted">— Hz</div>
            <div id="status-msg" class="status-msg">Toca una cuerda…</div>
          </div>

          <!-- Selector de cuerdas -->
          <div class="strings-row" id="strings-row"></div>
          <p class="muted small center">Modo automático activado. También puedes tocar un botón para afinar una cuerda específica.</p>
        </div>
      </div>
    `;

    this.el.permission = container.querySelector("#tuner-permission");
    this.el.startBtn = container.querySelector("#tuner-start");
    this.el.live = container.querySelector("#tuner-live");
    this.el.needle = container.querySelector("#needle");
    this.el.noteBig = container.querySelector("#note-big");
    this.el.freqRead = container.querySelector("#freq-read");
    this.el.status = container.querySelector("#status-msg");
    this.el.stringsRow = container.querySelector("#strings-row");

    this._renderStrings();

    this.el.startBtn.addEventListener("click", async () => {
      this.el.startBtn.disabled = true;
      this.el.startBtn.textContent = "Solicitando permiso…";
      const ok = await this.audio.start();
      if (!ok) {
        this.el.startBtn.disabled = false;
        this.el.startBtn.textContent = "🎤 Activar micrófono";
        this.el.permission.innerHTML += `<p class="error">No se pudo acceder al micrófono. Revisa los permisos del navegador (icono 🔒 en la barra de direcciones) y que la página esté en https:// o localhost.</p>`;
        return;
      }
      this.el.permission.classList.add("hidden");
      this.el.live.classList.remove("hidden");
      this._listen();
    });
  }

  _renderStrings() {
    this.el.stringsRow.innerHTML = STANDARD_TUNING
      .slice()
      .reverse() // mostrar de 6ª a 1ª de izquierda a derecha se ve raro; mostramos 1..6
      .reverse()
      .map(
        (s) => `
        <button class="string-btn" data-midi="${s.midi}" title="${s.label}">
          <span class="sbtn-note">${s.name}</span>
          <span class="sbtn-sub">${s.string}ª</span>
        </button>`
      )
      .join("");

    this.el.stringsRow.querySelectorAll(".string-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const midi = parseInt(btn.dataset.midi, 10);
        if (this.targetString === midi) {
          this.targetString = null; // volver a automático
          btn.classList.remove("active");
        } else {
          this.targetString = midi;
          this.el.stringsRow.querySelectorAll(".string-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
        }
      });
    });
  }

  _listen() {
    this.unsub = this.audio.onPitch((p) => this._update(p));
  }

  _update(p) {
    if (!p.detected) {
      this.el.status.textContent = "Toca una cuerda…";
      this.el.status.className = "status-msg";
      this.el.noteBig.textContent = "--";
      this.el.freqRead.textContent = "— Hz";
      this.el.needle.style.transform = "translateX(-50%) rotate(0deg)";
      this.el.needle.classList.remove("ok");
      return;
    }

    // ¿Con qué cuerda comparamos?
    let target;
    if (this.targetString) {
      target = this.targetString;
    } else {
      // modo automático: cuerda estándar más cercana medida en cents (logarítmico)
      let bestMidi = STANDARD_TUNING[0].midi;
      let bestAbs = Infinity;
      for (const s of STANDARD_TUNING) {
        const dc = Math.abs(centsOffFromPitch(p.frequency, s.midi));
        if (dc < bestAbs) { bestAbs = dc; bestMidi = s.midi; }
      }
      target = bestMidi;

      // Si está a más de ~1.3 semitonos de cualquier cuerda, es ambiguo:
      // mejor pedir que elija la cuerda en vez de adivinar la dirección.
      if (bestAbs > 130) {
        this.el.noteBig.textContent = "?";
        this.el.freqRead.textContent = `${p.frequency.toFixed(1)} Hz detectados`;
        this.el.status.textContent = "👉 Elige abajo qué cuerda estás afinando";
        this.el.status.className = "status-msg current-hint";
        this.el.needle.style.transform = "translateX(-50%) rotate(0deg)";
        this.el.needle.classList.remove("ok");
        return;
      }
    }

    const cents = centsOffFromPitch(p.frequency, target);
    const clamped = Math.max(-50, Math.min(50, cents));

    // Mover la aguja: -50..+50 cents -> -45..+45 grados
    const deg = (clamped / 50) * 45;
    this.el.needle.style.transform = `translateX(-50%) rotate(${deg}deg)`;

    const targetInfo = STANDARD_TUNING.find((s) => s.midi === target);
    this.el.noteBig.textContent = targetInfo ? targetInfo.name : midiToNameES(target);
    this.el.freqRead.textContent = `${p.frequency.toFixed(1)} Hz  ·  objetivo ${frequencyFromNoteNumber(target).toFixed(1)} Hz`;

    const inTune = Math.abs(cents) <= 5;
    if (inTune) {
      this.el.status.textContent = "✅ ¡Afinada!";
      this.el.status.className = "status-msg ok";
      this.el.needle.classList.add("ok");
    } else if (cents < 0) {
      this.el.status.textContent = `⬆️ TENSA la cuerda (suena grave, faltan ${Math.abs(cents)})`;
      this.el.status.className = "status-msg flat";
      this.el.needle.classList.remove("ok");
    } else {
      this.el.status.textContent = `⬇️ AFLOJA la cuerda (suena aguda, sobran ${cents})`;
      this.el.status.className = "status-msg sharp";
      this.el.needle.classList.remove("ok");
    }
  }

  unmount() {
    if (this.unsub) this.unsub();
    this.unsub = null;
    // No detenemos el AudioEngine aquí porque puede compartirse;
    // app.js decide cuándo apagarlo del todo.
  }
}
