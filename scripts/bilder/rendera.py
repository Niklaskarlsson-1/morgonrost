"""
Steg 2 av produktbilderna: bygger och renderar allt i Blender 5.3.

  blender -b -P scripts/bilder/rendera.py -- <mapp med tryck> <mapp för bilder> [namn ...]

Utan namn renderas alla bilder. Lägg till --utkast för snabba provbilder.
"""
import math
import os
import random
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector, noise

ARGS = sys.argv[sys.argv.index("--") + 1 :]
DRAFT = "--utkast" in ARGS
ARGS = [a for a in ARGS if a != "--utkast"]
PRINT_DIR, OUT_DIR, ONLY = os.path.abspath(ARGS[0]), os.path.abspath(ARGS[1]), ARGS[2:]
os.makedirs(OUT_DIR, exist_ok=True)

COFFEES = {
    "yirgacheffe-kochere": "ljus",
    "huila-el-mirador": "mellan",
    "kirinyaga-karimikui": "ljus",
    "cerrado-fazenda-alegre": "mellan",
    "huehuetenango-la-esperanza": "mellan",
    "nyamasheke-gitesi": "ljus",
    "sumatra-gayo": "mork",
    "morgonrost-husets": "mellan",
    "espresso-nattuggla": "mork",
    "espresso-solsken": "mellan",
    "espresso-koffeinfri": "mellan",
}
BEAN_COLOR = {"ljus": (0.235, 0.105, 0.042), "mellan": (0.115, 0.045, 0.018), "mork": (0.035, 0.014, 0.008)}

# Påsens mått i decimeter.
WIDTH, DEPTH, HEIGHT = 0.9, 0.56, 1.75


def smooth(a, b, x):
    t = min(1.0, max(0.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


# --- Material ---------------------------------------------------------------


def material(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, image=None, bump=0.0, bump_scale=40, coat=0.0, glass=False):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.25
    if glass:
        b.inputs["Transmission Weight"].default_value = 1
        b.inputs["IOR"].default_value = 1.45
    if image:
        t = nt.nodes.new("ShaderNodeTexImage")
        t.image = bpy.data.images.load(image, check_existing=True)
        t.extension = "EXTEND"
        nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    if bump:
        n = nt.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = bump_scale
        n.inputs["Detail"].default_value = 4
        c = nt.nodes.new("ShaderNodeTexCoord")
        nt.links.new(c.outputs["Object"], n.inputs["Vector"])
        u = nt.nodes.new("ShaderNodeBump")
        u.inputs["Strength"].default_value = bump
        u.inputs["Distance"].default_value = 0.01
        nt.links.new(n.outputs["Fac"], u.inputs["Height"])
        nt.links.new(u.outputs["Normal"], b.inputs["Normal"])
    return m


# --- Former -----------------------------------------------------------------


def add_object(name, mesh, mats, smooth_shading=True):
    o = bpy.data.objects.new(name, mesh)
    for m in mats:
        mesh.materials.append(m)
    if smooth_shading:
        mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    bpy.context.collection.objects.link(o)
    return o


def rounded(profile, steps=10):
    """Mjuk kurva genom profilens punkter (Catmull-Rom)."""
    p = [np.array(q, float) for q in [profile[0], *profile, profile[-1]]]
    out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        for t in np.linspace(0, 1, steps, endpoint=False):
            q = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t**2 + (3 * b - a - 3 * c + d) * t**3)
            out.append((max(0.0, q[0]), q[1]))
    return [*out, tuple(profile[-1])]


def lathe(name, profile, mat, segments=96, bevel=0.0):
    """Roterar en profil [(radie, höjd), ...] runt z-axeln."""
    verts, faces = [], []
    for r, z in profile:
        for i in range(segments):
            a = 2 * math.pi * i / segments
            verts.append((r * math.cos(a), r * math.sin(a), z))
    for j in range(len(profile) - 1):
        for i in range(segments):
            k = (i + 1) % segments
            faces.append((j * segments + i, j * segments + k, (j + 1) * segments + k, (j + 1) * segments + i))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    o = add_object(name, me, [mat])
    if bevel:
        b = o.modifiers.new("fas", "BEVEL")
        b.width, b.segments, b.limit_method, b.angle_limit = bevel, 3, "ANGLE", math.radians(35)
    n = o.modifiers.new("normaler", "WEIGHTED_NORMAL")
    n.keep_sharp = True
    return o


def tube(name, points, radius, mat, radii=None):
    c = bpy.data.curves.new(name, "CURVE")
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.resolution_u, c.use_fill_caps = "3D", radius, 8, 24, True
    s = c.splines.new("NURBS")
    s.points.add(len(points) - 1)
    for i, p in enumerate(points):
        s.points[i].co = (*p, 1)
        s.points[i].radius = radii[i] if radii else 1
    s.use_endpoint_u, s.order_u = True, 4
    c.materials.append(mat)
    o = bpy.data.objects.new(name, c)
    bpy.context.collection.objects.link(o)
    return o


def box(name, size, loc, mat, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.name, o.scale = name, size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    o.data.materials.append(mat)
    b = o.modifiers.new("fas", "BEVEL")
    b.width, b.segments = bevel, 6
    o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))
    n = o.modifiers.new("normaler", "WEIGHTED_NORMAL")
    n.keep_sharp = True
    return o


