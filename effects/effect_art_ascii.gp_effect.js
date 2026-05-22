// GP_EFFECT_META: {"label":"ASCII Art JS","description":"Converts the active layer into typographic ASCII characters using canvas ImageData.","params":[{"name":"block_size","label":"Block size","type":"number","min":4,"max":64,"step":1,"default":10},{"name":"use_color","label":"Use color 1=yes 0=no","type":"number","min":0,"max":1,"step":1,"default":1},{"name":"font_scale","label":"Font scale","type":"number","min":0.5,"max":1.5,"step":0.05,"default":1},{"name":"density","label":"Opacity density","type":"number","min":0.1,"max":1,"step":0.05,"default":1}]}

const GPAsciiEffect = {
  label: "ASCII Art JS",
  description: "Converts the active layer into typographic ASCII characters using canvas ImageData.",
  params: [
    { name: "block_size", label: "Block size", type: "number", min: 4, max: 64, step: 1, default: 10 },
    { name: "use_color", label: "Use color 1=yes 0=no", type: "number", min: 0, max: 1, step: 1, default: 1 },
    { name: "font_scale", label: "Font scale", type: "number", min: 0.5, max: 1.5, step: 0.05, default: 1 },
    { name: "density", label: "Opacity density", type: "number", min: 0.1, max: 1, step: 0.05, default: 1 }
  ],

  apply({ imageData, params = {} }) {
    const width = imageData.width;
    const height = imageData.height;
    const src = imageData.data;

    const blockSize = Math.max(1, Math.round(Number(params.block_size ?? 10)));
    const useColor = Number(params.use_color ?? 1) >= 0.5;
    const fontScale = Math.max(0.1, Number(params.font_scale ?? 1));
    const density = Math.max(0, Math.min(1, Number(params.density ?? 1)));

    // Dark to light, like the Python version.
    const chars = ["@", "#", "S", "%", "?", "*", "+", ";", ":", ",", "."];

    const makeCanvas = (w, h) => {
      if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, h);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    };

    const out = makeCanvas(width, height);
    const ctx = out.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, width, height);
    ctx.textBaseline = "top";
    ctx.textAlign = "left";
    ctx.font = `${Math.max(1, Math.round(blockSize * fontScale))}px monospace`;

    for (let y = 0; y < height; y += blockSize) {
      for (let x = 0; x < width; x += blockSize) {
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let aSum = 0;
        let count = 0;

        const yEnd = Math.min(height, y + blockSize);
        const xEnd = Math.min(width, x + blockSize);

        // Average only visible pixels inside the block.
        for (let yy = y; yy < yEnd; yy++) {
          for (let xx = x; xx < xEnd; xx++) {
            const i = (yy * width + xx) * 4;
            const a = src[i + 3];
            if (a <= 0) continue;
            rSum += src[i];
            gSum += src[i + 1];
            bSum += src[i + 2];
            aSum += a;
            count++;
          }
        }

        if (!count) continue;

        const r = Math.round(rSum / count);
        const g = Math.round(gSum / count);
        const b = Math.round(bSum / count);
        const a = Math.round((aSum / count) * density);
        const luminance = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255;
        const charIndex = Math.max(0, Math.min(chars.length - 1, Math.round(luminance * (chars.length - 1))));
        const char = chars[charIndex];

        ctx.fillStyle = useColor ? `rgba(${r}, ${g}, ${b}, ${a / 255})` : `rgba(255, 255, 255, ${a / 255})`;
        ctx.fillText(char, x, y);
      }
    }

    return ctx.getImageData(0, 0, width, height);
  }
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = GPAsciiEffect;
}
if (typeof globalThis !== "undefined") {
  globalThis.GPAsciiEffect = GPAsciiEffect;
}
