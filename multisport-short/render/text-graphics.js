// Shared drawing for the on-screen text styled in render/text-style.js. Every function draws on a
// 2D canvas context and takes the words, colour choice and animation state from the caller, so a
// video decides what to say and when, and the look comes from one place.
//
// Sizes follow the canvas (ctx.canvas.width and height), which is 1080 x 1920 for a short.
import {TEXT_STYLE, TEXT_COLORS} from './text-style.js';

// Fill and stroke one string with the shared outlined-text treatment.
function outlined(ctx, text, x, y, {fill, outline, width, maxWidth}) {
  ctx.lineWidth = width; ctx.strokeStyle = outline;
  maxWidth === undefined ? ctx.strokeText(text, x, y) : ctx.strokeText(text, x, y, maxWidth);
  ctx.fillStyle = fill;
  maxWidth === undefined ? ctx.fillText(text, x, y) : ctx.fillText(text, x, y, maxWidth);
}

// Opening title: `intro` is two short lines, `title` the large word. alpha fades it out;
// frame drives the slow breathing scale.
export function drawHookTitle(ctx, {intro, title, frame = 0, alpha = 1}) {
  const s = TEXT_STYLE.hook, W = ctx.canvas.width;
  ctx.save(); ctx.globalAlpha = Math.min(1, Math.max(0, alpha));
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  intro.forEach((text, i) => {
    ctx.font = s.introFont;
    outlined(ctx, text, W / 2, s.introY[i], {fill: s.introFill, outline: s.outline, width: s.introOutlineWidth, maxWidth: s.maxWidth});
  });
  const breathe = 1 + s.breatheAmount * Math.sin(frame * Math.PI / (s.breatheFrames / 2));
  ctx.translate(W / 2, s.titleY); ctx.scale(breathe, breathe); ctx.textAlign = 'center'; ctx.font = s.titleFont;
  outlined(ctx, title, 0, 0, {fill: s.titleFill, outline: s.outline, width: s.titleOutlineWidth, maxWidth: s.maxWidth});
  ctx.restore();
}

// Card, first 8 frames: the large label wipes in from the right. `wipe` runs 0 to 1.
export function drawCardWipe(ctx, {text, fill = TEXT_STYLE.card.numberFill, wipe}) {
  const s = TEXT_STYLE.card, W = ctx.canvas.width, H = ctx.canvas.height, x0 = W * (1 - wipe);
  ctx.save(); ctx.lineJoin = 'round';
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, W - x0, H); ctx.clip();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = s.wipeFont;
  outlined(ctx, text, W / 2, H * s.wipeY, {fill, outline: s.outline, width: s.outlineWidth});
  ctx.restore(); ctx.restore();
}

// Card, after the wipe: the label settles top left at `scale` (starts at card.settledFrom and
// eases to 1). `title` ({text, color, alpha}) appears beside it when given.
export function drawCardSettled(ctx, {text, fill = TEXT_STYLE.card.numberFill, scale = 1, title}) {
  const s = TEXT_STYLE.card;
  ctx.save(); ctx.lineJoin = 'round';
  ctx.save(); ctx.translate(s.settledX, s.settledY); ctx.scale(scale, scale);
  ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = s.settledFont;
  outlined(ctx, text, 0, 0, {fill, outline: s.outline, width: s.outlineWidth});
  if (title) {
    ctx.globalAlpha = Math.min(1, Math.max(0, title.alpha ?? 1));
    ctx.translate(s.titleX, s.titleY); ctx.font = s.titleFont;
    outlined(ctx, title.text, 0, 0, {fill: title.color, outline: s.outline, width: s.titleOutlineWidth, maxWidth: s.titleMaxWidth});
  }
  ctx.restore(); ctx.restore();
}

// Progress chip such as "1/5", top right. pop scales it for the entrance bounce.
export function drawChip(ctx, {text, pop = 1}) {
  const s = TEXT_STYLE.chip;
  ctx.save(); ctx.translate(s.x, s.y); ctx.scale(pop, pop); ctx.font = s.font;
  ctx.fillStyle = s.fill; ctx.beginPath(); ctx.roundRect(-s.width / 2, -s.height / 2, s.width, s.height, s.radius); ctx.fill();
  ctx.fillStyle = s.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 0);
  ctx.restore();
}

// Large keyword word, top left. scale and alpha carry the pop-in and fade.
export function drawKeyword(ctx, {text, color, scale = 1, alpha = 1}) {
  const s = TEXT_STYLE.keyword;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(s.x, s.y); ctx.scale(scale, scale);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.font = s.font;
  outlined(ctx, text, 0, s.textY, {fill: color, outline: s.outline, width: s.outlineWidth, maxWidth: s.maxWidth});
  ctx.restore();
}

// Short tip label in a rounded pill, centred in the lower third.
export function drawPill(ctx, {text, scale = 1, alpha = 1}) {
  const s = TEXT_STYLE.pill, W = ctx.canvas.width;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(W / 2, s.y); ctx.scale(scale, scale);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = s.font;
  const w = ctx.measureText(text).width + s.padX;
  ctx.fillStyle = s.fill; ctx.strokeStyle = s.stroke; ctx.lineWidth = s.strokeWidth;
  ctx.beginPath(); ctx.roundRect(-w / 2, -s.height / 2, w, s.height, s.radius); ctx.fill(); ctx.stroke();
  ctx.fillStyle = s.text; ctx.fillText(text, 0, s.textY);
  ctx.restore();
}

// Closing title with a smaller line under it.
export function drawEndTitle(ctx, {title, subtitle, alpha = 1, scale = 1}) {
  const s = TEXT_STYLE.endTitle, W = ctx.canvas.width;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(W * s.x, s.y); ctx.scale(scale, scale);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = s.titleFont; ctx.lineJoin = 'round';
  outlined(ctx, title, 0, s.titleY, {fill: s.titleFill, outline: s.outline, width: s.outlineWidth, maxWidth: s.maxWidth});
  ctx.font = s.subtitleFont; ctx.shadowColor = s.shadow; ctx.shadowBlur = s.shadowBlur; ctx.fillStyle = s.subtitleFill;
  ctx.fillText(subtitle, 0, s.subtitleY, s.maxWidth);
  ctx.restore();
}

export {TEXT_COLORS};
