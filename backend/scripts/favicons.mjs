// Builds the favicon set in public/ from the logo's snowflake (src/components/logo/snowflake.ts),
// in the site's colors (red on the paper tile, lighter red on the dark tile).
//
//   npm run favicons            (or: node scripts/favicons.mjs <out-dir> to preview elsewhere)
//
// Writes public/favicon.svg (follows the OS light/dark setting), favicon.ico (16, 32, 48),
// favicon-96x96.png, apple-touch-icon(-precomposed).png (180) and web-app-manifest-{192,512}x512.png
// (maskable: the mark sits inside the central safe circle).
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { SNOWFLAKE_PATH, SNOWFLAKE_STROKE } from '../src/components/logo/snowflake.ts';

const PUBLIC = process.argv[2] ? process.argv[2].replace(/\/?$/, '/') : fileURLToPath(new URL('../public/', import.meta.url));

const COLORS = {
  light: { tile: '#fbf8f4', mark: '#a4202f' },
  dark: { tile: '#1d1a19', mark: '#e0596a' },
};

const fmt = (n) => +n.toFixed(4);

// size: tile edge in px (any unit for the SVG); mark: share of the tile the 64-grid fills; radius: tile corner radius.
function svg({ size = 20, mark = 0.8, radius = 3, scheme = 'auto' } = {}) {
  const scale = fmt((size * mark) / 64);
  const c = size / 2;
  const style =
    scheme === 'auto'
      ? `<style>.tile{fill:${COLORS.light.tile}}.mark{stroke:${COLORS.light.mark}}@media (prefers-color-scheme:dark){.tile{fill:${COLORS.dark.tile}}.mark{stroke:${COLORS.dark.mark}}}</style>`
      : `<style>.tile{fill:${COLORS[scheme].tile}}.mark{stroke:${COLORS[scheme].mark}}</style>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}">${style}` +
    `<rect class="tile" width="${size}" height="${size}"${radius ? ` rx="${radius}"` : ''}/>` +
    `<g class="mark" transform="translate(${c} ${c}) scale(${scale})" fill="none" stroke-width="${SNOWFLAKE_STROKE}" stroke-linecap="round" stroke-linejoin="round"><path d="${SNOWFLAKE_PATH}"/></g>` +
    `</svg>`
  );
}

const png = (source, px) =>
  sharp(Buffer.from(source), { density: 72 * (px / 20) }).resize(px, px).png({ compressionLevel: 9, palette: true }).toBuffer();

// An ICO that holds PNG images (supported everywhere since Windows Vista).
function ico(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ px, data }, i) => {
    const e = 6 + 16 * i;
    header.writeUInt8(px % 256, e);
    header.writeUInt8(px % 256, e + 1);
    header.writeUInt16LE(1, e + 4); // colour planes
    header.writeUInt16LE(32, e + 6); // bits per pixel
    header.writeUInt32LE(data.length, e + 8);
    header.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([header, ...images.map((i) => i.data)]);
}

// Raster icons are opaque light tiles: crawlers, iOS and Android don't follow the dark scheme.
const tab = svg({ scheme: 'light' }); // same tile as the SVG favicon, rounded corners
const square = (mark) => svg({ mark, radius: 0, scheme: 'light' }); // the platform rounds or masks it

const files = {
  'favicon.svg': svg(),
  'favicon.ico': ico(await Promise.all([16, 32, 48].map(async (px) => ({ px, data: await png(tab, px) })))),
  'favicon-96x96.png': await png(tab, 96),
  'apple-touch-icon.png': await png(square(0.7), 180),
  'apple-touch-icon-precomposed.png': await png(square(0.7), 180),
  // Maskable: the safe zone is a circle of 80% of the tile; the corner crosses reach ~0.55 of the
  // grid from the centre, so 0.6 keeps the whole mark inside it.
  'web-app-manifest-192x192.png': await png(square(0.6), 192),
  'web-app-manifest-512x512.png': await png(square(0.6), 512),
};

for (const [name, data] of Object.entries(files)) {
  await writeFile(PUBLIC + name, data);
  console.log(`public/${name}`);
}
