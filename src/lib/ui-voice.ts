// The voice of the small text and the shape of the buttons: one choice per client in src/design.ts
// (interaction.ui, interaction.shape), so two sites with different fonts do not still share the same 18px bold
// sentence-case buttons and nav (CLAUDE.md, "Knoppen en labels"). Base.astro puts both on <html> (data-ui,
// data-btn-shape); the styles are .ui-button and .ui-label in src/styles/global.css, ui/Button.astro follows the shape.
import { interaction } from '../design';

export type UiVoice = 'sentence' | 'compact' | 'caps' | 'mono';
export type ButtonShape = 'plain' | 'pill' | 'pill-icon' | 'split' | 'ring';

/** Every voice, in the order of the proof sheet, with what it does. */
export const uiVoices: Record<UiVoice, string> = {
  sentence: 'sentence case, buttons 18px bold, nav 16px: quiet, for Basis sites',
  compact: 'sentence case, buttons 16px medium, nav 15px: smaller and calmer',
  caps: 'capitals with wide letter spacing, 14px medium, in the text font',
  mono: 'capitals in a monospace (--font-mono), 14px: technical, precise',
};

/** Every shape, in the order of the proof sheet, with what it does. */
export const buttonShapes: Record<ButtonShape, string> = {
  plain: 'a rectangle with the corners of --radius-small (Basis)',
  pill: 'fully rounded ends',
  'pill-icon': 'a pill with the icon (an arrow by default) in a round cell on the right',
  split: 'the label and the icon in two cells, a line between them',
  ring: 'a fine line inside the edge and a soft ring around it',
};

/** The client's voice; a design.ts without one gets 'sentence'. */
export const uiVoice = (): UiVoice => {
  const chosen = (interaction as { ui?: string }).ui;
  return chosen && chosen in uiVoices ? (chosen as UiVoice) : 'sentence';
};

/** The client's button shape; a design.ts without one gets 'plain'. */
export const buttonShape = (): ButtonShape => {
  const chosen = (interaction as { shape?: string }).shape;
  return chosen && chosen in buttonShapes ? (chosen as ButtonShape) : 'plain';
};

/** Shapes with a cell for the icon after the label. */
export const hasCell = (shape: ButtonShape) => shape === 'pill-icon' || shape === 'split';
