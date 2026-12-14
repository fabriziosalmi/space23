# SPACE23

[![SPACE23 — click to play](banner.svg)](https://fabriziosalmi.github.io/space23/)

A vertical shoot-'em-up that runs in your browser. Music-driven: the nebula, the camera, the wave pacing — all react to the bass, the mids, and the highs. No install, click the banner.

![SPACE23 in-game](screenshot.png)

## Play

→ [fabriziosalmi.github.io/space23](https://fabriziosalmi.github.io/space23/)

WebAssembly + WebGL 2 build. Desktop and mobile browsers. First load fetches a few MB; cached afterwards.

## Controls

Desktop:

- Move: `WASD` / arrows, or hold left mouse to chase the cursor (also fires)
- Fire: `Space` / `Z` / `J` (hold to keep firing)
- Dash: `Shift` / `C` / `K`, or right mouse button
- Smart bomb: `X` / `B` / `L`, or middle mouse button
- Autofire on / off: `F`
- Pause: `Esc` / `P`
- Restart: `R` while paused
- Mute: `M`
- Title screen: `←` / `→` or `A` / `D` (or click `<` / `>`) choose the sector

Gamepad (USB / Bluetooth, Xbox / PlayStation layout):

- Move: D-pad or left stick
- Fire: `A` (Xbox) / `✕` (PS) — or `RB` / `R1`, or right trigger (`RT` / `R2`)
- Dash: `B` / `○` — or `LB` / `L1`, or left trigger (`LT` / `L2`)
- Smart bomb: `X` / `□` — or `Y` / `△`
- Pause: `Start`
- Title screen: D-pad left / right choose the sector
- Title screen / Game Over: any button

Mobile: tap-and-drag to move + autofire; on-screen `BOMB`, `DASH`, `||` (pause) and `SFX` (mute) buttons; `<` / `>` on the title screen choose the sector.

## Highlights

- **Six tracks**, each one drives the palette of the procedural nebula and synchronises a screen warp + a burst of enemies on the drop. One boss per track. The last 5 s of a track quietly tease the next track's palette so the cosmos shifts in time with the music.
- **Twelve enemy variants** across six AI patterns (scout, fighter, tank, spinner, invader, mothership) drawn from twelve wave shapes through a shuffled deck.
- **Four power-ups** — heal, railgun, drones, black hole. The black hole bends the screen via the same fragment shader that handles boss-kill lensing. Pickup spawns a colour-matched expanding ring as a "something appeared" cue.
- **Wave pacing coupled to the music**: build-up before the drop spaces enemies further apart, the drop force-spawns a barrage, post-drop gives a brief calm.
- **Audio-reactive everywhere**: a three-band spectrum analyser (low / mid / high) feeds the nebula clouds, starfield twinkle, vignette breath, ship cockpit pulse, post-FX chromatic aberration, and parallax kick boost. On the web, where Godot's spectrum analyser can return zero on some setups, a BPM-keyed synth fallback keeps everything reactive.
- **Procedural everything**: ship, trails, explosions, parallax, nebula are drawn from code/shaders. Only planet / galaxy / nebula sprites drift past as landmarks. The world is rendered in a strip 1.4× the viewport width so each layer parallaxes at its own depth as you lean sideways.
- **Low-HP heartbeat** + **damage edge glow** + **boss telegraph with charge SFX**: the game tells you what's about to happen before it kills you. Skill-based dodge, not luck.

## Run locally

Requirements: [Godot 4.4](https://godotengine.org/download), [Git LFS](https://git-lfs.com).

```bash
git lfs install
git clone https://github.com/fabriziosalmi/space23.git
cd space23
# open project.godot in Godot, press F5
```

Layout:

- Top-level scripts: `Main.gd`, `Player.gd`, `AudioManager.gd`, `BackgroundRenderer.gd`, `UIManager.gd`.
- Subsystems in `systems/`: `EnemySystem`, `ProjectileSystem`, `WaveDirector`, `BlackHoleSystem`, `ExplosionSystem`, `PowerupSystem`, `RailgunSystem`, `PostFXController`.
- Fragment shaders in `shaders/`: nebula FBM, post-process pass (vignette, gravitational lensing, chromatic aberration, scanlines, zoom blur, grayscale), procedural flame, planet tinting.
- `waves.json` — wave patterns + per-wave modifiers (count, density, speed, colour).
- `default_bus_layout.tres` — audio bus layout (Master + spectrum analyzer effect). Required by Godot 4 web export.
- `*.ogg` — six music tracks (LFS).

Tweak points:

- Enemy stats and AI: `ENEMY_TYPES` and `_ai_*` routines in `systems/EnemySystem.gd`.
- Wave shapes: `waves.json` plus `WaveDirector._spawn_pattern`.
- Track palettes and drop times: `AudioManager.gd` `playlist` array.
- Post-process look: uniforms in `shaders/post.gdshader`.

## Tech

- Godot 4.4, Forward+ renderer, GDScript only, no plugins.
- HTML5 → WebAssembly + WebGL 2. CI under `.github/workflows/` runs the headless export and publishes to GitHub Pages.
- `AudioEffectSpectrumAnalyzer` on the Master bus (low / mid / high) feeds shader uniforms and gameplay timing.
- HDR pipeline: bloom + ACES tonemap. Stereo SFX panning via `AudioStreamPlayer2D` using the active `Camera2D` as listener.

## Credits

- **Music** composed and produced with Suno AI, using a custom v5.5 model fine-tuned on my own tracks. More of my music under the Space Invaders alias at [soundcloud.com/spaceinvaders](https://soundcloud.com/spaceinvaders).
- **Background imagery** (planets, galaxy, nebula, cluster, black hole): generated with Gemini's image model.
- **Code** written by Gemini and Claude under my orchestration.
- **Inspiration**: the original Space Invaders, and Space Invaders Tekno Sound — the freetekno collective I belong to. Hence the name.

## What's next

This is the first browser game I'm shipping on this skeleton (Godot 4 + GitHub Pages auto-deploy + audio-reactive scaffolding). If it lands, more will follow on the same template. Forks welcome.

## License

Code: see `LICENSE`. Music tracks released for use within this game; please ask before reusing them elsewhere.
