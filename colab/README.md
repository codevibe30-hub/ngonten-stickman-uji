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
