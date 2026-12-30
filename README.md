# Virtual Coffee

An interactive 3D resume. The welcome card answers, in the order a stranger
asks: who (Simon Goffin, Product Manager in private banking), what (this café
is my resume), and which way in, as two cards that say what you get and how
long it takes. **"Sit down with me"** walks your character in from the door
and across the room to the chair facing him — any arrow key, a tap on the
floor or **"Let me walk"** takes the wheel back. **"Explore the café"** hands
you the room: **the arrow keys are yours** (physical WASD works too, which
lands on ZQSD for AZERTY, or a tap on the floor — the only control a phone
has), and nothing moves until you move it. Under them, **"Just the resume
(PDF)"** for whoever has thirty seconds. A third-person camera follows you —
drag to look, wheel to pull back, Shift to run — and the chair across the
table is marked by a ring on the floor, an arrow and a sign above it: the
**green cushion**. Simon greets you the moment you step in, with his **name
over his head** for as long as you are on your feet; on the exploring path he
says where the chair is *before* he tells you to have a wander, and if forty
seconds go by without you finding it, **"Talk to Simon"** starts to pulse and
he says it again. The **?** pill in the corner is the full manual, any time.
The conversation itself waits until you are actually in the chair.

**The dock** (`#dock`, bottom centre) holds everything the visitor can do right
now, as buttons that do it; `renderDock()` reads the state of the visit ten
times a second and writes the DOM only when the answer changes. On your feet:
*Talk to Simon · Show me around · Resume*, plus a gold *Open: …* in front of
something that opens. Being walked: *Let me walk*. At the table: *Explore the
café · See the resume*. While he talks: *Skip*. A new action goes there, not in
a fourth corner. *Show me around* (`tourNext()`) walks you to the next thing
you have not opened — the frames about Simon first, then the rest, the
employee-of-the-month gag last — on the same planned route as a tap on the
floor, then turns the camera to it.

**The career is on the walls** (2026-12-22, lot 2). Beside the diploma cabinet
hangs a *Work experience* panel, one box for Nagelmackers, one for Degroof Petercam and one for EY;
the cabinet itself opens, one card per diploma or certification (what it is,
what he took from it), on the card of whatever was under the finger. Every
readable takes its words from one table, `ABOUT`: `say` (what the bubble
promises), `btn` (the gold button), `rank` (career 0, his own projects 1, the
rest 2, the gag 3: order of the tour) and `ask` — the topic the card's **Ask
Simon about this** starts, after seating him if he is standing (`askTopic()`,
`askSimon()`). A gold dot marks what he has not opened yet (`DOTS`, one
mesh for all of them) and the dock keeps the count, *4 of 12 discovered* (`FOUND`,
kept with the visit). A new readable needs a line in `ABOUT`, a place in
`DOT_AT`, and its key in the ping's `ITEMS` **and** in Jarvis's `store.ts`.
The facts on the cards come from the CV and the recorded script: add none that
is in neither.

Why two buttons: the card used to have one, labelled "Take a seat", and it
seated nobody — it dropped you standing in the doorway. A visitor who has just
clicked "Take a seat" believes he has one, so he looks at the room and never
for a chair. The funnel to watch is `enter → section` in the Jarvis counters:
both buttons count as `enter`.

Sitting down starts a conversation: Simon says two words of welcome, asks what brings
you here, and your answer (one of three) decides which questions come first. The CV
stays on the table; "See the resume" lifts it whenever you want. The **question box**
sits at the bottom of the picture: three questions at most, in your own words, and
"Something else…" for all nine subjects — work experience, education, skills,
certifications, languages, then, once two have been heard, off the clock, AI long term,
why banking, how I built this. Each is an exchange of about half a minute, subtitled,
in voices read by a model (see "Voice"). A subject you have heard goes back to one word
in the list; ask for it again and he says so before repeating himself. After four of
them the goodbye is offered too. The box carries
a permanent **Download the resume / LinkedIn** row from its
first option: seeing the sheet again or keeping it must never be more than one
tap away. On a touchscreen that tap opens the sheet full-screen in the readers'
overlay instead of lifting it into the room — a whole A4 framed on a phone is
five-pixel body copy — so the phone gets the page whole, at 17 px, panning under
a finger. Leaving is not quitting — stand up mid-visit (the sit-down blend,
run backwards), wander the room, and the moment you take the chair again the
box reopens exactly as you left it, green markers, tier and all. Sit at one of
the window tables and **Florence, the barista, brings you a coffee** — she makes
it, carries it over on a tray, sets the cup down in front of you — and comes back
for the cup once you have gone, while the waiter minds the till. The **LinkedIn
link rides in that row too, from the very first option** — it used to be the
outro's reveal, which put the one link a recruiter actually wants behind eight
minutes of audio. The outro ends the visit. When Simon finishes that outro the
barista comes over, says they're closing, and the room empties around you.

**Three stories before the door** (2026-12-26: "like a story on Instagram").
At every arrival, once the wake-up screen is gone, the café shows what can be
done in it: walk, open what carries a gold dot, ask Simon. They play by
themselves; tap right or left, hold to pause, `←` `→` `Space` `Esc`, or the
buttons. A touch screen gets its own gestures and its own words (tap, slide one
finger, spread two), a computer the keys and the mouse. The card takes nearly
the whole window and what is around it is solid dark. Nothing is recorded: the
card is a transparent window on the running room (`STORY`, "THE STORIES" in `index.html`), the visitor in it is the one who
will walk in, and each story is a list of cues, `[second, what happens]`, plus a
camera (`SHOTS.story`). They end on the welcome card, whose "How the café works"
plays them again; in the room `?` is still the written list. They were for the
first visit only until 2026-12-27; now whoever comes back gets them too, and
"Skip" is one press. A page reloaded in the middle of the conversation gets them
as well, and they end on the chair, where it was left (`backToTable`). Only a hand
already on a button keeps them away. Reduced motion gets one still picture.
`node test/stories.test.js` leaves each story at every cue and checks that
nothing of it stays in the room.

**A reload costs nothing.** The visit rides in `sessionStorage` — per tab,
gone when the tab closes — so a page that comes back (a phone discarding a
background tab is the usual reason, and why "left alone for ten minutes" used
to return you to the front door) puts you back in the chair, once the three
stories are played or skipped, with your green markers, your unlocked tier and your outro state. No welcome, no walk, no
monologue, and deliberately no audio: there is no user gesture on a reload, so
the first section you click is what turns the sound back on.

There is a mute pill (or `M`) for the voice, a skip pill (or `space`) to cut
him off, and the subtitles carry every word without sound. English only (the FR
mode was retired: the scripts only exist in English). Under
`prefers-reduced-motion` the walk is skipped: you appear seated at once.

**Live** : <https://ndashiz.be/virtualcoffee/>

## How it is served

GitHub Pages serves the café; the VPS answers one question about it.

`ndashiz.be` is a Cloudflare-proxied domain whose origin is the **user** site repo
`Ndashiz/ndashiz.github.io`. Every other repo on the account is published as a
*project* site underneath it, at `ndashiz.be/<repo-name>/` — so this repo being
named `virtualcoffee` is what produces the URL. Renaming the repo moves the site.

```
git push  →  tests, build, budget  →  GitHub Pages  →  ndashiz.be/virtualcoffee/
             (.github/workflows/pages.yml, ~2 min)     └── then Cloudflare cache (~10 min)
```

That is the whole deployment. There is no server to restart and nothing to copy.
The repository's Pages source must be **GitHub Actions** (Settings → Pages). If it
is ever set back to "Deploy from a branch", the site still works: the repo itself
is a complete café, only slower to arrive.

### Fast (2026-12-28)

The repo is what one works on; `tools/build/` makes what goes online from it: the
page without its comments, the room and the people packed, half-size surfaces for
a phone, every file under a name that changes with it and is kept a year.

| screen gone, on an Apple M4 | before | after |
|---|---|---|
| first visit, Chrome | 20.2 s | 7.1 s |
| first visit, WebKit (Safari, DuckDuckGo) | 24.4 s | 8.1 s |
| coming back, Chrome | 5.7 s | 3.4 s |
| coming back, WebKit | 7.8 s | 4.6 s |

```bash
node --expose-internals tools/build/build.mjs   # dist/, as it will be online
node tools/perf/poids.mjs                       # what it weighs, against a budget
node tools/perf/visite.mjs --tout               # how long it takes, both engines, first visit and return
node tools/perf/couture.mjs                     # dressed in the worker = dressed on the page
```

The first two run at every push and can stop it. The last two need a graphics
card, so they are run by hand; `visite.mjs` fails when slower than its limits.

### Why the CV is not on the VPS

Moving it there was tried and deliberately reversed. Serving the café from the
VPS would have made the switch same-origin and removed every line of CORS below
— but it would also have made **the CV itself depend on a personal VPS being up**.
A resume that 404s because a box rebooted is a worse failure than a switch that
occasionally cannot be flipped, so the dependency runs the other way: Pages
serves the page, and only the *switch* asks the VPS.

The route that would have made it possible — a Cloudflare Origin Rule
overriding the origin for `/virtualcoffee*` — turned out to be a paid feature on
this account, which settled the question.

`jarvis/deploy/nginx-virtualcoffee.conf` and `deploy-virtualcoffee.sh` are kept
as a working standby: they still publish and serve the café correctly, and the
ping's absolute url means the page behaves identically either way (its origin is
`https://ndashiz.be` in both cases). If you ever enable that path, remember the
copy under `/var/www/virtualcoffee/` drifts the moment you stop deploying to it.

### Still true

- **The LazyPO Cloudflare Worker does not apply here.** Its route is
  `ndashiz.be/pro/*`, so `/virtualcoffee/` gets no auth gate, no CSP and none of
  its security headers. Nothing on this page needs them.
- **`robots.txt` cannot live in this repo.** Crawlers only read
  `ndashiz.be/robots.txt`, served by `Ndashiz/ndashiz.github.io`. Same for a
  sitemap entry.

## Layout

```
index.html          Everything: markup, CSS, the VC shell, the scene code
ANATOMIE.md         Body measurements + 100 joint criteria — the cast's reference
cafe.obj.txt        The café itself — real 3D model, ~95k tris (5.1 MB, ~980 KB gzipped)
tex/*.png           13 baked label maps — trophy cabinet, diplomas, van (~376 KB)
DIRECTION_ARTISTIQUE_2026.md  The 2026 design brief, space by space (French)
people.bin          The cast's bodies, clothes and hair — one skinned mesh per person,
                    two levels of detail (~1.1 MB, built by people/)
vehicules.bin       The street's cars and vans (4.7 MB, 2 MB on the wire, 0.4 MB on a
                    phone), built by vehicules/ and asked for once the café is open;
                    without it the cars lofted in index.html stay (?vehicules=anciens)
vehicules/          The Blender generator that draws them (see CLAUDE.md)
people/             The offline Blender pipeline that writes people.bin
coiffures.bin       Everybody's hair but Simon's, as locks, with the brows and the long
                    beard (665 KB), built by people/coiffures/; without it the shells
                    of people.bin are worn (?cheveux=anciens shows them)
tetes.bin           One head per regular (420 KB) and peaux.jpg, the detail of four skins
                    (52 KB), built by people/tetes/ from CC0 sources; without them the
                    old common head is worn (?tetes=anciennes shows it)
vetements.bin       Clothes cut from patterns and dropped as cloth (1.9 MB): tee, sweater,
                    shirt, trousers, four pairs of shoes, two aprons; plis.webp, their
                    folds standing and seated (198 KB, 80 KB on a phone), built by
                    people/vetements/; without them the clothes of people.bin are worn
                    (?vetements=anciens shows them)
tenues.bin          Seven more garments for whoever is not a regular (2.0 MB): polo, hoodie,
                    overshirt, coat, dress, wide trousers, shorts; same builder, no picture
                    of its own, fetched once the room is open; without it they wear the
                    clothes above
mains.bin           Hands with nails and three bones a finger, a man's, a woman's and
                    Simon's (98 KB), and mains.jpg, three complexions and a relief
                    (73 KB), built by people/mains/ from CC0 sources; without them the
                    old hands are worn (?mains=anciennes shows them)
simon.bin           Simon's own body, coat and hair (1.1 MB), and simon-peau / simon-relief
                    .webp, its colour and relief (half-size -1k for phones), built by
                    people/simon/ from CC0 sources; the shared body is his fallback
person.obj          Retired segmented body (USE_PERSON_MESH=false, never fetched)
fonts.css           @font-face for the three self-hosted families
fonts/*.woff2       Space Grotesk · Inter · Caveat (latin + latin-ext)
three.min.js        three.js r134, vendored
audio/en/*.mp3      The narration, one file per clip (see "Voice")
audio/en/visitor/   The visitor's questions, m/ and f/, by character (see "Voice")
audio/en/v1/*.mp3   The retired v1 recordings — kept, never loaded
audio/music/*      The jukebox's four tracks — Simon's own songs; lazy-loaded,
                    never fetched before someone presses play
preprocess_music.py A small numpy DAW + afconvert (AAC 128k) — source of the three
                    original tracks they replaced (removed from the repo, alive in git)
og.jpg              1200×630 share card, rendered from the scene itself
favicon.svg
.nojekyll           skip the Jekyll build on Pages
```

