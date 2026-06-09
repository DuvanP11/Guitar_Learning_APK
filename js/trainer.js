// ============================================================================
//  trainer.js  —  Entrenador de acordes
//  Combina: diagrama del acorde + cámara "espejo guía" (IA de manos) +
//  verificación por audio CUERDA POR CUERDA (monofónica = fiable).
// ============================================================================
import { CHORDS, CHORD_ORDER, renderChordSVG } from "./chords.js";
import { HandCamera } from "./camera.js";
import { STANDARD_TUNING } from "./pitch.js";

export class ChordTrainer {
  constructor(audioEngine) {
    this.audio = audioEngine;
    this.cam = new HandCamera();
    this.current = "Em";
    this.el = {};
    this.unsub = null;
    this.check = null; // estado de verificación cuerda por cuerda
  }

  mount(container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h2>🎸 Acordes</h2>
          <p class="muted">Elige un acorde, mira el diagrama y practica. Empieza por los marcados como fáciles.</p>
        </div>

        <div class="chord-picker" id="chord-picker"></div>

        <div class="trainer-grid">
          <!-- Columna izquierda: diagrama -->
          <div class="trainer-col">
            <div id="chord-diagram" class="chord-diagram"></div>
            <div class="chord-info">
              <h3 id="chord-title"></h3>
              <p id="chord-tip" class="tip"></p>
              <div class="finger-legend">
                <span><b>1</b> índice</span><span><b>2</b> medio</span>
                <span><b>3</b> anular</span><span><b>4</b> meñique</span>
                <span class="leg-o">O al aire</span><span class="leg-x">✕ no tocar</span>
              </div>
            </div>
          </div>

          <!-- Columna derecha: cámara + verificación -->
          <div class="trainer-col">
            <div class="cam-wrap">
              <video id="cam-video" playsinline muted></video>
              <canvas id="cam-canvas"></canvas>
              <div id="cam-status" class="cam-status">Cámara apagada</div>
            </div>
            <div class="trainer-actions">
              <button id="cam-toggle" class="btn-secondary">📷 Activar espejo (cámara)</button>
              <button id="check-toggle" class="btn-primary">🎤 Revisar cuerda por cuerda</button>
            </div>
            <div id="check-area" class="check-area hidden"></div>
          </div>
        </div>
      </div>
    `;

    this.el.picker = container.querySelector("#chord-picker");
    this.el.diagram = container.querySelector("#chord-diagram");
    this.el.title = container.querySelector("#chord-title");
    this.el.tip = container.querySelector("#chord-tip");
    this.el.video = container.querySelector("#cam-video");
    this.el.canvas = container.querySelector("#cam-canvas");
    this.el.camStatus = container.querySelector("#cam-status");
    this.el.camToggle = container.querySelector("#cam-toggle");
    this.el.checkToggle = container.querySelector("#check-toggle");
    this.el.checkArea = container.querySelector("#check-area");

    this._renderPicker();
    this._select(this.current);

    this.cam.onStatus((msg) => {
      this.el.camStatus.textContent = msg || "";
      this.el.camStatus.style.display = msg ? "block" : "none";
    });

    this.el.camToggle.addEventListener("click", () => this._toggleCam());
    this.el.checkToggle.addEventListener("click", () => this._toggleCheck());
  }

  _renderPicker() {
    const stars = (d) => "★".repeat(d) + "☆".repeat(3 - d);
    this.el.picker.innerHTML = CHORD_ORDER.map((key) => {
      const c = CHORDS[key];
      return `<button class="chip" data-key="${key}" title="Dificultad: ${stars(c.difficulty)}">
        <span class="chip-sym">${c.symbol}</span>
        <span class="chip-diff diff-${c.difficulty}">${stars(c.difficulty)}</span>
      </button>`;
    }).join("");

    this.el.picker.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => this._select(btn.dataset.key));
    });
  }

  _select(key) {
    this.current = key;
    const c = CHORDS[key];
    this.el.diagram.innerHTML = renderChordSVG(key, { size: 230 });
    this.el.title.textContent = `${c.symbol} — ${c.name}`;
    this.el.tip.textContent = "💡 " + c.tip;

    this.el.picker.querySelectorAll(".chip").forEach((b) =>
      b.classList.toggle("active", b.dataset.key === key)
    );

    // Si estábamos verificando, reiniciar para el nuevo acorde
    if (this.check && this.check.active) this._startCheck();
  }

  async _toggleCam() {
    if (this.cam.running) {
      this.cam.stop();
      this.el.camToggle.textContent = "📷 Activar espejo (cámara)";
      this.el.camStatus.textContent = "Cámara apagada";
      this.el.camStatus.style.display = "block";
    } else {
      this.el.camToggle.disabled = true;
      this.el.camToggle.textContent = "Cargando IA…";
      const ok = await this.cam.start(this.el.video, this.el.canvas);
      this.el.camToggle.disabled = false;
      this.el.camToggle.textContent = ok ? "📷 Apagar espejo" : "📷 Reintentar cámara";
    }
  }

  // ----- Verificación CUERDA POR CUERDA (audio monofónico, fiable) -----
  async _toggleCheck() {
    if (this.check && this.check.active) {
      this._stopCheck();
      return;
    }
    this.el.checkToggle.disabled = true;
    this.el.checkToggle.textContent = "Activando micrófono…";
    const ok = await this.audio.start();
    this.el.checkToggle.disabled = false;
    if (!ok) {
      this.el.checkArea.classList.remove("hidden");
      this.el.checkArea.innerHTML = `<p class="error">No se pudo acceder al micrófono.</p>`;
      this.el.checkToggle.textContent = "🎤 Revisar cuerda por cuerda";
      return;
    }
    this.el.checkToggle.textContent = "⏹ Detener revisión";
    this._startCheck();
  }

  _startCheck() {
    const c = CHORDS[this.current];
    // Lista de cuerdas que deben sonar (saltamos las muteadas)
    const steps = [];
    c.frets.forEach((fret, i) => {
      if (fret >= 0) {
        const open = STANDARD_TUNING.find((s) => s.string === 6 - i);
        const expectedMidi = (open ? open.midi : 40) + fret;
        steps.push({
          stringIndex: i, // 0=6ª .. 5=1ª
          stringNum: 6 - i,
          fret,
          expectedMidi,
          done: false,
        });
      }
    });

    this.check = { active: true, steps, idx: 0, stableCount: 0 };
    this.el.checkArea.classList.remove("hidden");
    this._renderCheck();

    if (this.unsub) this.unsub();
    this.unsub = this.audio.onPitch((p) => this._onPitch(p));
  }

  _onPitch(p) {
    if (!this.check || !this.check.active) return;
    const step = this.check.steps[this.check.idx];
    if (!step) return;
    if (!p.detected) { this.check.stableCount = 0; return; }

    // Comparar por clase de nota (tolerante a saltos de octava por armónicos)
    const samePitchClass = ((p.midi % 12) + 12) % 12 === ((step.expectedMidi % 12) + 12) % 12;

    if (samePitchClass && Math.abs(p.cents) < 45) {
      this.check.stableCount++;
      // Necesita varias lecturas seguidas para confirmar (evita falsos positivos)
      if (this.check.stableCount >= 4) {
        step.done = true;
        this.check.stableCount = 0;
        this.check.idx++;
        if (this.check.idx >= this.check.steps.length) {
          this._renderCheck(true);
          return;
        }
      }
    } else {
      this.check.stableCount = Math.max(0, this.check.stableCount - 1);
    }
    this._renderCheck();
  }

  _renderCheck(allDone = false) {
    const { steps, idx } = this.check;
    const stringName = (n) => STANDARD_TUNING.find((s) => s.string === n)?.label || `${n}ª`;

    let html = `<h4>Toca cada cuerda por separado, despacio:</h4><div class="check-steps">`;
    steps.forEach((s, i) => {
      let cls = "pending";
      if (s.done) cls = "done";
      else if (i === idx) cls = "current";
      const fretTxt = s.fret === 0 ? "al aire" : `traste ${s.fret}`;
      html += `<div class="check-step ${cls}">
        <span class="cs-icon">${s.done ? "✅" : i === idx ? "👉" : "⏳"}</span>
        <span class="cs-text">${stringName(s.stringNum)} — ${fretTxt}</span>
      </div>`;
    });
    html += `</div>`;

    if (allDone) {
      html += `<p class="status-msg ok big-ok">🎉 ¡Acorde ${CHORDS[this.current].symbol} correcto! Todas las cuerdas suenan bien.</p>
        <button id="check-again" class="btn-secondary">🔁 Repetir</button>`;
    } else {
      const s = steps[idx];
      const fretTxt = s.fret === 0 ? "sin pisar ningún traste" : `pisando el traste ${s.fret}`;
      html += `<p class="status-msg current-hint">👉 Ahora toca <b>la ${stringName(s.stringNum)}</b> ${fretTxt}.</p>`;
    }

    this.el.checkArea.innerHTML = html;
    const again = this.el.checkArea.querySelector("#check-again");
    if (again) again.addEventListener("click", () => this._startCheck());
  }

  _stopCheck() {
    if (this.check) this.check.active = false;
    if (this.unsub) { this.unsub(); this.unsub = null; }
    this.el.checkToggle.textContent = "🎤 Revisar cuerda por cuerda";
    this.el.checkArea.classList.add("hidden");
  }

  unmount() {
    this.cam.stop();
    this._stopCheck();
  }
}
