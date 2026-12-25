# AR Holiday Tree Lab

A standalone, mobile-first WebAR holiday experience built with Google's `<model-viewer>` `3.5.0`. Preview and customize a 3D holiday tree in the browser, then place it in your room via WebXR, Android Scene Viewer, or iOS AR Quick Look.

> **Watch the 60s YouTube Short breakdown:** [How your phone locks this AR tree onto your floor — Engineered By Ketaki](https://youtube.com/shorts/tFMxFVhks5I)

## Standalone Features

- **Interactive 3D & AR Viewer** — Orbit, zoom, and launch native AR placement with `loading="eager"` and a styled percentage progress bar (`slot="progress-bar"`) tuned for larger GLB/USDZ downloads on mobile.
- **Custom Control Bar** — Play/Pause auto-rotate, Reset View, Lighting Mood chips (`Warm Lamp`, `Cozy Night`, `Bright Studio`), and preview Scale toggles (`Compact`, `Standard`, `Tall`).
- **Share Experience** — Uses the Web Share API (`navigator.share`) with automatic clipboard fallback.
- **Desktop AR Handoff** — Displays a self-contained inline SVG QR code on screens wider than `768px` (no external QR API calls).
- **Prominent YouTube Short Feature Card** — High-contrast breakdown card right below the 3D viewer linking to `https://youtube.com/shorts/tFMxFVhks5I` (Engineered By Ketaki).
- **How AR Works** — Concise explainer strip covering SLAM & Plane Detection, Depth Occlusion, and Light Estimation.

## Project Structure

```text
.
├── index.html          # Standalone layout + Google <model-viewer> CDN
├── styles.css          # Midnight slate dark mode, glassmorphic controls, theme modes
├── app.js              # Interactive controls, progress bar, share API, snow/sparkle canvas, QR code
├── vercel.json         # Proper MIME types for .glb and .usdz on Vercel
└── models/
    ├── tree.glb        # Drop-in GLB model (~19 MB, Web preview + WebXR + Android AR)
    └── tree.usdz       # Drop-in USDZ model (~11 MB, iOS AR Quick Look)
```

## 3D Assets

Place your exported models at:
- `./models/tree.glb` — used for the web 3D preview, WebXR, and Android Scene Viewer.
- `./models/tree.usdz` — used for iOS AR Quick Look.

If `./models/tree.glb` is missing, the viewer gracefully displays a festive SVG fallback tree.

## Local Preview

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Deploying to Vercel

This is a zero-build static site served directly from the project root (no npm dependencies or build step required):

**Option A — Vercel CLI (2 steps):**
```bash
npm i -g vercel
vercel --prod
```

**Option B — GitHub Import:**
1. Push this folder to a GitHub repository.
2. Import the repo in **Vercel** (Framework Preset: **Other**; leave Build Command and Output Directory blank) and deploy.

`vercel.json` is pre-configured with `Content-Type` headers (`model/gltf-binary` for `.glb`, `model/vnd.usdz+zip` for `.usdz`), immutable 1-year caching (`Cache-Control: public, max-age=31536000, immutable`), and `Access-Control-Allow-Origin: *` for reliable Android Scene Viewer and iOS AR Quick Look handoff.

## Credits

- Built by **Engineered By Ketaki**
- 3D Model: ["Xmas Tree - Cartoonish & Stylized." by raye on Sketchfab](https://sketchfab.com/3d-models/xmas-tree-cartoonish-stylized-9ae4764ab7924aa785f7682d1329bac8) (Free Standard License)