**Why the model is a `.txt`.** Pages serves `.obj` as `application/x-tgif`,
which the CDN will not compress — the old 1.35 MB model went over the wire
whole. As `text/plain` the same file gzips better than 5:1, so a model nearly
four times the size lands *lighter* than the one it replaces. The loader
fetches a URL and parses text; the extension means nothing to it.

`cafe.obj.txt` is preprocessed offline from the stage tool's glTF-binary export
into **final world coordinates** (Simon's table at the origin, tabletop at
y=.8025 — the height every scene anchor assumes), quantized and deduped, one
`usemtl` per object. The scene has its own ~60-line parser: no `OBJLoader`
exists in the r134 UMD build, and none is needed for a file this repo itself
produces. Faces merge into one mesh per material (~55 draw calls). Since the
2026 design pass the model's French `usemtl` names (`chene_sol`, `laiton`,
`marbre`, …) are only the starting point: the loader re-assigns objects to
the material they PLAY by name (`REMAT`), drops what the new furniture
replaces (`HIDE`) and keeps the bounding box of everything it rebuilds
(`CAPTURE` → `CAFE.boxes`) — see "The design pass" below. If the fetch
fails, the room is gone but the table, Simon and the resume are all
procedural: the conversation survives on a bare parquet.

The map also carries what the room could never show before: a **front wall**
with Simon's trophy cabinet (PSPO, PSM I, Dynamics 365, Azure, the Solvay
diploma, Le Wagon), and a **real outside** — a parking lot with a van and a
car, and a treeline — visible through the storefront (since 2026-09-28 the
treeline and the car are gone and both windows look onto a real street: see
"The street"). The trophy labels ship as
baked PNG under `tex/` because they carry awarded titles and vendor marks;
everything else stays procedural.

The map's three framed press clippings are **dropped** in the preprocessor
(`DROP_NAMES`), and the pair `drawPress()` used to paint on the back wall went
with them: a café papered with invented headlines about its own owner reads as
bragging. What hangs on that wall now is one small plaque — *Employee of the
Month*, awarded to a man nobody in the room has ever met — painted by
`drawEotm()`, and, back by popular demand, four
frames of **The Daily Salfari** (`drawArticle()`): the building he rebuilt
alone, the first triathlon, the one-man web-and-AI studio, and the unpaid
syndic of his own co-ownership. The rule was never "no press" — it was
"no invented press", and all four actually happened. Each hangs in an oak
gallery frame with an ivory mat under its own bronze picture light.
Like the plaque they are registered readables: walk up and they open full
size, article legible, ink illustration and all — and once one is open,
**an arrow either side steps to the next story** without walking back to the
wall (the plaque and the television stay out of that ring: one is not an
article and the other is not a page). On the back wall, between the HENRY TV
and the menu board, a poster in a snap frame advertises **La Goffinerie**, the
studio that built the café ("Like this café? We built it."): hung where the
guest chair looks, it opens full size like the papers, with a **Visit
lagoffinerie.be** pill under the card (`it.href` on a readable). Its opens are
counted as `goffinerie`. The welcome card's footer credits the
studio too (*Developed by La Goffinerie*). The preprocessor also squares up the eight wheels (the export
mounts them sideways), copies the ICE CUBE lettering onto the van's rear doors,
moves the plant off the one run of wall a toilet door fits on, and clones the
van one parking bay over for a second firm — BravoReno the electrician, whose
livery the scene paints (`drawBravo()`).

**The van has a driver now — and he delivers INSIDE.** On a slow loop
(~55 s, most of it spent with the tailgate shut so the lettering stays a
readable poster), the ICE CUBE courier appears from behind the cab, swings
the two rear leaves open — real doors now, split on the ICE|CUBE seam, each
carrying its half of the decal — takes two printed bags of ice off the sill,
crosses the lot, steps the kerb and the threshold (the ground function knows
all three levels), shoulders through the café's own swinging leaf, hands
full, and carries the load across the room and round the EAST end of the
counter — the barista's own authored lane. The bags go down on the floor at
the mouth of the service aisle, by the drinks fridge: the counter body hides
the bags themselves from the room, so what reads is the gesture — he bends
behind the bar, he comes up empty. The barista turns to watch the delivery
land, patrons glance over (the ice man outranks the window in the gaze
lottery), the stroller yields the doorway while the courier holds it, and
the delivered pair stays on the floor until the next round restocks it
off-camera. The walk back out is the tell that sells the whole act: hands
free, arms swinging in opposition, longer stride, +18% pace, chin up —
against the loaded walk in (redone on 2026-12-29): the trunk a little into
the walk, the arms two plumb lines from the shoulders, the bags upright and
flat against the legs, feet further apart, knees kept bent, shorter steps,
eyes four metres ahead. He is in a rust tee and dark shorts, a cap back to
front, broad in the shoulders, a beard along the jaw. Half a second's pause at the van, both
leaves shoved shut, back around the nose to the cab. Behind the doors the
scene builds the cargo bay the model never had (the closed box's own rear
face is stripped at load): dark walls, a pale alu deck, a part-worked
pallet, and one 6500 K strip across the head of the opening — the only cold
light in a warm scene, which is what reads as refrigeration. One mark,
three supports: the firm's own logo (`tex/logo_cube.webp`) is printed in his tee, chest and back,
28 cm wide, and on the bags, while the van keeps
its baked PNG.

Around the delivery, the outside grew up (2026-08-23, Simon directing from
the chair): all three vehicles are **reparked onto the ligne_place grid**
they used to straddle (fixed in the preprocessor and in the shipped OBJ);
the painted backdrop behind the window bay is now **his actual skyline** —
a Big Four house and two banks the café already talks about, *NdaBank
Private Wealth* and *HENRY Investment Bank*, names on plates sized to
survive the glass; and the **flying man stops now**: he sweeps in, pulls up
at the bay, hangs there looking into the room for a beat — the gaze lottery
lets the window bar catch him at it — then leaves the way he was going.
The welcome card teaches the real rules at last: the yellow circle is where
the interview starts, and the café hides the rest — walk up to things and a
bubble says what they can do. Inside, the laptop guy's screen runs LazyPO
(sprint board, burndown and all; he is Weiyi since 30 December 2026, with his own
face, hair, round glasses and black jacket), and both faces of the VIRTUAL COFFEE sign
plus the trophy-cabinet banner finally read the right way round — the sign
canvas was painted mirrored for both quads, the plaque PNG was stored
rotated 180°.

**Two televisions, one feed** — HENRY TV, sound off: six stories on an
eight-second loop (a 48-second "video", which is what the player's scrub bar
actually measures), a presenter whose mouth moves, and a ticker carrying only
real quotes. Since 2026-09-29 the feed is a small 3D studio rendered into a
texture (`tvBuild()` / `tvRender()`, 768×432, 15 Hz — 512×288 and 8 Hz on a
phone): the presenter is a real person from the café's own skinned-body
pipeline, in a burgundy blazer behind a lacquered desk under a three-point
light, talking with Simon's mouth, blinking, glancing down at her notes, in
front of an out-of-focus set; the story box over her shoulder carries a
broadcast chart that draws itself in (area, previous close, price flag) for
the three market stories, and a real scene for the other three — NdaBank's
chief executive in a charcoal suit and tie at a walnut lectern, in front of a
navy step-and-repeat, with gooseneck mics, the press pack's flagged mics and
their flashes; EU flags stirring in front of a glass facade; a trading floor
at night for tonight's programme. For those three the gallery CUTS to the
picture full frame from 2.2 s to 6.6 s of the story, then back to her — the
way news runs footage, and the only way a man at a lectern reads at the size
of a café television. The channel furniture (bug, clock, lower
third, ticker) stays crisp 2D over the render, and the render is filmic
(ACES) so the key light does not burn her face. The painted feed (`drawTV`)
still runs until people.bin lands, and the zoom reads the studio's own frame
back (`tvReadInto`).

Walk up to a screen or the plaque and a bubble says it opens; click and
`openZoom()` re-runs the painter at 2× into a full-screen canvas rather than
blowing up the wall texture, so the ticker is legible — a second of "connecting
to the live", then the picture, a progress bar and the current story. One big
arrow sends it back.

### The people (real bodies, 2026-09)

Everyone in the room — the cast, the extras, the guest and Simon — is now **one
continuous skinned body**, not a stack of capsules: `people.bin` carries
FinalBaseMesh re-posed to the rig's rest, heat-weighted to the rig's **own
joint names**, so a `THREE.Skeleton` binds straight onto the `THREE.Group`
joints `buildPerson()` already makes. Every behaviour layer, `applyPose()`
and its `LIMITS`, the seats and the props keep driving the same joints —
nothing about how people move was rewritten. The capsules are still built
first and only swapped once the file lands (`realizeRig()`), so a failed
fetch leaves the old cast in place.

- **Dressed, not painted.** Tee, shirt, sweater, blazer, trousers, shoes and
  a bistro apron are shells cut from the body offline — hems exactly on a
  line, cloth that falls from the chest and the shoulder blades instead of
  clinging under them, sleeves that taper. The body faces a garment covers
  are dropped at runtime; body + clothes + hair merge into **one draw call
  per person** (the capsules were ~30).
- **Faces.** The base head's eyes are cut open; real eyeballs turn in the
  sockets under upper lids that rest on the iris and follow a downward
  glance; brows, lashes, lips, stubble and beards, the fuzz of a hairline and
  the lines of age are painted per person onto a canvas projected round the
  head. Eight haircuts, each a shell that thins to nothing at the hairline.
- **A head that turns in one piece** (faces audit, 2026-12-21). The file's
  weights shared the face between the neck and the head, so a glance wrung
  it: at 45° the brows had turned 41° and the chin 19°, the eyeballs sat
  11 mm out of their sockets and the hair 10 mm off the scalp. The weights
  are rewritten when the file is parsed (`rigidSkull()`): everything above a
  plane from under the jaw to the nape belongs to the head, and the neck
  does the bending below it. The head now turns about the top of the neck
  rather than the middle of the forehead, yaw before pitch, and takes most
  of a look so the eyes are no longer pinned in their corners.
  `node test/visage.test.js` skins seven poses on the real `people.bin` and
  fails if brows, eyes, nose, mouth and chin stop turning together.
  A rigid head also shows three times as much of every pose written for the
  old one, so the bows were retuned: a look down gives the head 18° at most,
  the man at his laptop sits at 21° instead of 33°, and neck plus head never
  pitch past 29° — the same test checks that no part of the chin is behind
  skin or cloth at that limit.
- **A face for each person** (faces audit, lot 8, 2026-12-21). Only
  Simon and the television's people had an expression; the sixteen
  others shared the one blank face the mesh was modelled with. Each now
  starts on a rest expression — the barista smiles, the man at his
  laptop frowns at it, the three standing by the bar each listen their
  own way — and the walk-ons draw theirs from a small pool, the same one
  at every visit.
- **Dark skin that stays brown in the shade** (faces audit, lot 7,
  2026-12-21). The two darkest skins of the cast turned red-black
  wherever the light fell off — the shaded half of a face lost its eyes
  and mouth. A dark brown is red-heavy in linear light and the film
  curve widens the gap in the dark. The skin's final colour is now
  pulled toward a brown of the same lightness, more as the skin is
  darker and the light dimmer; light skins are untouched.
- **Temples without a line** (faces audit, lot 6, 2026-12-21). Every
  short-haired head had a grey triangle on the temple, cut level at brow
  height, and a paler rectangle beside it. Two causes: the scalp's tint
  was fenced by fixed heights instead of following the hair, and the
  skin's shine switched on along a level line. The tint now goes where
  hair stands over the skin and grows there — one hairline table shared
  with the face paint — and fades at its edge; the shine fades in too.
- **A beard that is a beard** (faces audit, lot 5, 2026-12-21). The face
  is painted on a canvas wrapped round the head. The beard was soft dots
  and sub-texel hairs inside a hard outline — blotches with a mask's edge.
  It is now a density that fades over 8 mm, an even ground under fewer,
  longer hairs laid on the head's real radius, with a mouth-shaped opening
  and a moustache the width of the lip. The canvas is twice as fine on a
  desktop, the shader paints nothing beyond its edge, and no longer wipes
  the paint off every surface that faces up or down.
- **A neck that turns on the spine** (faces audit, lot 4, 2026-12-21). The
  file's `neck` joint sits 3.5 cm in front of the neck it moves, so a head
  that turned 45° slid 14 mm sideways off its shoulders and a head that
  bowed rose. The neck now turns about `NECK_PIVOT`, on the head's own
  vertical axis at the base of the neck: a glance spins the head in place,
  a bow carries it forward. Simon and the television give the neck the
  same .45 of a turn as the room. `node test/visage.test.js` checks both,
  with the file's joint as the control.
- **Eyes in a closed socket** (faces audit, lot 3, 2026-12-21). The opening
  cut for each eye is wider than the ball behind it, so the inner corner
  showed the room through the head — a white spark beside the iris. A fan
  of triangles from the rim of the cut to the centre of the ball closes
  it (`socketFloor`), shaded like the corner of an eye. The upper lid no
  longer swings sideways with the eye, the two eyes converge on what they
  look at (3.7° between them at a metre), an extra's blink closes in 80 ms
  and opens in 150, and an iris is the same at every load. `node
  test/visage.test.js` checks the rim is closed, the lid, the convergence
  and the blink.
- **Their clothes are mended when the file is parsed** (`tidyClothes()`,
  2026-12-23): one straight hem line per top, open edges smoothed and held
  off the skin, collars that follow the neck, trousers down to the shoe,
  nothing drawn under a jacket or behind an apron. `node
  test/vetements.test.js` measures it on the real `people.bin`, along with
  the skin, hair, eye and shoe colours; `tools/vues/personnages.js` shoots
  the ten regulars for a before and after.
