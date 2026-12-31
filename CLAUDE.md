# CLAUDE.md

Working notes for agent sessions on Virtual Coffee. [`README.md`](README.md) is
the tour and [`VIRTUAL_COFFEE.md`](VIRTUAL_COFFEE.md) is the French deep dive;
this file is the "don't get burned" list.

## What this is

Simon's interactive 3D resume. **Vanilla JS, no bundler, no package.json, and
nothing to build to work on it**: open the repo from any static server. What
goes online is made from it by `tools/build/` (see "Fast"). Everything — markup, CSS, the VC shell, the whole scene — lives
in one `index.html` of ~10 000 lines. three.js **r134**, vendored. Don't
introduce a framework, a bundler, or a dependency without being asked.

- **Prod** : <https://ndashiz.be/virtualcoffee/> — a `git push` to `main` IS the
  deploy: `.github/workflows/pages.yml` runs the tests, builds, weighs, and puts
  it online (~2 min). A red test or a page over its budget stops there, and the
  site stays as it was. There is no server to restart.
- The LazyPO Cloudflare Worker does **not** apply here: its route is
  `ndashiz.be/pro/*`, so this page gets no CSP and no auth gate.

## The rule that matters most

### Any change to how an NPC moves requires a route audit BEFORE it ships

Adding an agent, moving a waypoint, changing a speed, adding a station — all of
it. The room is small, eleven bodies share it, and two of them (the courier and
the waiter) cross it end to end on authored routes. A path that looks clear on
paper walks a body through a table or through another body.

The audit is not a look at the screen. It is:

1. **Furniture.** Sample every position along the new route and take the
   minimum distance to every table centre, chair and stool. A body is `.26`, a
   café table `.42` to `.48`, so **`.55` m centre-to-centre is the floor** and
   anything under it will be seen. Table and chair coordinates come out of
   `cafe.obj.txt` — parse it, do not eyeball the render.
2. **Bodies.** Run the whole cast at once, for thousands of frames, and take
   the minimum distance for every PAIR. The envelope is `BODY_R*2` = `.52`.
   Drive the guest across the service lanes while you do it: the tightest
   encounters are the ones nobody stages.
3. **A STATION is stricter than a route.** A waypoint another body walks
   through for a second is a passing encounter and steering handles it. A
   spot where somebody STANDS for minutes is a wall. Check every new resting
   position against every point of every other agent's paths, and keep
   `.8` m: the waiter's post shipped 21 cm from `ICE_CARRY`'s last waypoint,
   so the courier's delivery target sat inside a body that never moved and
   he circled it for ever. The courier never yields, so nothing could
   resolve it.
4. **Write the numbers into the commit.** "It looks fine" is how the waiter
   shipped walking through a customer.

Three mechanisms keep bodies apart, and they are not interchangeable:

- **`steerAgents()`** (in `walkLayer`) is the one that actually avoids: if the
  direction of travel points into a body within `AVOID_R`, it takes the
  tangent. Same shape as `steerAround()`, which has done this for furniture
  since the beginning. Swerving cannot deadlock. It runs for every body walking
  to a TARGET — **the guest included on a tap**; only the arrow keys (the
  `a.ctl` branch, a route that argues with the keys is worse than a bump) and
  the pilot (a planned route) bypass it. Until October 2026 its comment said
  "not applied to the guest", which was only ever true of the keys (and,
  since 530aa6c, of the pilot). On a tap he does not steer round a SEATED
  body — furniture, which his plan and the separation already handle — nor
  round somebody stepping aside for him (`yieldT`), and when the side he
  holds runs back against his heading he chooses again, and if it still
  does he stops and lets them by instead of walking off with them.
- **`separateAgents()`** (end of `animateAgents`) is the safety net, not the
  rule. It can only say "you are already inside someone, come out". On its own
  it holds two bodies at arm's length, grinding, because both are still pulling
  towards their waypoints. Its push is in metres per SECOND, never per frame: a
  per-frame cap silently becomes a per-frame speed and loses the race to a
  walker as soon as the frame rate drops.

- **`yieldToGuest()`** (in `behaviourTick`) is for the case neither of the
  others covers: a body that is STANDING has no route to bend, so before this
  existed the player walked into it and the separation pass slid it, feet
  still, like furniture. It steps off the line, waits, and walks back to its
  mark. Only bodies with nowhere else to go are eligible — hijacking the
  `walkTarget` of an agent whose own tick drives it is overwritten ten times a
  second.

**Plan A is the route; plan B is the way round whoever is on it — and the
other body is choosing its plan B at the same instant.** `steerAgents` splits
on whether the obstacle is closing: a body merely in the way is furniture, so
take the cheaper tangent; a body walking AT you is a negotiation, so both take
the tangent on the SAME side of the line between them, which is opposite in
the world for the two of them. Neither has to know what the other decided —
the geometry decides, identically, for both. WHICH same side is
`t·(my heading − his)`, the side they are already sliding apart on — both
compute the same number. With side 1 always, a crossing at an angle turned one
of the two back the way he came (Oct 2026: a guest whose tap lay south-west
walked a metre north beside a sitter heading north). Letting each take "the
tangent that goes my way" is what put the courier inside the waiter: two
bodies choosing the same gap. The choice is committed for ~1 s, because
re-deciding every frame as the angle drifts is what makes two people shuffle
in a doorway. "Closing" and "his heading" are read off where he is
GOING (`walkTarget − pos`), his `yaw` only when he has no target: until
October 2026 the test compared positions — `|Δ|²`, never negative — so it
was never true and every head-on was the mirror this paragraph describes;
and a yaw lags its walk (a waiter setting off still facing the table he
served walked the guest along beside him). Read off targets, the cast
without the guest went from 2.0 give-ups per 600 s to 0.

**Nothing may orbit.** A steering rule with no way to give up will circle a
body that never moves: every approach is deflected, the waypoint behind it is
never reached, and the route never ends. `steerAgents` counts how long it has
been turned away and, past `STUCK_MAX`, walks straight at whoever is in the
way and lets the separation pass part them. Better a shoulder brushed than a
delivery that never arrives. **The count belongs to the ENCOUNTER, not to the
side chosen in it, nor to one body**: for five weeks the record was thrown
away every `DETOUR_HOLD` (1.1 s) and rebuilt at zero against the same body, so
the count never passed 1.1, `STUCK_MAX` (2.4) was unreachable and none of this
ran. The hold re-opens the choice of side and nothing else; a second body
taking the first one's place carries the count on; the encounter ends when
nobody has been in the way for `DETOUR_FREE`, or when the walk does (a count
left over rode into the next walk). The give-up trusts a push, so two never
give up: **the guest** — the separation's first pass moves whoever he walks
into (bar the courier and a seated body), and walking at them shoved the
waiter into the stroller; his tap order has its own guarantee, below — and
**anyone facing a body `separatePass` cannot part from him**: the courier and
a seated customer are both fixed, and a count carried in from another body
would have walked him straight through her. A guilty pattern to look for in a
probe: a value that climbs and resets on a fixed period. The guest's tap
orders are PLANNED (`tapTarget` / `tapPlan`: a 5 cm grid of every point 8 cm
clear of the furniture, built at load, filled breadth-first from where he
stands; the target is the reached point nearest the tap, re-resolved if it was
given before the grid existed). Pushing the tapped point out of the furniture
is not a target: it slid into the corners where shapes meet and into a pocket
sealed on every side. **A corner is passed only when the next leg is clear
from where he stands** (`tapLegClear`): corners sit 8 cm off the furniture,
and turning at .2 put him on the window bar's face for up to 2.2 s, and a new
leg re-opens the side `steerAgents` committed to for the last one. A second
without getting 5 cm closer to his corner asks who is in the way (`orderTick`;
three tries at most; ten ticks of .1 are 0.9999999999999999, so the test is
`>1-1e-9`): somebody standing on a target he is close to — it is taken, he
stops; somebody STANDING within a metre — closed off on the grid and planned
round, since a deterministic plan drew the same line into the same body three
times, and dropped at once if that leaves no way; only walkers — he keeps the
plan and lets them by (closed off, the waiter's last position sent the new
plan after him); nobody — the furniture, re-planned, dropped if that is the
same line again. Seated bodies are never closed off: her seat is in the grid,
and the rest of her shut the window corridor.

**A seated body is furniture.** `seated(a)` is `rootY<0 || a.sit`, which is the
pose layer's own definition — and it must be, because the second copy of that
test used `-.05` while the stool customers ride at `-.01`, so the drinker and
the reader read as standing, the give-way rule walked them off their stools,
and they slid along the window bar at seat height with a walk cycle fighting
SEAT_POSE. A seated body is never pushed and never asked to move. Anything
that DOES move one owes it what `tickLeaving` already does: stand it up
(`a.rootY=0`) first.

**The guest is never pushed** — unless what he walked into cannot move either.

 He is the player; being shoved by the scenery
reads as a bug. Whoever he meets takes the whole correction.

Only a body in MOTION takes a push, or the standing trio (`.85` m apart) drifts
apart for ever. The courier never yields — his route threads authored
clearances. Under one body radius, everyone moves regardless: at spawn `walkK`
is still damping up from zero, and two arrivals sharing the doorway would
otherwise sit merged waiting to be considered movers.

**A body caught between two that will not give is squeezed** — the guest or
the courier pressing the waiter into a customer in her chair, or into the
stroller reading the menu. The first pass pushes it out of one and into the
other. `separatePass(dt,true)` runs a second time over what is still
overlapping, and there everyone who is not seated and not the courier gives,
the guest and standing bodies included: that is the "cannot move either"
above. And the courier gives the centimetres the furniture takes back from a
guest he shoved into a table (end of `separateAgents`). Measured (Oct 2026,
2 h of scene, guest tapping at random): 0 frames under `.515` in the room,
where the first pass alone left 161, down to `.439`.

## Measure it, do not look at it

Almost every real defect this file has produced was invisible to reasoning and
obvious to a measurement. Three that cost hours:

- **The televisions had no left edge** because the back WALL was 7 mm in front
  of the bezel's far bar — both sets are angled into the room, and an angled
  panel swings its far edge backwards further than its standoff. Every numeric
  test passed (outer box centred, hole edge exact, borders symmetric) because
  none of them asked whether something else was in the way. What found it:
  tinting the picture magenta and rendering the set alone.
- **The barista's whole coffee routine was unreachable code.** `setMode()`
  raises `onModeEnter`, every `setMode` is called from inside the switch, and
  the old code cleared the flag on the last line of the same tick. Read the
  flag once at the top of the tick and clear it there.
- **`gazeAngles()` rotated the wrong way**, so half the room looked away from
  what it was aiming at — 177° off at yaw `-1.83`. Invisible at yaw 0, which is
  why it survived. Plant a target at a known bearing and measure the error;
  a value that is IDENTICAL for everyone is a clamp, a spread is a bug.

Useful probes live in the session scratchpad, not in the repo: headless
Chromium + Playwright, `window.__vc = {...}` injected by rewriting the response
just before `animate();`, then read positions and world transforms directly.
Note the software renderer runs at ~5 fps and `dt` is clamped to `.05`, so
**scene time advances at roughly 0.28× wall time** — never time anything with
`clock.elapsedTime` against a wall-clock loop.

## Fast — what bites (fluidity, 2026-12-28)

- **A computer that has seen the café once lies about how long it takes.**
  Compiled programs stay in the system for weeks, across profiles and private
  windows. Everything timed here for months said 4 to 6 s; a first visitor, and
  everybody after a push that touches a shader, waited 20 s in Chrome and 24 in
  WebKit. `node tools/perf/visite.mjs --froid` shows a first visit without
  deleting anything; `--tout` before any push that touches the scene, the
  loading or a shader (four minutes, the machine doing nothing else). It fails
  when slower than its limits. The workflow cannot: no graphics card there.
- **Simon's browser is WebKit.** Chrome compiles beside the page, WebKit in it.
- **Programs are launched through one queue** (`warmPrograms`, `QUEUE`, six at a
  time) while the wake-up screen is up, then drawn once into a 4 px target
  (`warmUp`): linking is half of the work, the first draw the other half, one at
  a time. Sixty together starved the browser itself, which could not paint a line
  of text for 2 s. What is not in sight is launched in the wings, after.
- **Never make a material before what it reads is set.** Simon's skin was made
  one line before `rig.wear`, and his trousers lost their folds: no error, no
  test, seen only by comparing the reference views. Compare them
  (`tools/vues/`), by eye, after any change of order.
