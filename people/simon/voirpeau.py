"""blender -b -P voirpeau.py -- out.png view   : the skin with its paint (a look, not a check)"""
import bpy, sys, os, numpy as np, mathutils
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), "out"); out, view = sys.argv[sys.argv.index("--") + 1:][:2]
bpy.ops.wm.read_factory_settings(use_empty=True)
D = np.load(O + "/peau.npz"); P, uv, T = D["pos"], D["uv"], D["tri"]
me = bpy.data.meshes.new("s"); me.from_pydata([(p[0], -p[2], p[1]) for p in P.tolist()], [], T.tolist())
l = me.uv_layers.new(); l.data.foreach_set("uv", uv[T.ravel()].astype(np.float32).ravel()); me.shade_smooth()
ob = bpy.data.objects.new("s", me); bpy.context.collection.objects.link(ob)
m = bpy.data.materials.new("m"); m.use_nodes = True; nt = m.node_tree; b = nt.nodes["Principled BSDF"]
i = nt.nodes.new("ShaderNodeTexImage"); i.image = bpy.data.images.load(O + "/peau_apercu.png"); nt.links.new(i.outputs[0], b.inputs["Base Color"])
b.inputs["Roughness"].default_value = .45; b.inputs["Subsurface Weight"].default_value = .15; b.inputs["Subsurface Radius"].default_value = (.01, .004, .002); me.materials.append(m)
F = D_eye = np.load(O + "/corps.npz")["eye"] if "eye" in np.load(O + "/corps.npz") else None
import json; E = json.load(open(O + "/rig.json"))["eye"]
for s in (-1, 1):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0146, location=(s * .0303, -.0871, 1.646), segments=48, ring_count=24); e = bpy.context.object; bpy.ops.object.shade_smooth()
    k = bpy.data.materials.new("e"); k.use_nodes = True; k.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.7, .66, .62, 1); k.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .1; e.data.materials.append(k)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.0068, location=(s * .0303, -.0871 - .0088, 1.646), segments=32, ring_count=16); e = bpy.context.object; bpy.ops.object.shade_smooth()
    k = bpy.data.materials.new("i"); k.use_nodes = True; k.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.03, .015, .008, 1); k.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = .05; e.data.materials.append(k)
V = {"face": ((0, .72, 1.63), (0, .02, 1.615), 60), "tq": ((.42, .56, 1.65), (0, .02, 1.62), 60), "main": ((-.62, .30, .86), (-.16, 0, .79), 75), "paume": ((.42, .34, .86), (.16, 0, .79), 75)}[view]
cam = bpy.data.cameras.new("c"); cam.lens = V[2]; co = bpy.data.objects.new("c", cam); bpy.context.collection.objects.link(co); bpy.context.scene.camera = co
a, t = [mathutils.Vector((q[0], -q[1], q[2])) for q in V[:2]]; co.location = a; co.rotation_euler = (t - a).to_track_quat("-Z", "Y").to_euler()
for loc, e, sz in (((1.2, -1.2, 2.4), 34, .8), ((-1.6, -1.0, 1.9), 12, 1.6), ((0, 1.4, 2.4), 18, .8)):
    L = bpy.data.lights.new("l", "AREA"); L.energy = e; L.size = sz; lo = bpy.data.objects.new("l", L); lo.location = loc; lo.rotation_euler = (mathutils.Vector((0, 0, 1.5)) - lo.location).to_track_quat("-Z", "Y").to_euler(); bpy.context.collection.objects.link(lo)
w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.5, .5, .52, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .45
s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.samples = 40; s.cycles.use_denoising = True; s.render.resolution_x = 700; s.render.resolution_y = 860; s.view_settings.view_transform = "Standard"; s.render.filepath = out; bpy.ops.render.render(write_still=True)
