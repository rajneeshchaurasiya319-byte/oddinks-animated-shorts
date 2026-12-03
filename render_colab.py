#!/usr/bin/env python3
"""Colab one-command runner for OddInks animated-shorts-kit."""
import os
import shutil
import subprocess
import sys

video = sys.argv[1] if len(sys.argv) > 1 else "02_ferrari_loan"
look = sys.argv[2] if len(sys.argv) > 2 else "full"
comp = sys.argv[3] if len(sys.argv) > 3 else "Video"


def run(cmd: str) -> int:
    print(f"+ {cmd}", flush=True)
    return subprocess.call(cmd, shell=True)


def must(cmd: str) -> None:
    rc = run(cmd)
    if rc != 0:
        raise SystemExit(f"Command failed ({rc}): {cmd}")


# 1. Ensure Node 22, pnpm, ffmpeg, and Chrome/GL libs
node_v = subprocess.getoutput("node -v") if shutil.which("node") else ""
if shutil.which("pnpm") is None or not node_v.startswith("v22."):
    must("curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null 2>&1")
    rc = run(
        "apt-get update -qq && apt-get install -y -qq nodejs ffmpeg "
        "libgl1 libegl1 libgles2 libgl1-mesa-dri "
        "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 "
        "libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 "
        "libgbm1 libpango-1.0-0 libcairo2 libx11-xcb1 libxtst6 libxi6 libasound2t64"
    )
    if rc != 0:
        must(
            "apt-get update -qq && apt-get install -y -qq nodejs ffmpeg "
            "libgl1 libegl1 libgles2 libgl1-mesa-dri "
            "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 "
            "libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 "
            "libgbm1 libpango-1.0-0 libcairo2 libx11-xcb1 libxtst6 libxi6 libasound2"
        )
    must("npm install -g pnpm@12.22.0")

# 2. Install JS dependencies + Remotion Chrome Headless Shell
must("pnpm install --frozen-lockfile")
must("pnpm exec remotion browser ensure")

# 3. Gates check
os.environ["VIDEO"] = video
os.environ["REMOTION_LOOK"] = look
must(f"pnpm exec tsx --tsconfig src/videos/{video}/tsconfig.json src/engine/check/gates.ts")

# 4. Bundle once, then pick fastest working WebGL backend
run("rm -rf build_colab")
must("pnpm exec remotion bundle src/index.ts --out-dir=build_colab")

has_gpu = run("nvidia-smi >/dev/null 2>&1") == 0
conc = str(max(1, min(os.cpu_count() or 2, 2)))
candidates = ["angle-egl", "egl", "angle", "swangle"] if has_gpu else ["swangle"]

gl_flag = "--gl=swangle"
for cand in candidates:
    print(f"Testing WebGL backend: --gl={cand} ...", flush=True)
    rc = run(
        f"pnpm exec remotion still build_colab Preview /tmp/gl_test.png "
        f"--frame=0 --gl={cand} --timeout=90000 >/tmp/gl_{cand}.log 2>&1"
    )
    if rc == 0:
        gl_flag = f"--gl={cand}"
        print(f"Selected working backend: {gl_flag}", flush=True)
        break
    print(f"  --gl={cand} failed:", subprocess.getoutput(f"tail -n 5 /tmp/gl_{cand}.log"))

# 5. Render final MP4
os.makedirs("out", exist_ok=True)
out_mp4 = f"out/{video}_{look}_{comp}.mp4"
must(
    f"pnpm exec remotion render build_colab {comp} {out_mp4} "
    f"--codec=h264 {gl_flag} --concurrency={conc} --timeout=120000"
)
print(f"Done: {out_mp4}", flush=True)
