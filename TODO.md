# TODO — The-Shreyas-M (GitHub profile README)

Rules: top to bottom. Every task cites an R-id and has a check. Tick with one line of evidence.
Every task carries a tag: `[oc]` = a free model via `opencode run` writes it (the default), `[me]` = orchestrator, `[tool]` = orchestrator with its own tool (browser, image viewing). See `docs/WORKFLOW.md` → Routing.
Only the current and next sprint are detailed; the rest are milestones.

## Sprint 1 — hero banner + transformer mech visible in a local GitHub-style preview  ✔ done 2026-11-23

- [x] T1 [me] (R1) Load `frontend-design` + `ui-ux-pro-max`; write `docs/DESIGN.md` (palette hex list, type stack, motion rules, glitch/scanline recipes, reduced-motion rule) and mirror it in `gen/lib/theme.mjs` — check: `node -e "import('./gen/lib/theme.mjs').then(m=>console.log(Object.keys(m.palette).length))"` prints ≥ 6  ✔ DESIGN.md "Signal Bench" + theme.mjs (8 colours)
- [x] T2 [oc] (R10) `gen/check.mjs`: scan `assets/**/*.svg` + `dist/*.svg`, fail on `<script`, `href="http`, `url(http`, `@import`, file > 1 MB, missing `prefers-reduced-motion`; print `ALL ASSETS OK` — check: `node gen/check.mjs` on a bad fixture fails, on good passes  ✔ good fixture OK, bad fixture 3 PROBLEMS exit 1
- [x] T3 [oc] (R11) `gen/preview.mjs`: render `README.md` via `gh api markdown` (mode gfm, context The-Shreyas-M/The-Shreyas-M) into `preview/index.html` with GitHub dark CSS, rewriting `output`-branch URLs to local `dist/` and `assets/` paths — check: `node gen/preview.mjs` writes the file, opens in browser  ✔ src rewrites to ../assets and ../dist verified
- [x] T4 [oc] (R2) `assets/hero.svg` from DESIGN.md: boot sequence, glitching SHREYAS, typed tagline, scanlines, loop — check: `node gen/check.mjs` OK + [tool] screenshot reviewed by me  ✔ check OK; frames reviewed, glitch colours + cursor fixed by me
- [x] T5 [oc] (R3) `assets/mech.svg`: original transformer-style mech, parts fly in and lock, idle breathing, loop; parts as named `<g>` ids — check: `node gen/check.mjs` OK + [tool] screenshot frames reviewed by me  ✔ check OK; v2 armour/shockwave/traces, scale fixed to 1.15
- [x] T6 [oc] (R12) First `README.md` skeleton with hero + mech in the demo order, placeholders for later sections — check: `node gen/preview.mjs` shows both animating  ✔ README with hero + mech, preview renders
- [x] T7 [tool] (R2,R3) Review in browser preview at 1280 px and 390 px; fix list → rerun T4/T5 briefs — check: owner checkpoint  ✔ reviewed at 1280/375 px; mobile hero text too small → R12 (v0.3)

**Done when:**
- `node gen/check.mjs` prints `ALL ASSETS OK`
- `preview/index.html` shows hero + mech animating in GitHub dark styling; owner says it looks insane (checkpoint)


## Sprint 1b — pixel-art direction (change request 2026-11-23)  ✔ done

- [x] T1 [me] (R1,R2) Owner rejected vector look; built `gen/pixel/px.mjs` + `gen/pixel/hero.mjs` → `assets/hero.svg` pixel city  ✔ owner: "Yes, build on it"
- [x] T2 [me] (R1) DESIGN.md rewritten for pixel art; SPEC R-table restyled  ✔ docs updated

## Sprint 2 — pixel bench-mech scene + owner character  ✔ done 2026-11-24

Quality bar: DESIGN.md §5. Compare every frame to `assets/hero.svg` before ticking. Old vector `assets/mech.svg` gets replaced.

