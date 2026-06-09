// ============================================================================
//  chords.js  —  Librería de acordes + dibujante de diagramas (SVG)
//  Notación por cuerda, de la 6ª (Mi grave) a la 1ª (Mi agudo):
//    -1 = cuerda muteada (X)   0 = cuerda al aire (O)   n = traste n
//  finger: 0 = ninguno/al aire, 1=índice 2=medio 3=anular 4=meñique
// ============================================================================

export const CHORDS = {
  // --- Acordes mayores básicos (abiertos) ---
  C: {
    name: "Do mayor", symbol: "C", difficulty: 1,
    frets:   [-1, 3, 2, 0, 1, 0],
    fingers: [ 0, 3, 2, 0, 1, 0],
    notes: ["Do", "Mi", "Sol"],
    tip: "Evita rozar la 6ª cuerda. Curva bien los dedos.",
  },
  G: {
    name: "Sol mayor", symbol: "G", difficulty: 2,
    frets:   [3, 2, 0, 0, 0, 3],
    fingers: [2, 1, 0, 0, 0, 3],
    notes: ["Sol", "Si", "Re"],
    tip: "Acorde grande y sonoro. Estira los dedos sin tensar la muñeca.",
  },
  D: {
    name: "Re mayor", symbol: "D", difficulty: 1,
    frets:   [-1, -1, 0, 2, 3, 2],
    fingers: [ 0,  0, 0, 1, 3, 2],
    notes: ["Re", "Fa#", "La"],
    tip: "Solo suenan las 4 cuerdas más agudas. Forma de triángulo.",
  },
  A: {
    name: "La mayor", symbol: "A", difficulty: 1,
    frets:   [-1, 0, 2, 2, 2, 0],
    fingers: [ 0, 0, 1, 2, 3, 0],
    notes: ["La", "Do#", "Mi"],
    tip: "Tres dedos juntos en el 2º traste. Aprieta cerca del traste.",
  },
  E: {
    name: "Mi mayor", symbol: "E", difficulty: 1,
    frets:   [0, 2, 2, 1, 0, 0],
    fingers: [0, 2, 3, 1, 0, 0],
    notes: ["Mi", "Sol#", "Si"],
    tip: "Suenan las 6 cuerdas. Uno de los primeros acordes que debes dominar.",
  },

  // --- Acordes menores básicos ---
  Am: {
    name: "La menor", symbol: "Am", difficulty: 1,
    frets:   [-1, 0, 2, 2, 1, 0],
    fingers: [ 0, 0, 2, 3, 1, 0],
    notes: ["La", "Do", "Mi"],
    tip: "Muy parecido a Mi mayor pero una cuerda más arriba.",
  },
  Em: {
    name: "Mi menor", symbol: "Em", difficulty: 1,
    frets:   [0, 2, 2, 0, 0, 0],
    fingers: [0, 2, 3, 0, 0, 0],
    notes: ["Mi", "Sol", "Si"],
    tip: "El acorde MÁS fácil. Solo dos dedos. Empieza por aquí.",
  },
  Dm: {
    name: "Re menor", symbol: "Dm", difficulty: 2,
    frets:   [-1, -1, 0, 2, 3, 1],
    fingers: [ 0,  0, 0, 2, 3, 1],
    notes: ["Re", "Fa", "La"],
    tip: "Sonido melancólico. Solo las 4 cuerdas agudas.",
  },

  // --- Séptimas útiles (fáciles y muy usadas) ---
  G7: {
    name: "Sol séptima", symbol: "G7", difficulty: 2,
    frets:   [3, 2, 0, 0, 0, 1],
    fingers: [3, 2, 0, 0, 0, 1],
    notes: ["Sol", "Si", "Re", "Fa"],
    tip: "Muy usado para resolver hacia Do.",
  },
  D7: {
    name: "Re séptima", symbol: "D7", difficulty: 2,
    frets:   [-1, -1, 0, 2, 1, 2],
    fingers: [ 0,  0, 0, 2, 1, 3],
    notes: ["Re", "Fa#", "La", "Do"],
    tip: "Resuelve muy bien hacia Sol.",
  },
  E7: {
    name: "Mi séptima", symbol: "E7", difficulty: 1,
    frets:   [0, 2, 0, 1, 0, 0],
    fingers: [0, 2, 0, 1, 0, 0],
    notes: ["Mi", "Sol#", "Si", "Re"],
    tip: "Como Mi mayor pero quitando un dedo. Muy fácil.",
  },
  A7: {
    name: "La séptima", symbol: "A7", difficulty: 1,
    frets:   [-1, 0, 2, 0, 2, 0],
    fingers: [ 0, 0, 2, 0, 3, 0],
    notes: ["La", "Do#", "Mi", "Sol"],
    tip: "Como La mayor pero quitando un dedo.",
  },

  // --- Cejilla (más difícil, para más adelante) ---
  F: {
    name: "Fa mayor", symbol: "F", difficulty: 3,
    frets:   [1, 3, 3, 2, 1, 1],
    fingers: [1, 3, 4, 2, 1, 1],
    barre: { fret: 1, from: 6, to: 1 }, // cejilla con el índice
    notes: ["Fa", "La", "Do"],
    tip: "Acorde con CEJILLA: el índice aplasta todas las cuerdas en el traste 1. Cuesta al principio, ¡es normal!",
  },
  Fmaj7: {
    name: "Fa mayor 7 (fácil)", symbol: "Fmaj7", difficulty: 2,
    frets:   [-1, -1, 3, 2, 1, 0],
    fingers: [ 0,  0, 3, 2, 1, 0],
    notes: ["Fa", "La", "Do", "Mi"],
    tip: "Versión SIN cejilla para sustituir a Fa mientras aprendes.",
  },
  Bm: {
    name: "Si menor", symbol: "Bm", difficulty: 3,
    frets:   [-1, 2, 4, 4, 3, 2],
    fingers: [ 0, 1, 3, 4, 2, 1],
    barre: { fret: 2, from: 5, to: 1 },
    notes: ["Si", "Re", "Fa#"],
    tip: "Cejilla en el 2º traste. Practica primero Fa.",
  },
};

