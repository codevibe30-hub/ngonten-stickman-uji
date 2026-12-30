#!/usr/bin/env python3
"""
Render v6 three.js "Tiang Besi di Atap Lumbung" (kit Ngonten AI Stickman Studio)
di Google Colab, satu jalan, resumable.

Perintah Baginda Raja 30 Des 2026 "ganti pake three js": background Blender
diganti three.js (engine kit Ngonten sendiri: three.js + R3F + Remotion,
scene src/videos/tiangthreejs = v5 ditingkatkan resep background permanen
10 efek @ekoprwnt + 12 istilah @_bye.u_ + 9 istilah @barengrozi.ai +
glossy super mengkilat). Karakter kit murni, naskah+VO Puck sama,
1633 frame 1080x1920, kamera 2x, BGM+SFX+karaoke dari mix.wav lama.

Jalankan DI COLAB saja (jangan di VM):
    python3 colab/render_v6_threejs.py

Alur:
  1. clone/pull repo publik codevibe30-hub/ngonten-stickman-uji (lokal)
  2. ffmpeg + deps Chrome Remotion (apt), npm ci (lokal)
  3. probe 3 still (frame 59/1100/1449) LANGSUNG --gl=swangle
     (--gl=angle di Colab gagal "Error creating WebGL context" lalu runtime
     disconnect 30 Des 2026, jadi angle di-skip total); print estimasi jam
  4. render Remotion per chunk 82 frame, chunk jadi disalin ke Drive
     MyDrive/ngonten-v6-threejs/chunks (resumable antar sesi; chunk yang
     sudah ada di Drive dilewati)
  5. gabung chunk + public/tiangbesi/mix.wav -> final + preview 720p +
     contact sheet + crop background + thumbnail, zip
     ngonten-v6-threejs-hasil.zip

PENTING (pelajaran 30 Des 2026): kerja berat SEMUA di /content lokal.
Drive HANYA checkpoint chunk hasil + zip final.

Env opsional:
  LOCALDIR=/content/...   folder kerja berat lokal
                          (default /content/ngonten-v6-threejs-local)
  CHECKPOINT=/content/drive/MyDrive/ngonten-v6-threejs
  GL diabaikan: selalu swangle (angle bikin runtime Colab disconnect)
  CHUNK=82                frame per chunk
  CONCURRENCY=2
"""
import os, shutil, subprocess, sys, time, zipfile
from pathlib import Path

REPO = "https://github.com/codevibe30-hub/ngonten-stickman-uji.git"
TOTAL = 1633            # frame, 30fps, 54,85 dtk
CHUNK = int(os.environ.get("CHUNK", "82"))
VIDEO = "tiangthreejs"

def log(*a):
    print(f"[{time.strftime('%H:%M:%S')}]", *a, flush=True)

def run(cmd, cwd=None, env=None, timeout=None, check=True):
    log("$", " ".join(str(c) for c in cmd))
    r = subprocess.run([str(c) for c in cmd], cwd=cwd, env=env, timeout=timeout)
    if check and r.returncode != 0:
        raise SystemExit(f"GAGAL (exit {r.returncode}): {' '.join(str(c) for c in cmd)}")
    return r.returncode

def localdir() -> Path:
    return Path(os.environ.get("LOCALDIR", "/content/ngonten-v6-threejs-local"))

def checkpointdir(local: Path) -> Path:
    if os.environ.get("CHECKPOINT"):
        return Path(os.environ["CHECKPOINT"])
    drive = Path("/content/drive/MyDrive")
    if drive.is_dir():
        return drive / "ngonten-v6-threejs"
    log("PERINGATAN: Drive tidak ter-mount, checkpoint di lokal "
        "(tidak resumable antar sesi Colab).")
    return local / "checkpoint"

def copy_checkpoint(src: Path, dst: Path):
    dst.parent.mkdir(parents=True, exist_ok=True)
    part = dst.with_suffix(dst.suffix + ".part")
    shutil.copyfile(src, part)
    part.replace(dst)
    log(f"checkpoint -> {dst} ({dst.stat().st_size/1e6:.1f} MB)")

