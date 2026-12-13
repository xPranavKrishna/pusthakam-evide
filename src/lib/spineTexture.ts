import { CanvasTexture, SRGBColorSpace } from "three";

const PX_PER_M = 3000; // texture sharpness
const graphemes = (s: string) => [...new Intl.Segmenter("ml", { granularity: "grapheme" }).segment(s)].map((x) => x.segment);

// Title drawn sideways (reads top to bottom). The browser draws the text, so Malayalam letters join correctly.
export function spineTexture(title: string, wM: number, hM: number, color: string, family: string): CanvasTexture {
  const W = Math.max(24, Math.round(wM * PX_PER_M)), H = Math.round(hM * PX_PER_M);
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = color; g.textBaseline = "middle"; g.textAlign = "left";
  const maxLen = H * 0.88;
  let size = W * 0.55;
  const font = () => { g.font = `600 ${size}px ${family}`; };
  font();
  while (g.measureText(title).width > maxLen && size > W * 0.36) { size -= 1; font(); }
  let parts = graphemes(title);
  if (g.measureText(title).width > maxLen) {
    while (parts.length > 1 && g.measureText(parts.join("") + "…").width > maxLen) parts = parts.slice(0, -1);
    parts.push("…");
  }
  g.translate(W / 2, H * 0.06);
  g.rotate(Math.PI / 2);
  g.fillText(parts.join(""), 0, 0);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// white text on dark spines, near-black on light ones
export function textOn(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 0.299 * r + 0.587 * g + 0.114 * b < 110 ? "#ffffff" : "#111111";
}