// Orden recomendado de aprendizaje (de más fácil a más difícil)
export const CHORD_ORDER = ["Em", "E", "Am", "A", "D", "C", "G", "Dm", "E7", "A7", "G7", "D7", "Fmaj7", "F", "Bm"];

// ----------------------------------------------------------------------------
//  Dibuja el diagrama de un acorde como SVG. Devuelve un string SVG.
//  Cuerdas dibujadas de izquierda (6ª/Mi grave) a derecha (1ª/Mi agudo).
// ----------------------------------------------------------------------------
export function renderChordSVG(chordKey, opts = {}) {
  const chord = CHORDS[chordKey];
  if (!chord) return `<svg></svg>`;

  const size = opts.size || 200;
  const W = size;
  const H = size * 1.25;
  const padX = W * 0.16;
  const padTop = H * 0.18;
  const padBottom = H * 0.08;
  const numStrings = 6;
  const numFrets = 5;

  const boardW = W - padX * 2;
  const boardH = H - padTop - padBottom;
  const stringGap = boardW / (numStrings - 1);
  const fretGap = boardH / numFrets;

  const stringX = (i) => padX + i * stringGap; // i: 0..5 (0 = 6ª cuerda)
  const fretY = (f) => padTop + f * fretGap;    // f: 0..5

  // ¿Posición desplazada? (acordes con cejilla alta como Bm)
  const playedFrets = chord.frets.filter((f) => f > 0);
  const minFret = playedFrets.length ? Math.min(...playedFrets) : 1;
  const baseFret = minFret > 1 && Math.max(...playedFrets) > numFrets ? minFret : 1;

  let svg = `<svg viewBox="0 0 ${W} ${H}" class="chord-svg" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagrama del acorde ${chord.symbol}">`;

  // Líneas de trastes (horizontales)
  for (let f = 0; f <= numFrets; f++) {
    const isNut = baseFret === 1 && f === 0;
    svg += `<line x1="${stringX(0)}" y1="${fretY(f)}" x2="${stringX(5)}" y2="${fretY(f)}"
      stroke="#cdb899" stroke-width="${isNut ? 6 : 2}" stroke-linecap="round"/>`;
  }
  // Líneas de cuerdas (verticales)
  for (let s = 0; s < numStrings; s++) {
    svg += `<line x1="${stringX(s)}" y1="${fretY(0)}" x2="${stringX(s)}" y2="${fretY(numFrets)}"
      stroke="#cdb899" stroke-width="${2 + (5 - s) * 0.3}" />`;
  }

  // Número del traste base (si no empieza en el 1)
  if (baseFret > 1) {
    svg += `<text x="${stringX(0) - 14}" y="${fretY(0) + fretGap * 0.7}" fill="#cdb899" font-size="${W * 0.07}" text-anchor="middle">${baseFret}</text>`;
  }

  // Cejilla (barra)
  if (chord.barre) {
    const f = chord.barre.fret - (baseFret - 1);
    const sFrom = 6 - chord.barre.from; // índice 0-based desde la 6ª
    const sTo = 6 - chord.barre.to;
    const x1 = stringX(Math.min(sFrom, sTo));
    const x2 = stringX(Math.max(sFrom, sTo));
    const y = fretY(f) - fretGap / 2;
    svg += `<rect x="${x1 - stringGap * 0.18}" y="${y - fretGap * 0.18}" width="${x2 - x1 + stringGap * 0.36}" height="${fretGap * 0.36}" rx="${fretGap * 0.18}" fill="#ff7847" opacity="0.9"/>`;
  }

  // Marcadores por cuerda
  for (let i = 0; i < numStrings; i++) {
    const fret = chord.frets[i];
    const finger = chord.fingers[i];
    const x = stringX(i);

    if (fret === -1) {
      // X encima del mástil (cuerda muteada)
      svg += `<text x="${x}" y="${padTop - 8}" fill="#ff5a5a" font-size="${W * 0.09}" font-weight="bold" text-anchor="middle">✕</text>`;
    } else if (fret === 0) {
      // O encima del mástil (cuerda al aire)
      svg += `<circle cx="${x}" cy="${padTop - 14}" r="${W * 0.035}" fill="none" stroke="#7bd88f" stroke-width="2.5"/>`;
    } else {
      const f = fret - (baseFret - 1);
      const cy = fretY(f) - fretGap / 2;
      svg += `<circle cx="${x}" cy="${cy}" r="${W * 0.055}" fill="#ff7847"/>`;
      if (finger > 0) {
        svg += `<text x="${x}" y="${cy + W * 0.02}" fill="#1a1410" font-size="${W * 0.06}" font-weight="bold" text-anchor="middle">${finger}</text>`;
      }
    }
  }

  // Etiquetas de cuerdas abajo (Mi La Re Sol Si Mi)
  const stringLabels = ["Mi", "La", "Re", "Sol", "Si", "Mi"];
  for (let i = 0; i < numStrings; i++) {
    svg += `<text x="${stringX(i)}" y="${H - 4}" fill="#8a7a68" font-size="${W * 0.05}" text-anchor="middle">${stringLabels[i]}</text>`;
  }

  svg += `</svg>`;
  return svg;
}

// Devuelve las notas MIDI que produce un acorde (para verificación por audio)
export function chordMidiNotes(chordKey) {
  const chord = CHORDS[chordKey];
  if (!chord) return [];
  // Afinación estándar en MIDI por cuerda (6ª..1ª)
  const openMidi = [40, 45, 50, 55, 59, 64];
  const notes = [];
  chord.frets.forEach((fret, i) => {
    if (fret >= 0) notes.push(openMidi[i] + fret);
  });
  return notes;
}
