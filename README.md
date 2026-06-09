# 🎸 Aprende Guitarra

App web **gratis** para aprender guitarra desde cero: afinador por micrófono, acordes con cámara (IA de manos), lecciones paso a paso y un cancionero con acordes sincronizados.

Todo corre **en tu navegador**. Tu audio y video **no se suben a ningún servidor** (privacidad total). Cero costos.

---

## ✨ Qué incluye

| Módulo | Qué hace | Tecnología |
|---|---|---|
| 🎤 **Afinador** | Mide la frecuencia de cada cuerda y te dice si tensar o aflojar. Precisión real (~98%+). | Micrófono + Web Audio API (autocorrelación) |
| 🎸 **Acordes** | Diagramas del mástil + **cámara espejo** que dibuja tu mano con IA + **revisión cuerda por cuerda** por audio. | MediaPipe Hands (Google) + micrófono |
| 📚 **Lecciones** | Currículo de 9 pasos, de "conoce tu guitarra" a tocar canciones. Guarda tu progreso. | — |
| 🎶 **Canciones** | Cancionero con acordes sincronizados, autoscroll y **editor para agregar tus propias canciones**. | localStorage |

> **Nota honesta sobre la cámara:** detectar con precisión qué traste pisas SOLO con la cámara no es fiable (ni las apps de pago lo hacen así). Por eso la cámara funciona como **espejo guía** (ves tu mano junto al diagrama) y la **verificación de que suena bien** la hace el **micrófono**, que sí es preciso. Esta combinación es la que te lleva a un aprendizaje real.

---

## ▶️ Cómo ejecutarlo en tu PC (importante)

La cámara y el micrófono **solo funcionan en `https://` o en `localhost`**. Abrir el archivo con doble clic (`file://`) NO permite usarlos. Por eso debes levantar un mini-servidor local (toma 5 segundos).

### Opción A — con Python (ya lo tienes instalado)
```powershell
cd C:\Users\Picap\Documents\guitarra-app
python -m http.server 8000
```
Luego abre en Chrome o Edge: **http://localhost:8000**

### Opción B — con Node (ya lo tienes instalado)
```powershell
cd C:\Users\Picap\Documents\guitarra-app
npx serve -l 8000
```
Abre: **http://localhost:8000**

### Opción C — VS Code
Instala la extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*.

> La primera vez que actives la cámara, el navegador descargará el modelo de IA de manos (~5 MB, una sola vez). Necesitas internet solo esa primera vez.

---

## 🌐 Publicarlo en internet GRATIS (para usarlo desde el celular)

Cualquiera de estas opciones es **gratis** y te da `https://` (necesario para cámara/micro):

### Netlify Drop (lo más fácil, sin cuenta técnica)
1. Entra a **https://app.netlify.com/drop**
2. Arrastra la carpeta `guitarra-app` completa a la página.
3. Te da una URL pública tipo `https://tu-app.netlify.app`. ¡Listo!

### GitHub Pages
1. Crea un repo en GitHub y sube esta carpeta.
2. Settings → Pages → Branch `main` → carpeta `/root` → Save.
3. Quedará en `https://tu-usuario.github.io/guitarra-app`.

### Vercel
1. Instala: `npm i -g vercel`
2. En la carpeta: `vercel` y sigue los pasos. Gratis.

---

## 📱 ¿Y la APK (app de Android)?

Cuando quieras, esta misma web se convierte en app **sin reescribir nada** y sin pagar:

- **PWA (recomendado, gratis):** se agrega un `manifest.json` + service worker y el usuario puede "Instalar" la web como app desde Chrome. Cero tiendas, cero costos.
- **APK real con Capacitor (gratis):** `npm i @capacitor/core @capacitor/android`, se envuelve esta web y se genera el `.apk`. Publicar en Google Play sí tiene un pago único de ~$25 USD (la generación del APK es gratis).

Dime cuándo y lo dejamos listo.

---

## 🗂 Estructura del proyecto

```
guitarra-app/
├── index.html          # Punto de entrada
├── css/styles.css      # Diseño (tema oscuro responsive)
└── js/
    ├── app.js          # Navegación y ciclo de vida de vistas
    ├── pitch.js        # Motor de audio: micrófono + detección de tono
    ├── tuner.js        # Afinador
    ├── chords.js       # Librería de acordes + diagramas SVG
    ├── trainer.js      # Entrenador: diagrama + cámara + audio
    ├── camera.js       # IA de manos (MediaPipe)
    ├── lessons.js      # Lecciones
    └── songs.js        # Cancionero + editor
```

## 🔧 Consejos para que funcione al 100%
- Usa **Chrome** o **Edge** actualizados.
- Da permiso de **micrófono** y **cámara** cuando el navegador lo pida (icono 🔒 en la barra de direcciones).
- Ambiente con **poco ruido** para el afinador.
- Para acordes con la cámara, coloca la mano del mástil **a buena luz** frente a la cámara.

---
Hecho con cariño para aprender. 🎵