- **Their hands rest on things** (`contactLayer()`, 2026-12-23): two-bone
  inverse kinematics puts wrists and soles on the bar, the table, the keys,
  the cup, a thigh, the ring of a stool. Six ways of standing with the weight
  on one leg, two or three ways of sitting per person, a cup that goes to the
  lips in the hand that holds it, customers who sit down and get up. `node
  test/appuis.test.js` measures it, `tools/vues/appuis.js` shoots every hold.
- **They walk on their feet** (2026-12-24). A foot stays where it lands until it
  leaves: heel, sole, ball, toes, with a shoe that bends. The pelvis rides over
  the leg that carries, shoulders turn against hips, no two people swing their
  arms alike, and a hand goes round the hip instead of through it. They look
  where they are going before they go. In a turn the feet lead: an about-face goes
  round on both soles, any other takes a step, and nothing crosses. `node
  test/marche.test.js` measures it, `tools/vues/marche.js` shows a stride.
- **Faces that answer each other** (2026-12-24). Whoever speaks moves lips, brows
  and hands on the words that matter (fifteen gestures); the others look at the
  eyes, then the mouth, then away, nod, smile, laugh. The room looks up when
  someone comes in. Simon listens with his face while you ask.
- **Hair, aprons, hems and the scarf follow** (2026-12-24), a beat late, on small
  springs; an apron lies on the thigh that lifts it.
- **Nobody alike** (2026-12-24). Twenty complete outfits, patterns, coats over
  jumpers, four builds, ages from 19 to 76 that show in the back, the waist, the
  hair and the step, five ways of walking; watches, glasses, earrings, caps, totes,
  backpacks, shopping. Two people in sight never wear the same outfit. Passers cast
  their shadow on the pavement and on the café's wall; the presenter has a face.
  `node test/population.test.js` draws a few thousand of them,
  `tools/vues/population.js` shows the twenty.
- **Nobody in front of the camera** (2026-12-24). While you are at Simon's table the
  two chairs beside the lens take no customer and the waiter has nothing to carry
  there; while he talks, nobody behind him stretches or laughs, the delivery waits
  outside, the police chase waits for a silence, and the television dims a little.
  Over forty simulated minutes: 165 s of people crossing the picture, now none.
  `node test/champ.test.js`, `tools/vues/champ.js`.
- **The two of them talk** (2026-12-25, every topic and the goodbye). The button is
  a question in your own words; click it and the sentence leaves the menu, your
  character says it, Simon listens, answers, gets a second question, thinks before
  the hard one, and asks one back. Thirty to sixty seconds each, with some humour:
  the croissant is decorative, the chair is version one. **The camera is on whoever
  speaks**, and turns to them in the silence before the first word: five fixed shots,
  hard cuts, no zoom, and on an upright phone one face at a time. The subtitles carry
  a name. The silences are written and kept to a few milliseconds. `?solo` gives the
  old monologues. `node test/scene.test.js`, `node tools/vues/scene.mjs OUT [topic]`.
- **You have a say in it** (2026-12-26). He asks what brings you here, and the questions
  offered follow from it. Three at a time: what comes next on the subject, then the next
  subjects; all nine are behind "Something else…". When he asks you something, you answer,
  one of three; say nothing and your character does after seven seconds. **Next** (→, or a
  tap on Simon) goes on to the next line, **Stop** (space) gives the questions back, and
  "You were saying?" takes it up where it was cut. He notices when you hesitate, get up
  or come back. A hidden tab waits. At the end: the resume, LinkedIn or goodbye, and
  "What was said" keeps the conversation in writing, in this tab only. With the sound
  off, your question stays above his answer and a silence shows as "…".
- **Skin and light** (2026-12-23). Pores, a sheen on the forehead, the nose
  and the lips, matte cheeks, ears that glow against the bay. Everyone is lit
  by the light of the place they stand in, brighter on the street side, and
  shaded by their own chin, hair and sleeves. Heels, soles and hands leave
  their own shade on the floor and the tables. `node test/peau.test.js`
  measures it; about 0.9 ms a frame on an M4.
- **Who they are.** `fem` and `heavy` are displacement fields applied to
  body, clothes, hair and joints alike (shoulders, waist, hips, bust, jaw,
  brow, nose, lips; belly and limbs). Height shortens the upper body and never
  goes through `root.scale` (see CLAUDE.md). The cast sheet — who wears what,
  which haircut, which beard — is `REAL_TOPS` / `REAL_HAIR` / `REAL_BEARD` /
  `REAL_TRAITS`.
- **Simon** is a real body too, seated at his table with his hands placed by
  a small IK solve, in the navy blazer, round tortoiseshell glasses,
  moustache and goatee of the photo; the old head/eye/mouth handles are read
  back onto him every frame (`mapSimon()`), his voice opens a real mouth.
- **Cost.** Three `MeshStandardMaterial`s per person (skin, cloth, hair; shared
  programs) with an `onBeforeCompile` for the paint, fabric and skin micro-relief
  and a hair sheen. LOD1 beyond 6 m and everywhere on touch devices except Simon
  (head, neck and hands as LOD0, the rest at ~35 %). Draw calls went 772 → 319 (desktop), triangles
  242 k → ~435 k in the main pass.

`person.obj` is currently **retired** (`USE_PERSON_MESH=false` in the scene):
the segmented base-mesh bodies read as ragged mannequins next to the capsule
cast, so the capsules stayed the look until the continuous bodies above
replaced them (the capsules are still what renders if `people.bin` fails). The whole swap pipeline is still in the file and the asset
still ships, for a future better-cut mesh: it is a decimated base mesh cut
offline into fifteen segments, each exported **in the local space of the rig
joint that carries it**, so the swap is just "remove the cylinder under this
joint, add this mesh under the same joint" and every behaviour written for the
capsules (gaze, turn-taking, sip, walk, `reskin()`) drives either body
untouched. Flip the flag to try again.

Before that, the capsules got the pass they had been owed: **hands
with five digits** (a palm, four fingers and a thumb, shared geometry, and
cheaper than the ball they replace), **ears**, **shoulders that meet the body**
— a deltoid cap bridges the joint, with the arm socket a centimetre in from
where it used to float — and **a neck you can see**: the trapezius pad used to
top out a centimetre and a half under the skull, which reads as a head set
straight onto a pair of shoulders. Simon got the same treatment, his collar
lowered and his head lifted to 1.67 (`SIMON_HEAD_Y`, which the animate loop
breathes around).

Half the cast are **women**, told by longer hair falling to the nape and by
the silhouette the reference sheet asks for (shoulder-to-hip 1.45 on a man,
0.92 on a woman — he tapers to the waist, she flares to the hip); worn down,
that hair takes the ears with it, and hangs behind the throat so the neck
still reads in front of it. The stroller and the guest roll their gender with
the rest of the wardrobe in `reskin()`.

**[`ANATOMIE.md`](ANATOMIE.md) is the reference for all of this** — two
morphology sheets and a hundred joint criteria — and it is not decoration: the
`LIMITS` table in the scene encodes those criteria and is enforced in
`applyPose()`, the single point every animation layer's pose lands on. An
elbow cannot hyperextend, a knee cannot bend forward, a hinge cannot bend
sideways and nothing turns faster than 300°/s, no matter what a gesture
written later asks for. That guard exists because the alternative had already
failed: Simon's own rest pose sat at +.5 on the elbow — a forearm folded
backwards out of his arm — and nobody caught it for months.

The typing pose is **solved rather than eyeballed**: two-link IK from the real
numbers (shoulder at 1.335, keyboard at 1.231 and .50 forward, upper arm .30,
forearm .25) lands the laptop guy's wrists on the keys, where the old
hand-picked angles left them 12 cm low and pointing into the room. And the wall clock **runs**: it reads
the visitor's own time, second hand included, instead of being stamped once at
load and drifting for the rest of the visit.

No bundler, no dependencies to install, and nothing to build to work on it. Open `index.html` or:

```bash
npx serve -l 4321 .
```

The ping still goes to the real `jarvis.ndashiz.be`, but the backend grants CORS
to `https://ndashiz.be` only, so the browser refuses the answer and the café
stays open. You get a console CORS complaint and nothing else — which is exactly
the production behaviour when the backend is down. That is the point, not a gap.
To exercise the closed café locally, see "Trying the closed café locally" below.

## The street (2026-09-28)

Simon's brief: the outside had to stop reading as a screen. It did because
of three things, and all three are gone:

- **the far plane was 25 m.** The street and everything past it were never
  drawn; the sky dome filled the hole — and its colours were raw hex read as
  linear, so nearly white. `camera.far` is now 450 (depth precision is set by
  `near`, so the room loses nothing), and the sky (`skyMat`) is a proper
  linear gradient with the sun's glow and a drifting layer of fair-weather
  cumulus, flattened into the haze at the horizon;
- **the west bay looked at a painted plate** 65 cm behind the glass. It now
  looks across a real 30 km/h street — pavement with bollards and two young
  plane trees, cars parked both sides, a zebra, road signs — at a row of
  Brussels facades 24 m out: **BIG FOUR**, **NdaBank Private Wealth**, a white
  maison de maître, a boulangerie, **HENRY Investment Bank**, broken by a cross
  street for depth, with the skyline's towers beyond;
- **the car park sat in a forest clearing.** The forest, the guard rail and the
  grass are dropped at load (`HIDE`); across the street stands a second row of
  houses (a pharmacie with its green cross, a brasserie…), and two blocks
  close the car park's sides.

How it is built (`/* ---------------- THE STREET` in `index.html`):

- **One shader paints every facade** (`FACADE_MAIN`): bays, stone sills and
  lintels, painted frames with glazing bars, curtains and blinds, brick
  courses or stone joints that fade out per axis before they can alias, soot
  under the sills, grime at the foot, shopfronts with a painted fascia, curtain
  walls for the offices, a third of the windows lit at night — all from eight
  numbers per building (`aF`, `aG`). Forty-odd buildings are one draw call.
  Cornices, roofs and chimneys are real geometry; the shop signs are one
  canvas (`drawSigns()`).
- **The street's own sun and haze.** The room is lit by its own fixtures and
  has been tuned against them for a year, so the sun is not a `THREE.Light`:
  `streetInject()` adds one `RE_Direct()` call to every material out there
  (the facades, the tarmac, the cars' clear coat, the trees, the model's own
  car park and vans) — nothing indoors ever sees it. The same injection
  replaces the room's `FogExp2` with a haze the colour of the sky's horizon,
  so a far roof dissolves into air instead of into a grey wall.
- **Cars are lofted, not boxed** (`carBody()`): a side silhouette, a plan and
  a tumblehome, with a shoulder line and true wheel arches; each band of the
  section is its own smoothing group, so the edges stay taut. Glass, black
  surrounds, lamp units and grille are panels cut to their outline and laid
  on the skin (`carPanels()`). Behind the glass the shader draws a cabin:
  seats, headrests, daylight through the far side. Clear-coated paint, twin
  five-spoke rims, shut lines, handles, wipers, mirrors, road film on the
  sills, Belgian plates. Nineteen cars, merged by material.
- **Trees are London planes**: branching limbs, bark that comes off in plates
  (with relief), one trunk down to its root buttresses in a cast grille;
  sprigs of leaves all along the last branches, normals out of the crown so
  they shade like a volume, the sun coming through them, swaying in the
  vertex shader (still under reduced motion).
- **Depth of field is a lens now, not a switch**: the DOF pass also softens
  the far side of the glass with distance (`uBg` — under a pixel at the
  parked cars, about three at the roofs), with an early-out so the room, in
  focus, costs two taps a pixel.
- The vans keep the model's cargo boxes — the courier's whole round is
  timed against those doors — but since 2026-09-29 everything forward of
  them is a real light-commercial cab (`CAR_TYPES.vancab`, lofted like the
  cars: raked windscreen, short hood, door glass, grille, wrap-round bumper,
  head lamps) on twin rear tyres, with a roof fairing up to the box, wheel
  wells cut into the box skirt, aluminium posts and bottom rail, a step
  bumper (stopping at x 11.30; the courier stands at 10.95 at most), barn-door
  hardware on the rear doors (hinge straps, locking rods, handle, seal — on
  the ICE CUBE leaves it swings with them), plates, mud flaps, rubbing
  strips, roof rails and mirrors whose heads stop at z 0.80, clear of the
  courier's lane.

**The menu grew** with it: 2.75 x 1.12 m, from just right of Simon's head to
the clock and from the machine's top to 10 cm under the soffit, with a bronze
picture light of its own — lit like the room instead of glowing. Since
2026-09-29 it is written to be READ from the chair (7.6 m away): Simon's
eight coffees in two columns at 54 px on the 832 px board (7.3 cm letters),
each joke on one line, the bakery on a single line beneath, no dot leaders —
and a click opens the whole card full size, like the plaque and the press
(its `menu` key is not in the ping's `ITEMS` yet: the read is counted without
an item until store.ts learns it).

**The jukebox calls you over.** An amber LED strip under its marquee blinks
PICK A RECORD while it waits — the box's own words; the "click"/"tap" lives
in the HUD hint that also labels the frames — and says NOW PLAYING, steady,
once it is on; a string of 27 marquee bulbs round the arch
and down the brass stiles runs a fairground chase — one in four lit and
marching, the whole string flashing twice every 6.5 s with the arch's neon —
and breathes with the track on air. One instanced mesh; the lit bulbs are HDR
so the bloom does the glow. Steady under reduced motion.

