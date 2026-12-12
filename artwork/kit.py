"""What the house models share: materials, geometry helpers, lights and the render."""

import argparse
import json
import math
import os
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


def glow_material(bottom, top):
    """A window pane that gets brighter towards the top."""
    mat = bpy.data.materials.new("Glow")
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    nodes.clear()
    coords = nodes.new("ShaderNodeTexCoord")
    split = nodes.new("ShaderNodeSeparateXYZ")
    links.new(coords.outputs["Generated"], split.inputs[0])
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = linear(bottom)
    ramp.color_ramp.elements[1].color = linear(top)
    links.new(split.outputs["Z"], ramp.inputs[0])
    emission = nodes.new("ShaderNodeEmission")
    emission.inputs["Strength"].default_value = 0.85
    links.new(ramp.outputs[0], emission.inputs["Color"])
    output = nodes.new("ShaderNodeOutputMaterial")
    links.new(emission.outputs[0], output.inputs["Surface"])
    return mat


def solar_material(start, end):
    """Dark cells that pick up the blue of the sky along +X, and a little along +Y."""
    mat = material("Solar cells", "#000000", roughness=0.3, specular=0.5, coat=0.4)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    position = nodes.new("ShaderNodeNewGeometry")
    split = nodes.new("ShaderNodeSeparateXYZ")
    links.new(position.outputs["Position"], split.inputs[0])
    sheen = nodes.new("ShaderNodeMath")
    sheen.operation = "MULTIPLY_ADD"
    sheen.inputs[1].default_value = 0.55
    links.new(split.outputs["Y"], sheen.inputs[0])
    links.new(split.outputs["X"], sheen.inputs[2])
    fade = nodes.new("ShaderNodeMapRange")
    fade.inputs["From Min"].default_value = start
    fade.inputs["From Max"].default_value = end
    links.new(sheen.outputs[0], fade.inputs["Value"])
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = linear("#121319")
    ramp.color_ramp.elements[1].color = linear("#3a3f62")
    links.new(fade.outputs[0], ramp.inputs[0])
    links.new(ramp.outputs[0], nodes["Principled BSDF"].inputs["Base Color"])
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



LIT_WINDOWS = ("#8d877c", "#efe9dc")
UNLIT_WINDOWS = ("#3b414c", "#8b95a6")

# `light` multiplies every lamp of the scene.
MOMENTS = {
    "night": {"windows": LIT_WINDOWS, "light": 1.0, "ambient": 0.11},
    "day": {"windows": UNLIT_WINDOWS, "light": 1.7, "ambient": 0.3},
}


def house_materials(solar, windows=LIT_WINDOWS):
    """`solar` is where along the house the sheen of the modules starts and ends."""
    return {
        "wall": material("Wall", "#545455", roughness=0.9, specular=0.2),
        "trim": material("Trim", "#3a3a3b", roughness=0.7),
        "roof": material("Roof", "#444343", roughness=0.75),
        "frame": material("Frame", "#1f1f20", roughness=0.5),
        "door": material("Door", "#343436", roughness=0.6),
        "metal": material("Metal", "#a5a5a5", roughness=0.3),
        "module": material("Module frame", "#17181c", roughness=0.4),
        "solar": solar_material(*solar),
        "device": material("Device", "#efefec", roughness=0.35),
        "charge": light_material("Charge", "#14e08a"),
        "glow": glow_material(*windows),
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
        if sill:
            edge = (along[0] - 0.06, along[1] + 0.06)
            self.part("Sill", edge, (z[0] - 0.07, z[0]), (-0.06, 0.12), mats["trim"], 0.008)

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

    plate("Module frame", 0, (0.12, 0.16), mats["module"], 0.004)
    plate("Module cells", 0.018, (0.15, 0.163), mats["solar"])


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

    eaves = (middle - half, top(half) + ROOF_THICKNESS)
    ridge = (middle, top(0) + ROOF_THICKNESS)
    slope = Slope((ends[0], *eaves), (ends[1], *eaves), (ends[0], *ridge))
    seams(slope, mats)
    return walls, slope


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


def add_lights(center, light):
    # The key falls on the short walls; the long one stays dark, so the cables stand out.
    add_area_light((-22, 1, 11), center, 9, 4300 * light, (1.0, 0.98, 0.95))
    # A cool light from above that separates the roofs from the page.
    add_area_light((5, 3, 28), center, 13, 3600 * light, (0.86, 0.91, 1.0), reflected=False)
    # A faint fill for the long wall.
    add_area_light((14, -24, 10), center, 8, 1700, (0.9, 0.94, 1.0), reflected=False)
    # A low light from behind that draws the ridges.
    add_area_light((22, 26, 14), center, 6, 2200 * light, (0.86, 0.91, 1.0), reflected=False)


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
