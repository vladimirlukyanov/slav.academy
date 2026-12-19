// The slav.academy logo mark and favicon: a snowflake with a small cross in each corner.
// One stroked path on a 64×64 grid centred on 0, drawn with round caps and joins at SNOWFLAKE_STROKE:
// the numbers are stroke centre lines, so the tips of the main arms (±30.5) reach the edge of the grid.
// Used by the logo (components/logo) and by scripts/favicons.mjs, which builds public/favicon.* and the app icons.
export const SNOWFLAKE_VIEWBOX = '-32 -32 64 64';
export const SNOWFLAKE_STROKE = 3;
export const SNOWFLAKE_PATH = [
  // the two main spokes
  'M0 -30.5V30.5M-30.5 0H30.5',
  // two chevrons on each arm (top, right, bottom, left), the inner one meeting the ring
  'M-8 -30.5L0 -22.5L8 -30.5M-8 -21.5L0 -13.5L8 -21.5',
  'M30.5 -8L22.5 0L30.5 8M21.5 -8L13.5 0L21.5 8',
  'M8 30.5L0 22.5L-8 30.5M8 21.5L0 13.5L-8 21.5',
  'M-30.5 8L-22.5 0L-30.5 -8M-21.5 8L-13.5 0L-21.5 -8',
  // the diagonals
  'M-14.5 -14.5L14.5 14.5M14.5 -14.5L-14.5 14.5',
  // the ring
  'M-11.5 0A11.5 11.5 0 1 0 11.5 0A11.5 11.5 0 1 0 -11.5 0',
  // a cross in each corner
  'M-26 -21.5h9M-21.5 -26v9M17 -21.5h9M21.5 -26v9M-26 21.5h9M-21.5 17v9M17 21.5h9M21.5 17v9',
].join('');
