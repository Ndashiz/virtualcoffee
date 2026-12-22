# gi/tools — the baked light behind `gi/*.jpg`

The café's floor, ceiling, four walls and the counter's front carry light
computed in Blender Cycles, not painted (see `BAKED GI` in `index.html`), and
the furniture reads a grid of light probes from the same bake (`SONDE`).
Seven light maps and `sondes.png` by day, the same again in `gi/nuit/` for the
closed café. **Any change to static geometry in the room (a wall, the counter,
furniture, a prop that stands on the floor) means re-baking**, or the shadows
and bounce in the maps stop matching what stands there.

| Step | What it does |
|---|---|
| `export.js`, run by [`tools/vues/vues.mjs`](../../tools/vues/README.md) | Dumps the static interior in world space: 268 meshes, their average albedo / emission / roughness, the three.js lights, the receivers' `uv2`; then closes the café and reads what is still lit. People, glows, glass and the street are left out; each receiver keeps only its faces that look into the room. (`cdp.js`, the older way in, needs Playwright's headless shell.) |
| `bake.py` | Blender 4.5, headless, Metal GPU. Rebuilds the room and bakes five components: **sky** (through both glazings), **emit** (cove, toe kick, fridge LEDs, picture lights, the key globe's upper half — boosted per class, see `BOOST`), **lamp** (the real-time lights, INDIRECT only: their direct light stays live in three.js), and **emitN** / **lampN**, the same two for the closed café. Denoised with Open Image Denoise through the compositor: Cycles' own switch does nothing to a bake. Saves `.npz`. |
| `encode.py` | `E = ks·sky + ke·emit + kl·lamp`, desaturated by `sat`, written as `sqrt(E / range)`, **one range per map**. Prints the means against a previous set, and the ranges: they go into `GI.max`, `GI.maxN` and `SONDE.max`. Weights: `W` at its head, or `GI_W='{"sky":4}'`. Re-weighting is seconds, re-baking minutes. |

```bash
# 1. export
CAMS='{}' SCRIPT=gi/tools/export.js DUMP=/tmp/gi/dump node tools/vues/vues.mjs /tmp/gi/x day
# 2. bake: 128 samples, full resolution (~20 min on an M4; 32 samples at .3 for a look, 2 min)
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python gi/tools/bake.py -- /tmp/gi/dump /tmp/gi/bake 128 1.0
# 3. encode (third argument: the set to compare with), then paste the ranges and bump GI.rev
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python gi/tools/encode.py -- /tmp/gi/bake gi
```

Tuning without re-encoding: `?gigain=1.3` scales every receiver; `?nogi`
shows the painted maps; `?nosondes` puts the
furniture back on the room's photograph; `?noprobeenv` keeps the old environment "maquette"
for everything that is not baked.

What bites:

- **Mixed lighting, never double.** On a receiver the bake REPLACES the
  whole indirect diffuse (environment, hemisphere, the default light-map add).
  If a light becomes a real-time light in three.js, move it from the emitter
  pass to the lamp pass (indirect only), or it is counted twice.
- **Units line up by construction**: three's shading value for albedo 1 is
  radiance, which is what Cycles' diffuse light pass (colour excluded)
  returns. A three.js light of intensity `I` delivers `E = π·I·att(d)`
  (non-physical falloff is not inverse-square), so lamp powers are matched at
  a reference distance per type (`REF`).
- **The contact blobs under the furniture are hidden** when the floor's bake
  loads (`FURN_BLOBS`); the people's blobs stay.
- **Multiply-blended and additive materials are not surfaces**: the export
  skips them (the blobs came out as emitters the first time and burnt white
  squares under every chair).
- **A real-time lamp hangs inside its globe.** The globe is opaque to Cycles:
  it kept the whole of the lamp's bounce in until 2026-12-22. Globes cast no
  shadow in the bake (`visible_shadow`).
- **A TV already has a real-time light**: its screen must not emit as well.
- **Probes that fall inside something** (a counter, a table top) see the back
  of faces: they are thrown out and take their neighbours' light. Grid and
  bounds are written twice, `PN`/`PLO`/`PHI` here and `SONDE` in `index.html`.