def group(objects, loc=(0, 0, 0), rot=0.0):
    e = bpy.data.objects.new("grupp", None)
    bpy.context.collection.objects.link(e)
    for o in objects:
        o.parent = e
    e.location, e.rotation_euler = loc, (0, 0, math.radians(rot))
    return e


def bag_material(key):
    """Matt folie med tryck. Överst går svetsens räfflor, som ett präglat mönster."""
    m = material(key, rough=0.56, image=os.path.join(PRINT_DIR, key + ".png"), bump=0.10, bump_scale=55)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    fine = next(n for n in nt.nodes if n.type == "BUMP")

    def math_node(op, a, c=None):
        n = nt.nodes.new("ShaderNodeMath")
        n.operation = op
        for i, x in enumerate((a, c)):
            if isinstance(x, (int, float)):
                n.inputs[i].default_value = x
            elif x is not None:
                nt.links.new(x, n.inputs[i])
        return n.outputs[0]

    uv = nt.nodes.new("ShaderNodeUVMap")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(uv.outputs[0], sep.inputs[0])
    v = sep.outputs["Y"]
    wave = math_node("SINE", math_node("MULTIPLY", v, 2 * math.pi * 170))
    inside = math_node("MULTIPLY", math_node("GREATER_THAN", v, SEAL[0]), math_node("LESS_THAN", v, SEAL[1]))
    ribs = nt.nodes.new("ShaderNodeBump")
    ribs.inputs["Strength"].default_value, ribs.inputs["Distance"].default_value = 0.55, 0.004
    nt.links.new(math_node("MULTIPLY", wave, inside), ribs.inputs["Height"])
    nt.links.new(fine.outputs["Normal"], ribs.inputs["Normal"])
    nt.links.new(ribs.outputs["Normal"], b.inputs["Normal"])
    return m


# Svetsens läge, som andel av påsens höjd.
SEAL = (0.925, 0.978)


