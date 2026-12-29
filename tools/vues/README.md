# tools/vues — the reference views

Sixteen fixed cameras by day, five with the café closed, one on a phone: the
same picture before and after a change to the light, the grade, a material or
the post chain. Judge those changes here, not from memory.

```bash
node tools/vues/vues.mjs /tmp/apres day                        # the working tree
REF=origin/main node tools/vues/vues.mjs /tmp/avant day        # what is live
node tools/vues/vues.mjs /tmp/apres night assis,rue            # some views only
CAMS='{"tasse":[[.6,1.1,.6],[.4,.8,.2],35]}' node tools/vues/vues.mjs /tmp/x day
EVAL='GRADES.atelier.contrast=1.2;applyGrade("atelier");1' node tools/vues/vues.mjs /tmp/x day
```

`personnages.js` is the people's own sheet, run through `SCRIPT`: ten regulars
from the front, the back and close to the face, and how many pixels of each
face are burnt out or lost in black. Do it before and after anything that
touches a body, a cloth, a skin or hair (how to run it is at its head).

`appuis.js` forces every way of standing, sitting, sipping and typing, one
after the other: do it after any change to a pose, a seat, a cup or a table.

`mains.js` looks at the hands from 45 cm on everything they hold. Do it after
any change to a hand, a cuff, a cup or `fingersLayer()`.

`marche.js` is one whole stride in eight pictures, side and front. Do it after
any change to the walk, an apron, long hair or what an arm does while walking.
`visite.js` plays the visitor under the arrows and says what the camera and the feet
did. Do it after touching the walk, the keys or the camera.
`champ.js` spends forty minutes at Simon's table without drawing them and says who
came between the lens and the two faces: zero is the only pass mark. Do it after
touching a route, a seat, a station or a shot of the interview (three minutes).
`scene.mjs` is a program of its own (`node tools/vues/scene.mjs OUT [topic] [WxH]`): it
sits down, clicks the question and lets the exchange play at its real speed, then
says how far each silence was from the written one, whose mouth moved, in which
shot, and leaves one picture per line. `SKIP=2`, `TWICE=1`, `RM=1`, `Q=solo`,
`HEARD=1` for the last five topics. Do it
after touching `SCENES`, a clip, `speak()` or the menu.
`population.js` stands the twenty outfits in front of the bar, five at a time
(`Q='&rang=0'` to 3). Do it after touching a garment, a hat or a bag.

`SCRIPT=file.js` runs a file inside the scene, and writes what it leaves in
`window.__dump` to `DUMP` (that is how `gi/tools/export.js` gets the room out).
`Q='&nogi'` adds to the page's query string. `albedo.js` is the grey chart:
it lists the materials whose albedo is out of .03-.85 and stands six known
greys on Simon's table (how to run it is at its head).

`day`, `night` and `phone` are independent: run them side by side (each picks
its own ports; `PORT=` sets one). It serves the repo on localhost, so no visit
is counted. `REF` takes only `index.html` from the commit: textures, models
and light maps are the working tree's.

Each view prints, on a 480 px copy: `black` (% of pixels with every channel
under 6/255), `dark` (under 60), `redOfDark` (share of the dark ones where red
is over 2.2 times green and blue: what a per-channel clip leaves), `white`
(every channel over 248) and `mean`. Since lot 1 of the environment audit
(2026-12-22) `black` is 0 in every view but the odd .1. If it climbs, a grade
is clipping again.

Not a pixel diff: gazes, poses and shoe colours still vary from run to run.

`vehicules.json` is the list of the cars' and vans' own views, from the visitor's
places and up close. Do it before and after anything that touches a vehicle, its
paint or the street's light, and look at three of them in WebKit too:

```
CAMS="$(cat tools/vues/vehicules.json)" node tools/vues/vues.mjs /tmp/x day
```
