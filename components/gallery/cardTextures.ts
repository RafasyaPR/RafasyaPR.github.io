// Canvas painters for the gallery card and caption textures.
import type { CircularGalleryItem } from "./CircularGallery";

export const CARD_TEX_W = 1024;
export const CARD_TEX_H = 720; // ~1.42:1 (A4 landscape)
export const TITLE_TEX_W = 1024;
export const TITLE_TEX_H = 128;

export function parseFontFromUrl(fontUrl?: string): { family: string; weight: string } | null {
  if (!fontUrl) return null;
  const familyMatch = fontUrl.match(/family=([^:&]+)/);
  if (!familyMatch) return null;
  const family = decodeURIComponent(familyMatch[1].replace(/\+/g, " "));
  const weightMatch = fontUrl.match(/wght@(\d+)/);
  const weight = weightMatch ? weightMatch[1] : "700";
  return { family, weight };
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines = 2): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (!words.length) return [""];
  const lines: string[] = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const next = `${current} ${words[i]}`;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      lines.push(current);
      current = words[i];
      if (lines.length === maxLines - 1) {
        const rest = [current, ...words.slice(i + 1)].join(" ");
        let truncated = rest;
        while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
          truncated = truncated.slice(0, -1);
        }
        lines.push(truncated === rest ? rest : `${truncated}…`);
        return lines;
      }
    }
  }
  lines.push(current);
  return lines;
}

export function drawCardFrame(ctx: CanvasRenderingContext2D, accent: string) {
  const w = CARD_TEX_W;
  const h = CARD_TEX_H;
  const inset = 22;
  const bracket = 34;

  // Inner hairline border
  ctx.strokeStyle = "rgba(177, 133, 99, 0.28)";
  ctx.lineWidth = 2;
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);

  // Corner brackets
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.78;
  ctx.lineWidth = 4;
  ctx.beginPath();
  // top-left
  ctx.moveTo(inset, inset + bracket);
  ctx.lineTo(inset, inset);
  ctx.lineTo(inset + bracket, inset);
  // top-right
  ctx.moveTo(w - inset - bracket, inset);
  ctx.lineTo(w - inset, inset);
  ctx.lineTo(w - inset, inset + bracket);
  // bottom-left
  ctx.moveTo(inset, h - inset - bracket);
  ctx.lineTo(inset, h - inset);
  ctx.lineTo(inset + bracket, h - inset);
  // bottom-right
  ctx.moveTo(w - inset - bracket, h - inset);
  ctx.lineTo(w - inset, h - inset);
  ctx.lineTo(w - inset, h - inset - bracket);
  ctx.stroke();
  ctx.globalAlpha = 1;
}

export function paintPlaceholderCard(
  canvas: HTMLCanvasElement,
  item: CircularGalleryItem,
  index: number,
  accent: string,
  titleFont: string
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = CARD_TEX_W;
  const h = CARD_TEX_H;

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.5, w * 0.65);
  grad.addColorStop(0, "#17110b");
  grad.addColorStop(1, "#0a0806");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle horizontal scanline texture
  ctx.fillStyle = "rgba(249, 115, 22, 0.025)";
  for (let y = 0; y < h; y += 8) {
    ctx.fillRect(0, y, w, 1);
  }

  drawCardFrame(ctx, accent);

  const num = String(index + 1).padStart(2, "0");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Top label
  ctx.fillStyle = "#b99170";
  ctx.font = `600 22px "Space Grotesk", "Segoe UI", monospace`;
  ctx.fillText(`${item.kicker ?? "CERTIFICATE"} ${num}  //  ${item.record ?? "VERIFIED RECORD"}`, w * 0.5, 96);

  // Rule below top label
  ctx.strokeStyle = "rgba(249, 115, 22, 0.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.34, 134);
  ctx.lineTo(w * 0.66, 134);
  ctx.stroke();

  // Emblem diamond
  ctx.save();
  ctx.translate(w * 0.5, 232);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = "rgba(249, 115, 22, 0.55)";
  ctx.lineWidth = 3;
  ctx.strokeRect(-26, -26, 52, 52);
  ctx.fillStyle = "rgba(249, 115, 22, 0.14)";
  ctx.fillRect(-14, -14, 28, 28);
  ctx.restore();

  // Title
  ctx.fillStyle = "#eee7dc";
  ctx.font = titleFont;
  const lines = wrapText(ctx, item.text, w - 180, 2);
  const lineH = 58;
  const startY = 360 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => ctx.fillText(line, w * 0.5, startY + i * lineH));

  // Subtitle (issuer · date)
  if (item.subtitle) {
    ctx.fillStyle = "rgba(238, 231, 220, 0.68)";
    ctx.font = `500 24px "Space Grotesk", "Segoe UI", sans-serif`;
    const subLines = wrapText(ctx, item.subtitle, w - 200, 1);
    ctx.fillText(subLines[0], w * 0.5, startY + lines.length * lineH + 22);
  }

  // Bottom hint
  ctx.fillStyle = "rgba(185, 145, 112, 0.72)";
  ctx.font = `500 18px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText("[IMAGE PLACEHOLDER]  ·  ADD PATH IN data/portfolio.ts", w * 0.5, h - 72);
}

export function paintImageCard(canvas: HTMLCanvasElement, img: HTMLImageElement) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = "#0a0806";
  ctx.fillRect(0, 0, w, h);

  // Contain-fit so no certificate edges, names, or seals get cropped
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight);
  const boxRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (imgRatio > boxRatio) {
    drawH = w / imgRatio;
  } else {
    drawW = h * imgRatio;
  }
  const dx = (w - drawW) / 2;
  const dy = (h - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // Subtle border to integrate with the TVA frame
  ctx.strokeStyle = "rgba(249, 115, 22, 0.25)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
}

export function paintTitleCanvas(canvas: HTMLCanvasElement, text: string, color: string, font: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = TITLE_TEX_W;
  const h = TITLE_TEX_H;
  ctx.clearRect(0, 0, w, h);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = font;

  // Auto-shrink slightly if title is long
  const maxWidth = w - 80;
  const display = text.toUpperCase();
  const measured = ctx.measureText(display).width;
  if (measured > maxWidth) {
    const scale = Math.max(0.58, maxWidth / measured);
    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(scale, scale);
    ctx.shadowColor = "rgba(8, 7, 6, 0.9)";
    ctx.shadowBlur = 16;
    ctx.fillStyle = color;
    ctx.fillText(display, 0, 0);
    ctx.restore();
    return;
  }

  ctx.shadowColor = "rgba(8, 7, 6, 0.9)";
  ctx.shadowBlur = 16;
  ctx.fillStyle = color;
  ctx.fillText(display, w * 0.5, h * 0.5);
}

