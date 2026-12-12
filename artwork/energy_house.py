"""A generic house that shows where the energy goes, for the live overlay.

For `--out house.webp` it renders house-day.webp and house-night.webp, and writes
house.json with the cables and the devices as image coordinates. The panel draws
over those: change the model and the overlay follows.

Units are metres. The long wall looks towards -Y and the short one towards -X;
the origin is the corner between them.
"""

import os
import sys

# Blender does not put the folder of the script on the import path.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from kit import (
    Facade,
    Layout,
    add_lights,
    add_surroundings,
    add_tube,
    gable_house,
    house_materials,
    material,
    parse_args,
    render_moments,
    reset_scene,
    rounded,
    solar_array,
)

VIEWS = {
    "front": {
        "azimuth": -121,
        "elevation": 21,
        "target": (5.0, 3.2, 1.75),
        "distance": 41,
    },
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
        add_tube(name, rounded(corners), CABLE_RADIUS, mat)


def build_scene(moment):
    reset_scene()
    mats = house_materials(solar=(0.5, 10.5), windows=moment["windows"])
    build_house(mats)
    build_cables()

    # The floor stays below the horizon: the panel shows a sky behind the house.
    add_surroundings(
        floor_center=(0.5, 0.27), floor_radius=(0.5, 0.27), ambient=moment["ambient"]
    )
    add_lights((5, 3, 2), moment["light"])


if __name__ == "__main__":
    args = parse_args(views=VIEWS, width=2000, height=1600)
    render_moments(build_scene, VIEWS[args.view], args)

    layout = Layout(args)
    layout.write(
        cableWidth=layout.width_at(2 * CABLE_RADIUS, VIEWS[args.view]),
        devices={name: layout.project(point) for name, point in DEVICES.items()},
        cables={name: layout.path(rounded(corners)) for name, corners in CABLES.items()},
    )
