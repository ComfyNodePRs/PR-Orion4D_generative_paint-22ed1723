// GP_EFFECT_META: {"label":"CSS Filter — Saturation / Hue","description":"Adjust saturation and hue rotation.","params":[{"name":"saturate","label":"Saturation %","type":"number","min":0,"max":500,"step":1,"default":180},{"name":"hue_rotate","label":"Hue rotate °","type":"number","min":-360,"max":360,"step":1,"default":0},{"name":"strength","label":"Strength","type":"number","min":0,"max":1,"step":0.05,"default":1}]}

const GPCssSaturateHueEffect = {
  label: "CSS Filter — Saturation / Hue",
  description: "Adjust saturation and hue rotation.",
  params: [
  {
    "name": "saturate",
    "label": "Saturation %",
    "type": "number",
    "min": 0,
    "max": 500,
    "step": 1,
    "default": 180
  },
  {
    "name": "hue_rotate",
    "label": "Hue rotate °",
    "type": "number",
    "min": -360,
    "max": 360,
    "step": 1,
    "default": 0
  },
  {
    "name": "strength",
    "label": "Strength",
    "type": "number",
    "min": 0,
    "max": 1,
    "step": 0.05,
    "default": 1
  }
],

  apply({ canvas, width, height, params = {} }) {
function gpCssClamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function gpCssNumber(params, name, fallback, min, max) {
  return gpCssClamp(params && params[name] !== undefined ? params[name] : fallback, min, max);
}

function gpCssCanvas(width, height) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(width || 1));
  c.height = Math.max(1, Math.round(height || 1));
  return c;
}

function gpCssApplyFilter(canvas, width, height, filter, strength) {
  const s = gpCssClamp(strength === undefined ? 1 : strength, 0, 1);
  const filtered = gpCssCanvas(width, height);
  const fctx = filtered.getContext("2d", { willReadFrequently: true });
  fctx.clearRect(0, 0, filtered.width, filtered.height);
  fctx.filter = filter && String(filter).trim() ? String(filter).trim() : "none";
  fctx.drawImage(canvas, 0, 0, filtered.width, filtered.height);
  fctx.filter = "none";

  if (s >= 0.999) return filtered;
  if (s <= 0.001) {
    const original = gpCssCanvas(width, height);
    original.getContext("2d", { willReadFrequently: true }).drawImage(canvas, 0, 0, original.width, original.height);
    return original;
  }

  const out = gpCssCanvas(width, height);
  const octx = out.getContext("2d", { willReadFrequently: true });
  octx.clearRect(0, 0, out.width, out.height);
  octx.drawImage(canvas, 0, 0, out.width, out.height);
  octx.globalAlpha = s;
  octx.drawImage(filtered, 0, 0, out.width, out.height);
  octx.globalAlpha = 1;
  return out;
}

    const saturate = gpCssNumber(params, "saturate", 180, 0, 500);
    const hueRotate = gpCssNumber(params, "hue_rotate", 0, -360, 360);
    const strength = gpCssNumber(params, "strength", 1, 0, 1);
    const filter = `saturate(${saturate}%) hue-rotate(${hueRotate}deg)`;

    return gpCssApplyFilter(canvas, width, height, filter, strength);
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = GPCssSaturateHueEffect;
}
if (typeof globalThis !== "undefined") {
  globalThis.GPCssSaturateHueEffect = GPCssSaturateHueEffect;
}
