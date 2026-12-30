#!/usr/bin/env python3
"""
Render v6 Blender "Tiang Besi di Atap Lumbung" (kit Ngonten AI Stickman Studio)
di Google Colab, satu jalan, resumable.

Jalankan DI COLAB saja (jangan di VM):
    python3 colab/render_v6_colab.py

Alur:
  1. clone/pull repo publik codevibe30-hub/ngonten-stickman-uji
  2. install Blender 4.0.2 + ffmpeg + xvfb + deps Chrome (apt), npm ci
  3. deteksi GPU (nvidia-smi), probe 1 still EEVEE -> fallback Cycles GPU/CPU
  4. render background Blender 1633 frame 1080x1920 per chunk 82 frame
     (chunk jadi disalin ke Drive MyDrive/ngonten-v6/chunks -> resumable
      antar sesi Colab; chunk yang sudah ada di Drive dilewati)

PENTING (pelajaran 30 Des 2026): kerja berat SEMUA di /content lokal --
tarball+ekstrak Blender, clone repo, node_modules, frame PNG, char,
komposit, final, zip. Ekstrak Blender ke Drive bikin runtime Colab putus.
Drive HANYA checkpoint chunk hasil + zip final.
  5. render layer karakter kit (Remotion, chroma magenta) per chunk
  6. komposit chromakey ffmpeg per chunk, gabung + mix.wav lama
  7. final + preview 720p + contact sheet + crop background + thumbnail,
     semua dizip: ngonten-v6-blender-hasil.zip

Env opsional:
  LOCALDIR=/content/...       folder kerja berat lokal
                              (default /content/ngonten-v6-local)
  CHECKPOINT=/content/drive/MyDrive/ngonten-v6
                              folder checkpoint Drive (chunk + zip saja);
                              WORKDIR lama tetap diterima sebagai CHECKPOINT
  ENGINE=auto|eevee|cycles    default auto (probe)
  CYCLES_SAMPLES=32           sample Cycles fallback
  CHUNK=82                    frame per chunk
"""
import os, shutil, subprocess, sys, time, zipfile
from pathlib import Path

REPO = "https://github.com/codevibe30-hub/ngonten-stickman-uji.git"
TOTAL = 1633            # frame, 30fps, 54,85 dtk
CHUNK = int(os.environ.get("CHUNK", "82"))
BLENDER_VER = "4.0.2"
BLENDER_URL = f"https://download.blender.org/release/Blender4.0/blender-{BLENDER_VER}-linux-x64.tar.xz"

def log(*a):
    print(f"[{time.strftime('%H:%M:%S')}]", *a, flush=True)

def run(cmd, cwd=None, env=None, timeout=None, check=True):
    log("$", " ".join(str(c) for c in cmd))
    r = subprocess.run([str(c) for c in cmd], cwd=cwd, env=env, timeout=timeout)
    if check and r.returncode != 0:
        raise SystemExit(f"GAGAL (exit {r.returncode}): {' '.join(str(c) for c in cmd)}")
    return r.returncode

def localdir() -> Path:
    return Path(os.environ.get("LOCALDIR", "/content/ngonten-v6-local"))

def checkpointdir(local: Path) -> Path:
    if os.environ.get("CHECKPOINT"):
        return Path(os.environ["CHECKPOINT"])
    if os.environ.get("WORKDIR"):            # kompat lama = checkpoint
        return Path(os.environ["WORKDIR"])
    drive = Path("/content/drive/MyDrive")
    if drive.is_dir():
        return drive / "ngonten-v6"          # checkpoint resumable antar sesi
    log("PERINGATAN: Drive tidak ter-mount, checkpoint di lokal "
        "(tidak resumable antar sesi Colab).")
    return local / "checkpoint"

