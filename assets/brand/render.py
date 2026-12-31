"""Run in Blender 5 from this directory, then run scripts/make-icons.mjs."""
from pathlib import Path
from math import cos, sin, pi
import bpy
from mathutils import Vector

scene = bpy.data.scenes.new("Nepali Registry")
try:
    scene.render.engine = "CYCLES"
except TypeError:
    raise RuntimeError("Enable Cycles to render the mark")
scene.cycles.samples = 20
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 1024
scene.render.resolution_percentage = 100
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.world = bpy.data.worlds.new("Fill")
scene.world.color = (.45, .5, .65)


def link(name, data):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    return obj


def enamel(name, rgb):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = (*rgb, 1)
    shader.inputs["Roughness"].default_value = .36
    shader.inputs["Specular IOR Level"].default_value = .24
    return mat


def relief(name, points, z, depth, radius, mat):
    n = len(points)
    if sum(x * v - y * u for (x, y), (u, v) in zip(points, points[1:] + points[:1])) < 0:
        points = points[::-1]
    vertices = [(x, y, h) for h in (z, z + depth) for x, y in points]
    faces = [list(reversed(range(n))), list(range(n, 2*n))]
    for i in range(n):
        j = (i + 1) % n
        faces.append((i, j, j+n, i+n))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(mat)
    obj = link(name, mesh)
    edge = obj.modifiers.new("Rolled edge", "BEVEL")
    edge.width = radius
    edge.segments = 6
    edge.harden_normals = True
    obj.modifiers.new("Normals", "WEIGHTED_NORMAL")


blue = enamel("Indigo", (.004, .032, .155))
snow = enamel("Snow", (.92, .97, 1))
ice = enamel("Glacier", (.22, .53, .96))
red = enamel("Vermilion", (.94, .014, .035))
rim = []
for i, (x, y) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
    for j in range(25):
        a = (i + j/24) * pi/2
        rim.append((.73*x + .26*cos(a), .73*y + .26*sin(a)))
relief("Binding", rim, -.18, .18, .068, blue)
relief("Sun", [(.482 + .151*cos(i*pi/48), .545 + .151*sin(i*pi/48)) for i in range(96)], 0, .065, .02, red)
relief("Himalaya", [(-.79, -.08), (-.17, .714), (.21, .224), (.35, .36),
                    (.79, -.08), (.36, .058), (.194, -.014), (-.17, .334), (-.377, .088)], 0, .07, .016, snow)
for sign in (-1, 1):
    def leaf(top, bottom, width):
        return [(sign*(.035 + (width-.035)*i/32), h - .165*(1-i/32)**1.65)
                for h, steps in ((top, range(33)), (bottom, range(32, -1, -1))) for i in steps]
    relief("Page edges", leaf(-.42, -.51, .763), 0, .045, .008, ice)
    relief("Open register", leaf(-.146, -.355, .763), 0, .09, .014, snow)
relief("Ribbon", [(.37, -.191), (.552, -.156), (.552, -.72), (.461, -.646), (.37, -.756)], .09, .033, .009, red)

camera = link("Front", bpy.data.cameras.new("Orthographic"))
camera.data.type = "ORTHO"
camera.data.ortho_scale = 2
camera.location.z = 6
scene.camera = camera
for xyz, energy, size in [((-2, 3, 4), 340, 4), ((3, -1, 2), 105, 3)]:
    light = link("Softbox", bpy.data.lights.new("Softbox", "AREA"))
    light.location = xyz
    light.rotation_euler = (-Vector(xyz)).to_track_quat('-Z', 'Y').to_euler()
    light.data.energy = energy
    light.data.size = size
scene.render.filepath = str(Path(__file__).with_name("nepaliregistry-logo.png"))
bpy.ops.render.render(scene=scene.name, write_still=True)