**No two alike.** No two people in the café wear the same clothes at the same
time: the cast is ten colours at least ΔE 16 apart as the screen shows them
(clothing hex is fed as linear, so the check runs on the displayed colour),
the extras' rack shares none of them, and every roll — stroller, window
customers, guest — takes a colour at least ΔE 12 from everything anyone else
is wearing (`pickDistinct()`), seen or not.

**The flying man is a man.** He was a 42 cm figure of primitives flying in the
gap between the plate and the wall. He is now built by the real-person
pipeline — 1.88 m, the suit painted per pixel on the real body (blue to the
collar and the wrists, red trunks cut high on the hip, a gold belt, red boots,
the shield), a cloth cape that streams and ripples harder the faster he goes,
lit by the street's sun and hazed like it. He flies the west street at three
to four metres, passes behind the young trees on our pavement, pulls up over
the middle of the street at z -12.5 — exactly where the main shot sees
through the bay — hangs there looking in while the window bar looks back, and
goes. His shadow crosses the tarmac under him. Where he stops is measured,
not picked: raycasts from the main shot to thirteen of his joints over a
grid of stops (`.work/exterior/probe_hero.js`) — the first stop had a
mullion of the bay cutting him in half; at x -10.2, z -12.5 nothing covers
him, no mullion, no tree, no patron's head. The airliner is 36 m of
wingspan 330 m out and 110 m up: you catch it over the roofs from the glass.

**The chase** (Simon, 2026-10-05: a guy pulling a wheelie, chased by a
police car with its lights going). Every two to three minutes — the first
one 25–40 s after you sit down — an orange naked bike comes down the west
street on its back wheel at ~55 km/h, nose up 25–35° about the rear contact
patch, the front coming down once to kiss the road somewhere the chair
cannot see — and in front of the café it brakes to a crawl (15 km/h in the
far lane, 13 in the near one), a slow wheelie held a little higher, rolls
past the bay and launches away; the rider is a real body in a black leather jacket, jeans and a
white full-face helmet, sat back with his arms long to the bars. A Brussels
police estate follows 1.7–2.3 s behind on the same speed profile — it can
never close in, and at the crawl its nose stays a car length off the bike — white with the blue and fluorescent
yellow Battenburg, POLICE on the front doors and POLITIE on the rear, and two
blue domes on a roof bar whose reflectors turn at 2.5 turns a second, half a
turn apart: each dome glows on the side its reflector faces and flares as
the beam crosses you, a soft shaft of blue turns in the air with each one
(a hint by day, the whole show at night), and a band of blue sweeps the
facades, the parked cars and the tarmac in step — a light injected into the
street's own materials (`STREET.beacon`), never a three.js light, so the room
is not relit. Direction alternates: north in the far lane, south in the near
one. No sound. Between passes nothing of it is drawn. `?chase` runs one at
once and loops them (`?chase=far` / `?chase=near` hold one lane).
From the chair the bay shows the road through one slit — between a mullion
and the reader on her window stool — and two things filled it: a parked
black sedan (moved past the hatch, z -9.4 → -19.4) and the south young tree
(z -7.2 → -9.6, now behind the back wall's corner from the seat; Superman's
stop re-checked: 18/18 rays clear). The reader herself was the third
(Simon, 2026-10-06: "déplacer la cliente qui lit au bar lorsque le user est
assis"): as you walk up to the table, she closes her book, gets off,
walks two stools along to window stool 8 and sits again — for the rest of
the visit; a resumed visit finds her there already. The road you see from
the chair goes from 137 to 187 px of a 1440x900 frame (121 → 165 at
1280x800, 259 → 320 at 1920x1080), which is all the bay has: what bounds it
now is the window itself, the mullion and the back wall's corner: 7.6 m of
the far lane, 6.2 of the near one — half a second at 55 km/h. Hence the
slow stretch (Simon, 2026-10-11): from the chair, at 1440x900, the bike is
on screen 1.8 s and the car 3.2 s in either lane (0.42–0.49 / 0.75–0.88 s at
a constant 55 km/h); 1280x800 the same (near car 3.0 s), 1920x1080 2.2–2.4
/ 3.4 s — measured on rendered frames, both vehicles painted a key colour. The wheels roll with the
distance, so they slow with the bike; the beacons keep turning at 2.5
turns a second whatever the speed. Route audit (her aisle runs between stool 7
and you in your chair): stool 7 .526, you .540, never a pair under .52 over
2 × 600 s of the cast with the visitor tapping round the room; the pilot
keeps .8 off her new stool and still seats 506 starts out of 506.
The seated portrait shot does not frame
the window at all, so on an upright phone the chase is seen while walking,
not from the chair. Cost during a pass: +10 draw calls (bike, helmet, rider,
car, two contact shadows, two beams drawn twice as double-sided
transparents) and +31 k triangles; nothing between passes.

Cost, measured on the main pass: +13 draw calls, +31 % triangles on desktop
(707 k), +19 % on a phone (505 k, where the far kerbs lose their parked cars
and the trees stop at 60 m).

## The design pass (2026) — "l'Atelier"

The room was rebuilt as ONE design language — Brussels warm minimalism — in
place of five (bistro brass, diner rug, rustic beams, corporate trophy wall,
a museum cash register). The full brief, space by space and in French, is
[`DIRECTION_ARTISTIQUE_2026.md`](DIRECTION_ARTISTIQUE_2026.md). The system in
one table:

| Role | Material |
|---|---|
| walls, ceiling | limewash, warm white |
| the stage (back wall behind the bar) | deep olive tadelakt — a face reads on a dark ground |
| built-in joinery (bar front, cabinet, window bar, doors) | light oak; the bar front is real fluted geometry |
| service tops | travertine |
| floor | smoked-oak point de Hongrie |
| everything you can move | walnut and blackened bronze, cognac leather seats |
| metals | bronze for structure, stainless for the machine, brushed brass only where a hand goes |

What it changed, and the mechanisms behind it:

- **Nothing moved.** Chairs, tables, stools, lamp globes and the plant are
  rebuilt from the model's own bounding boxes (`CAFE.boxes`, filled at parse by
  `CAPTURE`), never from typed coordinates. Seat heights, centres, cups and
  waiter stands are identical; measured, not assumed (seats .503, stools
  .8051, tops .8025). Table feet are capped at the radius of the cast-iron
  discs they replace.
- **The loader re-dresses the model by role**: `REMAT` (object → material),
  `HIDE` (dropped at parse), `CAPTURE` (boxes kept). `boxUV()` writes world-metre
  UVs for every architectural material — the model's own were at random scales,
  and the front wall had none.
- **Light with a source**: opal globes over the bar and a big one over Simon's
  table (the key spot hangs inside it), a cove along the olive wall, bronze
  picture lights on the press frames, a glowing toe kick under the bar.
- **Baked light**: `applyLightMaps()` paints the cove wash, the picture-light
  pools, the daylight on the parquet and the ceiling halos into canvas light
  maps (irradiance, on `uv2` in world metres). They follow the bar's hours
  (`dimLightMaps()`).
- **The environment is a model of the new room** (`buildEnvironment()`) and
  feeds diffuse as well as specular — it is the bounce light; the street gets
  its own sky environment (`streetEnvironment`), and there is a real sky dome.
- **Post**: fitted ACES (Hill, with matrices) instead of the one-line
  approximation, the `atelier` grade, and depth-only **SSAO** on "high".
- **Removed**: the round rug, the ceiling fan, the neon tube, two poster prints,
  the brass sconces, the cash register, the chalkboard (now a typeset menu
  board, CLOSED side kept). **Added**: a slat raft over the tables, one large
  canvas, a bird of paradise, a tablet till.

Cost, scene pass: 771 draw calls against 758, 238k triangles against 215k on
desktop; 489 / 214k against 476 / 189k on a phone, where the big textures and
the light maps are painted at half size.

### DA audit, phase 1 (2026-09-29)

The quick wins of a ten-axis art-direction audit, applied:

- **The interview shot is a ~30 mm, not a ~21 mm.** fov 40 (was 52), camera
  at 1.32 m (was 1.42), 15 cm closer and aimed 25 cm left of Simon, so he
  sits right of centre where the guest's shoulder and the section panel
  leave the frame free; the whole menu stays in. The lens is **level with a
  shift** (`setViewOffset`) instead of tilted down, so verticals stay
  vertical; `levelK` blends that off for the chase camera. Portrait keeps
  its framing (and gets the shift). The Superman stop was re-probed from the
  new shot: 13/13 joints visible at x −10.2 / z −12.5, unchanged.
- **Two bar globes frame the menu** instead of three cutting it
  (`BAR_GLOBES`, x −.10 and 2.95: the only slots where a globe clears both
  the left TV and the board from every gameplay camera). The model's cables
  are hidden, each globe's stem runs to the rail, the bulbs follow.
- **Steam is one noise ribbon** turned to the lens, not five spheres.
- **The espresso machine faces the barista.** It stood with its groups on
  the customer side; the parser now bakes a half-turn into those objects
  (`MACHINE_TURN`) so they still merge by material. Brushed stainless
  (roughness map + a painted reflection panorama, `STEEL_ENV`), upturned
  cups on the warmer, a brass maker's plate on the room side.
- **Viennoiserie**: a swept, rolled, vertex-baked croissant
  (`croissantGeo`) on Simon's plate, and the empty glass case on the counter
  holds two slate trays of croissants and pains au chocolat.
- **The fridge** is anthracite inside, lit by LED strips (jambs, top, every
  shelf edge), with juice bottles on its floor and a dielectric reflection
  over its door.
- **Roughness maps** where there were none: floor, travertine and walnut
  derive theirs from their own paint plus a wear field
  (`roughFromCanvas`, idle-time like the normals); leather and steel get
  painted ones. Opal globes darken at the limb and show a hot centre; the
  raft's felt is a warm grey, each slat ±5%.
- **The reader** at the window bar sits three-quarters to the room.

Cost, scene pass from the interview shot (`perf.js`, 1440×810): 292 draw
calls against 333 (the tighter lens culls more), 770k triangles against
747k, one light fewer, 78 shader programs against 68. Phone (390×844):
257 / 591k against 269 / 564k.

### DA audit, phase 2 (2026-09-29)

- **Baked light.** The floor, ceiling and four walls carry light computed in
  Blender Cycles from the page's own geometry, materials and lights (six
  JPG light maps, 169 KB). Mixed lighting: the sky through both glazings,
  the cove, LEDs and screens and the bounce of every real-time light are
  baked; the real-time lights keep their direct light and shadows. How to
  re-bake: [`gi/tools/README.md`](gi/tools/README.md).
- **Room reflections.** With the bake on, the room is photographed into a
  cube once; it lights everything unbaked (people, furniture) in place of the
  old environment "maquette", and the floor and a layer over all the glass
  read it box-projected, so the windows' streak lands where the windows are.
- **Edges**: the counter top, window bar, vitrine base and shelf are rebuilt
  as soft slabs (5 mm).
- **Traces of life**: water carafes and glasses, a spoon and a torn sugar
  stick, yesterday's cups, crumbs and a newspaper at an empty table, a
  takeaway cup, a notebook, a jacket on a chair, flowers, umbrellas by the
  door, a cast-iron radiator, an extinguisher, an exit sign, a notice board
  and signage in French and Dutch, wear on the floor where people stand.
- **Service**: the back bar is gone and the counter is 12 cm shallower on
  the barista's side (her aisle: 23–35 cm → 61–69 cm); the stool in front of
  the till is gone; "Commandez ici · Bestel hier", "Retrait · Afhalen", a
  water station, opening hours on the glass.
- **Outside**: one weather (the street's sun is the room's, late afternoon
  in the west), three passers-by on the café's pavement, bikes, a terrace
  and an A-board.

- **Scanned materials**: oak, walnut, travertine, limewash and leather take
  the relief, the sheen and the fine detail of CC0 scans (1.3 MB), overlaid on
  the painted colours so the palette does not move; the floor keeps its point
  de Hongrie with real oak grain cut into every plank.

### DA audit, phase 3 (2026-09-29)

The premium phase, with free tools only (the audit's Character Creator,
MetaHuman, Marvelous Designer and mocap are paid; none was bought):

- **Eyes**: a clearcoat cornea over an sRGB iris (it was read as linear —
  grey, dull eyes); the room's windows and globes are the catchlight.
- **Skin**: wrapped, warm terminator on the direct lights; oilier T-zone.
- **Hands**: fingers curled at rest (a bend modelled at dress time — the rig
  has no finger bones); Simon's palms now lie flat on his table (the arm
  solver turns the forearm).
- **Hair**: dark roots on the scalp under every style, a frayed silhouette
  instead of a shell's edge.
- **Clothes**: the blazer is woven wool with lapels and a button (it shaded
  as a rib-knit cardigan), the shirt has its placket, knit ribs follow the
  body (they drew contour rings), static folds at the elbows, waist, lap and
  knees.
- **The espresso machine** is modelled: rounded steel body on feet,
  cup-warmer tray and rail, polished back panel, steam knobs; steel reflects
  the room.

Not done, on purpose: physically correct light units (the baked GI and
every light were calibrated in three's units; switching would re-light the
room for no visible gain) and SMAA (the FXAA pass stays).

