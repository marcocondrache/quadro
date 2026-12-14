"""The generic house without its roof, to show the underfloor heating and the heat pump.

Like energy_house.py, it renders a day and a night image and writes where the
pipes, the fan and the devices are in them, for the live overlay.

Units are metres. The outdoor unit stands before the long wall, which looks
towards -Y; the origin is the corner between that wall and the short one.
"""

import os
import sys

# Blender does not put the folder of the script on the import path.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from kit import (
    Facade,
    Layout,
    add_cylinder,
    add_lights,
    add_surroundings,
    add_tube,
    box,
    house_materials,
    light_material,
    material,
    parse_args,
    render_moments,
    reset_scene,
    rounded,
    subtract,
)

VIEWS = {
    "above": {
        "azimuth": -121,
        "elevation": 33,
        "target": (4.8, 1.44, 0.75),
        "distance": 36,
    },
}

LENGTH, DEPTH = 8.4, 5.4
WALL = 0.3
WALL_TOP = 2.55
FLOOR = 0.14
KERB = 0.20

PIPE_RADIUS = 0.035
PIPE_Z = FLOOR + 0.02

# The indoor unit measures 56 x 58 x 195 cm. Its front looks into the room, towards -X.
TOWER_X, TOWER_Y, TOWER_TOP = (7.40, 7.98), (1.15, 1.71), FLOOR + 1.95

# A little larger than the real one, to make the fan readable on a phone.
UNIT_X, UNIT_Y, UNIT_Z = (4.95, 6.20), (-1.65, -1.20), (0.10, 1.12)
FAN_CENTER, FAN_RADIUS = (5.46, UNIT_Y[0], 0.61), 0.41

REFRIGERANT_X = 7.68


def floor_loop():
    """The water leaves the tower, snakes to the far end and comes back along the front."""
    front, back, edge = 1.00, 4.75, 0.55
    flow_y, return_y = 1.50, 1.28
    tower = TOWER_X[0]

    supply = [(tower, flow_y), (6.80, flow_y)]
    for i in range(14):
        x = 6.80 - 0.48 * i
        climbs = i % 2 == 0
        if i > 0:
            supply.append((x, front if climbs else back))
        supply.append((x, back if climbs else front))

    last_x, _ = supply[-1]
    back_home = [(last_x, front), (last_x, edge), (7.10, edge), (7.10, return_y), (tower, return_y)]
    return [[(*point, PIPE_Z) for point in pipe] for pipe in (supply, back_home)]


SUPPLY, RETURN = floor_loop()

# The corners of each pipe, listed in the direction the heat goes.
PIPES = {
    "refrigerant": [
        (UNIT_X[1], -1.42, 0.05),
        (REFRIGERANT_X, -1.42, 0.05),
        (REFRIGERANT_X, TOWER_Y[0], 0.05),
    ],
    "supply": SUPPLY,
    "return": RETURN,
}

# What each live reading points at.
DEVICES = {
    "floor": (1.52, 3.2, PIPE_Z),
    "tower": (7.68, 1.30, TOWER_TOP - 0.1),
    "unit": (5.46, UNIT_Y[0], 0.05),
}


def build_house(mats):
    slab = box("Slab", (0, LENGTH), (0, DEPTH), (0, FLOOR), mats["screed"])
    # The two walls near the viewer stop right above the floor.
    front = box("Front", (0, LENGTH), (0, WALL), (FLOOR, KERB), mats["cut"], 0.01)
    box("Side", (0, WALL), (WALL, DEPTH), (FLOOR, KERB), mats["cut"], 0.01)
    channel = (REFRIGERANT_X - 0.09, REFRIGERANT_X + 0.09), (-0.1, TOWER_Y[0] + 0.2), (0.01, 1)
    subtract(slab, box("Cutter", *channel, None))
    subtract(front, box("Cutter", *channel, None))

    back = box("Back", (0, LENGTH), (DEPTH - WALL, DEPTH), (FLOOR, WALL_TOP), mats["wall"])
    far = box(
        "Far", (LENGTH - WALL, LENGTH), (0, DEPTH - WALL), (FLOOR, WALL_TOP), mats["wall"]
    )
    facade = Facade(back, "-y", DEPTH - WALL)
    facade.window((0.70, 3.52), (0.54, 2.24), 3, mats)
    facade.window((4.56, 6.54), (0.54, 2.24), 2, mats)
    facade.part("Thermostat", (3.92, 4.17), (1.38, 1.63), (-0.05, 0), mats["device"], 0.02)
    facade.part("Screen", (3.96, 4.13), (1.46, 1.58), (-0.055, -0.05), mats["frame"])
    side = Facade(far, "-x", LENGTH - WALL)
    side.window((2.78, 4.62), (0.54, 2.24), 2, mats)
    for wall, length in ((facade, LENGTH), (side, DEPTH - WALL)):
        wall.part("Baseboard", (0, length), (FLOOR, FLOOR + 0.14), (-0.04, 0), mats["trim"], 0.006)
        wall.part("Cut edge", (0, length), (WALL_TOP, WALL_TOP + 0.03), (0, WALL), mats["cut"])
    for i in range(6):
        y = 0.12 + 0.13 * i
        side.part("Batten", (y, y + 0.06), (FLOOR + 0.14, WALL_TOP), (-0.045, 0), mats["trim"])


