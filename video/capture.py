"""Films a web page frame by frame with a virtual clock, so the video is smooth however slow the capture is.

    pip install playwright        (plus Google Chrome and ffmpeg installed)
    python video/capture.py video/demo.html out/demo.mp4 3

Same technique as the script that filmed Valdoro's promo clips; here it runs on a tiny demo page.
"""
import base64
import pathlib
import subprocess
import sys

from playwright.sync_api import sync_playwright

FPS = 30

# The page believes time moves exactly 1/30 s per captured frame.
VIRTUAL_CLOCK = """
window.__clock = (() => {
  let t = 0, id = 0;
  const queue = new Map();
  performance.now = () => t;
  window.requestAnimationFrame = (cb) => { queue.set(++id, cb); return id; };
  window.cancelAnimationFrame = (i) => queue.delete(i);
  return { step(ms) { t += ms; const cbs = [...queue.values()]; queue.clear(); for (const cb of cbs) cb(t); } };
})();
"""


def capture(page_file: str, out: str, seconds: float) -> None:
    pathlib.Path(out).parent.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome")
        page = browser.new_page(viewport={"width": 540, "height": 960})
        page.add_init_script(VIRTUAL_CLOCK)
        page.goto(pathlib.Path(page_file).resolve().as_uri())
        cdp = page.context.new_cdp_session(page)
        ffmpeg = subprocess.Popen(
            ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
             "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", out],
            stdin=subprocess.PIPE,
        )
        for _ in range(int(seconds * FPS)):
            page.evaluate(f"__clock.step({1000 / FPS})")
            shot = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 95})["data"]
            ffmpeg.stdin.write(base64.b64decode(shot))
        ffmpeg.stdin.close()
        if ffmpeg.wait():
            sys.exit("ffmpeg failed")
        browser.close()
    print("saved", out)


if __name__ == "__main__":
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    capture(sys.argv[1], sys.argv[2], float(sys.argv[3]))
