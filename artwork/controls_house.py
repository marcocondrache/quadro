"""The generic house seen from the street, to open its gates from the controls view.

Like energy_house.py, it renders a day and a night image and writes where the
gates are in them, for the live overlay.

Units are metres. The long wall and the fence look towards -Y, where the street
is; the origin is the corner between the long wall and the short one.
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
    box,
    build_exterior,
    house_materials,
    light_material,
    material,
    parse_args,
    planter,
    render_moments,
    reset_scene,
)

VIEWS = {
    "street": {
        "azimuth": -117,
        "elevation": 24,
        "target": (5.0, 0.9, 1.0),
        "distance": 45.5,
    },
}

FENCE_Y = (-4.46, -4.34)
FENCE_X = (-1.9, 11.3)
PLINTH = 0.35
FENCE_TOP = 1.35
PILLAR = 0.32
PILLAR_TOP = 1.55

# Where each opening of the fence starts and ends.
GATES = {
    "pedestrian": (2.25, 3.45),
    "driveway": (5.75, 9.55),
}

DOOR = (2.35, 3.35)
GARAGE = (6.15, 9.15)


def build_house(mats):
    front = build_exterior(mats)
    front.door(DOOR, (0.05, 2.30), mats)
    front.window((1.78, 2.22), (0.12, 2.30), 1, mats, sill=False)
    front.window((4.0, 5.3), (0.64, 2.30), 2, mats)
    front.part("Canopy", (1.52, 3.68), (2.38, 2.48), (-0.88, 0), mats["trim"], 0.015)
    for x in (1.30, 5.74, 9.52):
        front.sconce(x, mats)
    front.recess(GARAGE, (0.05, 2.40), 0.30)
    front.part("Garage", GARAGE, (0.05, 2.40), (0.16, 0.20), mats["door"])
    for i in range(1, 5):
        z = 0.05 + 0.47 * i
        front.part("Garage joint", GARAGE, (z - 0.012, z + 0.012), (0.15, 0.17), mats["frame"])


def build_ground(mats):
    planter((0.12, 1.60), (-0.70, -0.03), mats)
    planter((3.78, 5.52), (-0.70, -0.03), mats)
    box("Landing", (1.72, 3.64), (-0.78, 0), (0, 0.06), mats["concrete"], 0.01)
    for i in range(6):
        y = -0.80 - 0.70 * i
        box("Paver", DOOR, (y - 0.62, y), (0, 0.04), mats["concrete"], 0.008)
    for i in range(4):
        y = -1.25 * i
        box("Driveway", GARAGE, (y - 1.23, y), (0, 0.03), mats["paving"], 0.008)


def slats(name, x, z, mat):
    """Horizontal boards that fill a panel of the fence."""
    pitch, gap = 0.165, 0.035
    count = int((z[1] - z[0] + gap) / pitch)
    for i in range(count):
        bottom = z[0] + i * pitch
        box(name, x, (FENCE_Y[0] + 0.03, FENCE_Y[1] - 0.03), (bottom, bottom + pitch - gap), mat)


def build_fence(mats):
    edges = [FENCE_X[0], *GATES["pedestrian"], *GATES["driveway"], FENCE_X[1]]
    for start, end in (edges[0:2], edges[2:4], edges[4:6]):
        box("Plinth", (start, end), FENCE_Y, (0, PLINTH), mats["wall"], 0.01)
        slats("Fence", (start, end), (PLINTH + 0.06, FENCE_TOP), mats["trim"])

    middle = sum(FENCE_Y) / 2
    for start, end in GATES.values():
        for x in (start - PILLAR, end):
            y = (middle - PILLAR / 2, middle + PILLAR / 2)
            post = (x, x + PILLAR)
            box("Pillar", post, y, (0, PILLAR_TOP), mats["concrete"], 0.012)
            box("Marker", post, y, (1.55, 1.58), mats["strip"] or mats["metal"])
            box("Cap", post, y, (1.58, 1.63), mats["trim"], 0.006)


def build_gates(mats):
    for start, end in GATES.values():
        x = (start + 0.04, end - 0.04)
        slats("Gate", (x[0] + 0.06, x[1] - 0.06), (0.16, FENCE_TOP - 0.06), mats["gate"])
        for post in (x[0], x[1] - 0.07):
            box("Gate post", (post, post + 0.07), FENCE_Y, (0.08, FENCE_TOP), mats["gate"], 0.006)
        for z in (0.08, FENCE_TOP - 0.07):
            box("Gate rail", x, FENCE_Y, (z, z + 0.07), mats["gate"], 0.006)


def build_intercom(mats):
    """On the pillar beside the pedestrian gate."""
    _, right = GATES["pedestrian"]
    pillar = Facade(None, "-y", sum(FENCE_Y) / 2 - PILLAR / 2)
    pillar.part("Intercom", (right + 0.08, right + 0.24), (0.98, 1.34), (-0.03, 0), mats["device"], 0.01)
    pillar.part("Screen", (right + 0.105, right + 0.215), (1.17, 1.30), (-0.035, 0), mats["screen"])


def gate_outline(name):
    start, end = GATES[name]
    front = FENCE_Y[0]
    return [(start, front, 0.06), (end, front, 0.06), (end, front, FENCE_TOP), (start, front, FENCE_TOP)]


def gate_foot(name):
    """What the line of a callout points at, below the gate."""
    start, end = GATES[name]
    return ((start + end) / 2, FENCE_Y[0], 0.02)


def build_scene(moment):
    reset_scene()
    mats = house_materials(moment)
    mats["door"] = material("Door", "#6f6f70", roughness=0.6)
    mats["gate"] = material("Gate", "#b4b4b2", roughness=0.45)
    mats["paving"] = material("Paving", "#3c3c3e", roughness=0.8)
    mats["screen"] = light_material("Screen", "#8fd8ff")
    build_house(mats)
    build_ground(mats)
    build_fence(mats)
    build_gates(mats)
    build_intercom(mats)

    add_surroundings(
        floor_center=(0.5, 0.33), floor_radius=(0.5, 0.33), ambient=moment["ambient"]
    )
    add_lights((5, 0, 1.5), moment["daylight"])


if __name__ == "__main__":
    args = parse_args(views=VIEWS, width=2000, height=1600)
    render_moments(build_scene, VIEWS[args.view], args)

    layout = Layout(args)
    layout.write(
        gates={
            name: {
                "foot": layout.project(gate_foot(name)),
                "outline": layout.path(gate_outline(name)),
            }
            for name in GATES
        },
    )
