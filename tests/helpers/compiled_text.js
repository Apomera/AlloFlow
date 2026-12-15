// Babel prints a generated module compactly once its combined source passes 500KB (generator
// option compact: "auto"), so a pin on pretty-printed output breaks when the source merely grows.
// view_adventure_module.js crossed that line in 311a3ff572 (2026-12-13): 8,246 lines became 214.
// squash() drops all whitespace so a pin matches either print style. Apply it to both sides.
export const squash = (text) => String(text).replace(/\s+/g, '');
