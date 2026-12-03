#!/usr/bin/env python3
"""Colab one-command T4 GPU runner for OddInks animated-shorts-kit."""
import glob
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

# Ensure Colab NVIDIA libs and ICDs are prioritized (NEVER let Mesa Lavapipe hijack Vulkan on CPU!)
if os.path.isdir("/usr/lib64-nvidia"):
    cur_ld = os.environ.get("LD_LIBRARY_PATH", "")
    if "/usr/lib64-nvidia" not in cur_ld:
        os.environ["LD_LIBRARY_PATH"] = f"/usr/lib64-nvidia:{cur_ld}".strip(":")

nvidia_icds = [
    p for p in (
        glob.glob("/usr/share/vulkan/icd.d/*nvidia*.json")
        + glob.glob("/etc/vulkan/icd.d/*nvidia*.json")
    ) if os.path.isfile(p)
]
if nvidia_icds:
    os.environ["VK_ICD_FILENAMES"] = ":".join(nvidia_icds)
    os.environ["VK_DRIVER_FILES"] = ":".join(nvidia_icds)

nvidia_egls = [
    p for p in (
        glob.glob("/usr/share/glvnd/egl_vendor.d/*nvidia*.json")
        + glob.glob("/etc/glvnd/egl_vendor.d/*nvidia*.json")
    ) if os.path.isfile(p)
]
if nvidia_egls:
    os.environ["__EGL_VENDOR_LIBRARY_FILENAMES"] = ":".join(nvidia_egls)

print("NVIDIA Vulkan ICDs:", nvidia_icds, flush=True)
print("NVIDIA EGL ICDs:", nvidia_egls, flush=True)


def run(cmd: str) -> int:
    print(f"+ {cmd}", flush=True)
    return subprocess.call(cmd, shell=True, stdin=subprocess.DEVNULL)


def must(cmd: str) -> None:
    rc = run(cmd)
    if rc != 0:
        raise SystemExit(f"Command failed ({rc}): {cmd}")


# 1. Remove Mesa Lavapipe if previously installed, ensure Node 22, pnpm, ffmpeg, xvfb, and Chrome libs
if subprocess.call("dpkg -s mesa-vulkan-drivers >/dev/null 2>&1", shell=True) == 0:
    run("apt-get remove -y -qq mesa-vulkan-drivers >/dev/null 2>&1")

node_v = subprocess.getoutput("node -v") if shutil.which("node") else ""
if shutil.which("pnpm") is None or not node_v.startswith("v22."):
    must("curl -fsSL https://deb.nodesource.com/setup_22.x | bash - >/dev/null 2>&1")
    must("apt-get update -qq && apt-get install -y -qq nodejs && npm install -g pnpm@12.22.0")

if shutil.which("xvfb-run") is None or not os.path.exists("/usr/lib/x86_64-linux-gnu/libvulkan.so.1"):
    rc = run(
        "apt-get update -qq && apt-get install -y -qq ffmpeg xvfb libvulkan1 "
        "libgl1 libegl1 libgles2 "
        "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 "
        "libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 "
        "libgbm1 libpango-1.0-0 libcairo2 libx11-xcb1 libxtst6 libxi6 libasound2t64"
    )
    if rc != 0:
        must(
            "apt-get update -qq && apt-get install -y -qq ffmpeg xvfb libvulkan1 "
            "libgl1 libegl1 libgles2 "
            "libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 "
            "libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 "
            "libgbm1 libpango-1.0-0 libcairo2 libx11-xcb1 libxtst6 libxi6 libasound2"
        )

# 2. Install JS dependencies + Remotion Chrome
must("pnpm install --frozen-lockfile")
must("pnpm exec remotion browser ensure")

# 3. Gates check
os.environ["VIDEO"] = video
os.environ["REMOTION_LOOK"] = look
must(f"pnpm exec tsx --tsconfig src/videos/{video}/tsconfig.json src/engine/check/gates.ts")

# 4. Bundle once
run("rm -rf build_colab")
must("pnpm exec remotion bundle src/index.ts --out-dir=build_colab")

