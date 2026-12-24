# run by tetes.py: the heads in rows, from the front, three quarters and the side, on the old neck
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; DX = .235
def add(P, T, k, col, row):
    me = bpy.data.meshes.new("m"); me.from_pydata([(p[0], -p[2], p[1]) for p in P.tolist()], [], T.tolist()); me.update()
    for f in me.polygons: f.use_smooth = True
    o = bpy.data.objects.new("m", me); sc.collection.objects.link(o); o.color = col; o["k"] = k; return o
c = B[BT]; cut = (c[:, :, 1].min(1) > np.interp(around(c.mean(1)), AZ, SEAM)) & ((np.hypot(c[:, :, 0], c[:, :, 2] - ZC).max(1) < .125) | (c[:, :, 1].min(1) > 1.54)); BC = BT[~cut & (c[:, :, 1].min(1) > 1.40)]
for k, w in enumerate(HD):
    add(HD[w], T, k, (.75, .60, .50, 1), 0); u, i = np.unique(BC, return_inverse=True); add(B[u], i.reshape(-1, 3), k, (.60, .62, .70, 1), 0)
    for s in (1, -1):
        e = EYES[w]; m = bpy.data.meshes.new("e"); import bmesh; bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=16, radius=e[3] * .955); bm.to_mesh(m); o = bpy.data.objects.new("e", m); o.color = (.9, .9, .9, 1); sc.collection.objects.link(o); o["k"] = k; o["e"] = [s * e[0], -e[2], e[1]]
sc.render.engine = "BLENDER_WORKBENCH"; sh = sc.display.shading; sh.light = "STUDIO"; sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.color_type = "OBJECT"
n = len(HD); sc.render.resolution_x = 220 * n; sc.render.resolution_y = 320
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = "ORTHO"; cam.data.ortho_scale = DX * n; cam.data.clip_start = .01
from mathutils import Matrix
for v, ang in (("f", 0), ("t", 38), ("p", 90)):
    for o in sc.objects:
        if o.type == "MESH": o.matrix_world = Matrix.Translation((o["k"] * DX, 0, 0)) @ Matrix.Rotation(math.radians(ang), 4, "Z") @ (Matrix.Translation(tuple(o["e"])) if "e" in o else Matrix.Identity(4))
    cam.location = ((n - 1) / 2 * DX, -3, 1.61); cam.rotation_euler = (math.radians(90), 0, 0); sc.render.filepath = os.path.join(OUT, "voir_%s.png" % v); bpy.ops.render.render(write_still=True)
log("seen")
