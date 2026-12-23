// The one place for on-screen text styling in every multisport video: spoken captions, the hook
// title, number cards, the progress chip, keyword titles, pills, the bonus card and the end title.
// Change a value here and every video that draws through render/text-graphics.js follows.
//
// Values are for a 1080 x 1920 frame. Content (the words) and timing belong to the video;
// colour, font, size, outline, position and entrance belong here.
// PROJECT-DIRECTION.md describes the look in words and points here for the numbers.

export const TEXT_COLORS = Object.freeze({
  teal: '#2A9D8F', coral: '#E76F51', gold: '#E9C46A', ink: '#264653', cream: '#FFF4E0', white: '#FFFFFF',
});

// Poppins and Fredoka are used when the machine has them; otherwise the next font applies.
export const FONT_FAMILIES = Object.freeze({
  body: 'Poppins, "Trebuchet MS", Arial, sans-serif',
  display: 'Fredoka, "Trebuchet MS", Arial, sans-serif',
});

const body = FONT_FAMILIES.body, display = FONT_FAMILIES.display;
const chipFill = 'rgba(38,70,83,.92)'; // ink at 92% for chips and pills

export const TEXT_STYLE = Object.freeze({
  // Spoken captions (render/captions.js draws these).
  caption: Object.freeze({
    font: `600 64px ${body}`,
    fill: '#fff',
    outline: TEXT_COLORS.ink,
    outlineWidth: 10,
    shadow: 'rgba(0,0,0,.45)',
    shadowOffsetY: 4,
    shadowBlur: 8,
    y: 1330,          // vertical centre of the phrase
    maxWidth: 800,    // longer phrases are squeezed to fit
    popFrames: 3,     // frames over which a new phrase grows in
    popFrom: .92,     // starting scale of that pop
  }),
  // Opening title: two small lines over one large word.
  hook: Object.freeze({
    introFont: `600 58px ${body}`, introFill: '#fff', introOutlineWidth: 5, introY: [285, 365],
    titleFont: `bold 150px ${display}`, titleY: 485, titleOutlineWidth: 10, titleFill: TEXT_COLORS.coral,
    outline: TEXT_COLORS.ink, maxWidth: 800, breatheAmount: .015, breatheFrames: 24,
  }),
  // Section number card: a huge number wipes in, then settles top-left with a title beside it.
  card: Object.freeze({
    wipeFont: `bold 520px ${display}`, wipeY: .47, // fraction of frame height
    settledFont: `bold 180px ${display}`, settledX: 90, settledY: 260, settledFrom: 2.2,
    numberFill: TEXT_COLORS.cream, outline: TEXT_COLORS.ink, outlineWidth: 14,
    titleFont: `bold 72px ${display}`, titleX: 205, titleY: 58, titleOutlineWidth: 8, titleMaxWidth: 520,
  }),
  // Progress chip, for example 1/5, top right.
  chip: Object.freeze({
    font: `600 34px ${body}`, x: 888, y: 287, width: 104, height: 54, radius: 27, fill: chipFill, text: TEXT_COLORS.cream,
  }),
  // Large keyword word, top left.
  keyword: Object.freeze({
    font: `bold 120px ${display}`, x: 90, y: 310, textY: 30, outline: TEXT_COLORS.ink, outlineWidth: 12, maxWidth: 720,
  }),
  // Short tip label, lower third.
  pill: Object.freeze({
    font: `600 38px ${body}`, y: 1470, padX: 56, height: 64, radius: 32, fill: chipFill,
    stroke: TEXT_COLORS.cream, strokeWidth: 3, text: TEXT_COLORS.cream, textY: 1,
  }),
  // Closing title with a smaller line beneath it.
  endTitle: Object.freeze({
    titleFont: `bold 96px ${display}`, titleFill: TEXT_COLORS.cream, outline: TEXT_COLORS.ink, outlineWidth: 8, titleY: -40,
    subtitleFont: `600 48px ${body}`, subtitleFill: '#fff', subtitleY: 40, shadow: 'rgba(0,0,0,.35)', shadowBlur: 8,
    x: .5, y: 400, maxWidth: 800, // x as a fraction of frame width
  }),
});
