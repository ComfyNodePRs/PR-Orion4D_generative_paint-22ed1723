// GP_EFFECT_META: {"label":"Cross Engraving 1-bit JS","description":"Gravure croisée noir/blanc 1 bit côté navigateur.","params":[{"name":"spacing","label":"Spacing","type":"number","min":2,"max":64,"step":1,"default":8},{"name":"thickness","label":"Thickness","type":"number","min":1,"max":16,"step":1,"default":2},{"name":"contrast","label":"Contrast","type":"number","min":0.1,"max":5,"step":0.1,"default":1.8},{"name":"t1","label":"Threshold 1","type":"number","min":0,"max":1,"step":0.01,"default":0.22},{"name":"t2","label":"Threshold 2","type":"number","min":0,"max":1,"step":0.01,"default":0.42},{"name":"t3","label":"Threshold 3","type":"number","min":0,"max":1,"step":0.01,"default":0.62},{"name":"t4","label":"Threshold 4","type":"number","min":0,"max":1,"step":0.01,"default":0.78},{"name":"preserve_alpha","label":"Preserve alpha","type":"boolean","default":true},{"name":"white_transparent","label":"White becomes transparent","type":"boolean","default":false}]}

function gpCrossClamp(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function gpCrossNumber(params, name, fallback, min, max) {
  return gpCrossClamp(params && params[name] !== undefined ? params[name] : fallback, min, max);
}

function gpCrossBool(params, name, fallback) {
  const value = params && params[name] !== undefined ? params[name] : fallback;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  return !["false", "0", "no", "off", ""].includes(String(value).trim().toLowerCase());
}

module.exports = {
  label: "Cross Engraving 1-bit JS",
  description: "Gravure croisée noir/blanc 1 bit côté navigateur.",
  params: [
    { name: "spacing", label: "Spacing", type: "number", min: 2, max: 64, step: 1, default: 8 },
    { name: "thickness", label: "Thickness", type: "number", min: 1, max: 16, step: 1, default: 2 },
    { name: "contrast", label: "Contrast", type: "number", min: 0.1, max: 5, step: 0.1, default: 1.8 },
    { name: "t1", label: "Threshold 1", type: "number", min: 0, max: 1, step: 0.01, default: 0.22 },
    { name: "t2", label: "Threshold 2", type: "number", min: 0, max: 1, step: 0.01, default: 0.42 },
    { name: "t3", label: "Threshold 3", type: "number", min: 0, max: 1, step: 0.01, default: 0.62 },
    { name: "t4", label: "Threshold 4", type: "number", min: 0, max: 1, step: 0.01, default: 0.78 },
    { name: "preserve_alpha", label: "Preserve alpha", type: "boolean", default: true },
    { name: "white_transparent", label: "White becomes transparent", type: "boolean", default: false }
  ],

  apply({ imageData, params = {} }) {
    const spacing = Math.round(gpCrossNumber(params, "spacing", 8, 2, 64));
    const thickness = Math.round(gpCrossNumber(params, "thickness", 2, 1, 16));
    const contrast = gpCrossNumber(params, "contrast", 1.8, 0.1, 5);

    const t1 = gpCrossNumber(params, "t1", 0.22, 0, 1);
    const t2 = gpCrossNumber(params, "t2", 0.42, 0, 1);
    const t3 = gpCrossNumber(params, "t3", 0.62, 0, 1);
    const t4 = gpCrossNumber(params, "t4", 0.78, 0, 1);

    const preserveAlpha = gpCrossBool(params, "preserve_alpha", true);
    const whiteTransparent = gpCrossBool(params, "white_transparent", false);

    const data = imageData.data;
    const W = imageData.width;
    const H = imageData.height;

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        const originalAlpha = data[i + 3];

        const gray0 = (data[i] * 0.2126 + data[i + 1] * 0.7152 + data[i + 2] * 0.0722) / 255;
        const gray = Math.max(0, Math.min(1, (gray0 - 0.5) * contrast + 0.5));
        const density = 1 - gray;

        const p1 = ((x + y) % spacing) < thickness;
        const p2 = (((x - y) % spacing) + spacing) % spacing < thickness;
        const p3 = (y % spacing) < thickness;
        const p4 = (x % spacing) < thickness;

        const black = (
          (p1 && density > t1) ||
          (p2 && density > t2) ||
          (p3 && density > t3) ||
          (p4 && density > t4)
        );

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
    }

    return imageData;
  }
};
