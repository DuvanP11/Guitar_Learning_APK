// ============================================================================
//  songs.js  —  Cancionero con acordes sincronizados + autoscroll
//  Formato de letra: los acordes van entre corchetes en el texto:
//    "[G]Allá en el [D7]rancho grande"
//  Incluye canciones tradicionales (dominio público) y un editor para
//  agregar las tuyas (se guardan en tu navegador, gratis).
// ============================================================================
import { CHORDS, renderChordSVG } from "./chords.js";

const BUILT_IN_SONGS = [
  {
    id: "practica-4",
    title: "Práctica: los 4 acordes mágicos",
    artist: "Ejercicio",
    level: "Principiante",
    chords: ["C", "G", "Am", "F"],
    capo: "Sin cejilla: usa Fmaj7 en vez de F",
    lyrics: `[intro]
[C]· · · · [G]· · · · [Am]· · · · [F]· · · ·

[verso] (repite el ciclo, cuenta 4 por acorde)
[C]Uno dos tres cuatro [G]uno dos tres cuatro
[Am]Uno dos tres cuatro [F]uno dos tres cuatro

[tip] Con esta progresión (C–G–Am–F) puedes acompañar cientos de canciones pop.`,
  },
  {
    id: "cielito-lindo",
    title: "Cielito Lindo",
    artist: "Tradicional (dominio público)",
    level: "Principiante",
    chords: ["C", "G7"],
    capo: "Solo 2 acordes: C y G7",
    lyrics: `[verso]
[C]Ese lunar que tienes, cielito lindo,
[G7]junto a la boca,
no se lo des a nadie, cielito lindo,
que a mí me [C]toca.

[coro]
[G7]Ay, ay, ay, ay,
[C]canta y no llores,
porque cantando se alegran, cielito lindo,
los cora[G7]zones.
Ay, ay, ay, ay,
canta y no [C]llores.`,
  },
  {
    id: "la-bamba",
    title: "La Bamba",
    artist: "Tradicional (son jarocho)",
    level: "Principiante",
    chords: ["C", "F", "G7"],
    capo: "Ciclo constante: C – F – G7",
    lyrics: `[ciclo] (se repite toda la canción)
[C]· · · [F]· · [G7]· · ·

[verso]
[C]Para bailar la [F]bam[G7]ba,
[C]para bailar la [F]bam[G7]ba,
se necesita una [C]poca de [F]gra[G7]cia,
una poca de [C]gracia [F]pa' [G7]mí pa' ti.

[coro]
[C]Bamba, [F]bam[G7]ba,
[C]bamba, [F]bam[G7]ba.`,
  },
  {
    id: "de-colores",
    title: "De Colores",
    artist: "Tradicional (folclor)",
    level: "Principiante",
    chords: ["G", "C", "D7"],
    capo: "G – C – D7",
    lyrics: `[verso]
De co[G]lores, de colores se visten los campos en la prima[D7]vera.
De co[D7]lores, de colores son los pajaritos que vienen de [G]fuera.
De co[G]lores, de co[G7]lores es el arco [C]iris que vemos lu[G]cir.
[D7]Y por eso los grandes a[G]mores de [C]muchos co[D7]lores me gustan a [G]mí.`,
  },
  {
    id: "himno-alegria",
    title: "Himno a la Alegría",
    artist: "Beethoven (dominio público)",
    level: "Principiante",
    chords: ["C", "G", "Am", "F"],
    capo: "Melodía clásica, fácil de cantar",
    lyrics: `[verso]
[C]Escucha her[G]mano la can[C]ción de la ale[G]gría,
[C]el canto a[G]legre del que es[Am]pera un nuevo [G]día.
[C]Ven canta, [G]sueña can[C]tando, vive so[G]ñando el nuevo [Am]sol,
[F]en que los [C]hombres vol[G]verán a ser her[C]manos.`,
  },
];

export class Songs {
  constructor() {
    this.el = {};
    this.scrollTimer = null;
    this.scrollSpeed = 1; // px por tick
  }

