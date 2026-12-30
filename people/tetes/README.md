# Everybody's head

The cast shared one head (`people.bin`). Since lot 6 of the characters audit
(2026-12-24) the nine regulars have their own; Simon, the television and the
game do not use these.

    blender -b -P people/tetes/tetes.py          # 14 s: tetes.bin
    python3 -I people/tetes/peaux.py "$(python3 -m site --user-site)"   # peaux.jpg
    blender -b -P people/coiffures/coiffures.py  # 27 s: the hair, on the new skull

| file | what it is |
|---|---|
| `tetes.json` | the sliders of each face: the only thing to touch to change a person |
| `tetes.py` | shapes MakeHuman's base, lays it on the old landmarks, stores what each differs by |
| `peaux.py` | the fine detail of four skins, grey = no change |
| `voir.py` | quick look, no page needed (`out/`, not committed) |

**Sources**, outside the repository, in `~/dev/virtualcoffee-sources/`:
MakeHuman's base mesh and targets, and four skins of its community pack
`skins02_cc0.zip`. All CC0: see `../simon/LICENCE-MAKEHUMAN.md`.

Teeth and tongue are set behind each person's OWN lips (since lot 9): the
sliders move the lips by up to 2 cm, and a set of teeth left where the base has
it is out of sight in every open mouth.

`florence` is the barista's head since 2026-12-27 (`HEAD_OF` in `index.html`), modelled
from a portrait that is not in the repository. `barista`, the face she had before, is
kept for the passers-by, who are mixed from the cast: nobody else wears Florence's.
Her hair is `florence()` in `../coiffures/coiffures.py`.

`courier` is the ice man's since 2026-12-29, modelled from a photo and a video that are not
in the repository either; he is out of the passers-by's mix (`HEAD_MIX`). Past
`head-square` .5 with `head-scale-horiz-incr` .45 his lids go into the eyeball.

`weiyi` is the man at the laptop's (`worker`) since 2026-12-30, modelled from a photo that is
not in the repository. `worker`, the face he had before, is kept for the passers-by, who never
wear Weiyi's. It is the one face that starts from MakeHuman's `asian-male-young` and not from
the caucasian one: `targets/macrodetails/asian-male-young.target` (CC0, same commit
`a8bc2d54`) must be in the sources, or `tetes.py` stops. His hair is `weiyi()` in
`../coiffures/coiffures.py`.

`node test/tetes.test.js` checks the file and what the page makes of it.