### DA audit, phase 4 (2026-09-29)

- **The mobile budget.** Shadow maps re-render one frame in three on a phone
  (one in two on a desktop) instead of every frame; far eyelids are hidden;
  small props stop casting on a phone; the traces of life share one
  material. A phone's frame went from 298 draw calls to ~185 on average
  (main pass 157, shadow passes 83 every third frame); a desktop's from 331
  to ~250.
- **The room's sound**, all synthesised (no file): room tone, the street
  through the glass, a walla of distant talk, and the bar cued by the
  barista — grinder, portafilter knock, pump, steam, the cup she serves —
  the door's bell, cars, cups set down. *Taken off the page the next day
  (see below); it now only scores the trailer.*
- **The trailer and the share image** ([`film/`](film/README.md)): the real
  scene filmed frame by frame at a fixed step, scored with the same synth
  offline, cut and titled in Blender; `og.jpg` re-rendered from today's
  café (it still showed the capsule people).

Not done, and why: a Gaussian-splat capture of a real Brussels street and a
look-dev review against photographs of a real café both need someone on
location with a camera.

### Fixes of 2026-09-30

Four reports from Simon, on the live café:

- **"The courier has no arms" — and nobody else past 6 m did either.** The
  lighter body (LOD1, `pp_lod.py`) kept the head and neck exactly as LOD0,
  but decimated the WHOLE body at .34 with them only weighted: the head
  alone is more than a third of the triangles, so the collapse ate every
  arm, hand, leg and foot to reach its target. Clothes hid the legs; a
  tee showed the missing forearms. The collapse now runs on a selection —
  everything but the head, neck and hands — at .34 of that (body LOD1
  15.9 k → 11.5 k triangles, every bone leading vertices again), and the
  build fails if a bone loses more than 85 % of what it led.
- **"The back of the van has a bug."** Doors open, the bay showed a white
  starburst on its bulkhead — the new cab's rear cap on the same plane,
  z-fighting — and a bright blue floor 36 cm above the deck: the skirt,
  `bandeau_bas.0`, was a solid box the full width of the van. The bulkhead
  stands 5 cm clear of the cab, the skirt lost its top face, and the load
  floor sits at y .84 over the twin tyres and their well, as in any box
  van, with the skirt's rear face as the step under it.
- **"No more background noise."** The room's sound is off the page (the
  synthesiser lives in `film/sound.js`, for the trailer only); the mute
  button is "Mute Simon's voice" again.
- **"Latency."** The frame is fill-bound: on an M4, pixelRatio 2 in a
  1024×768 window ran 39 fps, 1.5 61, 1 105 — about 8 ms a megapixel. A
  Retina window at full screen (3024×1720) ran 24 fps with one frame in
  ten over 80 ms, and a GPU-bound page queues its frames, so input showed
  late. The post chain now renders at a scale of the canvas that a
  **resolution governor** picks from the measured frame rate (45 fps floor,
  steps .85/.72/.61/.52, never under one pixel per CSS pixel, a failed step
  up is never retried); FXAA upscales into the untouched canvas (resizing
  the canvas froze the page 0.6–1.1 s a time). Same window: 24 → 48 fps,
  frames over 100 ms 24 → 2 in 20 s. `?fullres` turns it off; so does
  automation (`navigator.webdriver`), and `film.js` / `cdp.js` pass it. The
  TV overlay no longer rebuilds a mip chain it never samples, 15 times a
  second. The one exception is the resume held up to read (`resPin`,
  2026-10-05): full scale, no FXAA, no barrel/CA, a −.5 mip bias on the
  page and the sheet square to the lens — measured on its body copy, a
  mean gradient of 8.7 at the bottom step became 34.8.