def bag(slug, loc=(0, 0, 0), rot=0.0, seed=None):
    """
    En fylld kaffepåse med plan botten, invikta sidor och svetsad överkant. Framsidan pekar mot -y.
    Grundformen räknas ut, och vecken kommer från en tygsimulering där påsen fylls inifrån.
    """
    seed = seed if seed is not None else sum(map(ord, slug))
    off = Vector((seed * 1.37 % 50, seed * 2.11 % 50, seed * 0.73 % 50))
    nx, ny, nz = 48, 24, 104
    # Ett varv runt påsen: fram, höger, bak, vänster.
    ring = (
        [(-1 + 2 * i / nx, -1) for i in range(nx)]
        + [(1, -1 + 2 * i / ny) for i in range(ny)]
        + [(1 - 2 * i / nx, 1) for i in range(nx)]
        + [(-1, 1 - 2 * i / ny) for i in range(ny)]
    )
    n = len(ring)
    verts, uvs = [], []
    for j in range(nz + 1):
        t = j / nz
        close = smooth(0.64, 0.915, t)  # hur långt påsen har smalnat av mot svetsen
        d = DEPTH / 2 * (1 - close) + 0.005
        w = WIDTH / 2 * (0.955 + 0.045 * close)
        for u, v in ring:
            norm = (abs(u) ** 9 + abs(v) ** 9) ** (1 / 9)
            x, y = u / norm * w, v / norm * d
            # Sidorna viks in mellan fram- och baksidan när påsen smalnar av.
            if abs(u) > 0.97:
                x -= math.copysign(1, u) * smooth(0.42, 0.88, t) * 0.17 * (1 - abs(v)) ** 0.9
            # Små ojämnheter bestämmer var vecken börjar, olika för varje påse.
            y += noise.noise(Vector((x * 3, y * 3 * (1 - close), t * 5)) + off) * 0.014 * smooth(0, 0.1, t) * (1 - close)
            # Överkanten är aldrig helt rak.
            y += 0.05 * smooth(0.78, 1, t) * noise.noise(Vector((x * 1.5, 3.3, 0)) + off)
            z = t * HEIGHT + 0.012 * smooth(0.9, 1, t) * noise.noise(Vector((x * 1.3, 7.7, 0)) + off)
            verts.append((x, y, z))
            uvs.append((min(0.999, max(0.001, x / WIDTH + 0.5)), t))
    faces, mats = [], []
    for j in range(nz):
        for i in range(n):
            k = (i + 1) % n
            faces.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
            mats.append(1 if nx + ny <= i < 2 * nx + ny else 0)
    faces.append(tuple(reversed(range(n))))
    faces.append(tuple(nz * n + i for i in range(n)))
    mats += [0, 0]
    me = bpy.data.meshes.new(slug)
    me.from_pydata(verts, [], faces)
    layer = me.uv_layers.new()
    for poly in me.polygons:
        poly.material_index = mats[poly.index]
        for li in poly.loop_indices:
            u, t = uvs[me.loops[li].vertex_index]
            if mats[poly.index] == 1:
                u = 1 - u
            elif nx <= poly.index % n < nx + ny:
                u = 0.999  # sidorna tar färgen från tryckets kant
            elif poly.index % n >= 2 * nx + ny:
                u = 0.001
            layer.data[li].uv = (u, t)
    prints = [bpy.data.materials.get(f"{slug}-{s}") or bag_material(f"{slug}-{s}") for s in ("front", "back")]
    body = add_object(slug, me, prints)

    crumple(body, [i for i in range(len(verts)) if i // n >= 0.915 * nz or i // n <= 1])
    parts = [body, valve(body, prints[0])]
    return group(parts, loc, rot)


def crumple(body, pinned, frames=30):
    """Fyller påsen inifrån. Folien är lite för stor för formen, så den lägger sig i veck."""
    g = body.vertex_groups.new(name="fast")
    g.add(pinned, 1, "REPLACE")
    mod = body.modifiers.new("folie", "CLOTH")
    s = mod.settings
    s.quality, s.mass, s.air_damping = 8, 0.3, 4
    s.tension_stiffness = s.compression_stiffness = 40
    s.shear_stiffness = 30
    s.bending_stiffness = 0.6
    s.use_pressure, s.uniform_pressure_force = True, 1.2
    s.shrink_min = -0.03
    s.vertex_group_mass = "fast"
    s.effector_weights.gravity = 0
    mod.point_cache.frame_end = frames
    sc = bpy.context.scene
    for f in range(1, frames + 1):
        sc.frame_set(f)
    done = bpy.data.meshes.new_from_object(body.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    body.modifiers.clear()
    body.data = done
    done.polygons.foreach_set("use_smooth", [True] * len(done.polygons))
    sc.frame_set(1)

    # Simuleringen trycker ihop materialet lite i sidled, vilket riktig folie inte gör. Trycket
    # läggs därför mest rakt framifrån, så att solen blir rund och texten rak.
    layer = done.uv_layers[0].data
    for poly in done.polygons:
        for li in poly.loop_indices:
            x, _, z = done.vertices[done.loops[li].vertex_index].co
            u, t = layer[li].uv
            if 0.001 < u < 0.999:
                straight = min(0.999, max(0.001, 0.5 + (x if poly.material_index == 0 else -x) / WIDTH))
                u += (straight - u) * 0.85
            layer[li].uv = (u, t + (z / HEIGHT - t) * 0.85)


def valve(body, print_mat):
    """Ventilen som släpper ut gas från nyrostade bönor: en låg rund plastdel med ett litet hål."""
    me, z0, r = body.data, 0.8 * HEIGHT, 0.066
    near = [v for v in me.vertices if v.co.y < 0 and math.hypot(v.co.x, v.co.z - z0) < 2.6 * r]
    a = np.c_[[(v.co.x, v.co.z - z0, 1) for v in near]]
    kx, kz, y0 = np.linalg.lstsq(a, np.array([v.co.y for v in near]), rcond=None)[0]
    # Folien ligger plant där ventilen sitter fast.
    for v in near:
        flat = 1 - smooth(1.15 * r, 2.5 * r, math.hypot(v.co.x, v.co.z - z0))
        v.co.y += (kx * v.co.x + kz * (v.co.z - z0) + y0 - v.co.y) * flat
    sub = body.modifiers.new("finhet", "SUBSURF")
    sub.levels = sub.render_levels = 2

    img = next(n for n in print_mat.node_tree.nodes if n.type == "TEX_IMAGE").image
    w, h = img.size
    i = 4 * (int(h * 0.8) * w + w // 2)
    srgb = img.pixels[i : i + 3]
    color = [(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) * 0.86 for c in srgb]
    plastic = material(body.name + "-ventil", color, 0.42)
    dark = bpy.data.materials.get("hål") or material("hål", (0.01, 0.01, 0.01), 0.9)
    # Två låga ringar och ett litet hål i mitten.
    rings = [(0, 0.002), (0.40, 0.002), (0.45, 0.0045), (0.52, 0.0045), (0.57, 0.002), (0.84, 0.002), (0.89, 0.005), (0.96, 0.005), (1, 0.002), (1, -0.004)]
    disc = lathe("ventil", [(q * r, z) for q, z in rings], plastic, 64)
    hole = lathe("hål", [(0, 0.0003), (0.07 * r, 0.0003), (0.07 * r, 0)], dark, 16)
    hole.location = (0, 0, 0.002)
    holes = [disc, hole]
    e = group(holes)
    normal = Vector((kx, -1, kz)).normalized()
    e.matrix_world = Matrix.Translation(Vector((0, y0, z0)) + normal * 0.002) @ normal.to_track_quat("Z", "Y").to_matrix().to_4x4()
    return e


BEAN_MESHES = []


def bean_mesh():
    """En rostad böna: platt undersida med skåra, välvd ovansida."""
    if BEAN_MESHES:
        return BEAN_MESHES
    for s in range(4):
        me = bpy.data.meshes.new(f"böna{s}")
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1)
        for v in bm.verts:
            x, y, z = v.co
            z = z * (0.62 if z > 0 else 0.34)
            y *= 0.72 + 0.03 * s
            if z < 0:
                curve = 0.07 * math.sin(x * 2.6 + s)
                z += 0.24 * math.exp(-(((y - curve) / 0.075) ** 2)) * (1 - x * x) ** 0.5
            r = 1 + 0.035 * noise.noise(Vector((x * 2, y * 2, z * 2 + s * 7)))
            v.co = (x * r * 0.058, y * r * 0.058, z * r * 0.058)
        bm.to_mesh(me)
        bm.free()
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
        BEAN_MESHES.append(me)
    return BEAN_MESHES


def bean_material(roast):
    name = f"bönor-{roast}"
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = material(name, BEAN_COLOR[roast], {"ljus": 0.5, "mellan": 0.42, "mork": 0.27}[roast], bump=0.35, bump_scale=60)
    nt = m.node_tree
    b = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    info = nt.nodes.new("ShaderNodeObjectInfo")
    hsv = nt.nodes.new("ShaderNodeHueSaturation")
    span = nt.nodes.new("ShaderNodeMapRange")
    span.inputs["To Min"].default_value, span.inputs["To Max"].default_value = 0.7, 1.35
    hsv.inputs["Color"].default_value = (*BEAN_COLOR[roast], 1)
    nt.links.new(info.outputs["Random"], span.inputs["Value"])
    nt.links.new(span.outputs["Result"], hsv.inputs["Value"])
    nt.links.new(hsv.outputs["Color"], b.inputs["Base Color"])
    return m


def bean(roast, loc, rot, rng):
    me = rng.choice(bean_mesh())
    o = bpy.data.objects.new("böna", me)
    if not me.materials:
        me.materials.append(bean_material(roast))
    o.location, o.rotation_euler = loc, rot
    bpy.context.collection.objects.link(o)
    return o


def drop_beans(roast, count, area, seed=1, frames=70):
    """Låter bönorna falla ner på golvet, så att högen ser ut som en riktig hög."""
    rng = random.Random(seed)
    sc = bpy.context.scene
    if sc.rigidbody_world is None:
        bpy.ops.rigidbody.world_add()
    sc.rigidbody_world.point_cache.frame_end = frames
    floor = bpy.data.objects["golv"]
    bpy.context.view_layer.objects.active = floor
    bpy.ops.rigidbody.object_add(type="PASSIVE")
    floor.rigid_body.collision_shape = "MESH"
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=8, v_segments=6, radius=0.058, matrix=Matrix.Diagonal((1, 0.75, 0.5, 1)))
    coarse = bpy.data.meshes.new("grov böna")
    bm.to_mesh(coarse)
    bm.free()
    beans = []
    for i in range(count):
        x, y = (rng.uniform(-a, a) for a in area)
        o = bean(roast, (x, y, 0.08 + i * 0.35 / count * 4), [rng.uniform(0, 6.3) for _ in range(3)], rng)
        beans.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in beans:
        o.select_set(True)
    bpy.context.view_layer.objects.active = beans[0]
    bpy.ops.rigidbody.objects_add(type="ACTIVE")
    for o in beans:
        o.rigid_body.collision_shape = "CONVEX_HULL"
        o.rigid_body.friction, o.rigid_body.linear_damping, o.rigid_body.angular_damping = 0.8, 0.2, 0.4
        o.rigid_body.use_margin, o.rigid_body.collision_margin = True, 0.001
        # Simuleringen räknar på en grov böna. Den fina formen byts in när allt ligger still.
        o["form"] = o.data.name
        o.data = coarse
    for f in range(1, frames + 1):
        sc.frame_set(f)
    placed = [(o, o.matrix_world.copy()) for o in beans]
    bpy.ops.rigidbody.objects_remove()
    for o, m in placed:
        o.data, o.matrix_world = bpy.data.meshes[o["form"]], m
    return beans


# --- Scen -------------------------------------------------------------------


def reset(floor_color=(0.80, 0.81, 0.82), sun=3.4, sun_rot=(52, 0, -48), sun_size=6, fill=0.62, sun_color=(1, 0.93, 0.83)):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    BEAN_MESHES.clear()
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for d in prefs.devices:
        d.use = d.type == "OPTIX"
    sc.cycles.device = "GPU"
    sc.cycles.samples = 24 if DRAFT else 160
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = "OPENIMAGEDENOISE"
    sc.view_settings.view_transform = "Khronos PBR Neutral"
    sc.render.image_settings.file_format = "PNG"

    w = bpy.data.worlds.new("himmel")
    sc.world = w
    w.use_nodes = True
    bg = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    bg.inputs["Color"].default_value = (0.86, 0.92, 1, 1)
    bg.inputs["Strength"].default_value = fill

    light = bpy.data.lights.new("sol", "SUN")
    light.energy, light.angle, light.color = sun, math.radians(sun_size), sun_color
    o = bpy.data.objects.new("sol", light)
    o.rotation_euler = [math.radians(a) for a in sun_rot]
    bpy.context.collection.objects.link(o)

    # Golv som böjer upp till en bakgrund utan synlig kant.
    pts = [(-9, 0), (4, 0)] + [(4 + 3 * math.sin(a), 3 - 3 * math.cos(a)) for a in np.linspace(0, math.pi / 2, 24)] + [(7, 14)]
    verts = [(x, y, z) for y, z in pts for x in (-16, 16)]
    faces = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pts) - 1)]
    me = bpy.data.meshes.new("golv")
    me.from_pydata(verts, [], faces)
    add_object("golv", me, [material("golv", floor_color, 0.9)])