def copy_checkpoint(src: Path, dst: Path):
    """Salin file jadi ke Drive atomik (.part lalu rename)."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    part = dst.with_suffix(dst.suffix + ".part")
    shutil.copyfile(src, part)
    part.replace(dst)
    log(f"checkpoint -> {dst} ({dst.stat().st_size/1e6:.1f} MB)")

def setup(wd: Path) -> Path:
    """wd = folder LOKAL /content. Jangan arahkan ke Drive."""
    wd.mkdir(parents=True, exist_ok=True)
    repo = wd / "repo"
    if (repo / ".git").is_dir():
        run(["git", "-C", repo, "pull", "--ff-only"], check=False)
    else:
        run(["git", "clone", "--depth", "1", REPO, repo])
    # Blender resmi 4.0.2 (apt Colab versinya tidak menentu)
    blender = wd / f"blender-{BLENDER_VER}-linux-x64" / "blender"
    if not blender.exists():
        tar = wd / "blender.tar.xz"
        if not tar.exists():
            run(["wget", "-q", "-O", tar, BLENDER_URL])
        run(["tar", "-xf", tar, "-C", wd])
    run([blender, "--version"])
    # ffmpeg + xvfb (EEVEE headless butuh display/OpenGL) + deps Chrome Remotion
    if not (shutil.which("ffmpeg") and shutil.which("xvfb-run")):
        run(["apt-get", "update", "-qq"])
        run(["apt-get", "install", "-y", "-qq", "ffmpeg", "xvfb", "libnss3",
             "libatk1.0-0", "libatk-bridge2.0-0", "libcups2", "libdrm2",
             "libxkbcommon0", "libxcomposite1", "libxdamage1", "libxfixes3",
             "libxrandr2", "libgbm1", "libasound2", "libpango-1.0-0",
             "libcairo2", "libegl1", "libgl1"])
    if not (repo / "node_modules").is_dir():
        run(["npm", "ci", "--no-audit", "--no-fund"], cwd=repo)
    return repo

def gpu_info():
    if shutil.which("nvidia-smi"):
        r = subprocess.run(["nvidia-smi", "--query-gpu=name,memory.total",
                            "--format=csv,noheader"], capture_output=True, text=True)
        log("GPU:", r.stdout.strip() or "tidak terbaca")
        return bool(r.stdout.strip())
    log("GPU: nvidia-smi tidak ada -> runtime CPU")
    return False

def blender_cmd(blender, repo, extra):
    return ["xvfb-run", "-a", str(blender), "-b", "--python",
            str(repo / "blender/build_scene.py"), "--"] + extra

def probe_engine(blender, repo, wd) -> str:
    """Probe still frame 1100 (sambaran petir). EEVEE dulu, gagal/lambat -> Cycles."""
    want = os.environ.get("ENGINE", "auto").lower()
    if want in ("eevee", "cycles"):
        log("ENGINE dipaksa:", want)
        return want
    samples = os.environ.get("CYCLES_SAMPLES", "32")
    results = {}
    for engine in ("eevee", "cycles"):
        out = wd / f"probe-{engine}/frame_"
        out.parent.mkdir(parents=True, exist_ok=True)
        png = Path(f"{out}1100.png")
        if png.exists():
            png.unlink()
        t0 = time.time()
        try:
            rc = run(blender_cmd(blender, repo,
                     ["--still", "1100", "--out", str(out), "--engine", engine,
                      "--cycles-samples", samples]),
                     cwd=repo, timeout=900, check=False)
        except subprocess.TimeoutExpired:
            rc = -1
        dt = time.time() - t0
        ok = rc == 0 and png.exists() and png.stat().st_size > 50_000
        results[engine] = dt if ok else None
        log(f"PROBE {engine}: {'OK' if ok else 'GAGAL'} {dt:.0f}s/still "
            f"-> estimasi background {dt*TOTAL/3600:.1f} jam" if ok else
            f"PROBE {engine}: GAGAL sesudah {dt:.0f}s")
        if engine == "eevee" and ok and dt <= 20:
            break                      # EEVEE cepat, tidak usah probe Cycles
    ok = {k: v for k, v in results.items() if v}
    if not ok:
        raise SystemExit("EEVEE dan Cycles dua-duanya gagal render still. "
                         "Cek log di atas; coba runtime GPU Colab.")
    # EEVEE look-nya yang didesain (bloom/SSR/GTAO); pilih Cycles hanya
    # bila jelas jauh lebih cepat.
    if "eevee" in ok and ("cycles" not in ok or ok["eevee"] <= ok["cycles"] * 1.5):
        engine = "eevee"
    else:
        engine = "cycles"
    log(f"ENGINE terpilih: {engine} (~{ok[engine]:.0f}s/frame, "
        f"background ~{ok[engine]*TOTAL/3600:.1f} jam). "
        "Kalau estimasi >10 jam, pertimbangkan runtime GPU / Colab Pro, "
        "atau biarkan jalan resumable dari Drive.")
    return engine

def main():
    if not Path("/content").is_dir() and not os.environ.get("ALLOW_LOCAL"):
        raise SystemExit("Script ini buat Google Colab. Di VM jangan render.")
    wd = localdir()
    ck = checkpointdir(wd)
    log("Folder kerja LOKAL:", wd)
    log("Folder checkpoint Drive:", ck)
    has_gpu = gpu_info()
    repo = setup(wd)
    blender = wd / f"blender-{BLENDER_VER}-linux-x64" / "blender"
    engine = probe_engine(blender, repo, wd)
    samples = os.environ.get("CYCLES_SAMPLES", "32")

    bg, chunks = wd / "bg", wd / "chunks"        # lokal, berat
    ck_chunks = ck / "chunks"                    # Drive, checkpoint saja
    bg.mkdir(exist_ok=True); chunks.mkdir(exist_ok=True)
    ck_chunks.mkdir(parents=True, exist_ok=True)
    env = dict(os.environ, VIDEO="tiangchars")
    n_chunks = (TOTAL + CHUNK - 1) // CHUNK
    for i in range(n_chunks):
        s, e = i * CHUNK, min((i + 1) * CHUNK, TOTAL) - 1   # 0-based inklusif
        chunk = chunks / f"chunk-{i}.mp4"
        ck_chunk = ck_chunks / f"chunk-{i}.mp4"
        if ck_chunk.exists() and ck_chunk.stat().st_size > 100_000:
            log(f"chunk {i+1}/{n_chunks} frame {s}-{e}: sudah ada di Drive, skip")
            continue
        log(f"chunk {i+1}/{n_chunks} frame {s}-{e} (Blender {s+1}-{e+1}) engine={engine}")
        missing = [f for f in range(s + 1, e + 2)
                   if not (bg / f"frame_{f:04d}.png").exists()]
        if missing:
            # render rentang penuh chunk; frame lama ditimpa identik,
            # resumable di level chunk (chunk jadi = tidak diulang)
            run(blender_cmd(blender, repo,
                ["--start", s + 1, "--end", e + 1, "--out", str(bg / "frame_"),
                 "--engine", engine, "--cycles-samples", samples]), cwd=repo)
        got = sum(1 for f in range(s + 1, e + 2) if (bg / f"frame_{f:04d}.png").exists())
        if got != e - s + 1:
            raise SystemExit(f"chunk {i}: frame background {got}/{e-s+1}, berhenti.")
        char = chunks / f"char-{i}.mp4"
        if not char.exists():
            run(["npx", "remotion", "render", "src/index.ts", "Video", str(char),
                 f"--frames={s}-{e}", "--gl=swangle", "--timeout=180000",
                 "--concurrency=2"], cwd=repo, env=env)
        run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
             "-framerate", "30", "-start_number", s + 1,
             "-i", str(bg / "frame_%04d.png"), "-i", str(char),
             "-filter_complex",
             "[1:v]chromakey=0xFF00FF:0.16:0.06[fg];[0:v][fg]overlay=0:0,format=yuv420p[v]",
             "-map", "[v]", "-r", "30", "-c:v", "libx264", "-crf", "16",
             "-preset", "medium", str(chunk)])
        copy_checkpoint(chunk, ck_chunk)
        # frame PNG chunk ini tidak dibutuhkan lagi; hemat disk lokal
        for f in range(s + 1, e + 2):
            (bg / f"frame_{f:04d}.png").unlink(missing_ok=True)
        log(f"chunk {i+1}/{n_chunks} beres: {chunk.name}")

    out = wd / "hasil"; out.mkdir(exist_ok=True)
    final = out / "tiang-besi-blender-v6-ngonten-stickman.mp4"
    lst = wd / "list.txt"
    lst.write_text("".join(f"file '{ck_chunks}/chunk-{i}.mp4'\n" for i in range(n_chunks)))
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-f", "concat", "-safe", "0", "-i", lst,
         "-i", repo / "public/tiangbesi/mix.wav",
         "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-shortest", final])
    run(["ffprobe", "-v", "error", "-show_entries",
         "stream=width,height,r_frame_rate,codec_name,nb_frames",
         "-show_entries", "format=duration,size",
         "-of", "default=noprint_wrappers=1", final])
    preview = out / "tiang-besi-blender-v6-ngonten-stickman-preview.mp4"
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", final,
         "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "28",
         "-preset", "medium", "-movflags", "+faststart", "-c:a", "aac",
         "-b:a", "128k", preview])
    # contact sheet 8 panel + crop full-res frame sambaran + thumbnail
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", final,
         "-vf", "select='not(mod(n\\,204))',scale=270:480,tile=4x2",
         "-frames:v", "1", out / "contact-sheet-tiang-blender-v6.jpg"])
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-ss", "36.63", "-i", final, "-frames:v", "1",
         "-vf", "crop=1080:1080:0:420", out / "qa-background-blender-v6.jpg"])
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-ss", "36.63", "-i", final, "-frames:v", "1",
         "-vf", "drawtext=text='DIEJEK SEKAMPUNG!':fontsize=92:fontcolor=yellow:"
                "borderw=6:bordercolor=black:x=(w-text_w)/2:y=120",
         out / "thumbnail-tiang-v6.jpg"])
    zip_path = wd / "ngonten-v6-blender-hasil.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(out.iterdir()):
            z.write(f, f.name)
    copy_checkpoint(zip_path, ck / zip_path.name)
    log("SELESAI. Zip hasil lokal:", zip_path, f"({zip_path.stat().st_size/1e6:.0f} MB)")
    log("Zip juga di Drive:", ck / zip_path.name)
    log("Unduh zip itu dari panel Files Colab / cell unduh di notebook.")

if __name__ == "__main__":
    main()