# 5. Test multi-frame render stability (--frames=0-2 --concurrency=1) on NVIDIA T4 GPU candidates
has_gpu = run("nvidia-smi >/dev/null 2>&1") == 0

gpu_flags = {
    "no-sandbox": True,
    "disable-gpu-sandbox": True,
    "disable-dev-shm-usage": True,
    "ignore-gpu-blocklist": True,
    "enable-gpu": True,
}
angle_gl_flags = {**gpu_flags, "use-gl": "angle", "use-angle": "gl"}
angle_vulkan_flags = {**gpu_flags, "use-gl": "angle", "use-angle": "vulkan"}
swangle_flags = {"no-sandbox": True, "disable-gpu-sandbox": True, "disable-dev-shm-usage": True}

candidates = (
    [
        ("angle", "chrome-for-testing", angle_gl_flags, None, True),
        ("egl", "chrome-for-testing", gpu_flags, None, False),
        ("egl", "headless-shell", gpu_flags, None, False),
        ("vulkan", "chrome-for-testing", gpu_flags, {"Vulkan": True}, False),
        ("angle", "chrome-for-testing", angle_vulkan_flags, {"Vulkan": True}, False),
        ("angle-egl", "chrome-for-testing", gpu_flags, None, False),
    ]
    if has_gpu
    else []
)


def build_extra(mode: str, fl: dict, ft: dict | None) -> str:
    s = f"--chrome-mode={mode} --chromium-flags='{json.dumps(fl)}'"
    if ft:
        s += f" --chromium-features='{json.dumps(ft)}'"
    return s


chosen = None
for gl_name, mode, fl, ft, use_xvfb in candidates:
    extra = build_extra(mode, fl, ft)
    prefix = "xvfb-run -a " if use_xvfb else ""
    print(f"Testing GPU backend: --gl={gl_name} ({mode}, xvfb={use_xvfb}) ...", flush=True)
    gpu_out = subprocess.getoutput(f"{prefix}pnpm exec remotion gpu --gl={gl_name} {extra} 2>&1")
    if "Hardware accelerated" not in gpu_out:
        print("  skipped (not hardware accelerated)", flush=True)
        continue
    t0 = time.time()
    rc = run(
        f"{prefix}pnpm exec remotion render build_colab {comp} /tmp/gl_probe.mp4 "
        f"--frames=0-2 --muted --codec=h264 --gl={gl_name} {extra} --concurrency=1 --timeout=120000 >/tmp/gl_test.log 2>&1"
    )
    dt = time.time() - t0
    if rc == 0:
        print(f"  PASSED 3-frame probe in {dt:.1f}s", flush=True)
        chosen = (dt, gl_name, mode, fl, ft, use_xvfb)
        break
    else:
        print("  probe failed:", subprocess.getoutput("tail -n 6 /tmp/gl_test.log"), flush=True)

if chosen is None:
    print("No stable hardware GPU backend succeeded; using safe CPU swangle (--concurrency=1).", flush=True)
    chosen = (99.0, "swangle", "headless-shell", swangle_flags, None, False)

dt, gl_name, mode, fl, ft, use_xvfb = chosen
print(f"FINAL BACKEND: --gl={gl_name} ({mode}, xvfb={use_xvfb}) concurrency=1 (3-frame probe={dt:.1f}s)", flush=True)
extra = build_extra(mode, fl, ft)
prefix = "xvfb-run -a " if use_xvfb else ""

# 6. Render muted video (--concurrency=1 prevents Page crashed! / OOM) then mux voice cleanly
os.makedirs("out", exist_ok=True)
raw_mp4 = f"out/{video}_{look}_{comp}_raw.mp4"
out_mp4 = f"out/{video}_{look}_{comp}.mp4"
must(
    f"{prefix}pnpm exec remotion render build_colab {comp} {raw_mp4} "
    f"--codec=h264 --crf=16 --pixel-format=yuv420p --muted "
    f"--gl={gl_name} {extra} --concurrency=1 --timeout=240000"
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