- [x] T1 [oc] (R1) `gen/pixel/sprite.mjs`: `parseSprite(rows, paletteMap)` → Layer, `sheet(frames)` → one Layer with frames side by side, `spriteSvg(sheetUri, fw, fh, frames, x, y, cls)` → `<svg>`/`<g>` snippet using a clipPath + `steps(frames)` CSS frame animation. Copy patterns from `px.mjs` — check: `node -e` builds a 2-frame test sprite and prints the snippet; `node gen/check.mjs` OK on a test SVG  ✔ 2-frame test prints w=4 h=2 + snippet; test SVG → ALL ASSETS OK (big-pickle)
- [x] T2 [me] (R3) Author the bench-mech sprites in `gen/pixel/sprites/mech.mjs` (~56 px tall, DESIGN §2 metal ramp, 1-px outline, right rim light, dithered shading): frame list = board (1), unfold (6), robot idle (4), with coil glow and visor colours. Review each frame zoomed in the browser — check: screenshot of the frame strip reviewed against hero quality  ✔ 11 frames (parts grids + rim/outline passes); strip `node gen/pixel/strip.mjs` reviewed, torso/head reworked once
- [x] T3 [oc] (R3) `gen/pixel/mech.mjs` → `assets/mech.svg` 400×168: rooftop workshop at night reusing hero.mjs sky/far/mid functions (copy, don't import side effects), workbench with tools and a lamp cone, rain, the mech timeline (board 2 s → unfold 1 s → idle 7 s → fold 1 s → board), steam puffs, sparks on power-on — check: `node gen/check.mjs` OK + [tool] frame review  ✔ beam-free x2 + my fixes; 87 KB, ALL ASSETS OK; frames at 1.7/2.4/4.0 s reviewed in browser
- [x] T4 [me] (R13) Ask owner for character look (hair, glasses, clothes) at the start of the sprint; author a ~32-px character sprite (idle 4 frames, coat/hair wind) in `gen/pixel/sprites/hero-char.mjs` and add it to the hero near rooftop — check: hero frame review  ✔ owner chose "generic hacker"; hoodie/headphones/handheld, 4-frame wind idle on a static ledge, check OK
- [x] T5 [tool] (R3,R13,R12) Review hero + mech at 1280 px and 375 px; fix list → rerun — check: owner checkpoint  ✔ reviewed 1280/375 px; owner reply 2026-11-24 = change request (Sprint 2b)

**Done when:**
- `node gen/check.mjs` prints `ALL ASSETS OK`; `node gen/pixel/hero.mjs && node gen/pixel/mech.mjs` regenerate both
- Owner approves the mech scene and the character (checkpoint)

## Sprint 2b — supercar chase + project buildings (change request 2026-11-24)  ✔ done 2026-11-25

Reuse: px.mjs, sprite.mjs (spriteTimeline), sprites/hero-char.mjs (avatar), sprites/mech.mjs (robot frames), strip.mjs. Review every sprite composited in its scene (observation: contact sheets lie).

- [x] T1 [me] (R3) Storyboard the loop as a timed beat list (seconds per beat, which sprite/frames, camera/parallax) in `docs/DESIGN.md` §4; owner OKs it  ✔ DESIGN §4a/§4b; owner OK 2026-11-24 (beats + 7 themes)
- [x] T2 [me] (R3) Supercar sprite `gen/pixel/sprites/car.mjs`: side view ~64×20, drive (wheel 2 frames), scissor door open, headlights up + turret out, transform frames car→robot (reuse robot parts) — check: strip + in-scene review  ✔ 16 frames (drive 2, door 3, lamps 2, armed 3, transform 6 ending on robot idle f0); `strip.mjs … car` + `street-preview.mjs` lists reviewed in-scene
- [x] T2b [me] (R3,R13) Avatar shoot frames ×2 (handheld raised as a blaster) + bolt sprite in `sprites/hero-char.mjs` — owner change 2026-11-24: avatar fights beside the robot — check: strip + in-scene review  ✔ shootFrames() aim/fire + boltLayer() 4×2 + MUZZLE; composited beside robot idle (.oc/fight-comp.mjs → preview/fight-comp.png) reviewed
- [x] T4b [me] (R7) Oculius eye: owner wants a clear left↔right look-around — replace the 4-pose jump with a sweep (pupil steps 2 px per frame from x 26 to 46 and back, plus glances up; ~10 frames, period 6 s) in `gen/pixel/bldg/oculius.mjs` — check: buildings.mjs + check.mjs OK, eye watched animating in the browser  ✔ 14 frames (x 26→46 step 2 + 3 up-glances), period 6.0 s; ALL ASSETS OK; seeked 1.0/2.0/3.5/4.8 s in browser = centre/right/left/up (tiny edit, done by me)
- [x] T3 [me] (R16) Cyberpsycho sprites `gen/pixel/sprites/villains.mjs`: 2 grunts (idle/run/hit/explode) + boss — check: strip review  ✔ gruntFrames(0|1) idle2/run4/hit1 (24×32), bossFrames() walk2/idle2/hit1 (48×56), explosionFrames() ×5 (32×32, orange, no white); composites preview/villains-a/b/c.png + grunt-zoom reviewed, heads/colours reworked once
- [x] T4 [oc] (R7) Building generator `gen/pixel/buildings.mjs` → `assets/projects/<name>.svg`: chip tower, Oculius eye tower (pupil looks around), power-grid substation (arcs) first — check: check.mjs OK + review  ✔ all 7 (registry + gen/pixel/bldg/*.mjs, beam-free ×7); ALL ASSETS OK (9 files), 4–5 KB each; row composite reviewed
- [x] T5 [oc] (R3) Rewrite `gen/pixel/mech.mjs` as the street-chase scene per the T1 beat list (turret muzzle flashes ≤3/s, explosions, transform) — check: check.mjs OK, beats sampled in browser  ✔ track.mjs (me) + street-bg.mjs and mech.mjs (beam-free, 1st try each); 144 KB, ALL ASSETS OK; positions read via getComputedStyle; beats seeked at 1.8/5.85/6.9/9.8/10.65/12.55/13.3/13.8/15.1/16.9 s + reduced-motion rest reviewed
- [x] T6 [tool] (R3,R7,R16) Review at 1280/375 px → owner checkpoint  ✔ owner approved all 2026-11-25 (car, villains, buildings, chase loop; rear-deck turret + pink hit tint kept)

**Done when:** check.mjs OK; owner approves car, villains, buildings and the chase loop.

## Sprint 3 — live stats billboard + contribution city game + daily Action  ✔ done 2026-11-25 (owner approved)

- [x] T1 [me] (R4,R5) Decide interfaces; capture `gen/fixtures/contrib.json` and `stats.json` with `gh api graphql` — check: fixtures parse  ✔ `gen/lib/github.mjs` (loadStats/loadContrib); fixtures parse (1162 contribs, 53 wk, 5 langs) — placeholder data, live API unreachable today → real capture in T5
- [x] T2 [oc] (R5) `gen/stats.mjs` (+ `--fixture`): holographic billboard on a building, neon-tube language bars, live numbers, via px.mjs — check: `node gen/stats.mjs --fixture` → `dist/stats.svg`, check OK  ✔ beam-free 1st try; I moved language rows to 14-px pitch (5th row hit the footer); ALL ASSETS OK, billboard reviewed in browser
- [x] T3 [oc] (R4,R14) `gen/contrib.mjs` (+ `--fixture`): 53×7 lit-window city block from the calendar, mech sprite patrols and zaps windows — check: `node gen/contrib.mjs --fixture` → `dist/contrib-game.svg`, check OK  ✔ beam-free (2nd run, 1st wrote nothing); I widened the patrol to x −20..356 so every column is reachable (2 zaps were clamped to t=0); days=367 zaps=6, zap at 3.45 s seen in browser
- [x] T4 [oc] (R6) `.github/workflows/update.yml` daily cron + dispatch → orphan `output` branch — check: diff read + YAML parse  ✔ beam-free 1st try; YAML parse prints `17 3 * * * write 4 ${{ secrets.GITHUB_TOKEN }}`; diff read
- [x] T5 [tool] (R4,R5) Live run with real data, numbers match github.com — check: screenshots  ✔ live API back; real fixtures captured; 554 contributions + 16 followers match github.com; repos limited to PUBLIC non-fork (23 = REST count) so local and Action output agree; README wired to output-branch URLs, preview shows all 4 images

## Sprint 4 — v0.4 full page: project buildings, workbench, footer signs, phone pass  ✔ done 2026-11-26 (owner approved)

- [x] T1 [oc] (R8) `gen/pixel/bench.mjs` → `assets/bench.svg` 400×140: pixel workbench close-up (ESP32 board, synth, hovering drone, oscilloscope) with blinking LEDs, scope trace, prop spin — check: script prints its layout boxes, `node gen/check.mjs` OK + [tool] frame review  ✔ beam-free ×2 (v1 sparse → detail pass: rack, lamp cone, solder smoke, scope glow, LAB poster); 8 BOX lines, ALL ASSETS OK; reviewed in preview
- [x] T2 [oc] (R9) `gen/pixel/footer.mjs` → `assets/portfolio.svg` (ENTER PORTFOLIO neon sign, flicker) + `assets/youtube.svg` (billboard, play button) — check: script prints boxes, check OK + [tool] review  ✔ beam-free 1st try; I fixed the play button (white core hid the triangle); TEXT ENTER x=71 PORTFOLIO x=47
- [x] T3 [me] (R7,R9,R12) README in demo order: 7 buildings each `<a>` to its repo (rows 4+3), bench, contrib, footer signs linked to iamshreyas.pages.dev and the YouTube channel — check: `node gen/preview.mjs`, every link resolves in preview  ✔ 7 repos + portfolio + YouTube hrefs read from the preview DOM; 65W label regenerated (old SVG predated digits)
- [x] T4 [tool] (R12) Review full page at 1280 px and 360 px; fix list → fixes — check: screenshots at both widths  ✔ 360 px: buildings wrapped 3+1 → width 23% gives 4+3 at 360 and 1024; no horizontal scroll at either
- [x] T5 [me] Owner checkpoint  ✔ owner approved bench + phone layout 2026-11-26

**Done when:** check.mjs OK; preview shows the full page in demo order with all 9 links working at 1280 and 360 px; owner approves.

## Sprint 5 — v1.0 go-live: public profile repo, first Action run, live check

- [x] T1 [me] (R6,R10,R12) Pre-flight: secrets scan, linked repos public, branch `main` (workflow triggers on main), live generate dry-run — check: `node gen/check.mjs` OK  ✔ no tokens in tree; 7/7 project repos public; profile repo 404 (not created yet); master→main; live stats.svg 9 KB + contrib-game.svg 24 KB; ALL ASSETS OK (14 files)
- [x] T2 [me] Owner checkpoint: OK to create the PUBLIC repo and push (first deploy)  ✔ owner: "Yes, go live" 2026-11-26
- [x] T3 [me] (R6) `gitcp`: create PUBLIC `The-Shreyas-M/The-Shreyas-M`, push `main` — check: `gh api repos/The-Shreyas-M/The-Shreyas-M --jq .visibility` prints `public`  ✔ created via gitcp (The-Shreyas-M), main pushed, visibility public
- [x] T4 [me] (R6) First Action run succeeds and `output` branch holds stats.svg + contrib-game.svg — check: `gh run list` success, `gh api repos/.../contents?ref=output` lists both  ✔ push did not trigger a run on the new repo; dispatched by hand → run 45818356566 success in 16 s; output = contrib-game.svg, stats.svg
- [x] T5 [tool] (R12) Live profile github.com/The-Shreyas-M at 1280 and 360 px: all images animate, 9 links work — check: screenshots  ✔ live profile: 14/14 images load, 9 hrefs correct; 1280 px and 375 px screenshots; scrollWidth 375 = viewport, buildings 4+3
- [x] T6 [me] Owner v1.0 sign-off  ✔ owner answered at the 2026-11-26 checkpoint (live fixes + Sprint 6)

**Done when:** repo public, Action green, profile renders live at both widths, owner signs off.

## Sprint 6 — ONE scrolling city strip (owner change request 2026-11-26) — CONFIRMED by owner 2026-11-26 ("Yes, one strip"; drop stats + contribution city)

Owner: "only one strip as the city, not 4-5 … horizontally scroll like a platformer … I get in car, ride while shooting with the car's turrets, enemies appear, I get out, car transforms into mech, we fight them off"; then only the final buildings, then the workbench. Billboards show project names.

- [x] T1 [me] (R2,R3) Storyboard the merged strip in DESIGN §4c; owner OKs  ✔ owner 2026-11-27: keep big buildings + neon corp name signs, SHREYAS fixed in sky, more enemies
- [x] T2 [oc] (R7,R3) `street-bg.mjs`: options `{ sky, rain }` (default true) + rooftop corp sign per building in the tile — check: mech.mjs output unchanged in size ±10%, check.mjs OK  ✔ beam-free 1st try; mech.svg 141 KB; option check `true true false true true`; NEURA skipped by me (crown already shows its name)
- [x] T3 [oc] (R2,R3) `gen/pixel/city.mjs` → `assets/city.svg` 400×248 per §4c (sky band, fixed SHREYAS sign, flying cars, translated street) — check: check.mjs OK + [tool] frame review  ✔ beam-free 1st try (parallel with T2); city.svg 151 KB, ALL ASSETS OK; frames at 6.3 s reviewed in browser
- [x] T4 [oc] (R16) Enemies in city.mjs: grunt 3 wave (B2b) + rooftop sniper — check: check.mjs OK + [tool] beats seeked  ✔ beam-free 1st try; 167 KB; seeked 4.15 s (grunt 3 vs turrets), 11.1 s (sniper on ESP32-SYNTH sign), 11.95 s (sniper explodes)
- [x] T5 [me] (R12) README: strip → 7 buildings → workbench → footer; remove stats billboard, contribution city, `.github/workflows/update.yml` (owner dropped R4/R5/R6/R14) — check: preview shows 4 sections, links work  ✔ README = city → 7 buildings → bench → footer (11 images load); update.yml removed; 360 px: buildings 4+3, no sideways scroll
- [ ] T6 [tool] Review at 1280/360 px → owner checkpoint

- [x] T5b [me/oc] Owner tweaks 2026-11-27: robot repainted in the car's red paint (stripe, shin wheels, windshield chest, headlights), boss badass pass (horns, exhaust stacks, reactor, cannon), soldering iron on the ESP32 (beam-free)  ✔ strip seeked at 11.65 s + bench viewed; ALL ASSETS OK
- [x] T7 Owner 2026-12-04 → Sprint 7: "in contribution city make the mech's chest shooter fire a laser in place; now it's boxes and the mech moves sideways" — contribution city was DROPPED this sprint (owner 2026-11-26). Ask: bring it back (R4/R6 + Action) with a laser, or keep it dropped?

- [x] T5c [me] Owner 2026-12-04: curb props (bollards, hydrant, sign) under the road removed  ✔ strip seeked at 3.5 s

**Done when:** check.mjs OK; preview shows the strip then buildings, bench, footer at 1280 and 360 px; owner approves.

## Sprint 7 — contribution city returns, red mech fires a chest laser (owner 2026-12-04)

Owner: "do contribution city with the new mech shooting lasers onto my contribution blocks"; earlier: "make the chest shooter fire a laser in place — now it's automatic boxes and the mech moves sideways". Stats billboard stays dropped.

- [x] T1 [me] SPEC: R4 + R6 + R14 back to Must (contribution city only, no stats); DESIGN §4d: red robot (sprites/mech.mjs idle frames) stands still at a fixed x on the street, its chest core fires a cyan laser beam (whole-pixel, steps) at the busiest windows one after another; each hit window flashes and bursts (≤3 flashes/s); loop length divides 18 s  ✔ SPEC R4/R6/R14 Must, DESIGN §4d (origin 200,129; 8 shots every 2 s), DECISIONS line
- [x] T2 [oc] (R4,R14) `gen/contrib.mjs`: replace the patrol + box zaps with the standing robot and chest laser per §4d — check: `node gen/contrib.mjs --fixture` → `dist/contrib-game.svg`, check.mjs OK + [tool] frames seeked  ✔ big-pickle 1st try (beam-free "unavailable"); 8 SHOT lines, 50 KB, origin 200,129, loop 18, ALL ASSETS OK; seeked 1.15 s + 13.25 s in browser (beam hits window, gold kept)
- [x] T3 [oc] (R6) Restore `.github/workflows/update.yml` from commit a670fc6^ generating only contrib-game.svg (drop stats.mjs step) — check: YAML parse + diff read  ✔ big-pickle; diff vs a670fc6^ = header comment + stats step → rm stats.svg
- [x] T4 [me] (R12) README: contribution city after the workbench (output-branch URL) — check: preview at 1280/360 px  ✔ README: contrib (output-branch URL) after the bench; preview 12/12 images load in order; 360 px: no sideways scroll (scrollWidth 360), contrib 278 px wide
- [x] T5 [me] Push via gitcp, `gh workflow run update.yml`, check live → owner checkpoint  ✔ pushed d7c45b6..823b0da (privacy scan clean); push run 47311893937 success 15 s; output branch = contrib-game.svg 51 KB with the laser; owner 2026-12-04: "I like what I see"

**Done when:** check.mjs OK; contrib-game.svg live with the chest laser; owner approves.  ✔ 2026-12-04

## Sprint 8 — mech wanders and dances in contribution city (owner 2026-12-04)  ✔ done 2026-12-05

Owner: "make the mech move around a bit randomly, and maybe do a little dance". Keeps the §4d laser shots.

- [x] T1 [me] (R14) DESIGN §4e: seeded random wander along the street (whole-pixel steps, x 20..316, walk between shots, stop to fire; beam origin = current chest position), a short dance beat (e.g. 15.8–17.8 s) before the loop resets — owner OKs the beat list  ✔ DESIGN §4e written 2026-12-05; owner asked for exactly this in the /sprint request (spots seeded rng(8), walk between shots, dance 15.8–17.8 s)
- [x] T2 [me] (R14) Dance + walk frames in `gen/pixel/sprites/mech.mjs` (e.g. 4 dance: arm pump / side step / head bob; 2 walk) appended after idle so frame indices 0–10 stay — check: `node gen/pixel/strip.mjs` strip reviewed, mech.svg/city.svg unchanged  ✔ mechMoveFrames() 6 frames (walk 2, dance 4) as indices 11–16; mechFrames() hash unchanged, mech.svg + city.svg regenerate with no diff; strip preview/move-strip.png reviewed
- [x] T3 [oc] (R4,R14) `gen/contrib.mjs`: wander path + per-shot origin + dance per §4e — check: `node gen/contrib.mjs --fixture` prints SHOT lines with origins, check.mjs OK + [tool] frames seeked  ✔ big-pickle 1st try (beam-free unavailable); I added spread ≥ 140 px; spots=168,210,245,277,316,261,213,165, 8 SHOT lines with per-shot origins, 61 KB, ALL ASSETS OK; seeked 9.15 s (beam from chest at x 316), 3.9 s (walking), 16.1 s (dance squat)
- [x] T4 [me] Push via gitcp, Action green, live check → owner checkpoint  ✔ owner "Yes, push it" 2026-12-05; pushed 823b0da..29e1c58 (privacy scan clean); run 47476323358 success; output contrib-game.svg 61 KB with the wander/dance label; live profile shows the mech off its old spot (643 this year)

**Done when:** check.mjs OK; the mech wanders, fires from where it stands and dances, live; owner approves.

## Later milestones (not planned yet)

- v1.1 — lamp head refinement on the bench (deferred at Sprint 4)

## Parking lot (ideas with no R-id — not built unless the owner adds them to SPEC)

- Visitor counter, tabla/music easter egg, blog/YouTube latest-video feed