def camera(loc, target, lens=85, size=(1200, 1200)):
    sc = bpy.context.scene
    c = bpy.data.cameras.new("kamera")
    c.lens = lens
    o = bpy.data.objects.new("kamera", c)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(o)
    sc.camera = o
    scale = 0.5 if DRAFT else 1
    sc.render.resolution_x, sc.render.resolution_y = int(size[0] * scale), int(size[1] * scale)
    return o


def render(name):
    bpy.context.scene.render.filepath = os.path.join(OUT_DIR, name + ".png")
    bpy.ops.render.render(write_still=True)
    print("KLAR", name, flush=True)


def product_camera(height=0.86, lens=118):
    camera((0, -8.2, 1.75), (0, 0, height), lens)


# --- Bilder -----------------------------------------------------------------


def shot_bag(slug, side):
    reset()
    bag(slug, rot=-17 if side == "front" else 180 + 14)
    product_camera()
    render(f"{slug}-{side}")


def shot_beans(roast):
    reset(sun_rot=(58, 0, -40), sun=3.8)
    drop_beans(roast, 420, (0.75, 0.75), seed=len(roast))
    camera((0, -2.6, 3.3), (0, -0.02, 0.05), 85)
    render(f"bonor-{roast}")


def shot_hero(name, size, bags, cam, target, lens, evening=False):
    """Startsidans bild: påsar i lågt morgonljus, med plats för rubriken i bilden."""
    if evening:  # det mörka läget: låg, varm sol mot mörkblått
        reset(floor_color=(0.05, 0.1, 0.21), sun_rot=(68, 0, -52), sun=4.2, sun_size=3, fill=0.42, sun_color=(1, 0.78, 0.55))
    else:
        reset(floor_color=(0.47, 0.68, 0.87), sun_rot=(64, 0, -52), sun=4.6, sun_size=2, fill=0.55)
    for i, (slug, x, y, rot) in enumerate(bags):
        bag(slug, (x, y, 0), rot, seed=i * 7 + 3)
    rng = random.Random(8)
    front = min(b[2] for b in bags)
    for _ in range(22):
        x = rng.uniform(min(b[1] for b in bags) - 0.5, max(b[1] for b in bags) + 0.4)
        bean("mellan", (x, front - 0.42 - rng.random() * 0.75, 0.022), (rng.choice([0, math.pi]), 0, rng.uniform(0, 6.3)), rng)
    camera(cam, target, lens, size)
    render(name)


