"""Draws the textures of the weather: clouds, rain and snow.

Every texture repeats without a seam, so the panel can move it forever. It runs in
Blender for its numpy and its WebP writer; there is no scene.
"""

import argparse
import os
import random
import sys

import bpy
import numpy as np

CLOUDS_SIZE = (1024, 384)
DROPS_TILE = 240


def cloud_noise(width, height, seed, stretch, roughness):
    """Noise from 0 to 1 that wraps around, as it is made of whole waves."""
    waves = np.random.default_rng(seed).normal(size=(height, width))
    spectrum = np.fft.fft2(waves)
    vertical = np.fft.fftfreq(height)[:, None] * height
    horizontal = np.fft.fftfreq(width)[None, :] * width
    frequency = np.hypot(vertical, horizontal / stretch)
    frequency[0, 0] = np.inf
    noise = np.fft.ifft2(spectrum / frequency**roughness).real
    ranks = noise.ravel().argsort().argsort().reshape(noise.shape)
    return ranks / ranks.max()


def draw_clouds(path):
    width, height = CLOUDS_SIZE
    shapes = cloud_noise(width, height, seed=4, stretch=1.1, roughness=2.1)
    wisps = cloud_noise(width, height, seed=9, stretch=0.35, roughness=1.7)
    density = np.clip(0.65 * shapes + 0.35 * wisps - 0.38, 0, None) / 0.62
    density = density**1.35
    # Fewer levels compress much better, and at this opacity they do not show.
    alpha = np.round(density / density.max() * 96) / 96

    pixels = np.ones((height, width, 4), dtype=np.float32)
    pixels[..., 3] = alpha
    image = bpy.data.images.new("Clouds", width, height, alpha=True)
    image.alpha_mode = "CHANNEL_PACKED"
    image.pixels.foreach_set(pixels.ravel())
    image.filepath_raw = path
    image.file_format = "WEBP"
    image.save(filepath=path, quality=80)


def wrapped(y, length):
    """Where to draw something so that it continues on the other side of the tile."""
    return [y, y - DROPS_TILE] if y + length > DROPS_TILE else [y]


def draw_rain(path):
    pick = random.Random(7)
    lines = []
    for _ in range(26):
        x, y = pick.randrange(DROPS_TILE), pick.randrange(DROPS_TILE)
        length, opacity = pick.randrange(14, 34), pick.choice((0.25, 0.4, 0.6))
        for top in wrapped(y, length):
            lines.append(f'<path d="M{x} {top}v{length}" opacity="{opacity}"/>')
    write_tile(path, 'stroke="#d5e2f0" stroke-width="1"', lines)


def draw_snow(path):
    pick = random.Random(11)
    flakes = []
    for _ in range(30):
        radius = pick.choice((0.9, 1.3, 1.9))
        x, y = pick.randrange(4, DROPS_TILE - 4), pick.randrange(4, DROPS_TILE - 4)
        flakes.append(f'<circle cx="{x}" cy="{y}" r="{radius}" opacity="{0.35 + radius / 4:.2f}"/>')
    write_tile(path, 'fill="#fff"', flakes)


def write_tile(path, style, shapes):
    size = DROPS_TILE
    with open(path, "w") as file:
        file.write(
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" {style}>'
            + "".join(shapes)
            + "</svg>\n"
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True, help="the folder to write to")
    folder = os.path.abspath(parser.parse_args(sys.argv[sys.argv.index("--") + 1 :]).out)
    draw_clouds(os.path.join(folder, "clouds.webp"))
    draw_rain(os.path.join(folder, "rain.svg"))
    draw_snow(os.path.join(folder, "snow.svg"))
