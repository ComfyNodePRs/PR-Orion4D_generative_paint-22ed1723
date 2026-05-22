from PIL import Image
import numpy as np

EFFECT = {
    "label": "Cross Engraving 1-bit",
    "description": "Gravure croisée noir/blanc 1 bit avec densité pilotée par la luminance.",
    "params": [
        {"name": "spacing", "label": "Spacing", "type": "number", "min": 2, "max": 64, "step": 1, "default": 8},
        {"name": "thickness", "label": "Thickness", "type": "number", "min": 1, "max": 16, "step": 1, "default": 2},
        {"name": "contrast", "label": "Contrast", "type": "number", "min": 0.1, "max": 5.0, "step": 0.1, "default": 1.8},
        {"name": "t1", "label": "Threshold 1", "type": "number", "min": 0.0, "max": 1.0, "step": 0.01, "default": 0.22},
        {"name": "t2", "label": "Threshold 2", "type": "number", "min": 0.0, "max": 1.0, "step": 0.01, "default": 0.42},
        {"name": "t3", "label": "Threshold 3", "type": "number", "min": 0.0, "max": 1.0, "step": 0.01, "default": 0.62},
        {"name": "t4", "label": "Threshold 4", "type": "number", "min": 0.0, "max": 1.0, "step": 0.01, "default": 0.78},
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
    rgba = image.convert("RGBA")
    arr = np.asarray(rgba, dtype=np.uint8)
    alpha = arr[:, :, 3]

    gray = np.asarray(rgba.convert("L"), dtype=np.float32) / 255.0
    H, W = gray.shape

    spacing = _int_param(params, "spacing", 8, 2, 64)
    thickness = _int_param(params, "thickness", 2, 1, 16)
    contrast = _float_param(params, "contrast", 1.8, 0.1, 5.0)

    t1 = _float_param(params, "t1", 0.22, 0.0, 1.0)
    t2 = _float_param(params, "t2", 0.42, 0.0, 1.0)
    t3 = _float_param(params, "t3", 0.62, 0.0, 1.0)
    t4 = _float_param(params, "t4", 0.78, 0.0, 1.0)

    preserve_alpha = _bool_param(params, "preserve_alpha", True)
    white_transparent = _bool_param(params, "white_transparent", False)

    gray = np.clip((gray - 0.5) * contrast + 0.5, 0.0, 1.0)
    density = 1.0 - gray

    yy, xx = np.indices((H, W))
    p1 = ((xx + yy) % spacing) < thickness
    p2 = ((xx - yy) % spacing) < thickness
    p3 = (yy % spacing) < thickness
    p4 = (xx % spacing) < thickness

    mask = (
        (p1 & (density > t1)) |
        (p2 & (density > t2)) |
        (p3 & (density > t3)) |
        (p4 & (density > t4))
    )

    value = np.where(mask, 0, 255).astype(np.uint8)
    rgb = np.repeat(value[:, :, None], 3, axis=2)

    if white_transparent:
        if preserve_alpha:
            out_alpha = np.where(mask, alpha, 0).astype(np.uint8)
        else:
            out_alpha = np.where(mask, 255, 0).astype(np.uint8)
    else:
        if preserve_alpha:
            out_alpha = alpha.copy()
        else:
            out_alpha = np.full_like(alpha, 255, dtype=np.uint8)

    out = np.dstack([rgb, out_alpha]).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


apply_effect = apply
