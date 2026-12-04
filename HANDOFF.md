# HANDOFF — The-Shreyas-M

Keep under 60 lines. Replace old content; git keeps the history.

## CHECKPOINT 2026-12-04 — Sprint 7 built locally, waiting to push
Built: contribution city back (`node gen/contrib.mjs`): red mech stands still at the street centre, chest laser fires at the 8 busiest days every 2 s, hit windows flash, burst, stay gold; daily Action restored (contrib only); README shows it after the workbench.
Please test: `node gen/contrib.mjs --fixture` then open dist/contrib-game.svg — 8 shots in 18 s.
Need from you: OK to push main (6 local commits incl. curb-props fix) and run `gh workflow run update.yml`? (recommended: yes)
Next sprint (proposed): none planned — v1.1 lamp head refinement if wanted.

## Start line (owner pastes this to run a sprint unattended)

```
/goal Every task in the current sprint of TODO.md is ticked with evidence and the sprint's Done-when checks pass in shown output, or a CHECKPOINT or BLOCKED entry for the owner is at the top of HANDOFF.md. Stop after 40 turns.
```

**Open a new session for every sprint, on Sonnet or Opus (not the top model).** If `/goal` is not available: type `/sprint`.

## State (2026-11-26)

- Sprint 4 done and approved. New generators: `gen/pixel/bench.mjs`, `gen/pixel/footer.mjs` (both run directly, print BOX/TEXT lines).

- Pixel-art direction (`docs/DESIGN.md` is the style law; `assets/hero.svg` the quality reference).
- Sprites: `gen/pixel/sprites/mech.mjs` (parts as string grids, mirrored, then rim/shade/outline passes; exports FW/FH/TIMELINE/ANCHORS/mechFrames) and `gen/pixel/sprites/hero-char.mjs`. Uneven frame timing uses `spriteTimeline()` in `gen/pixel/sprite.mjs`.
- Review a sprite as an upscaled PNG: `node gen/pixel/strip.mjs preview/x.png 4 6 [mech|char]`, then view the image.
- Tests: `node gen/check.mjs` → ALL ASSETS OK · Deployed: yes, public since 2026-11-26; daily Action restored locally in Sprint 7 (contrib only, not pushed yet).

## Next step

Sprint 7 T5: on owner OK, push via gitcp, `gh workflow run update.yml -R The-Shreyas-M/The-Shreyas-M`, wait for green, check output branch has contrib-game.svg, check live profile at 1280/360 px.

## Gotchas found so far

- The first push to the new repo did not trigger the workflow; `gh workflow run update.yml` did. If output images break, check `gh run list -R The-Shreyas-M/The-Shreyas-M`.

- A worker once ran `git checkout --` on files I had edited (observation 0014): commit first; every brief says "never run git". `gen/pixel/bldg/` = one file per building so workers run in parallel safely.

- opencode/beam-free said "Model unavailable" on 2026-12-04; opencode/big-pickle did S7 T2+T3 first try.
- The `preview` launch config (`.claude/launch.json`, python http.server 8765) works with preview_start; starting a background server from Bash is refused.
- The built-in browser runs with reduced motion on. To see animation frames, delete the stylesheet's @media rules in the page and seek: `document.getAnimations().forEach(a=>{a.pause();a.currentTime=ms})`.
- Pixel art: whole-pixel motion only (`steps()`); embed PNG layers as data URIs; never hand-write vector illustration again (rejected). Dark navy on the night city disappears: keep sprites bright enough.
- hero.mjs writes its file when imported: copy its functions, never import it.
- GitHub strips JavaScript and blocks external resources inside SVGs, so fonts must be system or data URIs; the profile shows only if the repo The-Shreyas-M/The-Shreyas-M is PUBLIC.
- Pixel font now has all digits + `%` `+`. Data layer = `gen/lib/github.mjs` (`--fixture` = gen/fixtures raw GraphQL). api.github.com sometimes times out from this machine (TLS handshake); Bash needs the sandbox off for gh/fetch.
- Neon helper in footer.mjs paints a white core on interior pixels: pass core = tube colour for FILLED shapes. The browser caches SVGs in preview: add `?v=` to img src after regenerating.
- Use the repo-local git identity (set by gitcp); never rely on the global one.
