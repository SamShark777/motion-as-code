# Cinematic story Shorts (code-drawn, Asch-style)

Shivam 2026-11-30. Reference: fast "hand-made cartoon" Shorts — a new shot every 0.5–1.3 s, whip pans with motion blur,
match cuts on objects, focus pulls, constant push-ins, painted window/sunset light, yellow Fredoka captions (1–3 words, dark outline).

`asch_example.py` is the working template (shorts/asch-conformity-cinema). Per story:
1. mkdir /tmp/cine/<slug>/vo ; copy asch_example.py → /tmp/cine/<slug>/build.py and fredoka.ttf next to it.
2. Narration: one Kokoro clip per sentence: `npx -y hyperframes@0.10.0 tts "<sentence>" -v bm_george -s 1.15 -o vo/<i>.wav`.
   (Change the `range(5)` count in build.py to the number of clips.)
3. Edit PEOPLE (new original cast for the story), sets (room/props), SHOTS (start, end, name, cam_from, cam_to, whip_dir) and draw()
   — 1 shot per caption chunk, ≤ 1.4 s each; alternate close-up / wide / insert / reaction; at least 2 whips, 1 focus pull, 1 snap zoom.
4. `python3 build.py --stills` → LOOK at stills.jpg, fix, repeat. Then `python3 build.py` (frames) and mix:
   voice clips at their ST offsets + a Kevin MacLeod bed from the music branch at volume ~0.16, loudnorm I=-15,
   encode libx264 crf 20, 30 fps, 1080x1920 → shorts/<slug>/source/final.mp4. No swoosh sounds.
Real living people are never drawn. Historical studies / true stories only, facts verified.
