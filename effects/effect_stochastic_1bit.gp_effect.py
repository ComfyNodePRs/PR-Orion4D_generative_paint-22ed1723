from PIL import Image
import numpy as np
import time

EFFECT = {
    "label": "Stochastic 1-bit Dither",
    "description": "Trame stochastique noir/blanc basée sur la luminosité, avec seed reproductible.",
    "params": [
        {"name": "contrast", "label": "Contrast", "type": "number", "min": 0.1, "max": 5.0, "step": 0.1, "default": 1.6},
        {"name": "gamma", "label": "Gamma", "type": "number", "min": 0.1, "max": 3.0, "step": 0.05, "default": 0.9},
        {"name": "dot_strength", "label": "Dot strength", "type": "number", "min": 0.0, "max": 3.0, "step": 0.05, "default": 1.0},
        {"name": "seed", "label": "Seed (-1 = random)", "type": "number", "min": -1, "max": 4294967295, "step": 1, "default": -1},
        {"name": "preserve_alpha", "label": "Preserve alpha", "type": "boolean", "default": True},
        {"name": "white_transparent", "label": "White becomes transparent", "type": "boolean", "default": False}
    ],
}


def _float_param(params: dict, name: str, default: float, min_value: float, max_value: float) -> float:
    try:
        value = float(params.get(name, default))
    except Exception:
        value = default
    return max(min_value, min(max_value, value))


def _int_param(params: dict, name: str, default: int, min_value: int, max_value: int) -> int:
    try:
        value = int(float(params.get(name, default)))
    except Exception:
        value = default
    return max(min_value, min(max_value, value))


def _bool_param(params: dict, name: str, default: bool) -> bool:
    value = params.get(name, default)
    if isinstance(value, bool):
        return value
    if isinstance(value, (int, float)):
        return value != 0
    return str(value).strip().lower() not in {"0", "false", "no", "off", ""}


def apply(image: Image.Image, params: dict) -> Image.Image:
    contrast = _float_param(params, "contrast", 1.6, 0.1, 5.0)
    gamma = _float_param(params, "gamma", 0.9, 0.1, 3.0)
    dot_strength = _float_param(params, "dot_strength", 1.0, 0.0, 3.0)

    seed = _int_param(params, "seed", -1, -1, 4294967295)
    if seed < 0:
        seed = int(time.time() * 1000) % 4294967295

    preserve_alpha = _bool_param(params, "preserve_alpha", True)
    white_transparent = _bool_param(params, "white_transparent", False)

    rgba = image.convert("RGBA")
    arr = np.asarray(rgba, dtype=np.uint8)
    alpha = arr[:, :, 3]

    gray = np.asarray(rgba.convert("L"), dtype=np.float32) / 255.0
    gray = np.clip((gray - 0.5) * contrast + 0.5, 0.0, 1.0)
    gray = np.power(gray, gamma)

    density = np.clip((1.0 - gray) * dot_strength, 0.0, 1.0)

    rng = np.random.default_rng(seed)
    noise = rng.random(gray.shape, dtype=np.float32)

    black_mask = noise < density

    # IMPORTANT:
    # np.where(black_mask[:, :, None], 0, 255) creates only ONE RGB-like channel.
    # PIL RGBA needs 4 channels, so we explicitly build R, G, B, A.
    value = np.where(black_mask, 0, 255).astype(np.uint8)
    rgb = np.repeat(value[:, :, None], 3, axis=2)

    if white_transparent:
        if preserve_alpha:
            out_alpha = np.where(black_mask, alpha, 0).astype(np.uint8)
        else:
            out_alpha = np.where(black_mask, 255, 0).astype(np.uint8)
    else:
        if preserve_alpha:
            out_alpha = alpha.copy()
        else:
            out_alpha = np.full_like(alpha, 255, dtype=np.uint8)

    out = np.dstack([rgb, out_alpha]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


apply_effect = apply