- **"Hyper lent."** (2026-12-18.) Still fill-bound, and more than half of
  the scene pass was lights that lit nothing: r134 runs the full BRDF for
  each of the room's twelve unshadowed point and spot lights on every
  pixel, the jukebox's five nightclub gels at intensity 0 included. The
  light loop now skips a light whose contribution to the pixel is exactly
  zero (three.js already computes that flag and only used it for shadows),
  so the picture is unchanged. M4, Chrome, a 3420×2214 canvas: frames back
  to back at full resolution 38 → 27 ms; in a real window, 17–22 fps for
  the governor's first five seconds then 45–52 at scale .52, against 25–31
  then 60. Those first seconds at full resolution are gone too: on a big
  canvas the governor now starts at the step that keeps the chain under
  2.3 Mpx and climbs from there (two good windows a step until its first
  step down), and a step on trial has to hold 52 fps, not 45 — a climb
  from 60 fps to 49 used to pass and stay. Same canvas: 57–60 fps from the
  first second the room is up; a 2940×1912 one starts at .61 and settles
  there at 60 after trying .72 and .85.
  And the two seconds of load that were a frozen frame now have a
  **wake-up screen**: "One moment — we're waking up the café's backend to
  serve you an experience", over a small request → Raspberry Pi diagram
  that keeps moving while the main thread is blocked (compositor-only
  animation). Up from first paint (0.7 s) to 3.2 s, then it fades onto the
  welcome card; `?boothold` holds it for a look.
  Under the sentence, a **status board** of what the page is really
  waiting for — 3D renderer, typefaces, backend (the load ping's answer),
  café model, the regulars — each row turning green, amber or red from
  the code that waits for it.
  On a phone the rows read "waking" to the end (the answers all landed
  while the page was frozen, and the screen left right after): they now
  turn one at a time, and the screen waits half a second on the full
  board before it goes.
- **Sharpness.** (2026-12-18, first batch of the December graphic audit.)
  On a Retina screen the governor holds the frame between .52 and .72,
  and at those scales it came out soft: FXAA was the upscaler. The end of
  the chain is now composite → FXAA at the governor's resolution → one
  present pass at the screen's size: Catmull-Rom upscale, FSR's RCAS
  limiter for sharpening (stronger as the scale drops, never a halo),
  then the grain. FXAA itself is replaced by the edge-walking kind — the
  old one notched the menu board's type and the grain was hiding it.
  Grain is blue noise at the screen's pitch, still added in linear light
  (in proportion to the light there is, since 2026-12-22); the bloom has six mips for the weight of
  four, and a warm halation read from the wide ones. The governor has
  nine steps instead of five, then two effect steps as a last resort (AO
  off, then bokeh off) — resolution first, on a measurement: the lit room
  is 2 ms a megapixel, the whole post chain a quarter of that. And the
  window's size no longer picks the profile: any viewport under 700 px
  tall used to get "low" at boot, so a 13-inch laptop spent its visit
  without AO or depth of field. Cost on an M4, seated shot, 2880×1800
  canvas, frames back to back: about +0.3 ms a frame at .52–.72, +1.2 at
  full scale.
- **Budget.** (2026-12-18, second batch of the audit — measured first,
  and half of what the audit proposed turned out to be worth nothing.)
  The stutters were shader links: the existing warm-up compiled the wrong
  variants (three keys a program on the render target bound when it is
  asked for), so 25 dead programs were built at load and the real ones
  linked on first sight — a 40–70 ms frame when the bike, the hero or a
  road sign showed up, and at each new story of the bulletin. Everything
  now compiles behind the wake-up screen against the right target:
  about 120 programs instead of 200, and the count no longer moves during
  a visit. Opaque objects draw front to back (same picture to the pixel,
  0.7 ms less), and the people's cloth and skin detail is no longer
  computed where a pixel covers more than 3 mm of it (it was aliasing
  there; 0.25 ms). M4, seated shot, 2880×1800 canvas: 7.9 → 7.2 ms a
  frame at the .52 step, 12.4 → 11.3 at .72. Measured and left alone: the
  TV studio (0.07 ms a frame), the shadow maps (0.35), the regulars'
  animation (0.07), the draw calls (240–280). The two costs that remain
  are assets: the sixteen regulars (2.3 ms of 10.4, their triangles) and
  the street (270 k triangles through the bay, 74 k for the room).
- **A third level of detail, tried and dropped.** (2026-12-20.) Past
  6 m the regulars were given a LOD2: LOD1's clothes and hair on a second,
  lighter body (5.2 k triangles for 11.5 k, the head decimated this time,
  mirrored) — 7.5 k triangles a person where LOD1 has 13 k. Pixel-exact
  before/after crops of the seated shot differed by a few pixels at a
  hairline, at scale 1 as at .61. It took 45 k triangles off the average
  frame (538 k → 506 k, and 1 018 k → 959 k on a shadow frame) and gave
  back **less than 0.1 ms** at either scale — nothing a paired measurement
  can tell from zero — for 92 KB more in `people.bin`. It is not in the
  site. What it leaves is a correction to the line above: hiding every
  regular's body returns 1.5 ms at .61 and 2.9 ms at scale 1: about
  0.7 ms of it is their triangles whatever the scale (0.19 ms per 100 k,
  shadow maps included), the rest is their pixels and grows with it. Also
  fixed on the way: `people/build_all.sh` stopped silently before the
  export, and ran on after a stage had failed.
- **The people's shader, measured to the bone.** (2026-12-20.) Everybody
  drawn with the people's material — Simon included — is 15 % of the
  seated picture and 1.65 ms of a 9.6 ms frame at the .61 step: direct
  lights 0.7, the room's reflection 0.55, the micro relief and the folds
  0.33, the bay's edge and the nap 0.2. Most of it is three.js's own
  physical lighting, which every lit pixel of the room pays alike. Two
  things were waste and are gone, with the picture identical to the pixel
  at .61 and at scale 1: a person never receives a shadow, yet every one
  of their pixels filtered both shadow maps and threw the answer away;
  and the noise behind the elbow's fold was computed on every pixel of
  cloth. 0.23 ± 0.06 ms a frame at .61, 0.28 ± 0.07 at scale 1 (M4,
  seated shot, 2880×1800, paired series, old against old reading zero).
  Measured and left: the hair in a program of its own (0.1 to 0.5 ms
  more, same picture, more plumbing than it is worth today), and four
  ideas worth nothing.
- **Light.** (2026-12-20, third batch of the audit.) The darkest skins of
  the cast no longer turn into a black cut-out against the light (a
  grazing sheen and a floor under their bounce light); whoever stands
  between the camera and the bay gets an edge of light on the side turned
  to it; the sun at the back of the room comes through a tree, a soft
  foliage shadow that sways (drawn in the light's own space, still under
  reduced motion); the regulars have their contact shadow back (since 2026-12-23 a shade per
  heel, sole and hand, `peopleTouch()`; it was
  hidden with the furniture's as soon as the floor's bake loaded); and the
  wash each television throws on the wall takes the colour and strength of
  what is on. Cost: inside the noise (under 0.1 ms a frame).
- **The interface.** (2026-12-21, eighth and last batch of the audit.) No
  CSS blur is left over the 3D picture: plates are tinted instead. The
  subtitles sit on a dark plate, so they read across the raised CV; so do
  the two handwritten hints. The title sign steps out once you are seated
  and comes back when you stand up. Buttons give under the finger, and the
  welcome card comes up part by part.
- **The street.** (2026-12-21, seventh batch of the audit.) The white ball
  of light that hung over the street in broad daylight was not a street
  lamp: it was a fill light's mirror highlight on the bay's own glass. It
  is gone (the panes still reflect the room's real lamps). The road
  markings are worn. Most of what the audit asked of the street was
  already there — window glass, cornices, swaying leaves, clouds.
- **Framing.** (2026-12-21, sixth batch of the audit.) On a phone the
  seated shot is reframed: less ceiling, Simon higher, the table and the
  resume clear of the section buttons — a shift and a crop, the camera does
  not move. The chair's marker is the gold of its sign (it was a pale
  cream), its column has a core, the cushion glows and the sign stops
  growing as you walk up to it. A wall document lights its edge under the
  mouse. The letterbox is thinner on a 16:10 or 4:3 window.
- **People.** (2026-12-20, fifth batch of the audit.) Nothing here costs a
  frame: it is all done once, when a person is dressed. The tops no longer
  show the muscle under them (they are lit with the normals of a relaxed
  copy of themselves); a collar, a cuff, a lapel and a hem shade what is
  under them, the arm shades the flank and the jaw the throat (baked in
  the vertex colour); a lowered eyelid and the white of an eye sit in the
  socket's shade instead of reading as a blank eye; and the scarf is a
  band wound twice, not a tube. About 3 ms more per person at load.
- **Materials.** (2026-12-20, fourth batch of the audit.) The carafe and
  the tumblers were milk bottles in the sun: a white body at 22 %. Glass
  now has no body, an edge that thickens toward the silhouette, a dark
  outline and highlights at full strength (`glassLook()`); the panes lost
  their pale veil the same way. The walnut's striping is halved (it is the
  colour that was striped, the relief keeps the scan's grain). Simon's
  coffee has a crema and his cup a glaze. Cloth has a nap: a paler edge
  on a sleeve seen side-on, twice as much on wool. Cost: inside the noise.
- **The final image, and what it was hiding.** (Environment audit, lot 1,
  2026-12-22.) Contrast was applied per channel in linear light and clipped
  the shadows, green and blue first: 7.5 % of the seated frame was pure
  black, 18.3 % at night, and the floor's shade was red. It is an S-curve on
  luminance now, and both are at 0. The grain follows the light instead of
  stippling dark objects. The stripes on the walls (SSAO reading between
  depth texels) and the white lines in the corners (the light maps' outer
  texels) are gone, and so are the two light planes across the bay. The
  resume lies flat on the table instead of through it, the guest's cup
  stands beside it, and the trees no longer turn cream. Reference views to
  judge any later change: [`tools/vues/README.md`](tools/vues/README.md).
- **Direct light and shadows.** (Environment audit, lot 2, 2026-12-22.) The
  sun went through the walls and lit two thirds of the room; it now enters by
  the bay only, brighter, and its patches soften with distance. Shadows are
  sharp where an object touches and dissolve as they leave it, so the loose
  arcs under chairs and stools are gone. Glasses cast a pale shade with a
  bright core instead of a solid one (the guest's glass and the carafe were
  hanging off the table: they stand on it). The opal globes have a shape
  again and a warm halo, the menu's lamp has a beam, and the televisions
  light the wall next to them. The room's bounce light was raised to make up
  for the sun it lost. Cost: +0.4 ms seated, +0.5 facing the street, at
  3200 x 1800.
- **Joinery and furniture.** (Environment audit, lot 3, 2026-12-22.) Wood
  grain now follows every board: chair rails, table edges, the window bar.
  Seats are hollowed, piped, stitched and worn, three ways. The diploma
  cabinet has a boarded oak back, green-edged glass shelves and hidden LED
  strips; the jukebox has an open dome with its record turning inside. The
  room gained what builders leave behind: a real skirting, glazing beads,
  a brass threshold, hinges, locks, a door closer, sockets, a smoke
  detector, vents and a ceiling hatch. Cost: about +0.2 ms seated, +0.3
  facing the street, at 3200 x 1800.
- **The bar and the small things.** (Environment audit, lot 4, 2026-12-22.)
  Cups have a thin lip, a foot and a joined handle; the abandoned ones keep
  their dregs. Real spoon, torn sugar stick, crumpled napkin, a two-sheet
  paper with columns, three flowers in water, a coat with sleeves over the
  chair. The fridge sells cans with labels, sandwiches, salads and juice,
  priced, under a lit sign. The grinder has a hopper of beans and a dial,
  the machine a back with louvres, screws, cable and water line, and the
  barista a rinser, pitchers, a tamper and a knock box. Pastries are laid by
  hand, with a gap where one was sold. All the print sits on one atlas.
  Cost, seated: 203 to 212 draw calls, 509k to 573k triangles; in time,
  below what that day's measurements could tell apart (+/-1 ms).
- **Surfaces.** (Environment audit, lot 5, 2026-12-22.) Walls show brush
  strokes and a trowelled relief instead of stains; each oak plank has its
  own tone and polish, with fine broken seams, and the floor is worn where
  people walk. Bronze reflects the room, the machine's steel is brushed
  without bands, the travertine runs on from top to edge and has a few open
  pores, and the bar's reeds keep their shade from across the room.
- **Baked light, again.** (Environment audit, lot 6, 2026-12-22.) The room was
  path-traced once more with the furniture as it now stands, denoised, half
  as fine again on the floor. New: the counter's fluted front takes the bake;
  840 light probes light the chairs, tables, raft and shelves from where they
  stand; and the closed cafe has a light of its own (fridge, cabinet,
  jukebox, street) in place of the day's maps turned down. The machine
  mirrors a photograph taken in front of it. Weight: 272 KB of maps (169
  before), and 199 KB more only once the bar has shut. Cost against lot 5,
  four runs in both orders: about +.6 ms seated, nothing on the street side
  (+/-2 ms; no difference in the two calmest). Draw calls: 210, unchanged.
- **The street.** (Environment audit, lot 7, 2026-12-22.) One sun instead of
  two, and its shadows: trees, houses, cars and bollards, from a single map
  drawn once at load. The street is brighter than the room, and the glass no
  longer veils it. Pavement, kerb and road are drawn from world position:
  uneven slabs, one-metre kerb stones, a gutter, gullies, a manhole, a
  patched trench; the tarmac stays matt. Windows sit 15 cm back with rooms,
  curtains and blinds behind them, each its own; every shop shows its trade.
  Downpipes, bells, dormers, aerials, bins, a letterbox, dead leaves. The
  exit sign now turns with the door, the ice van's tail lamps with its
  leaves, and the A-board stands the right way up. Cost against lot 6, both
  orders: nothing measurable seated; 2 to 3 ms more with the street filling
  a 5.2 Mpx frame. One more draw call (211), 592k triangles (573k).
- **Trees, cars, bicycles.** (Environment audit, lot 8, 2026-12-22.) Trees
  and cars redrawn as above; the police estate shares the new body. Bicycles
  with tyres, rims, spokes, chain, pedals, mudguards and a real saddle. The
  terrace in walnut, woven seats and black iron, with ashtrays and a menu
  card. The three posts of the car park taper on a cast foot, with a hatch
  and stickers. The vans get panel joints, rivets, hinges, seals, real lamp
  units and road film. Cost against lot 7, both
  orders: .5 to .8 ms seated, .5 to 2 ms with the street filling a 5.2 Mpx
  frame. Draw calls unchanged (211), 710k triangles (592k).
- **Frame time, bloom, phone memory.** (Environment audit, lot 10,
  2026-12-22.) The bay's glass and the whole street no longer work out the
  room's fifteen lights; SSAO reads a small distance buffer. Against the
  version before, both orders, 5.2 Mpx on an M4: 26.2 to 23.2 ms seated, 27.4
  to 17.9 ms looking at the street. The bloom works for the first time: each
  step was erasing the one before. It is kept to the room's lamps by day.
  Sharpening no longer rings dark frames, no colour fringe by day, bright
  points weigh more in the blur. Far cars have half the triangles (644k in
  the frame). On a phone textures go from 158 to 131 MB. Tried and dropped:
  contact reflections in the floor (1.5 ms, invisible at a true strength).
- **The break.** (2026-12-18.) Once a loop HENRY TV cuts to a commercial:
  eight seconds of La Goffinerie — the three-shape mark, the name, what
  the studio does and `lagoffinerie.be` — full frame, no presenter, no
  ticker. The zoom player calls it what it is.

Cost, scene pass from the interview shot: 323 draw calls against 300,
849k triangles against 829k on desktop; 292 / 646k against 263 / 625k on a
phone.

## The switch — "is the bar open?"

One public endpoint, doing two jobs. The **load ping** asks whether the bar is
open; every ping after it only reports, and its answer is deliberately ignored.

```
GET  https://jarvis.ndashiz.be/api/vc/ping?e=open&s=<session>&l=<lang>&r=<ref>
→    200  {"open": true}          Cache-Control: no-store
                                  Access-Control-Allow-Origin: https://ndashiz.be
                                  Vary: Origin
```

Absolute, and **cross-origin**: the café is on GitHub Pages, the switch is on the
VPS. The grant is scoped to this one route — see "The CORS contract" below, which
is the part of this feature most likely to be broken by a well-meaning edit.

| Param | Values | What it is |
|---|---|---|
| `e` | `open` `enter` `section` `read` `cv` `cvdl` `linkedin` `hb` | what happened |
| `i` | the ten section keys · `press-property` `press-sport` `press-business` `press-housing` · `plaque` `tv` `jukebox` `menu` `goffinerie` · `diplomas` `nagelmackers` `degroof` `ey` · on `enter`, `sit` `look` | what it happened *to* |
| `s` | eight lowercase alphanumerics | groups pings into one visit |
| `d` | whole seconds, **cumulative**, capped at 21 600 (6 h) | how long, so far |
| `l` | `en` `fr` | |
| `r` | `linkedin` `github` `google` `direct` `other` | bucketed in the browser |
| `c` | `^[a-z0-9][a-z0-9-]{0,15}$` | campaign tag off a shared link |
| `k` | `1` | one of Simon's own devices — count nothing |

`e` and `i` are closed enums, revalidated server-side; anything else is dropped on
the floor. The endpoint never answers 4xx or 5xx — a malformed query gets a 200
and the switch, because the café must not be able to break itself.

### The two free-text fields, and what actually keeps them safe

An earlier version of this file said there was **no free-text field anywhere**,
and leaned on that as the reason a public, unauthenticated, unthrottled endpoint
was safe. That is no longer true: `s` and `c` are both invented by the visitor.
The argument has to be made properly now, because it is the only thing standing
between this route and everyone on the internet.

A charset bound is not enough on its own — it still lets one caller write an
unlimited number of *distinct* keys, and it is distinct keys that grow a file.
Both fields are bounded by **cardinality** as well:

- `s` — sessions live in a ring of 400, aged out after 30 days. A flood of
  invented ids costs the least recently *active* rows and nothing else. Evicting
  by age of creation instead would throw away tabs that are still beating.
- `c` — at most 24 distinct slugs a day; the 25th and beyond land in `other`.

One trap worth naming, because it cost a real fix. `constructor` satisfies the
campaign pattern — eleven lowercase letters. Read back with a plain `map[key]` it
returns `Object.prototype.constructor`, which is not nullish, so `?? 0` never
fires and `Object + 1` quietly turns a counter into a string that grows by a
character per ping. The server reads **own properties only**. Anything keyed by
text a stranger supplies has to.

### It fails open, and that is the whole design

The field is called `open`, not `closed`, and the client test is exactly:

```js
if (d && d.open === false) markClosed();
```

Strictly `false`. Every other outcome on earth — DNS failure, 502, an adblocker
eating the request, malformed JSON, `fetch` missing, the 2 s timeout firing,
Cloudflare not routed yet — leaves the café **open**. A resume that disappears
because a server hiccuped is worse than one that stays open when it was meant to
be shut.

Only the **load** ping honours the answer. Everything sent afterwards ignores it:
a visitor already seated is not thrown out because Simon flipped the sign
mid-sentence.

### One visit, not one request

`s` is eight characters from the CSPRNG, invented when the page loads. It is a
grouping key, never a secret: it is **never stored**, not even in
`sessionStorage`, so it dies with the tab and a reload is honestly a new visit.

The server counts a visit per **arrival**, not per request. Booking the language,
the referrer and the campaign once per visit rather than once per ping is the
whole point: counted per ping, a talkative visitor who opened six sections
registered as six people "from LinkedIn", and the question was always how many
*people* came from LinkedIn.

### How long they stayed

Heartbeats every 15 s, not an unload beacon. This system already fails silently
by design; the last thing it needs is a measurement that only ever fires at the
one moment a browser is least likely to run anything. A heartbeat that landed is
a fact, the last one to land *is* the answer, and losing the final few seconds is
the entire cost.

`d` is **cumulative, never a delta** — "since the start, this many seconds". The
server adds only what has grown since it last heard, so a duplicated, delayed or
dropped heartbeat costs precision and never correctness, and a replayed old value
can never push a total backwards.

The clock only runs on a tab that is visible and has been touched in the last
three minutes, and a single gap longer than 60 s is discarded outright: a laptop
coming out of sleep reports one enormous interval, and that is not time anybody
spent looking at a café.

Two flushes exist outside the interval, and both are load-bearing:

- **`PING.focus(item)`** flushes *first*, then re-aims the clock. Closing a
  newspaper eight seconds after the last heartbeat has to record eight seconds
  against **that** newspaper, not against whatever is opened next.
- **`visibilitychange`** flushes when the tab goes hidden — on mobile, very often
  the last moment the page runs at all. It passes an explicit "these seconds were
  watched" flag, because by the time the listener fires the page is *already*
  hidden and the accrual test would otherwise throw away the exact slice it is
  there to save. Without that flag the flush is a no-op and every mobile visit
  quietly loses its last partial window. Both flushes are covered by mutation, in
  `test/ping.test.js` — deleting either one turns the suite red.

### What was open, and for how long

`e=read&i=<key>` says a thing on the walls was opened; the heartbeats that follow
carry the same `i` and say for how long. One is a count, the other a duration,
and they are separate events on purpose — a heartbeat naming an item must not be
read as a fresh opening every fifteen seconds.

Room objects carry a **stable key**, not their title: `addReadable` takes one
explicitly. Titles are prose — "The Daily Salfari — sport" — rewritten whenever
the copy is, and a rewritten title would silently open a brand-new counter and
orphan the old one. Both televisions share the key `tv`: they show the same feed,
and "did anyone watch the television" is one question rather than two.

The jukebox is counted but **not** timed. Its panel is not a zoom — it can stay
open while the visitor walks the room — so pointing the dwell clock at it would
credit it every second until something else was opened. It takes the `read`
count and leaves the clock where it was. Timing it properly needs a decision
about what "open while walking away" should mean, and that is parked, not
forgotten.

### Simon's own devices

Two mechanisms, because they answer different problems.

`localhost` and friends are **never** counted, with nothing to arm and nothing to
remember. Local development pings the real backend on purpose — a cross-origin
browser blocks the *response*, never the *request* — so without this every dev
reload and every headless run lands in the public counters. That has already
happened for real, which is why the test asserts it host by host.

Anywhere else, a device arms itself once with `?crew=<token>`, keeps the flag in
`localStorage`, and strips the token back out of the address bar so a link shared
by accident does not hand the exemption to a stranger. `?crew=off` disarms.

And for what is already counted, the Jarvis side has **"that was me"**: it takes
back from a visit exactly what it contributed — same seconds, same items, same
language, referrer and campaign — once, idempotently, and never below zero. That
is why a visit is booked to the day it *started*: the credit and the debit have
to share one day key, or a visit spanning midnight is added to two days and taken
back from one.

### Where the ping lives, and why it is its own `<script>`

`index.html` has three script blocks: the `VC` shell, **the ping**, then the café.
The ping sits between the other two on purpose.

Not inside the shell: a syntax error anywhere in that IIFE leaves `window.VC`
undefined, and `VC` is what swaps in the text resume when the 3D fails. A visit
counter must never be able to take the fallback down with it, and a separate
`<script>` is a parser boundary — the worst that block can do is not run.

Not after the scene either: the answer decides whether the café opens at all, and
the scene paints its first frame as soon as `three.min.js` has parsed. Firing
from where it is starts the request while those 600 kB are still on the wire, so
the answer normally lands while the welcome card is still up.

The scene reads it through a shim,
`const PING = window.VCPing || {tap(){}, whenClosed(){}, focus(){}}`, so a café
whose ping block never ran is simply an uncounted café. Add a method to `VCPing`
and it goes in the shim too, or the fallback path throws where the real one works.

### The CORS contract — the fragile part

The café and the switch are on different origins, so the whole feature rests on
one grant, set on one route in `jarvis/backend/src/routes/vc.ts`:

```
Access-Control-Allow-Origin: https://ndashiz.be
Vary: Origin
Cross-Origin-Resource-Policy: cross-origin
(and Access-Control-Allow-Credentials explicitly REMOVED)
```

Three things about it are easy to get wrong, and each was verified against the
running server rather than assumed:

**It must stay a CORS *simple request*** — a `GET` with no custom header. A
preflight from `ndashiz.be` is answered by Jarvis's global `cors()` before any
route is reached, and comes back *without* an `Allow-Origin`, so a preflight can
never be made to work here. Change the ping to a `POST`, or add a
`Content-Type`, and the switch dies **silently and permanently**: everything
fails open, so nothing on either side reports it. `deploy-virtualcoffee.sh`
greps for both mistakes. It is also why every field above travels in the query
string, however unfashionable that looks.

**Do not add `ndashiz.be` to `ALLOWED_ORIGINS`.** It is the obvious-looking
shortcut and it is the dangerous one: the global `cors()` applies
`credentials: true` to every allowlisted origin on *every* route, which would
hand any page on that host — including LazyPO's deliberately ungated
`/pro/quiz.html` — credentialed access to all the owner-gated Jarvis APIs with
the session cookie.

**`Access-Control-Allow-Credentials` must be absent.** The global `cors()` emits
it on every response, including ones it grants no origin to. Next to our own
`Allow-Origin` it would turn this public route into a credentialed cross-origin
grant, so the route strips it explicitly. There is a test asserting the header is
*not* there.

### Privacy

A small audience log on Simon's own server, and nothing else: when a visit
started, roughly how long it lasted, which sections and which things on the walls
were opened, the referrer bucketed into one of five words, a campaign tag if
the link carried one, and once per visit how the room ran: seconds to open,
pictures per second, longest stop, full or lighter picture, phone or computer and
one of three browser engines (never a user agent). No cookie, no third party, no analytics product, and
`access_log off` on the `location /api/vc/` block in
`jarvis/deploy/nginx-jarvis-root.conf` — with no HTTP logger in the Jarvis backend
either, so **no IP address is written down anywhere**. nginx is also told not to
forward `X-Real-IP` / `X-Forwarded-For` to the backend: it has no use for them.

That one nginx line is load-bearing for a public promise. If the vhost is ever
replaced without it, the sentence printed on the CV becomes false.

`document.referrer` is bucketed *in the browser*, before anything leaves the page.
The URL itself never travels — the useful fact is "LinkedIn", not which post.

Per-visit lines are deleted after 30 days, daily totals after 90.

If the browser sends **Global Privacy Control** or **Do Not Track**, none of it
happens: the visit is counted once and the request carries `e=open` and nothing
else — no grouping key, no language, no referrer, no timing, no tag, and no
further ping for anything they click. There are no heartbeats at all.

**The note printed on the CV is the contract, not this file.** It is in
`index.html`, in both languages, and it says all of the above in the second
person. When the code and that note disagree, the note is what a visitor read —
so the code is what has to move. A privacy claim nobody can read is decoration;
one that has quietly stopped being true is worse.

## When the bar is closed

Simon can shut the café from the Jarvis UI. The closed state is theatre, and it
reuses the room rather than adding to it: the people are gone (walkers, barista,
the sitter, the reader — and Simon, his coffee, his croissant and his sheet of
paper), two of the three pendants are out and the third burns low over the
counter, the key light is off, the window has gone
night-blue and the fog is tighter. The chairs, tables and plants stay exactly
where they were — that is what makes it read as *closed* rather than as
*unfinished*. Since the design pass the room's bounce light is its environment
map, so closing also swaps in a night one (`buildEnvironment(true)`), turns
the baked light maps down to a night light and lights the street lamps; the
drinks fridge stays lit, as fridges do.

The menu board is the same board, repainted: `drawMenu()` branches on
`cafeClosed` and draws **CLOSED** instead of the menu. It is the board a real
café flips at closing time, so the closed state costs no new asset.

Three rules held it together, and they are easy to break by accident:

- **Closing the bar never hides the text resume.** The CV is the point of the
  page. The pill stays, the panel stays, and the closed card's only button goes
  straight to it. `VC.textOnly()` looks like the obvious tool and is the wrong
  one — it *hides* the pill and force-opens the panel, which is the no-WebGL
  path, not this one.
- **All closed copy lives in `DATA.en.closed` and `HOWTO.en.closed`**, beside
  the open copy — `closeCafe()` repaints the sign, the prompt, the menu board
  and the how-to card from those objects.
- **Reusing `#howto` as the closed card means undoing both of its hiding
  places.** The enter handler adds `.hide` *and* sets `display:none` on a 450 ms
  timer; clearing one and not the other leaves a card that is present and
  invisible.

`prefers-reduced-motion` is respected here as everywhere else: the one remaining
lamp breathes very slightly, and holds perfectly steady when motion is reduced.

### Trying the closed café locally

The ping is an absolute url, so a static stub in the page's own folder no longer
intercepts it, and from `localhost` the real endpoint is CORS-refused anyway.
Two ways to see the closed room:

**Override the response in devtools.** Network tab → right-click the `ping`
request → *Override content*, return `{"open":false}`, reload. Nothing to edit,
nothing to revert.

**Or point the ping at a local file**, temporarily, in `index.html`:

```bash
printf '{"open":false}' > /tmp/ping.json && npx serve -l 4321 . & npx serve -l 4322 /tmp
```

…then change the fetch url to `http://localhost:4322/ping.json` and reload.

**Revert it before committing.** `deploy-virtualcoffee.sh` greps for the real
host precisely because a stray local url would kill the switch in production
without a single visible symptom — everything fails open, so nothing complains.

## The parts that are not obvious

### Everything is vendored — never add a CDN tag

three.js and the three webfonts are committed to the repo. The prototype loaded
both from `cdnjs` and `fonts.googleapis.com`; they were pulled in-repo for three
reasons: no visitor IP handed to a third party from an EU personal site, no
outage in someone else's CDN taking the page down, and — the practical one —
**the fonts are painted into `<canvas>` textures**, so their arrival has to be
deterministic (see below).

### Fonts must be loaded *before* the textures are baked

The resume sheet and the menu board are `CanvasTexture`s drawn with
`ctx.fillText`. A canvas draw does not wait for a webfont: it silently bakes
whatever face is available and never repaints. `document.fonts.ready` is not
enough either — it resolves when nothing is *pending*, and a face used only
inside a canvas is never requested at all.

So `VC.fontsReady` explicitly `document.fonts.load()`s every face the textures
use, and the scene repaints both textures once it settles.

### `VC` is deliberately outside the 3D script

`index.html` has three scripts. The first builds `window.VC` — the text resume
panel and the WebGL probe. The second is
[the ping](#where-the-ping-lives-and-why-it-is-its-own-script). The third is
the café.

The split exists because **the shell has to survive the scene failing**. No
WebGL, a blocklisted driver, a dead GPU process, `three.min.js` not loading —
in every one of those cases the text resume becomes the whole page, and its
open/close pill still has to work. If it lived in the scene's script it would
die with it.

The scene bails out early:

```js
if(!VC.hasWebGL) return;                 // VC already swapped in the text resume
if(typeof THREE==="undefined"){ VC.textOnly("three.js failed to load"); return; }
```

which is the only reason that script is wrapped in an IIFE. Its body keeps the
prototype's flat indentation on purpose, so the diff against the original stays
readable.

### The text resume is not a fallback, it is the second half of the site

It is what a screen reader reads, what a keyboard user gets, what a crawler
indexes, and what a visitor without WebGL sees. It ships as **static markup**
rather than being generated from the `DATA` object, so a bot that never runs
the 3D still reads the whole CV.

The cost is two copies of the content. **When the CV changes, update both** —
`const CV` (drawn on the 3D sheet) and the static block in `#cv-text` — then
`python3 tools/cv/cv.py` prints the PDF again from `const CV`. The wall panel (`JOBS`)
and what Simon says (`SCENES`, "Scenes" above) are to be read again too.

### Stacking order

`overlays 12 · sign 20 · prompt 20 · dialogue box 23 · dock 23 · subtitles 24 · skip 25 (phones) ·
how-to 50 · text resume 60 · tools 70`

The tools cluster is on top of everything on purpose: the resume pill has to be
reachable from inside the text resume and from the welcome card, both of which
cover the screen.

### The speech bubble is clamped, not free-floating

It is pinned over Simon's head by projecting a 3D point each frame, anchored
`translate(-50%,-100%)`. The longest answer is taller than the gap between his
head and the top of the window, so the position is clamped to the viewport and
the café sign fades out while a bubble is up.

## The jukebox — and the party

On the front wall, between the press frames and the plant, stands a jukebox.
It is a room object like the plaque and the televisions — same hint bubble,
same tap — but what opens is a player, not a picture. Pick a track and the page
takes the camera for some fifteen seconds (2026-12-27, `PARTY`):

| Shot | What happens |
|---|---|
| `call` | Simon looks up from his coffee, stands, waves: "Hey, people! It's time for some music!" |
| `shoes` | the table top, close: one shoe on it, then the other |
| `wide` | **the cut**, on the beat where the song takes off: the whole room is already dancing, him above it |
| `hero` | him, from the floor |
| `faces` | the room, from between his feet |

then the visitor has the keys again, on the dance floor, and it goes on for as
long as the music does. "Skip", Escape, Space and Enter end the film, not the
party. Under `prefers-reduced-motion`, or for a record played from the chair,
there is the music and no film.

**The song can be changed at any moment**, the film included (2026-12-27): a
switch at the top left, previous, the title, next, and the four records under
the title. It is there as long as a record is on. The new one comes in where the
picture is (`PARTY.from`): before the cut, as far from its own take-off as the
film is from the cut; once they dance, less than a bar before that take-off, so
that it takes off on their next bar, which in the film is the next cut. The old
song is heard until the new one has landed, and what the network took is made up
by winding it forward, once, before it is faded in. His line is not cut.

**The film is cut on the song.** Each entry of `MUSIC` carries `grid` — where the
beat is, one figure every eight beats, measured on the master, because a played
song drifts from any ruler — and `kick`, the moment it takes off. The record
starts 5.2 s before that, under his voice, and every cut after it is a whole
number of beats away. `jbBeat()` keeps the beat of what is *heard*: in WebKit
an element that goes through the audio graph can sound late, so the lag is
measured on the first sound that reaches the analyser. A record that is slow to
load is waited for (two seconds), one that never comes does not stop the film.

**The dance is made of moves** (`DANCE`), and a move is places: where the feet
land, where the hands go, reached ON the beat, the legs and arms solved to them
by the same code that holds a cup. Nine moves, phrases of eight beats; every other
phrase the whole room does Simon's move with him, in between each has their own.
Five regulars are put round the table; whoever else is in the room dances where
they are, behind the bar or on their stool. **Nobody walks to their place**: they are
there when the picture comes back, and the end is a blink of black with everybody
exactly where they were and Simon on his chair with his coffee. The lamps are the
jukebox's own, moved over the dance floor, under half the daylight; the table's
spot comes round in front of Simon, the one face that keeps its colour.

It was a silent disco until then, a wireless headset on every head. They are
gone, all of them (Simon, 2026-12-27).

The gain chain is

```
elements → track gains (crossfade) → analyser → distance → duck → volume → mute → out
```

with the analyser tapped **upstream** of every gain: the lights follow the
track itself, not how loud you currently hear it. Distance is camera → jukebox:
full inside 3 m, floored at 25 % past 12 m — the music weakens, it never cuts.
Any voice clip — mp3 or browser-voice fallback — ducks the music to 20 % in
~300 ms and releases half a second after the line ends: when Simon starts
talking over running music, Simon wins. The other direction is not a duck but a
cut: **pressing play while he is mid-sentence stops him**, exactly like the skip
pill, because the click is the visitor's answer and two voices sharing one
pair of ears is not deference. Only real gestures do it — the auto-advance
at the end of a track never silences a narration it happens to overlap, and
never starts the film again either. The music mute is its own pill in the HUD
(the note), separate from Simon's; each silences only its own graph.

**Asking for Simon ends the party — all of it.** The table is where he talks, he
cannot be on it, and the voice does not share the room: "Talk to Simon", or
sitting down, runs the very exit the eject pill runs. The five go back to
positions and orientations recorded once at scene init (`JB_HOME`, never
recomputed — recomputing is how positions drift across cycles), the music fades
out — never cuts — and every gain returns to nominal. The panel exit and the HUD
eject pill work from anywhere. The user volume survives in `localStorage`
(`vc:musicVol`). `node test/fete.test.js` checks the cuts, the return, the pace
of the dance and the spots.

The jukebox plays **four tracks, all Simon's own songs**, supplied as
finished masters and his to publish: *Balance Sheet Heart*, *The Verdict
Is The Prod*, *Arbitrage* and *It's the PO*. Adding one is a file under
`audio/music/` plus one entry in `MUSIC`, its `grid` and `kick` measured from the
audio, never assumed: a wrong guess is visible on ten bodies at once. When the
onset grid and the accents disagree by an octave, the crowd dances the felt beat
(Balance Sheet Heart: eighths at 152, felt 76; It's the PO: a flat 172 grid,
danced at its half). The three `preprocess_music.py` renders they replaced are in
git, the script stays as their source.

**And you can see that it plays**: a CD sits in the jukebox's glass dome
and spins while a track is on air — asymmetric glints on purpose, a
perfectly radial disc would rotate invisibly — winding down on pause
instead of freezing. The panel's now-playing row carries the same disc in
CSS, animated by the same `playing` state. While a track is on air the
three counter pendants trade their warm white for **nightclub gels** —
three hue wheels a third of a turn apart, intensity riding the track's
real level, the warm café points ducking to a third so the colour owns
the room, the opal globes themselves taking the gel, and the trophy
cabinet's LED strips plus three wall washes over the press frames running
the same wheel half a turn out of phase (the strips are the only meshes
left on the shared bulb material, kept apart from the pendants' SPECIAL
clones — tint one, touch nothing else). The HUD's way out is a labelled
button — "⏏ Stop the music" — because a bare glyph made people guess.
`window.__jukebox()` dumps the whole state — mode, gains, the shot or the beat
of the party, who dances and where — next to `__agents()` and `__guest()`.

## Voice

One key = one clip = one mp3, and the same key is the counter event:

```
welcome_hi · welcome_chair · welcome_tour · seated · reclick
experience_open_a · experience_open_b · experience_body
education · skills · certifications · languages
personal · ai · banking · howibuilt · outro
```

`DATA.en.speech[key]` holds the words and `AUDIO.en[key]` the file. The text is
the recording script, the subtitle track and the browser-voice fallback all at
once, so **it must match the mp3 word for word** — change one, re-record the
other.

A missing file falls back to TTS, and so does one that fails to load
(`audioEl.onerror`), so the café is complete and speakable before a single clip
is recorded. Drop `audio/en/<key>.mp3` in and that key stops falling back, with
nothing else to change.

The **welcome is one take cut in three** at its own pauses — 3.91 s and
18.44 s, mid-silence at the −88 dB room-tone floor, re-encoded at the source's
112 kb/s · 24 kHz · mono — so that its parts can play in a different order
than they were spoken: hello, then where the chair is, then the tour. The end
of a long line is the part a visitor has already stopped listening to, and the
chair is the one sentence of it that matters. "Sit down with me" plays only
`welcome_hi` on the walk-in (the rest is an invitation to wander, which that
visitor has just declined) and lets it finish before `seated`; the nudge
replays `welcome_chair`. The uncut take is kept in **`audio/en/source/`** for
the first two. `welcome_tour` left it on 2026-12-22: re-recorded on its own
(14.9 s) to say what the walls are.

**Recording a line again.** Kokoro-82M v1.0, voice `bm_george`, British
(`lang_code="b"`), speed 1.0 — that reproduces the clips here pause for pause.
Then: silence trimmed to about 0.1 s at each end, peak at 0.85, mp3 112 kb/s ·
24 kHz · mono. "Resume" has to be forced to the noun,
`[resume](/ɹˈɛzjʊmˌA/)`, or it is read as the verb. A clip that changes under
the same name needs a new `?v=` on its URL in `AUDIO`, or a returning browser
plays the old words under the new subtitles.

**Primed clips.** WebKit refuses a *cold* `play()` — one with no user gesture
in the call stack — and `speak()` then falls back to the browser voice. The
walk-in starts `seated` at the far end of a walk nobody steered, and the
welcome's second and third clips start on the previous one's `ended`, so every
clip the page will start without a gesture is created and played inside the
click that leads to it, and paused before a sample is heard (`primeClips()`);
`speak()` takes that element instead of building a new one (`takePrimed()`),
one element per use. Chrome and Firefox do not need it and do not notice.

**Lines from memory.** The lines of a scene do not use an `<audio>` element. In WebKit
an element that goes through the audio graph is *heard* .6 s after `play()`, while its
`currentTime` runs from the start (measured on every clip, primed or not): a silence
written .35 s was heard 1 s, and the mouth was ahead of the voice. A `Take` decodes the
clip and starts it on the sample; silences heard in WebKit are now within .06 s of the
script (.12 at worst). The questions on the menu are loaded when it opens, the rest at the click, and a
line is let go once said. The monologues still use an element.

**Scenes.** `SCENES` is every topic as an exchange. A clip is named by its place:
`audio/en/talk/<topic>_<n>.mp3` for Simon, `audio/en/visitor/{m,f}/<topic>_<n>.mp3`
for the visitor (one man's and one woman's voice, picked from the character), and
`_c1q` / `_c1a` for the three answers to Simon's question and what he says back.
`test/talk-lines.json` is written with the clips: the words in each file, its length,
its checksum. `test/scene.test.js` compares it with `SCENES`, so a line changed without
its clip made again fails, and so does a clip nobody says. The old whole takes stay,
`?solo` plays them.
All of it is Kokoro: `bm_george` for Simon, `bf_emma` and `bm_daniel` for the visitor —
British like his, never his, or he interviews himself. What that model needs told: two
sentences in one go are run together (< .1 s), and a longer pause *inside* one go is
filled with an "uh", so say them one by one and put the silence between (.30-.32 s here,
.55 before the sentence that matters). A question answered by yes or no, or a word said
back, comes out falling: the pitch of its last word is raised by 2 to 3.5 semitones
*before* the vocoder, not on the sound. A two-word sentence comes out louder or fainter
than its neighbours. Level everything to the ear (K-weighted, voice on), not to the
peak. "Read" in the present and "resume" are read wrong. A silence in the script is what
is *heard*: the clips carry .17 s of air between them (`CLIP_AIR`), which is taken off.
Clips made again under the same name after a release need a new `?v=` in the loop under
`SCENES` (2 now). Follow-ups are `<topic>_pNq` / `_pNa`, the short lines `x_…`. The pace
follows the intention of the sentence, and `TIMES` (written with the clips, like
`talk-lines.json`) says when each sentence starts: an estimate was up to .4 s off.

The **v1 recordings are parked in `audio/en/v1/`** rather than deleted. They
carry the older, shorter scripts under the same filenames: left where they
were, they would have played underneath v2 subtitles.

A section is one clip or several. `sectionClips()` owns that: work experience
returns `experience_open_b` (if education has already been heard) or
`experience_open_a`, then `experience_body`, and a repeat gets `reclick` in
front. Only a clip that reaches its **own** end advances the chain — hush him
and the section stays unheard, because the green marker promises you heard the
whole thing.

### Mute

The speaker pill — the only one left in the tools bar — or the `M` key cuts the
voice, and the choice is remembered in `localStorage["vc:muted"]`: sound off is
a first-class way to read this page, not a failure state.

It is **not** `audioEl.muted`. The lipsync drives Simon's jaw from the real
audio amplitude through an `AnalyserNode`, so cutting the element would freeze
his mouth mid-sentence and make the café look broken. Instead a single master
`GainNode` sits **after** the analyser: muted, the analyser still sees the full
signal, so he keeps talking and the subtitles keep running — you just cannot
hear him. The element is only muted directly in the fallback where
`createMediaElementSource` threw and there is no graph at all (`audioRouted`),
and the TTS path sets `utterance.volume` so `onend` still paces the captions.

### Subtitles

Spoken sections are captioned, GTA-style: white text, no box, hard shadow,
bottom-centred. The mp3s carry no cue track, so sentences are spread pro-rata
by character count over `audioEl.duration` (±0.4 s — fine for captions); the
TTS fallback captions per uttered sentence. That closes the gap the recordings
had opened for anyone with sound off or hard of hearing — the **text resume**
remains the full readable version, and carries the "Off the clock" content too.

### The face follows the words (2026-10-01)

Until now the voice moved one thing: a jaw, scaled by the loudness of the
recording. Now a line of text — and the voice playing it, when there is one —
drives the whole face. The module is `FACE` (section "FACE DIRECTION" in
`index.html`), one **performer** per talking face: Simon, the HENRY TV
presenter, the chief executive on her wall. A performer turns a line into a
**pose** every frame (one number per parameter: `jaw round wide press lowerUp
upperUp · cornerL/R browL/R furrow cheek squint · gazeX/Y headX/Y/Z`, plus the
`lid` it derives), in three layers summed with their own speeds:

- **Affect — per sentence.** Each sentence is classified by what it says
  (`LEX`, a weighted lexicon: greeting, enthusiasm, question/analysis,
  explanation, announcement, humour, concern; a long unmatched sentence is
  *attentive*, a short one *professional*) and gets the matching pose from
  `EXPR`, jittered ±14 % so no two sentences wear the same face, crossfaded in
  ≈.3 s and released in ≈.8 s — a smile arrives faster than it leaves. The
  runner-up intent tints it. The person's own resting face (`base`: Simon's
  easy smile, her professional neutral) shows through every moment.
- **Speech — per phoneme.** The text is read into visemes by rule
  (`wordVisemes`: digraphs first — *th sh ch ph wh oo ou ee ai oa oi igh* —
  then letter by letter; `VIS` maps 14 shapes to the mouth dials), each with a
  duration, pauses on the punctuation. With a recording the voice's own
  envelope and spectrum (four bands off the existing `AnalyserNode`) decide
  **how open and when** — so the mouth is always in sync — and the text decides
  **which shape**: round on *oo*, closed on *m b p*, teeth on the lip for
  *f v*, a hiss narrows and bares the teeth. The recording and the script
  drift apart at every breath, so each onset after a real pause pulls the
  text cursor toward the nearest pause in the script (`realign`, ±1 s at
  most). Without a recording — the browser voice, or the television — the
  visemes run on a clock calibrated on the fifteen mp3s (`RATE` 8.6 units/s),
  and the browser voice's `boundary` events mark the word it is on. On the
  stressed words (`pickEmphasis`: after an intensifier, numbers, CAPITALS, the
  last content word before a pause — at most one in three) the head and
  brows **beat** (`BEATS`: nod, brow flash, tilt, lean, shake — chosen for the
  sentence's sense, never the same one twice in a row); a thinking sentence
  looks away up and to one side and comes back with a blink.
- **Micro — always.** Blinks every ≈3.4 s talking / 4.6 s listening, closing
  in 70 ms and opening in 130, a double now and then, one on many phrase ends;
  saccades between the listener's eyes; a slow drift of the head and the brows
  (`fbm1`); a small "go on" nod every ten seconds or so while listening.

The pose reaches the body through three adapters. **The skin moves in the
vertex shader** (`FACE_VERT` in `realShader`): the head has no jaw bone and no
blend shapes, so the deformation runs in rest space before skinning, where the
paint and the weights live. `dressGeometry` computes two attributes from the
base head and paintFace's own landmarks — `faceW` (jaw, upper lip, lower lip,
"no face") and `faceX` (signed by side: corner, inner brow, outer brow,
cheek). The jaw is a hinge under the ear: the mandible turns (7.5° at a full
"ah"), the lower lip falls further than the chin, as it does. The dials are
three `vec4` uniforms on each person's material (`uFaceA/B/C`, set by
`applyRig`). **The cavity** (`applyMouth`) keeps its top edge on the lip line
and its bottom on the lower lip the hinge took down; the teeth keep their own
height and only show once there is room. **The eyes** (`applyEyes`) take the
lid over the blink plus the expression's squint (−.08 is wide-eyed), and the
gaze offsets on the eye groups. The head and neck joints stay the caller's:
Simon's `mapSimon` and the animate loop (his look-at logic is untouched; the
performer adds its nods, turns and tilts on top), the television's
`tvRender`.

