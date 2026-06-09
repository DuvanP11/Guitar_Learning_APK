// ============================================================================
//  lessons.js  —  Currículo para principiantes (de cero a tocar canciones)
// ============================================================================

export const LESSONS = [
  {
    id: 1,
    title: "Conoce tu guitarra",
    emoji: "🎸",
    duration: "5 min",
    body: `
      <p>Antes de tocar, ubícate. La guitarra tiene <b>6 cuerdas</b>. Se numeran de la más
      <b>delgada/aguda (1ª)</b> a la más <b>gruesa/grave (6ª)</b>.</p>
      <p>Sus notas al aire (sin pisar nada), de la 6ª a la 1ª, son:</p>
      <p class="big-strings">Mi · La · Re · Sol · Si · Mi</p>
      <p>Un truco para recordarlas: <i>"<b>M</b>i <b>A</b>migo <b>R</b>oberto <b>S</b>e <b>S</b>ubió a un <b>M</b>uro"</i>.</p>
      <ul>
        <li><b>Mástil/diapasón:</b> la parte larga donde pisas las cuerdas.</li>
        <li><b>Trastes:</b> las divisiones metálicas. Pisar entre dos trastes cambia la nota.</li>
        <li><b>Clavijas:</b> arriba, sirven para afinar (tensar/aflojar las cuerdas).</li>
      </ul>
      <div class="callout">Mano izquierda → pisa las cuerdas en el mástil. Mano derecha → rasguea o puntea.</div>
    `,
    cta: { tab: "tuner", text: "Siguiente: afina tu guitarra →" },
  },
  {
    id: 2,
    title: "Afina antes de tocar (¡siempre!)",
    emoji: "🎤",
    duration: "5 min",
    body: `
      <p>Una guitarra desafinada suena mal aunque toques perfecto. <b>Afina cada vez que vayas a tocar.</b></p>
      <ol>
        <li>Abre la pestaña <b>Afinador</b> y activa el micrófono.</li>
        <li>Toca una cuerda al aire (sin pisar nada).</li>
        <li>Si la aguja va a la <b>izquierda (grave)</b> → <b>tensa</b> girando la clavija.</li>
        <li>Si va a la <b>derecha (agudo)</b> → <b>afloja</b>.</li>
        <li>Cuando quede en el centro y diga "¡Afinada!", pasa a la siguiente cuerda.</li>
      </ol>
      <div class="callout">Gira las clavijas <b>poco a poco</b>. Tensar de golpe puede romper la cuerda.</div>
    `,
    cta: { tab: "tuner", text: "Abrir el afinador →" },
  },
  {
    id: 3,
    title: "Tu primer acorde: Mi menor (Em)",
    emoji: "🟢",
    duration: "10 min",
    body: `
      <p><b>Em</b> es el acorde más fácil: solo usa <b>2 dedos</b> y suenan las 6 cuerdas.</p>
      <ol>
        <li>Dedo <b>2 (medio)</b> en la <b>5ª cuerda (La)</b>, traste 2.</li>
        <li>Dedo <b>3 (anular)</b> en la <b>4ª cuerda (Re)</b>, traste 2.</li>
        <li>Las demás cuerdas van al aire.</li>
      </ol>
      <p>Curva los dedos y pisa con las <b>yemas</b>, cerca del traste (no encima). Rasguea las 6 cuerdas: deben sonar limpias, sin zumbidos.</p>
      <div class="callout">Usa <b>Revisar cuerda por cuerda</b> en la pestaña Acordes para confirmar que cada cuerda suena bien.</div>
    `,
    cta: { tab: "chords", chord: "Em", text: "Practicar Em con cámara y micrófono →" },
  },
  {
    id: 4,
    title: "Segundo acorde: La menor (Am)",
    emoji: "🟢",
    duration: "10 min",
    body: `
      <p><b>Am</b> usa 3 dedos. Te prepara para muchísimas canciones.</p>
      <ol>
        <li>Dedo <b>1 (índice)</b>: 2ª cuerda (Si), traste 1.</li>
        <li>Dedo <b>2 (medio)</b>: 4ª cuerda (Re), traste 2.</li>
        <li>Dedo <b>3 (anular)</b>: 3ª cuerda (Sol), traste 2.</li>
        <li>No toques la 6ª cuerda (la más gruesa).</li>
      </ol>
      <div class="callout">¿Notas que Em y Am se parecen? Pasar de uno a otro será tu primer "cambio".</div>
    `,
    cta: { tab: "chords", chord: "Am", text: "Practicar Am →" },
  },
  {
    id: 5,
    title: "El rasgueo: tu mano derecha",
    emoji: "🤚",
    duration: "10 min",
    body: `
      <p>El rasgueo da el ritmo. Empieza simple: <b>abajo, abajo, abajo, abajo</b> (4 golpes por compás).</p>
      <p>Mueve desde la <b>muñeca</b>, relajado, rozando todas las cuerdas del acorde. Usa púa o el pulgar.</p>
      <p>Patrón clásico para empezar (D = down/abajo, U = up/arriba):</p>
      <p class="big-strings">D &nbsp; D &nbsp; U &nbsp; U &nbsp; D &nbsp; U</p>
      <p>Cuéntalo: <i>"1 &nbsp; 2 y &nbsp; y 3 y"</i>. Practícalo despacio con el acorde Em.</p>
      <div class="callout">El ritmo constante importa más que la velocidad. Usa un metrónomo lento (60 BPM).</div>
    `,
    cta: { tab: "chords", chord: "Em", text: "Rasguear sobre Em →" },
  },
  {
    id: 6,
    title: "Cambios de acorde: Em ↔ Am",
    emoji: "🔁",
    duration: "15 min",
    body: `
      <p>Aquí es donde se aprende de verdad. El objetivo: cambiar de Em a Am sin parar el ritmo.</p>
      <ol>
        <li>Forma Em. Rasguea 4 veces.</li>
        <li>Cambia a Am. Rasguea 4 veces.</li>
        <li>Vuelve a Em. Repite.</li>
      </ol>
      <p>Al principio será lento y torpe: <b>es completamente normal</b>. Mira qué dedos comparten posición para moverte menos.</p>
      <div class="callout">Meta del día: 1 minuto cambiando Em↔Am sin parar, aunque sea lento.</div>
    `,
    cta: { tab: "chords", chord: "Am", text: "Practicar el cambio →" },
  },
  {
    id: 7,
    title: "Acordes mayores: D, A y E",
    emoji: "🔵",
    duration: "20 min",
    body: `
      <p>Suma tres mayores muy usados. Practícalos uno por uno con la verificación por audio.</p>
      <ul>
        <li><b>Re mayor (D):</b> forma de triángulo, solo 4 cuerdas.</li>
        <li><b>La mayor (A):</b> tres dedos en el traste 2.</li>
        <li><b>Mi mayor (E):</b> suenan las 6 cuerdas, sonido potente.</li>
      </ul>
      <div class="callout">Con Em, Am, D, A, E y G ya puedes tocar cientos de canciones.</div>
    `,
    cta: { tab: "chords", chord: "D", text: "Practicar D, A y E →" },
  },
  {
    id: 8,
    title: "El acorde de Sol (G) y Do (C)",
    emoji: "🔵",
    duration: "20 min",
    body: `
      <p><b>G</b> y <b>C</b> abren la puerta a la progresión más usada del pop: <b>C – G – Am – F</b>.</p>
      <p>G es un estiramiento grande; C requiere precisión para no apagar cuerdas. Ve despacio.</p>
      <div class="callout">¿F te cuesta? Usa <b>Fmaj7</b> (sin cejilla) mientras ganas fuerza en los dedos.</div>
    `,
    cta: { tab: "chords", chord: "G", text: "Practicar G y C →" },
  },
  {
    id: 9,
    title: "¡A tocar canciones!",
    emoji: "🎶",
    duration: "∞",
    body: `
      <p>Ya tienes las herramientas. En la pestaña <b>Canciones</b> hay temas con acordes
      sincronizados y desplazamiento automático para que toques sin perderte.</p>
      <p>Empieza por las canciones de 2–4 acordes. Toca despacio, repite, disfruta.</p>
      <div class="callout">Constancia > talento. 15 minutos diarios rinden más que 3 horas una vez por semana.</div>
    `,
    cta: { tab: "songs", text: "Ir a las canciones →" },
  },
];

