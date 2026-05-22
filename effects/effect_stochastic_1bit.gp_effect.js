// GP_EFFECT_META: {"label":"Stochastic 1-bit Dither JS","description":"Browser-side stochastic black/white dither based on luminance, with reproducible seed.","params":[{"name":"contrast","label":"Contrast","type":"number","min":0.1,"max":5,"step":0.1,"default":1.6},{"name":"gamma","label":"Gamma","type":"number","min":0.1,"max":3,"step":0.05,"default":0.9},{"name":"dot_strength","label":"Dot strength","type":"number","min":0,"max":3,"step":0.05,"default":1},{"name":"seed","label":"Seed (-1 = random)","type":"number","min":-1,"max":4294967295,"step":1,"default":-1},{"name":"preserve_alpha","label":"Preserve alpha","type":"boolean","default":true},{"name":"white_transparent","label":"White becomes transparent","type":"boolean","default":false}]}

function gpDitherClamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function gpDitherNumber(params, name, fallback, min, max) {
  return gpDitherClamp(params && params[name] !== undefined ? params[name] : fallback, min, max);
}

function gpDitherBool(params, name, fallback) {
  const value = params && params[name] !== undefined ? params[name] : fallback;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  return !["false", "0", "no", "off", ""].includes(String(value).trim().toLowerCase());
}

// Deterministic, compact PRNG for reproducible browser-side stochastic dither.
function gpMulberry32(seed) {
  let t = seed >>> 0;
  return function random() {
    t += 0x6D2B79F5;
    let x = t;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

module.exports = {
  label: "Stochastic 1-bit Dither JS",
  description: "Browser-side stochastic black/white dither based on luminance, with reproducible seed.",
  params: [
    { name: "contrast", label: "Contrast", type: "number", min: 0.1, max: 5, step: 0.1, default: 1.6 },
    { name: "gamma", label: "Gamma", type: "number", min: 0.1, max: 3, step: 0.05, default: 0.9 },
    { name: "dot_strength", label: "Dot strength", type: "number", min: 0, max: 3, step: 0.05, default: 1 },
    { name: "seed", label: "Seed (-1 = random)", type: "number", min: -1, max: 4294967295, step: 1, default: -1 },
    { name: "preserve_alpha", label: "Preserve alpha", type: "boolean", default: true },
    { name: "white_transparent", label: "White becomes transparent", type: "boolean", default: false }
  ],

  apply({ imageData, params = {} }) {
    const contrast = gpDitherNumber(params, "contrast", 1.6, 0.1, 5);
    const gamma = gpDitherNumber(params, "gamma", 0.9, 0.1, 3);
    const dotStrength = gpDitherNumber(params, "dot_strength", 1, 0, 3);

    let seed = Math.floor(gpDitherNumber(params, "seed", -1, -1, 4294967295));
    if (seed < 0) seed = Date.now() >>> 0;

    const preserveAlpha = gpDitherBool(params, "preserve_alpha", true);
    const whiteTransparent = gpDitherBool(params, "white_transparent", false);
    const random = gpMulberry32(seed);

    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const originalAlpha = data[i + 3];

      const luminance =
        (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) / 255;

      let gray = Math.max(0, Math.min(1, (luminance - 0.5) * contrast + 0.5));
      gray = Math.pow(gray, gamma);

      const density = Math.max(0, Math.min(1, (1 - gray) * dotStrength));
      const black = random() < density;

      const v = black ? 0 : 255;
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;

      if (whiteTransparent) {
        data[i + 3] = black ? (preserveAlpha ? originalAlpha : 255) : 0;
      } else {
        data[i + 3] = preserveAlpha ? originalAlpha : 255;
      }
    }

    return imageData;
  }
};
