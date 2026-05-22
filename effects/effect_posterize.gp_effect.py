from PIL import Image

EFFECT = {
    "label": "Posterize",
    "description": "Reduces the number of color levels on the active layer.",
    "params": [
        {"name": "levels", "label": "Levels", "type": "number", "min": 2, "max": 32, "step": 1, "default": 6}
    ],
}


def apply(image: Image.Image, params: dict) -> Image.Image:
    levels = int(params.get("levels", 6) or 6)
    levels = max(2, min(32, levels))
    rgba = image.convert("RGBA")
    step = 255 / (levels - 1)
    pixels = rgba.load()
    width, height = rgba.size
    for y in range(height):
        for x in range(width):
            r, g, b, a = pixels[x, y]
            if a == 0:
                continue
            pixels[x, y] = (
                round(round(r / step) * step),
                round(round(g / step) * step),
                round(round(b / step) * step),
                a,
            )
    return rgba
