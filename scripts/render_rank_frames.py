#!/usr/bin/env python3
"""Render NetWise retro-arcade rank frames as transparent PNGs, 60-frame 30fps APNGs, and GIF previews.

Dependencies:
  pip install pillow numpy
Optional (for accurate color-palette GIF quantization):
  ffmpeg in PATH

Usage:
  python3 scripts/render_rank_frames.py --out dist/rank-frames
"""
from __future__ import annotations

import argparse
import math
import os
import shutil
import subprocess
from dataclasses import dataclass
from typing import List, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFont

FRAMES = 60
FPS = 30
PANEL_BG = (20, 16, 46, 255)  # #14102e
DARK_OUTLINE = (12, 8, 24, 255)  # #0c0818


@dataclass(frozen=True)
class RankPalette:
    name: str
    plate: str
    width: int
    height: int
    box_size: int
    notch_ratio: float
    dark: Tuple[int, int, int]
    mid: Tuple[int, int, int]
    light: Tuple[int, int, int]
    glow: Tuple[int, int, int]
    gem: Tuple[int, int, int]
    gem_hi: Tuple[int, int, int]


PALETTES = {
    "gold": RankPalette(
        name="v3-rank1-gold",
        plate="1ST",
        width=480,
        height=340,
        box_size=216,
        notch_ratio=0.08,
        dark=(120, 70, 10),
        mid=(232, 170, 30),
        light=(255, 236, 140),
        glow=(255, 205, 70),
        gem=(255, 70, 110),
        gem_hi=(255, 158, 180),
    ),
    "silver": RankPalette(
        name="v3-rank2-silver",
        plate="2ND",
        width=288,
        height=288,
        box_size=196,
        notch_ratio=0.22,
        dark=(70, 82, 106),
        mid=(178, 194, 216),
        light=(238, 247, 255),
        glow=(160, 205, 255),
        gem=(70, 170, 255),
        gem_hi=(184, 228, 255),
    ),
    "bronze": RankPalette(
        name="v3-rank3-bronze",
        plate="3RD",
        width=224,
        height=240,
        box_size=168,
        notch_ratio=0.05,
        dark=(84, 42, 16),
        mid=(192, 112, 52),
        light=(244, 176, 104),
        glow=(255, 140, 60),
        gem=(60, 225, 140),
        gem_hi=(168, 255, 210),
    ),
    "elite": RankPalette(
        name="v2-rank4-elite",
        plate="TOP 10",
        width=256,
        height=256,
        box_size=176,
        notch_ratio=0.08,
        dark=(44, 30, 110),
        mid=(108, 75, 240),
        light=(190, 172, 255),
        glow=(155, 130, 255),
        gem=(79, 216, 240),
        gem_hi=(196, 246, 255),
    ),
}


def chamfer_poly(x0: int, y0: int, size: int, notch_ratio: float) -> List[Tuple[int, int]]:
    r = max(2, int(round(size * notch_ratio)))
    x1, y1 = x0 + size, y0 + size
    return [
        (x0 + r, y0),
        (x1 - r, y0),
        (x1, y0 + r),
        (x1, y1 - r),
        (x1 - r, y1),
        (x0 + r, y1),
        (x0, y1 - r),
        (x0, y0 + r),
    ]


def draw_diamond_gem(draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, p: RankPalette, pulse: float) -> None:
    pts = [(cx, cy - r), (cx + r, cy), (cx, cy + r), (cx - r, cy)]
    draw.polygon(pts, fill=DARK_OUTLINE)
    inner_r = max(2, r - 2)
    hi_col = tuple(min(255, int(c * (0.9 + 0.25 * pulse))) for c in p.gem_hi) + (255,)
    gem_col = p.gem + (255,)
    draw.polygon([(cx, cy - inner_r), (cx + inner_r, cy), (cx, cy), (cx - inner_r, cy)], fill=hi_col)
    draw.polygon([(cx, cy), (cx + inner_r, cy), (cx, cy + inner_r), (cx - inner_r, cy)], fill=gem_col)


