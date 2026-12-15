"""What the house models share: materials, geometry helpers, lights and the render."""

import argparse
import json
import math
import os
import random
import sys

import bmesh
import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

# --- Materials ---------------------------------------------------------------


def linear(hex_color):
    channels = [int(hex_color[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return (
        *(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels),
        1.0,
    )


def material(name, color, roughness=0.8, specular=0.3, coat=0.0):
    mat = bpy.data.materials.new(name)
    shader = mat.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = linear(color)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Specular IOR Level"].default_value = specular
    shader.inputs["Coat Weight"].default_value = coat
    shader.inputs["Coat Roughness"].default_value = 0.08
    return mat


def light_material(name, color, strength=1.0):
    mat = material(name, "#000000")
    shader = mat.node_tree.nodes["Principled BSDF"]
    shader.inputs["Emission Color"].default_value = linear(color)
    shader.inputs["Emission Strength"].default_value = strength
    return mat


def color_ramp(mat, source, stops, socket):
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    ramp = nodes.new("ShaderNodeValToRGB")
    elements = ramp.color_ramp.elements
    elements.remove(elements[1])
    for position, color in stops:
        stop = elements[0] if position == 0 else elements.new(position)
        stop.color = linear(color)
    links.new(source, ramp.inputs[0])
    links.new(ramp.outputs[0], nodes["Principled BSDF"].inputs[socket])


def window_material(stops):
    mat = material("Glass", "#101419", roughness=0.16, coat=0.35)
    nodes = mat.node_tree.nodes
    coords = nodes.new("ShaderNodeTexCoord")
    split = nodes.new("ShaderNodeSeparateXYZ")
    mat.node_tree.links.new(coords.outputs["Generated"], split.inputs[0])
    color_ramp(mat, split.outputs["Z"], stops, "Emission Color")
    nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 1.3
    return mat


def solar_material():
    """Use world coordinates so the sky reflection spans the whole array."""
    mat = material("Solar cells", "#000000", roughness=0.2, specular=0.4, coat=0.35)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    position = nodes.new("ShaderNodeNewGeometry")
    sheen = nodes.new("ShaderNodeVectorMath")
    sheen.operation = "DOT_PRODUCT"
    sheen.inputs[1].default_value = (0.08, 0.09, 0)
    links.new(position.outputs["Position"], sheen.inputs[0])
    stops = [
        (0, "#10141b"),
        (0.32, "#191f2c"),
        (0.64, "#2a3b55"),
        (0.73, "#485e79"),
        (0.75, "#344964"),
        (1, "#151b28"),
    ]
    color_ramp(mat, sheen.outputs["Value"], stops, "Base Color")
    return mat


def ground_material(center, radius):
    """A dark glossy floor that fades to transparent before it reaches the frame."""
    mat = material("Ground", "#19191a", roughness=0.26, specular=0.4)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    coords = nodes.new("ShaderNodeTexCoord")
    mapping = nodes.new("ShaderNodeMapping")
    mapping.vector_type = "TEXTURE"
    mapping.inputs["Location"].default_value = (*center, 0)
    mapping.inputs["Scale"].default_value = (*radius, 1)
    links.new(coords.outputs["Window"], mapping.inputs["Vector"])
    distance = nodes.new("ShaderNodeVectorMath")
    distance.operation = "LENGTH"
    links.new(mapping.outputs[0], distance.inputs[0])
    fade = nodes.new("ShaderNodeMapRange")
    fade.interpolation_type = "SMOOTHERSTEP"
    fade.inputs["From Min"].default_value = 0.55
    fade.inputs["From Max"].default_value = 1.0
    fade.inputs["To Min"].default_value = 1.0
    fade.inputs["To Max"].default_value = 0.0
    links.new(distance.outputs["Value"], fade.inputs["Value"])
    links.new(fade.outputs[0], nodes["Principled BSDF"].inputs["Alpha"])
    return mat


MOMENTS = {
    "night": {
        "windows": [(0, "#746353"), (0.68, "#dfc49e"), (1, "#fff1d8")],
        "ambient": 0.12,
        "daylight": False,
    },
    "day": {
        "windows": [(0, "#101823"), (0.4, "#263545"), (0.46, "#475c70"), (1, "#91acc3")],
        "ambient": 0.5,
        "daylight": True,
    },
}


def house_materials(moment):
    return {
        "wall": material("Wall", "#5b5c60", roughness=0.85, specular=0.2),
        "trim": material("Trim", "#383e46", roughness=0.42),
        "edge": material("Edge", "#68727e", roughness=0.32),
        "concrete": material("Concrete", "#626973", roughness=0.78),
        "grass": material("Grass", "#637562", roughness=0.8),
        "roof": material("Roof", "#303640", roughness=0.58),
        "frame": material("Frame", "#16191e", roughness=0.38),
        "door": material("Door", "#454b53", roughness=0.5),
        "metal": material("Metal", "#a5a5a5", roughness=0.3),
        "module": material("Module frame", "#171d24", roughness=0.35),
        "solar": solar_material(),
        "device": material("Device", "#f7f9fc", roughness=0.25, coat=0.25),
        "charge": light_material("Charge", "#19ef98", 1.8),
        "glow": window_material(moment["windows"]),
        "strip": None if moment["daylight"] else light_material("Strip", "#ffdaaa", 5),
    }


# --- Geometry helpers --------------------------------------------------------


def add_mesh(name, vertices, faces, mat, bevel=0.0):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    bm.from_mesh(mesh)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    if mat:
        mesh.materials.append(mat)
    if bevel:
        modifier = obj.modifiers.new("Bevel", "BEVEL")
        modifier.width = bevel
        modifier.segments = 2
    return obj


def prism(name, bottom, top, mat, bevel=0.0):
    """A solid between two polygons with the same number of corners."""
    count = len(bottom)
    sides = [(i, (i + 1) % count, (i + 1) % count + count, i + count) for i in range(count)]
    faces = [tuple(range(count)), tuple(range(count, 2 * count)), *sides]
    return add_mesh(name, [*bottom, *top], faces, mat, bevel)


def box(name, x, y, z, mat, bevel=0.0):
    corners = [(x[0], y[0]), (x[1], y[0]), (x[1], y[1]), (x[0], y[1])]
    return prism(
        name,
        [(*corner, z[0]) for corner in corners],
        [(*corner, z[1]) for corner in corners],
        mat,
        bevel,
    )


def add_cylinder(name, center, radius, depth, mat, sides=64):
    """A disc that looks towards -Y, with `depth` split around its centre."""
    x, y, z = center
    angles = [2 * math.pi * i / sides for i in range(sides)]
    rim = [(x + radius * math.cos(a), z + radius * math.sin(a)) for a in angles]
    front = [(a, y - depth / 2, b) for a, b in rim]
    back = [(a, y + depth / 2, b) for a, b in rim]
    return prism(name, front, back, mat)


def subtract(obj, cutter):
    cutter.hide_render = True
    cutter.hide_viewport = True
    modifier = obj.modifiers.new("Cut", "BOOLEAN")
    modifier.operation = "DIFFERENCE"
    modifier.object = cutter


def rounded(corners, radius=0.14, steps=6):
    """Replaces every inner corner with a short arc."""
    corners = [Vector(corner) for corner in corners]
    path = [corners[0]]
    for before, corner, after in zip(corners, corners[1:], corners[2:]):
        start = corner + (before - corner).normalized() * radius
        end = corner + (after - corner).normalized() * radius
        for i in range(steps + 1):
            t = i / steps
            path.append((1 - t) ** 2 * start + 2 * t * (1 - t) * corner + t**2 * end)
    return [*path, corners[-1]]


def add_tube(name, points, radius, mat):
    """A round bar along a path, for cables and pipes."""
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for point, position in zip(spline.points, points):
        point.co = (*position, 1)
    curve.materials.append(mat)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)


class Facade:
    """Places parts on a wall: `along` it, at a height, and at a depth into it.

    `facing` is the axis the wall looks towards: "-x", "+x" or "-y".
    """

    def __init__(self, wall, facing, plane):
        self.wall = wall
        self.facing = facing
        self.plane = plane

    def part(self, name, along, z, depth, mat, bevel=0.0):
        inward = -1 if self.facing == "+x" else 1
        across = sorted(self.plane + inward * d for d in depth)
        x, y = (along, across) if self.facing == "-y" else (across, along)
        return box(name, x, y, z, mat, bevel)

    def recess(self, along, z, depth):
        subtract(self.wall, self.part("Cutter", along, z, (-0.2, depth), None))

    def frame(self, along, z, depth, width, mat):
        (a0, a1), (z0, z1) = along, z
        between = (z0 + width, z1 - width)
        self.part("Frame", (a0, a0 + width), between, depth, mat, 0.006)
        self.part("Frame", (a1 - width, a1), between, depth, mat, 0.006)
        self.part("Frame", (a0, a1), (z0, z0 + width), depth, mat, 0.006)
        self.part("Frame", (a0, a1), (z1 - width, z1), depth, mat, 0.006)

    def window(self, along, z, panes, mats, sill=True):
        self.recess(along, z, 0.30)
        self.part("Glow", along, z, (0.19, 0.20), mats["glow"])
        self.frame(along, z, (0.10, 0.17), 0.07, mats["frame"])
        step = (along[1] - along[0]) / panes
        for i in range(1, panes):
            middle = along[0] + i * step
            self.part("Mullion", (middle - 0.04, middle + 0.04), z, (0.11, 0.17), mats["frame"])
        if z[1] - z[0] > 1.5:
            transom = z[1] - 0.55
            self.part("Transom", along, (transom, transom + 0.05), (0.11, 0.17), mats["frame"])
        if sill:
            edge = (along[0] - 0.06, along[1] + 0.06)
            self.part("Sill", edge, (z[0] - 0.07, z[0]), (-0.06, 0.12), mats["trim"], 0.008)

    def sconce(self, x, mats):
        span = (x - 0.07, x + 0.07)
        self.part("Sconce", span, (1.72, 2.08), (-0.14, 0), mats["frame"], 0.014)
        self.part("Diffuser", span, (1.68, 1.73), (-0.13, -0.02), mats["strip"] or mats["metal"], 0.008)
        if mats["strip"]:
            add_area_light((x, self.plane - 0.11, 1.66), (x, self.plane, 1.0), 0.14, 4.5, (1, 0.68, 0.42))

    def door(self, along, z, mats):
        self.recess(along, z, 0.30)
        self.part("Door", along, z, (0.14, 0.18), mats["door"])
        self.frame(along, z, (0.08, 0.16), 0.07, mats["frame"])
        handle = along[1] - 0.2
        self.part("Handle", (handle, handle + 0.03), (1.15, 1.5), (0.08, 0.11), mats["metal"])


class Slope:
    """A pitched plane: `u` runs along the eaves, `v` climbs towards the ridge."""

    def __init__(self, eaves_start, eaves_end, ridge_point):
        self.origin = Vector(eaves_start)
        self.u = (Vector(eaves_end) - self.origin).normalized()
        climb = Vector(ridge_point) - self.origin
        self.v = (climb - climb.dot(self.u) * self.u).normalized()
        self.normal = self.u.cross(self.v)
        if self.normal.z < 0:
            self.normal.negate()
        self.width = (Vector(eaves_end) - self.origin).length
        self.length = climb.dot(self.v)

    def at(self, u, v, height=0.0):
        return self.origin + u * self.u + v * self.v + height * self.normal


def add_module(slope, u, v, mats):
    def plate(name, inset, heights, mat, bevel=0.0):
        (u0, u1), (v0, v1) = (u[0] + inset, u[1] - inset), (v[0] + inset, v[1] - inset)
        corners = [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]
        prism(
            name,
            [slope.at(*corner, heights[0]) for corner in corners],
            [slope.at(*corner, heights[1]) for corner in corners],
            mat,
            bevel,
        )

    plate("Module frame", 0, (0.065, 0.11), mats["module"], 0.006)
    plate("Module cells", 0.014, (0.10, 0.113), mats["solar"], 0.003)


# --- House -------------------------------------------------------------------

PITCH = math.radians(31)
OVERHANG = 0.35
ROOF_THICKNESS = 0.16


def gable_house(x, y, wall_top, mats):
    """A box with a pitched roof whose ridge runs along X. Returns the walls and the front slope."""
    middle = (y[0] + y[1]) / 2
    rise = math.tan(PITCH)

    def top(distance):
        return wall_top + rise * ((y[1] - y[0]) / 2 - distance)

    def outline(at):
        return [
            (at, y[0], 0),
            (at, y[1], 0),
            (at, y[1], wall_top),
            (at, middle, top(0)),
            (at, y[0], wall_top),
        ]

    walls = prism("Walls", outline(x[0]), outline(x[1]), mats["wall"])

    half = (y[1] - y[0]) / 2 + OVERHANG
    ends = (x[0] - OVERHANG, x[1] + OVERHANG)

    def section(at):
        upper = [(middle - half, top(half)), (middle, top(0)), (middle + half, top(half))]
        lower = [(a, z) for a, z in reversed(upper)]
        return [(at, a, z + ROOF_THICKNESS) for a, z in upper] + [(at, a, z) for a, z in lower]

    prism("Roof", section(ends[0]), section(ends[1]), mats["roof"], 0.012)
    lip = middle - half
    box("Fascia", ends, (lip - 0.04, lip), (top(half), top(half) + ROOF_THICKNESS), mats["trim"], 0.008)
    box("Drip edge", ends, (lip - 0.05, lip + 0.03), (top(half) + 0.14, top(half) + 0.17), mats["edge"], 0.006)

    eaves = (middle - half, top(half) + ROOF_THICKNESS)
    ridge = (middle, top(0) + ROOF_THICKNESS)
    slope = Slope((ends[0], *eaves), (ends[1], *eaves), (ends[0], *ridge))
    seams(slope, mats)
    return walls, slope


def build_exterior(mats):
    walls, slope = gable_house((0, 10), (0, 6.4), 2.9, mats)
    solar_array(slope, 8, 2, mats)
    glazed_gable(walls, mats)
    planter((-1.18, -0.04), (5.10, 6.36), mats)
    planter((-1.18, -0.04), (-0.16, 0.46), mats)
    front = Facade(walls, "-y", 0)
    front.part("Plinth", (0, 10), (0, 0.045), (-0.02, 0), mats["trim"])
    for x in (0.1, 9.90):
        front.part("Corner trim", (x - 0.09, x + 0.09), (0, 2.72), (-0.04, 0), mats["trim"], 0.005)
    return front


def glazed_gable(walls, mats):
    side = Facade(walls, "-x", 0)
    side.window((0.84, 5.02), (0.10, 2.54), 4, mats, sill=False)
    side.part("Lintel", (0.75, 5.10), (2.54, 2.64), (-0.10, 0), mats["trim"], 0.008)
    for i in range(31):
        y = 0.2 * (i + 1)
        bottom = 2.64 if 0.75 < y < 5.10 else 0.10
        top = 2.9 + math.tan(PITCH) * min(y, 6.4 - y)
        side.part("Batten", (y - 0.023, y + 0.023), (bottom, top), (-0.035, 0), mats["wall"], 0.004)
    box("Step", (-1.06, 0), (0.56, 5.06), (0, 0.05), mats["trim"], 0.01)
    for i in range(4):
        y = 0.46 + 1.16 * i
        box("Terrace", (-1.18, 0), (y, y + 1.15), (0.05, 0.12), mats["concrete"], 0.012)


def planter(x, y, mats):
    box("Planter", x, y, (0.01, 0.32), mats["trim"], 0.022)
    box("Soil", (x[0] + 0.04, x[1] - 0.04), (y[0] + 0.04, y[1] - 0.04), (0.31, 0.33), mats["frame"])
    # Seed by position so the leaves stay still as day and night crossfade.
    rng = random.Random(x[0] + y[0])
    vertices, faces = [], []
    area = (x[1] - x[0]) * (y[1] - y[0])
    for _ in range(int(320 * area)):
        root_x = rng.uniform(x[0] + 0.08, x[1] - 0.08)
        root_y = rng.uniform(y[0] + 0.08, y[1] - 0.08)
        root = Vector((root_x, root_y, 0.32))
        angle = rng.uniform(0, math.tau)
        direction = Vector((math.cos(angle), math.sin(angle), 0))
        width = Vector((-direction.y, direction.x, 0)) * 0.025
        rise = Vector((0, 0, rng.uniform(0.22, 0.54)))
        bend = root + 0.6 * rise + 0.05 * direction
        tip = root + rise + rng.uniform(0.05, 0.29) * direction
        i = len(vertices)
        vertices.extend([root, bend - width, tip, bend + width])
        faces.append((i, i + 1, i + 2, i + 3))
    add_mesh("Grasses", vertices, faces, mats["grass"])


def seams(slope, mats):
    """The raised joints of a metal roof."""
    spacing = 0.53
    for i in range(1, int(slope.width / spacing)):
        u = i * spacing
        corners = [(u, 0), (u + 0.025, 0), (u + 0.025, slope.length), (u, slope.length)]
        prism(
            "Seam",
            [slope.at(*corner, 0) for corner in corners],
            [slope.at(*corner, 0.035) for corner in corners],
            mats["roof"],
        )


def solar_array(slope, columns, rows, mats):
    width, height, gap = 1.13, 1.62, 0.025
    u0 = (slope.width - columns * (width + gap) + gap) / 2
    v0 = (slope.length - rows * (height + gap) + gap) / 2
    for column in range(columns):
        for row in range(rows):
            u = u0 + column * (width + gap)
            v = v0 + row * (height + gap)
            add_module(slope, (u, u + width), (v, v + height), mats)


# --- Scene -------------------------------------------------------------------


def reset_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def add_surroundings(floor_center=(0.5, 0.42), floor_radius=(0.5, 0.42), ambient=0.11):
    """The floor and a faint ambient light. The floor is visible within an ellipse,
    given in fractions of the image from its bottom left."""
    size = 80
    floor = [(-size, -size, 0), (size, -size, 0), (size, size, 0), (-size, size, 0)]
    add_mesh("Ground", floor, [(0, 1, 2, 3)], ground_material(floor_center, floor_radius))

    world = bpy.data.worlds.new("World")
    background = world.node_tree.nodes["Background"]
    background.inputs["Color"].default_value = linear("#5c6270")
    background.inputs["Strength"].default_value = ambient
    bpy.context.scene.world = world


def add_area_light(location, target, size, power, color, reflected=True):
    data = bpy.data.lights.new("Light", "AREA")
    data.size = size
    data.energy = power
    data.color = color
    light = bpy.data.objects.new("Light", data)
    light.location = location
    light.visible_glossy = reflected
    light.rotation_euler = (Vector(target) - Vector(location)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(light)


def add_lights(center, daylight):
    # Keep the facade in shade for the live cables, even in direct sun.
    if daylight:
        add_area_light((-16, 4, 14), center, 5, 6000, (1.0, 0.94, 0.86))
        add_area_light((5, 2, 24), center, 14, 3700, (0.73, 0.85, 1.0), reflected=False)
    else:
        add_area_light((-14, 6, 10), center, 8, 1600, (0.52, 0.68, 1.0))
        add_area_light((6, 3, 22), center, 10, 1300, (0.48, 0.64, 1.0), reflected=False)
    add_area_light((9, -16, 6), center, 10, 1600 if daylight else 950, (0.84, 0.91, 1.0), reflected=False)
    add_area_light((16, 15, 10), center, 5, 4300, (0.62, 0.78, 1.0), reflected=False)


def add_camera(view):
    azimuth, elevation = math.radians(view["azimuth"]), math.radians(view["elevation"])
    direction = Vector(
        (
            math.cos(azimuth) * math.cos(elevation),
            math.sin(azimuth) * math.cos(elevation),
            math.sin(elevation),
        )
    )
    data = bpy.data.cameras.new("Camera")
    data.lens = 88
    camera = bpy.data.objects.new("Camera", data)
    camera.location = Vector(view["target"]) + view["distance"] * direction
    camera.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
    bpy.context.collection.objects.link(camera)
    bpy.context.scene.camera = camera


def render(view, args, out):
    scene = bpy.context.scene
    add_camera(view)
    scene.render.engine = "CYCLES"
    scene.cycles.samples = args.samples
    # Enough samples to be clean without the denoiser, which not every Blender build has.
    scene.cycles.use_denoising = False
    scene.render.film_transparent = True
    scene.render.resolution_x = args.width
    scene.render.resolution_y = args.height
    scene.view_settings.view_transform = "Standard"
    scene.render.image_settings.file_format = "WEBP" if out.endswith(".webp") else "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 88
    scene.render.filepath = os.path.abspath(out)
    bpy.ops.render.render(write_still=True)


def render_moments(build_scene, view, args):
    """For `--out house.webp` renders house-night.webp and house-day.webp."""
    stem, extension = os.path.splitext(args.out)
    for name, moment in MOMENTS.items():
        build_scene(moment)
        render(view, args, f"{stem}-{name}{extension}")


class Layout:
    """Where things are in the last image rendered, in pixels from its top left."""

    def __init__(self, args):
        self.args = args

    def project(self, point):
        scene = bpy.context.scene
        seen = world_to_camera_view(scene, scene.camera, Vector(point))
        return [round(seen.x * self.args.width, 1), round((1 - seen.y) * self.args.height, 1)]

    def path(self, points):
        return [self.project(point) for point in points]

    def paths(self, paths):
        return [self.path(points) for points in paths]

    def width_at(self, metres, view):
        """How wide something is at the distance the view looks at."""
        camera = bpy.context.scene.camera.data
        pixels_per_metre = (
            self.args.width * camera.lens / camera.sensor_width / view["distance"]
        )
        return round(pixels_per_metre * metres, 1)

    def write(self, **places):
        """Saves the places next to the images, for the panel to draw over them."""
        layout = {"width": self.args.width, "height": self.args.height, **places}
        with open(f"{os.path.splitext(self.args.out)[0]}.json", "w") as file:
            json.dump(layout, file, indent=2)
            file.write("\n")


def parse_args(views, width, height):
    """The options after `--`. The first view is the default one."""
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    parser.add_argument("--view", choices=views, default=next(iter(views)))
    parser.add_argument("--width", type=int, default=width)
    parser.add_argument("--height", type=int, default=height)
    parser.add_argument("--samples", type=int, default=2048)
    return parser.parse_args(sys.argv[sys.argv.index("--") + 1 :])