def setup(wd: Path) -> Path:
    wd.mkdir(parents=True, exist_ok=True)
    repo = wd / "repo"
    if (repo / ".git").is_dir():
        run(["git", "-C", repo, "pull", "--ff-only"], check=False)
    else:
        run(["git", "clone", "--depth", "1", REPO, repo])
    if not shutil.which("ffmpeg"):
        run(["apt-get", "update", "-qq"])
        run(["apt-get", "install", "-y", "-qq", "ffmpeg", "libnss3",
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
    log("GPU: nvidia-smi tidak ada -> runtime CPU, pakai swangle")
    return False

def probe_gl(repo: Path, wd: Path, env, has_gpu: bool) -> str:
    """Probe 3 still swangle saja. Angle di-skip total: di Colab gagal
    "Error creating WebGL context" lalu runtime disconnect (30 Des 2026).
    Error probe dicetak jelas (tail log) lalu berhenti rapi, bukan diam."""
    gl = "swangle"
    log("GL: swangle langsung (angle di-skip total, bikin Colab disconnect)")
    ok, t0, last = True, time.time(), ""
    for f in (59, 1100, 1449):
        out = wd / f"probe-{gl}-{f}.png"
        if out.exists():
            out.unlink()
        cmd = ["npx", "remotion", "still", "src/index.ts", "Video",
               str(out), f"--frame={f}", f"--gl={gl}", "--timeout=180000"]
        log("$", " ".join(cmd))
        try:
            r = subprocess.run(cmd, cwd=repo, env=env, timeout=600,
                               capture_output=True, text=True)
            rc, last = r.returncode, (r.stdout or "") + (r.stderr or "")
        except subprocess.TimeoutExpired as ex:
            rc = -1
            last = ((ex.stdout or b"").decode(errors="replace") if isinstance(ex.stdout, bytes) else (ex.stdout or "")) + \
                   ((ex.stderr or b"").decode(errors="replace") if isinstance(ex.stderr, bytes) else (ex.stderr or ""))
        if rc != 0 or not out.exists() or out.stat().st_size < 50_000:
            ok = False
            log(f"PROBE GAGAL frame {f} exit={rc} file={'ada' if out.exists() else 'tidak ada'}")
            log("--- tail log probe (40 baris terakhir) ---")
            print("\n".join(last.strip().splitlines()[-40:]) or "(log kosong)", flush=True)
            log("--- akhir tail log ---")
            break
        log(f"PROBE frame {f} OK ({out.stat().st_size/1e3:.0f} KB, {time.time()-t0:.0f}s jalan)")
    dt = time.time() - t0
    if not ok:
        raise SystemExit(
            "PROBE SWANGLE GAGAL, render penuh TIDAK dimulai. Sesi Colab "
            "tetap hidup, chunk Drive aman. Cek tail log probe di atas, "
            "perbaiki penyebabnya, lalu jalankan lagi Cell 2 (chunk jadi "
            "dilewati). Jangan ganti ke --gl=angle.")
    log(f"PROBE gl={gl}: OK 3 still {dt:.0f}s (~{dt/3:.1f}s/frame still)")
    log(f"GL terpilih: {gl}. Estimasi kasar render penuh "
        f"{dt/3*TOTAL/3600:.1f} jam di 1 proses; concurrency "
        f"{os.environ.get('CONCURRENCY', '2')} memangkasnya.")
    return gl

def main():
    if not Path("/content").is_dir() and not os.environ.get("ALLOW_LOCAL"):
        raise SystemExit("Script ini buat Google Colab. Di VM jangan render.")
    wd = localdir()
    ck = checkpointdir(wd)
    log("Folder kerja LOKAL:", wd)
    log("Folder checkpoint Drive:", ck)
    has_gpu = gpu_info()
    repo = setup(wd)
    env = dict(os.environ, VIDEO=VIDEO)
    gl = probe_gl(repo, wd, env, has_gpu)
    conc = os.environ.get("CONCURRENCY", "2")

    chunks, ck_chunks = wd / "chunks", ck / "chunks"
    chunks.mkdir(exist_ok=True); ck_chunks.mkdir(parents=True, exist_ok=True)
    n_chunks = (TOTAL + CHUNK - 1) // CHUNK
    for i in range(n_chunks):
        s, e = i * CHUNK, min((i + 1) * CHUNK, TOTAL) - 1
        chunk, ck_chunk = chunks / f"chunk-{i}.mp4", ck_chunks / f"chunk-{i}.mp4"
        if ck_chunk.exists() and ck_chunk.stat().st_size > 100_000:
            log(f"chunk {i+1}/{n_chunks} frame {s}-{e}: sudah ada di Drive, skip")
            continue
        log(f"chunk {i+1}/{n_chunks} frame {s}-{e} gl={gl} concurrency={conc}")
        t0 = time.time()
        run(["npx", "remotion", "render", "src/index.ts", "Video", str(chunk),
             f"--frames={s}-{e}", f"--gl={gl}", "--timeout=180000",
             f"--concurrency={conc}"], cwd=repo, env=env)
        if not chunk.exists() or chunk.stat().st_size < 100_000:
            raise SystemExit(f"chunk {i} hasil render tidak ada/kecil, berhenti.")
        copy_checkpoint(chunk, ck_chunk)
        log(f"chunk {i+1}/{n_chunks} beres {time.time()-t0:.0f}s: {chunk.name}")

    out = wd / "hasil"; out.mkdir(exist_ok=True)
    final = out / "tiang-besi-threejs-v6-ngonten-stickman.mp4"
    lst = wd / "list.txt"
    lst.write_text("".join(f"file '{ck_chunks}/chunk-{i}.mp4'\n"
                           for i in range(n_chunks)))
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-f", "concat", "-safe", "0", "-i", lst,
         "-i", repo / "public/tiangbesi/mix.wav",
         "-map", "0:v", "-map", "1:a", "-c:v", "copy",
         "-c:a", "aac", "-b:a", "192k", "-shortest", final])
    run(["ffprobe", "-v", "error", "-show_entries",
         "stream=width,height,r_frame_rate,codec_name,nb_frames",
         "-show_entries", "format=duration,size",
         "-of", "default=noprint_wrappers=1", final])
    preview = out / "tiang-besi-threejs-v6-ngonten-stickman-preview.mp4"
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", final,
         "-vf", "scale=720:1280", "-c:v", "libx264", "-crf", "28",
         "-preset", "medium", "-movflags", "+faststart", "-c:a", "aac",
         "-b:a", "128k", preview])
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", final,
         "-vf", "select='not(mod(n\\,204))',scale=270:480,tile=4x2",
         "-frames:v", "1", out / "contact-sheet-tiang-threejs-v6.jpg"])
    # crop full-res background frame sambaran petir (~36,63 dtk)
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-ss", "36.63", "-i", final, "-frames:v", "1",
         "-vf", "crop=1080:1080:0:420", out / "qa-background-threejs-v6.jpg"])
    # 3 still probe ikut dizip buat QA background sebelum/sesudah
    for f in (59, 1100, 1449):
        for gl_name in ("swangle",):
            p = wd / f"probe-{gl_name}-{f}.png"
            if p.exists():
                shutil.copyfile(p, out / f"still-probe-{f}.png")
                break
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
         "-ss", "36.63", "-i", final, "-frames:v", "1",
         "-vf", "drawtext=text='DIEJEK SEKAMPUNG!':fontsize=92:fontcolor=yellow:"
                "borderw=6:bordercolor=black:x=(w-text_w)/2:y=120",
         out / "thumbnail-tiang-v6.jpg"])
    zip_path = wd / "ngonten-v6-threejs-hasil.zip"
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(out.iterdir()):
            z.write(f, f.name)
    copy_checkpoint(zip_path, ck / zip_path.name)
    log("SELESAI. Zip hasil lokal:", zip_path, f"({zip_path.stat().st_size/1e6:.0f} MB)")
    log("Zip juga di Drive:", ck / zip_path.name)

if __name__ == "__main__":
    main()
