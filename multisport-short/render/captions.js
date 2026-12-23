// Spoken captions for every multisport video: white phrase with a thick ink outline and a soft
// drop shadow, centred in the lower third, with a small pop when each phrase appears.
//
// The look lives in render/text-style.js (TEXT_STYLE.caption), next to the other on-screen text.
import {TEXT_STYLE} from './text-style.js';
export const CAPTION_STYLE = TEXT_STYLE.caption;

// Returns the phrase to show on a frame, or null.
// `lines` is the shot list's narration_lines: each line has an id and chunks,
// and each chunk has start_frame, end_frame, index and lowercase text.
export function captionAt(lines, frame) {
  for (const line of lines) for (const c of line.chunks) {
    if (frame >= c.start_frame && frame < c.end_frame) {
      return { text: c.lowercase, line: line.id, index: c.index, start_frame: c.start_frame };
    }
  }
  return null;
}

// Draws one phrase on a 2D canvas context.
//   frame, startFrame: current frame and the frame the phrase appeared on
//   y: override the vertical position for one shot (keep the subject clear)
//   style: override individual CAPTION_STYLE values for one video
export function drawCaption(ctx, text, { frame = 0, startFrame = frame, y, style } = {}) {
  if (!text) return;
  const s = style ? { ...CAPTION_STYLE, ...style } : CAPTION_STYLE;
  const age = frame - startFrame;
  const scale = age < s.popFrames ? s.popFrom + (1 - s.popFrom) * age / s.popFrames : 1;
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = s.font; ctx.lineJoin = 'round';
  ctx.translate(ctx.canvas.width / 2, y ?? s.y); ctx.scale(scale, scale);
  ctx.shadowColor = s.shadow; ctx.shadowOffsetY = s.shadowOffsetY; ctx.shadowBlur = s.shadowBlur;
  ctx.strokeStyle = s.outline; ctx.lineWidth = s.outlineWidth; ctx.strokeText(text, 0, 0, s.maxWidth);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = s.fill; ctx.fillText(text, 0, 0, s.maxWidth);
  ctx.restore();
}