def draw_crown(draw: ImageDraw.ImageDraw, cx: int, top_y: int, s: int, p: RankPalette) -> None:
    w = int(s * 0.44)
    h = int(s * 0.24)
    x0 = cx - w // 2
    pts = [
        (x0 + int(w * 0.06), top_y + h),
        (x0, top_y + int(h * 0.34)),
        (x0 + int(w * 0.22), top_y + int(h * 0.58)),
        (x0 + int(w * 0.32), top_y + int(h * 0.16)),
        (x0 + int(w * 0.44), top_y + int(h * 0.52)),
        (cx, top_y),
        (x0 + int(w * 0.56), top_y + int(h * 0.52)),
        (x0 + int(w * 0.68), top_y + int(h * 0.16)),
        (x0 + int(w * 0.78), top_y + int(h * 0.58)),
        (x0 + w, top_y + int(h * 0.34)),
        (x0 + int(w * 0.94), top_y + h),
    ]
    draw.polygon(pts, fill=p.mid + (255,), outline=DARK_OUTLINE)
    draw.rectangle([x0 + int(w * 0.08), top_y + h - 8, x0 + int(w * 0.92), top_y + h], fill=p.dark + (255,), outline=DARK_OUTLINE)


def draw_wings(draw: ImageDraw.ImageDraw, cx: int, cy: int, s: int, p: RankPalette, angle_deg: float) -> None:
    rad = math.radians(angle_deg)
    for side in (-1, 1):
        edge_x = cx + side * (s // 2 - 6)
        for idx, scale in enumerate((1.0, 0.86, 0.7)):
            fy = cy - int(s * 0.14) + idx * int(s * 0.12)
            length = int(s * 0.42 * scale)
            dx = side * int(math.cos(rad) * length)
            dy = -int(math.sin(rad) * length * 0.5) - int(s * 0.06)
            pts = [
                (edge_x, fy),
                (edge_x + dx, fy + dy),
                (edge_x + int(dx * 0.85), fy + dy + int(s * 0.11)),
                (edge_x, fy + int(s * 0.1)),
            ]
            draw.polygon(pts, fill=p.mid + (255,), outline=DARK_OUTLINE)
            draw.line([pts[0], pts[1]], fill=p.light + (255,), width=2)


def render_frame(key: str, frame_idx: int, with_sample_avatar: bool = False) -> Image.Image:
    p = PALETTES[key]
    phase = (frame_idx / FRAMES) * math.tau
    img = Image.new("RGBA", (p.width, p.height), PANEL_BG if with_sample_avatar else (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    cx = p.width // 2
    cy = p.height // 2 + (10 if key == "gold" else 0)
    s = p.box_size
    x0, y0 = cx - s // 2, cy - s // 2

    if key == "gold":
        draw_wings(draw, cx, cy, s, p, 8.0 * math.sin(phase))
    elif key == "silver":
        # 5 ice crystals
        c_col = (184, 228, 255, 255)
        draw.polygon([(cx, y0 - 26), (cx + 14, y0), (cx - 14, y0)], fill=c_col, outline=DARK_OUTLINE)
        draw.polygon([(x0 - 24, cy), (x0, cy - 12), (x0, cy + 12)], fill=c_col, outline=DARK_OUTLINE)
        draw.polygon([(x0 + s + 24, cy), (x0 + s, cy - 12), (x0 + s, cy + 12)], fill=c_col, outline=DARK_OUTLINE)
    elif key == "bronze":
        flick = int(4 * math.sin(phase * 2))
        for fx in (x0 + 26, x0 + s - 26):
            draw.polygon([(fx, y0 - 30 - flick), (fx + 14, y0 + 2), (fx - 14, y0 + 2)], fill=(255, 130, 38, 255), outline=DARK_OUTLINE)
            draw.polygon([(fx, y0 - 18 - flick), (fx + 7, y0 + 2), (fx - 7, y0 + 2)], fill=(255, 232, 130, 255))

    outer_poly = chamfer_poly(x0, y0, s, p.notch_ratio)
    draw.polygon(outer_poly, fill=DARK_OUTLINE)
    bevel_poly = chamfer_poly(x0 + 4, y0 + 4, s - 8, p.notch_ratio)
    draw.polygon(bevel_poly, fill=p.mid + (255,), outline=p.light + (255,))

    # Pixel checker + rotating metallic sweep approximation using numpy
    arr = np.array(img, dtype=np.uint8)
    yy, xx = np.mgrid[0:p.height, 0:p.width]
    band_mask = (
        (xx >= x0 + 5) & (xx <= x0 + s - 5) & (yy >= y0 + 5) & (yy <= y0 + s - 5)
        & ~((xx >= x0 + int(s * 0.14)) & (xx <= x0 + int(s * 0.86)) & (yy >= y0 + int(s * 0.14)) & (yy <= y0 + int(s * 0.86)))
    )
    checker = (((xx // 4) + (yy // 4)) % 2) == 0
    sweep = np.sin(np.arctan2(yy - cy, xx - cx) - phase) > 0.72
    arr[band_mask & checker, :3] = np.clip(arr[band_mask & checker, :3].astype(np.int16) - 14, 0, 255).astype(np.uint8)
    arr[band_mask & sweep, :3] = np.clip(arr[band_mask & sweep, :3].astype(np.int16) + 46, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, mode="RGBA")
    draw = ImageDraw.Draw(img)

    # Inner cutout (transparent window or sample BD avatar)
    av_margin = int(s * 0.14)
    av_poly = chamfer_poly(x0 + av_margin, y0 + av_margin, s - 2 * av_margin, p.notch_ratio)
    draw.polygon(av_poly, fill=DARK_OUTLINE)
    inner_poly = chamfer_poly(x0 + av_margin + 4, y0 + av_margin + 4, s - 2 * av_margin - 8, p.notch_ratio)
    if with_sample_avatar:
        draw.polygon(inner_poly, fill=(24, 18, 56, 255))
        font = ImageFont.load_default()
        draw.text((cx - 12, cy - 6), "BD", fill=p.light + (255,), font=font)
    else:
        # Punch transparent alpha inside avatar window
        mask = Image.new("L", (p.width, p.height), 255)
        ImageDraw.Draw(mask).polygon(inner_poly, fill=0)
        alpha = img.getchannel("A")
        img.putalpha(Image.fromarray(np.minimum(np.array(alpha), np.array(mask)), mode="L"))
        draw = ImageDraw.Draw(img)

    # Corner gems
    gem_off = int(s * (0.11 if key == "silver" else 0.05))
    pulse = 0.5 + 0.5 * math.sin(phase)
    for gx, gy in (
        (x0 + gem_off, y0 + gem_off),
        (x0 + s - gem_off, y0 + gem_off),
        (x0 + gem_off, y0 + s - gem_off),
        (x0 + s - gem_off, y0 + s - gem_off),
    ):
        draw_diamond_gem(draw, gx, gy, 10, p, pulse)

    if key == "gold":
        draw_crown(draw, cx, y0 - int(s * 0.2), s, p)

    # Bottom plate
    pw = max(68, int(s * 0.48))
    ph = 24
    px0, py0 = cx - pw // 2, y0 + s - 12
    draw.rectangle([px0, py0, px0 + pw, py0 + ph], fill=DARK_OUTLINE, outline=p.mid + (255,), width=2)
    font = ImageFont.load_default()
    draw.text((cx - len(p.plate) * 3, py0 + 6), p.plate, fill=p.light + (255,), font=font)

    # Particles
    for idx in range(4):
        prog = ((frame_idx / FRAMES) + idx * 0.25) % 1.0
        px = x0 + int(s * (0.15 + 0.22 * idx))
        py = y0 + int(prog * s) if key == "silver" else y0 + s - int(prog * s)
        draw.rectangle([px, py, px + 3, py + 3], fill=p.light + (220,))

    return img


def export_all(out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    ffmpeg = shutil.which("ffmpeg")

    for key, pal in PALETTES.items():
        # Static transparent PNG
        static_img = render_frame(key, 0, with_sample_avatar=False)
        static_path = os.path.join(out_dir, f"{pal.name}.png")
        static_img.save(static_path)

        # Animated 60-frame 30fps APNG (transparent)
        frames = [render_frame(key, i, with_sample_avatar=False) for i in range(FRAMES)]
        apng_path = os.path.join(out_dir, f"{pal.name}.apng.png")
        frames[0].save(
            apng_path,
            save_all=True,
            append_images=frames[1:],
            duration=int(1000 / FPS),
            loop=0,
            disposal=2,
        )

        # Preview GIF on #14102e panel with sample "BD" avatar
        preview_frames = [render_frame(key, i, with_sample_avatar=True) for i in range(FRAMES)]
        gif_path = os.path.join(out_dir, f"{pal.name}-preview.gif")
        if ffmpeg:
            temp_apng = os.path.join(out_dir, f".{pal.name}-tmp.png")
            preview_frames[0].save(
                temp_apng,
                save_all=True,
                append_images=preview_frames[1:],
                duration=int(1000 / FPS),
                loop=0,
            )
            subprocess.run(
                [
                    ffmpeg,
                    "-y",
                    "-i",
                    temp_apng,
                    "-vf",
                    "split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=bayer",
                    gif_path,
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            os.remove(temp_apng)
        else:
            preview_frames[0].save(
                gif_path,
                save_all=True,
                append_images=preview_frames[1:],
                duration=int(1000 / FPS),
                loop=0,
                disposal=2,
            )

        print(f"Exported {pal.name}: {static_path}, {apng_path}, {gif_path}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Render NetWise rank frames.")
    parser.add_argument("--out", default="dist/rank-frames", help="Output directory")
    args = parser.parse_args()
    export_all(args.out)
