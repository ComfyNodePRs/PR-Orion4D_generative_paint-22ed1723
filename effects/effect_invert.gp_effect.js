// GP_EFFECT_META: {"label":"Invert colors","description":"Inverts RGB values while preserving alpha.","params":[{"name":"strength","label":"Strength","type":"number","min":0,"max":1,"step":0.05,"default":1}]}
module.exports = {
  label: "Invert colors",
  params: [
    { name: "strength", label: "Strength", type: "number", min: 0, max: 1, step: 0.05, default: 1 }
  ],
  apply({ imageData, params }) {
    const strength = Math.max(0, Math.min(1, Number(params.strength ?? 1)));
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (!a) continue;
      data[i] = Math.round(data[i] * (1 - strength) + (255 - data[i]) * strength);
      data[i + 1] = Math.round(data[i + 1] * (1 - strength) + (255 - data[i + 1]) * strength);
      data[i + 2] = Math.round(data[i + 2] * (1 - strength) + (255 - data[i + 2]) * strength);
    }
    return imageData;
  }
};