export class Lessons {
  constructor(onNavigate) {
    this.onNavigate = onNavigate; // (tab, payload) => void
    this.el = {};
  }

  mount(container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h2>📚 Lecciones</h2>
          <p class="muted">Sigue el orden. Cada paso construye sobre el anterior. No tengas prisa.</p>
        </div>
        <div class="lessons-layout">
          <nav class="lessons-list" id="lessons-list"></nav>
          <article class="lesson-body" id="lesson-body"></article>
        </div>
      </div>
    `;
    this.el.list = container.querySelector("#lessons-list");
    this.el.body = container.querySelector("#lesson-body");

    const progress = this._loadProgress();
    this.el.list.innerHTML = LESSONS.map(
      (l) => `<button class="lesson-link ${progress[l.id] ? "completed" : ""}" data-id="${l.id}">
        <span class="ll-emoji">${l.emoji}</span>
        <span class="ll-text"><b>${l.id}. ${l.title}</b><br><small class="muted">${l.duration}</small></span>
        <span class="ll-check">${progress[l.id] ? "✅" : ""}</span>
      </button>`
    ).join("");

    this.el.list.querySelectorAll(".lesson-link").forEach((btn) =>
      btn.addEventListener("click", () => this._show(parseInt(btn.dataset.id, 10)))
    );

    this._show(1);
  }

  _show(id) {
    const l = LESSONS.find((x) => x.id === id);
    if (!l) return;
    this.el.list.querySelectorAll(".lesson-link").forEach((b) =>
      b.classList.toggle("active", parseInt(b.dataset.id, 10) === id)
    );

    this.el.body.innerHTML = `
      <div class="lesson-head">
        <span class="lesson-emoji">${l.emoji}</span>
        <div><h3>Lección ${l.id}: ${l.title}</h3><span class="muted">${l.duration}</span></div>
      </div>
      <div class="lesson-content">${l.body}</div>
      <div class="lesson-foot">
        <button class="btn-secondary" id="mark-done">Marcar como completada ✓</button>
        ${l.cta ? `<button class="btn-primary" id="lesson-cta">${l.cta.text}</button>` : ""}
      </div>
    `;

    const done = this.el.body.querySelector("#mark-done");
    done.addEventListener("click", () => {
      this._setDone(id);
      this.el.list.querySelector(`.lesson-link[data-id="${id}"]`)?.classList.add("completed");
      this.el.list.querySelector(`.lesson-link[data-id="${id}"] .ll-check`).textContent = "✅";
      done.textContent = "¡Completada! ✅";
    });

    const cta = this.el.body.querySelector("#lesson-cta");
    if (cta && l.cta) {
      cta.addEventListener("click", () => this.onNavigate(l.cta.tab, { chord: l.cta.chord }));
    }
  }

  _loadProgress() {
    try { return JSON.parse(localStorage.getItem("guitarra_progress") || "{}"); }
    catch { return {}; }
  }
  _setDone(id) {
    const p = this._loadProgress();
    p[id] = true;
    localStorage.setItem("guitarra_progress", JSON.stringify(p));
  }

  unmount() {}
}
