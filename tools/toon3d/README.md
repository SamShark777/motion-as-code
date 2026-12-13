# Toon3D explainer — the channel's brand style (Shivam, 2026-12-13)

"Save this style and use it more prominently … keep this style much more our brand image."

**The look** (see `shorts/styles/toon3d/*.jpg` and `example-pistol/`):
- A warm beige room: pegboard wall with dark dots, big floor tiles with thin grout, a baseboard, soft sun shadows.
- Every object is real 3D, cel-shaded in 3 flat tones (MeshToonMaterial + 3-step gradient) with **thick dark ink
  outlines** from the ID + depth edge pass (`render3D()` / `post` shader). Cut faces carry diagonal hatching
  (`pair(color)` = hatched cap + darker sides). Cutaways: objects are sliced along the camera plane so you see inside.
- Palette: brass/mustard #e8b43c, copper #d9652f, steel blue-grey #93a7c4 / #c3cfdc, olive #a7c47e, red #e2402f,
  orange #ff8c1a, yellow #ffcc33, sky blue #5ec8ff, ink #2b2420, room #cdbb97.
- Text: **Lilita One** kinetic labels (letters pop in one by one, thick ink stroke + drop), numbers count up
  ("34,000 PSI"), and **one-word Poppins 700 captions** at y≈1360. Flat 2D props drawn on top: block arrows, gauges,
  red X, bursts, sparks, flames, cartoon eyes, stopwatch, bottle — all `OV.push(...)` helpers in the page.
- Camera: always moving — slow orbits/push-ins, tracking shots, snap from wide to close-up; scenes cut fast.

**Building one** (the 09:00 "Toon3D explainer Short" scheduled task does this daily):
1. `cp tools/toon3d/template.html shorts/<slug>/source/page.html`. Keep everything from the top down to
   "state application" and the overlay helpers, the post pass, UI and boot code. Replace: the `SCENES` list
   (narration — one entry per scene, `t0`/`t1` in script seconds), the models (`makeCartridge`/`makePistol` → your
   own objects built from `ext()` extrusions, `LatheGeometry`, `InstancedMesh` particles, `toon()`/`pair()`
   materials), `resetState()/applyState()` fields, and `sceneAt(t)` (one `if` block per scene: set state, camera
   with `cam()`/`camL()`/`orbitCam()`, then `applyState(t)` and the labels/arrows/2D props for that moment).
   Everything must be a pure function of `t` (seeded `rnd`, no Date/Math.random at draw time).
2. `anchors.json` pins key moments to the spoken word ({"6": [["smashes", 46.0]]}); `sfx.json` lists sound cues
   from `audio/sfx` (impact_*, spark_*, pen_tick, ui_blip… never whoosh).
3. Preview: `python3 tools/toon3d/build.py shorts/<slug>/source --stills 1,4,8,12,16,20,24,28` → LOOK at stills.jpg.
4. Render: `python3 tools/toon3d/build.py shorts/<slug>/source --music <track.ogg from the music branch>`
   → `final.mp4` (narration in Kokoro **Heart**, one sentence per clip, scenes re-timed to the voice, captions timed
   per word, SFX, ducked music, -14 LUFS). About 300 frames/minute on 2 cores.

Setup once per session: `pip install --break-system-packages -q kokoro-onnx soundfile playwright pillow` and
`cd tools/toon3d && npm i three@0.160.0 mp4-muxer@5.2.2 @fontsource/lilita-one@5 @fontsource/poppins@5`.
`template.html` also works as a standalone interactive page (tap play, drag to orbit, Record → MP4).
