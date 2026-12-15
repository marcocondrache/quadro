"""A generic house that shows where the energy goes, for the live overlay.

For `--out house.webp` it renders house-day.webp and house-night.webp, and writes
house.json with the cables and the devices as image coordinates. The panel draws
over those: change the model and the overlay follows.

Units are metres. The long wall looks towards -Y and the short one towards -X;
the origin is the corner between them.
"""

import os
import sys

import bpy

# Blender does not put the folder of the script on the import path.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from kit import (
    Layout,
    add_lights,
    add_surroundings,
    add_tube,
    build_exterior,
    house_materials,
    light_material,
    material,
    parse_args,
    planter,
    render_moments,
    reset_scene,
    rounded,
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
INVERTER_LEFT, INVERTER_RIGHT = INVERTER_X - 0.32, INVERTER_X + 0.32
INVERTER_BASE, INVERTER_TOP = 1.05, 1.95
CABLE_DEPTH = -0.10
CABLE_RADIUS = 0.055
UPPER, LOWER = 1.54, 1.32
BATTERY_END, HOUSE_ENTRY = 2.85, 7.28
BATTERY_FACE, INVERTER_FACE = -0.35, -0.20
BATTERIES = (0.95, 1.95)
CHARGE_HEIGHT, CHARGE_DEPTH = (0.17, 1.51), (-0.21, -0.15)


def rail(x, height):
    return (x, CABLE_DEPTH, height)


def home_conduit(height):
    return [rail(INVERTER_RIGHT, height), rail(HOUSE_ENTRY, height), (HOUSE_ENTRY, 0.04, height)]


def battery_conduit(height):
    return [rail(BATTERY_END, height), rail(INVERTER_LEFT, height)]


# The corners of every conduit of each cable, listed in the direction the energy usually flows.
CABLES = {
    "solar": [[rail(INVERTER_X, 2.62), rail(INVERTER_X, INVERTER_TOP)]],
    "battery": [battery_conduit(UPPER), battery_conduit(LOWER)],
    "home": [home_conduit(UPPER), home_conduit(LOWER)],
    "grid": [
        [
            (7.6, -4.6, CABLE_RADIUS),
            (INVERTER_X, -0.35, CABLE_RADIUS),
            rail(INVERTER_X, 0.30),
            rail(INVERTER_X, INVERTER_BASE),
        ]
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
    front = build_exterior(mats)
    for x in (7.45, 8.64):
        front.window((x, x + 0.89), (0.60, 2.38), 1, mats)
    planter((7.22, 9.72), (-0.54, -0.03), mats)
    build_batteries(front, mats)
    build_inverter(front, mats)
    build_cables()


def build_inverter(front, mats):
    span = (INVERTER_LEFT, INVERTER_RIGHT)
    front.part("Inverter", span, (INVERTER_BASE, INVERTER_TOP), (INVERTER_FACE, 0), mats["device"], 0.045)
    panel = (INVERTER_X - 0.17, INVERTER_X + 0.17)
    front.part("Display", panel, (1.62, 1.75), (INVERTER_FACE - 0.012, INVERTER_FACE), mats["frame"], 0.006)
    led = light_material("Status", "#95efff", 1.5)
    indicator = (INVERTER_X - 0.09, INVERTER_X + 0.09)
    front.part("Status light", indicator, (1.67, 1.70), (INVERTER_FACE - 0.016, INVERTER_FACE - 0.012), led)


def build_batteries(front, mats):
    for x in BATTERIES:
        width = (x, x + 0.90)
        front.part("Battery chassis", width, (0.06, 1.62), (-0.26, 0), mats["frame"], 0.045)
        front.part("Battery cover", width, (0.06, 1.62), (BATTERY_FACE, -0.24), mats["device"], 0.045)
        front.part("Battery light", (x - 0.006, x), CHARGE_HEIGHT, CHARGE_DEPTH, mats["charge"])


def cable_material():
    """Fades the cable to the grid away as it leaves the house."""
    mat = material("Conduit", "#737a82", roughness=0.30, specular=0.45)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    position = nodes.new("ShaderNodeNewGeometry")
    split = nodes.new("ShaderNodeSeparateXYZ")
    links.new(position.outputs["Position"], split.inputs[0])
    fade = nodes.new("ShaderNodeMapRange")
    fade.inputs["From Min"].default_value = CABLES["grid"][0][0][1]
    fade.inputs["From Max"].default_value = -2.2
    links.new(split.outputs["Y"], fade.inputs["Value"])
    links.new(fade.outputs[0], nodes["Principled BSDF"].inputs["Alpha"])
    return mat


def build_cables():
    mat = cable_material()
    for name, conduits in CABLES.items():
        for corners in conduits:
            add_tube(name, rounded(corners), CABLE_RADIUS, mat)


def visible_cables():
    # The SVG sits above the render. Start each outgoing line where it clears the cover.
    camera = bpy.context.scene.camera.location
    cables = {name: [rounded(corners) for corners in conduits] for name, conduits in CABLES.items()}
    for name, face in (("battery", BATTERY_FACE), ("home", INVERTER_FACE)):
        for conduit in cables[name]:
            edge, _, height = conduit[0]
            hidden = (edge - camera.x) * (CABLE_DEPTH - face) / (face - camera.y)
            conduit[0] = rail(edge + hidden, height)
    return cables


def battery_lights():
    """The middle of the light on the side of each battery, from its bottom to its top."""
    # The cover of the battery before it hides the back half of the second light.
    front, back = CHARGE_DEPTH
    depth = front + (back - front) / 4
    return [[(x, depth, height) for height in CHARGE_HEIGHT] for x in BATTERIES]


def build_scene(moment):
    reset_scene()
    mats = house_materials(moment)
    build_house(mats)

    # The floor stays below the horizon: the panel shows a sky behind the house.
    add_surroundings(
        floor_center=(0.5, 0.27), floor_radius=(0.5, 0.27), ambient=moment["ambient"]
    )
    add_lights((5, 3, 2), moment["daylight"])


if __name__ == "__main__":
    args = parse_args(views=VIEWS, width=2000, height=1600)
    render_moments(build_scene, VIEWS[args.view], args)

    layout = Layout(args)
    layout.write(
        cableWidth=layout.width_at(2 * CABLE_RADIUS, VIEWS[args.view]),
        devices={name: layout.project(point) for name, point in DEVICES.items()},
        cables={name: layout.paths(conduits) for name, conduits in visible_cables().items()},
        batteryLights=layout.paths(battery_lights()),
    )
