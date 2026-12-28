// Regenerates the header logo and favicons from the 1024px source artwork.
// Usage: npm i --no-save sharp && node scripts/make-icons.mjs [source.png]
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const src = process.argv[2] ?? 'assets/brand/nepaliregistry-logo.png'

// The glass tile inside the artwork (measured from its rim highlight).
const TILE = { left: 222, top: 230, width: 580, height: 564, radius: 96 }
const SIDE = TILE.width
const PAD_TOP = Math.round((SIDE - TILE.height) / 2)

const mask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${SIDE}" height="${SIDE}"><rect x="0" y="${PAD_TOP}" width="${SIDE}" height="${TILE.height}" rx="${TILE.radius}" fill="#fff"/></svg>`,
)

const tile = await sharp(src)
  .extract({ left: TILE.left, top: TILE.top - PAD_TOP, width: SIDE, height: SIDE })
  .composite([{ input: mask, blend: 'dest-in' }])
  .png()
  .toBuffer()

const png = (size, input = tile) => sharp(input).resize(size, size, { kernel: 'lanczos3' }).png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toBuffer()

const out = 'public'
await writeFile(`${out}/logo.webp`, await sharp(tile).resize(72, 72, { kernel: 'lanczos3' }).webp({ quality: 86, alphaQuality: 90, effort: 6 }).toBuffer())
await writeFile(`${out}/icon-192.png`, await png(192))
await writeFile(`${out}/icon-512.png`, await png(512))
await writeFile(`${out}/icon-maskable-512.png`, await png(512, await sharp(src).toBuffer()))
await writeFile(`${out}/apple-touch-icon.png`, await sharp(src).resize(180, 180, { kernel: 'lanczos3' }).flatten({ background: '#0b1020' }).png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toBuffer())

// ICO with PNG-compressed 16, 32 and 48px entries.
const sizes = [16, 32, 48]
const images = await Promise.all(sizes.map((s) => png(s)))
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
sizes.forEach((s, i) => {
  const e = 6 + i * 16
  header.writeUInt8(s, e)
  header.writeUInt8(s, e + 1)
  header.writeUInt16LE(1, e + 4)
  header.writeUInt16LE(32, e + 6)
  header.writeUInt32LE(images[i].length, e + 8)
  header.writeUInt32LE(offset, e + 12)
  offset += images[i].length
})
await writeFile(`${out}/favicon.ico`, Buffer.concat([header, ...images]))
console.log('icons written')