def press():
    steel = material("stål", (0.72, 0.73, 0.75), 0.22, 1)
    black = material("svart plast", (0.02, 0.02, 0.022), 0.4)
    glass = material("glas", (1, 1, 1), 0.0, glass=True)
    coffee = material("kaffe", (0.012, 0.004, 0.002), 0.08)
    parts = [
        lathe("glas", [(0, 0.08), (0.36, 0.08), (0.38, 0.1), (0.38, 1.36), (0.40, 1.39), (0.39, 1.4), (0.362, 1.36), (0.362, 0.11), (0.35, 0.1), (0, 0.1)], glass),
        lathe("kaffe", [(0, 0.103), (0.35, 0.103), (0.3605, 0.115), (0.3605, 0.92), (0, 0.92)], coffee),
        lathe("fot", [(0, 0), (0.41, 0), (0.41, 0.09), (0.385, 0.09), (0.385, 0.02), (0, 0.02)], steel, bevel=0.008),
        lathe("ring", [(0.384, 1.12), (0.398, 1.12), (0.398, 1.2), (0.384, 1.2), (0.384, 1.12)], steel, bevel=0.004),
        lathe("lock", [(0, 1.5), (0.3, 1.47), (0.41, 1.44), (0.42, 1.41), (0.42, 1.37), (0.405, 1.37), (0.405, 1.4), (0, 1.4)], steel, bevel=0.004),
        lathe("stång", [(0, 0.95), (0.014, 0.95), (0.014, 1.75), (0, 1.75)], steel),
        lathe("filter", [(0, 0.955), (0.355, 0.955), (0.355, 0.93), (0, 0.93)], steel),
        lathe("knopp", rounded([(0, 1.86), (0.05, 1.852), (0.075, 1.82), (0.075, 1.79), (0.045, 1.75), (0, 1.745)]), black),
        tube("handtag", [(0.39, 0, 1.16), (0.52, 0, 1.18), (0.68, 0, 1.12), (0.68, 0, 0.8), (0.66, 0, 0.4), (0.54, 0, 0.3), (0.40, 0, 0.32)], 0.038, black),
    ]
    for a in (35, 145, 215, 325):
        p = box("stag", (0.05, 0.008, 1.1), (0, 0, 0), steel, 0.003)
        r = math.radians(a)
        p.location, p.rotation_euler = (0.39 * math.cos(r), 0.39 * math.sin(r), 0.62), (0, 0, r + math.pi / 2)
        parts.append(p)
    group(parts, (-0.12, 0, 0), -28)


