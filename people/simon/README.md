# Simon's own body

The cast shares one body (`people.bin`). Simon, seen at arm's length on every
visit, has his: `simon.bin` and two pictures, `simon-peau` (colour) and
`simon-relief` (normals), each with a half-size `-1k` twin for phones.

    ./construire.sh        # about 90 s, from the sources to the five files

| step | writes | what it does |
|---|---|---|
| `s0_sources.py` | `out/src_*.npy` | the two skin pictures, to plain arrays |
| `s1_corps.py` | `corps.npz`, `rig.json` | MakeHuman's base, shaped by `simon.json`, set on the cast's joints |
| `s2_peau.py` | `peau.npz`, `peau_*.npy` | the skin laid flat; his tone, brows, moustache, goatee, scalp |
| `s3a_coupe.py` (Blender) | `coupe_*.npz` | shirt and coat cut from the body, the coat dropped on him seated |
| `s3b_finitions.py` (Blender) | `v_shirt`, `v_blazer`, `t_*` | collar, lapels, placket, buttons; folds and shade baked |
| `s4_coiffure.py` | `v_hair.npz` | the hair the cast's code cuts for him, moved to this skull |
| `s5_paquet.py` | the five files | teeth, lashes, lids, everything packed |

`voir.py` and `voirpeau.py` are for looking. `prise.py` solves the fingers round
the cup: paste its angles in `SIMON_FINGERS` (index.html).

**His face is his, not the model's.** On 2026-12-23 a first try had finer
curls, a pale moustache and a soft jaw: more realistic, and nobody he knew.
The full moustache, the goatee and the shell of combed locks are what makes
him recognisable at the table. `node test/simon.test.js` holds them.

**Read off the page, not made here**: `pose.json` (his seated skeleton),
`tasse.json` (the cup in his hand), `coiffure.npz` (his hair and the old skull,
with `?simon=ancien`). Dump them again if his seat, his cup or the cast's
hair changes.

## Sources and licences

All CC0 1.0, kept outside the repo in `~/dev/virtualcoffee-sources`:

- MakeHuman, commit `a8bc2d54` (`base.obj`, `default.mhskel`,
  `default_weights.mhw`, `targets/`): assets are CC0, section C of
  `LICENCE-MAKEHUMAN.md`. None of its AGPL code is used or copied.
- Pack `skins02_cc0.zip` (MakeHuman community): "young lightskinned male,
  Bronze" by MargaretToigo (makehumancommunity.org/node/1136) and "Aksel skin"
  normals by Mindfront (node/850), both marked CC0 in the pack's own index.
