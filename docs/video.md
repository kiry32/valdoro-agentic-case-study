# Promo videos

The clips are made by scripts: no screen recorder and no video editor.

## 1. Find something worth filming

Two computer players play a full game without graphics while a script notes when and where fighting happens. Because the simulation is deterministic, the same seed brings the same battle back in front of the camera.

## 2. Film with a fake clock

Capturing a 3D scene in real time drops frames. So the page's clock is replaced: each captured image advances the game by exactly 1/30 of a second, however long the capture takes. The video comes out smooth even on a slow computer.

You can try it with a small demo page (needs Python, Google Chrome and ffmpeg):

```sh
pip install playwright
python video/capture.py video/demo.html out/demo.mp4 3
```

It produces exactly 90 frames: 3 seconds at 30 per second.

## 3. Edit from a text file

A JSON file lists clips, durations and captions; a Python script turns it into one ffmpeg command. Changing a caption means changing one line and running it again.

```json
{ "file": "defence.mp4", "from": 0.9, "dur": 6.0,
  "text": ["If they attack,", "soldiers rush in", "on their own"] }
```

The script also adds the closing card and brings the music, generated with ElevenLabs, to an even volume.

## 4. Look at the result

Two mistakes were caught by checking the finished video: in the first take the attackers were outside the frame, so the scene was filmed again; and the music was too quiet, so volume levelling was added to the script.

For the second video, the previous version of the game was started again and filmed with the same camera, to show a true before and after:

![Maps before (top) and after (bottom)](../media/before-after.jpg)

Publishing works as it does for the stores: the agent prepares the upload, I read the text and approve it.