def dripper():
    glaze = material("glasyr", (0.80, 0.81, 0.80), 0.18, coat=0.5, bump=0.04, bump_scale=14)
    glass = material("glas", (1, 1, 1), 0, glass=True)
    coffee = material("kaffe", (0.012, 0.004, 0.002), 0.08)
    z = 0.86
    cone = lathe("kon", [(0.13, z), (0.16, z + 0.02), (0.58, z + 0.74), (0.6, z + 0.76), (0.575, z + 0.77), (0.545, z + 0.745), (0.12, z + 0.04), (0.10, z)], glaze, 128)
    foot = lathe("fat", [(0.10, z - 0.02), (0.44, z - 0.03), (0.47, z - 0.01), (0.46, z + 0.02), (0.17, z + 0.045), (0.12, z + 0.04)], glaze, 128)
    handle = tube("öra", [(0.42, 0, z + 0.55), (0.62, 0, z + 0.60), (0.80, 0, z + 0.48), (0.72, 0, z + 0.22), (0.50, 0, z + 0.12), (0.26, 0, z + 0.14)], 0.045, glaze)
    jug = lathe("kanna", [(0, 0.0), (0.44, 0.0), (0.5, 0.05), (0.5, 0.42), (0.40, 0.68), (0.37, 0.80), (0.385, 0.83), (0.365, 0.83), (0.35, 0.79), (0.38, 0.67), (0.48, 0.41), (0.48, 0.06), (0.43, 0.02), (0, 0.02)], glass, 128)
    brew = lathe("bryggt", [(0, 0.022), (0.43, 0.022), (0.4785, 0.062), (0.4785, 0.34), (0, 0.34)], coffee, 128)
    group([cone, foot, handle, jug, brew], (-0.08, 0, 0), -24)


def grinder():
    body = material("eloxerad", (0.03, 0.032, 0.036), 0.38, 0.6)
    steel = material("stål", (0.72, 0.73, 0.75), 0.25, 1)
    wood = material("trä", (0.23, 0.10, 0.04), 0.5, bump=0.2, bump_scale=18)
    z = 1.32
    parts = [
        lathe("burk", [(0, 0), (0.25, 0), (0.27, 0.02), (0.27, 0.5), (0.262, 0.505), (0, 0.505)], body, bevel=0.004),
        lathe("grepp", [(0, 0.515), (0.262, 0.515), (0.27, 0.52), (0.27, z - 0.02), (0.25, z), (0, z)], body, bevel=0.004),
        lathe("lock", [(0, z), (0.2, z), (0.2, z + 0.03), (0.17, z + 0.05), (0, z + 0.055)], steel, bevel=0.004),
        lathe("axel", [(0, z + 0.05), (0.04, z + 0.05), (0.04, z + 0.13), (0, z + 0.135)], steel, bevel=0.005),
        tube("vev", [(0, 0, z + 0.1), (0.2, 0, z + 0.11), (0.45, 0, z + 0.16), (0.68, 0, z + 0.17)], 0.024, steel),
        lathe("knopp", rounded([(0, 0), (0.05, 0.005), (0.085, 0.06), (0.09, 0.12), (0.06, 0.18), (0, 0.19)]), wood),
    ]
    parts[-1].location = (0.68, 0, z + 0.17)
    # Räfflor så att greppet inte glider.
    for i in range(9):
        parts.append(lathe("räffla", [(0.2695, 0.72 + i * 0.035), (0.274, 0.725 + i * 0.035), (0.274, 0.735 + i * 0.035), (0.2695, 0.74 + i * 0.035)], body))
    group(parts, (-0.2, 0, 0), -20)


