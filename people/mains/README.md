# Everybody's hands

The cast's were 400 points on one bone: no nail, bent once for life. Since lot
8 of the characters audit (2026-12-24) everybody with a head of `tetes.bin`,
and Simon, has these; the television and the game do not.

    cd people/mains && ./v.sh                                           # 45 s: mains.bin (N=30 ./v.sh for the whole log)
    python3 -I peau.py "$(python3 -m site --user-site)"                 # 2 s, after it: mains.jpg

| file | what it is |
|---|---|
| `mains.py` | the hand of MakeHuman's base, a man's, a woman's and Simon's shape of it, two weights, three bones a finger, a map of each nail |
| `peau.py` | how a photographed skin differs from its own tone (young, old, dark), and one relief |
| `voir.py` | quick look, no page needed (`out/`, not committed) |

**In the file.** Positions are from the RIGHT wrist, arm hanging: fingers down
-y, palm towards -x, thumb towards +z; the left hand is its mirror. `M`, `F`
and `S` are the three shapes on one topology. `rig` gives the joints, the axis
each finger bends about and how thick it is (`pad`), which is what the contact
code of `index.html` lays on things. `simonUV` places the hand on Simon's own
photograph.

**Past the wrist** MakeHuman's map belongs to the arm. Those points read the
picture where the hand's own skin ends (`inside()`), and `mains.jpg` fades to
"no difference" before it: with either missing, a pale ring shows at a bare
wrist and white teeth at Simon's cuff.

**Sources**, outside the repository, in `~/dev/virtualcoffee-sources/`: the
base mesh, targets and skins already used for the heads and for Simon. All CC0:
see `../simon/LICENCE-MAKEHUMAN.md`.

`node test/mains.test.js` checks the files and what the page makes of them;
`tools/vues/mains.js` shows them at work.