  mount(container) {
    container.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h2>🎶 Canciones</h2>
          <p class="muted">Toca siguiendo los acordes. Usa el desplazamiento automático para no perderte.</p>
        </div>
        <div class="songs-layout">
          <aside class="songs-list" id="songs-list"></aside>
          <section class="song-view" id="song-view">
            <p class="muted center">Elige una canción de la lista 👈</p>
          </section>
        </div>
      </div>
    `;
    this.el.list = container.querySelector("#songs-list");
    this.el.view = container.querySelector("#song-view");
    this._renderList();
  }

  _allSongs() {
    return [...BUILT_IN_SONGS, ...this._loadCustom()];
  }

  _renderList() {
    const songs = this._allSongs();
    this.el.list.innerHTML =
      songs
        .map(
          (s) => `<button class="song-link" data-id="${s.id}">
            <b>${s.title}</b><br>
            <small class="muted">${s.artist} · ${s.level}</small><br>
            <small class="song-chords">${s.chords.join(" · ")}</small>
          </button>`
        )
        .join("") +
      `<button class="song-link add-song" id="add-song-btn">➕ Agregar mi canción</button>`;

    this.el.list.querySelectorAll(".song-link[data-id]").forEach((btn) =>
      btn.addEventListener("click", () => this._showSong(btn.dataset.id))
    );
    this.el.list.querySelector("#add-song-btn").addEventListener("click", () => this._showEditor());
  }

  _showSong(id) {
    this._stopScroll();
    const song = this._allSongs().find((s) => s.id === id);
    if (!song) return;

    this.el.list.querySelectorAll(".song-link").forEach((b) =>
      b.classList.toggle("active", b.dataset.id === id)
    );

    const usedChords = [...new Set(song.chords.filter((c) => CHORDS[c]))];
    const diagrams = usedChords
      .map((c) => `<div class="mini-chord">${renderChordSVG(c, { size: 90 })}<span>${c}</span></div>`)
      .join("");

    const isCustom = this._loadCustom().some((s) => s.id === id);

    this.el.view.innerHTML = `
      <div class="song-head">
        <div>
          <h3>${song.title}</h3>
          <p class="muted">${song.artist} · ${song.level}${song.capo ? " · " + song.capo : ""}</p>
        </div>
        ${isCustom ? `<button class="btn-link" id="del-song">🗑 Eliminar</button>` : ""}
      </div>

      <div class="song-chord-strip">${diagrams}</div>

      <div class="scroll-controls">
        <button id="scroll-toggle" class="btn-primary">▶ Auto-scroll</button>
        <label>Velocidad
          <input type="range" id="scroll-speed" min="1" max="10" value="3">
        </label>
        <button id="font-up" class="btn-secondary">A+</button>
        <button id="font-down" class="btn-secondary">A−</button>
      </div>

      <pre class="song-lyrics" id="song-lyrics">${this._formatLyrics(song.lyrics)}</pre>
    `;

    this.el.lyrics = this.el.view.querySelector("#song-lyrics");
    const toggle = this.el.view.querySelector("#scroll-toggle");
    toggle.addEventListener("click", () => this._toggleScroll(toggle));
    this.el.view.querySelector("#scroll-speed").addEventListener("input", (e) => {
      this.scrollSpeed = parseInt(e.target.value, 10) / 3;
    });
    let fontSize = 17;
    this.el.view.querySelector("#font-up").addEventListener("click", () => {
      fontSize = Math.min(30, fontSize + 2); this.el.lyrics.style.fontSize = fontSize + "px";
    });
    this.el.view.querySelector("#font-down").addEventListener("click", () => {
      fontSize = Math.max(12, fontSize - 2); this.el.lyrics.style.fontSize = fontSize + "px";
    });
    const del = this.el.view.querySelector("#del-song");
    if (del) del.addEventListener("click", () => { this._deleteCustom(id); this._renderList(); this.el.view.innerHTML = `<p class="muted center">Canción eliminada.</p>`; });
  }

  // Convierte "[G]texto" en HTML con el acorde resaltado encima de la sílaba
  _formatLyrics(raw) {
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return raw
      .split("\n")
      .map((line) => {
        // marcas de sección [intro] [verso] [coro] [tip]
        const section = line.match(/^\[(intro|verso|coro|puente|tip|ciclo)\]\s*(.*)$/i);
        if (section) {
          return `<span class="song-section">[${section[1]}]</span> <span class="song-section-note">${esc(section[2])}</span>`;
        }
        // acordes inline
        return esc(line).replace(/\[([A-G][#b]?m?(?:maj7|7|sus\d|add\d|dim|aug)?)\]/g,
          '<span class="inline-chord">$1</span>');
      })
      .join("\n");
  }

  _toggleScroll(btn) {
    if (this.scrollTimer) { this._stopScroll(); btn.textContent = "▶ Auto-scroll"; }
    else {
      btn.textContent = "⏸ Pausar";
      this.scrollTimer = setInterval(() => {
        if (this.el.lyrics) this.el.lyrics.scrollTop += this.scrollSpeed;
      }, 40);
    }
  }
  _stopScroll() { if (this.scrollTimer) { clearInterval(this.scrollTimer); this.scrollTimer = null; } }

  // ---------- Canciones propias (localStorage) ----------
  _showEditor() {
    this._stopScroll();
    this.el.list.querySelectorAll(".song-link").forEach((b) => b.classList.remove("active"));
    this.el.view.innerHTML = `
      <h3>➕ Agregar mi canción</h3>
      <p class="muted">Escribe los acordes entre corchetes dentro de la letra. Ejemplo:
      <code>[G]Allá en el [D7]rancho grande</code></p>
      <label class="field">Título<input id="ns-title" placeholder="Mi canción favorita"></label>
      <label class="field">Artista<input id="ns-artist" placeholder="Autor"></label>
      <label class="field">Letra con acordes
        <textarea id="ns-lyrics" rows="12" placeholder="[verso]
[C]Esta es mi [G]canción
[Am]con mis pro[F]pios acordes"></textarea>
      </label>
      <div class="trainer-actions">
        <button class="btn-primary" id="ns-save">💾 Guardar canción</button>
      </div>
      <p class="muted small">Se guarda solo en este navegador (gratis, privado).</p>
    `;
    this.el.view.querySelector("#ns-save").addEventListener("click", () => {
      const title = this.el.view.querySelector("#ns-title").value.trim() || "Sin título";
      const artist = this.el.view.querySelector("#ns-artist").value.trim() || "Mía";
      const lyrics = this.el.view.querySelector("#ns-lyrics").value;
      const chords = [...new Set((lyrics.match(/\[([A-G][#b]?m?(?:maj7|7|sus\d|add\d|dim|aug)?)\]/g) || [])
        .map((c) => c.replace(/[\[\]]/g, "")))];
      const song = { id: "custom-" + Date.now(), title, artist, level: "Mía", chords, lyrics };
      const all = this._loadCustom();
      all.push(song);
      localStorage.setItem("guitarra_songs", JSON.stringify(all));
      this._renderList();
      this._showSong(song.id);
    });
  }

  _loadCustom() {
    try { return JSON.parse(localStorage.getItem("guitarra_songs") || "[]"); }
    catch { return []; }
  }
  _deleteCustom(id) {
    const all = this._loadCustom().filter((s) => s.id !== id);
    localStorage.setItem("guitarra_songs", JSON.stringify(all));
  }

  unmount() { this._stopScroll(); }
}
