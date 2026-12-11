from pathlib import Path
import glob
import os
import subprocess
import modal

APP_NAME = "hanli-xiaoyan-cloud-render"
PROJECT_DIR = Path(__file__).resolve().parent

APT_PACKAGES = ["ffmpeg", "fonts-noto-cjk", "fonts-noto-color-emoji"]
PIP_PACKAGES = ["playwright", "numpy", "pillow"]
RENDER_CMD = "python render.py check && python render.py full --n 6"
OUTPUT_GLOBS = ["out/*.mp4"]
GPU_TYPE = None  # 2D Canvas + libx264 runs fastest with multi-vCPU parallelism

IGNORE_PATTERNS = [
    ".git",
    ".git/**",
    ".github",
    ".github/**",
    "node_modules",
    "node_modules/**",
    "build",
    "build/**",
    "out",
    "out/**",
    "out-cloud",
    "out-cloud/**",
    "ref",
    "ref/**",
    "style",
    "style/**",
    "__pycache__",
    "__pycache__/**",
    "*.pyc",
    "*.mp4",
    "*.mov",
    "*.webm",
]

image = (
    modal.Image.debian_slim(python_version="3.11")
    .apt_install(*APT_PACKAGES)
    .pip_install(*PIP_PACKAGES)
    .run_commands("playwright install chromium --with-deps")
    .add_local_dir(str(PROJECT_DIR), remote_path="/workspace", ignore=IGNORE_PATTERNS)
)

app = modal.App(APP_NAME)


@app.function(image=image, gpu=GPU_TYPE, cpu=8.0, memory=16384, timeout=3600)
def render_on_modal(cmd: str = RENDER_CMD) -> tuple[str, bytes]:
    workdir = "/workspace"
    print(f">>> Running on Modal (8 vCPU): {cmd}", flush=True)
    subprocess.run(cmd, shell=True, cwd=workdir, check=True)

    matches: list[Path] = []
    for pattern in OUTPUT_GLOBS:
        for hit in glob.glob(os.path.join(workdir, pattern), recursive=True):
            p = Path(hit)
            if p.is_file():
                matches.append(p)

    if not matches:
        raise FileNotFoundError(f"No rendered video matched {OUTPUT_GLOBS}")

    newest = max(matches, key=lambda p: p.stat().st_mtime)
    print(f">>> Returning rendered file: {newest} ({newest.stat().st_size} bytes)", flush=True)
    return newest.name, newest.read_bytes()


@app.local_entrypoint()
def main(cmd: str = RENDER_CMD, out_dir: str = "out-cloud"):
    filename, data = render_on_modal.remote(cmd=cmd)
    dest_dir = PROJECT_DIR / out_dir
    dest_dir.mkdir(parents=True, exist_ok=True)
    dest_path = dest_dir / filename
    dest_path.write_bytes(data)
    print(f"Saved cloud render to: {dest_path}", flush=True)
