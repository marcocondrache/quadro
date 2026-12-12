"""A generic house that shows where the energy goes, for the live overlay.

For `--out house.webp` it renders house-day.webp and house-night.webp, and writes
house.json with the cables and the devices as image coordinates. The panel draws
over those: change the model and the overlay follows.

Units are metres. The long wall looks towards -Y and the short one towards -X;
the origin is the corner between them.
"""

import json
import math
import os
import sys

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

# Blender does not put the folder of the script on the import path.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from kit import (
    LIT_WINDOWS,
    UNLIT_WINDOWS,
    Facade,
    Slope,
    add_area_light,
    add_module,
    add_surroundings,
    house_materials,
    material,
    parse_args,
    prism,
    render,
    reset_scene,
)

PITCH = math.radians(31)
OVERHANG = 0.35
ROOF_THICKNESS = 0.16

VIEWS = {
    "front": {
        "azimuth": -121,
        "elevation": 21,
        "target": (5.0, 3.2, 1.75),
        "distance": 41,
    },
}

# `light` multiplies every lamp of the scene.
MOMENTS = {
    "night": {"windows": LIT_WINDOWS, "light": 1.0, "ambient": 0.11},
    "day": {"windows": UNLIT_WINDOWS, "light": 1.7, "ambient": 0.3},
}

INVERTER_X = 5.0
CABLE_DEPTH = -0.06
CABLE_RADIUS = 0.045

# The corners of each cable, listed in the direction the energy usually flows.
CABLES = {
    "solar": [(INVERTER_X, CABLE_DEPTH, 2.62), (INVERTER_X, CABLE_DEPTH, 1.95)],
    "battery": [(2.90, CABLE_DEPTH, 1.35), (4.68, CABLE_DEPTH, 1.35)],
    "home": [(5.32, CABLE_DEPTH, 1.60), (7.42, CABLE_DEPTH, 1.60)],
    "grid": [
        (7.6, -4.6, 0.04),
        (INVERTER_X, -0.35, 0.04),
        (INVERTER_X, CABLE_DEPTH, 0.30),
        (INVERTER_X, CABLE_DEPTH, 1.05),
    ],
}

# What each live reading points at.
DEVICES = {
    "solar": (3.3, 0.9, 3.45),
    "home": (8.35, 0, 1.75),
    "battery": (1.40, -0.34, 0.03),
    "grid": (5.95, -1.90, 0.04),
}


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


def build_house(mats):
    walls, slope = gable_house((0, 10), (0, 6.4), 2.9, mats)
    solar_array(slope, 8, 2, mats)

    side = Facade(walls, "-x", 0)
    side.window((1.3, 5.1), (0.12, 2.45), 3, mats, sill=False)

    front = Facade(walls, "-y", 0)
    front.window((7.45, 9.25), (0.95, 2.30), 2, mats)

    for x in (0.95, 1.95):
        front.part("Battery", (x, x + 0.90), (0.06, 1.62), (-0.34, 0), mats["device"], 0.03)
        light = (x - 0.015, x)
        front.part("Battery light", light, (0.14, 1.54), (-0.27, -0.14), mats["charge"])
    inverter = (INVERTER_X - 0.32, INVERTER_X + 0.32)
    front.part("Inverter", inverter, (1.05, 1.95), (-0.20, 0), mats["device"], 0.025)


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


def cable_material():
    """Fades the cable to the grid away as it leaves the house."""
    mat = material("Cable", "#48484b", roughness=0.5)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    position = nodes.new("ShaderNodeNewGeometry")
    split = nodes.new("ShaderNodeSeparateXYZ")
    links.new(position.outputs["Position"], split.inputs[0])
    fade = nodes.new("ShaderNodeMapRange")
    fade.inputs["From Min"].default_value = CABLES["grid"][0][1]
    fade.inputs["From Max"].default_value = -2.2
    links.new(split.outputs["Y"], fade.inputs["Value"])
    links.new(fade.outputs[0], nodes["Principled BSDF"].inputs["Alpha"])
    return mat


def build_cables():
    mat = cable_material()
    for name, corners in CABLES.items():
        points = rounded(corners)
        curve = bpy.data.curves.new(name, "CURVE")
        curve.dimensions = "3D"
        curve.bevel_depth = CABLE_RADIUS
        spline = curve.splines.new("POLY")
        spline.points.add(len(points) - 1)
        for point, position in zip(spline.points, points):
            point.co = (*position, 1)
        curve.materials.append(mat)
        bpy.context.collection.objects.link(bpy.data.objects.new(name, curve))


def build_scene(moment):
    reset_scene()
    mats = house_materials(solar=(0.5, 10.5), windows=moment["windows"])
    build_house(mats)
    build_cables()

    # The floor stays below the horizon: the panel shows a sky behind the house.
    add_surroundings(
        floor_center=(0.5, 0.27), floor_radius=(0.5, 0.27), ambient=moment["ambient"]
    )
    center = (5, 3, 2)
    light = moment["light"]
    # The key falls on the short walls; the long one stays dark, so the cables stand out.
    add_area_light((-22, 1, 11), center, 9, 4300 * light, (1.0, 0.98, 0.95))
    # A cool light from above that separates the roofs from the page.
    add_area_light((5, 3, 28), center, 13, 3600 * light, (0.86, 0.91, 1.0), reflected=False)
    # A faint fill for the long wall.
    add_area_light((14, -24, 10), center, 8, 1700, (0.9, 0.94, 1.0), reflected=False)
    # A low light from behind that draws the ridges.
    add_area_light((22, 26, 14), center, 6, 2200 * light, (0.86, 0.91, 1.0), reflected=False)


def write_layout(args, out):
    """Saves where the cables and the devices are in the image, in pixels from its top left."""
    scene = bpy.context.scene

    def project(point):
        seen = world_to_camera_view(scene, scene.camera, Vector(point))
        return [round(seen.x * args.width, 1), round((1 - seen.y) * args.height, 1)]

    camera = scene.camera.data
    pixels_per_metre = args.width * camera.lens / camera.sensor_width / VIEWS[args.view]["distance"]
    layout = {
        "width": args.width,
        "height": args.height,
        "cableWidth": round(pixels_per_metre * 2 * CABLE_RADIUS, 1),
        "devices": {name: project(point) for name, point in DEVICES.items()},
        "cables": {
            name: [project(point) for point in rounded(corners)]
            for name, corners in CABLES.items()
        },
    }
    with open(out, "w") as file:
        json.dump(layout, file, indent=2)
        file.write("\n")


if __name__ == "__main__":
    args = parse_args(views=VIEWS, width=2000, height=1600)
    stem, extension = os.path.splitext(args.out)
    for name, moment in MOMENTS.items():
        build_scene(moment)
        render(VIEWS[args.view], args, f"{stem}-{name}{extension}")
    write_layout(args, f"{stem}.json")
