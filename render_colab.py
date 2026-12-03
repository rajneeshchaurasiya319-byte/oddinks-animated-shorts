#!/usr/bin/env python3
"""Colab one-command T4 GPU runner for OddInks animated-shorts-kit."""
import json
import os
import re
import shutil
import subprocess
import sys
import time

video = sys.argv[1] if len(sys.argv) > 1 else "02_ferrari_loan"
look = sys.argv[2] if len(sys.argv) > 2 else "full"
comp = sys.argv[3] if len(sys.argv) > 3 else "Video"


def run(cmd: str) -> int:
    print(f"+ {cmd}", flush=True)
    return subprocess.call(cmd, shell=True, stdin=subprocess.DEVNULL)


def must(cmd: str) -> None:
    rc = run(cmd)
    if rc != 0:
        raise SystemExit(f"Command failed ({rc}): {cmd}")


# 1. Ensure Node 22, pnpm, ffmpeg, and GPU/Vulkan/GL/Chrome libs
node_v = subprocess.getoutput("node -v") if shutil.which("node") else ""
if shutil.which("pnpm") is None or not node_v.startswith("v22."):
    must("curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null 2>&1")
    must("apt-get update -qq && apt-get install -y -qq nodejs && npm install -g pnpm@12.22.0")

if shutil.which("vulkaninfo") is None or not os.path.exists("/usr/lib/x86_64-linux-gnu/libvulkan.so.1"):
    rc = run(
        "apt-get update -qq && apt-get install -y -qq ffmpeg mesa-vulkan-drivers libvulkan1 vulkan-tools "
        "libgl1 libegl1 libgles2 libgl1-mesa-dri "
        "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 "
        "libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 "
        "libgbm1 libpango-1.0-0 libcairo2 libx11-xcb1 libxtst6 libxi6 libasound2t64"
    )
    if rc != 0:
        must(
            "apt-get update -qq && apt-get install -y -qq ffmpeg mesa-vulkan-drivers libvulkan1 "
            "libgl1 libegl1 libgles2 libgl1-mesa-dri "
            "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 "
            "libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 "
            "libgbm1 libpango-1.0-0 libcairo2 libx11-xcb1 libxtst6 libxi6 libasound2"
        )

# 2. Install JS dependencies + Remotion Chrome Headless Shell
must("pnpm install --frozen-lockfile")
must("pnpm exec remotion browser ensure")

# 3. Gates check
os.environ["VIDEO"] = video
os.environ["REMOTION_LOOK"] = look
must(f"pnpm exec tsx --tsconfig src/videos/{video}/tsconfig.json src/engine/check/gates.ts")

# 4. Bundle once
run("rm -rf build_colab")
must("pnpm exec remotion bundle src/index.ts --out-dir=build_colab")

# 5. Detect fastest working WebGL backend (T4 GPU EGL/Vulkan -> Swangle fallback)
has_gpu = run("nvidia-smi >/dev/null 2>&1") == 0
conc = str(max(1, min(os.cpu_count() or 2, 2)))

gpu_flags = {
    "no-sandbox": True,
    "disable-gpu-sandbox": True,
    "disable-dev-shm-usage": True,
    "ignore-gpu-blocklist": True,
    "enable-gpu": True,
}
angle_vulkan_flags = {**gpu_flags, "use-gl": "angle", "use-angle": "vulkan"}
swangle_flags = {"no-sandbox": True, "disable-gpu-sandbox": True, "disable-dev-shm-usage": True}

candidates = (
    [
        ("egl", gpu_flags, None),
        ("vulkan", gpu_flags, {"Vulkan": True}),
        ("angle", angle_vulkan_flags, {"Vulkan": True}),
        ("angle-egl", gpu_flags, None),
        ("swangle", swangle_flags, None),
    ]
    if has_gpu
    else [("swangle", swangle_flags, None)]
)

chosen = ("swangle", swangle_flags, None)
for gl_name, fl, ft in candidates:
    extra = f"--chromium-flags='{json.dumps(fl)}'"
    if ft:
        extra += f" --chromium-features='{json.dumps(ft)}'"
    t0 = time.time()
    print(f"Testing WebGL backend: --gl={gl_name} ...", flush=True)
    rc = run(
        f"pnpm exec remotion still build_colab Preview /tmp/gl_test.png "
        f"--frame=0 --scale=0.25 --gl={gl_name} {extra} --timeout=60000 >/tmp/gl_{gl_name}.log 2>&1"
    )
    if rc == 0:
        dt = time.time() - t0
        chosen = (gl_name, fl, ft)
        print(f"Selected working backend: --gl={gl_name} (frame 0 test in {dt:.1f}s)", flush=True)
        break
    print(f"  --gl={gl_name} failed:", subprocess.getoutput(f"tail -n 5 /tmp/gl_{gl_name}.log"))

gl_name, fl, ft = chosen
extra = f"--chromium-flags='{json.dumps(fl)}'"
if ft:
    extra += f" --chromium-features='{json.dumps(ft)}'"

# 6. Render muted video then mux voice cleanly with faststart
os.makedirs("out", exist_ok=True)
raw_mp4 = f"out/{video}_{look}_{comp}_raw.mp4"
out_mp4 = f"out/{video}_{look}_{comp}.mp4"
must(
    f"pnpm exec remotion render build_colab {comp} {raw_mp4} "
    f"--codec=h264 --crf=16 --pixel-format=yuv420p --muted "
    f"--gl={gl_name} {extra} --concurrency={conc} --timeout=240000"
)

set_tsx = open(f"src/videos/{video}/set.tsx").read()
m = re.search(r"voice:\s*'([^']+)'", set_tsx)
voice_rel = m.group(1) if m else ""
voice_path = os.path.join("public", voice_rel) if voice_rel else ""

if voice_path and os.path.exists(voice_path):
    must(
        f'ffmpeg -y -i "{raw_mp4}" -i "{voice_path}" '
        f'-c:v copy -c:a aac -b:a 192k -movflags +faststart "{out_mp4}"'
    )
    os.remove(raw_mp4)
else:
    must(f'ffmpeg -y -i "{raw_mp4}" -c:v copy -movflags +faststart "{out_mp4}"')
    os.remove(raw_mp4)

print(f"Done: {out_mp4}", flush=True)
