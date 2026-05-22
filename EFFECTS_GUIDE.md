# Generative Paint effect scripts

Generative Paint V3.3 can load external JavaScript and Python effect scripts from the custom node root or from the optional `effects/` folder.

Accepted filenames:

- `effect_*.js`
- `effect_*.py`
- `*.gp_effect.js`
- `*.gp_effect.py`
- `*.gp-effect.js`
- `*.gp-effect.py`

## JavaScript effect format

```js
// GP_EFFECT_META: {"label":"Invert colors","params":[{"name":"strength","label":"Strength","type":"number","min":0,"max":1,"step":0.05,"default":1}]}
module.exports = {
  label: "Invert colors",
  params: [
    { name: "strength", label: "Strength", type: "number", min: 0, max: 1, step: 0.05, default: 1 }
  ],
  apply({ imageData, params }) {
    const strength = Number(params.strength ?? 1);
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      if (!data[i + 3]) continue;
      data[i] = 255 - data[i];
      data[i + 1] = 255 - data[i + 1];
      data[i + 2] = 255 - data[i + 2];
    }
    return imageData;
  }
};
```

The `apply()` function may return an `ImageData`, return a canvas, mutate the provided canvas/context, or return nothing after editing `imageData`.

## Python effect format

```py
from PIL import Image

EFFECT = {
    "label": "Posterize",
    "params": [
        {"name": "levels", "label": "Levels", "type": "number", "min": 2, "max": 32, "step": 1, "default": 6}
    ],
}


def apply(image: Image.Image, params: dict) -> Image.Image:
    return image.convert("RGBA")
```

Python effects must expose `apply(image, params)` or `apply_effect(image, params)`. They receive a PIL RGBA image cropped to the active layer content or current selection, then return a PIL image, a NumPy array, or `None`.

## Notes

- Effects are applied to the active layer.
- Existing selections are respected.
- If the active layer has transparency lock enabled, the original alpha channel is preserved after the effect.
- Python scripts run locally inside the ComfyUI Python process, so use scripts you trust.
