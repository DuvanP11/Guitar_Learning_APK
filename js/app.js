// ============================================================================
//  app.js  —  Controlador principal: navegación y ciclo de vida de las vistas
// ============================================================================
import { AudioEngine } from "./pitch.js";
import { Tuner } from "./tuner.js";
import { ChordTrainer } from "./trainer.js";
import { Lessons } from "./lessons.js";
import { Songs } from "./songs.js";

// Un solo motor de audio compartido por afinador y entrenador (un solo permiso de micro)
const audio = new AudioEngine();

const app = document.getElementById("app");
const tabsBar = document.getElementById("tabs");

let currentView = null;

const views = {
  home: { label: "🏠 Inicio", make: () => new HomeView(go) },
  tuner: { label: "🎤 Afinador", make: () => new Tuner(audio) },
  chords: { label: "🎸 Acordes", make: () => new ChordTrainer(audio) },
  lessons: { label: "📚 Lecciones", make: () => new Lessons(go) },
  songs: { label: "🎶 Canciones", make: () => new Songs() },
};

// Vista de inicio (bienvenida + accesos directos + chequeo del sistema)
class HomeView {
  constructor(navigate) { this.navigate = navigate; }
  mount(container) {
    const secure = window.isSecureContext;
    container.innerHTML = `
      <div class="hero">
        <h1>🎸 Aprende Guitarra</h1>
        <p class="hero-sub">Afina, aprende acordes y toca tus canciones. Con tu cámara y tu micrófono. Gratis.</p>
        <div class="hero-cards">
          <button class="hero-card" data-go="tuner">
            <span class="hc-emoji">🎤</span><b>Afinador</b>
            <small>Pon tu guitarra a punto en 1 minuto.</small>
          </button>
          <button class="hero-card" data-go="lessons">
            <span class="hc-emoji">📚</span><b>Lecciones</b>
            <small>Desde cero, paso a paso.</small>
          </button>
          <button class="hero-card" data-go="chords">
            <span class="hc-emoji">🎸</span><b>Acordes</b>
            <small>Diagramas + cámara + revisión por audio.</small>
          </button>
          <button class="hero-card" data-go="songs">
            <span class="hc-emoji">🎶</span><b>Canciones</b>
            <small>Toca con acordes sincronizados.</small>
          </button>
        </div>
      </div>

      <div class="panel info-panel">
        <h3>¿Cómo funciona?</h3>
        <ul class="how-list">
          <li>🎤 El <b>afinador</b> y la <b>revisión de acordes</b> usan tu <b>micrófono</b> (es lo más preciso para el sonido).</li>
          <li>📷 La <b>cámara</b> funciona como <b>espejo guía</b>: una IA dibuja tu mano para que compares tus dedos con el diagrama.</li>
          <li>🔒 Todo se procesa <b>en tu computadora</b>. Tu audio y video no se suben a ningún servidor.</li>
        </ul>
        <div class="sys-check ${secure ? "ok" : "warn"}">
          ${secure
            ? "✅ Entorno seguro detectado: la cámara y el micrófono pueden funcionar."
            : "⚠️ Estás abriendo el archivo directamente. Para usar cámara/micrófono debes abrirlo en <b>http://localhost</b> (ver README) o publicarlo en internet con https."}
        </div>
        <p class="muted small">Recomendado: navegador Chrome o Edge actualizados, en una sala con poco ruido.</p>
      </div>
    `;
    container.querySelectorAll("[data-go]").forEach((btn) =>
      btn.addEventListener("click", () => this.navigate(btn.dataset.go))
    );
  }
  unmount() {}
}

// Cambia de vista (con limpieza de la anterior para liberar cámara/micro)
function go(tab, payload = {}) {
  if (!views[tab]) tab = "home";

  if (currentView && currentView.unmount) currentView.unmount();
  // Si salimos de vistas que usan micro/cámara y no vamos a otra que lo use, apagamos
  if (tab !== "tuner" && tab !== "chords") audio.stop();

  app.innerHTML = "";
  app.scrollTop = 0;
  const view = views[tab].make();
  view.mount(app);

  // Navegación con datos (p.ej. lección que abre un acorde concreto)
  if (payload.chord && view._select) view._select(payload.chord);

  currentView = view;

  // Estado activo en la barra de pestañas
  tabsBar.querySelectorAll(".tab").forEach((t) =>
    t.classList.toggle("active", t.dataset.tab === tab)
  );
  // Guardar última pestaña
  try { localStorage.setItem("guitarra_lastTab", tab); } catch {}
}

// Construir la barra de pestañas
tabsBar.innerHTML = Object.entries(views)
  .map(([key, v]) => `<button class="tab" data-tab="${key}">${v.label}</button>`)
  .join("");
tabsBar.querySelectorAll(".tab").forEach((t) =>
  t.addEventListener("click", () => go(t.dataset.tab))
);

// Pausar audio/cámara si se cambia de pestaña del navegador (ahorra batería)
document.addEventListener("visibilitychange", () => {
  if (document.hidden && currentView && currentView.unmount) {
    // No destruimos la vista, pero el usuario puede reactivar al volver
  }
});

// Arranque
go("home");