def kettle():
    black = material("mattsvart", (0.018, 0.018, 0.02), 0.45, coat=0.1)
    steel = material("stål", (0.72, 0.73, 0.75), 0.25, 1)
    wood = material("trä", (0.23, 0.10, 0.04), 0.5, bump=0.2, bump_scale=18)
    parts = [
        lathe("platta", [(0, 0), (0.6, 0), (0.62, 0.02), (0.62, 0.09), (0.59, 0.115), (0, 0.115)], black, bevel=0.006),
        lathe("kropp", [(0, 0.13), (0.54, 0.13), (0.565, 0.15), (0.55, 0.32), (0.44, 0.88), (0.42, 0.91), (0, 0.91)], black, 128, bevel=0.006),
        lathe("lock", [(0, 0.915), (0.36, 0.915), (0.36, 0.935), (0.3, 0.955), (0, 0.965)], black, bevel=0.004),
        lathe("knopp", rounded([(0, 0.96), (0.045, 0.965), (0.04, 1.0), (0.07, 1.04), (0.06, 1.08), (0, 1.09)]), wood),
        tube("pip", [(-0.48, 0, 0.27), (-0.72, 0, 0.27), (-0.86, 0, 0.42), (-0.72, 0, 0.72), (-0.76, 0, 0.98), (-0.95, 0, 1.08), (-1.06, 0, 1.03)], 0.042, black, [1.7, 1.35, 1.05, 0.95, 0.9, 0.85, 0.8]),
        tube("fäste", [(0.42, 0, 0.84), (0.58, 0, 0.9), (0.78, 0, 0.9), (0.86, 0, 0.8), (0.83, 0, 0.66)], 0.04, black),
        tube("grepp", [(0.855, 0, 0.78), (0.84, 0, 0.62), (0.80, 0, 0.45), (0.76, 0, 0.3)], 0.055, wood, [0.9, 1.1, 1.05, 0.85]),
        lathe("ratt", [(0, 0), (0.05, 0), (0.05, 0.02), (0, 0.022)], steel, bevel=0.004),
    ]
    parts[-1].matrix_world = Matrix.Translation((0.2, -0.585, 0.06)) @ Matrix.Rotation(math.radians(90), 4, "X")
    group(parts, (0.06, 0, 0), 14)


def mug():
    clay = material("stengods", (0.20, 0.075, 0.035), 0.75, bump=0.25, bump_scale=30)
    glaze = material("glasyr", (0.10, 0.25, 0.36), 0.3, coat=0.4, bump=0.08, bump_scale=8)
    coffee = material("kaffe", (0.02, 0.007, 0.003), 0.06)
    parts = [
        lathe("fot", [(0, 0), (0.40, 0), (0.43, 0.03), (0.445, 0.2)], clay, 128),
        lathe("kropp", [(0.445, 0.2), (0.452, 0.21), (0.46, 0.5), (0.455, 0.92), (0.44, 0.945), (0.42, 0.935), (0.41, 0.8), (0.40, 0.1), (0, 0.08)], glaze, 128),
        lathe("kaffe", [(0, 0.8), (0.411, 0.8)], coffee, 128),
        tube("öra", [(0.44, 0, 0.74), (0.60, 0, 0.80), (0.80, 0, 0.72), (0.80, 0, 0.45), (0.66, 0, 0.30), (0.44, 0, 0.33)], 0.05, glaze),
    ]
    group(parts, (-0.12, 0, 0), -30)


