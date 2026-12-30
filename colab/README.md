# Render v6 three.js di Google Colab (AKTIF, perintah Baginda Raja 30 Des 2026)

Background Blender diganti three.js: scene `src/videos/tiangthreejs/`
(v5 tiangindo + lapisan resep background `recipe.tsx`: genteng/seng
satu-satu instancing, scattering rumput, fractal dahan, dinding batu,
weathering lumut, genangan planar-reflection + ripple, uap volumetrik,
string lights practical/emissive, glossy roughness rendah; bloom/AO/DOF/
fog/god-rays dari post engine kit). Karakter kit murni, VO/BGM/SFX
`mix.wav` lama, 1633 frame 1080x1920.

Cara jalanin: buka `Ngonten_v6_ThreeJS.ipynb` di Colab (File > Open
notebook > GitHub > `codevibe30-hub/ngonten-stickman-uji` >
`colab/Ngonten_v6_ThreeJS.ipynb`), Runtime GPU T4, jalanin Cell 1
(mount Drive + cek GPU), Cell 2 (clone + `render_v6_threejs.py`:
npm ci lokal, probe 3 still --gl=angle fallback swangle, render Remotion
per chunk 82 frame checkpoint Drive `MyDrive/ngonten-v6-threejs/chunks`,
kerja berat di `/content` lokal), Cell 3 (unduh
`ngonten-v6-threejs-hasil.zip`). Disconnect: jalanin lagi Cell 1+2,
chunk jadi dilewati.

Estimasi jujur: tergantung probe still. Remotion three.js 1080x1920
concurrency 2 di T4/swangle historis render GitHub ~82 frame/chunk
beberapa menit; total kasar 0,5-2 jam. Angka nyata diprint script
sesudah probe 3 still.

---
# Render v6 Blender di Google Colab

Pengganti render GitHub Actions yang antre. Background Blender 3D kampung
(`blender/build_scene.py`) + layer karakter kit Ngonten chroma magenta
(`src/videos/tiangchars/`), 1633 frame 1080x1920, VO/BGM/SFX `mix.wav` lama.

## Cara jalanin

1. Buka `Ngonten_v6_Blender.ipynb` di Google Colab (upload notebook ini,
   atau File > Open notebook > GitHub > `codevibe30-hub/ngonten-stickman-uji`).
2. Runtime > Change runtime type > **GPU (T4)**.
3. Jalanin **Cell 1** (mount Drive + cek GPU), lalu **Cell 2** (render),
   terakhir **Cell 3** (unduh `ngonten-v6-blender-hasil.zip`).

Script-nya `render_v6_colab.py`: clone repo, install Blender 4.0.2 resmi +
ffmpeg/xvfb, `npm ci`, probe still frame 1100 EEVEE lalu Cycles, pilih engine,
render per chunk 82 frame (resumable: chunk jadi di Drive
`MyDrive/ngonten-v6/chunks` dilewati; tarball+ekstrak Blender, clone,
node_modules, frame, komposit semua di `/content` lokal — ekstrak ke
Drive bikin runtime putus), komposit chromakey, gabung + audio, bikin
preview/contact sheet/crop/thumbnail, zip hasil.

Env opsional sebelum Cell 2: `ENGINE=eevee|cycles`, `CYCLES_SAMPLES=32`,
`CHUNK=82`, `LOCALDIR=...`, `CHECKPOINT=...`.

## Risiko jujur

- **EEVEE headless** butuh OpenGL; di Colab bisa jalan lewat xvfb tapi sering
  jatuh ke software rendering (llvmpipe) yang lambat (~15-30 dtk/frame =
  7-14 jam background saja). Kalau probe EEVEE cepat (GPU beneran kepakai),
  background bisa ~0,5-1,5 jam.
- **Cycles fallback** pakai GPU T4 (OptiX/CUDA), 32 sample + denoise,
  estimasi ~15-45 dtk/frame = 7-20 jam; bloom/SSR/GTAO khas EEVEE hilang,
  tapi refleksi glossy fisiknya lebih benar. Naikkan `CYCLES_SAMPLES`
  = lebih bersih, lebih lama.
- Colab gratis bisa disconnect di tengah; karena itu checkpoint chunk di Drive
  dan render resumable per chunk. Jangan tutup tab selama Cell 2 jalan.