The presenter **reads the story** — the headline, then the deck (`tvLine`) —
on the segment's own clock (`src.at`), so the fine is read with concern and
tonight's programme with a smile; she glances down at her notes in the last
.8 s of every item. The CEO says his statement (`TV_CEO_LINE`) during his.
Picking a section makes Simon acknowledge it (`react("acknowledge")`, brows up
and a nod) before the line starts.

**Extending it.** An emotion is one line in `EXPR` (and one in `LEX` if the
text should find it; `FACE.define(name, pose, regex, weight)` does both); a
beat is one entry in `BEATS`; a new talking face is `new FACE.Performer(id,
{base, motion, expr})` plus the three `apply*` calls. `performer.force(pose)`
holds a pose by hand for tuning and stills. Under `prefers-reduced-motion`
the head and the glances away are off (`motion` 0); the lips and the blinks
stay, or the man is not talking.

## Credits

- Scanned surfaces (`tex/scan/`), all **CC0**: oak veneer 02, black walnut
  veneer 02, brown leather and white plaster 02 from
  [Poly Haven](https://polyhaven.com); Travertine 009 from
  [ambientCG](https://ambientcg.com). Prepared by `tex/scan/prep_scans.py`.

three.js — MIT. Space Grotesk, Inter, Caveat — SIL Open Font License 1.1.
