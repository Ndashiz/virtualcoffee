# people/ — the pipeline behind `people.bin`

The café's cast (and Simon) are one continuous skinned body each, built
offline here from **FinalBaseMesh** and read by the scene at runtime
(`/* ---------------- REAL PEOPLE` in `index.html`). Blender 4.5, headless,
numpy only. Nothing in this folder runs in the browser.

**Source mesh (not committed — licence unknown):** extract
`FinalBaseMesh.obj` from `~/Downloads/fdx54mtvuz28-FinalBaseMesh.rar`
(`bsdtar -xf`) into this folder. The archive was gone from `~/Downloads`
on 2026-12-20; the copy used since is the one of the old project folder,
`~/Documents/Documents - MacBook Air (2)/virtualcoffee/.work/characters/blender/FinalBaseMesh.obj`
(md5 `28df07f7ad9db2669ff2834ad36c33c3`). The right mesh is the one that
rebuilds the committed `people.bin` byte for byte — check with `cmp`
before changing a stage.

```bash
./build_all.sh          # BLENDER=/path/to/blender to override
```

The script makes `out/` and stops at the first stage that fails
(`pipefail`, and `--python-exit-code 1`: without it Blender exits 0 on a
Python exception and the next stages run on stale files). Until 2026-12-20
it also stopped, silently, when a stage printed no line its log filter
knew — `pp_lod.py` — and never reached the export.

| Stage | What it does |
|---|---|
| `pp_body.py` | Scale to 1.75 m, face +z, decimate **per region**: the head kept whole (the likeness), hands ×.24, the body ×.15 (it lives under clothes) → ~12.6 k tris |
| `landmarks2.py` | Joints read off **girth profiles** (exact plane sections, `sectlib.py`): elbow = narrowest section between biceps and forearm, wrist = the next one, knee = the plateau of the leg's profile, hip = the thigh's centre line carried up to .855 |
| `pp_rig.py` | Armature on those joints, **heat weights in the A-pose** (arms clear of the body), then re-posed to the rig's rest (limbs straight down, DQS). The joints written out are the re-posed points |
| `pp_face.py` | The base head has its eyes shut: refine, cut an almond opening exactly along its outline, turn the rim in (lid thickness). Eyeball at (±.032, 1.646, .085), r .012 |
| `pp_garments.py` | Tee, shirt, sweater, blazer, trousers, shoes, apron. A field clips the body exactly along the hem; rounds of smoothing + push-out against a **Taubin-smoothed** body (cloth rests on the form, not the muscles) with 3 mm kept off the real skin; a **drape** (cloth falls from what carries it) on torso, sleeves (tapered) and trouser legs; layering over the waistband; hem bands; weights copied from the skin. Shoes are a loft along each foot. Writes, per body face, which garments hide it |
| `pp_hair.py` | Eight cuts, all shells off the scalp with a thickness that reaches **zero at the hairline** (buzz, short, fade, curly, bun, pony, bob, long) |
| `pp_lod.py` | LOD1: every part decimated (~35 %), weights carried; the body mask inherited from the nearest LOD0 face. The body keeps its head, neck and hands exactly as LOD0 (an unmirrored collapse made faces lopsided) and only the rest is collapsed, as an edit-mode SELECTION at .34 of itself, mirrored (15.9 k → 11.5 k tris). Never a global ratio with the head weighted: the head alone is over a third of the body, and the collapse ate every limb to hit its target (fixed 2026-09-30). The build fails if any bone loses more than 85 % of the vertices it leads. A LOD2 (a 5.2 k body with the head collapsed at .24, mirrored, under LOD1's clothes) was built on 2026-12-20 and dropped: invisible past 6 m, and worth under 0.1 ms a frame — see `CLAUDE.md` |
| `export_people.py` | `../people.bin`: `VCP1` + JSON header + int16 positions, u16 indices, u8×4 skin; `body.mask` / `body@1.mask` (u16 per face, bit = garment order) |

Coordinates are three.js's throughout (Y up, face +z, feet at 0). Joint
names are the rig's own (`pelvis`, `hipL`, `kneeL`, …), so the runtime binds
a `THREE.Skeleton` straight onto the joint groups `buildPerson` makes.
