// ============================================================================
//  camera.js  —  Cámara + seguimiento de manos con IA (MediaPipe Hand Landmarker)
//  100% gratis, se ejecuta en tu PC (no sube tu video a ningún servidor).
//  Funciona como "espejo guía": ves tu mano dibujada para comparar con el acorde.
// ============================================================================

const MEDIAPIPE_VERSION = "0.10.14";
const VISION_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/vision_bundle.mjs`;
const WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`;
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// Conexiones entre los 21 puntos de la mano (para dibujar el "esqueleto")
const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],          // pulgar
  [0, 5], [5, 6], [6, 7], [7, 8],          // índice
  [5, 9], [9, 10], [10, 11], [11, 12],     // medio
  [9, 13], [13, 14], [14, 15], [15, 16],   // anular
  [13, 17], [17, 18], [18, 19], [19, 20],  // meñique
  [0, 17],                                 // base de la palma
];

export class HandCamera {
  constructor() {
    this.video = null;
    this.canvas = null;
    this.ctx = null;
    this.landmarker = null;
    this.stream = null;
    this.running = false;
    this.rafId = null;
    this.lastVideoTime = -1;
    this._onStatus = () => {};
  }

  onStatus(cb) { this._onStatus = cb; }

  async _loadModel() {
    this._onStatus("Descargando modelo de IA (una sola vez)…");
    const vision = await import(VISION_URL);
    const { HandLandmarker, FilesetResolver } = vision;
    const fileset = await FilesetResolver.forVisionTasks(WASM_URL);
    this.landmarker = await HandLandmarker.createFromOptions(fileset, {
      baseOptions: { modelAssetPath: MODEL_URL, delegate: "GPU" },
      runningMode: "VIDEO",
      numHands: 1,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });
  }

  async start(videoEl, canvasEl) {
    if (this.running) return true;
    this.video = videoEl;
    this.canvas = canvasEl;
    this.ctx = canvasEl.getContext("2d");

    try {
      if (!this.landmarker) await this._loadModel();

      this._onStatus("Solicitando cámara…");
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      this.video.srcObject = this.stream;
      await this.video.play();

      this.canvas.width = this.video.videoWidth || 640;
      this.canvas.height = this.video.videoHeight || 480;

      this.running = true;
      this._onStatus("");
      this._loop();
      return true;
    } catch (err) {
      console.error("Error al iniciar la cámara:", err);
      this._onStatus(
        "No se pudo iniciar la cámara o el modelo. Revisa permisos (🔒 en la barra de direcciones), tu conexión a internet (el modelo se descarga 1 vez) y que la página esté en https:// o localhost."
      );
      this.running = false;
      return false;
    }
  }

  _loop() {
    if (!this.running) return;
    const now = performance.now();

    if (this.video.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = this.video.currentTime;
      const results = this.landmarker.detectForVideo(this.video, now);
      this._draw(results);
    }
    this.rafId = requestAnimationFrame(() => this._loop());
  }

  _draw(results) {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;
    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // Efecto espejo (como cuando te miras en un espejo)
    ctx.translate(W, 0);
    ctx.scale(-1, 1);

    if (results.landmarks && results.landmarks.length > 0) {
      for (const landmarks of results.landmarks) {
        // Conexiones
        ctx.strokeStyle = "rgba(123, 216, 143, 0.9)";
        ctx.lineWidth = 4;
        for (const [a, b] of HAND_CONNECTIONS) {
          ctx.beginPath();
          ctx.moveTo(landmarks[a].x * W, landmarks[a].y * H);
          ctx.lineTo(landmarks[b].x * W, landmarks[b].y * H);
          ctx.stroke();
        }
        // Puntos (yemas resaltadas)
        const tips = [4, 8, 12, 16, 20];
        landmarks.forEach((p, i) => {
          ctx.beginPath();
          ctx.fillStyle = tips.includes(i) ? "#ff7847" : "#ffffff";
          ctx.arc(p.x * W, p.y * H, tips.includes(i) ? 8 : 5, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      this._onStatus("✋ Mano detectada — compara tus dedos con el diagrama.");
    } else {
      this._onStatus("Acerca tu mano izquierda (la del mástil) a la cámara.");
    }
    ctx.restore();
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.stream) this.stream.getTracks().forEach((t) => t.stop());
    if (this.ctx && this.canvas) this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.stream = null;
    if (this.video) this.video.srcObject = null;
  }
}
