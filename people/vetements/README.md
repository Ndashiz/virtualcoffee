# Everybody's clothes

Cut from patterns since lot 7 of the characters audit (2026-12-24). They used
to be the body itself, pushed out a few millimetres and painted.

    B="blender -b -P people/vetements"
    for g in tee sweater shirt trousers; do $B/coupe.py -- $g; done       # 70 s each: the cut, dropped standing and seated
    $B/tabliers.py -- apron; $B/tabliers.py -- bib; $B/souliers.py
    for g in tee sweater shirt trousers; do $B/finitions.py -- $g; done   # 20 s each: seams, folds, collars, two weights
    python3 people/vetements/paquet.py                                    # vetements.bin, plis.webp, plis-1k.webp

The four garments of a step can run at the same time. A change to a collar, a
cuff or a seam needs `finitions.py` and `paquet.py` only; a change to the cut or
the ease starts from `coupe.py`, and the aprons after it.

| file | what it is |
|---|---|
| `coupe.py` | the pattern round the body, its ease, and the fall of the cloth |
| `finitions.py` | folds into a picture, seams, the lighter meshes, what the waist gives |
| `details.py` | neckbands, collar, cuffs, placket, belt, buckle, hems |
| `souliers.py` | sneaker, derby, boot, loafer |
| `tabliers.py` | the waiter's apron, the barista's |
| `etoffe.py` | the tools they share |
| `paquet.py` | the two files the page reads |

`out/` holds what each step leaves for the next (not committed). Everything is
drawn here from `people.bin`: no outside source.

`node test/patrons.test.js` checks the files, `tools/vues/appuis.js` and
`tools/vues/personnages.js` show them worn.