def build_tower(mats):
    box("Tower", TOWER_X, TOWER_Y, (FLOOR, TOWER_TOP), mats["device"], 0.03)
    front = Facade(None, "-x", TOWER_X[0])
    front.part("Controls", (1.28, 1.64), (1.50, 1.76), (-0.015, 0), mats["trim"], 0.01)
    front.part("Display", (1.33, 1.59), (1.55, 1.71), (-0.02, 0), mats["display"])
    front.part("Panel joint", TOWER_Y, (1.32, 1.335), (-0.002, 0.01), mats["trim"])
    front.part("Kick plate", TOWER_Y, (FLOOR, FLOOR + 0.09), (-0.006, 0.03), mats["trim"])


def build_unit(mats):
    x, y, z = FAN_CENTER
    body = box("Outdoor unit", UNIT_X, UNIT_Y, UNIT_Z, mats["device"], 0.035)
    subtract(body, add_cylinder("Cutter", (x, y, z), FAN_RADIUS, 0.40, None))
    # The panel draws the blades and the grille over this dark opening.
    add_cylinder("Opening", (x, y + 0.19, z), FAN_RADIUS + 0.01, 0.02, mats["frame"])
    front = Facade(None, "-y", UNIT_Y[0])
    front.part("Joint", (5.94, 5.952), (UNIT_Z[0] + 0.03, UNIT_Z[1] - 0.03), (-0.002, 0.01), mats["trim"])
    side = Facade(None, "-x", UNIT_X[0])
    for i in range(10):
        bottom = 0.26 + 0.073 * i
        side.part("Vent", (-1.56, -1.28), (bottom, bottom + 0.035), (-0.003, 0), mats["trim"])
    for foot in (5.10, 5.95):
        box("Foot", (foot, foot + 0.10), (UNIT_Y[0] - 0.03, UNIT_Y[1] + 0.03), (0, 0.10), mats["trim"])


def tower_outline():
    """The corners of the tower that the viewer sees at its edge."""
    (left, right), (near, far), (bottom, top) = TOWER_X, TOWER_Y, (FLOOR, TOWER_TOP)
    return [
        (left, far, bottom),
        (left, near, bottom),
        (right, near, bottom),
        (right, near, top),
        (right, far, top),
        (left, far, top),
    ]


def build_scene(moment):
    reset_scene()
    mats = house_materials(moment)
    mats["screed"] = material("Screed", "#2c2c2d", roughness=0.85)
    mats["cut"] = material("Cut", "#6a6a6b", roughness=0.9)
    mats["display"] = light_material("Display", "#8fd8ff")
    water = material("Water pipe", "#5c5c5f", roughness=0.45)
    refrigerant = material("Refrigerant pipe", "#4a6578", roughness=0.45)
    build_house(mats)
    build_tower(mats)
    build_unit(mats)
    for name, corners in PIPES.items():
        mat = refrigerant if name == "refrigerant" else water
        add_tube(name, rounded(corners), PIPE_RADIUS, mat)

    add_surroundings(
        floor_center=(0.5, 0.37), floor_radius=(0.5, 0.37), ambient=moment["ambient"]
    )
    add_lights((4.2, 2.7, 1), moment["daylight"])


if __name__ == "__main__":
    args = parse_args(views=VIEWS, width=2000, height=1600)
    render_moments(build_scene, VIEWS[args.view], args)

    layout = Layout(args)
    x, y, z = FAN_CENTER
    # It stops before the tower, which would otherwise be under the light of the floor.
    heated_x, heated_y = (WALL, 7.15), (WALL, DEPTH - WALL)
    corners = [(heated_x[i], heated_y[j]) for i, j in ((0, 0), (1, 0), (1, 1), (0, 1))]
    layout.write(
        pipeWidth=layout.width_at(2 * PIPE_RADIUS, VIEWS[args.view]),
        devices={name: layout.project(point) for name, point in DEVICES.items()},
        pipes={name: layout.path(rounded(corners)) for name, corners in PIPES.items()},
        tower=layout.path(tower_outline()),
        heatedFloor=layout.path([(*corner, FLOOR) for corner in corners]),
        # The middle of the fan, its rightmost point and its top.
        fan=layout.path([(x, y, z), (x + FAN_RADIUS, y, z), (x, y, z + FAN_RADIUS)]),
    )