- **The lighting is written once per program** ("THE LIGHTING OF A PIXEL,
  WRITTEN ONCE"), not fourteen times as three does it. A new light needs nothing; a point light that
  casts a shadow would (none does).
- **A canvas is painted by the processor** (`willReadFrequently`, set for all of
  them): on the card, the first brush stroke waits for the queue of programs.
- **People are sewn in a worker** (`SEW`, `sewAhead`), from the text between
  `people:begin` and `people:end`. Code in there may only use what the page lends
  it (`LEND`); `test/couture.test.js` names what is missing.
- **At rest the page draws one frame in two** (`atRest`): a card open, the CV held
  up. A tool that calls `animate()` once and reads the canvas gets a black
  picture half of the time. A test that leaves the welcome card open measures a
  café at rest. And `requestAnimationFrame` counts 60 either way: count what is
  drawn.
- **To cost one thing in a frame, alternate with and without, A B B A, with a
  control that changes nothing.** A first version of that measurement gave 6 ms
  to "nothing", and every figure taken with it was wrong.
- **`navigator.webdriver` skips the wake-up screen, the stories and the
  governor.** A harness hides it, or it is not timing what a visitor gets.
- The published files are renamed with a hash and kept a year by `sw.js`; the old
  names stay online beside them. `FILE(name)` (`VC_FILE` before the
  scene) gives the address: never write a
  file's name straight into a `fetch`.
- Each visit says once how it ran (`VCPing.perf`): Jarvis shows it.

## Vehicles: what they mirror, what they stand on (2026-12-29)

- **The street is photographed for the cars** (`REF`, `refTick`, "THE STREET,
  PHOTOGRAPHED"): two cubes, 1024 px a face (512 on a phone), east from the empty
  bay, west from the middle of the road; one face a frame, a second after the
  opening, and again at closing. A material reads them with `ref:1` in its
  `streetMat` options. Taken any earlier, it makes a first visitor wait for the
  street's programs. `?noref` leaves it out.
- **`ref:1` splits a program off** from the ones that share its text, and a program
  more is waited for by a first visitor. Only what shines has it (paint, glass, rims,
  lamps, vans, chrome); the plates and the black plastic do not.
- **It is cleaned bit by bit before use.** One NaN, on the edge of a bar behind the
  shopfront and in WebKit only, went down the mips and came out as black blocks
  over a car. Chrome showed nothing: look at the cars in WebKit before a push.
- **A street material is multiplied by `uGain`**, and so is the photograph:
  `stRef` divides by it once.
- **The parked cars have shadow maps of their own** (`uShF`, two windows on one
  sheet), read before the street's. A car parked outside those two windows falls
  back on the coarse one.
- **A plate is one number a vehicle** (`PLATES.n`): `placeCar` returns its slot, the
  van's back uses the same.
- **`carGroundTex` is worked out from the plan** of each type (`groundPlan`): a new
  type needs its line there. Its material has `fog:false`, or the shadow turns into
  a pale halo at night.

## Geometry gotchas

- **`ExtrudeGeometry` with a `Path` hole is not safe here.** Punching the TV
  bezel that way triangulated the front cap with the left bar missing. Four
  boxes tile a frame exactly and cannot be triangulated wrongly.
- **A prop parented to a wrist inherits the whole arm chain.** The waiter's
  tray became a blade held edge-on. Props that must stay level live in the
  scene and are driven from the joint's world position with their own rotation.
- **The model bakes world coordinates into the vertices**, so a mesh from
  `cafe.obj.txt` starts at position 0 and moving it is an OFFSET, not a
  placement. To move one at all it has to be in the `SPECIAL` set, or it is
  merged by material with every other object sharing it.
- **`tex/*.png` are stored v-flipped** (`flipY=false` cancels the exporter's
  own flip). Repaint one and bump `LABEL_TEX_V`, or returning visitors keep the
  cached old one for hours.
- Forward kinematics rotates a joint without ever shortening the body hanging
  from it: bending hips and knees in place leaves a character hovering. That is
  what `a.dip` on the root is for.

## The design pass (2026) — how the room is dressed now

[`DIRECTION_ARTISTIQUE_2026.md`](DIRECTION_ARTISTIQUE_2026.md) is the brief. The
mechanics that bite:

- **The loader dresses the model by role, by object name**: `REMAT` (object →
  material), `HIDE` (dropped at parse), `CAPTURE` (bounding box kept in
  `CAFE.boxes`). Add a rule there, never in the OBJ.
- **Rebuilt furniture is placed from `CAFE.boxes`, never from typed
  coordinates.** That is the whole reason the design pass needed no route
  audit: every seat, table and stool is the model's own footprint. Anything
  NEW that stands on the floor is a station for the audit rules above — the
  Strelitzia's leaves were measured against the dancer's spot and the guest's
  ring before it shipped.
- **So is the guest's collision with it** (`tableBlockers`, called from
  `buildAtelier`): one chain of circles per table, from the table's
  `R + BODY_R` to each chair's `.55`. The circles used to be typed, for the
  map of 2026-08-12; the map of 08-15 moved three tables and for seven weeks
  the visitor walked through tables 3 and 4, 5 cm into table 1 and through
  five chairs while a circle guarded empty floor. The cabinet is read off the
  model too (`armoire_socle` → `GUEST_RECTS[1]`; its old right half was
  table 4's circle), and so is where the window bar ends
  (`plateau_table_haute` → `GUEST_RECTS[0][3]`, 2.721: it stopped at 2.5,
  under the top; BODY_R further would seal the notice-board corner against
  the cabinet's rect). What is still typed in `GUEST_BLOCKERS` is not a box:
  Simon's table with Simon, the plant's leaves, and `dressLife`'s three
  floor objects (umbrella stand, radiator, extinguisher).
- **`LatheGeometry` profiles run counter-clockwise in (r, y)** — out along the
  bottom, up the side, in across the top — or the faces wind inward and the
  object renders inside-out (the stool cushions did). `lathe()` also snaps the
  axis normals, or domes shade as pinwheels.
- **Never feed a `ShaderMaterial` to `PMREMGenerator.fromScene`.** The sky shader
  came out as NaN: every material using that environment rendered black and
  bloom smeared it into black blocks. The street dome is vertex-coloured.
- **The environment map is the room's fill light**, not decoration. Any change
  of lighting state (closing time) must rebuild it — `buildEnvironment(true)`.
- **Light maps need `uv2` AND their own material instance.** A shared material
  carrying a light map applies it to meshes with no `uv2` as one constant
  sample (that is why the front wall does not share the left wall's limewash).
- **The *Work experience* panel hides a shadow.** The front wall's baked map
  still holds the black silhouette of the plaque that hung there (x 1.305 to
  1.735, y 1.515 to 2.045); the panel covers it exactly. Move or shrink the
  panel only with a re-bake of `gi/`.
- **A readable without a line in `ABOUT` has no bubble text, no rank and no
  topic**, and one without `DOT_AT` gets its gold dot at a default corner. The
  cards (`it.card`) are laid out again at the width of the screen
  (`cardSize()`): check a new one at 320 px, 375 px and lying down.
- **Code that runs before `loadCafe`** (the plaque, the press frames) cannot use
  `CAFE.mats`, `mtx` or `Batch` — temporal dead zone. `galleryFrame()` exists
  for that.
- **The fitted ACES holds the darks down** harder than the one-liner it
  replaced: grade offsets that were harmless before clip walnut, bronze and
  smoked oak to pure black (the night grade's exposure had to move).
- **Contrast is an S-curve on LUMINANCE, in perceptual space** (`compMat`,
  environment audit lot 1, 2026-12-22). The per-channel linear one it
  replaced clipped everything under ~46/255, green and blue first: 67% of
  the floor's dark pixels were red, a quarter of the closed room was black.
  Never go back to `(col-pivot)*k+pivot`. The vignette is applied BEFORE
  the film curve for the same reason. `tools/vues` prints the black and red
  shares for sixteen fixed views: run it, before and after, for any change
  to the light, a grade or the post chain.
- **Hex colours are LINEAR here** (r134, no colour management): `0x3e4246`
  renders as a light grey, not an anthracite. A surface meant to look dark
  needs a genuinely dark hex (the fridge interior is `0x1c1f22`). Vertex and
  instance colours are linear too — convert sRGB picks with
  `convertSRGBToLinear()`.
- **The interview shot is a shift lens** (DA audit phase 1, 2026-09-29): the
  camera looks level at its target's height and `setViewOffset` slides the
  frame down, so verticals stay vertical; `levelK` blends it off for the
  chase. Two traps: `setViewOffset` REWRITES `camera.aspect` as
  fullWidth/fullHeight (pass the aspect, or the picture is squeezed square),
  and anything rebuilding view positions from depth must add the
  off-centre term — SSAO's `uOff` is projection `[8]`, `[9]`.
- **On that shot the aim is a crop, not a move** (framing batch,
  2026-12-21): because the lens stays level, changing `camTarget.y` or the
  fov slides or tightens the frame and changes nothing about what hides
  what. That is how portrait was reframed (aim 1.06 → .74, fov 66 → 62)
  without re-projecting the globes. Moving `camBase` is the other kind of
  change. The lifted sheet (`paperUp`) is hand-placed per fov: change
  portrait's lens, move it so it keeps its size.
- **The letterbox height is `--bar`**, not `9vh`: 9vh in portrait,
  `min(9vh,4.9vw)` in landscape. The captions' `bottom` reads the same
  variable — a literal 9vh there leaves them floating over a thinner band.
- **UI drawn in the scene is unlit gold, converted** (seat marker,
  `readGlow`): `new THREE.Color("#f0b64a").convertSRGBToLinear()`. The bare
  hex is read as linear and comes out cream. `readGlow` is ONE mesh for
  every wall document, `depthTest:false` (a depth-tested edge lights up
  inside the moulding) and a `MeshBasicMaterial` with the marker's defines,
  so the first hover compiles nothing. It skips the jukebox.
- **Where the bar's globes hang is measured** (`BAR_GLOBES`): from every
  gameplay camera (desktop, ±.10 parallax, portrait) only x −.22..0 and
  x 2.77..3.19 clear both the left TV and the menu. Move the shot or either
  of those, re-project before moving a globe. The model's cables are HIDE'd
  (each globe's stem runs to the rail) and its bulbs are offset into the
  globes; the third bulb is hidden.
- **The parser can bake a half-turn** (`parseOBJGroups`' 4th argument): the
  espresso machine's parts (`MACHINE_TURN`) turn about their body's centre
  at parse, so they still merge by material — no SPECIAL, no extra draw call.
- **`mergeGeos` keeps vertex colours** (white where a part has none), so
  baked-colour props (`croissantGeo`, `painAuChocGeo`) batch like anything else.
- **The room's light is BAKED** (DA audit phase 2): floor, ceiling and four
  walls (and the bar's front) carry Cycles light maps (`gi/*.jpg`, pipeline and weights in
  `gi/tools/README.md`). Mixed lighting: the bake is the sky, the
  non-three.js emitters and the bounce of the real-time lights; on those six
  receivers it REPLACES the indirect diffuse (`giPatch`), the lights' direct
  light stays live. **Move a wall, the counter, furniture or anything that
  stands on the floor and the maps must be re-baked** — they would show the
  old shadows. The export skips multiply/additive materials (the furniture
  blobs once baked as white emitters) and the blobs are hidden once the
  floor's bake is on (`FURN_BLOBS`). `?nogi`, `?gigain=`, `?noprobeenv` for
  comparisons. **The maps' outer texels hold the light OUTSIDE the room**
  (the receivers run on under the walls): `giPatch` stops the lookup just
  short of them (`GI_PLAN`, `GI_WALL`), or every corner gets a white line.
  It also writes .5 in alpha, which halves SSAO on the baked surfaces —
  the bake already has the furniture's shade.
- **Three more things are in the bake since the environment audit's lot 6**
  (2026-12-22). (1) The counter's reeds are a seventh receiver
  (`GI.recv.counter`, uv2 unrolled west end / front / east end; bake.py's
  `sheet`s must match). (2) `SONDE`: 840 light probes in six directions, one
  3D texture; `sondeRoom()` patches every opaque standard material standing in
  the room to read it instead of the environment's diffuse. People, glass and
  the street are left out; a material created after `sondeRoom()` keeps the
  photograph. Its cache key is read BEFORE `onBeforeCompile` is replaced (the
  default key is that function's text, and every patched material would share
  one program). (3) `gi/nuit/`: the closed cafe's own set, fetched at closing
  (`giNight`), swapped in once whole. Each map has its own range (`GI.max`,
  `GI.maxN`, `SONDE.max`): **paste what `encode.py` prints, or the room
  changes brightness, and bump `GI.rev`**, or a browser that cached the old
  maps reads them on the new scale. `?nosondes` turns the probes off.
- **The steel reads its own photograph** (`PROBE_BAR`, taken in front of the
  machine), the floor and the glass the room's (`PROBE`).
- **A half-size pass must snap its depth reads** (`uFull` in `aoMat` and
  `aoBlurMat`): its pixel centres land exactly between four depth texels,
  "nearest" then flips by rounding, and flat walls grew regular stripes.
- **With the bake on, `scene.environment` is a photograph of the room**
  (`captureProbe`, re-taken at closing time), not the "maquette": people and
  furniture take the baked room's light. The floor and a reflection layer
  over all glass read it BOX-PROJECTED (`boxProject`) — anything that edits
  `envmap_physical_pars_fragment` on those materials must keep that patch.
- **The barista's aisle is 61–69 cm now**: the back bar, the grinder and the
  cup stacks on it are HIDE'd and the counter lost 12 cm on HER side at parse
  (`COUNTER_BACK`, the captured boxes follow). Its face, the stools, the
  laptop and every route are where they were. The counter stool in front of
  the till is gone (nobody sat there).
- **Outside there are passers-by** (`PASSERS`, kind `passer`): three real
  bodies on the café's own west pavement, x -4.35..-5.85 (a metre off the
  young trees), never inside, never recruited by the jukebox (its crew is a
  fixed list). They stand at the pavement's `.15`. Bikes, a terrace and an
  A-board stand outside the storefront, measured off the courier's lanes
  (bikes 2.8 m, terrace 1.4 m, A-board 2.1 m) and out of the door's swing.
  The street's sun is the room's sun now (west, late afternoon).
- **The espresso machine is built in code** (`buildMachine`): the model's
  body, lid and facade are HIDE'd; its groups, portafilters, wand and gauge
  stay (MACHINE_TURN). Steel (`inox`, the machine's polished panel) reflects
  the photographed room box-projected, not STEEL_ENV, once the bake is on.
- **Shadow maps are NOT re-rendered every frame** (`renderer.shadowMap.
  autoUpdate=false`, `needsUpdate` one frame in `SHADOW_EVERY`: 2 desktop,
  3 phone — DA audit phase 4, the mobile budget). Anything that makes a
  shadow change in a single frame and must show at once (a light switched,
  a caster teleported) sets `renderer.shadowMap.needsUpdate=true` itself.
  Far eyelids are hidden (`cullLids`, `EYE_FAR`); on a phone small casters
  lose `castShadow`.
- **The room has NO sound, on purpose.** The synthesised room tone, walla
  and bar cues of phase 4 ran live for one day and Simon had them taken
  off (2026-09-30, "je ne veux plus de bruit de fond"). The page's sound is
  Simon's voice and the jukebox; the mute is "Mute Simon's voice" again.
  The synthesiser (`ambBuild`) lives in `film/sound.js`, for the trailer's
  score only. Do not bring a room sound back without asking him.
- **The post chain renders at a scale of the canvas** (THE RESOLUTION
  GOVERNOR, `RES`, `resTick`): the frame is fill-bound (~8 ms a megapixel
  on an M4 — a full-screen Retina window ran 24 fps), so `allocTargets()`
  sizes every target at `RES.s` × the drawing buffer and the present pass
  upscales into the canvas. The scale follows the mean frame interval (capped at 100 ms a
  sample) over 48-frame windows: under 45 fps it drops, holding the
  display's rate it climbs one step on trial, a failed step is never
  retried. Since 2026-12-28 the ladder also sheds **content** (`CONTENT`:
  lighter bodies nearer, shadows and the television half as often, far people
  every other frame, then the AO, last one passer) before the picture turns to
  mush, and remembers its step for the next visit (`vc:res`). `?leger`, or the
  button of the help card, asks for the light picture for good (`vc:light`);
  `?leger=non` refuses it. Three traps: **never resize the canvas to save pixels**
  (`setPixelRatio` froze the page 0.6–1.1 s each time; reallocating targets
  is free); **a new full-screen pass must work in `vUv`** at the target's
  own size, never `gl_FragCoord`/canvas size (dither aside); and **any
  offline render passes `?fullres`** or runs under automation
  (`navigator.webdriver`) — at 5 fps in SwiftShader the governor would
  shrink the film. The rAF shim harnesses, which run frames back to back,
  read nothing like a vsync'd browser: never tune the thresholds on them.
  **A big canvas does not start at 1** (2026-12-18): the starting step is
  seeded at boot from the pixel count (`RES_SEED_PX`, 2.3 Mpx through the
  chain — what an M4 holds at 60 fps), before the first `allocTargets()`,
  so `RES.L` exists from boot whenever the governor is on. A seeded start
  climbs on two good windows instead of six (`RES.fast`) until its first
  step down. And **a step on trial is judged at 52 fps, not 45**: at 45 a
  climb that cost the display's rate (60 → 49 fps) passed and stayed.
  **The resume held up to read is exempt** (`resPin`, driven by `readK`):
  at the .52 step its 7-px body copy was a smear (Simon, 2026-10-05, "le CV
  est trop flou" — mean gradient 8.7 against 34.8 now). While it is up the
  scale is pinned to 1 and the governor stands down, FXAA is skipped (it
  softens type: 21.8 → 29.7 without it), barrel and CA go to 0 (`uLens`),
  the page's map takes a −.5 mip bias (`paperBias`), the mouse parallax
  stops, and the sheet stands square to the shift lens's vertical image
  plane (`paperRead.yaw`/`rot` — it used to be 12.4° off on desktop). Any
  new softener in the post chain must stand down on `readK` too.
- **The end of the chain is composite → FXAA → present** (sharpness pass,
  2026-12-18). FXAA runs at the governor's resolution and is the
  edge-walking kind: the short "console" one it replaced notched the menu
  board's type, and only the composite's grain was hiding it — **do not
  swap it back, and do not judge an AA pass with the grain on**.
  `presentMat` is the one pass at the canvas's size: Catmull-Rom upscale
  (skipped at scale 1), FSR's RCAS limiter for the sharpening (`uSharp` =
  the grade's `sharp`, raised as the scale drops — `SHARP_UP`), then the
  grain and the last dither. **Grain and sharpening live there, not in
  the composite**: both belong at the screen's pitch. The grain is added
  in linear light (square, add, root) and **in proportion to the light
  there is** (2026-12-22): a fixed amount on black became specks of up to
  40/255 on everything dark. `NOISE_TEX` is a real blue-noise
  tile built offline; read it at texel centres when it is a dither.
  **`QUALITY` no longer looks at the window's size**: "low" is touch or no
  depth texture, nothing else (a 1280×680 laptop window used to lose AO
  and DOF for the whole visit, on a frame that is cheap precisely because
  it is small). What a desktop cannot afford is found by the governor:
  its ladder `RES.L` is nine resolution steps then the effect steps of
  `fxApply()` (AO off, then bokeh off and a two-mip bloom) — resolution
  FIRST, measured: the lit room is 2 ms a megapixel, the whole post chain
  a quarter of that. `RES.L[i]` is `{s,fx}` now, not a number; change the
  level with `resSet()`, never by writing `RES.s`. The bloom is six mips
  weighted to sum to 4 (`BLOOM_GAIN`); `hal` is the halation, the wide mips
  read once more and tinted warm.
- **`blit()` turns `autoClear` off, and must** (environment audit lot 10,
  2026-12-22). `renderer.render()` wipes its target first otherwise, additive
  or not: until that day every step of the bloom's way up erased the level it
  was adding to and the café had no bloom at all (.005 for 1.8).
- **Alpha in `RT_HDR` is a mark, not an opacity**: .5 = baked receiver (half
  the SSAO), `STREET_A` .25 = keep out of the bloom by day (the street, the
  sky, the resume's sheet), 1 = the rest. So what is drawn OVER the street
  must leave alpha alone: the pane blends it Zero/One, the sheen is
  premultiplied with an alpha of 0 set AFTER `premultiplied_alpha_fragment`.
- **A street material pays for no lamp of the room**: `noRoomLights()`. Same
  for anything that only reflects. A pane that fills the frame costs what a
  wall costs: two of them were a third of a look at the street.
- **`#ifdef OPAQUE` in r134 speaks of the texture format**, not of the
  material: test `m.transparent`.
- **The SSAO reads distances off `RT_AOZ`** (half size, one float), not the
  depth buffer.
- **Never call `renderer.compile()` bare — call `warmPrograms()`** (budget
  pass, 2026-12-18). r134 keys a program on the output encoding of the
  render target bound *when it is asked for*: compiled with nothing bound,
  a material gets the canvas's sRGB variant, which nothing draws (the
  scene pass draws into `RT_HDR`), and the real one still links on the
  frame the object first shows. That is what the chase's own "compile
  now" was doing: 25 dead programs at load, and a 40–70 ms frame when the
  bike, the hero or a road sign appeared. `warmPrograms()` binds `RT_HDR`
  and compiles transparent double-sided materials as the two sides r134
  draws them as (back, then front — two programs, neither of them the
  double-sided one). It runs once behind the wake-up screen; **whoever
  builds something late that starts hidden calls it at the end of the
  build** (`chaseRider`, `buildHero`). A scene of its own warms itself by
  drawing: `tvBuild()` renders every story's set once, with the tone
  mapping and target `tvRender()` uses. Check with
  `renderer.info.programs.length` over a visit: it must not grow (≈120
  by day; it was ≈200). Known remainder: `closeCafe()` turns the two
  shadows off, which re-links every lit material (≈55 programs, at load,
  behind the wake-up screen) and leaves the chase to link 5 on its first
  night pass.
- **Opaque draws go front to back** (`renderer.setOpaqueSort`, same pass):
  three's default order is by program, i.e. by the order materials were
  made. Same picture to the pixel in the seated shot, 0.7 ms less. If two
  opaque surfaces are ever exactly coplanar, the winner is no longer the
  one created last — offset one of them, as the room already does.
- **The people's shader spends by the pixel** (`realShader`, `vcPx` =
  metres of body under one pixel): pores and weave fade out between 1.2
  and 3 mm a pixel, folds and the face's blotches between 6 and 12, and a
  faded term is not computed. A new procedural detail on the people gets
  a fade of its own, sized on its wavelength, and its height goes in the
  `if/else` — slopes are taken outside the branches. **Where the people's
  cost really is** (M4, seated shot, 2880×1800 canvas, frames back to
  back, 2026-12-20): hiding every regular's body gives back 1.5 ms at the
  .61 step and 2.9 ms at scale 1. About 0.7 ms of that is their triangles
  at either scale — 360 k a frame on average, the shadow maps' share
  included, at 0.19 ms per 100 k — and the rest is their pixels: 0.8 ms
  at .61, 2.2 at scale 1. The triangles were tried: a LOD2 past 6 m
  (below) took 45 k of them off the average frame and returned under
  0.1 ms, inside the noise of a paired, interleaved measurement; worn at
  EVERY distance, which shows, it took 198 k off and returned 0.4 ms. Do
  not ask for a lighter level. The pixels were tried next (same day,
  the comments in `realShader` have the detail): everybody who wears the
  people's material — Simon included — is 15 % of the seated picture and
  1.65 ms of 9.6 at .61 (3.6 of 21 at scale 1), of which the direct
  lights are 0.7, the room's reflection 0.55, the micro relief and the
  folds 0.33, the bay's edge and the nap 0.2. The first two are three.js's
  physical lighting, the same code every lit pixel of the room runs: a
  person's pixel costs about what a table's does. Two things were ours to
  take back, both without moving a pixel: the shadow lookups a person
  paid and threw away (below), and a noise evaluated for an elbow's fold
  on every pixel of cloth — 0.23 ± 0.06 ms a frame at .61, 0.28 ± 0.07 at
  scale 1. What is left on the people is three.js's, or is the look. The
  street is the other cost: 270 k triangles drawn through the bay, against
  74 k for the room — asset work, measured and not started. And one frame
  in two redraws a shadow map: 480 k triangles more on that frame.
  What measuring ruled OUT, so nobody tries again: the TV studio (0.07 ms
  a frame, and a screen is in the seated shot anyway), the shadow maps
  (0.35 ms a frame for both), `animateAgents` + `updateLife` (0.07 ms).
- **The sun comes through a tree, and the tree is in the shader**
  (`winDir`, light batch 2026-12-20): a second patch on
  `lights_fragment_begin` multiplies the directional light by a foliage
  pattern drawn in the light's own space (`vDirectionalShadowCoord`, back to
  metres through `SUN_BOX`; `LEAF_Y0/Y1/K`). No texture, no uniform. After
  touching the pattern, look at all four walls, not only the floor. **The
  flag is the sign of `winDir.shadow.radius`, and its value is the sway**
  (`-1-d`): PCF is symmetric so it filters like 1, our PCFSoft reads the
  sign as "the sun" — do not "fix" it to a positive value, and do not give
  another shadow-casting directional light a negative radius. `sunSway()` slides the light and
  its target together, by whole shadow texels (a fractional slide makes
  every shadow edge crawl); it stops under `RM` and at night. Anything
  that moves `winDir` must go through `SUN0`/`SUNT0`, or the sway
  overwrites it on the next frame.
- **Wood is laid with `woodUV`, seats with `cushionGeo`** (environment audit
  lot 3, 2026-12-22). The grain is drawn along v and three's own uv put it
  across every rail and edge: any new board goes through
  `woodUV(geo, longAxis, tilesPerMetre, ou, ov)`. `MATS.cuir` and
  `GUEST_PAD` are `vertexColors`: a mesh on them WITHOUT a colour attribute
  renders black. Cushions keep their crown at the old seat height, which is
  what `seatPelvisY` was measured on. There are some thirty of them, drawn
  three times a frame: their first, finer cut cost .6 ms.
- **`CHAIR_LEFT` turns only the chairs nobody sits on** (seat 1, the spare one at
  Simon's table, is pushed in 20 cm: it stood in front of his legs from the side). Seats 0, 2, 3, 8, 9
  are `SIT_SEATS`/Simon's, 7 wears the jacket. A push goes toward the table.
- **The cabinet and the fittings are built, not parsed** (`buildCabinet`,
  `dressJoinery`): the model's `armoire_*` structure, skirtings and
  `chant_table_haute` are in `HIDE`, read through `CAPTURE`. The LED mesh is
  re-registered as `CAFE.meshes "m:ampoule"` because the disco tints it by
  that name; the glow on the back reads the same material's emissive.
- **The two walls are one field of brush strokes** (`PLASTER`, environment
  audit lot 5, 2026-12-22): `paintPlaster` (colour), `plasterRelief`
  (normal and roughness) read it, so they agree. From the plaster scan only
  the grain is taken (`scanFine`): its own stains are what made the limewash
  look damp and the olive mossy. Hues in `WALL_LOOK`, chosen by
  Simon over a lighter pair. `giPatch` leans the baked light on the relief (`giRel`) and
  dirties the foot and corners of the walls, for walls only.
- **The floor's planks are found in the shader** (`plankFloor`): it repeats
  the geometry of `paintChevron` in metres (columns .3, planks .15). Change
  one, change the other. Wear is `FLOOR_WEAR`, painted by `paintTraffic()`
  from the cast's own lanes: a lane that moves takes its wear with it.
- **A slab of travertine is one block**: `bevelSlabs` folds the top's uv down
  the edges. The bar's reeds are on a clone of `chene` with vertex colours,
  registered in `chene.userData.clones` so that scans reach it.
- **Albedo stays in .03-.85**: check with `tools/vues/albedo.js` after adding
  a material.
- **Every small printed thing shares one atlas** (`PRINTS`, cells in `PC`,
  environment audit lot 4, 2026-12-22): can labels, sandwiches, salads,
  prices, tags, beans, the sugar stick, the cloth. New small object: build
  it, pass it through `printed(geo, cell, colour)` and put it in a batch on
  `PRINT_MAT`; do not give it a texture or a material of its own. The atlas
  is repainted on `VC.fontsReady`.
- **The fridge is lit by its own material, not by a light** (`buildFridge`,
  `FRIDGE_MAT`): each surface adds its own colour times its vertex shade.
  The model's `frigo_*` interior, cans and sandwiches are in `HIDE`.
- **Crockery comes from `chinaCup`/`chinaSaucer`**, base at y 0, handle
  toward +x. Simon's spoon is a child of `saucer`, so that it leaves with it
  when the beers come out. The meniscus rings are unlit: closing time turns
  them down (`LIFE.meniscus`), or they glow in the dark.
- **Timing pages in a pair has an order bias** (up to .6 ms): measure A/B
  and B/A and take the mean before believing a tenth.
- **The sun only enters by the bay** (`SUN_MASK`, environment audit lot 2,
  2026-12-22). The plaster is `NO_CAST`, so the sun used to cross the walls
  and light two thirds of the room; the room was tuned on that false fill.
  `sunBay()` walks each fragment back to the bay's plane and tests it
  against the opening (y 1.1..2.4, z -3.24..2.3, x -3.28): move or resize
  the bay, change those numbers, and `SUN_BOX` (the shadow camera, cut to
  the same beam) with them. `winDir` is 1.9 inside the beam; the street and
  people out of it get `SUN_BODY` (.38) of that, i.e. the old .72: change
  one, change the other. (Since lot 7 the street's own materials take none of
  it: `streetInject` defines `sunBay()` as 0. Only the people out there still
  do.) What the room lost comes back through `GI.gain`
  (1.25) and `hemi` (.38), so a new bake needs its gain judged again.
  The ceiling raft's relief is in its vertex colours for the same reason
  (underside 1.32, flanks .55 to .3).
- **Desktop shadows are our own PCSS**, in place of r134's `PCF_SOFT`
  branch: 6 taps look for the blocker, 12 filter (read only in the
  penumbra). The key is a 17 cm lamp, the sun a .02 slope. Its constants
  (`KEY_*`, `SUN_*`) are baked in the shader from `keySpot` and `SUN_BOX`
  at load: do not animate the key's angle, distance or near plane. Exactly
  two lights may cast (the key, the sun); a third would be read as the key.
  Phones keep plain PCF.
- **Glass casts no shadow**: `glassM`/`waterM` are out of the maps, and
  `caust()` lays a faint shade with a bright core on the wood
  (`LIFE.caust`, one mesh, hidden at closing). It must fall ON something:
  Simon's table is a disc of .716 round (0,-.15).
- **People and the window** (`BAY_EDGE`, appended to `realShader`): an
  edge of light toward the bay (`uBay` = the shared `BAY`, 0 at closing
  time and for the television's people; `vWx` gates it to the room) and,
  on skin, a grazing sheen plus a bounce-light floor at albedo .085, added
  in brown. Without the floor the darkest skins of the cast are a black
  cut-out wherever the sun does not reach. A new set of people in another
  scene gives its material its own `userData.uBay={value:0}`.
- **A person's contact blob is not furniture**: `contactShadow(…,true)`
  keeps it out of `FURN_BLOBS`, which the floor's bake hides. (Until
  2026-12-20 every blob was in it, and the regulars stood on nothing.)
- **The sets' glow follows the feed** (`TV_GLOW`, `tvGlow()`): colour and
  gain per kind of story, measured once from `TVS.rt` on the bench. A new
  `art` in `TV_STORIES` needs its line there (it falls back to the studio's)
  — measure it, never `readPixels` in the page.
  What the light batch looked at and left alone: the light maps (smooth
  already — doubling them would sharpen nothing), the opal globes and the
  jukebox bulbs (limb darkening, hot centre and chaser were already in; the
  globes were burnt flat all the same, `GLOBE_E` .62 since lot 2),
  the key's shadow map (1.6 mm a texel on Simon's table). Floating dust
  stays out: Simon removed it.
- **Glass has no body** (materials batch, 2026-12-20). `glassLook(mat,
  base,edge,rim)` (above `dressLife`) replaces `output_fragment` on the
  glassware: alpha = `base` + Fresnel·`edge` + the luminance of the
  specular (a highlight is never dimmed by the opacity), and the last
  degrees of the silhouette are drawn dark. The material's `color` is near
  black and its `opacity` no longer reaches the screen — **keep it under
  .5**: that is how `captureProbe()` leaves sheer things out of the room's
  photograph. The panes (`MATS.verre`) are near black too: their reflection
  is the additive `PROBE.sheen` layer, and a pale body there is a veil the
  sun lights (it carried the foliage shadow across the display case). Never
  give a glass a light `color` again.
- **Cloth has a nap** (same batch, in `realShader`'s closing block, kinds
  1 2 3 7 8): a grazing term taken from the cloth's own colour and the
  room's irradiance, added to `indirectSpecular` — .7 on wool, .45 on kind
  7, .32 elsewhere. No uniform, no texture; it is the skin block's sibling
  and shares its `vcG`.
- **The walnut's scan is overlaid at .26**, not .42 (`applyScans`): the
  zebra was in the colour, never in the relief — leave `scanMaps` alone.
- **A light that gives a pixel nothing is skipped in the shader** (the
  `lights_fragment_begin` patch at the very top of the main script,
  2026-12-18): `RE_Direct` runs only when `directLight.visible`, which
  three.js already sets false when colour × attenuation is exactly zero —
  intensity 0, out of `distance`, outside a spot's cone. Same picture (a
  skipped light was adding 0 × BRDF); a third off the frame, because the room has twelve unshadowed
  point/spot lights and five of them (the jukebox gels) sit at 0 until the
  disco plays. Three things follow: **give every local light a `distance`**
  (an infinite one is paid on every pixel of the frame); **park a light at
  intensity 0 rather than toggling `visible`** (a change in the number of
  lights recompiles every lit program, a 0 costs nothing now); and **the
  patch must run before the first material compiles** — programs are cached
  by their parameters, not by chunk text, so a later patch does nothing.
  To time a pass, run frames back to back and close with a `readPixels`
  (rAF is vsync-quantised and the fanless Air throttles within a minute:
  only interleaved A/B in one page load compares).
- **The wake-up screen** (`#boot`, `VCBoot`, 2026-12-18 — Simon's line and
  his request→Raspberry Pi diagram): it covers the ~2 s the parser and the
  first shader compiles block the main thread. Everything that moves in it
  is `transform`/`opacity` on its own element, so the compositor keeps it
  alive while the page is frozen — do not animate SVG children, `left` or
  `width` there. `animate()` calls `VCBoot.done()` four frames after
  `CAFE.ready`; it stays at least `MIN` (3.2 s, two turns of the diagram),
  leaves at `MAX` (12 s) whatever happens, and `VC.textOnly()` kills it.
  Hidden in the markup and shown by its own script (crawlers, no-JS), off
  under `navigator.webdriver` and `?fullres` (film, og.jpg). `?boothold`
  keeps it up until a click. The backend it names is, as of this writing,
  the VPS of the README — the Pi is Simon's wording.
  Its **status board** is real: five rows (`gl`, `fonts`, `backend`,
  `room`, `people`), each set by the code that waits for that thing
  through `VCBoot.set(key,"ok"|"warn"|"err",text)` (`bootSet` in the scene,
  `bootRow` in the ping script, told after the switch is honoured). A new
  row needs its `data-k` line in the markup AND a reporter, or it holds
  the screen for `GRACE` (1.2 s) on every load. On localhost the backend
  row reads "no answer" — the CORS refusal, as expected.
  Its **counter and messages** (2026-12-21, Simon: "un % de chargement
  pour que le user sache où il en est, le but étant de le garder"): the
  number is a column of 0..100 moved by `translateY`, the bar a strip moved
  by `translateX`, the four messages (`.bmsg`, 4.5 s each) stacked blocks
  cross-faded by opacity — compositor only, like the rest. The counter is
  **half estimate, half measure**: `TIME` (50) points are paid by the clock,
  an ease-out over `TIME_MS` (9 s, 14 s on a touch device) from the first
  paint; the other 50 are `W`, one weight per row plus `scene` (`done()`).
  The two downloads also count while they arrive: `bootBytes()` in the scene
  streams `cafe.obj.txt` and `people.bin` and reports to
  `VCBoot.part(key,0..1)` — its `approx` sizes are the files' sizes on disk,
  refresh them if a rebuild changes them a lot. A reports-only counter does
  not work here: the scene script is one long task, nothing reported inside
  it reaches the screen before it ends (it sat on 2 % for four seconds).
  Each share is its own nested layer with its own animation, so nothing
  reads the counter back — `getComputedStyle` during a long task is stale
  and made it step back. A new row needs its weight in `W` (which must sum
  to `100-TIME`) as well as its markup line and reporter.
  **The scene starts after the screen's first paint**: the scene script is
  `function vcScene(){…}`, called by the launcher at its end after two
  animation frames (500 ms timeout for a background tab; straight away when
  there is no `#boot` — automation, `?fullres`, text only). Called inline it
  shared a task with the parser and the screen could first appear with
  everything already answered, after 1.6 s of blank tab. To expose scene
  internals for a bench, inject before `animate();` as before.
  The rows are SHOWN through a queue, `STEP` (170 ms) apart, and the
  screen holds `HOLD` (550 ms) on the settled board before it leaves
  (Simon on his phone, same day: "l'animation reste en mode waking" — on
  a phone every answer lands inside the long tasks and the screen used to
  leave the frame after). `state` is the truth, the queue only the moment
  it appears; do not make `set()` paint directly again. The `room` row
  also arms `done()` 1.5 s later: the frame loop is not the only way out
  (a throttled tab renders no frame and sat there until `MAX`).
- **Scanned materials** (`applyScans`, `tex/scan/`, 1.3 MB): oak, walnut,
  travertine, limewash/tadelakt and leather take a CC0 scan's normal and
  roughness, and its detail OVERLAID on the painted colour (luminance
  normalised to .5, so the palette does not move). The wood scans' normal
  and roughness are pre-rotated so the grain runs along v (boxUV); their
  detail maps are rotated by the page. Normal/roughness ride the MAP's uv
  transform (one per material in r134), so they are tiled in canvases to
  match the colour. A scanned material is flagged `userData.scanned` and
  the idle Sobel/roughness jobs skip it. The floor keeps its painted
  point de Hongrie; `paintChevron(…, grain)` cuts each plank from the oak
  scan. `?noscan` shows the painted room.
- **Roughness maps**: `roughFromCanvas()` (paint luminance + a tileable wear
  field, written to G, linear) runs in the same idle queue as the normals
  (`RGH`); a material that gets one is set to `roughness:1`, the map carries
  the absolute value. Steel reflects `STEEL_ENV`, a painted panorama — the
  room's environment is too even for metal to read as metal.

## The people (people.bin) — what bites

The cast is skinned onto the rig's own `THREE.Group` joints (`realizeRig()`,
section `REAL PEOPLE`). The capsules are still built first and are the
fallback. Rebuild the asset with `people/build_all.sh` (Blender 4.5, source
mesh not in the repo — see `people/README.md`).

- **Height never goes through `root.scale`.** The pelvis rides at .855
  because every seat was measured against it, and "seated" IS `rootY<0` —
  for the pose layer and the give-way rule alike. A woman scaled to .95 on a
  window stool needs a positive `rootY` and stands up off it. The `up` trait
  shortens the upper body instead (`morphPoint`).
- **Real bodies sit 3.7 cm higher on chairs** (`seatPelvisY()` → .597, not
  .56): a capsule hip bottomed out exactly on the seat, a real seat carries
  more of the person under the joint. Measured by CPU-skinning the lowest
  pelvis-led vertex. Stools (`rootY -.01`) needed nothing. Any new seat code
  goes through `seatPelvisY`, and `SEAT_POSE_REAL` (hips -1.45, knees 1.3)
  keeps the soles on the floor — the capsule angles sank them 6 cm.
- **Never name a shader variable `r1`, `r2`, `m0`, `v0`…** three's cube-UV
  chunk `#define`s them (`r1` is `0.8`), and every material lit by the room's
  PMREM environment includes it. The syntax error names the number, not you.
- **The skull is rigid, and it is made rigid at parse time** (faces audit,
  2026-12-21). The file's heat weights share the face between `neck` and
  `head` — chin 11 % head, mouth corner 24 %, nostril 41 %, brow 86 % —
  while the eyeballs and the hair ride `head` alone. At a 45° glance the
  brows turned 41°, the mouth 22°, the chin 19°: a face wrung like a cloth,
  eyeballs 11 mm out of their sockets, hair 10 mm off the scalp. "The faces
  are not straight" was this, not the mesh (symmetric to 0.5 mm) and not the
  paint. `rigidSkull()` (end of `parsePeople`) rewrites the weights once:
  everything above the jaw-to-nape plane `y = SKULL_Y − SKULL_K·z` is 100 %
  `head`, the blend to the neck happens in the `SKULL_BLEND` (6.5 cm) under
  it, and each hair vertex takes the share of the skin it lies on (a
  ponytail away from the skin keeps the file's). Four things go together —
  change one and re-run `node test/visage.test.js`, which CPU-skins seven
  poses on the real file: **(1)** the plane and the blend; **(2)**
  `HEAD_PIVOT` — the exported `head` joint is at 1.685 m, the middle of the
  forehead, and a rigid skull nodding about that swings the chin 4 cm into
  the throat. The joint stays where the file put it (eyes, props and
  `simonHead` are placed against it); `pivotJoint()` replaces its
  `updateMatrix` so it ROTATES about the top of the neck. Anything that
  writes `J.head.matrix` by hand, or copies the joint, loses that. **(3)**
  `neck` and `head` are Euler `YXZ` (set in `joint()`): with the default
  XYZ a 45° turn plus a 15° nod rolled the head 7°. A pose that wrote
  `head:{z}` to cancel that roll now adds one. **(4)** the neck takes .45 of
  a real rig's gaze yaw (`nk` in `gazeLayer`), .35 on capsules. The proper
  fix is in Blender (bones and weights, `people/pp_rig.py`) and needs the
  source mesh; until then do not "simplify" this by deleting the rewrite.
- **A head pose shows three times what it used to** (faces audit, lot 2,
  2026-12-21). Measured on the same joint angles before and after the rigid
  skull: `head:{x:.10}` turned the chin-to-crown axis 1.9°, now 5.7°; the
  chin moved 1.5 mm, now 15; `head:{z:.10}` rolled the eye line 4.7°, now
  5.7°, and the whole head 2.1°, now 5.7°. `neck` poses are unchanged.
  Gestures were left as written — a 6° tilt, a 9° nod, an 8° laugh are what
  people do, and they read as that now (checked on portraits). What had to
  change is every pose that BOWS the head on top of a gaze that already
  looks down: the man at his laptop was at 33°, face under his hair, chin
  12 mm from his collar. Three numbers hold it: **`GAZE_DOWN`** (.32 — the
  head's share of a look down; a look up keeps `LIM.headPitch`), the typing
  layer's own `head:{x}` (.08, was .14), and **`FLEX_MAX`** (.50, in
  `applyPose`: neck + head pitch on a real body, the excess comes off the
  head). The chin starts sinking into its own throat at about .65; the test
  casts a ray forward from every chin vertex at `FLEX_MAX` and fails if
  skin or cloth is in front of one. A new pose that looks down should write
  the NECK or the chest, and trust the gaze for the head. Also measured,
  and nothing to do with the head: **no hand reaches a face** — "hand to
  chin" stops 20 cm short, the sip's grip 16 cm from the lips, before and
  after. The arm poses date from the capsules.
- **Every face starts on a rest expression — and never with the jaw**
  (faces audit, lot 8, 2026-12-21). The face rig (`FACE_VERT`, twelve
  dials) was driven for Simon and the television only; everyone else
  stood at zero, one blank face for sixteen people. `restMood(id)` now
  fills each material's dials once, in `realMaterial`: the regulars from
  `REAL_MOOD`, by name; walk-ons from `MOOD_POOL`, by a hash of their id.
  Rules the test holds: no mood sets `jaw` (only Simon and the television
  have an inside to their mouth — an open jaw shows the back of the
  head); nothing above .8; `simon`, `anchor` and `ceo` start at zero,
  their Performer writes all twelve dials every frame. Adding a regular
  to `REAL_SKIN` without a line in `REAL_MOOD` fails the test. These are
  still images: nobody's expression moves yet, and a group's speaker
  still talks with a shut mouth (audit item 164).
- **Dark skin goes maroon in the shade unless the page stops it** (faces
  audit, lot 7, 2026-12-21). A dark brown is 2.5 times more red than green
  in linear light, and the film curve's toe widens that gap as the light
  falls: the waiter's shaded cheek measured 61 / 8 / 5 for a skin written
  91 / 58 / 39. `SKIN_TOE_FIX` pulls the skin's final colour
  (`outgoingLight`, just before `output_fragment`) toward `SKIN_BROWN` at
  the same luminance, by darkness of skin and dimness of light; the
  constants are the `SKIN_*` defines in `SKIN_DARK`. Three things to keep:
  it must stay on the FINAL colour (on the bounce alone the terminator
  stayed red); it must not reach light skins (`SKIN_DK1` = .22 is under
  every light skin of `REAL_SKIN`, and the test asserts they do not change
  by one bit); and it must fade in full light (a dark skin in the sun
  keeps its own colour). Judge any change to skin through the REAL
  pipeline — tone curve, grade, bloom — not a raw render: the raw render
  showed these faces brown all along.
- **The scalp's tint follows the hair, and stops at the hairline** (faces
  audit, lot 6, 2026-12-21). Skin under the hair takes the hair's colour,
  baked in the vertex colours by `dressGeometry`. Two rules, both needed.
  (1) UNDER the hair: a shell vertex stands over the skin vertex, along the
  line from the middle of the skull (`HL_C`), up to `SCALP_OVER` = 5 cm
  out — the curly shell is 37 mm proud of the crown; at 2 cm the crown of
  long and curly hair stayed half bald. (2) Where hair GROWS: inside
  `hairlineEl()`, the one table `paintFace` also draws its fine hairs
  from. Drop (2) and a bob or long hair paints a dark streak down the
  cheek under every strand; the old code avoided that with three fixed
  numbers (y 1.6, the ears under 1.675, the face under 1.71), which left
  a grey triangle on every temple, cut dead level. Both rules fade
  (`scalpTint`, `scalpGrows`), never all or nothing.
  Same lot, same symptom, other cause: the skin's shine (`roughnessFactor`
  for kind 0) had `1.-smoothstep(x)*step(y,1.66)` — the step multiplied
  the term being subtracted, so above 1.66 m the whole head went glossy
  on a level line, cut again by `step(.06,z)`: a pale rectangle on the
  temple. No `step()` belongs in that block. And do not put a backtick
  in a comment inside the shader's template string: it ends the string,
  the page stops at 53 % and only the console says why.
- **The face's paint: three things that are easy to undo** (faces audit,
  lot 5, 2026-12-21). (1) A beard is a DENSITY, not an outline: `beardAt`
  (in `paintFace`) is 1 inside, fades over `BEARD_FADE` (8 mm) across the
  edge, and is laid down as an even ground first, hairs second. Dots piled
  on dots inside a hard polygon gave a leopard's cheek. The mouth's hole is
  a lens a quarter of a radian wide — the old box was 114 mm, and left the
  moustache a 24 mm strip. (2) Anything in the paint that has a LENGTH goes
  through `headRadius(th,y)`: the head runs from 7 cm (angle of the jaw) to
  13 (chin), it is not the .1 m cylinder the hairs were laid on. (3) In
  the shader, `fe` is 0 off the canvas (200° x 24 cm) — without it the last
  column wraps the skull and the atan seam draws a line down the nape —
  and `fz` keeps the "fade on surfaces facing up or down" to the crown and
  the underside of the jaw; applied everywhere it took the lash line off
  the lid. The canvas is 3x for Simon, 2x on a desktop, 1x on a phone
  (1.8 MB a face at 2x; painting one takes 3 ms). Not done: the projection
  still turns about z = 0 while the skull is centred on .012 (item 98 —
  every painted feature's angles would move), and stroke edges still
  filter toward black (item 102).
- **The neck turns about `NECK_PIVOT`, not about the file's joint** (faces
  audit, lot 4, 2026-12-21). `people.bin` puts `neck` at 1.55 m and 3.5 cm
  in FRONT of the midline (the middle of a bone that leans forward). About
  that point a 45° glance carried the top of the neck 14 mm sideways, away
  from the look, and a bow LIFTED the head 5 mm. `NECK_PIVOT`
  ([0, 1.50, -.005]: the head's own vertical axis, at the height where the
  weights pass from chest to neck) is installed in `applyRest` exactly like
  `HEAD_PIVOT` — the joint keeps its position, its matrix turns about
  another point — so `J.neck.position` still reads as before but is NOT
  where the neck turns. Keep the two pivots on one z: that is what makes a
  glance spin the head in place (the test checks it). What it cost: a bow
  now carries the head 19 mm forward, so the chin sits about 2 mm nearer
  the collar at `FLEX_MAX` (17 mm at the tightest instead of 19). Looked
  at and left: the neck loses 2.3 % of its radius in the blend band at 45°
  (1.3 mm; 4 % at 60° — computed from the angle between neck and head, it
  is what linear skinning does), not worth a shader; measured: the
  drinker's scarf comes within 3 mm of her jaw at a full turn to one side
  (4.4 before this lot, 13 at rest).
- **One split of a turn for everybody**: neck .45, head .55 — `gazeLayer`'s
  `nk`, `mapSimon`, the presenter and her guest. Pitch stays .35 / .65.
- **The eye opening is wider than the eye** (faces audit, lot 3,
  2026-12-21). The head is cut with a 25 mm almond per eye, the ball is
  24 mm, the skin is single-sided: at the inner corner the rim stands 5 to
  10 mm clear of the ball and one saw THROUGH THE HEAD — a white spark in
  the corner of every eye whenever the bay was behind, open or shut.
  `socketFloor(rig)` (end of `realEyes`) sews the cut shut: one triangle
  from each rim edge to the ball's centre, found on the person's own
  dressed mesh, hidden with the lids past `EYE_FAR`. A bigger ball does
  not fix it and a dark sphere behind does not either (both tried). If
  the head mesh ever changes: the test wants a closed rim in front of the
  ball's centre, and its control wants the rim wider than the ball.
  `SOCKET_RIM` multiplies the SKIN tone, which is warm — anything near
  .3 red reads as a bloodshot eye.
- **Three things about a pair of eyes that every writer gets for free**
  (same lot). (1) The lid is a child of the eye group but takes the eye's
  yaw back out in its own `updateMatrix` (`lidMatrix`, Euler YXZ): write
  `lid.rotation.x` only, never `.y`. (2) The two eyes are NOT given the
  same yaw: `vergence(dist)` turns each one in (3.7° between them at a
  metre, capped at `EYE_VERG`). `gazeLayer` does it from the target's
  distance, Simon from the camera's; `FACE.applyEyes` takes it as a sixth
  argument — the television passes none, and stays parallel. (3) A blink
  is 80 ms down, 150 up (`BLINK_DUR`, `BLINK_DOWN`), for extras as for
  performers. Measured and left alone: the ball sits the same in a woman's
  socket as in a man's (within 1 mm all round), and the upper lid's rim is
  flush with the ball (0.7 to 1.5 mm).
- **Real eyes finish the look, they do not lead it** (same audit). The head
  takes `GAZE_HEAD` (.85) of whatever exceeds `GAZE_DEAD` (.09 rad), and the
  eyes are aimed from where the DAMPED head is now — so they dart first and
  come back to centre as the head arrives, instead of sitting pinned on
  their .30 rad stop with the white showing (limits unchanged: yaw .30,
  pitch .16). The upper lid is written EVERY frame in `blinkLayer`: it rests
  on the iris and follows a downward look. An eye looking down under a lid
  that stays up is all white above the iris — the "blind" stare.
- **Props on joints were cut for capsules.** `realProps()` refits them (the
  scarf, the ice bags); aprons are cloth now (`apronC` in the outfit) and the
  old boxes are hidden. Hand-held things use `gripPoint()`, not the wrist:
  a real hand is 21 cm long.
- **Faces are paint on the BASE head** (`base` attribute = the unmorphed
  position): a trait that moves the face must not move the paint with it.
- **LOD**: `THREE.LOD` with two skinned meshes on one skeleton, swap at
  `REAL_LOD_FAR`; touch devices build only LOD1, except Simon. **Everybody
  past 6 m wears LOD1** — a limb missing there is missing from the whole
  room and every phone (it happened: the body's collapse ate every arm and
  leg to hit a global ratio while the head was protected; now the collapse
  runs on a selection and the build checks every bone still leads
  vertices). LOD1 keeps
  the head and neck EXACTLY as LOD0 (`pp_lod.py`): a head decimated without
  symmetry comes out lopsided, and a lopsided head reads as a face that is
  off-centre. Do not mirror the collapse either — against the protected head
  it threw a shard of skin from the chin across the chest.
- **People take the lamps' shadows through `bodyShadow()`** (characters audit
  lot 3, 2026-12-23; between 2026-12-20 and then the lookup was a macro for
  1). `getShadow` is still a macro in their program: read under 7 m only, let
  go where the light grazes (or the triangles of the mesh show), and of the
  sun it hides the beam, never the bay's light. The head is shaded by
  `headShade()`, two balls on the head bone, not by the map. The
  `#include <lights_fragment_begin>` stays: `streetInject` hangs the street's
  sun on it for the flying man and the rider. The lookup is still wasted in every
  other material of the room that does not receive (`NO_RECEIVE`): not
  measured, not touched.
- **A person is painted by three programs** (`partSkins()`, characters audit,
  lot 10, 2026-12-24): `PART` 1 skin and teeth, 2 cloth and shoes, 3 whatever is
  cut out (hair, lashes). Same shader text, same picture; `K(n)` is a constant 0
  for what a part does not hold and only part 3 has a `discard`, so the GPU drops
  a chest under a coat before painting it. **(1)** `body.material` is an ARRAY for
  them, and it carries `userData` (one object, shared by the three): read the dials
  there, never on `material[0]`. The flying man, the rider and the television keep
  one material (`rig.split`). **(2)** A new kind of surface belongs to a part in
  `partOf()`, or it is drawn by none.
- **A LOD2 was built, measured and NOT kept** (2026-12-20; the numbers
  are under "Where the people's cost really is"). It was a second body
  (`body@2`, 5.2 k triangles against LOD1's 11.5 k, head and hands
  collapsed too, mirrored) under LOD1's clothes and hair: 7.5 k triangles
  a person, invisible past 6 m on pixel-exact crops at scale 1 and .61,
  and worth no time a timer could see for 92 KB more to download. What it
  took to make it invisible, should a lighter body ever be wanted for
  another reason: **(1)** `dressGeometry` colours the scalp per vertex
  inside fixed bounds, and on 3 cm triangles that colour bleeds and shows
  as pale streaks through the hair's fray — cut edge loops along the
  bounds; **(2)** a coarse skin crosses the cloth over it and the AND-mask
  cannot hide a face half out of a sleeve — sink the covered vertices
  along their normals; **(3)** probe the scalp against the LOD0 hair
  shell. Lighter CLOTHES show at 5.4 m, on the folds of a shirt back. A
  head collapsed below .24 of itself fails the bone guard.
- **The clothes are mended at parse time** (`tidyClothes()`, characters audit
  lot 1, 2026-12-23), like the skull and for the same reason: a rebuild of
  people.bin brings every defect back. The file's tops are the nude body
  pushed outward and cut along its faces. What the pass guarantees, and
  `node test/vetements.test.js` measures on both levels of detail:
  **(1)** a top ends on ONE line, `TOP_HEM` (.961 m, rest space; the jacket's
  is `jacketHem(z)`). The cut is per pixel, `vEdge` = height over the line,
  127 = `HEM_RANGE` (16 cm). Shrink that range under the tallest triangle of
  LOD1 and the hem comes out in teeth on every phone. **(2)** open edges are
  smoothed along their own loop and stand `SKIN_GAP` off the skin.
  **(3)** a collar takes the weights of ALL the skin within 2 cm: the
  nearest vertex's alone gives teeth when the head turns, an average along
  the cloth lets the skin through. **(4)** nothing above .945 m follows a
  thigh. **(5)** what a jacket or an apron covers is not drawn
  (`underJacket`), nor the hip skin under trousers (`body.legs`).
  `vEdge` rides in `faceX.w`, which is a cheek on a face: read it with the
  kind.
- **Real bodies hold PLACES, not angles** (`contactLayer()`, characters audit
  lot 2, 2026-12-23). After `applyPose`, `limbReach()` solves each limb to a
  point: `HOLDS` (a wrist on a thigh, a table, a chin), `BAR_AT`, `HOLD_KEYS`,
  `HOLD_CUP`, and the feet in `SITS` and `STANCES`. So: **(1)** move a table,
  a stool, a cup or the laptop and its hold moves with it, by hand: run
  `node test/appuis.test.js`, then `tools/vues/appuis.js`. **(2)** An arm is
  .44 to .50 m long: a hold further than that is a locked elbow.
  `shoulderGives()` lends 5.5 cm, no more. **(3)** A hand asked for nothing
  (`want=null`) goes back to the pose layers by its own road, up first; never
  blend a release joint by joint, the arm takes the long way round.
  **(4)** The pair at the end of the window bar never lets the inner arm hang
  (`STANCE_OF`), it would hang inside the wood, and `a.group` is NULL while
  the jukebox's party has them. **(5)** `sitterSeat()` wipes the walk (`walkK`):
  what was left of it pushed the feet 30 cm under the floor. **(6)** Skin
  under a top and a shirt under a jacket are drawn a little further away
  (`LAYER_VERT`, depth only), or a raised arm lets them through.
- **Skin and light have measured targets** (characters audit lot 3,
  2026-12-23), printed by `tools/vues/personnages.js`: a light face 160 to 215
  of 255 where it stands, a dark one 60 to 120 by the side it looks to, under
  1 % of skin burnt (the lady's white hair does burn at the glass). The dials are
  the `#define`s above `BODY_PARS`. **(1)** The room's light on a person is the
  furniture's probes (`bodyAmbient`), and `BAY_SIDE` gives the bay back its
  side: without it both cheeks came out alike, a mask. It is clamped at both
  ends: who looks out burns, who turns away goes black. **(2)** A dark skin is
  read by its reflections (`ENV_DARK`, `GLOSS_DARK`), not by lightening it.
  **(3)** Colours are worked out in floats and stored in 16 bits: in 8, a dark
  skin is 26,10,5 and each shade rounds a channel away, coloured threads at
  the hairline. Whoever writes in `color` afterwards writes 0 to 65535
  (`heroSuit`). **(4)** `skinK` carries what the shader cannot know:
  x roundness, y thinness (ears glow against the light), z the hollow of an
  opening on cloth, the hair overhead on skin. **(5)** The television's people
  have no `uAmb` and no `uShade`: another program, its own cache key.
- **Simon has a body of his own** (characters audit lot 4, 2026-12-23):
  `simon.bin`, built by `people/simon/construire.sh`. He sits down in the
  shared body and `adoptSimon()` swaps him when the file lands; if it never
  does, or with `?simon=ancien`, he keeps the old one. **(1)** Bones 0 to 16
  keep the cast's names and heights, so every pose moves him; clavicles,
  forearm twists and fingers are derived in `simonOwn.follow()`. **(2)** His
  material is the cast's with `SIMON2`: `DRAWN()` turns off what the shader
  draws on the others' faces and clothes. His hair is still the cast's kind 6;
  kind 9 is teeth and tongue, kind 10 lashes. **(3)** Moustache, goatee and
  hair are who he is: do not thin, lighten or restyle them.
  **(4)** The old Simon stays, at his request: never remove his code nor
  `?simon=ancien`, even once the new one is live.
  `node test/simon.test.js` checks the file, his looks, his grip.
- **Hair is locks, not a shell** (characters audit, lot 5, 2026-12-23).
  `coiffures.bin` holds the axis of a few hundred locks per style; `parseHair()`
  makes the strips, `realShader` draws the strands (kind 11). Rebuild with
  `blender -b -P people/coiffures/coiffures.py` (27 s, reads people.bin and
  tetes.bin: after any change to the heads, run it again).
  **(1)** Simon is out of it: "curly", his brows and his goatee are his, the
  shells of people.bin stay, for him and as the fallback (`?cheveux=anciens`).
  **(2)** The hairline is one table in two places, `HL2_*` in the page and
  `HL_*` in the script. **(3)** A lock below the skull takes the weights of the
  cloth it lies on, or it dives under the jumper when she leans. **(4)** A
  strand finer than a pixel is not cut out (`hk`), or it crawls. **(5)** Skin
  under hair (`skinK.w`) neither shines nor takes the bay's rim. **(6)** Anything
  that skips hair must skip 6 AND 11. `node test/cheveux.test.js` checks it all.
- **Everybody has their own head** (characters audit, lot 6, 2026-12-24).
  `tetes.bin` holds one common head `N` and nine displacements from it;
  `parseHeads()` grafts it on the old body, `headFor(rig)` says who wears which
  (a passer-by: two regulars mixed). Shapes are the sliders of
  `people/tetes/tetes.json`; rebuild with `blender -b -P people/tetes/tetes.py`,
  then `peaux.py`, then the hair. **(1)** Not Simon, not the television, not the
  game: they keep the old head (`T.head` is null), and so does everybody with
  `?tetes=anciennes` or without the file. **(2)** Paint, expressions and hair
  are laid out on `N` (the `base` attribute), never on the person's own shape.
  **(3)** Under the hair and below the collar nobody may differ from `N`: one
  skull for the locks, one neck for the clothes. **(4)** The locks grew on the
  new skull: `oldScalp()` lays them on the old one. **(5)** The lids are in the
  mesh (`lidA`, turned by `uLid`); the old caps stay, unseen, because blinks
  and glances still move them. **(6)** Skin under hair (`skinK.w`) is out of the
  dark-skin correction, and its colour is worked out unrounded: a shaved head
  came out olive. `node test/tetes.test.js` checks it.
- **Clothes are cut from patterns** (characters audit, lot 7, 2026-12-24).
  `vetements.bin` holds ten garments (tee, sweater, shirt, trousers, four pairs
  of shoes, two aprons), each in two weights, `plis.webp` their folds, standing
  on the left half and seated on the right. Built in Blender from a cut round
  the body, dropped as cloth: `people/vetements/README.md`. `wardrobe(rig)`
  says who wears them: whoever has a head of the lot 6, and Simon from the
  waist down (`rig.wear`, set in `adoptSimon()` only). **(1)** The colours are
  Simon's choice and did not move; the hollow of the folds is made up for in
  the shader (`FOLD_AO`), or everybody comes out 5 % darker. Measure before
  touching either. **(2)** Folds follow the joints: `bendCloth()` gives the
  angles, `skinK.xyw` what each point listens to, `clothA` its place in the
  picture and the distance to its edge, `hairT` what sitting moves.
  **(3)** What is covered is not drawn: `hide` per point of the body,
  `underTop()` for the waist and behind an apron. A thigh that comes through an
  apron or a gap at the waist is settled there. **(4)** The lighter meshes read
  the cloth of their OWN side (`lighter()` in finitions.py): the nearest one is
  the wrong one under the arm, a web of triangles as soon as it is raised.
  **(5)** Under `WEAR` the shader draws no fold, seam or placket any more;
  `SIMON2` keeps them for his coat. **(6)** `?vetements=anciens`, or a missing
  file, gives the old clothes to the last bit. Television, game and
  `?simon=ancien` always wear them. `node test/patrons.test.js` checks it.
- **Hands have fingers, and fingers find what they hold** (characters audit,
  lot 8, 2026-12-24). `mains.bin` + `mains.jpg` (`people/mains/README.md`)
  replace the hand 5 mm above the wrist in `parseHands()`; `rig.fing` says who
  has them (whoever has a head of the lot 6, and Simon: shape `S`). **(1)**
  Fingers are bones 17 to 46, computed when the skeleton is read
  (`fingerWorld()`), NOT objects of the scene: nothing hangs on them, and
  `people.bin` cannot take an 18th bone without moving `FING0`. **(2)** A pose
  of `FINGERS` is only a start: `touchOf()` says what is under the hand, in the
  wrist's frame, and `layHand()` / `wrapHand()` bend each joint until the flesh
  touches. Move a table, a key, a cup: nothing to redo by hand. A new thing to
  hold is a new line in `touchOf()`. **(3)** A cup's place in the hand is found
  too (`gripOf()`), once per person: do not tune `side` and `back` for one hand.
  **(4)** The new skin lies ON the old arm for 6 cm, same bones, same normals,
  or the wrist opens when it twists; in a long sleeve the old forearm is not
  drawn at all. **(5)** Palms: the normal of a typing hand leans IN (`h.N`),
  or thumbs go through the laptop: it looked right in pictures and was 3 cm
  wrong. Trust the test. **(6)** `?mains=anciennes`, `?tetes=anciennes` or a
  missing file give the old hands. `node test/mains.test.js` checks it;
  `tools/vues/mains.js` shows it.
- **The feet lead the walk** (characters audit, lot 9, 2026-12-24). For a real
  body `walkLayer()` only moves the root; `gaitStep()` keeps each foot at a spot
  of the ROOM until it leaves (`a.gait.L/R`), puts the pelvis as high as the legs
  allow, and `gaitLegs()` solves both legs. **(1)** Never swing a hip by an angle
  for them: that is how a foot skates (it did, at .45 m/s). The old branch, below
  it, is for capsule bodies. **(2)** Whoever stops hands the feet over
  (`feetFromGait()`) and the stance takes them where they are; a layer that seats
  or dances somebody must be known to `gaitFree()`. **(3)** `ankleOver()` rolls the
  shoe on its own measured sole (`bodyShell().sole`), toes folded by bone
  `TOE0`. **(4)** `handsClear()` moves a hanging hand out of the hip, from the
  outline of the DRESSED mesh, read once per outfit (`rig.shell`): new clothes
  cost nothing, a new loose garment on the hips must have a kind of .5 to 8.5 to
  be seen. A hand that holds or gestures is not touched. **(5)** People start in
  `GO_RISE`, turn at `TURN_MAX` and slow down in a turn (`facing()`): a route is
  walked about 5% slower than `speed`. **(6)** A turn waits for the feet
  (2026-12-24: under the arrows he did the splits). `turnTo()` goes round by the foot
  that is behind and stops where a leg would go through the other; `must` in
  `gaitStep()` then steps at once; a planted shoe swivels on its ball
  (`GAIT.twist`); the pelvis never goes lower than `GAIT.squat` for a foot left
  behind, its heel comes up instead; `dragged()` holds the body back and
  `overFeet()` keeps it above the line between them. The feet
  follow the distance really covered, after `a.collide`. **(7)** Feet are brought
  in by `FOOT_IN` in `morphPoint()` (28 cm by 11 shod for 1.75 m); `SHOE` is measured
  after it, `toeWeights()` works before it: change them together. `node
  test/marche.test.js` checks it, `tools/vues/marche.js` shows it,
  `tools/vues/visite.js` plays the arrows.
- **The camera never turns the arrows** (2026-12-24: it spun, 950° in four seconds
  with "down" held). The keys are camera-relative and the camera recentres behind
  him: closed, that is a loop. `CAM.auto` is what the lens turned by itself since
  the keys changed, and `guestCtl()` takes it off; anything new that turns
  `CAM.yaw` while he walks must add to it, unless it is the player's own hand.
  Under the arrows `recentre()` keeps still, except with its back to a wall
  (`lensRoom()`) or after a while sideways. `node test/camera.test.js`.
- **Nobody passes between the lens and the two faces** (dialogue audit, lot 1,
  2026-12-24, Simon's rule). `SIGHTS` names the interview's shots; a seat whose walk
  or whose waiter's stand enters one of their corridors is shut (`seatOpen()`) from
  the moment the visitor is on his way (`tableSoon()`, 3.5 m). **A new interview
  shot goes in `SIGHTS`**: seats, waiter and glances follow. It also has to clear
  `node test/champ.test.js` (routes) and `tools/vues/champ.js` (forty minutes of
  the cast, zero second allowed). `onAir()` is « Simon is talking to somebody
  seated », and what is loud waits for it to end: stretches, laughs, the ice man's
  round, the chase, the advert on the television. A new loud thing asks it too.
  **One clock, one name**: `a.stT` is the state clock of Florence's round, the courier
  and the sitters; the stance's is `a.stNext`. Shared, they kept the waiter
  standing at a table for up to 12 s instead of 1.35.
- **Florence serves** (Simon, 2026-12-27). The barista makes the coffee, carries it out
  and clears the table (`tickService`, started by `tickBarista`: "serve" once a shot is
  pulled, "clear" from idle); the waiter minds the till (`tickTill`). Two people cannot
  pass behind the counter (.61 m), so nobody's post is between hers and the east end.
  The cup travels in her hand (`setCupDown`, `HOLD_SERVE`), the tray on the other palm:
  `a.sv` is that gesture, and whoever drops a round clears it (`serviceDrop`).
- **Every topic is played by two people** (dialogue audit, lots 2 and 3, 2026-12-25).
  `SCENES[topic]` is the script: who, shot, silence before (as heard: `CLIP_AIR` is
  taken off), face in that silence, intention per sentence, look, hand; `pick` is the
  visitor's answer, three for him to choose from. **Words and voice change together**:
  `test/talk-lines.json` says which words are in which clip and `node
  test/scene.test.js` compares (how to make a clip: README, "Scenes"). A visitor's line
  needs two, `audio/en/visitor/m/` and `f/`. **The camera shows whoever speaks**
  (Simon, 2026-12-25): `soloV` / `overS` for the visitor, `soloS` / `overV` for Simon,
  and the test refuses the rest; it cuts in the silence before the line (`CUT_AT`),
  never on the first word. **Ask `busy()`, not `speaking`**, for whatever must last the
  whole exchange (menu, letterbox, room, jukebox): between two lines `speaking` is
  false and `ACT` is not null. `simonSays()` / `guestSays()` say whose mouth, hands and
  ears. A line ends ONCE: `endSpeech()` moves `speechGen`, or the clip's own `ended`
  and the watchdog both start the next one. `tableShot()` picks the shot, hard cuts
  only, no zoom; an upright phone uses the two solos, reduced motion keeps `duo` from end
  to end (`gameplay` on an upright phone).
  The lines are played from memory (`Take`, `loadTake`), not from an `<audio>`: in WebKit
  an element in the audio graph is heard .6 s late. Do not put them back on elements.
  A piece of chrome over the table must be in the list at the top of the canvas
  `pointerdown`, or pressing it also taps Simon. `?solo` is the interview as it was.
  `node tools/vues/scene.mjs OUT topic` plays it for real and times the silences.
- **It is the visitor's turn too** (dialogue audit, lots 4 to 8, 2026-12-26). `TALKED` is
  what has been said in this tab (never sent): topics, follow-ups, where he was cut off.
  `nextAsks()` makes the menu from it, three questions at most; `MORE[topic].pN` are the
  follow-ups, `BITS` the short lines around them (`x_…`). `ACT.wait` means Simon has asked
  and the answers are on screen: after `CHOICE` seconds his character picks one. Leave a
  scene through `nextLine()` or `hush()`, never by clearing `ACT`: `ACT.done` is what
  brings the menu back. A side line said beside the open menu is a `QUIP`: `busy()` is
  false for it. Buttons that have just appeared refuse a tap for .28 s (`settled()`).
  `TIMES` holds the instant each sentence starts in its clip: face, hands and subtitle
  use it, so it is written with the clips, not guessed. Gestures (`HANDS`), what a line
  shows on the resume (`see`) and the listener's reactions (`rx`) hang on a **word** of
  the line: change the word and the test says so. `CARD` lifts the visitor's darkest
  skins in his own shots; more than .08 is another skin, not more light.
- **The visitor's chair is `GUEST_SIT`, the ring on the floor `GUEST_SEAT`**, 8 cm
  apart: the walk aims at the second, the body sits on the first. His cup is
  `GUEST_CUP_AT`, in two places (the model's parts, the china).
- **Everybody else is dressed whole** (characters audit, lot 10, 2026-12-24).
  `tenues.bin` (`python3 people/vetements/paquet.py tenues`) holds seven more
  garments: polo, hoodie, overshirt, coat, dress, wide trousers, shorts. No picture
  of its own: each borrows the folds of its `KIN`. Asked for after the street is
  dressed (`REAL.rack`); until then, or without it, `fitOut()` gives the plain
  garment. **(1)** `OUTFITS` are twenty people's clothes, not a list of tops and a
  list of trousers. `pickOutfit()`, `pickHair()`, `pickSkin()` look at who is there:
  add an outfit with its ages and its sex, and `node test/population.test.js` says
  whether somebody is left with nothing to wear. **(2)** A skirt, a dress and a coat
  are for people who stay on their feet (`STANDING`): on a chair the thigh comes
  through. **(3)** One garment over another: `layerUnder()` drops what is covered
  and `LAYER_VERT` pushes back the rest. An open front shows what is under it, so
  never hide by garment, always by point. **(4)** Patterns are `uPat`/`uPatC`
  (`PAT`), drawn in the garment's own cloth coordinates, no picture. **(5)** Things
  people wear are meshes laid on the DRESSED body by `adorn()`: a new thing is a
  line there, a name in `extrasFor()` or `streetExtras()`, and one of the matters
  9 metal, 10 glass, 11 canvas. `g.userData.extra` says where they begin: the hands
  that go round a hip must not go round a bag. **(6)** Age is a number (`rig.age`,
  `rollAge()`): it bends the back, thickens the waist, greys the hair, shortens the
  step (`ageLayer()`, `WALKS.aged`). `calm` is the walk lot 9 measured: keep it
  empty. **(7)** `redress()` runs in two frames, the light body first: do not read
  `rig.body.geometry` right after and expect the full one. A passer-by has the
  light body only. **(8)** The street's sun reaches a passer through `peopleCast()`
  (ground and wall, one instanced mesh), not through the room's shadow map.
- **Springs move `hairT.w`, and nothing else** (same lot). One number per vertex:
  how loose. Positive on hair (`hairFree()`) and on an apron (`clothFree()`),
  negative on a top's hem. `swayLayer()` runs two or three springs per person and
  hands over three small vectors; at rest they are zero and the picture is the
  one without them. An apron is also laid ON the legs (`SWAY_LEGS`, `uLeg`):
  1/127 at its waist only marks it as an apron. Ask `wardrobe(rig)` whether
  somebody wears the clothes of the lot 7: `rig.wear` is Simon's alone, and asking
  it switched the whole thing off without a word. Not under reduced motion, not
  past `a.near`.
- **Faces of the cast live by the same `FACE` module as Simon's** (same lot):
  `castFace()` makes a `Performer` once the person has their own lids, never
  before (and never caches a refusal). Eight more shapes: `uFaceD` (nose, two
  eyes, brows together) and `uFaceE` (nostrils, chin, dimples), under `HEADS` and
  `SIMON2` only. `uLid` is a vec4: closing in `xy`, lower lid lift in `zw`. "L" is
  base.x < 0. `CAFE_TALK` is what they say without a sound, `GESTURES` what
  their hands do with it (`at`: start, middle, end of the sentence). The floor is
  given only to somebody visible, or a quarter of a conversation is silence.
- **No edge light on a normal that looks away.** Cloth stretched in an armpit
  or a crotch has some: `vcG` read them as an outline and they shone white.
- **What a person lays on the room is one instanced mesh** (`peopleTouch()`):
  a shade per heel, per ball of the foot, per hand on a table, one draw call.
  Move a table top and move its line in `BOARDS`; `node test/peau.test.js`
  checks them against the seats. Two hands together share one shade.
- **No `step()` in the height of a cloth.** `hh` is a height whose slope is
  taken with `dFdx`: a step is an infinite slope one pixel wide, and that was
  the white dashed line on every thigh and sleeve. The rim lights
  (`vcG`, `bayS`) use `geometryNormal` for the same kind of reason: the
  woven normal to the fourth power was white grain along the outlines.
- **Shoes and skins are linearised, clothes are not** (`lin()` in
  `dressGeometry`): a navy shows as a soft blue. Simon saw both side by side
  and kept the light ones (2026-12-23): do not linearise the clothes. The
  rider picks his own colours and goes through `lin()` once.
- **Hair and eyes are drawn from the skin** (`REAL_SKIN_HAIR`,
  `REAL_SKIN_EYE`, one list per `REAL_SKIN_POOL` entry), never grey eyes.
  A new skin needs its two lists. The lightest skin stays under .58 of
  luminance or the window burns the face out.
- **Everybody breathes** (`breathAt`, `uBreath`, in the vertex shader, on
  the chest's `faceW.xy`), but not under reduced motion.
- **The ice man is somebody Simon knows** (2026-12-29, from a photo and a video
  that are NOT in the repository: keep it so). His face is `courier` in
  `tetes.json`; the cap back to front is `snapback` in `adorn()`, the beard along
  the jaw `beardCut:"jaw"`, his big frame the `broad` dial of `morphPoint`. The
  mark is PRINTED in the tee (`PAT.print`, `WORN_PRINT`, `PRINT_AT`): it takes the
  sampler of the face, which cloth never reads, so no program and no sampler more.
  Past its edge it must stay zero, or the smallest mip draws a line where front
  meets back. His shorts come with `tenues.bin`: no round before `REAL.racked`.
- **The man at the laptop is Weiyi** (2026-12-30, from a photo that is NOT in the
  repository: keep it so). The agent is still `worker`; his face and his hair go by
  `weiyi` (`HEAD_OF`, `tetes.json`, `coiffures.py`), and the `worker` head stays for
  the passers-by. His face starts from MakeHuman's asian target, which leaves the
  lower lid 3.5 mm inside the eyeball: `"lids": 1` brings it out, for him only (on
  everybody it moved the others' lids by a millimetre). `glasses` takes `"wire"`;
  `chain` hangs on the tee. His jacket comes with the second wardrobe: a picture
  taken before `REAL.racked` shows him without it.
- **Ten kilos a hand hang plumb** (`courierLayer`, `WALKS.porter`): the arms take
  back whatever the trunk does, the wrists keep the bags upright (5° at worst over a
  round, 49 before). Never lean him back again: that is a load carried in front.
- **The reader holds her book** (`READ_ARMS`, solved once by IK for
  `BOOK_AT`/`BOOK_TILT`): move the book and solve again. The page turns with
  the shot in `tickReader`.
- **The tops are lit with a relaxed copy of themselves** (people batch,
  2026-12-20): `relaxCloth()` at parse time gives `tee/shirt/sweater/
  blazer` (and `@1`) an `m.soft`, a Laplacian-smoothed copy in rest space
  with the open edges pinned; `dressGeometry` carries it through the same
  traits and overwrites the tops' NORMALS with it after
  `computeVertexNormals()`. Positions are the file's. **Do not move the
  vertices instead**: the body is masked only where the file says a garment
  covers it, and a hem that sinks 5 mm shows the trousers through (tried).
  `SOFT_PASSES=[24,8]` (LOD0, LOD1). A new top needs its name in the regex.
- **Contact shade is baked in the vertex colour** (same batch, the block
  before `new THREE.BufferGeometry()` in `dressGeometry`): open edges of a
  layer worn over another (`m.open`, `openEdges()`; body < shoes <
  trousers < top < outer < apron) darken what is within 3 cm under them;
  the flank darkens near the arm's axis, the arm on its inner side, the
  throat under the jawline. Rest space, BEFORE the traits — it reads
  `REAL.hdr.joints` unmorphed. A new garment needs its rank in `RANK`.
- **Eyes**: the ball's white is #c3b8ab shaded from above, below and both
  corners, and the lid's vertex colour is .84 — at the bare skin tone a
  lowered lid read as a blank white eye from across the room.
- **Garment kinds** (DA audit phase 3): the file says blazer = sweater (2)
  and shirt = tee (1); `dressGeometry` gives the blazer **7** and the shirt
  **8** so they shade as woven wool (lapels, button) and as a shirt (placket,
  buttons). realShader tests kinds with `K(n)`, never `vKind>5.5` — any new
  kind would have been taken for hair. Knit ribs follow the body
  (`ribPh`: arc length round the torso or the sleeve); a sine through a
  plane in rest space draws contour rings on a chest — the knit and the
  twill both read as wood grain until they were rewritten.
- **Hands are curled at dress time** (`REAL_CURL`, default .7 rad, Simon
  .3): a constant-curvature bend of every wrist-led vertex past the
  knuckles (y .805 rest), the thumb (z > -.02) left straight. The rig has
  no finger bones; a new pose that needs open fingers needs a per-rig curl.
- **`solveArm(…, palmDown)`** also turns the forearm so the palm faces the
  table; without it Simon's "flat" hands stood on their edge.
- **The scalp takes the hair colour** within 2 cm of the style's shell
  (dressGeometry, hashed grid); the shell's silhouette is frayed by a
  hashed discard in rest space. Ears and face below the hairline keep skin.
- **Skin wraps its direct light** (`SKIN_WRAP`, a patched
  `lights_physical_pars_fragment` for this material only) and its roughness
  follows the T-zone. The eyes are `MeshPhysicalMaterial` with a clearcoat
  cornea and an sRGB iris canvas (it was read as linear: grey eyes).
- Simon's old primitives are hidden, never deleted: `mapSimon()` reads the
  animate loop's writes to `simonHead` / `eyeGroups` / `mouthMesh` /
  `rShoulder` back onto the real rig, and puts `simonHead` on the real head
  every frame because every glance in the room is aimed at it.
- **The face is driven by FACE DIRECTION** (`const FACE`, before the lipsync
  block): one `Performer` per talking face turns the line's TEXT (sentence
  intent → `EXPR`, phonemes → `VIS`, stressed words → `BEATS`) and, for
  Simon's mp3s, the voice's envelope/spectrum into a pose a frame. The skin
  moves in the vertex shader (`FACE_VERT`, rest space, before skinning) from
  two attributes `dressGeometry` computes on the BASE head (`faceW`
  jaw/lips/"no face", `faceX` signed corner/brows/cheek) and three `vec4`
  uniforms on the person's material (`m.userData.uFaceA/B/C`, written by
  `FACE.applyRig`). Traps: `faceW.w` is 255 = "no face", chosen so a
  geometry WITHOUT the attribute (default w = 1) moves nothing — keep that
  convention if you repack; the weights use paintFace's landmarks (lip line
  1.5745, corners ±.027, brows 1.664), move a landmark in the paint and move
  it here; `applyMouth` owns the cavity's scale AND position (its top edge
  stays on the lip line) — nothing else may write `simonMouth.scale`; the
  speaking rate `RATE` (8.6 units/s) was calibrated on the fifteen
  recordings, re-run the calibration if the scripts' style changes;
  `speak()` / `ttsStart()` / `endSpeech()` / `stopSpeaking()` are the only
  places that start or stop Simon's performer — a new way to talk must call
  `talker.start(text, src)` and `.stop()` (`talker` is Simon's performer or the
  visitor's) or the face reads the previous line. `performer.force(pose)` holds a pose for stills.

## The street (THE STREET block) — what bites

- **A light seen in the bay is on the glass until proven otherwise**
  (street batch, 2026-12-21). The panes carry two layers — `MATS.verre`
  and the additive `PROBE.sheen` — both at roughness .03, and every scene
  light put a mirror highlight on them: a ball of bloom over the street by
  day. The sheen drops `directSpecular`, the pane caps it at .3 (keys
  `sheen`, `pane`, set in `setupReflections`). The room's real lamps reach
  the glass through the probe. To tell a thing outside from a thing on the
  glass, move the camera: the second one walks.
- **The tarmac stays matt.** The bay looks into the low sun; a road patch
  under roughness ~.8 turns into a sheet of glare (tried twice).
- **The street has ONE sun and ONE shadow map** (environment audit lot 7,
  2026-12-22). `bakeStreetShadow()` draws it once, from `captureProbe()`,
  over every visible mesh with `userData.outside` whose material is a street
  one; it is never redrawn. So: what moves (passers, the chase, a van door)
  is not in it; a new outdoor object built before the first probe is, unless
  it carries `userData.noCast` (grounds, facades and roofs do: plain boxes in
  `STREET.boxes` stand in for the buildings). The far row casts at a third of
  its height on purpose: at full height a 27° sun puts the whole street, and
  the room's own sunbeam, in shade.
- **`STREET.gain` and `skyMat.uGain` go together** (2.1 by day, 1 at night):
  they are the exposure gap between room and street, applied to everything
  out there after lighting. Brighten the street with them, never with the
  global exposure.
- **The ground is drawn from world position** (`SLAB_FX`, `KERB_FX`,
  `TAR_FX`), not from its UVs. No repeating tile out there again.
- **Facade seeds are folded (`mod 89`) before any hash.** At 100 000 the hash
  is past what a float resolves, and every window drew the same lot.
  `aG.y` is style + 10 x trade, `aG.w` is shop + 2 x floors: round both first.
- **What hangs on a building goes in `ROOF_BAG`** (vertex colours, no draw
  call of its own): downpipes, bells, dormers, aerials, the bins, the letterbox.
- **The exit sign belongs to `DOOR.pivot` and the ice van's tail lamps to its
  leaves** (`VAN.a`, `VAN.b`). The model has both vans' lamps in one mesh.
- **Nothing is picked out of a car body's grid** (environment audit lot 8,
  2026-12-22). `carBody()` makes paint and black sill only; windows,
  surrounds, lamps and grille are `carPanels()`, laid 4 to 9 mm proud, their
  points asked of `carSec()` / `carZ()` / `carX()`. Picking quads by zone is
  what gave stepped windows and black blocks. A panel wound the wrong way is
  simply invisible: check both sides, both ends. THE CHASE's estate uses the
  same parts through `chaseCarGeo()`; parts come NON-indexed.
- **Two levels of detail, chosen once** in `placeCar()` by `carFar()` (14 m
  from the room, 8 on a phone): `carGeos(type,far)`. No swap at run time.
- **What hangs on a wall is drawn at `SHEET_K` / `MENU_K`** (smaller on a
  phone; each opens full size on a tap). KTX2 would not help: canvases.
- **The car glass and paint read car space**, `aF` / `aG` written vertex by
  vertex in `placeCar()`; a new painted part needs both (use 9,9 in `aF.zw`
  to switch the seams off).
- **The street is built BEFORE the model has loaded.** `CAFE.mats` exists by
  then, `CAFE.meshes` does not: anything that edits the model's meshes hangs
  off the load (`slimPosts()`, `buildIceVan()`).
- **`new Color(hex)` outside is LINEAR**: write `srgbL(0x...)` for a colour
  picked by eye. The terrace was peach-coloured for want of it.
- **The trees' allowance is `minX` / `maxX` / `minY`**: a limb turns back at
  it and a card is moved in. Do not go back to dropping cards, it leaves
  bare stumps.
- **`camera.far` is 450**, not 25. Anything that assumed 25 (a shadow box, a
  CoC, a clip) must read `camera.far`. The DOF pass now always runs on "high"
  because it carries the street's distance softening (`dofMat.uBg`); a
  `uRange` of 8 m or more contributes NOTHING by design (it only ever meant
  "skip the pass").
- **Every material outside goes through `streetMat()` / `streetInject()`**:
  it gets the street's sun (an injected `RE_Direct`, NOT a scene light — one
  more light re-lights the whole room), the street's haze instead of the
  room's fog, and the night fade. A new outdoor material that skips it will
  sit in a different day. Give each variant its own `customProgramCacheKey`
  key, or three reuses the wrong program.
- **Varyings that pack integers must be rounded before `mod()`**: a constant
  varying comes back as 7.9999995 on some rows. `aG.w` (shop + 2×floors) did
  exactly that and turned whole scanlines of a house into a shopfront.
- **Facade detail fades per axis** (`dw.x`, `dw.y`), never on one shared
  width: a wall seen edge-on is fine across and sub-pixel along.
- **The courier's route still owns the car park.** The pavement trees keep
  the model's trunk positions (the z 2.7 squeeze is audited against them),
  the bay in front of the door (z -1.68..0.74) stays empty, and nothing new
  stands behind the vans' doors past x 11.30. Any new outdoor object near
  x 7-18, z 0-3 needs the route audit.
- **The flying man** is realized lazily (`buildHero()` once `REAL.ready`) and
  stops at x -10.2, z -12.5 because raycasts from SHOTS.gameplay to thirteen
  of his joints find nothing in the way there (at x -12.6 a mullion cut him
  in half). Move the shot, re-run `.work/exterior/probe_hero.js` (a `PROBE=`
  script for `shoot.js`) and move the stop.
- **HENRY TV is a render-to-texture studio** (`TVS`, `tvBuild`, `tvRender`):
  its people are `buildPerson` + `realizeRig` rigs re-parented into the
  studio scenes (not agents — they never walk and never take part in the
  wardrobe or the gaze lottery). Their mouths go through `tvMouth()`, which
  moves Simon's mouth mesh onto THEIR morphed lips (a fem / short face put it
  on the nose), and their faces through `FACE.anchor` / `FACE.ceo` (below):
  she reads `tvLine(st)` on the segment's clock (`src.at`), he says
  `TV_CEO_LINE`. Both renders force ACES tone mapping and restore it: the
  café's own renderer runs NoToneMapping into the HDR target.
  The LAST entry of `TV_STORIES` is the commercial break (`art:"ad"`,
  `tvAd()`: La Goffinerie's mark, name and `lagoffinerie.be`, 2026-12-18):
  one 2D canvas owning the whole frame, painted by the same function in
  the studio path (`tvRender` returns early — no studio pass, nobody reads
  it) and in the painted fallback (`drawTV`). Keep it last: the zoom
  player counts the stories before it and titles it "Commercial break".
- **THE CHASE** (bike + police car, `CHASE` / `updateChase`): each vehicle is
  ONE mesh in one material (`chaseMat`: metal / rough / glow / coat per
  vertex in `aF`, hub + kind in `aG`, wheels turned in the vertex shader,
  kinds rounded before comparing). The beacons light the street through
  `STREET.beacon` / `STREET.beam`, read by `streetInject` — every street
  material pays for that branch only while `w > 0`. The beam shafts are a
  ShaderMaterial: they and everything of the chase carry `userData.noProbe`,
  which `captureProbe` hides (a pass at closing time would freeze a beacon
  into the room's reflections). The parked sedan (z -19.4) and the south
  young tree (z -9.6) were moved OUT of the chair's only road-level slit —
  put anything back between z -8.5 and -11.3 on the café's parking lane, or
  a trunk anywhere the seat sees, and the chase is hidden again. The seated
  portrait shot never frames the bay. The chase CRAWLS through that slit
  (`CHASE_SLOW`, `chaseProfile` / `chaseS`: one analytic speed profile in
  time, the car on the same one `gap` seconds later): its z ranges are where
  either vehicle shows from the chair at 1280/1440/1920 wide — move the
  shot, the bay or anything in front of it and re-measure them. Wheels turn
  by distance (`-s/r`), never by speed × dt, or they skate on the brakes.
  The READER leaves window stool 6 for
  stool 8 as the visitor walks up to the table (`readerMakeRoom`, one-shot, instant on a
  resumed visit): from then on she is a station the pilot keeps .8 off
  (`pilotObstacles`), her aisle (x -1.18) is exempt from steering round a
  seated body (`a.aisle`: steered round the visitor she swung into stool
  7), and her closing route starts down that aisle.
- **Clothes are allocated, not rolled** (`pickDistinct()`, NO TWO ALIKE):
  any new cast member or rack colour must keep ΔE ≥ 16 (cast) / ≥ 12
  (extras) against everything worn, measured on the DISPLAYED colour
  (`shownLab` treats the hex as linear, as the café feeds it).
- **The vans' cabs are `CAR_TYPES.vancab`** (placeCar), the model's cabs,
  wheels and lamps are HIDE'd. The ICE CUBE bay is seen whenever the doors
  swing, so what the cab brings must stay out of it: the cab starts at
  x 15.30 (the bay's bulkhead stops at 15.25 — on the same plane its rear
  cap z-fought through as a starburst), and its twin tyres and wheel well
  top out at y .81 (the load floor, `VAN_DECK`, is .84). The skirt
  (`bandeau_bas.0`, SPECIAL) is a solid box: its top face is dropped at
  load, or it is a blue floor inside the bay. The boxes and the ICE CUBE leaves are still
  the model's; door hardware is `vanDoorKit()`, a child of each leaf so it
  swings with it. Mirror heads end at z 0.80 and the step bumper at x 11.30:
  both are courier-lane clearances.

## The interface over the canvas — what bites

- **No `backdrop-filter`, anywhere** (interface batch, 2026-12-21). The
  canvas repaints every frame, so a blurred plate makes the browser blur
  what is behind it every frame. Nine were removed; plates are tinted
  (alpha ~.92) instead. Do not add one back for a look.
- **Text straight on the picture gets a plate**: the subtitle track
  (`.subs`, which crosses the raised CV — white paper), `.prompt`, `.tlead`.
  On a phone `.subs` is `width:fit-content` between two edges; keep it so
  or the plate spans the screen.
- **`body.seated`** is toggled every frame beside `cine` and `talking`
  (`guest.state==="seated"`). The title sign fades on it — it sat on the
  pendant globe in the seated shot.
- **The stories of the arrival (`STORY`) borrow the guest, they do not visit.**
  Whatever a cue puts in the room (a key held, a seat, the ring, a mouth) is
  undone by `clear()` and `leave()`: add one, undo it there, and
  `test/stories.test.js` says if you forgot. Anything that counts a visit from
  `guest.state` (nudge, chase, reader, chair) must ask `STORY.on` first. The
  shots are framed for the CARD, not the window: use `frame()`, never a raw
  `SHOTS` entry. Three cards exist: wide (`flat()`), upright, and a phone on its
  side (`low()`, words on the left, so `frame()` turns the lens to put the
  subject on the right). Every gesture and every word forks on `TOUCH`. A pause skips the whole frame (`STORY.frozen()`), it never
  runs the room at dt 0: the hair springs divide by it.
- **The party of the jukebox (`PARTY`, `DANCE`) borrows the whole room.** Whoever
  is at it has `a.dn`; `restore()` puts back what `join()`, `clear()` and `lamps()`
  took: add one, undo it there, and `test/fete.test.js` says if you forgot. It
  never adds a light (every material would recompile), it moves the jukebox's own
  and the table's spot. Simon's place on the table is z +.12, not its middle: the
  opal globe hangs there. A new song needs `grid` and `kick` measured on its
  master. The song can change at ANY moment (`.jsw`): a new cue must read `S.t`
  or `S.beat`, never a time of the record, and `body.partying` must not hide the
  switch. Anything that sends the visitor to the chair must end it first
  (`startPilot`, `jbOnSit`). Nobody wears a headset: Simon had them removed.
  To see a moment of it: `jbPlayTrack(n)`, then step frames until `PARTY.S.t`; a
  headless Chrome needs `--disable-features=HardwareMediaKeyHandling`, or the Mac's
  media keys pause the record.
- **The welcome card staggers in on `.howto:not(.hide)`**, not on load, so
  it plays when the card opens and not under the wake-up screen. No
  movement of this kind outside `prefers-reduced-motion:no-preference`.

## New Year's Eve (one-off, `?reveillon`, 2026-12-30)

`reveillon.js` turns the café into a television picture for 31 December 2026: Charles and Léa at the card
table, Santa, a countdown, midnight. Nobody else downloads it. `eve()`, in the launcher at the end of
`index.html`, puts its text inside `vcScene()` at `mark("built");`, so **that string must stay unique in the
scene** (`test/reveillon.test.js`). Rehearse with `?reveillon=23:58:30`. It pings nothing: not a visit.
Santa's visit lasts 180 s from sky to sky (`VISIT`; `OUTIN` = what it takes to leave from each place), his sleigh
parks in the one empty bay (`BAYX`), and at 23:50:00 he lands for good. It stops by itself on 2 January 2027 at noon. To remove it: delete `reveillon.js`, `charles.bin`, `amis.bin`, `people/reveillon/`, `test/reveillon.test.js`,
`eve()` (and its `if` in `run()`), the `reveillon` line in `send()` of VCPing, `charles()` and `coil()` in `coiffures.py`,
the "New Year's Eve" lines of `tools/perf/poids.mjs`, and this section.
Lives are generators, one `yield` a tick (`charlesLife`, `leaLife`, `simonLife`, `evening`). Two tricks of cards, then
Charles rolls (`rollOne`, `kit`) and goes out; Léa, then Simon, join him (`outing`, `trioG`, `fit` = the laughs), and
the last outing ends nine minutes before midnight at the latest. **Simon outside is a loan**: `simUp()` lends his rig to
a pseudo-agent `sim` while no camera sees his chair, `simHome()` gives it back; anything that ends the evening early
must call `simHome()`. A NaN on him does not show in Chrome and tears him to shreds in WebKit: check there.
**One conductor** (`conduct`): a scene is a generator in `SCENES`, taken in `ORDER`, never two at once, and each starts only
when `need` says its people are free. A new scene must be undone by `settle()` at any of its steps: the right arrow
(`skip`) stops it there, and is the only key it listens to. **Whoever plays comes first**: any command calls
`enterPlay()`, nothing starts while `human`, and 30 s without a command (`IDLE`) give the evening back.
`MAINS` is the electricity (`k` 0 to 1): what must go dark in a power cut is in `MAINS.list`.
In the dance, `ICE` is a moment of its own (never a loop: 110 to 170 s between two): people change places in the black of a
cut (`atCut`), `d.act` is a move laid over the party's, and `placesBack()` must undo it all.
What a moment puts in their hands (the Cointreau, Rémi's lit bulbs) is taken away by `props()`. **Léa and Charles are friends, not a
couple**: never the two of them alone in a moment of the dance (Simon, 2026-12-31).
Between two scenes the camera is a loop of events (`EV`: each a sequence of shots, a weight, a `when`), never a fixed order.
On a television (`TVR`, key **I** shows it): the picture is computed at 2.65 Mpx at most and enlarged, its size changes only at a
cut and never drops for nothing; one view melts into the next (`melt`), black is only for people who change places. `rehearse()` draws
everything hidden once before the curtain, so a new prop must be in the scene by then. `calmHands` gives back over a third of a second
any jump of an arm; views from outside are printed lighter (`e`, `g` of a shot), no lamp added.
Small lives are in `HAB` (`HAB.soon(s, f)` = later, undone with the scene); snow settles on what is parked (`settles`, `LAID`).
A dancer's hand can only take a grip listed in `DANCE.holds`: with any other name the arm hangs. In a moment of the dance,
call `clearOut` last: it moves away whoever has no `act`. The staff's turns are eased in `turns()`, every picture, because `tickService` is not.
Their faces are stored in the order of the points of `tetes.bin`: whoever builds that file again runs
`people/reveillon/charles.py` and `lea.py` after it.

Charles is modelled on a photo Simon gave (never in the repo), like Florence and the ice man. His head and his
curls are in `charles.bin`, asked for by `reveillon.js` alone; without it he falls back on a mixed face and short
hair. Rebuild: `python3 -I people/reveillon/charles.py` (Blender in the path, 30 s) — **and again whenever
`tetes.bin` is rebuilt**: his points follow that file's list, and the page refuses him if the count differs.
`PLUS` (tetes.py) and `ONLY`/`OUT_BIN` (both) are what keep him out of everybody's files.

Léa is modelled on a photo Simon gave (never in the repo). Her head and her hair are in `lea.bin`, asked for by
`reveillon.js` alone (`loadLea`); her lips, brows, beauty marks and flower earrings are drawn there too. Rebuild:
`python3 -I people/reveillon/lea.py` (80 s), and again whenever `tetes.bin` is rebuilt. Simon wants her slightly
round: `heavy` in `REAL_TRAITS.lea`, `head-fat-incr` and `cheek-volume-incr` in `lea.json`. To remove her with the
evening: `lea.bin`, `people/reveillon/`, `longlea()` in `coiffures.py`, `hd.a==="lea"` in `index.html`.

Floriane (third at the cards; she falls when the others go out), Nicolas (fourth) and Remy (the BravoReno electrician) are
modelled on photos too, in `amis.bin` (`loadAmis`). Rebuild: `python3 -I people/reveillon/amis.py` (80 s), and again whenever
`tetes.bin` is rebuilt. To remove them with the evening: `amis.bin`, `longflo()` and `nico()` in `coiffures.py`, `outfit.snug` in
`dressGeometry` (a top drawn in to the skin, nobody else wears one), `SKIP` in `tetes.py`.
Four at the cards need a longer table: a second top is laid over the round one, up to z 2.6, on a leg of its own. **The
megaphone** is one object (`HORN`): `hornScene` (Simon hears nothing, then falls; `hornDone()` undoes it at any step) and the
dance, where Nicolas talks in it four beats out of sixteen (`hornBar`) and has a moment, `hailer`. While `HORN.keep`, `clearOut`
leaves him where he is. Its noise is heard only with the music on.
Who is taller than whom is `SIZE` (Simon's order, 2026-12-31): Nicolas, Léa, Florence, Floriane and Remy alike, Charles, Simon, the ice
man. It goes through `rig.root.scale`; Simon himself is never scaled, his chair was measured on him.

## Conventions

- **Commits** — conventional style with a scope, then an em-dash clause, in
  French: `fix(café/marche): la foulée cesse de mentir — …`. Dense subject
  lines; a body when the change earns one, with the measured numbers in it.
- **Comments** — English, dense, and they explain the WHY, never what the next
  line does. Match the surrounding density; this file is written with care.
- **Docs** — `README.md` is English, `VIRTUAL_COFFEE.md` is French. Keep it
  that way, and keep both in step when the room changes.
- `prefers-reduced-motion` (`const RM`) is respected seriously: under it nobody
  walks. Any new movement needs an RM branch that still leaves the scene alive.

### The vehicles, drawn (vehicles audit, lots 2 to 10, 2026-12-29)

- `vehicules.bin` holds five cars, the BravoReno panel van, the ICE CUBE truck, wheels, seats,
  people and objects. Rebuild: `cd vehicules && blender -b -P vehicules.py` (5 min). Fictional
  makes only. `matieres.json` is the palette; it travels in the file's header.
- `vehicles()` (index.html, "THE VEHICLES, DRAWN") runs first in the wings, builds everything
  out of sight, then swaps in one go: old cars disposed, shadows baked again, reflections retaken.
  The lofted cars stay until then, and for good if the file fails.
- NO NEW PROGRAM: all of it uses the chase's (`chaseMat("chase")`): `aF` = metal, rough, glow,
  coat; `aG` = hub x, hub y, shade x 255, kind. Glass is the same material blended (`vehGlass`).
- The truck's door hinges are the courier's (`VAN_*`): never move them without replaying his round.
- A model's name must stay 25 mm clear of the lamps: the generator searches the place and stops if
  there is none.
- Two panels at exactly the same place flicker by blocks of 32 pixels in WebKit: look for them there.
- `updateTraffic`: a silent car every 40 to 90 s, never with the chase. `VEH.next=0` calls one.