def scale():
    black = material("svart", (0.02, 0.02, 0.022), 0.42)
    mat = material("gummi", (0.035, 0.035, 0.037), 0.8, bump=0.1, bump_scale=60)
    parts = [box("kropp", (1.5, 1.5, 0.2), (0, 0, 0.12), black, 0.05), box("matta", (1.36, 1.14, 0.03), (0, 0.13, 0.23), mat, 0.012)]
    screen = material("skärm", (0.005, 0.005, 0.006), 0.12)
    parts.append(box("skärm", (1.2, 0.2, 0.006), (0, -0.6, 0.222), screen, 0.002))
    lit = material("siffror", (1, 1, 1), 0.5)
    b = next(n for n in lit.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Emission Color"].default_value, b.inputs["Emission Strength"].default_value = (1, 1, 1, 1), 1.2
    for text, x in (("18.0 g", -0.52), ("0:32", 0.24)):
        c = bpy.data.curves.new(text, "FONT")
        c.body, c.size = text, 0.16
        c.materials.append(lit)
        o = bpy.data.objects.new(text, c)
        o.location = (x, -0.655, 0.228)
        bpy.context.collection.objects.link(o)
        parts.append(o)
    group(parts, (0, 0, 0), -22)


def filters():
    paper = material("oblekt papper", (0.42, 0.27, 0.15), 0.95, bump=0.25, bump_scale=70)
    parts = []
    for i in range(16):
        rng = random.Random(i)
        n, rows = 40, 16
        verts, faces = [], []
        open_ = 0.035
        for j in range(rows + 1):
            t = j / rows
            for k in range(n):
                a = 2 * math.pi * k / n
                w = 0.13 + 0.52 * t
                verts.append((w * math.cos(a), open_ * t * math.sin(a) + 0.002 * rng.random(), 0.06 + t * 0.98 + 0.03 * math.cos(a) ** 2 * t))
        for j in range(rows):
            for k in range(n):
                m = (k + 1) % n
                faces.append((j * n + k, j * n + m, (j + 1) * n + m, (j + 1) * n + k))
        me = bpy.data.meshes.new("filter")
        me.from_pydata(verts, [], faces)
        o = add_object("filter", me, [paper])
        s = o.modifiers.new("tjocklek", "SOLIDIFY")
        s.thickness = 0.006
        o.location, o.rotation_euler = (rng.uniform(-0.012, 0.012), i * 0.034 - 0.26, 0), (math.radians((i - 7.5) * -1.6), rng.uniform(-0.02, 0.02), 0)
        parts.append(o)
    stand = material("svart", (0.02, 0.02, 0.022), 0.42)
    parts.append(box("ställ", (0.62, 0.62, 0.1), (0, 0, 0.05), stand, 0.02))
    group(parts, (0, 0, 0), -34)


def giftcard():
    print_ = material("kort", rough=0.4, image=os.path.join(PRINT_DIR, "presentkort.png"), coat=0.2)
    edge = material("kant", (0.9, 0.9, 0.9), 0.6)
    w, h = 1.72, 1.085
    for i, (x, y, z, lean, turn, tilt) in enumerate([(0.10, 0.34, 0, 14, 12, 0), (-0.06, 0, 0, 14, -12, 0)]):
        me = bpy.data.meshes.new("kort")
        me.from_pydata([(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h)], [], [(0, 1, 2, 3)])
        uv = me.uv_layers.new()
        for li, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
            uv.data[li].uv = c
        o = add_object("kort", me, [print_, edge], False)
        b = o.modifiers.new("hörn", "BEVEL")
        b.affect, b.width, b.segments = "VERTICES", 0.07, 10
        s = o.modifiers.new("tjocklek", "SOLIDIFY")
        s.thickness, s.offset, s.material_offset_rim, s.material_offset = 0.02, 1, 1, 0
        o.location, o.rotation_euler = (x, y, z), (math.radians(-lean), 0, math.radians(turn))


EQUIPMENT = {
    "presskanna-nord": (press, 0.92),
    "droppbryggare-v-02": (dripper, 0.82),
    "handkvarn-precis": (grinder, 0.80),
    "vattenkokare-svanhals": (kettle, 0.52),
    "kaffevag-med-timer": (scale, 0.12),
    "pappersfilter-02": (filters, 0.52),
    "mugg-stengods": (mug, 0.46),
    "presentkort": (giftcard, 0.52),
}


def shot_equipment(slug):
    build, height = EQUIPMENT[slug]
    reset()
    build()
    product_camera(height)
    if slug == "kaffevag-med-timer":
        camera((0, -7.0, 4.6), (0, 0, height), 105)
    elif slug == "mugg-stengods":
        camera((0, -5.6, 2.6), (0, 0, height), 105)
    render(f"{slug}-front")


HERO = [
    ("espresso-nattuggla", 0.22, 0.9, -4),
    ("cerrado-fazenda-alegre", 1.62, 0.95, 6),
    ("espresso-solsken", 0.88, 0, -13),
    ("nyamasheke-gitesi", 2.3, 0.05, 7),
]
HERO_MOBILE = [("nyamasheke-gitesi", -0.6, 0.9, 7), ("espresso-nattuggla", 0.62, 0.95, -9), ("espresso-solsken", 0.02, 0, -12)]

SHOTS = {f"{s}-{side}": (lambda s=s, side=side: shot_bag(s, side)) for s in COFFEES for side in ("front", "back")}
SHOTS |= {f"bonor-{r}": (lambda r=r: shot_beans(r)) for r in BEAN_COLOR}
SHOTS |= {f"{s}-front": (lambda s=s: shot_equipment(s)) for s in EQUIPMENT}
SHOTS["hero"] = lambda: shot_hero("hero", (2400, 1160), HERO, (0, -11, 1.9), (0, 0, 1.12), 66)
SHOTS["hero-mobil"] = lambda: shot_hero("hero-mobil", (1000, 1560), HERO_MOBILE, (0, -11, 1.9), (0, 0, 1.72), 80)
SHOTS["hero-kvall"] = lambda: shot_hero("hero-kvall", (2400, 1160), HERO, (0, -11, 1.9), (0, 0, 1.12), 66, evening=True)
SHOTS["hero-mobil-kvall"] = lambda: shot_hero("hero-mobil-kvall", (1000, 1560), HERO_MOBILE, (0, -11, 1.9), (0, 0, 1.72), 80, evening=True)

for name, shoot in SHOTS.items():
    if not ONLY or name in ONLY:
        shoot()
